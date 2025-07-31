<template>
  <WfrpModal
    :show="true"
    :title="t('npc.editNPC', { name: npc.name })"
    size="lg"
    @close="$emit('close')"
  >
    <form @submit.prevent="updateNPC" class="space-y-6">
      <!-- Basic Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.name') }} *
          </label>
          <input
            v-model="editData.name"
            type="text"
            required
            class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.currentMood') }}
          </label>
          <select
            v-model="editData.current_mood"
            class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
          >
            <option v-for="mood in availableMoods" :key="mood" :value="mood">
              {{ t(`npc.moods.${mood}`) }}
            </option>
          </select>
        </div>
      </div>

      <!-- Personality Traits -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.personalityTraits') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="trait in personalityTraits" :key="trait.key">
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t(`npc.traits.${trait.key}`) }}
            </label>
            <div class="flex items-center space-x-3">
              <input
                v-model.number="editData.personality.traits[trait.key]"
                type="range"
                min="1"
                max="10"
                class="flex-1"
              />
              <span class="text-white text-sm w-8">
                {{ editData.personality.traits[trait.key] }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Motivations and Fears -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.motivations') }}
          </label>
          <div class="space-y-2">
            <div
              v-for="(motivation, index) in editData.personality.motivations"
              :key="index"
              class="flex space-x-2"
            >
              <input
                v-model="editData.personality.motivations[index]"
                type="text"
                class="flex-1 px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              />
              <WfrpButton
                type="button"
                variant="ghost"
                size="sm"
                @click="removeMotivation(index)"
                class="text-red-400 hover:text-red-300"
              >
                <XMarkIcon class="w-4 h-4" />
              </WfrpButton>
            </div>
            <WfrpButton
              type="button"
              variant="ghost"
              size="sm"
              @click="addMotivation"
            >
              <PlusIcon class="w-4 h-4 mr-2" />
              {{ t('npc.addMotivation') }}
            </WfrpButton>
          </div>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.fears') }}
          </label>
          <div class="space-y-2">
            <div
              v-for="(fear, index) in editData.personality.fears"
              :key="index"
              class="flex space-x-2"
            >
              <input
                v-model="editData.personality.fears[index]"
                type="text"
                class="flex-1 px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              />
              <WfrpButton
                type="button"
                variant="ghost"
                size="sm"
                @click="removeFear(index)"
                class="text-red-400 hover:text-red-300"
              >
                <XMarkIcon class="w-4 h-4" />
              </WfrpButton>
            </div>
            <WfrpButton
              type="button"
              variant="ghost"
              size="sm"
              @click="addFear"
            >
              <PlusIcon class="w-4 h-4 mr-2" />
              {{ t('npc.addFear') }}
            </WfrpButton>
          </div>
        </div>
      </div>

      <!-- Backstory -->
      <div>
        <label class="block text-sm font-medium text-gray-300 mb-2">
          {{ t('npc.backstory') }}
        </label>
        <textarea
          v-model="editData.backstory"
          rows="3"
          class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
        ></textarea>
      </div>

      <!-- Speech Patterns -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.speechPatterns') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.formality') }}
            </label>
            <select
              v-model="editData.speech_patterns.formality"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="formal">{{ t('npc.formal') }}</option>
              <option value="casual">{{ t('npc.casual') }}</option>
              <option value="crude">{{ t('npc.crude') }}</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.verbosity') }}
            </label>
            <select
              v-model="editData.speech_patterns.verbosity"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="terse">{{ t('npc.terse') }}</option>
              <option value="normal">{{ t('npc.normal') }}</option>
              <option value="verbose">{{ t('npc.verbose') }}</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('npc.accent') }}
            </label>
            <select
              v-model="editData.speech_patterns.accent"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="none">{{ t('npc.noAccent') }}</option>
              <option value="reikland">{{ t('npc.reiklandAccent') }}</option>
              <option value="middenland">{{ t('npc.middenlandAccent') }}</option>
              <option value="marienburg">{{ t('npc.marienburgAccent') }}</option>
              <option value="bretonnian">{{ t('npc.bretonnianAccent') }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Current Emotional State (if autonomous) -->
      <div v-if="isAutonomous && emotionalState">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.currentEmotionalState') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div
              v-for="(value, emotion) in emotionalState.emotional_data"
              :key="emotion"
              class="text-center"
            >
              <div class="text-sm text-gray-400 mb-1">{{ t(`emotions.${emotion}`) }}</div>
              <div class="text-lg font-semibold text-white">{{ Math.round(value) }}</div>
              <div class="w-full bg-wfrp-gray rounded-full h-2 mt-1">
                <div
                  class="bg-wfrp-gold h-2 rounded-full transition-all duration-300"
                  :style="{ width: `${value}%` }"
                ></div>
              </div>
            </div>
          </div>
          
          <div class="mt-4 text-center">
            <span class="text-gray-400">{{ t('npc.currentMood') }}: </span>
            <span class="text-wfrp-gold font-semibold">
              {{ t(`npc.moods.${emotionalState.mood_state}`) }}
            </span>
            <span class="text-gray-400 ml-2">
              ({{ t('npc.intensity') }}: {{ emotionalState.mood_intensity }}%)
            </span>
          </div>
        </div>
      </div>

      <!-- Relationships (if any) -->
      <div v-if="npcRelationships.length > 0">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.relationships') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 space-y-2">
          <div
            v-for="relationship in npcRelationships"
            :key="relationship.id"
            class="flex justify-between items-center py-2 border-b border-wfrp-gray-light last:border-b-0"
          >
            <div>
              <span class="text-white font-medium">{{ getRelationshipPartnerName(relationship) }}</span>
              <span class="text-gray-400 ml-2">({{ t(`npc.relationshipTypes.${relationship.relationship_type}`) }})</span>
            </div>
            <div class="text-sm text-gray-400">
              {{ t('npc.strength') }}: {{ relationship.strength }}
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end space-x-3 pt-4 border-t border-wfrp-gray-light">
        <WfrpButton
          type="button"
          variant="ghost"
          @click="$emit('close')"
        >
          {{ t('common.cancel') }}
        </WfrpButton>
        
        <WfrpButton
          type="submit"
          variant="primary"
          :loading="updating"
        >
          <CheckIcon class="w-4 h-4 mr-2" />
          {{ t('npc.updateNPC') }}
        </WfrpButton>
      </div>
    </form>
  </WfrpModal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernNPCs } from '@/composables/useTavernNPCs'
