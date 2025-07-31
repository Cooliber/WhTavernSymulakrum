<template>
  <div v-if="hasError" class="wfrp-error-boundary">
    <div class="error-container bg-wfrp-dark border border-red-500 rounded-lg p-6 max-w-2xl mx-auto">
      <!-- Error Icon -->
      <div class="text-center mb-4">
        <ExclamationTriangleIcon class="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 class="text-2xl font-medieval font-bold text-red-400 mb-2">
          {{ t('error.boundary.title') }}
        </h2>
        <p class="text-gray-300">
          {{ t('error.boundary.subtitle') }}
        </p>
      </div>

      <!-- Error Details -->
      <div class="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-6">
        <h3 class="text-lg font-semibold text-red-400 mb-2">
          {{ t('error.boundary.details') }}
        </h3>
        <div class="text-sm text-red-200 space-y-2">
          <div><strong>{{ t('error.boundary.message') }}:</strong> {{ errorMessage }}</div>
          <div><strong>{{ t('error.boundary.component') }}:</strong> {{ componentName || 'Unknown' }}</div>
          <div><strong>{{ t('error.boundary.timestamp') }}:</strong> {{ errorTimestamp }}</div>
        </div>
        
        <!-- Stack trace (development only) -->
        <div v-if="isDevelopment && errorStack" class="mt-4">
          <details class="cursor-pointer">
            <summary class="text-red-400 font-semibold">{{ t('error.boundary.stackTrace') }}</summary>
            <pre class="mt-2 text-xs text-red-200 bg-black/30 p-2 rounded overflow-x-auto">{{ errorStack }}</pre>
          </details>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <WfrpButton
          @click="retryComponent"
          variant="primary"
          class="flex items-center justify-center"
        >
          <ArrowPathIcon class="w-4 h-4 mr-2" />
          {{ t('error.boundary.retry') }}
        </WfrpButton>
        
        <WfrpButton
          @click="reloadPage"
          variant="outline"
          class="flex items-center justify-center"
        >
          <ArrowPathIcon class="w-4 h-4 mr-2" />
          {{ t('error.boundary.reload') }}
        </WfrpButton>
        
        <WfrpButton
          @click="reportError"
          variant="ghost"
          class="flex items-center justify-center"
        >
          <BugAntIcon class="w-4 h-4 mr-2" />
          {{ t('error.boundary.report') }}
        </WfrpButton>
      </div>

      <!-- Help Text -->
      <div class="mt-6 text-center text-sm text-gray-400">
        <p>{{ t('error.boundary.helpText') }}</p>
        <p class="mt-2">
          {{ t('error.boundary.persistentIssue') }}
          <a href="mailto:support@wfrp-assistant.com" class="text-wfrp-gold hover:underline">
            support@wfrp-assistant.com
          </a>
        </p>
      </div>
    </div>
  </div>
  
  <!-- Normal content -->
  <div v-else>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, onErrorCaptured, computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from './WfrpButton.vue'
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  BugAntIcon
} from '@heroicons/vue/24/outline'

interface Props {
  componentName?: string
  fallbackComponent?: any
  onError?: (error: Error, instance: any, info: string) => void
}

const props = defineProps<Props>()

const { t } = useI18n()

// Error state
const hasError = ref(false)
const errorMessage = ref('')
const errorStack = ref('')
const errorTimestamp = ref('')
const retryCount = ref(0)

// Environment check
const isDevelopment = computed(() => {
  return import.meta.env.DEV
})

// Error capture
onErrorCaptured((error: Error, instance: any, info: string) => {
  console.error('Error caught by boundary:', error)
  
  hasError.value = true
  errorMessage.value = error.message || 'Unknown error occurred'
  errorStack.value = error.stack || ''
  errorTimestamp.value = new Date().toLocaleString('pl-PL')
  
  // Call custom error handler if provided
  if (props.onError) {
    props.onError(error, instance, info)
  }
  
  // Log error for monitoring
  logError(error, instance, info)
  
  // Prevent error from propagating
  return false
})

// Error logging
const logError = (error: Error, instance: any, info: string) => {
  const errorData = {
    message: error.message,
    stack: error.stack,
    component: props.componentName || 'Unknown',
    info,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href,
    retryCount: retryCount.value
  }
  
  // In production, send to error tracking service
  if (!isDevelopment.value) {
    // Example: Sentry, LogRocket, etc.
    console.error('Production error:', errorData)
  }
}

// Actions
const retryComponent = () => {
  retryCount.value++
  hasError.value = false
  errorMessage.value = ''
  errorStack.value = ''
  errorTimestamp.value = ''
}

const reloadPage = () => {
  window.location.reload()
}

const reportError = () => {
  const errorReport = {
    message: errorMessage.value,
    component: props.componentName || 'Unknown',
    timestamp: errorTimestamp.value,
    url: window.location.href,
    userAgent: navigator.userAgent
  }
  
  const subject = encodeURIComponent('WFRP Assistant - Error Report')
  const body = encodeURIComponent(`
Error Report:

Message: ${errorReport.message}
Component: ${errorReport.component}
Timestamp: ${errorReport.timestamp}
URL: ${errorReport.url}
User Agent: ${errorReport.userAgent}

Additional Details:
Please describe what you were doing when this error occurred.
  `)
  
  window.open(`mailto:support@wfrp-assistant.com?subject=${subject}&body=${body}`)
}

// Expose retry method for parent components
defineExpose({
  retryComponent,
  hasError: computed(() => hasError.value)
})
</script>

<style scoped>
.wfrp-error-boundary {
  @apply min-h-screen flex items-center justify-center p-4;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d1810 100%);
}

.error-container {
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
}

/* Animacje */
.error-container {
  animation: slideIn 0.5s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsywność */
@media (max-width: 640px) {
  .error-container {
    @apply mx-4;
  }
  
  .flex-col {
    @apply space-y-3;
  }
  
  .sm\:flex-row {
    @apply flex-col;
  }
}
</style>
