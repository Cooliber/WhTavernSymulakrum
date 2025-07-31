import { ref, computed, onBeforeUnmount } from 'vue'

type ChatMode = 'json' | 'sse'

interface SendParams {
  prompt?: string
  messages?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  model?: string
  temperature?: number
  max_tokens?: number
  domain?: 'npc_chat' | 'general'
  stream?: boolean
}

interface ChatState {
  isLoading: boolean
  isStreaming: boolean
  error: string | null
  response: string
  chunks: string[]
  model?: string
  startedAt?: number
  finishedAt?: number
  firstTokenAt?: number
}

type ConnectionStatus = 'idle' | 'connecting' | 'streaming' | 'retrying' | 'disconnected'

const defaultModel =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_DEFAULT_CHAT_MODEL) ||
  'openrouter/horizon-alpha'
const endpoint = '/.netlify/functions/agno-chat'

// Tunables
const DEFAULT_IDLE_TIMEOUT_MS = 30000 // no chunk within this time => consider dead
const DEFAULT_MAX_RETRIES = 2
const DEFAULT_BASE_BACKOFF_MS = 500

export function useAgno(mode: ChatMode = 'json') {
  const state = ref<ChatState>({
    isLoading: false,
    isStreaming: false,
    error: null,
    response: '',
    chunks: [],
  })

  // observability + resilience
  const status = ref<ConnectionStatus>('idle')
  const lastChunkAt = ref<number | null>(null)
  const idleTimeoutMs = ref<number>(DEFAULT_IDLE_TIMEOUT_MS)
  const maxRetries = ref<number>(DEFAULT_MAX_RETRIES)
  const baseBackoffMs = ref<number>(DEFAULT_BASE_BACKOFF_MS)
  const retries = ref<number>(0)

  let abortController: AbortController | null = null
  let idleTimer: number | null = null
  // Abort reason to distinguish user cancel vs idle watchdog
  let abortReason: 'none' | 'user' | 'idle' | 'other' = 'none'
  // Set when we auto switch to JSON fallback after SSE failures
  const fallbackUsed = ref<boolean>(false)

  const clearIdleTimer = () => {
    if (idleTimer !== null) {
      window.clearTimeout(idleTimer)
      idleTimer = null
    }
  }
  const armIdleTimer = () => {
    clearIdleTimer()
    idleTimer = window.setTimeout(() => {
      // If no chunks arrived within idleTimeoutMs, abort stream and mark disconnected
      if (state.value.isStreaming) {
        try {
          abortReason = 'idle'
          abortController?.abort()
        } catch {}
        state.value.isStreaming = false
      }
      status.value = 'disconnected'
      state.value.error = state.value.error || 'Połączenie bez aktywności — przerwano strumień'
      console.warn('useAgno: idle timeout — aborting stream')
    }, Math.max(10000, idleTimeoutMs.value))
  }

  const reset = () => {
    state.value.error = null
    state.value.response = ''
    state.value.chunks = []
    state.value.model = undefined
    state.value.startedAt = undefined
    state.value.finishedAt = undefined
    state.value.firstTokenAt = undefined
    retries.value = 0
    lastChunkAt.value = null
    status.value = 'idle'
    fallbackUsed.value = false
    abortReason = 'none'
    clearIdleTimer()
  }

  const backoff = (attempt: number) => {
    const jitter = Math.floor(Math.random() * 200)
    return attempt === 0 ? 0 : Math.min(4000, baseBackoffMs.value * Math.pow(2, attempt - 1)) + jitter
  }

  const doRequest = async (body: any, useStream: boolean) => {
    const url = new URL(endpoint, window.location.origin)
    if (useStream) url.searchParams.set('stream', '1')
  
    abortController = new AbortController()
    abortReason = 'none'
    state.value.startedAt = Date.now()
  
    if (!useStream) {
      status.value = 'connecting'
      state.value.isLoading = true
      console.info('[useAgno] connect (JSON)')
      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
        signal: abortController.signal,
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(`agno-chat error: ${res.status} - ${text}`)
      }
      const data = await res.json()
      state.value.model = data?.model
      const content = data?.content ?? data?.raw?.choices?.[0]?.message?.content ?? ''
      state.value.response = String(content)
      state.value.finishedAt = Date.now()
      if (!state.value.firstTokenAt) {
        state.value.firstTokenAt = state.value.finishedAt
      }
      console.info('[useAgno] JSON complete', {
        latencyMs: (state.value.finishedAt || 0) - (state.value.startedAt || 0),
      })
      status.value = 'idle'
      return state.value.response
    }
  
    // streaming path
    status.value = 'connecting'
    state.value.isStreaming = true
    lastChunkAt.value = Date.now()
    armIdleTimer()
    console.info('[useAgno] connect (SSE)')
  
    const res = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(body),
      signal: abortController.signal,
    })
    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => '')
      throw new Error(`agno-chat stream error: ${res.status} - ${text}`)
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    status.value = 'streaming'
    let gotFirstToken = false
  
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value, { stream: true })
      buffer += chunk
  
      let newlineIndex: number
      while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, newlineIndex).trim()
        buffer = buffer.slice(newlineIndex + 1)
  
        if (!line || line.startsWith(':')) continue
  
        if (line.startsWith('data:')) {
          const payload = line.slice(5).trim()
          if (!payload) continue
          if (payload === '[DONE]') continue
  
          try {
            const json = JSON.parse(payload)
  
            if (json?.event === 'start') {
              continue
            }
            if (json?.event === 'end' || json?.event === 'done') {
              // server signals end — stop timers
              clearIdleTimer()
              continue
            }
            if (json?.event === 'error') {
              throw new Error(json?.message || 'Stream error from server')
            }
            if (json?.event === 'ping') {
              // heartbeat from server; just refresh idle timer
              lastChunkAt.value = Date.now()
              armIdleTimer()
              continue
            }
  
            const content =
              json?.choices?.[0]?.delta?.content ??
              json?.choices?.[0]?.message?.content ??
              (typeof json === 'string' ? json : '')
  
            if (content) {
              if (!gotFirstToken) {
                gotFirstToken = true
                state.value.firstTokenAt = Date.now()
                console.info('[useAgno] first token', {
                  firstTokenLatencyMs: (state.value.firstTokenAt || 0) - (state.value.startedAt || 0),
                })
              }
              state.value.chunks.push(String(content))
              state.value.response += String(content)
              lastChunkAt.value = Date.now()
              armIdleTimer()
            }
  
            if (json?.model && !state.value.model) {
              state.value.model = json.model
            }
          } catch {
            // raw text
            if (!gotFirstToken) {
              gotFirstToken = true
              state.value.firstTokenAt = Date.now()
              console.info('[useAgno] first token (raw)', {
                firstTokenLatencyMs: (state.value.firstTokenAt || 0) - (state.value.startedAt || 0),
              })
            }
            state.value.chunks.push(payload)
            state.value.response += payload
            lastChunkAt.value = Date.now()
            armIdleTimer()
          }
        }
      }
    }
  
    clearIdleTimer()
    state.value.finishedAt = Date.now()
    console.info('[useAgno] stream complete', {
      durationMs: (state.value.finishedAt || 0) - (state.value.startedAt || 0),
    })
    status.value = 'idle'
    return state.value.response
  }

  const sendMessage = async (params: SendParams) => {
    if (state.value.isLoading || state.value.isStreaming) return
    reset()

    const useStream = mode === 'sse' || params.stream === true
    const body = {
      prompt: params.prompt,
      messages: params.messages,
      model: params.model || defaultModel,
      temperature: typeof params.temperature === 'number' ? params.temperature : 0.8,
      max_tokens: typeof params.max_tokens === 'number' ? params.max_tokens : 800,
      domain: params.domain || 'npc_chat',
      stream: useStream,
    }

    let attempt = 0
    let lastErr: unknown = null

    while (attempt <= maxRetries.value) {
      const delayMs = backoff(attempt)
      if (attempt > 0) {
        status.value = 'retrying'
        await new Promise((r) => setTimeout(r, delayMs))
      }
      try {
        const result = await doRequest(body, useStream)
        return result
      } catch (err: any) {
        lastErr = err
        attempt++
        retries.value = attempt
        // Abort handling: retry if idle watchdog aborted during SSE, otherwise stop
        if (err?.name === 'AbortError') {
          if (useStream && abortReason === 'idle') {
            console.warn('[useAgno] stream aborted by idle watchdog — retrying')
            continue
          } else {
            break
          }
        }
        // If we have streamed some content and then ended, treat as soft-end
        if (state.value.response.length > 0) break
        if (attempt > maxRetries.value) break
      } finally {
        state.value.isLoading = false
        state.value.isStreaming = false
        abortController = null
      }
    }

    // Automatic JSON fallback after repeated SSE failures
    if (useStream) {
      try {
        console.warn('[useAgno] switching to JSON fallback after SSE failures')
        fallbackUsed.value = true
        const result = await doRequest(body, false)
        return result
      } catch (fallbackErr: any) {
        lastErr = fallbackErr
      }
    }
  
    status.value = 'disconnected'
    const errMsg =
      (lastErr instanceof Error && lastErr.message) ||
      state.value.error ||
      'Nie udało się nawiązać stabilnego połączenia'
    state.value.error = errMsg
    throw new Error(errMsg)
  }

  const cancel = () => {
    try {
      abortReason = 'user'
      abortController?.abort()
    } catch {}
    state.value.isLoading = false
    state.value.isStreaming = false
    status.value = 'idle'
    clearIdleTimer()
  }

  onBeforeUnmount(() => cancel())

  return {
    // state
    isLoading: computed(() => state.value.isLoading),
    isStreaming: computed(() => state.value.isStreaming),
    error: computed(() => state.value.error),
    response: computed(() => state.value.response),
    chunks: computed(() => state.value.chunks),
    model: computed(() => state.value.model),
    startedAt: computed(() => state.value.startedAt),
    finishedAt: computed(() => state.value.finishedAt),

    // connection status + diagnostics
    status: computed(() => status.value),
    lastChunkAt: computed(() => lastChunkAt.value),
    retries: computed(() => retries.value),
    idleTimeoutMs,
    maxRetries,
    baseBackoffMs,

    // actions
    sendMessage,
    cancel,
    reset,
  
    // diagnostics
    usingJsonFallback: computed(() => fallbackUsed.value),
  }
}