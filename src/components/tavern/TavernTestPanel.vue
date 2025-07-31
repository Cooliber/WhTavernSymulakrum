<template>
  <div class="tavern-test-panel bg-wfrp-dark border border-wfrp-gray-light rounded-lg p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center space-x-3">
        <BeakerIcon class="w-6 h-6 text-wfrp-gold" />
        <h3 class="text-xl font-medieval font-semibold text-wfrp-gold">
          {{ t('tavern.testing.title') }}
        </h3>
      </div>
      <div class="flex items-center space-x-2">
        <WfrpButton
          v-if="!isRunning"
          @click="runAllTests"
          variant="primary"
          size="sm"
        >
          <PlayIcon class="w-4 h-4 mr-2" />
          {{ t('tavern.testing.runAll') }}
        </WfrpButton>
        <WfrpButton
          v-if="testResults"
          @click="exportResults"
          variant="outline"
          size="sm"
        >
          <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
          {{ t('tavern.testing.export') }}
        </WfrpButton>
      </div>
    </div>

    <!-- Progress Bar -->
    <div v-if="isRunning" class="mb-6">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm text-gray-400">{{ currentTest || t('tavern.testing.preparing') }}</span>
        <span class="text-sm text-wfrp-gold">{{ progress }}%</span>
      </div>
      <div class="w-full bg-wfrp-gray rounded-full h-2">
        <div 
          class="bg-wfrp-gold h-2 rounded-full transition-all duration-300"
          :style="{ width: `${progress}%` }"
        ></div>
      </div>
    </div>

    <!-- Test Results Summary -->
    <div v-if="testResults && !isRunning" class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-wfrp-gray bg-opacity-30 rounded-lg p-4 text-center">
        <div class="text-2xl font-bold text-green-400">{{ testResults.summary.totalPassed }}</div>
        <div class="text-sm text-gray-400">{{ t('tavern.testing.passed') }}</div>
      </div>
      <div class="bg-wfrp-gray bg-opacity-30 rounded-lg p-4 text-center">
        <div class="text-2xl font-bold text-red-400">{{ testResults.summary.totalFailed }}</div>
        <div class="text-sm text-gray-400">{{ t('tavern.testing.failed') }}</div>
      </div>
      <div class="bg-wfrp-gray bg-opacity-30 rounded-lg p-4 text-center">
        <div class="text-2xl font-bold text-yellow-400">{{ testResults.summary.totalWarnings }}</div>
        <div class="text-sm text-gray-400">{{ t('tavern.testing.warnings') }}</div>
      </div>
      <div class="bg-wfrp-gray bg-opacity-30 rounded-lg p-4 text-center">
        <div class="text-2xl font-bold text-wfrp-gold">{{ testResults.summary.successRate.toFixed(1) }}%</div>
        <div class="text-sm text-gray-400">{{ t('tavern.testing.successRate') }}</div>
      </div>
    </div>

    <!-- Test Suites -->
    <div v-if="testResults && !isRunning" class="space-y-4">
      <div
        v-for="suite in testResults.allSuites"
        :key="suite.suiteName"
        class="bg-wfrp-gray bg-opacity-20 rounded-lg p-4"
      >
        <div class="flex items-center justify-between mb-3">
          <h4 class="font-semibold text-white">{{ suite.suiteName }}</h4>
          <div class="flex items-center space-x-2">
            <span class="text-sm text-green-400">{{ suite.passedTests }}</span>
            <span class="text-sm text-red-400">{{ suite.failedTests }}</span>
            <span class="text-sm text-gray-400">{{ suite.totalDuration }}ms</span>
          </div>
        </div>
        
        <!-- Individual Tests -->
        <div class="space-y-2">
          <div
            v-for="test in suite.results"
            :key="test.testName"
            class="flex items-center justify-between p-2 rounded"
            :class="{
              'bg-green-900 bg-opacity-30': test.status === 'passed',
              'bg-red-900 bg-opacity-30': test.status === 'failed',
              'bg-yellow-900 bg-opacity-30': test.status === 'warning'
            }"
          >
            <div class="flex items-center space-x-2">
              <CheckCircleIcon v-if="test.status === 'passed'" class="w-4 h-4 text-green-400" />
              <XCircleIcon v-else-if="test.status === 'failed'" class="w-4 h-4 text-red-400" />
              <ExclamationTriangleIcon v-else class="w-4 h-4 text-yellow-400" />
              <span class="text-sm text-white">{{ test.testName }}</span>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-xs text-gray-400">{{ test.duration }}ms</span>
              <button
                @click="toggleTestDetails(test.testName)"
                class="text-xs text-wfrp-gold hover:text-yellow-300"
              >
                {{ expandedTests.has(test.testName) ? 'Ukryj' : 'Szczegóły' }}
              </button>
            </div>
          </div>
          
          <!-- Test Details -->
          <div
            v-for="test in suite.results"
            :key="`${test.testName}-details`"
            v-show="expandedTests.has(test.testName)"
            class="ml-6 p-3 bg-wfrp-dark bg-opacity-50 rounded text-sm"
          >
            <div class="text-gray-300 mb-2">{{ test.message }}</div>
            <div v-if="test.details" class="text-xs text-gray-500">
              <pre>{{ JSON.stringify(test.details, null, 2) }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isRunning" class="text-center py-8">
      <ArrowPathIcon class="w-8 h-8 text-wfrp-gold animate-spin mx-auto mb-4" />
      <p class="text-gray-400">{{ t('tavern.testing.running') }}</p>
      <p class="text-sm text-gray-500 mt-2">{{ currentTest }}</p>
    </div>

    <!-- No Results State -->
    <div v-if="!testResults && !isRunning" class="text-center py-8">
      <BeakerIcon class="w-12 h-12 text-gray-600 mx-auto mb-4" />
      <p class="text-gray-400 mb-4">{{ t('tavern.testing.noResults') }}</p>
      <WfrpButton @click="runAllTests" variant="primary">
        {{ t('tavern.testing.startTesting') }}
      </WfrpButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { TavernTestSuite } from '@/utils/tavernTestSuite'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  BeakerIcon,
  PlayIcon,
  DocumentArrowDownIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'

interface Props {
  sessionId?: string
}

const props = withDefaults(defineProps<Props>(), {
  sessionId: 'test-session'
})

const { t } = useI18n()

// Stan komponentu
const isRunning = ref(false)
const currentTest = ref<string>('')
const progress = ref(0)
const testResults = ref<any>(null)
const expandedTests = ref<Set<string>>(new Set())

// Instancja test suite
const testSuite = new TavernTestSuite()

// Uruchomienie wszystkich testów
const runAllTests = async () => {
  try {
    isRunning.value = true
    progress.value = 0
    currentTest.value = t('tavern.testing.initializing')
    testResults.value = null
    
    // Symulacja postępu
    const progressInterval = setInterval(() => {
      if (progress.value < 90) {
        progress.value += Math.random() * 10
      }
    }, 500)

    // Uruchom testy
    const results = await testSuite.runAllTests(props.sessionId)
    
    // Zakończ symulację postępu
    clearInterval(progressInterval)
    progress.value = 100
    currentTest.value = t('tavern.testing.completed')
    
    // Zapisz wyniki
    testResults.value = results
    
    // Pokaż wyniki po krótkiej pauzie
    setTimeout(() => {
      isRunning.value = false
    }, 1000)

  } catch (error) {
    console.error('Błąd podczas testów:', error)
    isRunning.value = false
    currentTest.value = t('tavern.testing.error')
  }
}

// Eksport wyników
const exportResults = () => {
  if (!testResults.value) return

  const resultsJson = testSuite.exportResults()
  const blob = new Blob([resultsJson], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = `tavern-test-results-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  URL.revokeObjectURL(url)
}

// Przełączanie szczegółów testu
const toggleTestDetails = (testName: string) => {
  if (expandedTests.value.has(testName)) {
    expandedTests.value.delete(testName)
  } else {
    expandedTests.value.add(testName)
  }
}

// Computed properties
const overallStatus = computed(() => {
  if (!testResults.value) return 'unknown'
  
  const { summary } = testResults.value
  if (summary.totalFailed === 0) return 'success'
  if (summary.successRate >= 80) return 'warning'
  return 'error'
})
</script>

<style scoped>
.tavern-test-panel {
  max-height: 80vh;
  overflow-y: auto;
}

pre {
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 200px;
  overflow-y: auto;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
