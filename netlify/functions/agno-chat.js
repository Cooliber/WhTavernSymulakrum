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
    const text = await res.text();
    const e = new Error(`OpenRouter API error: ${res.status} - ${text}`);
    e.status = res.status;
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
  
      const writeSSE = (data) => writer.write(encoder.encode(`data: ${data}\n\n`));
      // Initial event
      writeSSE(JSON.stringify({ event: 'start' }));
      // Heartbeat ping every 20s to keep the SSE connection warm
      let pingTimer = setInterval(() => {
        try {
          writeSSE(JSON.stringify({ event: 'ping', ts: Date.now() }));
        } catch {}
      }, 20000);
      // Client abort handling
      let abortHandler;
      if (typeof req?.signal?.addEventListener === 'function') {
        abortHandler = () => {
          try { writeSSE(JSON.stringify({ event: 'end', reason: 'client-abort' })); } catch {}
          try { clearInterval(pingTimer); } catch {}
          try { writer.close(); } catch {}
        };
        try { req.signal.addEventListener('abort', abortHandler); } catch {}
      }

      let buffer = ''; // Buffer for incomplete lines from OpenRouter

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;

          // Process complete lines from buffer
          let newlineIndex;
          while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
            const line = buffer.slice(0, newlineIndex).trim();
            buffer = buffer.slice(newlineIndex + 1);

            // Skip empty lines and SSE comments
            if (!line || line.startsWith(':')) continue;

            // Process SSE data lines from OpenRouter
            if (line.startsWith('data:')) {
              const normalized = line.slice(5).trim();
              if (normalized === '[DONE]') {
                writeSSE(JSON.stringify({ event: 'done' }));
              } else if (normalized) {
                // Forward the JSON payload as-is
                writeSSE(normalized);
              }
            } else if (line.trim()) {
              // Handle non-SSE lines (shouldn't happen with OpenRouter but just in case)
              writeSSE(line.trim());
            }
          }
        }
      } catch (streamErr) {
        const errorMessage = streamErr?.message?.includes('aborted')
          ? 'Połączenie z OpenRouter zostało przerwane'
          : streamErr?.message?.includes('timeout')
          ? 'Przekroczono limit czasu odpowiedzi OpenRouter'
          : streamErr?.message || 'Błąd podczas streaming z OpenRouter';

        console.error('OpenRouter streaming error:', { error: streamErr, model, messages: messages?.length });
        writeSSE(JSON.stringify({ event: 'error', message: errorMessage }));
      } finally {
        try {
          writeSSE(JSON.stringify({ event: 'end' }));
        } catch {}
        if (typeof pingTimer !== 'undefined' && pingTimer) {
          try {
            clearInterval(pingTimer);
          } catch {}
        }
        if (typeof abortHandler === 'function' && typeof req?.signal?.removeEventListener === 'function') {
          try { req.signal.removeEventListener('abort', abortHandler); } catch {}
        }
        await writer.close();
      }
    })();

    return new Response(readable, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no', // for proxies
      },
    });
  } catch (err) {
    const message = err && typeof err === 'object' && 'message' in err ? err.message : 'Unknown error';
    const status = err && typeof err === 'object' && 'status' in err ? err.status : 500;
    return new Response(JSON.stringify({ error: 'Agno chat failure', message }), {
      status: Number(status) || 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

// Netlify path configuration (optional if using file name directly)
// Exported in TS files via Config, but JS functions are auto-routed by filename:
// /.netlify/functions/agno-chat