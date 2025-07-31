<template>
  <WfrpCard title="Dashboard Stanów Emocjonalnych" padding="lg" class="emotional-dashboard">
    <div class="space-y-6">
      <!-- Control Panel -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center space-x-4">
          <WfrpButton
            :variant="emotionalProcessingActive ? 'primary' : 'outline'"
            size="sm"
            @click="toggleEmotionalProcessing"
            :loading="systemLoading"
          >
            <PlayIcon v-if="!emotionalProcessingActive" class="w-4 h-4 mr-2" />
            <PauseIcon v-else class="w-4 h-4 mr-2" />
            {{ emotionalProcessingActive ? t('emotions.pauseProcessing') : t('emotions.startProcessing') }}
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="showContagionNetwork = !showContagionNetwork"
          >
            <ShareIcon class="w-4 h-4 mr-2" />
            {{ t('emotions.contagionNetwork') }}
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="showGroupDynamics = !showGroupDynamics"
          >
            <UsersIcon class="w-4 h-4 mr-2" />
            {{ t('emotions.groupDynamics') }}
          </WfrpButton>
        </div>

        <div class="flex items-center space-x-4">
          <div class="text-sm">
            <span class="text-gray-400">{{ t('emotions.activeNPCs') }}:</span>
            <span class="text-wfrp-gold font-semibold ml-1">{{ npcEmotionalStates.length }}</span>
          </div>
          <div class="text-sm">
            <span class="text-gray-400">{{ t('emotions.contagionEvents') }}:</span>
            <span class="text-blue-400 font-semibold ml-1">{{ recentContagionEvents.length }}</span>
          </div>
        </div>
      </div>

      <!-- Emotion Filter Controls -->
      <div class="flex flex-wrap gap-2">
        <WfrpButton
          v-for="emotion in emotionTypes"
          :key="emotion"
          :variant="selectedEmotions.includes(emotion) ? 'primary' : 'ghost'"
          size="xs"
          @click="toggleEmotionFilter(emotion)"
        >
          {{ t(`emotions.${emotion}`) }}
        </WfrpButton>
      </div>

      <!-- NPC Emotional States Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="npcState in filteredNPCStates"
          :key="npcState.npc_id"
          class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 border border-wfrp-gray-light hover:border-wfrp-gold transition-colors cursor-pointer"
          @click="selectNPC(npcState)"
        >
          <!-- NPC Header -->
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-wfrp-gold rounded-full flex items-center justify-center">
                <span class="text-wfrp-dark font-bold text-sm">
                  {{ getNPCInitial(npcState.npc_id) }}
                </span>
              </div>
              <div>
                <h4 class="font-semibold text-white">{{ getNPCName(npcState.npc_id) }}</h4>
                <p class="text-xs text-gray-400">{{ npcState.mood_state }}</p>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-semibold" :class="getMoodColor(npcState.mood_state)">
                {{ t(`npc.moods.${npcState.mood_state}`) }}
              </div>
              <div class="text-xs text-gray-400">{{ npcState.mood_intensity }}%</div>
            </div>
          </div>

          <!-- Emotional State Visualization -->
          <div class="space-y-2">
            <div
              v-for="emotion in primaryEmotions"
              :key="emotion"
              class="flex items-center justify-between"
            >
              <span class="text-xs text-gray-400">{{ t(`emotions.${emotion}`) }}</span>
              <div class="flex items-center space-x-2">
                <div class="w-16 bg-wfrp-gray rounded-full h-2">
                  <div
                    class="h-2 rounded-full transition-all duration-300"
                    :class="getEmotionColor(emotion)"
                    :style="{ width: `${getEmotionValue(npcState, emotion)}%` }"
                  ></div>
                </div>
                <span class="text-xs text-white w-8 text-right">
                  {{ Math.round(getEmotionValue(npcState, emotion)) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Quick Actions -->
          <div class="flex space-x-2 mt-3 pt-3 border-t border-wfrp-gray-light">
            <WfrpButton
              variant="ghost"
              size="xs"
              @click.stop="adjustEmotion(npcState.npc_id, 'joy', 10)"
              :title="t('emotions.boostJoy')"
            >
              <PlusIcon class="w-3 h-3" />
            </WfrpButton>
            <WfrpButton
              variant="ghost"
              size="xs"
              @click.stop="adjustEmotion(npcState.npc_id, 'anger', 10)"
              :title="t('emotions.increaseAnger')"
            >
              <FireIcon class="w-3 h-3" />
            </WfrpButton>
            <WfrpButton
              variant="ghost"
              size="xs"
              @click.stop="resetEmotions(npcState.npc_id)"
              :title="t('emotions.resetEmotions')"
            >
              <ArrowPathIcon class="w-3 h-3" />
            </WfrpButton>
          </div>
        </div>
      </div>

      <!-- Contagion Network Visualization -->
      <div v-if="showContagionNetwork">
        <WfrpCard title="Sieć Zarażania Emocjonalnego" padding="lg">
          <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 h-64 relative overflow-hidden">
            <!-- Network visualization would go here -->
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="text-center">
                <ShareIcon class="w-12 h-12 text-wfrp-gold mx-auto mb-2" />
                <p class="text-gray-400">{{ t('emotions.networkVisualization') }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ t('emotions.networkDescription') }}</p>
              </div>
            </div>
            
            <!-- Network nodes (simplified visualization) -->
            <div
              v-for="(node, index) in contagionNetwork.nodes"
              :key="node.npc_id"
              class="absolute w-4 h-4 bg-wfrp-gold rounded-full"
              :style="{
                left: `${node.position.x}%`,
                top: `${node.position.y}%`,
                transform: 'translate(-50%, -50%)'
              }"
              :title="getNPCName(node.npc_id)"
            ></div>
          </div>
        </WfrpCard>
      </div>

      <!-- Group Dynamics -->
      <div v-if="showGroupDynamics && groupDynamics.length > 0">
        <WfrpCard title="Dynamika Grupowa" padding="lg">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              v-for="group in groupDynamics"
              :key="group.group_id"
              class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4"
            >
              <h4 class="font-semibold text-wfrp-gold mb-3">
                {{ t('emotions.group') }} ({{ group.participants.length }} {{ t('emotions.members') }})
              </h4>
              
              <div class="space-y-2 mb-3">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-400">{{ t('emotions.cohesion') }}:</span>
                  <span class="text-white">{{ Math.round(group.cohesion_level) }}%</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-400">{{ t('emotions.volatility') }}:</span>
                  <span class="text-white">{{ Math.round(group.volatility) }}%</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-400">{{ t('emotions.momentum') }}:</span>
                  <span class="text-white">{{ Math.round(group.emotional_momentum) }}%</span>
                </div>
              </div>

              <!-- Dominant emotions -->
              <div class="space-y-1">
                <h5 class="text-sm font-medium text-gray-300">{{ t('emotions.dominantEmotions') }}</h5>
                <div
                  v-for="[emotion, value] in getTopGroupEmotions(group)"
                  :key="emotion"
                  class="flex justify-between text-xs"
                >
                  <span class="text-gray-400">{{ t(`emotions.${emotion}`) }}:</span>
                  <span class="text-white">{{ Math.round(value) }}</span>
                </div>
              </div>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- Recent Contagion Events -->
      <div v-if="recentContagionEvents.length > 0">
        <WfrpCard title="Ostatnie Zdarzenia Zarażania" padding="lg">
          <div class="space-y-2 max-h-48 overflow-y-auto">
            <div
              v-for="event in recentContagionEvents.slice(0, 10)"
              :key="event.id"
              class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded text-sm"
            >
              <div class="flex items-center space-x-2">
                <ArrowRightIcon class="w-3 h-3 text-gray-400" />
                <span class="text-white">{{ getNPCName(event.source_npc_id) }}</span>
                <span class="text-gray-400">→</span>
                <span class="text-white">{{ getNPCName(event.target_npc_id) }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span class="text-gray-400">{{ t(`emotions.${event.emotion_type}`) }}</span>
                <span class="text-wfrp-gold">{{ Math.round(event.intensity) }}</span>
              </div>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- Emotional Statistics -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-green-400">{{ emotionalStats.averageJoy.toFixed(1) }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.averageJoy') }}</div>
        </div>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-red-400">{{ emotionalStats.averageAnger.toFixed(1) }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.averageAnger') }}</div>
        </div>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-blue-400">{{ emotionalStats.averageTrust.toFixed(1) }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.averageTrust') }}</div>
        </div>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-purple-400">{{ emotionalStats.emotionalVariance.toFixed(1) }}</div>
          <div class="text-sm text-gray-400">{{ t('emotions.emotionalVariance') }}</div>
        </div>
      </div>
    </div>

    <!-- NPC Detail Modal -->
    <NPCEmotionalDetailModal
      v-if="selectedNPCState"
      :npc-state="selectedNPCState"
      @close="selectedNPCState = null"
      @emotion-adjusted="handleEmotionAdjustment"
    />
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { AdvancedEmotionalStateManager, type AdvancedEmotionalState } from '@/services/advanced-emotional-state-manager'
import { EmotionalContagionSystem, type ContagionEvent, type ContagionNetwork, type GroupEmotionalDynamics } from '@/services/emotional-contagion-system'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import NPCEmotionalDetailModal from './NPCEmotionalDetailModal.vue'
import {
  PlayIcon,
  PauseIcon,
  ShareIcon,
  UsersIcon,
  PlusIcon,
  FireIcon,
  ArrowPathIcon,
  ArrowRightIcon
} from '@heroicons/vue/24/outline'
import type { NPCEmotionalStateRecord } from '@/types/ai-agents'

const { t } = useI18n()

// Services
const emotionalManager = new AdvancedEmotionalStateManager()
const contagionSystem = new EmotionalContagionSystem(emotionalManager)

// State
const emotionalProcessingActive = ref(false)
const systemLoading = ref(false)
const showContagionNetwork = ref(false)
const showGroupDynamics = ref(false)
const selectedNPCState = ref<NPCEmotionalStateRecord | null>(null)

const npcEmotionalStates = ref<NPCEmotionalStateRecord[]>([])
const recentContagionEvents = ref<ContagionEvent[]>([])
const contagionNetwork = ref<ContagionNetwork>({ nodes: [], connections: [] })
const groupDynamics = ref<GroupEmotionalDynamics[]>([])

const selectedEmotions = ref<string[]>(['joy', 'anger', 'fear', 'sadness', 'trust'])
const emotionTypes = ['joy', 'anger', 'fear', 'sadness', 'disgust', 'surprise', 'trust', 'contempt', 'pride', 'shame', 'guilt', 'envy', 'love', 'hate']
const primaryEmotions = ['joy', 'anger', 'fear', 'sadness', 'trust']

// Computed
const filteredNPCStates = computed(() => {
  return npcEmotionalStates.value.filter(state => {
    const emotionalData = state.emotional_data as AdvancedEmotionalState
    return selectedEmotions.value.some(emotion => 
      emotionalData[emotion as keyof AdvancedEmotionalState] > 20
    )
  })
})

const emotionalStats = computed(() => {
  if (npcEmotionalStates.value.length === 0) {
    return {
      averageJoy: 0,
      averageAnger: 0,
      averageTrust: 0,
      emotionalVariance: 0
    }
  }

  const states = npcEmotionalStates.value.map(state => state.emotional_data as AdvancedEmotionalState)
  
  const averageJoy = states.reduce((sum, state) => sum + state.joy, 0) / states.length
  const averageAnger = states.reduce((sum, state) => sum + state.anger, 0) / states.length
  const averageTrust = states.reduce((sum, state) => sum + state.trust, 0) / states.length
  
  // Calculate emotional variance
  const allEmotions = states.flatMap(state => [
    state.joy, state.anger, state.fear, state.sadness, state.trust
  ])
  const mean = allEmotions.reduce((sum, val) => sum + val, 0) / allEmotions.length
  const variance = allEmotions.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / allEmotions.length
  
  return {
    averageJoy,
    averageAnger,
    averageTrust,
    emotionalVariance: Math.sqrt(variance)
  }
})

// Methods
const toggleEmotionalProcessing = async () => {
  systemLoading.value = true
  try {
    if (emotionalProcessingActive.value) {
      emotionalManager.stopEmotionalProcessing()
      contagionSystem.stopContagionProcessing()
      emotionalProcessingActive.value = false
    } else {
      emotionalManager.startEmotionalProcessing()
      contagionSystem.startContagionProcessing()
      emotionalProcessingActive.value = true
    }
  } finally {
    systemLoading.value = false
  }
}

const toggleEmotionFilter = (emotion: string) => {
  const index = selectedEmotions.value.indexOf(emotion)
  if (index > -1) {
    selectedEmotions.value.splice(index, 1)
  } else {
    selectedEmotions.value.push(emotion)
  }
}

const selectNPC = (npcState: NPCEmotionalStateRecord) => {
  selectedNPCState.value = npcState
}

const adjustEmotion = async (npcId: string, emotion: keyof AdvancedEmotionalState, amount: number) => {
  const currentState = await emotionalManager.getCurrentAdvancedEmotionalState(npcId)
  if (!currentState) return

  const newState = { ...currentState }
  newState[emotion] = Math.max(0, Math.min(100, newState[emotion] + amount))

  // Update the state (simplified - in real implementation would use proper update method)
  await refreshEmotionalStates()
}

const resetEmotions = async (npcId: string) => {
  // Reset NPC emotions to neutral state
  console.log(`Resetting emotions for NPC: ${npcId}`)
  await refreshEmotionalStates()
}

const getNPCInitial = (npcId: string): string => {
  return npcId.charAt(0).toUpperCase()
}

const getNPCName = (npcId: string): string => {
  return `NPC ${npcId.slice(0, 8)}...`
}

const getMoodColor = (mood: string): string => {
  const colorMap: Record<string, string> = {
    happy: 'text-green-400',
    sad: 'text-blue-400',
    angry: 'text-red-400',
    fearful: 'text-yellow-400',
    friendly: 'text-green-300',
    hostile: 'text-red-300',
    neutral: 'text-gray-300'
  }
  return colorMap[mood] || 'text-gray-300'
}

const getEmotionColor = (emotion: string): string => {
  const colorMap: Record<string, string> = {
    joy: 'bg-green-400',
    anger: 'bg-red-400',
    fear: 'bg-yellow-400',
    sadness: 'bg-blue-400',
    trust: 'bg-purple-400',
    disgust: 'bg-orange-400',
    surprise: 'bg-pink-400'
  }
  return colorMap[emotion] || 'bg-gray-400'
}

const getEmotionValue = (npcState: NPCEmotionalStateRecord, emotion: string): number => {
  const emotionalData = npcState.emotional_data as AdvancedEmotionalState
  return emotionalData[emotion as keyof AdvancedEmotionalState] || 0
}

const getTopGroupEmotions = (group: GroupEmotionalDynamics): [string, number][] => {
  return Object.entries(group.dominant_emotions)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
}

const handleEmotionAdjustment = async (npcId: string, emotion: string, newValue: number) => {
  await adjustEmotion(npcId, emotion as keyof AdvancedEmotionalState, newValue)
}

const refreshEmotionalStates = async () => {
  // Load NPC emotional states from database
  // This is a simplified version - real implementation would fetch from Supabase
  npcEmotionalStates.value = []
}

const refreshContagionData = async () => {
  recentContagionEvents.value = contagionSystem.getRecentContagionEvents(20)
  contagionNetwork.value = await contagionSystem.getContagionNetwork()
  groupDynamics.value = contagionSystem.getGroupDynamics()
}

// Lifecycle
onMounted(async () => {
  await refreshEmotionalStates()
  await refreshContagionData()
  
  // Set up refresh intervals
  const statesInterval = setInterval(refreshEmotionalStates, 10000)
  const contagionInterval = setInterval(refreshContagionData, 15000)
  
  onUnmounted(() => {
    clearInterval(statesInterval)
    clearInterval(contagionInterval)
    
    if (emotionalProcessingActive.value) {
      emotionalManager.stopEmotionalProcessing()
      contagionSystem.stopContagionProcessing()
    }
  })
})
</script>

<style scoped>
.emotional-dashboard {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(30, 20, 40, 0.95));
  border: 2px solid rgba(212, 175, 55, 0.3);
}
</style>
