# AGNO Framework × Netlify Deployment Compatibility Guide

Version: 2025-07-31

## 1) Overview

AGNO is a JavaScript/TypeScript agents framework (SDK) used to build AI-driven agents and workflows. It typically runs in Node.js (server-side) and can be exposed through HTTP handlers or serverless functions. Netlify is a serverless hosting platform that supports static site hosting, Netlify Functions (AWS Lambda under the hood), and Edge Functions (Deno-based) with integrated CI/CD.

Purpose: Assess how AGNO-based applications and agent endpoints can be deployed on Netlify, identify any compatibility gaps, and provide concrete configuration examples and deployment steps.

## 2) Netlify Deployment Compatibility

Summary: Compatible

- Static hosting: Yes (frontends built with Vite/webpack can be served from `dist`).
- Serverless functions: Yes (Node-based Netlify Functions are supported; recommended for AGNO agents to keep provider API keys server-side).
- Edge functions: Conditionally (if AGNO runtime and its dependencies are compatible with Edge/Deno runtime. Most agent SDKs depend on Node APIs and require standard Functions).
- Monorepo/Containers: Supported. AGNO does not require containers; Netlify Monorepo patterns work with root or subdirectory `netlify.toml`.

Supported runtimes and restrictions:

- Netlify Functions: Node.js 16/18/20 (set via environment or `netlify.toml` build env). Use Node 18+ for modern fetch and streaming APIs.
- Edge Functions: Deno runtime; no Node built-ins (fs, net, tls). Use only Web APIs. Many AGNO SDKs will not run at Edge without polyfills.
- Build env: Linux x64. `npm`, `pnpm`, `yarn` supported. Lockfiles recommended.

## 3) Deployment Approaches

A) Static site deployment
- Prerequisites: Generate frontend (e.g., Vue) with `vite build`; publish directory: `dist/`.
- Steps:
  1. Configure `build.publish = "dist"` in `netlify.toml`.
  2. Push to Git; Netlify will build and deploy.
- Limitations: Static-only sites cannot host agent endpoints. Use Functions to call AGNO agents server-side.

B) Serverless Functions (Recommended)
- How to use:
  - Directory: `netlify/functions/`
  - Language: JavaScript (`.js`) or TypeScript (`.ts`/`.mts`) with auto-bundling by Netlify.
  - Handler export: Default export `(req, context) => Response` (modern runtime) or `handler(event, context)` (legacy). Prefer modern Web API handler.
  - Keep secrets (e.g., OPENROUTER_API_KEY) in Netlify environment variables; do not expose in client code.
- AGNO integration pattern:
  - Import AGNO SDK inside the function file or dynamic import within handler.
  - Process incoming JSON; call agent logic; return JSON or stream (SSE) if supported by the provider.
  - Ensure “no-transform” and keep-alive headers for streaming.

C) Edge Functions
- Compatibility notes:
  - Only if AGNO SDK is Edge-compatible (no Node built-ins).
  - If not compatible, use standard Functions for agents and leave Edge for rewrites/middleware only.

D) Monorepo / Custom build
- If AGNO requires a sub-package or separate build, set `base` in site settings or `build.base` in `netlify.toml`.
- Ensure function dependencies are installed at deploy time (Netlify installs from repository root unless configured).

## 4) Build and Configuration

Example `netlify.toml` tailored for AGNO

```toml
[build]
  publish = "dist"
  functions = "netlify/functions"

[dev]
  publish = "dist"
  functions = "netlify/functions"
  framework = "vite"

# SPA fallback for Vue/React apps
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
  force = true

# CORS for Functions (adjust origins as needed)
[[headers]]
  for = "/.netlify/functions/*"
  [headers.values]
    Access-Control-Allow-Origin = "*"
    Access-Control-Allow-Methods = "GET, POST, OPTIONS"
    Access-Control-Allow-Headers = "Content-Type, Authorization"

# Streaming stability for chat-like endpoints
[[headers]]
  for = "/.netlify/functions/agno-chat"
  [headers.values]
    Cache-Control = "no-cache, no-transform"
    Connection = "keep-alive"
    X-Accel-Buffering = "no"

# Content Security Policy (customize domains for your providers)
[[headers]]
  for = "/*"
  [headers.values]
    Content-Security-Policy = "default-src 'self'; img-src 'self' data: https: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; connect-src 'self' https://openrouter.ai https://api.openrouter.ai https://*.supabase.co; font-src 'self' data: https:; media-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self';"

[build.environment]
  NODE_VERSION = "18"
```

