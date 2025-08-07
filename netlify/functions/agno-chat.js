/**
 * Netlify Function: agno-chat
 * - Supports JSON response and SSE streaming (content negotiation via Accept header or ?stream=1)
 * - Uses OpenRouter via server-side OPENROUTER_API_KEY (fallback to VITE_OPENROUTER_API_KEY for legacy)
 * - CORS enabled for same-origin and simple cross-origin use
 * - Safe for Vue frontend consumption
 *
 * Endpoint paths:
 *  - /.netlify/functions/agno-chat
 */
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Small utility to build normalized JSON error bodies
const json = (obj) => JSON.stringify(obj);
// Prefer server-side secret without VITE_ prefix, fallback for legacy
const getApiKey = () =>
  (globalThis.Netlify && typeof Netlify.env?.get === 'function'
    ? (Netlify.env.get('OPENROUTER_API_KEY') || Netlify.env.get('VITE_OPENROUTER_API_KEY') || '')
    : (process.env.OPENROUTER_API_KEY || process.env.VITE_OPENROUTER_API_KEY || ''));

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Vary': 'Accept, Origin',
};
const sseHeaders = {
  ...corsHeaders,
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};

const parseJSONSafe = async (req) => {
  try {
    return await req.json();
  } catch {
    return null;
  }
};

const callOpenRouter = async ({
  messages,
  model = 'openrouter/horizon-alpha',
  temperature = 0.8,
  max_tokens = 800,
  stream = false,
  signal,
}) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    const e = new Error('OpenRouter API key not configured');
    e.status = 500;
    throw e;
  }

  const body = JSON.stringify({
    model,
    messages,
    temperature,
    max_tokens,
    stream,
  });

  const res = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://warhammer-gm-assistant.netlify.app',
      'X-Title': 'Warhammer Fantasy GM Assistant',
    },
    body,
    signal,
  });

  if (!res.ok) {
    // Try parse JSON error if present for better diagnostics
    let text = '';
    try {
      text = await res.text();
    } catch {}
    const e = new Error(`OpenRouter API error: ${res.status} - ${text || 'unknown error'}`);
    e.status = res.status;
    // Surface upstream rate-limit headers if present
    e.rateLimit = {
      limit: res.headers.get('x-ratelimit-limit'),
      remaining: res.headers.get('x-ratelimit-remaining'),
      reset: res.headers.get('x-ratelimit-reset'),
    };
    throw e;
  }

  // For non-streaming
  if (!stream) {
    return await res.json();
  }

  // For streaming (SSE) we return the Response directly (handled in handler)
  return res;
};

const buildSystemPrompt = (domain = 'npc_chat') => {
  if (domain === 'npc_chat') {
    return `You are an AI agent assisting a Warhammer Fantasy Roleplay GM. Generate immersive, lore-consistent NPC chat responses. Keep tone gritty and grounded in Old World themes. Output plain text unless JSON is explicitly requested.`;
  }
  return `You are an AI assistant for the Warhammer Fantasy GM Assistant app. Produce concise, lore-consistent responses.`;
};

const ensureMessages = (payload) => {
  // Accept either direct 'messages' or a single 'prompt'
  if (Array.isArray(payload?.messages)) return payload.messages;
  const prompt = String(payload?.prompt || '').trim();
  const system = String(payload?.system || buildSystemPrompt(payload?.domain)).trim();
  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  if (prompt) messages.push({ role: 'user', content: prompt });
  return messages;
};

