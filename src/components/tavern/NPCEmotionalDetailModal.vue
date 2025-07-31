<template>
  <WfrpModal
    :show="true"
    :title="t('emotions.npcEmotionalDetail', { name: getNPCName(npcState.npc_id) })"
    size="xl"
    @close="$emit('close')"
  >
    <div class="space-y-6">
      <!-- Emotional State Overview -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Current Emotional State -->
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('emotions.currentState') }}</h3>
          
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.dominantMood') }}:</span>
              <span :class="getMoodColor(npcState.mood_state)" class="font-semibold">
                {{ t(`npc.moods.${npcState.mood_state}`) }}
              </span>
            </div>
            
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.intensity') }}:</span>
              <span class="text-white font-semibold">{{ npcState.mood_intensity }}%</span>
            </div>
            
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.lastUpdated') }}:</span>
              <span class="text-white text-sm">{{ formatDateTime(npcState.last_updated) }}</span>
            </div>
          </div>
        </div>

        <!-- Emotional Metadata -->
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('emotions.emotionalTraits') }}</h3>
          
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.intensityMultiplier') }}:</span>
              <span class="text-white">{{ emotionalData.intensity_multiplier.toFixed(1) }}x</span>
            </div>
            
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.stability') }}:</span>
              <div class="flex items-center space-x-2">
                <div class="w-16 bg-wfrp-gray rounded-full h-2">
                  <div
                    class="bg-blue-400 h-2 rounded-full"
                    :style="{ width: `${emotionalData.stability}%` }"
                  ></div>
                </div>
                <span class="text-white text-sm">{{ Math.round(emotionalData.stability) }}%</span>
              </div>
            </div>
            
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.recoveryRate') }}:</span>
              <div class="flex items-center space-x-2">
                <div class="w-16 bg-wfrp-gray rounded-full h-2">
                  <div
                    class="bg-green-400 h-2 rounded-full"
                    :style="{ width: `${emotionalData.recovery_rate}%` }"
                  ></div>
                </div>
                <span class="text-white text-sm">{{ Math.round(emotionalData.recovery_rate) }}%</span>
              </div>
            </div>
            
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.contagionSusceptibility') }}:</span>
              <div class="flex items-center space-x-2">
                <div class="w-16 bg-wfrp-gray rounded-full h-2">
                  <div
                    class="bg-purple-400 h-2 rounded-full"
                    :style="{ width: `${emotionalData.contagion_susceptibility}%` }"
                  ></div>
                </div>
                <span class="text-white text-sm">{{ Math.round(emotionalData.contagion_susceptibility) }}%</span>
              </div>
            </div>
            
            <div class="flex justify-between items-center">
              <span class="text-gray-400">{{ t('emotions.expressionStrength') }}:</span>
              <div class="flex items-center space-x-2">
                <div class="w-16 bg-wfrp-gray rounded-full h-2">
                  <div
                    class="bg-yellow-400 h-2 rounded-full"
                    :style="{ width: `${emotionalData.expression_strength}%` }"
                  ></div>
                </div>
                <span class="text-white text-sm">{{ Math.round(emotionalData.expression_strength) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Emotional Breakdown -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('emotions.detailedBreakdown') }}</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Base Emotions -->
          <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
            <h4 class="font-semibold text-white mb-3">{{ t('emotions.baseEmotions') }}</h4>
            <div class="space-y-3">
              <div
                v-for="emotion in baseEmotions"
                :key="emotion"
                class="space-y-1"
              >
                <div class="flex justify-between items-center">
                  <span class="text-gray-400 text-sm">{{ t(`emotions.${emotion}`) }}</span>
                  <div class="flex items-center space-x-2">
                    <input
                      v-model.number="editableEmotions[emotion]"
                      type="range"
                      min="0"
                      max="100"
                      class="w-20"
                      @input="onEmotionChange(emotion, $event.target.value)"
                    />
                    <span class="text-white text-sm w-8 text-right">
                      {{ Math.round(editableEmotions[emotion]) }}
                    </span>
                  </div>
                </div>
                <div class="w-full bg-wfrp-gray rounded-full h-2">
                  <div
                    class="h-2 rounded-full transition-all duration-300"
                    :class="getEmotionColor(emotion)"
                    :style="{ width: `${editableEmotions[emotion]}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Complex Emotions -->
          <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
            <h4 class="font-semibold text-white mb-3">{{ t('emotions.complexEmotions') }}</h4>
            <div class="space-y-3">
              <div
                v-for="emotion in complexEmotions"
                :key="emotion"
                class="space-y-1"
              >
                <div class="flex justify-between items-center">
                  <span class="text-gray-400 text-sm">{{ t(`emotions.${emotion}`) }}</span>
                  <div class="flex items-center space-x-2">
                    <input
                      v-model.number="editableEmotions[emotion]"
                      type="range"
                      min="0"
                      max="100"
                      class="w-20"
                      @input="onEmotionChange(emotion, $event.target.value)"
                    />
                    <span class="text-white text-sm w-8 text-right">
                      {{ Math.round(editableEmotions[emotion]) }}
                    </span>
                  </div>
                </div>
                <div class="w-full bg-wfrp-gray rounded-full h-2">
                  <div
                    class="h-2 rounded-full transition-all duration-300"
                    :class="getEmotionColor(emotion)"
                    :style="{ width: `${editableEmotions[emotion]}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Emotional History -->
      <div v-if="emotionalHistory.length > 0">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('emotions.recentHistory') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 max-h-48 overflow-y-auto">
          <div
            v-for="(event, index) in emotionalHistory"
            :key="index"
            class="flex items-center justify-between py-2 border-b border-wfrp-gray-light last:border-b-0"
          >
            <div class="flex items-center space-x-3">
              <div class="w-2 h-2 rounded-full bg-wfrp-gold"></div>
              <div>
                <div class="text-white text-sm">{{ event.trigger_type }}</div>
                <div class="text-gray-400 text-xs">{{ event.trigger_source }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-white text-sm">{{ event.intensity }}%</div>
              <div class="text-gray-400 text-xs">{{ formatTime(event.timestamp) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Emotional Triggers -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('emotions.quickTriggers') }}</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            v-for="trigger in quickTriggers"
            :key="trigger.type"
            variant="outline"
            size="sm"
            @click="applyQuickTrigger(trigger)"
          >
            <component :is="trigger.icon" class="w-4 h-4 mr-2" />
            {{ t(`emotions.triggers.${trigger.type}`) }}
          </WfrpButton>
        </div>
      </div>

      <!-- Emotional Presets -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-4">{{ t('emotions.emotionalPresets') }}</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            v-for="preset in emotionalPresets"
            :key="preset.name"
            variant="ghost"
            size="sm"
            @click="applyEmotionalPreset(preset)"
          >
            {{ t(`emotions.presets.${preset.name}`) }}
          </WfrpButton>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end space-x-3 pt-4 border-t border-wfrp-gray-light">
        <WfrpButton
          variant="ghost"
          @click="resetToOriginal"
        >
          {{ t('emotions.resetToOriginal') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="resetToNeutral"
        >
          {{ t('emotions.resetToNeutral') }}
        </WfrpButton>
        
        <WfrpButton
          variant="primary"
          @click="saveChanges"
          :disabled="!hasChanges"
        >
          {{ t('emotions.saveChanges') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="$emit('close')"
        >
          {{ t('common.close') }}
        </WfrpButton>
      </div>
    </div>
  </WfrpModal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  HeartIcon,
  FireIcon,
  FaceSmileIcon,
  FaceFrownIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  HandRaisedIcon,
  BoltIcon
} from '@heroicons/vue/24/outline'
import type { NPCEmotionalStateRecord } from '@/types/ai-agents'
import type { AdvancedEmotionalState } from '@/services/advanced-emotional-state-manager'

const props = defineProps<{
  npcState: NPCEmotionalStateRecord
}>()

const emit = defineEmits<{
  close: []
  'emotion-adjusted': [npcId: string, emotion: string, newValue: number]
}>()

const { t } = useI18n()

// State
const emotionalData = computed(() => props.npcState.emotional_data as AdvancedEmotionalState)
const originalEmotions = ref<AdvancedEmotionalState>({ ...emotionalData.value })
const editableEmotions = ref<AdvancedEmotionalState>({ ...emotionalData.value })
const emotionalHistory = ref<any[]>([]) // Would be loaded from database

const baseEmotions = ['joy', 'anger', 'fear', 'sadness', 'disgust', 'surprise', 'trust']
const complexEmotions = ['contempt', 'pride', 'shame', 'guilt', 'envy', 'love', 'hate']

const quickTriggers = [
  { type: 'joy_boost', icon: FaceSmileIcon, emotion: 'joy', amount: 20 },
  { type: 'anger_spike', icon: FireIcon, emotion: 'anger', amount: 25 },
  { type: 'fear_trigger', icon: ExclamationTriangleIcon, emotion: 'fear', amount: 30 },
  { type: 'sadness_wave', icon: FaceFrownIcon, emotion: 'sadness', amount: 20 },
  { type: 'trust_build', icon: HeartIcon, emotion: 'trust', amount: 15 },
  { type: 'surprise_shock', icon: BoltIcon, emotion: 'surprise', amount: 40 },
  { type: 'pride_swell', icon: SparklesIcon, emotion: 'pride', amount: 25 },
  { type: 'calm_peace', icon: HandRaisedIcon, emotion: 'all', amount: -10 }
]

const emotionalPresets = [
  {
    name: 'happy',
    emotions: { joy: 80, trust: 70, surprise: 40, anger: 10, fear: 15, sadness: 20 }
  },
  {
    name: 'angry',
    emotions: { anger: 85, contempt: 60, disgust: 50, joy: 10, trust: 20, fear: 30 }
  },
  {
    name: 'fearful',
    emotions: { fear: 80, sadness: 50, surprise: 60, trust: 20, joy: 15, anger: 25 }
  },
  {
    name: 'sad',
    emotions: { sadness: 75, shame: 40, guilt: 35, joy: 15, trust: 30, anger: 20 }
  },
  {
    name: 'neutral',
    emotions: { joy: 50, anger: 20, fear: 25, sadness: 30, trust: 45, surprise: 35 }
  },
  {
    name: 'excited',
    emotions: { joy: 90, surprise: 70, pride: 60, trust: 55, fear: 10, sadness: 15 }
  },
  {
    name: 'contemptuous',
    emotions: { contempt: 80, pride: 70, disgust: 60, anger: 50, trust: 15, joy: 25 }
  },
  {
    name: 'loving',
    emotions: { love: 85, joy: 70, trust: 80, pride: 40, anger: 10, fear: 15 }
  }
]

// Computed
const hasChanges = computed(() => {
  return Object.keys(editableEmotions.value).some(key => {
    const k = key as keyof AdvancedEmotionalState
    return Math.abs(editableEmotions.value[k] - originalEmotions.value[k]) > 1
  })
})

// Methods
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
    surprise: 'bg-pink-400',
    contempt: 'bg-red-600',
    pride: 'bg-yellow-600',
    shame: 'bg-gray-600',
    guilt: 'bg-purple-600',
    envy: 'bg-green-600',
    love: 'bg-pink-600',
    hate: 'bg-red-800'
  }
  return colorMap[emotion] || 'bg-gray-400'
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

const formatTime = (dateString: string): string => {
  return new Date(dateString).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const onEmotionChange = (emotion: string, value: string | number) => {
  const numValue = typeof value === 'string' ? parseInt(value) : value
  editableEmotions.value[emotion as keyof AdvancedEmotionalState] = Math.max(0, Math.min(100, numValue))
}

const applyQuickTrigger = (trigger: any) => {
  if (trigger.emotion === 'all') {
    // Apply to all emotions
    Object.keys(editableEmotions.value).forEach(emotion => {
      const key = emotion as keyof AdvancedEmotionalState
      if (typeof editableEmotions.value[key] === 'number') {
        const currentValue = editableEmotions.value[key] as number
        editableEmotions.value[key] = Math.max(0, Math.min(100, currentValue + trigger.amount))
      }
    })
  } else {
    // Apply to specific emotion
    const currentValue = editableEmotions.value[trigger.emotion as keyof AdvancedEmotionalState] as number
    editableEmotions.value[trigger.emotion as keyof AdvancedEmotionalState] = Math.max(0, Math.min(100, currentValue + trigger.amount))
  }
}

const applyEmotionalPreset = (preset: any) => {
  Object.entries(preset.emotions).forEach(([emotion, value]) => {
    editableEmotions.value[emotion as keyof AdvancedEmotionalState] = value as number
  })
}

const resetToOriginal = () => {
  editableEmotions.value = { ...originalEmotions.value }
}

const resetToNeutral = () => {
  const neutralPreset = emotionalPresets.find(p => p.name === 'neutral')
  if (neutralPreset) {
    applyEmotionalPreset(neutralPreset)
  }
}

const saveChanges = () => {
  // Emit changes for each modified emotion
  Object.keys(editableEmotions.value).forEach(emotion => {
    const key = emotion as keyof AdvancedEmotionalState
    if (Math.abs(editableEmotions.value[key] - originalEmotions.value[key]) > 1) {
      emit('emotion-adjusted', props.npcState.npc_id, emotion, editableEmotions.value[key] as number)
    }
  })
  
  // Update original emotions to current state
  originalEmotions.value = { ...editableEmotions.value }
}

// Lifecycle
onMounted(() => {
  // Load emotional history from database
  // This would be implemented to fetch actual historical data
  emotionalHistory.value = [
    {
      trigger_type: 'social',
      trigger_source: 'conversation',
      intensity: 25,
      timestamp: new Date(Date.now() - 300000).toISOString()
    },
    {
      trigger_type: 'conflict',
      trigger_source: 'argument',
      intensity: 45,
      timestamp: new Date(Date.now() - 600000).toISOString()
    }
  ]
})
</script>