Build command and publish:
- Build command: `npm run build` (or `pnpm build`, `yarn build`)
- Publish dir: `dist`
- Functions dir: `netlify/functions`

Environment variables:
- Set secrets in Netlify UI (e.g., `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`).
- Use `VITE_`-prefixed env only for public frontend values (not secrets).

Dependencies & lockfiles:
- Keep `package-lock.json` or `pnpm-lock.yaml` for deterministic builds.
- Ensure AGNO SDK and provider SDKs are in dependencies (not devDependencies for Functions if needed at runtime).

## 5) Routing and Middleware

- SPA routing: Use redirect `/* -> /index.html 200` to support client-side routes.
- Functions routing:
  - HTTP endpoints become `/.netlify/functions/<name>`.
  - Example: `agno-chat.js` => `/.netlify/functions/agno-chat`.
- Middleware / Edge:
  - Use Edge Functions for lightweight rewrites or headers, not for Node-dependent AGNO logic (unless SDK supports Edge).
- Dynamic routes:
  - For path-based APIs, use Functions with path parameters or Netlify redirects to map to Functions.

Example redirect to a function:
```toml
[[redirects]]
  from = "/api/agents/*"
  to = "/.netlify/functions/agents/:splat"
  status = 200
```

## 6) Environment and Secrets

- Set secrets in Netlify: Site → Settings → Environment variables.
- Server-side-only secrets (Functions): `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, etc.
- Client-side (Vite): `VITE_*` variables only for non-sensitive data.
- Do not commit real secrets in `.env.example` or repo.

## 7) File System and Runtime Constraints

- Cold starts: Functions have cold start latency (typically ~100–400ms). Warmed functions are faster.
- Execution time: Default timeouts ~10s for synchronous invocations (can vary by plan); long-running jobs should not be assumed.
- Memory limits: Typically 128–1024 MB depending on plan; keep agent contexts small.
- File system: Read-only except `/tmp` for ephemeral files; do not depend on persistent writes.
- Supported Node: Set `NODE_VERSION` to 18 or 20 for stable fetch/streams. Match AGNO SDK requirements.

## 8) Known Gaps or Incompatibilities

- Edge runtime (Deno) often not compatible with Node-specific AGNO SDKs — use standard Functions.
- WebSockets: Netlify Functions don’t support long-lived WS servers. Use SSE or poll/short WS to provider services. For realtime chat, prefer SSE or external providers (Supabase Realtime).
- Long-running/background jobs: Not supported as daemons. Use scheduled functions or external queues.
- SSR with heavy Node APIs: Possible, but ensure frameworks are Netlify-compatible or use adapters.
- Build-time module resolution: Ensure AGNO server modules aren’t imported by the client bundle (split server/client code paths).

Workarounds:
- SSE for streaming responses instead of WS.
- Keepalive pings or client retries for proxy idle timeouts.
- Scheduled functions or external cron/queues for background tasks.
- Conditional imports: dynamic `import()` within Functions to avoid bundling server-only code into client.

## 9) Example Deployment Walkthrough

Minimal project structure:
```
.
├─ netlify.toml
├─ package.json
├─ src/
│  ├─ main.ts               # frontend entry (e.g., Vue 3)
│  ├─ composables/
│  │  └─ useAgno.ts         # client helper calling serverless endpoint
│  └─ components/
│     └─ ui/ChatPanel.vue   # example chat UI
└─ netlify/
   └─ functions/
      └─ agno-chat.js       # serverless function exposing AGNO logic