export default async (req) => {
  // Preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  // Method guard
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Parse body
  const payload = await parseJSONSafe(req);
  if (!payload) {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const accept = req.headers.get('accept') || '';
  const url = new URL(req.url);
  const wantsStream = url.searchParams.get('stream') === '1' || accept.includes('text/event-stream') || payload.stream === true;

  // Prepare request to OpenRouter
  const model = payload.model || 'openrouter/horizon-alpha';
  const temperature = typeof payload.temperature === 'number' ? payload.temperature : 0.8;
  const max_tokens = typeof payload.max_tokens === 'number' ? payload.max_tokens : 800;

  const messages = ensureMessages(payload);
  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Missing prompt or messages' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    if (!wantsStream) {
      // JSON mode
      const data = await callOpenRouter({ messages, model, temperature, max_tokens, stream: false, signal: req.signal });
      // Normalize to a simple shape for the frontend
      const content = data?.choices?.[0]?.message?.content || '';
      return new Response(JSON.stringify({ success: true, model: data?.model, content, raw: data }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Streaming (SSE) mode
    // Request streaming from OpenRouter, then transform OpenAI-style stream chunks into SSE
    const upstream = await callOpenRouter({ messages, model, temperature, max_tokens, stream: true, signal: req.signal });

    // Create a TransformStream to convert the upstream ReadableStream to SSE
    const { readable, writable } = new TransformStream();
    (async () => {
      const writer = writable.getWriter();
      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      const encoder = new TextEncoder();

      const writeEvent = (obj) => writer.write(encoder.encode(`data: ${json(obj)}\n\n`));
      const writeRaw = (data) => writer.write(encoder.encode(`data: ${data}\n\n`));

      // Initial event
      writeEvent({ event: 'start', model });

      // Heartbeat ping every 15s to keep the SSE connection warm and reduce idle disconnects
      let pingTimer = setInterval(() => {
        try { writeEvent({ event: 'ping', ts: Date.now() }); } catch {}
      }, 15000);

      // Client abort handling
      let abortHandler;
      if (typeof req?.signal?.addEventListener === 'function') {
        abortHandler = () => {
          try { writeEvent({ event: 'end', reason: 'client-abort' }); } catch {}
          try { clearInterval(pingTimer); } catch {}
          try { writer.close(); } catch {}
        };
        try { req.signal.addEventListener('abort', abortHandler); } catch {}
      }

      // Guard: if upstream closes early without data, inform client
      if (!upstream.body) {
        writeEvent({ event: 'error', message: 'Brak strumienia danych z OpenRouter' });
        writeEvent({ event: 'end' });
        try { clearInterval(pingTimer); } catch {}
        try { writer.close(); } catch {}
        return;
      }

      let buffer = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;

          // Handle both \n and \r\n robustly
          let newlineIndex;
          while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
            const rawLine = buffer.slice(0, newlineIndex);
            buffer = buffer.slice(newlineIndex + 1);

            const line = rawLine.replace(/\r$/, '').trim();

            if (!line || line.startsWith(':')) continue;

            if (line.startsWith('data:')) {
              const normalized = line.slice(5).trim();
              if (!normalized) continue;
              if (normalized === '[DONE]') {
                writeEvent({ event: 'done' });
                continue;
              }
              // Forward as-is if JSON, otherwise wrap as text
              try {
                const obj = JSON.parse(normalized);
                writeRaw(JSON.stringify(obj));
              } catch {
                writeEvent({ event: 'chunk', text: normalized });
              }
            } else {
              // Non data-lines; forward as text chunk to avoid silent loss
              writeEvent({ event: 'chunk', text: line });
            }
          }
        }
      } catch (streamErr) {
        const msg =
          streamErr?.name === 'AbortError' ? 'Połączenie przerwane' :
          streamErr?.message?.includes('timeout') ? 'Przekroczono limit czasu odpowiedzi OpenRouter' :
          streamErr?.message || 'Błąd podczas strumieniowania z OpenRouter';
        console.error('OpenRouter streaming error:', { error: streamErr, model, size: messages?.length });
        writeEvent({ event: 'error', message: msg });
      } finally {
        try { writeEvent({ event: 'end' }); } catch {}
        try { clearInterval(pingTimer); } catch {}
        if (typeof abortHandler === 'function' && typeof req?.signal?.removeEventListener === 'function') {
          try { req.signal.removeEventListener('abort', abortHandler); } catch {}
        }
        try { await writer.close(); } catch {}
      }
    })();

    return new Response(readable, {
      status: 200,
      headers: sseHeaders,
    });
  } catch (err) {
    const message = err && typeof err === 'object' && 'message' in err ? err.message : 'Unknown error';
    const status = err && typeof err === 'object' && 'status' in err ? err.status : 500;

    // Normalize upstream rate limit meta if present
    const meta = (err && typeof err === 'object' && 'rateLimit' in err && err.rateLimit) ? { rateLimit: err.rateLimit } : undefined;

    return new Response(json({ error: 'Agno chat failure', message, ...(meta ? { meta } : {}) }), {
      status: Number(status) || 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

// Netlify path configuration (optional if using file name directly)
// Exported in TS files via Config, but JS functions are auto-routed by filename:
// /.netlify/functions/agno-chat