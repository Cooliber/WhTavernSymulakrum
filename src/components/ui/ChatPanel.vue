<template>
  <div class="flex h-full w-full flex-col rounded-lg border border-zinc-700/60 bg-zinc-900/60 backdrop-blur">
    <!-- Header -->
    <div class="flex items-center justify-between border-b border-zinc-700/60 px-3 py-2">
      <div class="flex items-center gap-2">
        <span
          class="inline-flex h-2 w-2 rounded-full"
          :class="[statusColorClass, statusPulse ? 'animate-pulse' : '']"
        ></span>
        <h3 class="text-sm font-semibold text-zinc-200">
          {{ title }}
        </h3>
      </div>
      <div class="flex items-center gap-2 text-xs">
        <span :class="statusTextClass" class="uppercase tracking-wide">{{ statusLabel }}</span>
        <span v-if="usingJsonFallback" class="text-orange-400 bg-orange-400/10 px-2 py-1 rounded text-xs">JSON fallback</span>
        <span v-if="model" class="hidden md:inline text-zinc-400">Model: {{ model }}</span>
        <span v-if="latencyMs !== null" class="text-zinc-400">· {{ latencyMs }} ms</span>
      </div>
    </div>

    <!-- Messages -->
    <div ref="scrollEl" class="flex-1 space-y-3 overflow-y-auto p-3">
      <div v-for="(m, idx) in messages" :key="idx" class="flex flex-col gap-1">
        <div class="flex items-center gap-2">
          <span class="rounded border border-zinc-700/60 px-2 py-0.5 text-[10px] uppercase tracking-wide"
                :class="m.role === 'assistant' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-zinc-700/30 text-zinc-300'">
            {{ m.role }}
          </span>
          <span class="text-[10px] text-zinc-500">
            {{ new Date(m.ts).toLocaleTimeString() }}
          </span>
        </div>
        <div class="whitespace-pre-wrap rounded-md bg-zinc-800/60 p-2 text-sm text-zinc-200 ring-1 ring-inset ring-zinc-700/60">
          {{ m.content }}
        </div>
      </div>

      <!-- Live streaming bubble -->
      <div v-if="isStreaming && response" class="flex flex-col gap-1">
        <div class="flex items-center gap-2">
          <span class="rounded border border-zinc-700/60 px-2 py-0.5 text-[10px] uppercase tracking-wide bg-emerald-500/10 text-emerald-300">
            assistant
          </span>
          <span class="text-[10px] text-zinc-500">
            {{ new Date().toLocaleTimeString() }}
          </span>
          <span class="inline-block h-2 w-2 animate-ping rounded-full bg-emerald-400"></span>
        </div>
        <div class="whitespace-pre-wrap rounded-md bg-zinc-800/60 p-2 text-sm text-zinc-200 ring-1 ring-inset ring-zinc-700/60">
          {{ response }}<span class="animate-pulse">|</span>
        </div>
      </div>

      <!-- Fallback streaming indicator -->
      <div v-else-if="isStreaming" class="mt-1 flex items-center gap-2 text-xs text-zinc-400">
        <span class="inline-block h-2 w-2 animate-ping rounded-full bg-emerald-400"></span>
        {{ t('chat.generating', 'Generating...') }}
      </div>

      <!-- Error -->
      <div v-if="error" class="rounded-md border border-red-500/40 bg-red-500/10 p-2 text-sm text-red-300">
        {{ error }}
      </div>
    </div>

    <!-- Input -->
    <form class="border-t border-zinc-700/60 p-2" @submit.prevent="onSend">
      <div class="flex items-end gap-2">
        <textarea
          v-model="draft"
          :placeholder="placeholder"
          rows="1"
          @keydown.enter.exact.prevent="onSend"
          class="min-h-[40px] max-h-40 flex-1 resize-y rounded-md border border-zinc-700/60 bg-zinc-800/60 p-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:ring-2 focus:ring-emerald-600"
        />
        <button
          type="submit"
          :disabled="isStreaming || !draft.trim()"
          class="rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 hover:bg-emerald-500 transition-colors"
          title="Send"
        >
          {{ t('chat.send', 'Send') }}
        </button>
        <button
          type="button"
          v-if="isStreaming"
          @click="cancel"
          class="rounded-md bg-zinc-700 px-3 py-2 text-sm font-semibold text-zinc-100 hover:bg-zinc-600 transition-colors"
          title="Stop"
        >
          {{ t('chat.stop', 'Stop') }}
        </button>
      </div>
      <div class="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
        <div class="flex items-center gap-2">
          <label class="inline-flex items-center gap-1">
            <input type="checkbox" v-model="streaming" class="accent-emerald-600" />
            <span>{{ t('chat.stream', 'Stream') }}</span>
          </label>
          <label class="inline-flex items-center gap-1">
            <input type="checkbox" v-model="autoRetry" class="accent-emerald-600" />
            <span>{{ t('chat.autoRetry', 'Auto-retry') }}</span>
          </label>
        </div>
        <div class="flex items-center gap-2">
          <span v-if="tokenInfo" class="rounded bg-zinc-800/80 px-2 py-0.5">~{{ tokenInfo }} tokens</span>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { useAgno } from '@/composables/useAgno'