```

Serverless function example (`netlify/functions/agno-chat.js`):
```js
const getApiKey = () =>
  (globalThis.Netlify && typeof Netlify.env?.get === 'function'
    ? (Netlify.env.get('OPENROUTER_API_KEY') || '')
    : (process.env.OPENROUTER_API_KEY || ''));

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200 });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const payload = await req.json().catch(() => ({}));
  const apiKey = getApiKey();
  if (!apiKey) return new Response(JSON.stringify({ error: 'No API key' }), { status: 500 });

  // TODO: integrate AGNO agent call here; sample OpenRouter forwarding:
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: payload.model || 'openrouter/horizon-alpha',
      messages: payload.messages || [{ role: 'user', content: payload.prompt || 'Hello' }],
      stream: !!payload.stream
    })
  });

  if (!payload.stream) {
    const data = await res.json();
    return new Response(JSON.stringify({ success: true, raw: data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // SSE streaming passthrough
  const { readable, writable } = new TransformStream();
  (async () => {
    const reader = res.body.getReader();
    const writer = writable.getWriter();
    const te = new TextEncoder();
    const td = new TextDecoder();
    const writeSSE = (d) => writer.write(te.encode(`data: ${d}\n\n`));
    writeSSE(JSON.stringify({ event: 'start' }));
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = td.decode(value);
        for (const line of chunk.split(/\r?\n/).filter(Boolean)) {
          const norm = line.startsWith('data:') ? line.slice(5).trim() : line.trim();
          writeSSE(norm);
        }
      }
    } finally {
      writeSSE(JSON.stringify({ event: 'end' }));
      await writer.close();
    }
  })();

  return new Response(readable, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    }
  });
};
```

Deploy steps:
1. Commit code and `netlify.toml` to repo.
2. Connect repository in Netlify dashboard.
3. Set environment variable `OPENROUTER_API_KEY` (and other provider keys).
4. Trigger deploy or push changes to branch.
5. Verify:
   - Frontend loads from `/`.
   - POST `/.netlify/functions/agno-chat` with `{ "prompt": "Hello" }` returns 200 JSON.
   - With `stream: true` or `Accept: text/event-stream`, server emits SSE.

Troubleshooting:
- 401/403 from provider: Ensure keys set in Netlify env, not client.
- Streaming stalls: Ensure headers `no-transform`, `keep-alive`, `X-Accel-Buffering: no`.
- Module not found (`fs`, `tls` in client): Ensure AGNO/server imports not bundled into client (use Functions only or dynamic import in server code).
- Cold start latency: Warm via scheduled function/health checks if needed.

## 10) References

AGNO
- AGNO SDK docs: (Consult your AGNO vendor docs or repository)
- Example agent patterns: serverless handlers, streaming, provider adapters

Netlify
- Functions: https://docs.netlify.com/functions/overview/
- Edge Functions: https://docs.netlify.com/edge-functions/overview/
- Build & Deploy: https://docs.netlify.com/site-deploys/overview/
- Redirects: https://docs.netlify.com/routing/redirects/
- Headers: https://docs.netlify.com/routing/headers/
- Environment variables: https://docs.netlify.com/environment-variables/overview/
- Node versions: https://docs.netlify.com/functions/build-with-javascript/#runtime-settings

---

## Final Summary

AGNO is compatible with Netlify via standard Netlify Functions (Node.js). This is the recommended deployment pattern for agent endpoints and provider key security. Static site hosting for the UI is fully supported. Edge Functions are only viable if AGNO and its dependencies do not rely on Node built-ins (often not the case).

Remaining gaps:
- Edge runtime incompatibility (typical for Node-centered SDKs).
- Native WebSockets server is not supported; use SSE or external realtime providers.
- Long-running background tasks require scheduled functions or external workers.

With the provided `netlify.toml`, function examples, and env guidance, AGNO-based apps can be deployed reliably on Netlify with streaming responses, proper secret handling, and SPA routing.