import { EmotionalIntelligenceEngine } from '@/services/emotional-intelligence-engine'
import { supabase } from '@/lib/supabase'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  CheckIcon,
  PlusIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC, NPCMood } from '@/types/tavern'
import type { NPCEmotionalStateRecord, NPCRelationshipRecord } from '@/types/ai-agents'

const props = defineProps<{
  npc: TavernNPC
}>()

const emit = defineEmits<{
  close: []
  updated: [npc: TavernNPC]
}>()

const { t } = useI18n()
const { updateNPC: updateNPCData, autonomousNPCs } = useTavernNPCs()

// State
const updating = ref(false)
const emotionalEngine = new EmotionalIntelligenceEngine()
const emotionalState = ref<NPCEmotionalStateRecord | null>(null)
const npcRelationships = ref<NPCRelationshipRecord[]>([])

const editData = ref<TavernNPC>({
  ...props.npc,
  personality: {
    ...props.npc.personality,
    motivations: [...props.npc.personality.motivations],
    fears: [...props.npc.personality.fears],
    secrets: [...(props.npc.personality.secrets || [])]
  },
  speech_patterns: { ...props.npc.speech_patterns }
})

const availableMoods: NPCMood[] = [
  'happy', 'sad', 'angry', 'fearful', 'excited', 'bored', 
  'drunk', 'suspicious', 'friendly', 'hostile', 'neutral'
]

const personalityTraits = [
  { key: 'openness', label: 'Otwartość' },
  { key: 'conscientiousness', label: 'Sumienność' },
  { key: 'extraversion', label: 'Ekstrawersja' },
  { key: 'agreeableness', label: 'Ugodowość' },
  { key: 'neuroticism', label: 'Neurotyczność' }
]

// Computed
const isAutonomous = computed(() => {
  return autonomousNPCs.value.some(npc => npc.id === props.npc.id)
})

// Methods
const updateNPC = async () => {
  updating.value = true
  try {
    // Clean up empty motivations and fears
    const cleanedPersonality = {
      ...editData.value.personality,
      motivations: editData.value.personality.motivations.filter(m => m.trim()),
      fears: editData.value.personality.fears.filter(f => f.trim())
    }

    const updatedData = {
      ...editData.value,
      personality: cleanedPersonality
    }

    const success = await updateNPCData(props.npc.id, updatedData)
    if (success) {
      emit('updated', updatedData)
    }
  } finally {
    updating.value = false
  }
}

const addMotivation = () => {
  editData.value.personality.motivations.push('')
}

const removeMotivation = (index: number) => {
  editData.value.personality.motivations.splice(index, 1)
}

const addFear = () => {
  editData.value.personality.fears.push('')
}

const removeFear = (index: number) => {
  editData.value.personality.fears.splice(index, 1)
}

const getRelationshipPartnerName = (relationship: NPCRelationshipRecord): string => {
  // This would need to be implemented to get the partner NPC's name
  // For now, return a placeholder
  const partnerId = relationship.npc_a_id === props.npc.id ? 
    relationship.npc_b_id : relationship.npc_a_id
  return `NPC ${partnerId.slice(0, 8)}...`
}

const loadEmotionalState = async () => {
  if (!isAutonomous.value) return

  try {
    const state = await emotionalEngine.getCurrentEmotionalState(props.npc.id)
    emotionalState.value = state
  } catch (error) {
    console.error('Failed to load emotional state:', error)
  }
}

const loadRelationships = async () => {
  try {
    const { data, error } = await supabase
      .from('npc_relationships')
      .select('*')
      .or(`npc_a_id.eq.${props.npc.id},npc_b_id.eq.${props.npc.id}`)

    if (error) {
      console.error('Failed to load relationships:', error)
      return
    }

    npcRelationships.value = data || []
  } catch (error) {
    console.error('Failed to load relationships:', error)
  }
}

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadEmotionalState(),
    loadRelationships()
  ])
})
</script>
