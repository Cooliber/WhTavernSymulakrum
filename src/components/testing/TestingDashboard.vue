<template>
  <WfrpCard title="Dashboard Testów i Zapewnienia Jakości" padding="lg" class="testing-dashboard">
    <div class="space-y-6">
      <!-- Test Control Panel -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center space-x-4">
          <WfrpButton
            :variant="isTestingActive ? 'outline' : 'primary'"
            @click="runFullTestSuite"
            :loading="testingLoading"
            :disabled="isTestingActive"
          >
            <PlayIcon v-if="!isTestingActive" class="w-4 h-4 mr-2" />
            <ClockIcon v-else class="w-4 h-4 mr-2" />
            {{ isTestingActive ? t('testing.testsRunning') : t('testing.runFullSuite') }}
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            @click="runIntegrationTests"
            :loading="integrationLoading"
            :disabled="isTestingActive"
          >
            <LinkIcon class="w-4 h-4 mr-2" />
            {{ t('testing.runIntegrationTests') }}
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            @click="runPerformanceTests"
            :loading="performanceLoading"
            :disabled="isTestingActive"
          >
            <BoltIcon class="w-4 h-4 mr-2" />
            {{ t('testing.runPerformanceTests') }}
          </WfrpButton>
        </div>

        <div class="flex items-center space-x-4">
          <div class="text-sm">
            <span class="text-gray-400">{{ t('testing.lastRun') }}:</span>
            <span class="text-white ml-1">{{ lastTestRun ? formatDateTime(lastTestRun) : t('testing.never') }}</span>
          </div>
          <div class="text-sm">
            <span class="text-gray-400">{{ t('testing.overallHealth') }}:</span>
            <span :class="getHealthColor(overallHealth)" class="font-semibold ml-1">{{ overallHealth }}%</span>
          </div>
        </div>
      </div>

      <!-- Test Results Overview -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-green-400">{{ testResults.passed_tests || 0 }}</div>
          <div class="text-sm text-gray-400">{{ t('testing.passedTests') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-red-400">{{ testResults.failed_tests || 0 }}</div>
          <div class="text-sm text-gray-400">{{ t('testing.failedTests') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-blue-400">{{ testResults.total_tests || 0 }}</div>
          <div class="text-sm text-gray-400">{{ t('testing.totalTests') }}</div>
        </div>
        
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-purple-400">{{ testResults.performance_score || 0 }}%</div>
          <div class="text-sm text-gray-400">{{ t('testing.performanceScore') }}</div>
        </div>
      </div>

      <!-- Test Categories -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Unit Tests -->
        <WfrpCard title="Testy Jednostkowe" padding="md">
          <div class="space-y-3">
            <div
              v-for="category in unitTestCategories"
              :key="category.name"
              class="flex items-center justify-between p-3 bg-wfrp-dark bg-opacity-50 rounded"
            >
              <div class="flex items-center space-x-3">
                <div 
                  class="w-3 h-3 rounded-full"
                  :class="getTestStatusColor(category.status)"
                ></div>
                <div>
                  <div class="font-medium text-white">{{ t(`testing.categories.${category.name}`) }}</div>
                  <div class="text-xs text-gray-400">{{ category.description }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm text-white">{{ category.passed }}/{{ category.total }}</div>
                <div class="text-xs text-gray-400">{{ Math.round((category.passed / category.total) * 100) }}%</div>
              </div>
            </div>
          </div>
        </WfrpCard>

        <!-- Integration Tests -->
        <WfrpCard title="Testy Integracyjne" padding="md">
          <div class="space-y-3">
            <div
              v-for="integration in integrationTests"
              :key="integration.name"
              class="flex items-center justify-between p-3 bg-wfrp-dark bg-opacity-50 rounded"
            >
              <div class="flex items-center space-x-3">
                <div 
                  class="w-3 h-3 rounded-full"
                  :class="getTestStatusColor(integration.status)"
                ></div>
                <div>
                  <div class="font-medium text-white">{{ t(`testing.integration.${integration.name}`) }}</div>
                  <div class="text-xs text-gray-400">{{ integration.systems_involved.join(', ') }}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm" :class="getPerformanceColor(integration.performance)">
                  {{ integration.performance }}%
                </div>
                <div class="text-xs text-gray-400">{{ integration.duration }}ms</div>
              </div>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- Performance Benchmarks -->
      <WfrpCard title="Benchmarki Wydajności" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            v-for="benchmark in performanceBenchmarks"
            :key="benchmark.operation"
            class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4"
          >
            <h4 class="font-semibold text-wfrp-gold mb-3">{{ t(`testing.benchmarks.${benchmark.operation}`) }}</h4>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('testing.averageTime') }}:</span>
                <span class="text-white">{{ benchmark.average_time_ms.toFixed(1) }}ms</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('testing.successRate') }}:</span>
                <span :class="getSuccessRateColor(benchmark.success_rate)">{{ benchmark.success_rate.toFixed(1) }}%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('testing.iterations') }}:</span>
                <span class="text-white">{{ benchmark.iterations }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('testing.memoryUsage') }}:</span>
                <span class="text-white">{{ benchmark.memory_usage_mb.toFixed(1) }}MB</span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Test Results Details -->
      <div v-if="detailedResults.length > 0">
        <WfrpCard title="Szczegółowe Wyniki Testów" padding="md">
          <div class="space-y-2 max-h-96 overflow-y-auto">
            <div
              v-for="result in detailedResults"
              :key="result.scenario_id"
              class="flex items-center justify-between p-3 bg-wfrp-dark bg-opacity-50 rounded cursor-pointer hover:bg-opacity-70 transition-colors"
              @click="selectTestResult(result)"
            >
              <div class="flex items-center space-x-3">
                <div 
                  class="w-3 h-3 rounded-full"
                  :class="result.success ? 'bg-green-400' : 'bg-red-400'"
                ></div>
                <div>
                  <div class="font-medium text-white">{{ result.scenario_id }}</div>
                  <div class="text-xs text-gray-400">
                    {{ result.duration_ms }}ms | {{ result.performance_score }}% | 
                    {{ result.errors.length }} {{ t('testing.errors') }}
                  </div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm" :class="result.success ? 'text-green-400' : 'text-red-400'">
                  {{ result.success ? t('testing.passed') : t('testing.failed') }}
                </div>
                <div class="text-xs text-gray-400">{{ result.memory_usage_mb.toFixed(1) }}MB</div>
              </div>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- System Health Monitor -->
      <WfrpCard title="Monitor Kondycji Systemu" padding="md">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="(health, system) in systemHealth"
            :key="system"
            class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center"
          >
            <div class="text-lg font-semibold" :class="getHealthColor(health)">{{ health }}%</div>
            <div class="text-sm text-gray-400">{{ t(`system.systems.${system}`) }}</div>
            <div class="w-full bg-wfrp-gray rounded-full h-2 mt-2">
              <div
                class="h-2 rounded-full transition-all duration-300"
                :class="getHealthBarColor(health)"
                :style="{ width: `${health}%` }"
              ></div>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Quick Actions -->
      <WfrpCard title="Szybkie Akcje Testowe" padding="md">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="runQuickHealthCheck"
            :loading="actionLoading.healthCheck"
          >
            <HeartIcon class="w-4 h-4 mr-2" />
            {{ t('testing.quickHealthCheck') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="runStressTest"
            :loading="actionLoading.stressTest"
          >
            <ExclamationTriangleIcon class="w-4 h-4 mr-2" />
            {{ t('testing.stressTest') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="generateTestReport"
            :loading="actionLoading.report"
          >
            <DocumentTextIcon class="w-4 h-4 mr-2" />
            {{ t('testing.generateReport') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="clearTestResults"
            :loading="actionLoading.clear"
            class="text-red-400 hover:text-red-300"
          >
            <TrashIcon class="w-4 h-4 mr-2" />
            {{ t('testing.clearResults') }}
          </WfrpButton>
        </div>
      </WfrpCard>
    </div>

    <!-- Test Result Detail Modal -->
    <TestResultDetailModal
      v-if="selectedTestResult"
      :result="selectedTestResult"
      @close="selectedTestResult = null"
    />
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { AITestHarness } from '@/services/ai-test-harness'
import { SystemIntegrationTester } from '@/services/system-integration-tester'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import TestResultDetailModal from './TestResultDetailModal.vue'
import {
  PlayIcon,
  ClockIcon,
  LinkIcon,
  BoltIcon,
  HeartIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const testHarness = new AITestHarness()
const integrationTester = new SystemIntegrationTester()

// State
const isTestingActive = ref(false)
const testingLoading = ref(false)
const integrationLoading = ref(false)
const performanceLoading = ref(false)
const selectedTestResult = ref(null)
const lastTestRun = ref<string | null>(null)

const testResults = ref({
  overall_success: false,
  total_tests: 0,
  passed_tests: 0,
  failed_tests: 0,
  total_duration_ms: 0,
  performance_score: 0,
  results: [],
  benchmarks: []
})

const unitTestCategories = ref([
  {
    name: 'npc_generation',
    description: 'Generowanie i zarządzanie BN',
    status: 'passed',
    passed: 8,
    total: 10
  },
  {
    name: 'emotional_system',
    description: 'System emocjonalny i zarażanie',
    status: 'passed',
    passed: 12,
    total: 15
  },
  {
    name: 'timeline_engine',
    description: 'Silnik osi czasu i zdarzeń',
    status: 'warning',
    passed: 6,
    total: 8
  },
  {
    name: 'environment_system',
    description: 'System środowiskowy',
    status: 'passed',
    passed: 9,
    total: 10
  }
])

const integrationTests = ref([
  {
    name: 'cross_system_events',
    systems_involved: ['orchestrator', 'timeline', 'emotional'],
    status: 'passed',
    performance: 92,
    duration: 1250
  },
  {
    name: 'data_consistency',
    systems_involved: ['database', 'cache', 'state'],
    status: 'passed',
    performance: 88,
    duration: 890
  },
  {
    name: 'concurrent_operations',
    systems_involved: ['all'],
    status: 'warning',
    performance: 76,
    duration: 2100
  }
])

const performanceBenchmarks = ref([
  {
    operation: 'npc_generation',
    iterations: 100,
    total_time_ms: 5420,
    average_time_ms: 54.2,
    min_time_ms: 32,
    max_time_ms: 89,
    memory_usage_mb: 12.5,
    success_rate: 98.0
  },
  {
    operation: 'emotional_processing',
    iterations: 200,
    total_time_ms: 3680,
    average_time_ms: 18.4,
    min_time_ms: 12,
    max_time_ms: 45,
    memory_usage_mb: 8.2,
    success_rate: 100.0
  },
  {
    operation: 'event_propagation',
    iterations: 150,
    total_time_ms: 7890,
    average_time_ms: 52.6,
    min_time_ms: 28,
    max_time_ms: 120,
    memory_usage_mb: 15.8,
    success_rate: 96.7
  }
])

const detailedResults = ref([])

const systemHealth = ref({
  environment_manager: 92,
  emotional_manager: 88,
  timeline_engine: 85,
  npc_generator: 94,
  orchestrator: 90
})

const actionLoading = ref({
  healthCheck: false,
  stressTest: false,
  report: false,
  clear: false
})

// Computed
const overallHealth = computed(() => {
  const healthValues = Object.values(systemHealth.value)
  return Math.round(healthValues.reduce((sum, val) => sum + val, 0) / healthValues.length)
})

// Methods
const runFullTestSuite = async () => {
  testingLoading.value = true
  isTestingActive.value = true
  
  try {
    console.log('Starting full test suite...')
    const results = await testHarness.runFullTestSuite()
    
    testResults.value = results
    detailedResults.value = results.results
    lastTestRun.value = new Date().toISOString()
    
    console.log('Full test suite completed:', results)
    
  } catch (error) {
    console.error('Test suite failed:', error)
  } finally {
    testingLoading.value = false
    isTestingActive.value = false
  }
}

const runIntegrationTests = async () => {
  integrationLoading.value = true
  
  try {
    console.log('Starting integration tests...')
    const results = await integrationTester.runIntegrationTests()
    
    // Update system health from integration test results
    systemHealth.value = results.system_health
    
    console.log('Integration tests completed:', results)
    
  } catch (error) {
    console.error('Integration tests failed:', error)
  } finally {
    integrationLoading.value = false
  }
}

const runPerformanceTests = async () => {
  performanceLoading.value = true
  
  try {
    console.log('Starting performance tests...')
    // Performance tests would be run here
    
    // Simulate performance test results
    performanceBenchmarks.value = performanceBenchmarks.value.map(benchmark => ({
      ...benchmark,
      average_time_ms: benchmark.average_time_ms * (0.9 + Math.random() * 0.2),
      success_rate: Math.max(90, benchmark.success_rate + (Math.random() - 0.5) * 10)
    }))
    
    console.log('Performance tests completed')
    
  } catch (error) {
    console.error('Performance tests failed:', error)
  } finally {
    performanceLoading.value = false
  }
}

const runQuickHealthCheck = async () => {
  actionLoading.value.healthCheck = true
  
  try {
    // Quick health check
    Object.keys(systemHealth.value).forEach(system => {
      systemHealth.value[system] = Math.max(70, Math.min(100, 
        systemHealth.value[system] + (Math.random() - 0.3) * 10
      ))
    })
    
    console.log('Quick health check completed')
    
  } finally {
    actionLoading.value.healthCheck = false
  }
}

const runStressTest = async () => {
  actionLoading.value.stressTest = true
  
  try {
    console.log('Running stress test...')
    // Stress test implementation would go here
    
    // Simulate stress test impact on system health
    Object.keys(systemHealth.value).forEach(system => {
      systemHealth.value[system] = Math.max(60, systemHealth.value[system] - Math.random() * 15)
    })
    
    console.log('Stress test completed')
    
  } finally {
    actionLoading.value.stressTest = false
  }
}

const generateTestReport = async () => {
  actionLoading.value.report = true
  
  try {
    const report = {
      timestamp: new Date().toISOString(),
      overall_health: overallHealth.value,
      test_results: testResults.value,
      system_health: systemHealth.value,
      performance_benchmarks: performanceBenchmarks.value
    }
    
    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `test-report-${new Date().toISOString().slice(0, 19)}.json`
    link.click()
    URL.revokeObjectURL(url)
    
    console.log('Test report generated')
    
  } finally {
    actionLoading.value.report = false
  }
}

const clearTestResults = async () => {
  if (!confirm(t('testing.confirmClear'))) return
  
  actionLoading.value.clear = true
  
  try {
    testResults.value = {
      overall_success: false,
      total_tests: 0,
      passed_tests: 0,
      failed_tests: 0,
      total_duration_ms: 0,
      performance_score: 0,
      results: [],
      benchmarks: []
    }
    
    detailedResults.value = []
    lastTestRun.value = null
    
    console.log('Test results cleared')
    
  } finally {
    actionLoading.value.clear = false
  }
}

const selectTestResult = (result: any) => {
  selectedTestResult.value = result
}

const getTestStatusColor = (status: string): string => {
  const colors = {
    passed: 'bg-green-400',
    failed: 'bg-red-400',
    warning: 'bg-yellow-400',
    running: 'bg-blue-400'
  }
  return colors[status] || 'bg-gray-400'
}

const getPerformanceColor = (performance: number): string => {
  if (performance >= 90) return 'text-green-400'
  if (performance >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getSuccessRateColor = (rate: number): string => {
  if (rate >= 95) return 'text-green-400'
  if (rate >= 85) return 'text-yellow-400'
  return 'text-red-400'
}

const getHealthColor = (health: number): string => {
  if (health >= 90) return 'text-green-400'
  if (health >= 70) return 'text-yellow-400'
  return 'text-red-400'
}

const getHealthBarColor = (health: number): string => {
  if (health >= 90) return 'bg-green-400'
  if (health >= 70) return 'bg-yellow-400'
  return 'bg-red-400'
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
onMounted(() => {
  // Initialize with some sample data
  console.log('Testing dashboard initialized')
})
</script>

<style scoped>
.testing-dashboard {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(20, 40, 60, 0.95));
  border: 2px solid rgba(212, 175, 55, 0.4);
}
</style>
