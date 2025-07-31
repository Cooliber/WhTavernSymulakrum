<template>
  <WfrpModal
    :show="true"
    :title="t('npc.createNewNPC')"
    size="lg"
    @close="$emit('close')"
  >
    <form @submit.prevent="createNPC" class="space-y-6">
      <!-- Basic Information -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.name') }} *
          </label>
          <input
            v-model="npcData.name"
            type="text"
            required
            class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            :placeholder="t('npc.namePlaceholder')"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.race') }} *
          </label>
          <select
            v-model="npcData.race"
            required
            class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
          >
            <option value="">{{ t('npc.selectRace') }}</option>
            <option v-for="race in wfrpRaces" :key="race" :value="race">
              {{ race }}
            </option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.career') }} *
          </label>
          <select
            v-model="npcData.career"
            required
            class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
          >
            <option value="">{{ t('npc.selectCareer') }}</option>
            <option v-for="career in availableCareers" :key="career" :value="career">
              {{ career }}
            </option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            {{ t('npc.currentMood') }}
          </label>
          <select
            v-model="npcData.current_mood"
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
                v-model.number="npcData.personality.traits[trait.key]"
                type="range"
                min="1"
                max="10"
                class="flex-1"
              />
              <span class="text-white text-sm w-8">
                {{ npcData.personality.traits[trait.key] }}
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
            <input
              v-for="(motivation, index) in npcData.personality.motivations"
              :key="index"
              v-model="npcData.personality.motivations[index]"
              type="text"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              :placeholder="t('npc.motivationPlaceholder')"
            />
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
            <input
              v-for="(fear, index) in npcData.personality.fears"
              :key="index"
              v-model="npcData.personality.fears[index]"
              type="text"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              :placeholder="t('npc.fearPlaceholder')"
            />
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
          v-model="npcData.backstory"
          rows="3"
          class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
          :placeholder="t('npc.backstoryPlaceholder')"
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
              v-model="npcData.speech_patterns.formality"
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
              v-model="npcData.speech_patterns.verbosity"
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
              v-model="npcData.speech_patterns.accent"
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

      <!-- AI Agent Settings -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('npc.aiAgentSettings') }}</h3>
        <div class="space-y-4">
          <label class="flex items-center space-x-2">
            <input
              v-model="createAsAutonomous"
              type="checkbox"
              class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
            />
            <span class="text-white">{{ t('npc.createAsAutonomous') }}</span>
          </label>
          
          <div v-if="createAsAutonomous" class="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                {{ t('npc.autonomyLevel') }}
              </label>
              <div class="flex items-center space-x-3">
                <input
                  v-model.number="behaviorPatterns.autonomy_level"
                  type="range"
                  min="0"
                  max="100"
                  class="flex-1"
                />
                <span class="text-white text-sm w-12">
                  {{ behaviorPatterns.autonomy_level }}%
                </span>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                {{ t('npc.socialTendency') }}
              </label>
              <div class="flex items-center space-x-3">
                <input
                  v-model.number="behaviorPatterns.social_tendency"
                  type="range"
                  min="0"
                  max="100"
                  class="flex-1"
                />
                <span class="text-white text-sm w-12">
                  {{ behaviorPatterns.social_tendency }}%
                </span>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                {{ t('npc.conflictAvoidance') }}
              </label>
              <div class="flex items-center space-x-3">
                <input
                  v-model.number="behaviorPatterns.conflict_avoidance"
                  type="range"
                  min="0"
                  max="100"
                  class="flex-1"
                />
                <span class="text-white text-sm w-12">
                  {{ behaviorPatterns.conflict_avoidance }}%
                </span>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                {{ t('npc.curiosity') }}
              </label>
              <div class="flex items-center space-x-3">
                <input
                  v-model.number="behaviorPatterns.curiosity"
                  type="range"
                  min="0"
                  max="100"
                  class="flex-1"
                />
                <span class="text-white text-sm w-12">
                  {{ behaviorPatterns.curiosity }}%
                </span>
              </div>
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
          type="button"
          variant="outline"
          @click="generateRandomData"
        >
          <SparklesIcon class="w-4 h-4 mr-2" />
          {{ t('npc.generateRandom') }}
        </WfrpButton>
        
        <WfrpButton
          type="submit"
          variant="primary"
          :loading="creating"
          :disabled="!isFormValid"
        >
          <UserPlusIcon class="w-4 h-4 mr-2" />
          {{ t('npc.createNPC') }}
        </WfrpButton>
      </div>
    </form>
  </WfrpModal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernNPCs } from '@/composables/useTavernNPCs'