/**
 * Props
 * - title: panel heading
 * - domain: optional domain hint passed to the function (npc_chat/general)
 * - initialMessages: optional seed messages
 * - placeholder: input placeholder
 */
const props = defineProps<{
  title?: string
  domain?: 'npc_chat' | 'general'
  initialMessages?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  placeholder?: string
}>()

const title = computed(() => props.title ?? 'Agno Chat')
const placeholder = computed(() => props.placeholder ?? 'Type a message...')

/**
 * State and composable
 */
const { sendMessage, cancel, isStreaming, error, response, chunks, model, startedAt, finishedAt, status, retries, usingJsonFallback } = useAgno('sse')

type Msg = { role: 'system' | 'user' | 'assistant'; content: string; ts: number }
const messages = ref<Msg[]>([])
const draft = ref('')
const streaming = ref(true)
const autoRetry = ref(true)
const lastPromptTokens = ref<number | null>(null)

const latencyMs = computed(() => {
  if (!startedAt.value || !finishedAt.value) return null
  return Math.max(0, finishedAt.value - startedAt.value)
})
const tokenInfo = computed(() => (lastPromptTokens.value !== null ? lastPromptTokens.value : null))

/**
 * Connection status UI mapping
 */
const statusLabel = computed(() => {
  switch (status.value) {
    case 'streaming':
      return 'connected'
    case 'connecting':
      return 'connecting'
    case 'retrying':
      return `retrying${retries.value ? ` (${retries.value})` : ''}`
    case 'disconnected':
      return 'disconnected'
    default:
      return 'idle'
  }
})

const statusColorClass = computed(() => {
  switch (status.value) {
    case 'streaming':
      return 'bg-emerald-400'
    case 'connecting':
      return 'bg-amber-400'
    case 'retrying':
      return 'bg-yellow-400'
    case 'disconnected':
      return 'bg-red-400'
    default:
      return 'bg-zinc-600'
  }
})

const statusTextClass = computed(() => {
  switch (status.value) {
    case 'streaming':
      return 'text-emerald-400'
    case 'connecting':
      return 'text-amber-400'
    case 'retrying':
      return 'text-yellow-400'
    case 'disconnected':
      return 'text-red-400'
    default:
      return 'text-zinc-400'
  }
})

const statusPulse = computed(() => {
  return status.value === 'streaming' || status.value === 'connecting' || status.value === 'retrying'
})

/**
 * I18n fallbacks
 */
const t = (_key: string, fallback: string) => fallback

/**
 * Autoscroll on new content
 */
const scrollEl = ref<HTMLElement | null>(null)
const scrollToBottom = async () => {
  await nextTick()
  if (scrollEl.value) {
    scrollEl.value.scrollTop = scrollEl.value.scrollHeight
  }
}
watch([response, chunks], scrollToBottom)
onMounted(scrollToBottom)

/**
 * Seed messages
 */
if (props.initialMessages?.length) {
  messages.value.push(
    ...props.initialMessages.map((m) => ({
      ...m,
      ts: Date.now(),
    }))
  )
}

/**
 * Send handler with retries
 */
const onSend = async () => {
  const text = draft.value.trim()
  if (!text) return
  draft.value = ''

  // Append user message
  messages.value.push({ role: 'user', content: text, ts: Date.now() })

  // Build history for the request
  const history = messages.value.map((m) => ({ role: m.role, content: m.content }))

  // Estimate prompt tokens roughly (heuristic)
  lastPromptTokens.value = Math.ceil((history.map((h) => h.content).join('\n').length + text.length) / 4)

  // Attempt send with optional retry
  let attempt = 0
  const maxAttempts = autoRetry.value ? 2 : 1
  let lastErr: unknown = null

  while (attempt < maxAttempts) {
    attempt++
    try {
      // Streaming or JSON based on toggle
      const content = await sendMessage({
        messages: history,
        prompt: undefined,
        model: undefined,
        temperature: 0.8,
        max_tokens: 800,
        domain: props.domain ?? 'npc_chat',
        stream: streaming.value,
      })

      // Add final assistant message (live bubble disappears when isStreaming becomes false)
      const assistantText = typeof content === 'string' ? content : (response.value || '')
      messages.value.push({ role: 'assistant', content: assistantText, ts: Date.now() })
      await scrollToBottom()
      // Clear error visually by adding a benign system note if previously failed (no direct write to readonly computed)
      // (No-op here to avoid TS error)
      return
    } catch (e) {
      lastErr = e
      if (attempt < maxAttempts) {
        // Backoff 500ms then retry
        await new Promise((r) => setTimeout(r, 500))
        continue
      }
    }
  }

  // Show error message item
  messages.value.push({
    role: 'assistant',
    content: `⚠️ ${error.value || (lastErr instanceof Error ? lastErr.message : 'Unknown error')}`,
    ts: Date.now(),
  })
  await scrollToBottom()
}
</script>

<style scoped>
/* Minimal styles are already Tailwind-based; scoped section for any fine-tuning */
</style>