<template>
  <div class="performance-monitor bg-wfrp-dark border border-wfrp-gray-light rounded-lg p-4">
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center space-x-2">
        <ChartBarIcon class="w-5 h-5 text-wfrp-gold" />
        <h3 class="font-semibold text-wfrp-gold">{{ t('tavern.performance.title') }}</h3>
      </div>
      <div class="flex items-center space-x-2">
        <button
          @click="resetMetrics"
          class="text-xs text-gray-400 hover:text-wfrp-gold transition-colors"
        >
          {{ t('tavern.performance.reset') }}
        </button>
        <button
          @click="toggleAutoRefresh"
          class="text-xs px-2 py-1 rounded transition-colors"
          :class="autoRefresh ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'"
        >
          {{ autoRefresh ? t('tavern.performance.autoOn') : t('tavern.performance.autoOff') }}
        </button>
      </div>
    </div>

    <!-- Metrics Grid -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
      <!-- Render Time -->
      <div class="metric-card bg-wfrp-gray/30 rounded-lg p-3 text-center">
        <div class="text-lg font-bold" :class="getRenderTimeColor(metrics.renderTime)">
          {{ metrics.renderTime.toFixed(1) }}ms
        </div>
        <div class="text-xs text-gray-400">{{ t('tavern.performance.renderTime') }}</div>
      </div>

      <!-- API Calls -->
      <div class="metric-card bg-wfrp-gray/30 rounded-lg p-3 text-center">
        <div class="text-lg font-bold text-blue-400">{{ metrics.apiCalls }}</div>
        <div class="text-xs text-gray-400">{{ t('tavern.performance.apiCalls') }}</div>
      </div>

      <!-- Cache Hit Rate -->
      <div class="metric-card bg-wfrp-gray/30 rounded-lg p-3 text-center">
        <div class="text-lg font-bold" :class="getCacheHitRateColor(cacheStats.hitRate)">
          {{ cacheStats.hitRate.toFixed(1) }}%
        </div>
        <div class="text-xs text-gray-400">{{ t('tavern.performance.cacheHitRate') }}</div>
      </div>

      <!-- Memory Usage -->
      <div class="metric-card bg-wfrp-gray/30 rounded-lg p-3 text-center">
        <div class="text-lg font-bold text-purple-400">{{ formatBytes(cacheStats.memoryUsage) }}</div>
        <div class="text-xs text-gray-400">{{ t('tavern.performance.memoryUsage') }}</div>
      </div>
    </div>

    <!-- Detailed Stats -->
    <div class="space-y-3">
      <!-- Cache Details -->
      <div class="bg-wfrp-gray/20 rounded-lg p-3">
        <h4 class="text-sm font-semibold text-white mb-2">{{ t('tavern.performance.cacheDetails') }}</h4>
        <div class="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span class="text-gray-400">{{ t('tavern.performance.cacheSize') }}:</span>
            <span class="text-white ml-1">{{ cacheStats.size }}</span>
          </div>
          <div>
            <span class="text-gray-400">{{ t('tavern.performance.cacheHits') }}:</span>
            <span class="text-green-400 ml-1">{{ metrics.cacheHits }}</span>
          </div>
          <div>
            <span class="text-gray-400">{{ t('tavern.performance.cacheMisses') }}:</span>
            <span class="text-red-400 ml-1">{{ metrics.cacheMisses }}</span>
          </div>
        </div>
      </div>

      <!-- Performance Tips -->
      <div v-if="performanceTips.length > 0" class="bg-yellow-900/20 border border-yellow-600/30 rounded-lg p-3">
        <h4 class="text-sm font-semibold text-yellow-400 mb-2">
          <ExclamationTriangleIcon class="w-4 h-4 inline mr-1" />
          {{ t('tavern.performance.tips') }}
        </h4>
        <ul class="text-sm text-yellow-200 space-y-1">
          <li v-for="tip in performanceTips" :key="tip" class="flex items-start">
            <span class="text-yellow-400 mr-2">•</span>
            {{ tip }}
          </li>
        </ul>
      </div>

      <!-- Real-time Chart (Simple) -->
      <div class="bg-wfrp-gray/20 rounded-lg p-3">
        <h4 class="text-sm font-semibold text-white mb-2">{{ t('tavern.performance.renderTimeHistory') }}</h4>
        <div class="flex items-end space-x-1 h-16">
          <div
            v-for="(time, index) in renderTimeHistory"
            :key="index"
            class="bg-wfrp-gold rounded-t flex-1 min-w-0 transition-all duration-300"
            :style="{ height: `${Math.min(time / maxRenderTime * 100, 100)}%` }"
            :title="`${time.toFixed(1)}ms`"
          ></div>
        </div>
        <div class="flex justify-between text-xs text-gray-400 mt-1">
          <span>0ms</span>
          <span>{{ maxRenderTime.toFixed(0) }}ms</span>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex justify-between items-center mt-4 pt-3 border-t border-wfrp-gray-light/30">
      <div class="text-xs text-gray-400">
        {{ t('tavern.performance.lastUpdate') }}: {{ formatTime(metrics.lastUpdate) }}
      </div>
      <div class="flex space-x-2">
        <button
          @click="clearCache"
          class="text-xs px-2 py-1 bg-red-600/20 text-red-400 rounded hover:bg-red-600/30 transition-colors"
        >
          {{ t('tavern.performance.clearCache') }}
        </button>
        <button
          @click="exportMetrics"
          class="text-xs px-2 py-1 bg-wfrp-gold/20 text-wfrp-gold rounded hover:bg-wfrp-gold/30 transition-colors"
        >
          {{ t('tavern.performance.export') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernPerformance } from '@/utils/tavernPerformanceOptimizer'
import {
  ChartBarIcon,
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()
const { metrics, cacheStats, resetMetrics: performanceResetMetrics, cleanup } = useTavernPerformance()

// Stan komponentu
const autoRefresh = ref(true)
const renderTimeHistory = ref<number[]>([])
const maxHistoryLength = 20

// Computed properties
const maxRenderTime = computed(() => {
  return Math.max(...renderTimeHistory.value, 50) // Minimum 50ms dla skali
})

const performanceTips = computed(() => {
  const tips: string[] = []
  
  if (metrics.value.renderTime > 100) {
    tips.push(t('tavern.performance.tip.slowRender'))
  }
  
  if (cacheStats.value.hitRate < 50) {
    tips.push(t('tavern.performance.tip.lowCacheHit'))
  }
  
  if (cacheStats.value.memoryUsage > 1024 * 1024) { // 1MB
    tips.push(t('tavern.performance.tip.highMemory'))
  }
  
  if (metrics.value.apiCalls > 50) {
    tips.push(t('tavern.performance.tip.manyApiCalls'))
  }
  
  return tips
})

// Metody
const getRenderTimeColor = (time: number) => {
  if (time < 16) return 'text-green-400' // 60fps
  if (time < 33) return 'text-yellow-400' // 30fps
  return 'text-red-400' // <30fps
}

const getCacheHitRateColor = (rate: number) => {
  if (rate > 80) return 'text-green-400'
  if (rate > 50) return 'text-yellow-400'
  return 'text-red-400'
}

const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const toggleAutoRefresh = () => {
  autoRefresh.value = !autoRefresh.value
}

const resetMetrics = () => {
  performanceResetMetrics()
  renderTimeHistory.value = []
}

const clearCache = () => {
  cleanup()
}

const exportMetrics = () => {
  const data = {
    timestamp: new Date().toISOString(),
    metrics: metrics.value,
    cacheStats: cacheStats.value,
    renderTimeHistory: renderTimeHistory.value,
    tips: performanceTips.value
  }
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = `tavern-performance-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(url)
}

const updateRenderTimeHistory = () => {
  renderTimeHistory.value.push(metrics.value.renderTime)
  
  if (renderTimeHistory.value.length > maxHistoryLength) {
    renderTimeHistory.value.shift()
  }
}

// Auto refresh
let refreshInterval: NodeJS.Timeout | null = null

const startAutoRefresh = () => {
  if (refreshInterval) return
  
  refreshInterval = setInterval(() => {
    if (autoRefresh.value) {
      updateRenderTimeHistory()
    }
  }, 1000)
}

const stopAutoRefresh = () => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
    refreshInterval = null
  }
}

// Lifecycle
onMounted(() => {
  startAutoRefresh()
  
  // Inicjalna historia
  for (let i = 0; i < maxHistoryLength; i++) {
    renderTimeHistory.value.push(0)
  }
})

onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.metric-card {
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Animacja dla wykresów */
.bg-wfrp-gold {
  transition: height 0.3s ease;
}

/* Responsywność */
@media (max-width: 768px) {
  .grid-cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  
  .grid-cols-3 {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
}
</style>
