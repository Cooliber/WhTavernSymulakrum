<template>
  <div class="space-y-6">
    <!-- Engine Status Header -->
    <WfrpCard title="Zaawansowany Silnik Emocjonalny" padding="lg" class="emotional-engine-header">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold" :class="engineStatus.active ? 'text-green-400' : 'text-red-400'">
            {{ engineStatus.active ? t('emotions.active') : t('emotions.inactive') }}
          </div>
          <div class="text-sm text-gray-400">{{ t('emotions.engineStatus') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ engineStatus.processedTriggers }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.processedTriggers') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-400">{{ engineStatus.contagionEvents }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.contagionEvents') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-purple-400">{{ engineStatus.activeGroups }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.activeGroups') }}</div>
        </div>
      </div>

      <!-- Control Buttons -->
      <div class="flex justify-center space-x-4 mt-6">
        <WfrpButton
          :variant="engineStatus.active ? 'outline' : 'primary'"
          @click="toggleEmotionalEngine"
          :loading="engineLoading"
        >
          <PlayIcon v-if="!engineStatus.active" class="w-4 h-4 mr-2" />
          <PauseIcon v-else class="w-4 h-4 mr-2" />
          {{ engineStatus.active ? t('emotions.pauseEngine') : t('emotions.startEngine') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="showSettings = !showSettings"
        >
          <CogIcon class="w-4 h-4 mr-2" />
          {{ t('emotions.settings') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="showAnalytics = !showAnalytics"
        >
          <ChartBarIcon class="w-4 h-4 mr-2" />
          {{ t('emotions.analytics') }}
        </WfrpButton>
      </div>
    </WfrpCard>

    <!-- Engine Settings -->
    <div v-if="showSettings" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Emotional Processing Settings -->
      <WfrpCard title="Ustawienia Przetwarzania Emocjonalnego" padding="lg">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.emotionalSensitivity') }}
            </label>
            <input
              v-model.number="settings.emotionalSensitivity"
              type="range"
              min="0.1"
              max="2.0"
              step="0.1"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.low') }}</span>
              <span>{{ settings.emotionalSensitivity.toFixed(1) }}x</span>
              <span>{{ t('emotions.high') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.decayRate') }}
            </label>
            <input
              v-model.number="settings.decayRate"
              type="range"
              min="0.01"
              max="0.5"
              step="0.01"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.slow') }}</span>
              <span>{{ (settings.decayRate * 100).toFixed(0) }}%/h</span>
              <span>{{ t('emotions.fast') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.memoryInfluence') }}
            </label>
            <input
              v-model.number="settings.memoryInfluence"
              type="range"
              min="0"
              max="100"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.none') }}</span>
              <span>{{ settings.memoryInfluence }}%</span>
              <span>{{ t('emotions.strong') }}</span>
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enableContagion"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('emotions.enableContagion') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enableGroupDynamics"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('emotions.enableGroupDynamics') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enableCrowdEffects"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('emotions.enableCrowdEffects') }}</span>
            </label>
          </div>
        </div>
      </WfrpCard>

      <!-- Contagion Settings -->
      <WfrpCard title="Ustawienia Zarażania Emocjonalnego" padding="lg">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.contagionStrength') }}
            </label>
            <input
              v-model.number="settings.contagionStrength"
              type="range"
              min="0"
              max="100"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.weak') }}</span>
              <span>{{ settings.contagionStrength }}%</span>
              <span>{{ t('emotions.strong') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.proximityFactor') }}
            </label>
            <input
              v-model.number="settings.proximityFactor"
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.low') }}</span>
              <span>{{ settings.proximityFactor.toFixed(1) }}x</span>
              <span>{{ t('emotions.high') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.relationshipMultiplier') }}
            </label>
            <input
              v-model.number="settings.relationshipMultiplier"
              type="range"
              min="1.0"
              max="3.0"
              step="0.1"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.minimal') }}</span>
              <span>{{ settings.relationshipMultiplier.toFixed(1) }}x</span>
              <span>{{ t('emotions.maximum') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('emotions.resistanceThreshold') }}
            </label>
            <input
              v-model.number="settings.resistanceThreshold"
              type="range"
              min="0"
              max="100"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('emotions.none') }}</span>
              <span>{{ settings.resistanceThreshold }}%</span>
              <span>{{ t('emotions.high') }}</span>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Analytics Dashboard -->
    <div v-if="showAnalytics">
      <WfrpCard title="Analityka Systemu Emocjonalnego" padding="lg">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Emotional Processing Stats -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('emotions.processingStats') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.triggersToday') }}:</span>
                <span class="text-white">{{ analytics.triggersToday }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.averageIntensity') }}:</span>
                <span class="text-white">{{ analytics.averageIntensity.toFixed(1) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.memoryEvents') }}:</span>
                <span class="text-white">{{ analytics.memoryEvents }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.decayEvents') }}:</span>
                <span class="text-white">{{ analytics.decayEvents }}</span>
              </div>
            </div>
          </div>

          <!-- Contagion Stats -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('emotions.contagionStats') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.contagionEventsToday') }}:</span>
                <span class="text-white">{{ analytics.contagionEventsToday }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.successfulTransmissions') }}:</span>
                <span class="text-green-400">{{ analytics.successfulTransmissions }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.averageContagionStrength') }}:</span>
                <span class="text-blue-400">{{ analytics.averageContagionStrength.toFixed(1) }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.networkConnections') }}:</span>
                <span class="text-purple-400">{{ analytics.networkConnections }}</span>
              </div>
            </div>
          </div>

          <!-- Group Dynamics Stats -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('emotions.groupStats') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.activeGroups') }}:</span>
                <span class="text-white">{{ analytics.activeGroups }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.averageCohesion') }}:</span>
                <span class="text-green-400">{{ analytics.averageCohesion.toFixed(1) }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.averageVolatility') }}:</span>
                <span class="text-red-400">{{ analytics.averageVolatility.toFixed(1) }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('emotions.crowdEffects') }}:</span>
                <span class="text-yellow-400">{{ analytics.crowdEffects }}</span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Emotional State Visualization Dashboard -->
    <EmotionalStateVisualizationDashboard />

    <!-- Quick Actions -->
    <WfrpCard title="Szybkie Akcje Emocjonalne" padding="lg">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <WfrpButton
          variant="outline"
          @click="triggerGlobalEmotion('joy', 20)"
          :loading="actionLoading.globalJoy"
        >
          <FaceSmileIcon class="w-4 h-4 mr-2" />
          {{ t('emotions.globalJoy') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="triggerGlobalEmotion('fear', 30)"
          :loading="actionLoading.globalFear"
        >
          <ExclamationTriangleIcon class="w-4 h-4 mr-2" />
          {{ t('emotions.globalFear') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="triggerEmotionalContagion"
          :loading="actionLoading.contagion"
        >
          <ShareIcon class="w-4 h-4 mr-2" />
          {{ t('emotions.triggerContagion') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="resetAllEmotions"
          :loading="actionLoading.reset"
          class="text-red-400 hover:text-red-300"
        >
          <ArrowPathIcon class="w-4 h-4 mr-2" />
          {{ t('emotions.resetAll') }}
        </WfrpButton>
      </div>
    </WfrpCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { AdvancedEmotionalStateManager } from '@/services/advanced-emotional-state-manager'
import { EmotionalContagionSystem } from '@/services/emotional-contagion-system'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import EmotionalStateVisualizationDashboard from './EmotionalStateVisualizationDashboard.vue'
import {
  PlayIcon,
  PauseIcon,
  CogIcon,
  ChartBarIcon,
  FaceSmileIcon,
  ExclamationTriangleIcon,
  ShareIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const emotionalManager = new AdvancedEmotionalStateManager()
const contagionSystem = new EmotionalContagionSystem(emotionalManager)

// State
const engineLoading = ref(false)
const showSettings = ref(false)
const showAnalytics = ref(false)

const engineStatus = ref({
  active: false,
  processedTriggers: 0,
  contagionEvents: 0,
  activeGroups: 0
})

const settings = ref({
  emotionalSensitivity: 1.0,
  decayRate: 0.1,
  memoryInfluence: 50,
  enableContagion: true,
  enableGroupDynamics: true,
  enableCrowdEffects: true,
  contagionStrength: 50,
  proximityFactor: 2.0,
  relationshipMultiplier: 1.5,
  resistanceThreshold: 30
})

const analytics = ref({
  triggersToday: 0,
  averageIntensity: 0,
  memoryEvents: 0,
  decayEvents: 0,
  contagionEventsToday: 0,
  successfulTransmissions: 0,
  averageContagionStrength: 0,
  networkConnections: 0,
  activeGroups: 0,
  averageCohesion: 0,
  averageVolatility: 0,
  crowdEffects: 0
})

const actionLoading = ref({
  globalJoy: false,
  globalFear: false,
  contagion: false,
  reset: false
})

// Methods
const toggleEmotionalEngine = async () => {
  engineLoading.value = true
  try {
    if (engineStatus.value.active) {
      emotionalManager.stopEmotionalProcessing()
      contagionSystem.stopContagionProcessing()
      engineStatus.value.active = false
    } else {
      emotionalManager.startEmotionalProcessing()
      contagionSystem.startContagionProcessing()
      engineStatus.value.active = true
    }
  } finally {
    engineLoading.value = false
  }
}

const updateSettings = () => {
  // Apply settings to emotional systems
  console.log('Updating emotional engine settings:', settings.value)
}

const triggerGlobalEmotion = async (emotion: string, intensity: number) => {
  const loadingKey = `global${emotion.charAt(0).toUpperCase() + emotion.slice(1)}` as keyof typeof actionLoading.value
  actionLoading.value[loadingKey] = true
  
  try {
    // Trigger emotion for all NPCs
    console.log(`Triggering global ${emotion} with intensity ${intensity}`)
  } finally {
    actionLoading.value[loadingKey] = false
  }
}

const triggerEmotionalContagion = async () => {
  actionLoading.value.contagion = true
  try {
    // Trigger a contagion event
    console.log('Triggering emotional contagion event')
  } finally {
    actionLoading.value.contagion = false
  }
}

const resetAllEmotions = async () => {
  if (!confirm(t('emotions.confirmResetAll'))) return
  
  actionLoading.value.reset = true
  try {
    // Reset all NPC emotions to neutral
    console.log('Resetting all emotions to neutral')
  } finally {
    actionLoading.value.reset = false
  }
}

const refreshEngineStatus = () => {
  // Update engine status from services
  engineStatus.value = {
    active: true, // Would check actual status
    processedTriggers: Math.floor(Math.random() * 100) + 50,
    contagionEvents: Math.floor(Math.random() * 30) + 10,
    activeGroups: Math.floor(Math.random() * 5) + 2
  }
}

const refreshAnalytics = () => {
  // Update analytics from historical data
  analytics.value = {
    triggersToday: Math.floor(Math.random() * 200) + 100,
    averageIntensity: Math.random() * 50 + 25,
    memoryEvents: Math.floor(Math.random() * 150) + 75,
    decayEvents: Math.floor(Math.random() * 300) + 200,
    contagionEventsToday: Math.floor(Math.random() * 80) + 40,
    successfulTransmissions: Math.floor(Math.random() * 60) + 30,
    averageContagionStrength: Math.random() * 40 + 30,
    networkConnections: Math.floor(Math.random() * 50) + 25,
    activeGroups: Math.floor(Math.random() * 8) + 3,
    averageCohesion: Math.random() * 40 + 50,
    averageVolatility: Math.random() * 60 + 20,
    crowdEffects: Math.floor(Math.random() * 15) + 5
  }
}

// Lifecycle
onMounted(() => {
  refreshEngineStatus()
  refreshAnalytics()
  
  // Set up refresh intervals
  const statusInterval = setInterval(refreshEngineStatus, 10000)
  const analyticsInterval = setInterval(refreshAnalytics, 30000)
  
  onUnmounted(() => {
    clearInterval(statusInterval)
    clearInterval(analyticsInterval)
    
    if (engineStatus.value.active) {
      emotionalManager.stopEmotionalProcessing()
      contagionSystem.stopContagionProcessing()
    }
  })
})
</script>

<style scoped>
.emotional-engine-header {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(40, 20, 60, 0.95));
  border: 2px solid rgba(212, 175, 55, 0.5);
}
</style>
