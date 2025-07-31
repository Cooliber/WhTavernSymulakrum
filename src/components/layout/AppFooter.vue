<template>
  <footer class="bg-wfrp-gray border-t border-wfrp-gray-light">
    <div class="px-4 sm:px-6 lg:px-8 py-4">
      <div class="flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
        <!-- Left section - Credits -->
        <div class="flex items-center space-x-4 text-sm text-gray-400">
          <span>{{ t('footer.poweredBy') }}</span>
          <div class="flex items-center space-x-2">
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-wfrp-gold transition-colors"
            >
              Supabase
            </a>
            <span>•</span>
            <a
              href="https://openrouter.ai"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-wfrp-gold transition-colors"
            >
              OpenRouter
            </a>
            <span>•</span>
            <a
              href="https://vuejs.org"
              target="_blank"
              rel="noopener noreferrer"
              class="hover:text-wfrp-gold transition-colors"
            >
              Vue.js
            </a>
          </div>
        </div>

        <!-- Center section - Status -->
        <div class="flex items-center space-x-4">
          <!-- Connection status -->
          <div class="flex items-center space-x-2">
            <div
              :class="[
                'w-2 h-2 rounded-full',
                connectionStatus === 'connected' ? 'bg-green-500' : 
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' : 
                'bg-red-500'
              ]"
            ></div>
            <span class="text-xs text-gray-400">
              {{ connectionStatusText }}
            </span>
          </div>

          <!-- Usage indicator -->
          <div v-if="showUsage" class="flex items-center space-x-2 text-xs text-gray-400">
            <span>{{ t('footer.tokens') }}:</span>
            <span class="text-wfrp-gold">{{ tokensUsed }}/{{ tokensLimit }}</span>
          </div>
        </div>

        <!-- Right section - Links and version -->
        <div class="flex items-center space-x-4 text-sm text-gray-400">
          <a
            href="/docs"
            class="hover:text-wfrp-gold transition-colors"
          >
            {{ t('footer.help') }}
          </a>
          <a
            href="/privacy"
            class="hover:text-wfrp-gold transition-colors"
          >
            {{ t('footer.privacy') }}
          </a>
          <a
            href="https://github.com/your-username/warhammer-gm-assistant"
            target="_blank"
            rel="noopener noreferrer"
            class="hover:text-wfrp-gold transition-colors flex items-center space-x-1"
          >
            <span>{{ t('footer.github') }}</span>
            <ArrowTopRightOnSquareIcon class="w-3 h-3" />
          </a>
          <span class="text-xs">{{ t('footer.version') }} {{ version }}</span>
        </div>
      </div>

      <!-- Disclaimer -->
      <div class="mt-3 pt-3 border-t border-wfrp-gray-light">
        <p class="text-xs text-gray-500 text-center">
          {{ t('footer.disclaimer') }}
        </p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { ArrowTopRightOnSquareIcon } from '@heroicons/vue/24/outline'
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()

// State
const connectionStatus = ref<'connected' | 'connecting' | 'disconnected'>('connected')
const tokensUsed = ref(0)
const tokensLimit = ref(10000)
const version = ref('1.0.0')

// Computed
const connectionStatusText = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return t('status.connected')
    case 'connecting':
      return t('status.connecting')
    case 'disconnected':
      return t('status.disconnected')
    default:
      return t('status.unknown')
  }
})

const showUsage = computed(() => {
  // TODO: Get from auth store - only show for authenticated users
  return true
})

// Methods
const checkConnectionStatus = () => {
  // TODO: Implement actual connection check to Convex
  // For now, simulate connection status
  const isOnline = navigator.onLine
  connectionStatus.value = isOnline ? 'connected' : 'disconnected'
}

const updateUsageStats = () => {
  // TODO: Get actual usage stats from user store
  // For now, use mock data
  tokensUsed.value = Math.floor(Math.random() * 5000)
}

// Lifecycle
onMounted(() => {
  checkConnectionStatus()
  updateUsageStats()

  // Listen for online/offline events
  window.addEventListener('online', checkConnectionStatus)
  window.addEventListener('offline', checkConnectionStatus)

  // Update usage stats periodically
  const usageInterval = setInterval(updateUsageStats, 30000) // Every 30 seconds

  onUnmounted(() => {
    window.removeEventListener('online', checkConnectionStatus)
    window.removeEventListener('offline', checkConnectionStatus)
    clearInterval(usageInterval)
  })
})
</script>

<style scoped>
/* Subtle animations for status indicators */
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}

/* Link hover effects */
a:hover {
  text-decoration: none;
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .flex-col {
    text-align: center;
  }
}
</style>
