/// <reference types="vite/client" />

// Allow importing .vue files without explicit type declarations
declare module '*.vue' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

/**
 * Vue SFC macro typings to satisfy Volar/TS when using <script setup>
 * These are ambient declarations only; they don't affect runtime.
 */
declare global {
  function defineProps<T = {}>(): T
  function defineEmits<T = {}>(): T
  function withDefaults<T, U>(props: T, defaults: U): T

  // Common helper aliases sometimes referenced by tooling
  type ComponentProps<T> = T extends (props: infer P) => any ? P : never
  type EmitFn<T = any> = (event: string, ...args: any[]) => T
}
export {}

/**
 * Ambient Vite env typings to fix `import.meta.env` errors during type-check.
 * Aligns with variables declared in .env.example and server usage.
 */
interface ImportMetaEnv {
  // Supabase Configuration
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;

  // OpenRouter AI API Configuration
  readonly VITE_OPENROUTER_API_KEY: string;
  readonly VITE_OPENROUTER_BASE_URL?: string;
  readonly VITE_OPENROUTER_APP_NAME?: string;
  readonly VITE_OPENROUTER_APP_URL?: string;

  // Legacy PocketBase (for backward compatibility)
  readonly VITE_POCKETBASE_URL?: string;

  // App meta
  readonly VITE_APP_NAME?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_APP_DESCRIPTION?: string;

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