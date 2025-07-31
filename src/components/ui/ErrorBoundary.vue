<template>
  <div v-if="hasError" class="error-boundary">
    <WfrpCard title="Wystąpił Błąd" padding="lg" class="error-card">
      <div class="space-y-4">
        <!-- Error Icon and Title -->
        <div class="flex items-center space-x-3">
          <ExclamationTriangleIcon class="w-8 h-8 text-red-400" />
          <div>
            <h3 class="text-lg font-semibold text-white">{{ errorTitle }}</h3>
            <p class="text-sm text-gray-400">{{ errorSubtitle }}</p>
          </div>
        </div>

        <!-- Error Message -->
        <div class="bg-red-900 bg-opacity-20 border border-red-400 rounded-lg p-4">
          <p class="text-red-200 text-sm">{{ userFriendlyMessage }}</p>
          
          <div v-if="showDetails" class="mt-3 pt-3 border-t border-red-400 border-opacity-30">
            <p class="text-xs text-red-300 font-mono">{{ technicalDetails }}</p>
            <p class="text-xs text-gray-400 mt-1">{{ t('error.errorId') }}: {{ errorId }}</p>
            <p class="text-xs text-gray-400">{{ t('error.timestamp') }}: {{ formatDateTime(errorTimestamp) }}</p>
          </div>
        </div>

        <!-- Recovery Actions -->
        <div class="flex flex-wrap gap-3">
          <WfrpButton
            variant="primary"
            @click="retryOperation"
            :loading="retrying"
          >
            <ArrowPathIcon class="w-4 h-4 mr-2" />
            {{ t('error.retry') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            @click="reloadComponent"
            :loading="reloading"
          >
            <ArrowClockwiseIcon class="w-4 h-4 mr-2" />
            {{ t('error.reloadComponent') }}
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            @click="reportError"
            :loading="reporting"
          >
            <BugAntIcon class="w-4 h-4 mr-2" />
            {{ t('error.reportError') }}
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            @click="showDetails = !showDetails"
          >
            <InformationCircleIcon class="w-4 h-4 mr-2" />
            {{ showDetails ? t('error.hideDetails') : t('error.showDetails') }}
          </WfrpButton>
        </div>

        <!-- Recovery Progress -->
        <div v-if="recoveryInProgress" class="space-y-2">
          <div class="flex items-center space-x-2">
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-wfrp-gold"></div>
            <span class="text-sm text-gray-300">{{ recoveryMessage }}</span>
          </div>
          <div class="w-full bg-gray-700 rounded-full h-2">
            <div 
              class="bg-wfrp-gold h-2 rounded-full transition-all duration-300"
              :style="{ width: `${recoveryProgress}%` }"
            ></div>
          </div>
        </div>

        <!-- Fallback Content -->
        <div v-if="fallbackContent" class="mt-6 p-4 bg-wfrp-dark bg-opacity-50 rounded-lg">
          <h4 class="text-sm font-medium text-wfrp-gold mb-2">{{ t('error.alternativeContent') }}</h4>
          <component :is="fallbackContent" v-bind="fallbackProps" />
        </div>
      </div>
    </WfrpCard>
  </div>
  
  <div v-else>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onErrorCaptured, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WfrpCard from './WfrpCard.vue'
import WfrpButton from './WfrpButton.vue'
import {
  ExclamationTriangleIcon,
  ArrowPathIcon,
  ArrowClockwiseIcon,
  BugAntIcon,
  InformationCircleIcon
} from '@heroicons/vue/24/outline'

interface Props {
  componentName?: string
  fallbackContent?: any
  fallbackProps?: Record<string, any>
  autoRetry?: boolean
  maxRetries?: number
  retryDelay?: number
  reportErrors?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  componentName: 'Nieznany komponent',
  autoRetry: true,
  maxRetries: 3,
  retryDelay: 2000,
  reportErrors: true
})

const emit = defineEmits<{
  error: [error: Error, errorInfo: any]
  retry: [attempt: number]
  recovered: []
  reportSent: [errorId: string]
}>()

const { t } = useI18n()

// Error state
const hasError = ref(false)
const currentError = ref<Error | null>(null)
const errorInfo = ref<any>(null)
const errorId = ref('')
const errorTimestamp = ref('')
const retryCount = ref(0)

// UI state
const showDetails = ref(false)
const retrying = ref(false)
const reloading = ref(false)
const reporting = ref(false)
const recoveryInProgress = ref(false)
const recoveryProgress = ref(0)
const recoveryMessage = ref('')

// Error categorization
const errorCategories = {
  network: {
    keywords: ['fetch', 'network', 'connection', 'timeout'],
    title: 'Błąd Połączenia',
    subtitle: 'Nie można połączyć się z serwerem',
    message: 'Sprawdź połączenie internetowe i spróbuj ponownie.',
    recoverable: true
  },
  validation: {
    keywords: ['validation', 'invalid', 'required', 'format'],
    title: 'Błąd Walidacji',
    subtitle: 'Nieprawidłowe dane wejściowe',
    message: 'Sprawdź wprowadzone dane i popraw błędy.',
    recoverable: true
  },
  permission: {
    keywords: ['permission', 'unauthorized', 'forbidden', 'access'],
    title: 'Błąd Uprawnień',
    subtitle: 'Brak dostępu do zasobu',
    message: 'Nie masz uprawnień do wykonania tej operacji.',
    recoverable: false
  },
  system: {
    keywords: ['system', 'internal', 'server', 'database'],
    title: 'Błąd Systemu',
    subtitle: 'Wewnętrzny błąd aplikacji',
    message: 'Wystąpił błąd systemu. Spróbuj ponownie za chwilę.',
    recoverable: true
  },
  ui: {
    keywords: ['render', 'component', 'vue', 'dom'],
    title: 'Błąd Interfejsu',
    subtitle: 'Problem z wyświetlaniem komponentu',
    message: 'Wystąpił problem z interfejsem użytkownika.',
    recoverable: true
  },
  default: {
    keywords: [],
    title: 'Nieoczekiwany Błąd',
    subtitle: 'Wystąpił nieznany problem',
    message: 'Wystąpił nieoczekiwany błąd. Spróbuj odświeżyć stronę.',
    recoverable: true
  }
}

// Computed properties
const errorCategory = computed(() => {
  if (!currentError.value) return errorCategories.default
  
  const errorMessage = currentError.value.message.toLowerCase()
  
  for (const [category, config] of Object.entries(errorCategories)) {
    if (category === 'default') continue
    
    if (config.keywords.some(keyword => errorMessage.includes(keyword))) {
      return config
    }
  }
  
  return errorCategories.default
})

const errorTitle = computed(() => errorCategory.value.title)
const errorSubtitle = computed(() => errorCategory.value.subtitle)
const userFriendlyMessage = computed(() => errorCategory.value.message)
const isRecoverable = computed(() => errorCategory.value.recoverable)

const technicalDetails = computed(() => {
  if (!currentError.value) return ''
  
  return `${currentError.value.name}: ${currentError.value.message}\n${currentError.value.stack || ''}`
})

// Error capture
onErrorCaptured((error: Error, instance: any, info: string) => {
  console.error('Error captured by ErrorBoundary:', error, info)
  
  handleError(error, { instance, info })
  
  // Prevent the error from propagating further
  return false
})

// Error handling
const handleError = (error: Error, info: any) => {
  hasError.value = true
  currentError.value = error
  errorInfo.value = info
  errorId.value = generateErrorId()
  errorTimestamp.value = new Date().toISOString()
  retryCount.value = 0
  
  emit('error', error, info)
  
  // Auto-retry if enabled and error is recoverable
  if (props.autoRetry && isRecoverable.value && retryCount.value < props.maxRetries) {
    setTimeout(() => {
      retryOperation()
    }, props.retryDelay)
  }
  
  // Auto-report error if enabled
  if (props.reportErrors) {
    reportError()
  }
}

// Recovery actions
const retryOperation = async () => {
  if (retryCount.value >= props.maxRetries) {
    console.warn('Max retry attempts reached')
    return
  }
  
  retrying.value = true
  retryCount.value++
  
  try {
    emit('retry', retryCount.value)
    
    // Simulate recovery process
    recoveryInProgress.value = true
    recoveryMessage.value = t('error.retryingOperation')
    
    for (let i = 0; i <= 100; i += 10) {
      recoveryProgress.value = i
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    // Reset error state
    hasError.value = false
    currentError.value = null
    errorInfo.value = null
    recoveryInProgress.value = false
    recoveryProgress.value = 0
    
    emit('recovered')
    
  } catch (retryError) {
    console.error('Retry failed:', retryError)
    
    if (retryCount.value < props.maxRetries) {
      // Try again after delay
      setTimeout(() => retryOperation(), props.retryDelay * retryCount.value)
    }
  } finally {
    retrying.value = false
  }
}

const reloadComponent = async () => {
  reloading.value = true
  
  try {
    recoveryInProgress.value = true
    recoveryMessage.value = t('error.reloadingComponent')
    
    // Simulate component reload
    for (let i = 0; i <= 100; i += 20) {
      recoveryProgress.value = i
      await new Promise(resolve => setTimeout(resolve, 150))
    }
    
    // Force component re-render
    hasError.value = false
    currentError.value = null
    errorInfo.value = null
    recoveryInProgress.value = false
    recoveryProgress.value = 0
    
    emit('recovered')
    
  } finally {
    reloading.value = false
  }
}

const reportError = async () => {
  if (!currentError.value) return
  
  reporting.value = true
  
  try {
    // Prepare error report
    const errorReport = {
      error_id: errorId.value,
      timestamp: errorTimestamp.value,
      component_name: props.componentName,
      error_name: currentError.value.name,
      error_message: currentError.value.message,
      error_stack: currentError.value.stack,
      error_info: errorInfo.value,
      user_agent: navigator.userAgent,
      url: window.location.href,
      retry_count: retryCount.value
    }
    
    // Send error report (mock implementation)
    console.log('Error report:', errorReport)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    emit('reportSent', errorId.value)
    
  } catch (reportError) {
    console.error('Failed to report error:', reportError)
  } finally {
    reporting.value = false
  }
}

// Utility functions
const generateErrorId = (): string => {
  return `err-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// Global error handler
onMounted(() => {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason)
    
    const error = event.reason instanceof Error 
      ? event.reason 
      : new Error(String(event.reason))
    
    handleError(error, { type: 'unhandledrejection' })
  })
  
  // Handle global errors
  window.addEventListener('error', (event) => {
    console.error('Global error:', event.error)
    
    if (event.error) {
      handleError(event.error, { 
        type: 'global',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      })
    }
  })
})
</script>

<style scoped>
.error-boundary {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-card {
  background: linear-gradient(135deg, rgba(139, 0, 0, 0.1), rgba(75, 0, 0, 0.2));
  border: 2px solid rgba(239, 68, 68, 0.3);
  max-width: 600px;
  margin: 0 auto;
}

.error-card :deep(.card-content) {
  background: rgba(0, 0, 0, 0.3);
}

@keyframes pulse-error {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-pulse-error {
  animation: pulse-error 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