import { useTavernSessions } from '@/composables/useTavernSessions'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  UserPlusIcon,
  SparklesIcon,
  PlusIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC, NPCPersonality, SpeechPatterns, WFRPRace, NPCMood } from '@/types/tavern'
import type { BehaviorPatterns } from '@/types/ai-agents'

const emit = defineEmits<{
  close: []
  created: [npc: TavernNPC]
}>()

const { t } = useI18n()
const {
  wfrpRaces,
  wfrpCareers,
  createAutonomousNPC,
  createNPC,
  generateRandomName,
  generatePersonality,
  generateSpeechPatterns
} = useTavernNPCs()
const { currentSession } = useTavernSessions()

// State
const creating = ref(false)
const createAsAutonomous = ref(true)

const npcData = ref<Partial<TavernNPC>>({
  name: '',
  race: '' as WFRPRace,
  career: '',
  current_mood: 'neutral' as NPCMood,
  backstory: '',
  personality: {
    traits: {
      openness: 5,
      conscientiousness: 5,
      extraversion: 5,
      agreeableness: 5,
      neuroticism: 5
    },
    motivations: [''],
    fears: [''],
    secrets: []
  } as NPCPersonality,
  speech_patterns: {
    formality: 'casual',
    verbosity: 'normal',
    accent: 'none'
  } as SpeechPatterns
})

const behaviorPatterns = ref<BehaviorPatterns>({
  autonomy_level: 70,
  social_tendency: 50,
  conflict_avoidance: 50,
  curiosity: 50,
  loyalty: 50
})

// Computed
const availableCareers = computed(() => {
  if (!npcData.value.race) return wfrpCareers
  
  // Filter careers based on race (simplified)
  const raceCareerMap: Record<string, string[]> = {
    'Człowiek': wfrpCareers,
    'Elf': wfrpCareers.filter(c => !['Górnik', 'Kowal'].includes(c)),
    'Krasnolud': wfrpCareers.filter(c => !['Żeglarz', 'Rybak'].includes(c)),
    'Niziołek': wfrpCareers.filter(c => !['Żołnierz', 'Rycerz'].includes(c))
  }
  
  return raceCareerMap[npcData.value.race] || wfrpCareers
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

const isFormValid = computed(() => {
  return npcData.value.name && 
         npcData.value.race && 
         npcData.value.career
})

// Methods
const createNPC = async () => {
  if (!currentSession.value || !isFormValid.value) return

  creating.value = true
  try {
    // Clean up empty motivations and fears
    const cleanedPersonality = {
      ...npcData.value.personality!,
      motivations: npcData.value.personality!.motivations.filter(m => m.trim()),
      fears: npcData.value.personality!.fears.filter(f => f.trim())
    }

    const npcToCreate = {
      ...npcData.value,
      personality: cleanedPersonality
    }

    let createdNPC: TavernNPC | null = null

    if (createAsAutonomous.value) {
      createdNPC = await createAutonomousNPC(
        currentSession.value.id,
        npcToCreate,
        behaviorPatterns.value
      )
    } else {
      createdNPC = await createNPC(currentSession.value.id, npcToCreate)
    }

    if (createdNPC) {
      emit('created', createdNPC)
    }
  } finally {
    creating.value = false
  }
}

const generateRandomData = () => {
  npcData.value.name = generateRandomName()
  npcData.value.race = wfrpRaces[Math.floor(Math.random() * wfrpRaces.length)]
  npcData.value.personality = generatePersonality()
  npcData.value.speech_patterns = generateSpeechPatterns()
  npcData.value.current_mood = availableMoods[Math.floor(Math.random() * availableMoods.length)]
  
  // Generate random backstory based on race and career
  if (npcData.value.race && npcData.value.career) {
    npcData.value.backstory = generateBackstoryText(npcData.value.race, npcData.value.career)
  }
}

const generateBackstoryText = (race: string, career: string): string => {
  const templates = [
    `${race} pochodzący z małej wioski, pracuje jako ${career.toLowerCase()}.`,
    `Doświadczony ${career.toLowerCase()}, ${race} z długą historią.`,
    `Młody ${race}, dopiero rozpoczynający karierę jako ${career.toLowerCase()}.`,
    `Wędrowny ${career.toLowerCase()}, ${race} szukający przygód.`
  ]
  
  return templates[Math.floor(Math.random() * templates.length)]
}

const addMotivation = () => {
  npcData.value.personality!.motivations.push('')
}

const addFear = () => {
  npcData.value.personality!.fears.push('')
}

// Watch for race changes to update available careers
watch(() => npcData.value.race, (newRace) => {
  if (newRace && !availableCareers.value.includes(npcData.value.career || '')) {
    npcData.value.career = ''
  }
})
</script>
