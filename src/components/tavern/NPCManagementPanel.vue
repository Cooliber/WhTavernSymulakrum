<template>
  <WfrpCard title="Zarządzanie Postaciami Niezależnymi" padding="lg" class="npc-management-panel">
    <div class="space-y-6">
      <!-- Quick Actions -->
      <div class="flex flex-wrap gap-3">
        <WfrpButton
          variant="primary"
          size="sm"
          @click="showCreateNPCModal = true"
          :disabled="loading"
        >
          <UserPlusIcon class="w-4 h-4 mr-2" />
          {{ t('npc.createManual') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          size="sm"
          @click="generateRandomNPC"
          :disabled="loading"
          :loading="generatingRandom"
        >
          <SparklesIcon class="w-4 h-4 mr-2" />
          {{ t('npc.generateRandom') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          size="sm"
          @click="showTemplatesModal = true"
          :disabled="loading"
        >
          <DocumentDuplicateIcon class="w-4 h-4 mr-2" />
          {{ t('npc.useTemplate') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          size="sm"
          @click="toggleAutoGeneration"
          :class="{ 'text-wfrp-gold': autoGenerationEnabled }"
        >
          <ClockIcon class="w-4 h-4 mr-2" />
          {{ autoGenerationEnabled ? t('npc.autoGenOn') : t('npc.autoGenOff') }}
        </WfrpButton>
      </div>

      <!-- Auto Generation Settings -->
      <div v-if="autoGenerationEnabled" class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.autoGenSettings') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.maxNPCs') }}
            </label>
            <input
              v-model.number="autoGenSettings.maxNPCs"
              type="number"
              min="1"
              max="20"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.generationInterval') }}
            </label>
            <select
              v-model="autoGenSettings.interval"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="5">{{ t('npc.every5min') }}</option>
              <option value="10">{{ t('npc.every10min') }}</option>
              <option value="15">{{ t('npc.every15min') }}</option>
              <option value="30">{{ t('npc.every30min') }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.timeOfDayInfluence') }}
            </label>
            <input
              v-model="autoGenSettings.timeInfluence"
              type="range"
              min="0"
              max="100"
              class="w-full"
            />
            <span class="text-xs text-gray-400">{{ autoGenSettings.timeInfluence }}%</span>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.contextualGeneration') }}
            </label>
            <label class="flex items-center space-x-2">
              <input
                v-model="autoGenSettings.contextual"
                type="checkbox"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('npc.enableContextual') }}</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Current NPCs -->
      <div>
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-wfrp-gold">
            {{ t('npc.currentNPCs') }} ({{ activeNPCs.length }})
          </h3>
          <div class="flex items-center space-x-2">
            <span class="text-sm text-gray-400">{{ t('npc.autonomous') }}:</span>
            <span class="text-wfrp-gold font-semibold">{{ autonomousNPCs.length }}</span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="npc in activeNPCs"
            :key="npc.id"
            class="bg-wfrp-gray bg-opacity-50 rounded-lg p-4 border border-wfrp-gray-light hover:border-wfrp-gold transition-colors"
          >
            <!-- NPC Header -->
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center space-x-2">
                <div class="w-8 h-8 bg-wfrp-gold rounded-full flex items-center justify-center">
                  <span class="text-wfrp-dark font-bold text-sm">
                    {{ npc.name.charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div>
                  <h4 class="font-semibold text-white">{{ npc.name }}</h4>
                  <p class="text-xs text-gray-400">{{ npc.race }} {{ npc.career }}</p>
                </div>
              </div>
              <div class="flex items-center space-x-1">
                <div
                  v-if="isNPCAutonomous(npc.id)"
                  class="w-2 h-2 bg-green-400 rounded-full"
                  :title="t('npc.autonomousActive')"
                ></div>
                <div
                  v-else
                  class="w-2 h-2 bg-gray-400 rounded-full"
                  :title="t('npc.autonomousInactive')"
                ></div>
              </div>
            </div>

            <!-- NPC Status -->
            <div class="space-y-2 mb-3">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('npc.mood') }}:</span>
                <span :class="getMoodColor(npc.current_mood)">
                  {{ t(`npc.moods.${npc.current_mood}`) }}
                </span>
              </div>
              <div v-if="getNPCEmotionalState(npc.id)" class="text-xs">
                <div class="flex justify-between">
                  <span class="text-gray-400">{{ t('npc.emotions') }}:</span>
                </div>
                <div class="grid grid-cols-2 gap-1 mt-1">
                  <div
                    v-for="(value, emotion) in getNPCEmotionalState(npc.id)?.emotional_data"
                    :key="emotion"
                    class="flex justify-between"
                  >
                    <span class="text-gray-500 text-xs">{{ t(`emotions.${emotion}`) }}:</span>
                    <span class="text-white text-xs">{{ Math.round(value) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- NPC Actions -->
            <div class="flex space-x-2">
              <WfrpButton
                variant="ghost"
                size="xs"
                @click="editNPC(npc)"
                class="flex-1"
              >
                <PencilIcon class="w-3 h-3 mr-1" />
                {{ t('common.edit') }}
              </WfrpButton>
              
              <WfrpButton
                v-if="!isNPCAutonomous(npc.id)"
                variant="ghost"
                size="xs"
                @click="activateAgent(npc.id)"
                class="flex-1"
              >
                <PlayIcon class="w-3 h-3 mr-1" />
                {{ t('npc.activate') }}
              </WfrpButton>
              
              <WfrpButton
                v-else
                variant="ghost"
                size="xs"
                @click="deactivateAgent(npc.id)"
                class="flex-1"
              >
                <PauseIcon class="w-3 h-3 mr-1" />
                {{ t('npc.deactivate') }}
              </WfrpButton>
              
              <WfrpButton
                variant="ghost"
                size="xs"
                @click="deleteNPC(npc.id)"
                class="text-red-400 hover:text-red-300"
              >
                <TrashIcon class="w-3 h-3" />
              </WfrpButton>
            </div>
          </div>
        </div>
      </div>

      <!-- Generation Log -->
      <div v-if="generationLog.length > 0">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.generationLog') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 max-h-32 overflow-y-auto">
          <div
            v-for="(entry, index) in generationLog.slice(-10)"
            :key="index"
            class="text-sm mb-1"
          >
            <span class="text-gray-500">{{ formatTime(entry.timestamp) }}</span>
            <span class="text-white ml-2">{{ entry.message }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Create NPC Modal -->
    <NPCCreationModal
      v-if="showCreateNPCModal"
      @close="showCreateNPCModal = false"
      @created="handleNPCCreated"
    />

    <!-- Templates Modal -->
    <NPCTemplatesModal
      v-if="showTemplatesModal"
      @close="showTemplatesModal = false"
      @template-selected="handleTemplateSelected"
    />

    <!-- Edit NPC Modal -->
    <NPCEditModal
      v-if="showEditNPCModal && selectedNPC"
      :npc="selectedNPC"
      @close="showEditNPCModal = false"
      @updated="handleNPCUpdated"
    />
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernNPCs } from '@/composables/useTavernNPCs'
import { useTavernSessions } from '@/composables/useTavernSessions'
import { EmotionalIntelligenceEngine } from '@/services/emotional-intelligence-engine'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import NPCCreationModal from './NPCCreationModal.vue'
import NPCTemplatesModal from './NPCTemplatesModal.vue'
import NPCEditModal from './NPCEditModal.vue'
import {
  UserPlusIcon,
  SparklesIcon,
  DocumentDuplicateIcon,
  ClockIcon,
  PencilIcon,
  PlayIcon,
  PauseIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC } from '@/types/tavern'
import type { NPCEmotionalStateRecord } from '@/types/ai-agents'

const { t } = useI18n()
const {
  activeNPCs,
  autonomousNPCs,
  loading,
  createAutonomousNPC,
  generateRandomNPC,
  activateNPCAgent,
  deactivateNPCAgent,
  deleteNPC: removeNPC,
  createNPCFromTemplate
} = useTavernNPCs()
const { currentSession } = useTavernSessions()

// State
const emotionalEngine = new EmotionalIntelligenceEngine()
const showCreateNPCModal = ref(false)
const showTemplatesModal = ref(false)
const showEditNPCModal = ref(false)
const selectedNPC = ref<TavernNPC | null>(null)
const generatingRandom = ref(false)
const autoGenerationEnabled = ref(false)
const autoGenerationInterval = ref<NodeJS.Timeout | null>(null)
const npcEmotionalStates = ref<Map<string, NPCEmotionalStateRecord>>(new Map())

const autoGenSettings = ref({
  maxNPCs: 8,
  interval: 15, // minutes
  timeInfluence: 70,
  contextual: true
})

const generationLog = ref<Array<{
  timestamp: number
  message: string
}>>([])

// Computed
const isNPCAutonomous = (npcId: string) => {
  return autonomousNPCs.value.some(npc => npc.id === npcId)
}

const getNPCEmotionalState = (npcId: string) => {
  return npcEmotionalStates.value.get(npcId)
}

// Methods
const generateRandomNPC = async () => {
  if (!currentSession.value) return

  generatingRandom.value = true
  try {
    const timeOfDay = new Date().getHours()
    const personalityType = determinePersonalityByTime(timeOfDay)
    const racePreference = determineRaceByContext()

    const npc = await generateRandomNPC(
      currentSession.value.id,
      racePreference,
      personalityType
    )

    if (npc) {
      addToGenerationLog(`Wygenerowano losowego BN: ${npc.name} (${npc.race} ${npc.career})`)
    }
  } finally {
    generatingRandom.value = false
  }
}

const toggleAutoGeneration = () => {
  autoGenerationEnabled.value = !autoGenerationEnabled.value
  
  if (autoGenerationEnabled.value) {
    startAutoGeneration()
    addToGenerationLog('Włączono automatyczne generowanie BN')
  } else {
    stopAutoGeneration()
    addToGenerationLog('Wyłączono automatyczne generowanie BN')
  }
}

const startAutoGeneration = () => {
  if (autoGenerationInterval.value) {
    clearInterval(autoGenerationInterval.value)
  }

  autoGenerationInterval.value = setInterval(async () => {
    if (activeNPCs.value.length < autoGenSettings.value.maxNPCs) {
      await performAutoGeneration()
    }
  }, autoGenSettings.value.interval * 60 * 1000)
}

const stopAutoGeneration = () => {
  if (autoGenerationInterval.value) {
    clearInterval(autoGenerationInterval.value)
    autoGenerationInterval.value = null
  }
}

const performAutoGeneration = async () => {
  if (!currentSession.value) return

  try {
    const shouldGenerate = Math.random() < 0.3 // 30% chance each interval
    if (!shouldGenerate) return

    const timeOfDay = new Date().getHours()
    const personalityType = determinePersonalityByTime(timeOfDay)
    const racePreference = autoGenSettings.value.contextual ? 
      determineRaceByContext() : undefined

    const npc = await generateRandomNPC(
      currentSession.value.id,
      racePreference,
      personalityType
    )

    if (npc) {
      addToGenerationLog(`Auto-generacja: ${npc.name} wszedł do karczmy`)
    }
  } catch (error) {
    console.error('Auto-generation failed:', error)
  }
}

const determinePersonalityByTime = (hour: number): 'friendly' | 'hostile' | 'neutral' | 'mysterious' => {
  if (hour >= 6 && hour < 12) return 'friendly' // Morning - friendly
  if (hour >= 12 && hour < 18) return 'neutral' // Afternoon - neutral
  if (hour >= 18 && hour < 22) return 'friendly' // Evening - social
  return 'mysterious' // Night - mysterious
}

const determineRaceByContext = () => {
  // This could be enhanced with more sophisticated context analysis
  const races = ['Człowiek', 'Elf', 'Krasnolud', 'Niziołek'] as const
  const weights = [0.5, 0.2, 0.2, 0.1] // Human most common
  
  const random = Math.random()
  let cumulative = 0
  
  for (let i = 0; i < races.length; i++) {
    cumulative += weights[i]
    if (random < cumulative) {
      return races[i]
    }
  }
  
  return 'Człowiek'
}

const activateAgent = async (npcId: string) => {
  const success = await activateNPCAgent(npcId)
  if (success) {
    const npc = activeNPCs.value.find(n => n.id === npcId)
    addToGenerationLog(`Aktywowano agenta dla: ${npc?.name}`)
    await loadNPCEmotionalState(npcId)
  }
}

const deactivateAgent = async (npcId: string) => {
  const success = await deactivateNPCAgent(npcId)
  if (success) {
    const npc = activeNPCs.value.find(n => n.id === npcId)
    addToGenerationLog(`Dezaktywowano agenta dla: ${npc?.name}`)
    npcEmotionalStates.value.delete(npcId)
  }
}

const deleteNPC = async (npcId: string) => {
  const npc = activeNPCs.value.find(n => n.id === npcId)
  if (npc && confirm(t('npc.confirmDelete', { name: npc.name }))) {
    await deactivateAgent(npcId)
    await removeNPC(npcId)
    addToGenerationLog(`Usunięto BN: ${npc.name}`)
  }
}

const editNPC = (npc: TavernNPC) => {
  selectedNPC.value = npc
  showEditNPCModal.value = true
}

const handleNPCCreated = (npc: TavernNPC) => {
  addToGenerationLog(`Utworzono BN: ${npc.name}`)
  showCreateNPCModal.value = false
}

const handleTemplateSelected = async (templateId: string, customizations: any) => {
  if (!currentSession.value) return

  const npc = await createNPCFromTemplate(currentSession.value.id, templateId, customizations)
  if (npc) {
    addToGenerationLog(`Utworzono BN z szablonu: ${npc.name}`)
  }
  showTemplatesModal.value = false
}

const handleNPCUpdated = (npc: TavernNPC) => {
  addToGenerationLog(`Zaktualizowano BN: ${npc.name}`)
  showEditNPCModal.value = false
  selectedNPC.value = null
}

const loadNPCEmotionalState = async (npcId: string) => {
  try {
    const state = await emotionalEngine.getCurrentEmotionalState(npcId)
    if (state) {
      npcEmotionalStates.value.set(npcId, state)
    }
  } catch (error) {
    console.error('Failed to load emotional state:', error)
  }
}

const loadAllEmotionalStates = async () => {
  for (const npc of autonomousNPCs.value) {
    await loadNPCEmotionalState(npc.id)
  }
}

const getMoodColor = (mood: string) => {
  const colorMap: Record<string, string> = {
    happy: 'text-green-400',
    sad: 'text-blue-400',
    angry: 'text-red-400',
    fearful: 'text-yellow-400',
    excited: 'text-purple-400',
    bored: 'text-gray-400',
    drunk: 'text-pink-400',
    suspicious: 'text-orange-400',
    friendly: 'text-green-300',
    hostile: 'text-red-300',
    neutral: 'text-gray-300'
  }
  return colorMap[mood] || 'text-gray-300'
}

const addToGenerationLog = (message: string) => {
  generationLog.value.push({
    timestamp: Date.now(),
    message
  })
  
  // Keep only last 50 entries
  if (generationLog.value.length > 50) {
    generationLog.value = generationLog.value.slice(-50)
  }
}

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Lifecycle
onMounted(async () => {
  await loadAllEmotionalStates()
  
  // Refresh emotional states every 30 seconds
  const refreshInterval = setInterval(loadAllEmotionalStates, 30000)
  
  onUnmounted(() => {
    clearInterval(refreshInterval)
    stopAutoGeneration()
  })
})

// Watch for changes in autonomous NPCs
watch(autonomousNPCs, async (newNPCs, oldNPCs) => {
  // Load emotional states for new autonomous NPCs
  const newNPCIds = newNPCs.map(npc => npc.id)
  const oldNPCIds = oldNPCs?.map(npc => npc.id) || []
  
  for (const npcId of newNPCIds) {
    if (!oldNPCIds.includes(npcId)) {
      await loadNPCEmotionalState(npcId)
    }
  }
  
  // Remove emotional states for deactivated NPCs
  for (const npcId of oldNPCIds) {
    if (!newNPCIds.includes(npcId)) {
      npcEmotionalStates.value.delete(npcId)
    }
  }
}, { deep: true })
</script>

<style scoped>
.npc-management-panel {
  background-image: url('/data/tavern-background1.jpg');
  background-size: cover;
  background-position: center;
  background-blend-mode: overlay;
  background-color: rgba(0, 0, 0, 0.7);
}
</style>
