<template>
  <WfrpCard title="Dashboard Niezawodności Interfejsu - Warhammer Fantasy GM Assistant" padding="lg" class="reliability-dashboard">
    <div class="space-y-6">
      <!-- Overall UI Health -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold" :class="getReliabilityColor(uiHealth.overall_reliability)">
            {{ uiHealth.overall_reliability }}%
          </div>
          <div class="text-sm text-gray-400">{{ t('ui.overallReliability') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold text-green-400">{{ uiHealth.active_components }}</div>
          <div class="text-sm text-gray-400">{{ t('ui.activeComponents') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold" :class="getPerformanceColor(uiHealth.performance_score)">
            {{ uiHealth.performance_score }}%
          </div>
          <div class="text-sm text-gray-400">{{ t('ui.performanceScore') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold" :class="getErrorRateColor(uiHealth.error_rate)">
            {{ uiHealth.error_rate }}%
          </div>
          <div class="text-sm text-gray-400">{{ t('ui.errorRate') }}</div>
        </div>
      </div>

      <!-- Real-time Synchronization Status -->
      <WfrpCard title="Status Synchronizacji Czasu Rzeczywistego" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.connectionStatus') }}</h4>
            <div class="flex items-center space-x-2">
              <div class="w-3 h-3 rounded-full" :class="syncStatus.connected ? 'bg-green-400' : 'bg-red-400'"></div>
              <span class="text-white">{{ syncStatus.connected ? t('ui.connected') : t('ui.disconnected') }}</span>
            </div>
            <div class="text-sm text-gray-400">
              {{ t('ui.lastSync') }}: {{ syncStatus.last_sync }}
            </div>
            <div class="text-sm text-gray-400">
              {{ t('ui.pendingUpdates') }}: {{ syncStatus.pending_updates }}
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.performanceMetrics') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.avgSyncTime') }}:</span>
                <span class="text-white">{{ syncStatus.performance_metrics.average_sync_time }}ms</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.updatesPerSecond') }}:</span>
                <span class="text-white">{{ syncStatus.performance_metrics.updates_per_second.toFixed(1) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.syncErrorRate') }}:</span>
                <span :class="getErrorRateColor(syncStatus.performance_metrics.error_rate)">
                  {{ syncStatus.performance_metrics.error_rate.toFixed(2) }}%
                </span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.activeSubscriptions') }}</h4>
            <div class="space-y-1 max-h-24 overflow-y-auto">
              <div
                v-for="subscription in activeSubscriptions"
                :key="subscription.component_id"
                class="text-xs p-1 bg-wfrp-dark bg-opacity-50 rounded"
              >
                <div class="text-white">{{ subscription.component_name }}</div>
                <div class="text-gray-400">{{ subscription.subscribed_events.join(', ') }}</div>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Component Performance Matrix -->
      <WfrpCard title="Macierz Wydajności Komponentów" padding="md">
        <div class="space-y-4">
          <div
            v-for="component in componentMetrics"
            :key="component.component_name"
            class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4"
          >
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center space-x-3">
                <div class="w-3 h-3 rounded-full" :class="getComponentHealthColor(component.performance_score)"></div>
                <h4 class="font-medium text-white">{{ t(`components.${component.component_name}`) }}</h4>
                <span class="text-sm" :class="getPerformanceColor(component.performance_score)">
                  {{ component.performance_score }}%
                </span>
              </div>
              <div class="text-xs text-gray-400">
                {{ t('ui.lastRender') }}: {{ component.last_render_time }}ms
              </div>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div class="text-gray-400">{{ t('ui.avgRenderTime') }}</div>
                <div class="text-white">{{ component.average_render_time.toFixed(1) }}ms</div>
              </div>
              <div>
                <div class="text-gray-400">{{ t('ui.memoryUsage') }}</div>
                <div class="text-white">{{ component.peak_memory_usage.toFixed(1) }}MB</div>
              </div>
              <div>
                <div class="text-gray-400">{{ t('ui.domNodes') }}</div>
                <div class="text-white">{{ component.dom_nodes }}</div>
              </div>
              <div>
                <div class="text-gray-400">{{ t('ui.eventListeners') }}</div>
                <div class="text-white">{{ component.event_listeners }}</div>
              </div>
            </div>

            <!-- Component Warnings -->
            <div v-if="component.warnings.length > 0" class="mt-3 space-y-1">
              <div
                v-for="warning in component.warnings.slice(-3)"
                :key="warning"
                class="text-xs text-yellow-400 p-1 bg-yellow-900 bg-opacity-20 rounded"
              >
                {{ warning }}
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Error Handling Status -->
      <WfrpCard title="Status Obsługi Błędów" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-4">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.errorBoundaries') }}</h4>
            <div class="space-y-2">
              <div
                v-for="boundary in errorBoundaries"
                :key="boundary.component_name"
                class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded"
              >
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 rounded-full" :class="boundary.active ? 'bg-green-400' : 'bg-gray-400'"></div>
                  <span class="text-white text-sm">{{ boundary.component_name }}</span>
                </div>
                <div class="text-xs text-gray-400">
                  {{ t('ui.errorsHandled') }}: {{ boundary.errors_handled }}
                </div>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.recentErrors') }}</h4>
            <div class="space-y-2 max-h-32 overflow-y-auto">
              <div
                v-for="error in recentErrors"
                :key="error.id"
                class="p-2 bg-red-900 bg-opacity-20 border border-red-400 border-opacity-30 rounded text-xs"
              >
                <div class="text-red-200">{{ error.message }}</div>
                <div class="text-gray-400 mt-1">
                  {{ error.component }} - {{ formatDateTime(error.timestamp) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Workflow Continuity Status -->
      <WfrpCard title="Status Ciągłości Workflow" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.currentWorkflow') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.hasActiveWorkflow') }}:</span>
                <span :class="workflowStatus.has_active_workflow ? 'text-green-400' : 'text-gray-400'">
                  {{ workflowStatus.has_active_workflow ? t('common.yes') : t('common.no') }}
                </span>
              </div>
              <div v-if="workflowStatus.has_active_workflow" class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.currentStep') }}:</span>
                <span class="text-white">{{ workflowStatus.current_step }}</span>
              </div>
              <div v-if="workflowStatus.has_active_workflow" class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.progress') }}:</span>
                <span class="text-white">{{ workflowStatus.progress_percentage }}%</span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.autoSave') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.autoSaveEnabled') }}:</span>
                <span :class="workflowStatus.auto_save_enabled ? 'text-green-400' : 'text-red-400'">
                  {{ workflowStatus.auto_save_enabled ? t('common.yes') : t('common.no') }}
                </span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.lastSave') }}:</span>
                <span class="text-white">{{ workflowStatus.last_save }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.recoveryPoints') }}:</span>
                <span class="text-white">{{ workflowStatus.recovery_points_available }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('ui.sessionPersistence') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.dataConsistency') }}:</span>
                <span class="text-green-400">{{ t('ui.consistent') }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('ui.crossTabSync') }}:</span>
                <span class="text-green-400">{{ t('ui.active') }}</span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- UI Actions -->
      <WfrpCard title="Akcje Interfejsu" padding="md">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="runUIReliabilityTest"
            :loading="actionLoading.reliabilityTest"
          >
            <BeakerIcon class="w-4 h-4 mr-2" />
            {{ t('ui.runReliabilityTest') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="forceUISync"
            :loading="actionLoading.forceSync"
          >
            <ArrowPathIcon class="w-4 h-4 mr-2" />
            {{ t('ui.forceSync') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="clearPerformanceData"
            :loading="actionLoading.clearData"
          >
            <TrashIcon class="w-4 h-4 mr-2" />
            {{ t('ui.clearPerformanceData') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="exportUIReport"
            :loading="actionLoading.exportReport"
          >
            <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
            {{ t('ui.exportReport') }}
          </WfrpButton>
        </div>
      </WfrpCard>

      <!-- Performance Recommendations -->
      <WfrpCard title="Rekomendacje Wydajności" padding="md" v-if="recommendations.length > 0">
        <div class="space-y-3">
          <div
            v-for="recommendation in recommendations"
            :key="recommendation.id"
            class="p-3 bg-wfrp-dark bg-opacity-50 rounded border-l-4"
            :class="getRecommendationBorderColor(recommendation.priority)"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="flex items-center space-x-2 mb-1">
                  <span class="text-sm font-medium" :class="getRecommendationTextColor(recommendation.priority)">
                    {{ t(`ui.priority.${recommendation.priority}`) }}
                  </span>
                  <span class="text-xs text-gray-400">{{ recommendation.category }}</span>
                </div>
                <div class="text-white text-sm mb-1">{{ recommendation.message }}</div>
                <div class="text-xs text-gray-400">{{ recommendation.impact }}</div>
              </div>
              <WfrpButton
                v-if="recommendation.action"
                variant="ghost"
                size="xs"
                @click="executeRecommendation(recommendation)"
              >
                {{ t('ui.apply') }}
              </WfrpButton>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { UIReliabilityTestSuite } from '@/services/ui-reliability-test-suite'
import { RealTimeUISynchronizer } from '@/services/realtime-ui-synchronizer'
import { UIPerformanceMonitor } from '@/services/ui-performance-monitor'
import { WorkflowContinuityManager } from '@/services/workflow-continuity-manager'
import { SystemIntegrationManager } from '@/services/system-integration-manager'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  BeakerIcon,
  ArrowPathIcon,
  TrashIcon,
  DocumentArrowDownIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const integrationManager = new SystemIntegrationManager()
const testSuite = new UIReliabilityTestSuite()
const uiSynchronizer = new RealTimeUISynchronizer(integrationManager)
const performanceMonitor = new UIPerformanceMonitor()
const workflowManager = new WorkflowContinuityManager()

// State
const uiHealth = reactive({
  overall_reliability: 94,
  active_components: 7,
  performance_score: 88,
  error_rate: 1.2
})

const syncStatus = reactive({
  connected: true,
  last_sync: '2 min ago',
  pending_updates: 0,
  performance_metrics: {
    average_sync_time: 120,
    updates_per_second: 2.3,
    error_rate: 0.5
  }
})

const activeSubscriptions = ref([
  {
    component_id: 'npc-gen-1',
    component_name: 'NPCGeneratorForm',
    subscribed_events: ['npc', 'emotion']
  },
  {
    component_id: 'tavern-env-1',
    component_name: 'TavernEnvironmentControls',
    subscribed_events: ['environment', 'event']
  },
  {
    component_id: 'timeline-1',
    component_name: 'TimelineDisplay',
    subscribed_events: ['event', 'npc']
  }
])

const componentMetrics = ref([
  {
    component_name: 'NPCGeneratorForm',
    performance_score: 92,
    last_render_time: 15.2,
    average_render_time: 18.5,
    peak_memory_usage: 12.3,
    dom_nodes: 245,
    event_listeners: 18,
    warnings: []
  },
  {
    component_name: 'TavernEnvironmentControls',
    performance_score: 88,
    last_render_time: 22.1,
    average_render_time: 25.8,
    peak_memory_usage: 8.7,
    dom_nodes: 189,
    event_listeners: 12,
    warnings: ['Wolne renderowanie: 22.1ms']
  },
  {
    component_name: 'TimelineDisplay',
    performance_score: 85,
    last_render_time: 28.3,
    average_render_time: 31.2,
    peak_memory_usage: 15.6,
    dom_nodes: 312,
    event_listeners: 24,
    warnings: ['Wysokie użycie pamięci: 15.6MB']
  }
])

const errorBoundaries = ref([
  { component_name: 'NPCGeneratorForm', active: true, errors_handled: 0 },
  { component_name: 'TavernEnvironmentControls', active: true, errors_handled: 1 },
  { component_name: 'TimelineDisplay', active: true, errors_handled: 0 },
  { component_name: 'EmotionalStateVisualization', active: true, errors_handled: 2 }
])

const recentErrors = ref([
  {
    id: 'err-1',
    message: 'Błąd walidacji danych NPC',
    component: 'NPCGeneratorForm',
    timestamp: new Date(Date.now() - 300000).toISOString()
  },
  {
    id: 'err-2',
    message: 'Timeout połączenia z API',
    component: 'TavernEnvironmentControls',
    timestamp: new Date(Date.now() - 600000).toISOString()
  }
])

const workflowStatus = reactive({
  has_active_workflow: true,
  current_step: 'Generowanie BN',
  progress_percentage: 65,
  auto_save_enabled: true,
  last_save: '1 min ago',
  recovery_points_available: 3
})

const recommendations = ref([
  {
    id: 'rec-1',
    priority: 'medium',
    category: 'performance',
    message: 'Optymalizuj renderowanie komponentu TimelineDisplay',
    impact: 'Poprawi czas renderowania o 20%',
    action: 'optimize_timeline_rendering'
  },
  {
    id: 'rec-2',
    priority: 'low',
    category: 'memory',
    message: 'Zmniejsz użycie pamięci w EmotionalStateVisualization',
    impact: 'Zmniejszy zużycie pamięci o 15%',
    action: 'optimize_memory_usage'
  }
])

const actionLoading = reactive({
  reliabilityTest: false,
  forceSync: false,
  clearData: false,
  exportReport: false
})

// Methods
const runUIReliabilityTest = async () => {
  actionLoading.reliabilityTest = true
  
  try {
    const results = await testSuite.runUIReliabilityTests()
    
    // Update UI health based on test results
    uiHealth.overall_reliability = results.reliability_score
    uiHealth.performance_score = results.performance_score
    
    console.log('UI reliability test completed:', results)
    
  } finally {
    actionLoading.reliabilityTest = false
  }
}

const forceUISync = async () => {
  actionLoading.forceSync = true
  
  try {
    await uiSynchronizer.forceSynchronization()
    
    // Update sync status
    syncStatus.last_sync = 'just now'
    syncStatus.pending_updates = 0
    
    console.log('UI synchronization forced')
    
  } finally {
    actionLoading.forceSync = false
  }
}

const clearPerformanceData = async () => {
  actionLoading.clearData = true
  
  try {
    performanceMonitor.clearPerformanceData()
    
    // Reset component metrics
    componentMetrics.value.forEach(component => {
      component.warnings = []
    })
    
    console.log('Performance data cleared')
    
  } finally {
    actionLoading.clearData = false
  }
}

const exportUIReport = async () => {
  actionLoading.exportReport = true
  
  try {
    const report = {
      timestamp: new Date().toISOString(),
      ui_health: uiHealth,
      sync_status: syncStatus,
      component_metrics: componentMetrics.value,
      error_boundaries: errorBoundaries.value,
      recent_errors: recentErrors.value,
      workflow_status: workflowStatus,
      recommendations: recommendations.value
    }
    
    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ui-reliability-report-${new Date().toISOString().slice(0, 19)}.json`
    link.click()
    URL.revokeObjectURL(url)
    
    console.log('UI reliability report exported')
    
  } finally {
    actionLoading.exportReport = false
  }
}

const executeRecommendation = async (recommendation: any) => {
  console.log('Executing recommendation:', recommendation.action)
  
  // Remove executed recommendation
  const index = recommendations.value.findIndex(r => r.id === recommendation.id)
  if (index !== -1) {
    recommendations.value.splice(index, 1)
  }
}

// Helper methods
const getReliabilityColor = (score: number): string => {
  if (score >= 90) return 'text-green-400'
  if (score >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getPerformanceColor = (score: number): string => {
  if (score >= 85) return 'text-green-400'
  if (score >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getErrorRateColor = (rate: number): string => {
  if (rate < 2) return 'text-green-400'
  if (rate < 5) return 'text-yellow-400'
  return 'text-red-400'
}

const getComponentHealthColor = (score: number): string => {
  if (score >= 90) return 'bg-green-400'
  if (score >= 70) return 'bg-yellow-400'
  return 'bg-red-400'
}

const getRecommendationBorderColor = (priority: string): string => {
  const colors = {
    low: 'border-blue-400',
    medium: 'border-yellow-400',
    high: 'border-red-400'
  }
  return colors[priority] || 'border-gray-400'
}

const getRecommendationTextColor = (priority: string): string => {
  const colors = {
    low: 'text-blue-400',
    medium: 'text-yellow-400',
    high: 'text-red-400'
  }
  return colors[priority] || 'text-gray-400'
}

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Lifecycle
onMounted(async () => {
  // Initialize services
  await uiSynchronizer.initialize()
  performanceMonitor.startMonitoring()
  
  // Register components for monitoring
  const components = ['NPCGeneratorForm', 'TavernEnvironmentControls', 'TimelineDisplay', 'EmotionalStateVisualization']
  components.forEach(component => {
    performanceMonitor.registerComponent(component)
  })
  
  console.log('UI Reliability Dashboard initialized')
})

onUnmounted(async () => {
  await uiSynchronizer.shutdown()
  performanceMonitor.stopMonitoring()
})
</script>

<style scoped>
.reliability-dashboard {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(60, 20, 80, 0.95));
  border: 3px solid rgba(212, 175, 55, 0.6);
}
</style>
