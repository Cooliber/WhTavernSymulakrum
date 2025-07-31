/// <reference types="vite/client" />

/**
 * Ambient Vite env typings to fix `import.meta.env` errors during type-check.
 * Aligns with variables declared in .env.example and server usage.
 */
interface ImportMetaEnv {
  readonly VITE_POCKETBASE_URL: string;

  // OpenRouter (client for dev only; prefer server OPENROUTER_API_KEY in prod)
  readonly VITE_OPENROUTER_API_KEY?: string;

  // App meta
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_APP_DESCRIPTION: string;

  // Optional analytics/monitoring
  readonly VITE_ANALYTICS_ID?: string;
  readonly VITE_SENTRY_DSN?: string;

  // Optional feature flags
  readonly VITE_ENABLE_BETA_FEATURES?: string | boolean;
  readonly VITE_ENABLE_DEBUG_MODE?: string | boolean;

  // Optional model defaults
  readonly VITE_DEFAULT_TEXT_MODEL?: string;
  readonly VITE_DEFAULT_CHAT_MODEL?: string;
  readonly VITE_DEFAULT_IMAGE_MODEL?: string;

  // Optional rate limiting
  readonly VITE_MAX_GENERATIONS_PER_HOUR?: string | number;
  readonly VITE_MAX_CHAT_MESSAGES_PER_MINUTE?: string | number;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}