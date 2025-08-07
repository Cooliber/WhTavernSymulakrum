/**
 * Shared SSE client for agno-chat with robust parsing and control events.
 * Normalizes OpenRouter-style "data:" lines, control events, and raw text.
 */
export async function sseRequest(params: {
  url: string
  body: any
  signal?: AbortSignal
  onControl: (e: { event: string; ts?: number; model?: string; message?: string }) => void
  onText: (chunk: string, kind: 'json' | 'raw') => void
}) {
  const { url, body, signal, onControl, onText } = params

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(body),
    signal,
  })
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => '')
    throw new Error(`agno-chat stream error: ${res.status} - ${text || 'no body'}`)
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()

  let buffer = ''

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      const chunk = decoder.decode(value, { stream: true })
      buffer += chunk

      let newlineIndex: number
      while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
        const rawLine = buffer.slice(0, newlineIndex)
        buffer = buffer.slice(newlineIndex + 1)

        const line = rawLine.replace(/\r$/, '').trim()
        if (!line || line.startsWith(':')) continue

        if (line.startsWith('data:')) {
          const payload = line.slice(5).trim()
          if (!payload) continue
          if (payload === '[DONE]') {
            onControl({ event: 'done' })
            continue
          }
          try {
            const json = JSON.parse(payload)
            if (json?.event) {
              // pass-through server control events
              onControl({
                event: String(json.event),
                ts: json.ts,
                model: json.model,
                message: json.message,
              })
              // text chunk shim
              if (json.event === 'chunk' && typeof json.text === 'string') {
                onText(json.text, 'raw')
              }
              continue
            }
            const content =
              json?.choices?.[0]?.delta?.content ??
              json?.choices?.[0]?.message?.content ??
              (typeof json === 'string' ? json : '')
            if (content) {
              onText(String(content), 'json')
            }
            if (json?.model) {
              onControl({ event: 'model', model: json.model })
            }
          } catch {
            // raw string
            onText(payload, 'raw')
          }
        } else {
          // non data line - treat as text chunk
          onText(line, 'raw')
        }
      }
    }
  } finally {
    try {
      onControl({ event: 'end' })
    } catch {}
  }
}