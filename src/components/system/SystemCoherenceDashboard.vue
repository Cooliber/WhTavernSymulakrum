<template>
  <WfrpCard title="Dashboard Spójności Systemu - Warhammer Fantasy GM Assistant" padding="lg" class="coherence-dashboard">
    <div class="space-y-6">
      <!-- System Overview -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold" :class="getCoherenceColor(systemCoherence.overall_score)">
            {{ systemCoherence.overall_score }}%
          </div>
          <div class="text-sm text-gray-400">{{ t('coherence.overallCoherence') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold text-green-400">{{ systemCoherence.integrated_systems }}</div>
          <div class="text-sm text-gray-400">{{ t('coherence.integratedSystems') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold text-blue-400">{{ systemCoherence.data_consistency }}%</div>
          <div class="text-sm text-gray-400">{{ t('coherence.dataConsistency') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-3xl font-bold text-purple-400">{{ systemCoherence.performance_score }}%</div>
          <div class="text-sm text-gray-400">{{ t('coherence.performanceScore') }}</div>
        </div>
      </div>

      <!-- Integration Status -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Service Integration Matrix -->
        <WfrpCard title="Macierz Integracji Usług" padding="md">
          <div class="space-y-3">
            <div
              v-for="integration in serviceIntegrations"
              :key="`${integration.service_a}-${integration.service_b}`"
              class="flex items-center justify-between p-3 bg-wfrp-dark bg-opacity-50 rounded"
            >
              <div class="flex items-center space-x-3">
                <div class="w-3 h-3 rounded-full" :class="getIntegrationStatusColor(integration.status)"></div>
                <div>
                  <div class="font-medium text-white">
                    {{ t(`services.${integration.service_a}`) }} ↔ {{ t(`services.${integration.service_b}`) }}
                  </div>
                  <div class="text-xs text-gray-400">{{ integration.connection_type }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm" :class="getPerformanceColor(integration.performance)">
                  {{ integration.performance }}%
                </div>
                <div class="text-xs text-gray-400">{{ integration.last_sync }}</div>
              </div>
            </div>
          </div>
        </WfrpCard>

        <!-- Data Flow Visualization -->
        <WfrpCard title="Wizualizacja Przepływu Danych" padding="md">
          <div class="space-y-4">
            <div
              v-for="flow in dataFlows"
              :key="flow.id"
              class="relative"
            >
              <div class="flex items-center space-x-2 mb-2">
                <div class="w-2 h-2 rounded-full" :class="getFlowStatusColor(flow.status)"></div>
                <span class="text-sm font-medium text-white">{{ flow.name }}</span>
                <span class="text-xs text-gray-400">({{ flow.throughput }}/s)</span>
              </div>
              
              <div class="flex items-center space-x-2">
                <div
                  v-for="(step, index) in flow.steps"
                  :key="index"
                  class="flex items-center"
                >
                  <div class="px-2 py-1 bg-wfrp-gray rounded text-xs text-white">
                    {{ t(`services.${step}`) }}
                  </div>
                  <div v-if="index < flow.steps.length - 1" class="mx-2 text-gray-400">→</div>
                </div>
              </div>
              
              <div class="w-full bg-wfrp-gray rounded-full h-2 mt-2">
                <div
                  class="h-2 rounded-full transition-all duration-300"
                  :class="getFlowProgressColor(flow.health)"
                  :style="{ width: `${flow.health}%` }"
                ></div>
              </div>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- System Health Matrix -->
      <WfrpCard title="Macierz Kondycji Systemu" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div
            v-for="system in systemHealth"
            :key="system.name"
            class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center"
          >
            <div class="text-lg font-semibold" :class="getHealthColor(system.health)">
              {{ system.health }}%
            </div>
            <div class="text-sm text-gray-400 mb-2">{{ t(`services.${system.name}`) }}</div>
            
            <div class="space-y-1">
              <div class="flex justify-between text-xs">
                <span class="text-gray-400">{{ t('coherence.responseTime') }}:</span>
                <span class="text-white">{{ system.response_time }}ms</span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-gray-400">{{ t('coherence.errorRate') }}:</span>
                <span :class="getErrorRateColor(system.error_rate)">{{ system.error_rate }}%</span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-gray-400">{{ t('coherence.uptime') }}:</span>
                <span class="text-white">{{ system.uptime }}%</span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Integration Tests Status -->
      <WfrpCard title="Status Testów Integracyjnych" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Test Results Summary -->
          <div class="space-y-4">
            <h4 class="font-semibold text-wfrp-gold">{{ t('coherence.testResults') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.totalTests') }}:</span>
                <span class="text-white">{{ integrationTests.total_tests }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.passedTests') }}:</span>
                <span class="text-green-400">{{ integrationTests.passed_tests }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.failedTests') }}:</span>
                <span class="text-red-400">{{ integrationTests.failed_tests }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.testCoverage') }}:</span>
                <span class="text-white">{{ integrationTests.coverage }}%</span>
              </div>
            </div>
          </div>

          <!-- Recent Test Results -->
          <div class="space-y-4">
            <h4 class="font-semibold text-wfrp-gold">{{ t('coherence.recentTests') }}</h4>
            <div class="space-y-2 max-h-32 overflow-y-auto">
              <div
                v-for="test in integrationTests.recent_results"
                :key="test.name"
                class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded"
              >
                <div class="flex items-center space-x-2">
                  <div class="w-2 h-2 rounded-full" :class="test.success ? 'bg-green-400' : 'bg-red-400'"></div>
                  <span class="text-xs text-white">{{ test.name }}</span>
                </div>
                <span class="text-xs text-gray-400">{{ test.duration }}ms</span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- GitHub Integration Status -->
      <WfrpCard title="Status Integracji GitHub" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('coherence.syncStatus') }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.lastSync') }}:</span>
                <span class="text-white">{{ githubStatus.last_sync }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.pendingChanges') }}:</span>
                <span class="text-white">{{ githubStatus.pending_changes }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.syncEnabled') }}:</span>
                <span :class="githubStatus.sync_enabled ? 'text-green-400' : 'text-red-400'">
                  {{ githubStatus.sync_enabled ? t('common.yes') : t('common.no') }}
                </span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('coherence.repositoryInfo') }}</h4>
            <div class="space-y-2">
              <div class="text-sm">
                <span class="text-gray-400">{{ t('coherence.repository') }}:</span>
                <a 
                  href="https://github.com/Cooliber/PasterzWH" 
                  target="_blank" 
                  class="text-blue-400 hover:text-blue-300 ml-1"
                >
                  Cooliber/PasterzWH
                </a>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.branch') }}:</span>
                <span class="text-white">main</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('coherence.lastCommit') }}:</span>
                <span class="text-white">{{ githubStatus.last_commit }}</span>
              </div>
            </div>
          </div>

          <div class="space-y-3">
            <h4 class="font-semibold text-wfrp-gold">{{ t('coherence.syncErrors') }}</h4>
            <div class="space-y-1 max-h-20 overflow-y-auto">
              <div
                v-for="error in githubStatus.sync_errors"
                :key="error"
                class="text-xs text-red-400 p-1 bg-red-900 bg-opacity-20 rounded"
              >
                {{ error }}
              </div>
              <div v-if="githubStatus.sync_errors.length === 0" class="text-xs text-green-400">
                {{ t('coherence.noErrors') }}
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- System Actions -->
      <WfrpCard title="Akcje Systemowe" padding="md">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="runCoherenceCheck"
            :loading="actionLoading.coherenceCheck"
          >
            <CheckCircleIcon class="w-4 h-4 mr-2" />
            {{ t('coherence.runCoherenceCheck') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="runIntegrationTests"
            :loading="actionLoading.integrationTests"
          >
            <BeakerIcon class="w-4 h-4 mr-2" />
            {{ t('coherence.runIntegrationTests') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="synchronizeAllSystems"
            :loading="actionLoading.synchronize"
          >
            <ArrowPathIcon class="w-4 h-4 mr-2" />
            {{ t('coherence.synchronizeAll') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="exportSystemState"
            :loading="actionLoading.export"
          >
            <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
            {{ t('coherence.exportState') }}
          </WfrpButton>
        </div>
      </WfrpCard>

      <!-- Recommendations -->
      <WfrpCard title="Rekomendacje Spójności" padding="md" v-if="recommendations.length > 0">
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
                    {{ t(`coherence.priority.${recommendation.priority}`) }}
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
                {{ t('coherence.fix') }}
              </WfrpButton>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { SystemIntegrationManager } from '@/services/system-integration-manager'
import { ComprehensiveIntegrationTestSuite } from '@/services/comprehensive-integration-test-suite'
import { GitHubSyncService } from '@/services/github-sync-service'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  CheckCircleIcon,
  BeakerIcon,
  ArrowPathIcon,
  DocumentArrowDownIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const integrationManager = new SystemIntegrationManager()
const testSuite = new ComprehensiveIntegrationTestSuite()
const githubSync = new GitHubSyncService()

// State
const systemCoherence = ref({
  overall_score: 92,
  integrated_systems: 9,
  data_consistency: 95,
  performance_score: 88
})

const serviceIntegrations = ref([
  {
    service_a: 'npc_generator',
    service_b: 'emotional_manager',
    status: 'connected',
    connection_type: 'direct',
    performance: 94,
    last_sync: '2 min ago'
  },
  {
    service_a: 'emotional_manager',
    service_b: 'timeline_engine',
    status: 'connected',
    connection_type: 'event_bus',
    performance: 89,
    last_sync: '1 min ago'
  },
  {
    service_a: 'timeline_engine',
    service_b: 'environment_manager',
    status: 'connected',
    connection_type: 'api',
    performance: 91,
    last_sync: '3 min ago'
  },
  {
    service_a: 'environment_manager',
    service_b: 'orchestrator',
    status: 'connected',
    connection_type: 'direct',
    performance: 96,
    last_sync: '1 min ago'
  }
])

const dataFlows = ref([
  {
    id: 'npc_creation_flow',
    name: 'Przepływ tworzenia BN',
    steps: ['npc_generator', 'emotional_manager', 'timeline_engine'],
    status: 'active',
    throughput: 12,
    health: 94
  },
  {
    id: 'event_propagation_flow',
    name: 'Propagacja zdarzeń',
    steps: ['timeline_engine', 'emotional_manager', 'environment_manager'],
    status: 'active',
    throughput: 8,
    health: 87
  },
  {
    id: 'environment_response_flow',
    name: 'Odpowiedź środowiskowa',
    steps: ['environment_manager', 'emotional_manager', 'npc_generator'],
    status: 'active',
    throughput: 15,
    health: 91
  }
])

const systemHealth = ref([
  { name: 'npc_generator', health: 95, response_time: 120, error_rate: 0.2, uptime: 99.8 },
  { name: 'emotional_manager', health: 92, response_time: 85, error_rate: 0.5, uptime: 99.5 },
  { name: 'timeline_engine', health: 88, response_time: 150, error_rate: 1.2, uptime: 98.9 },
  { name: 'environment_manager', health: 94, response_time: 95, error_rate: 0.3, uptime: 99.7 },
  { name: 'orchestrator', health: 96, response_time: 75, error_rate: 0.1, uptime: 99.9 }
])

const integrationTests = ref({
  total_tests: 24,
  passed_tests: 22,
  failed_tests: 2,
  coverage: 89,
  recent_results: [
    { name: 'npc_creation_flow', success: true, duration: 1250 },
    { name: 'environment_emotion_integration', success: true, duration: 890 },
    { name: 'event_multi_system_impact', success: false, duration: 2100 },
    { name: 'concurrent_system_updates', success: true, duration: 1680 },
    { name: 'system_synchronization', success: false, duration: 3200 }
  ]
})

const githubStatus = ref({
  last_sync: '15 min ago',
  pending_changes: 3,
  sync_enabled: false,
  last_commit: '2 hours ago',
  sync_errors: []
})

const recommendations = ref([
  {
    id: 'rec1',
    priority: 'high',
    category: 'performance',
    message: 'Optymalizuj czas odpowiedzi silnika osi czasu',
    impact: 'Poprawi ogólną wydajność systemu o 15%',
    action: 'optimize_timeline_engine'
  },
  {
    id: 'rec2',
    priority: 'medium',
    category: 'integration',
    message: 'Napraw 2 nieudane testy integracyjne',
    impact: 'Zwiększy pokrycie testów do 95%',
    action: 'fix_integration_tests'
  }
])

const actionLoading = ref({
  coherenceCheck: false,
  integrationTests: false,
  synchronize: false,
  export: false
})

// Methods
const runCoherenceCheck = async () => {
  actionLoading.value.coherenceCheck = true
  
  try {
    const health = await integrationManager.getSystemHealth()
    
    // Update system coherence based on health check
    systemCoherence.value.overall_score = health.overall_health
    systemCoherence.value.integrated_systems = health.active_services.length
    
    console.log('Coherence check completed:', health)
    
  } finally {
    actionLoading.value.coherenceCheck = false
  }
}

const runIntegrationTests = async () => {
  actionLoading.value.integrationTests = true
  
  try {
    const results = await testSuite.runComprehensiveTests()
    
    // Update test results
    integrationTests.value = {
      total_tests: results.total_tests,
      passed_tests: results.passed_tests,
      failed_tests: results.failed_tests,
      coverage: Math.round((results.passed_tests / results.total_tests) * 100),
      recent_results: results.test_results.slice(-5).map(test => ({
        name: test.test_name,
        success: test.success,
        duration: test.duration_ms
      }))
    }
    
    console.log('Integration tests completed:', results)
    
  } finally {
    actionLoading.value.integrationTests = false
  }
}

const synchronizeAllSystems = async () => {
  actionLoading.value.synchronize = true
  
  try {
    await integrationManager.synchronizeServices()
    
    // Update last sync times
    serviceIntegrations.value.forEach(integration => {
      integration.last_sync = 'just now'
    })
    
    console.log('System synchronization completed')
    
  } finally {
    actionLoading.value.synchronize = false
  }
}

const exportSystemState = async () => {
  actionLoading.value.export = true
  
  try {
    await githubSync.exportSystemState()
    
    // Update GitHub status
    githubStatus.value.pending_changes += 1
    githubStatus.value.last_sync = 'just now'
    
    console.log('System state exported')
    
  } finally {
    actionLoading.value.export = false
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
const getCoherenceColor = (score: number): string => {
  if (score >= 90) return 'text-green-400'
  if (score >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getIntegrationStatusColor = (status: string): string => {
  const colors = {
    connected: 'bg-green-400',
    degraded: 'bg-yellow-400',
    disconnected: 'bg-red-400'
  }
  return colors[status] || 'bg-gray-400'
}

const getPerformanceColor = (performance: number): string => {
  if (performance >= 90) return 'text-green-400'
  if (performance >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getFlowStatusColor = (status: string): string => {
  const colors = {
    active: 'bg-green-400',
    degraded: 'bg-yellow-400',
    inactive: 'bg-red-400'
  }
  return colors[status] || 'bg-gray-400'
}

const getFlowProgressColor = (health: number): string => {
  if (health >= 90) return 'bg-green-400'
  if (health >= 70) return 'bg-yellow-400'
  return 'bg-red-400'
}

const getHealthColor = (health: number): string => {
  if (health >= 90) return 'text-green-400'
  if (health >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getErrorRateColor = (rate: number): string => {
  if (rate < 1) return 'text-green-400'
  if (rate < 5) return 'text-yellow-400'
  return 'text-red-400'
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

// Lifecycle
onMounted(async () => {
  // Initialize services
  await integrationManager.initializeSession('coherence-dashboard-session')
  await githubSync.initialize()
  
  // Update GitHub status
  githubStatus.value = githubSync.getSyncStatus()
  
  console.log('System Coherence Dashboard initialized')
})

onUnmounted(async () => {
  await integrationManager.shutdown()
})
</script>

<style scoped>
.coherence-dashboard {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(40, 20, 60, 0.95));
  border: 3px solid rgba(212, 175, 55, 0.6);
}
</style>
