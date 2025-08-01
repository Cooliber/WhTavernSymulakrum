<template>
  <div class="tavern-npc-card p-3 rounded-lg bg-wfrp-dark bg-opacity-50 hover:bg-opacity-70 transition-all duration-200 border border-transparent hover:border-wfrp-gold">
    <div class="flex items-center space-x-3">
      <!-- NPC Avatar -->
      <div class="relative">
        <div class="w-12 h-12 bg-wfrp-gold rounded-full flex items-center justify-center">
          <span class="text-wfrp-dark font-semibold text-lg">
            {{ npc.name.charAt(0) }}
          </span>
        </div>
        <!-- Mood Indicator -->
        <div 
          class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-wfrp-dark flex items-center justify-center"
          :class="moodColorClass"
          :title="t(`tavern.npcMood.${npc.current_mood}`)"
        >
          <span class="text-xs">{{ moodEmoji }}</span>
        </div>
      </div>

      <!-- NPC Info -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between">
          <h4 class="font-medium text-white truncate">{{ npc.name }}</h4>
          <div class="flex items-center space-x-1">
            <!-- Action Buttons -->
            <button
              @click="$emit('interact', npc.id)"
              class="p-1 rounded hover:bg-wfrp-gray-light transition-colors"
              :title="t('tavern.talkTo', { name: npc.name })"
            >
              <ChatBubbleLeftRightIcon class="w-4 h-4 text-gray-400 hover:text-wfrp-gold" />
            </button>
            <button
              @click="$emit('remove', npc.id)"
              class="p-1 rounded hover:bg-wfrp-gray-light transition-colors"
              :title="t('tavern.removeNPC', { name: npc.name })"
            >
              <XMarkIcon class="w-4 h-4 text-gray-400 hover:text-red-400" />
            </button>
          </div>
        </div>
        
        <p class="text-sm text-gray-400">
          {{ npc.race }} • {{ npc.career }}
        </p>
        
        <!-- Enhanced NPC Status -->
        <div class="mt-2 space-y-1">
          <!-- Current Activity with AI-generated context -->
          <div v-if="currentActivity" class="flex items-center space-x-2">
            <component :is="getActivityIcon()" class="w-3 h-3 text-gray-400" />
            <p class="text-xs text-gray-500 italic">
              {{ currentActivity }}
            </p>
          </div>

          <!-- AI-Enhanced Mood Description -->
          <div class="flex items-center space-x-2">
            <span class="text-xs text-gray-400">{{ t('tavern.mood') }}:</span>
            <span class="text-xs" :class="moodTextClass">{{ moodDescription }}</span>
          </div>
        </div>

        <!-- Personality Traits (expandable) -->
        <div v-if="showDetails" class="mt-2 space-y-1">
          <div class="text-xs text-gray-400">
            <span class="font-medium">{{ t('tavern.personality') }}:</span>
            {{ personalityDescription }}
          </div>
          
          <div v-if="currentGoals.length > 0" class="text-xs text-gray-400">
            <span class="font-medium">{{ t('tavern.currentGoals') }}:</span>
            <ul class="list-disc list-inside ml-2">
              <li v-for="goal in currentGoals" :key="goal.id" class="truncate">
                {{ goal.description }}
              </li>
            </ul>
          </div>

          <div v-if="relationships.length > 0" class="text-xs text-gray-400">
            <span class="font-medium">{{ t('tavern.relationships') }}:</span>
            <div class="flex flex-wrap gap-1 mt-1">
              <span
                v-for="rel in relationships"
                :key="rel.npc_id"
                class="px-2 py-1 rounded text-xs"
                :class="relationshipColorClass(rel.type)"
              >
                {{ rel.type }}
              </span>
            </div>
          </div>
        </div>

        <!-- Toggle Details -->
        <button
          @click="showDetails = !showDetails"
          class="mt-2 text-xs text-wfrp-gold hover:text-wfrp-gold-light transition-colors"
        >
          {{ showDetails ? t('tavern.hideDetails') : t('tavern.showDetails') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'
import type { TavernNPC } from '@/types/tavern'
import {
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  UserIcon,
  CurrencyDollarIcon,
  BookOpenIcon,
  EyeIcon,
  BeakerIcon,
  ChatBubbleOvalLeftIcon
} from '@heroicons/vue/24/outline'

interface Props {
  npc: TavernNPC
}

const props = defineProps<Props>()

defineEmits<{
  interact: [npcId: string]
  remove: [npcId: string]
}>()

const { t } = useI18n()

// State
const showDetails = ref(false)

// Computed
const moodEmoji = computed(() => {
  const moodEmojis: Record<string, string> = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    excited: '🤩',
    nervous: '😰',
    calm: '😌',
    suspicious: '🤨',
    friendly: '😄',
    hostile: '😡',
    neutral: '😐',
    drunk: '🍺',
    tired: '😴',
    energetic: '⚡',
    melancholic: '😔',
    boastful: '😏',
    secretive: '🤫'
  }
  return moodEmojis[props.npc.current_mood] || '😐'
})

const moodColorClass = computed(() => {
  const moodColors: Record<string, string> = {
    happy: 'bg-green-500',
    sad: 'bg-blue-500',
    angry: 'bg-red-500',
    excited: 'bg-yellow-500',
    nervous: 'bg-orange-500',
    calm: 'bg-green-400',
    suspicious: 'bg-purple-500',
    friendly: 'bg-green-500',
    hostile: 'bg-red-600',
    neutral: 'bg-gray-500',
    drunk: 'bg-amber-600',
    tired: 'bg-indigo-500',
    energetic: 'bg-yellow-400',
    melancholic: 'bg-blue-600',
    boastful: 'bg-orange-400',
    secretive: 'bg-purple-600'
  }
  return moodColors[props.npc.current_mood] || 'bg-gray-500'
})

const personalityDescription = computed(() => {
  const traits = props.npc.personality.traits
  const descriptions = []
  
  if (traits.extraversion > 7) descriptions.push('towarzyski')
  else if (traits.extraversion < 4) descriptions.push('introwertyczny')
  
  if (traits.agreeableness > 7) descriptions.push('przyjazny')
  else if (traits.agreeableness < 4) descriptions.push('nieprzyjazny')
  
  if (traits.conscientiousness > 7) descriptions.push('sumienny')
  else if (traits.conscientiousness < 4) descriptions.push('niedbały')
  
  if (traits.neuroticism > 7) descriptions.push('nerwowy')
  else if (traits.neuroticism < 4) descriptions.push('spokojny')
  
  if (traits.openness > 7) descriptions.push('otwarty')
  else if (traits.openness < 4) descriptions.push('zamknięty')
  
  return descriptions.join(', ') || 'przeciętny'
})

const currentGoals = computed(() => {
  return props.npc.goals.filter(goal => goal.type === 'immediate' || goal.type === 'short_term').slice(0, 2)
})

const relationships = computed(() => {
  return Object.values(props.npc.relationships).slice(0, 3)
})

const currentActivity = computed(() => {
  // TODO: Generate current activity based on NPC state, mood, and goals
  const activities = [
    'popija piwo w samotności',
    'rozmawia z barmanem',
    'obserwuje innych gości',
    'czyta list',
    'liczy monety',
    'ostrzą broń',
    'opowiada historie',
    'słucha plotek'
  ]
  
  // Simple hash to get consistent activity for this NPC
  const hash = props.npc.id.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)
  
  return activities[Math.abs(hash) % activities.length]
})

// Enhanced AI-driven computed properties
const moodDescription = computed(() => {
  const moodDescriptions: Record<string, string> = {
    friendly: 'Uśmiechnięty i otwarty',
    neutral: 'Spokojny i obserwujący',
    suspicious: 'Podejrzliwy i czujny',
    hostile: 'Napięty i agresywny',
    drunk: 'Podchmielony i gadatliwy',
    melancholic: 'Smutny i zamyślony',
    excited: 'Podekscytowany i energiczny'
  }
  return moodDescriptions[props.npc.current_mood] || 'Nieczytelny'
})

const moodTextClass = computed(() => {
  const moodClasses: Record<string, string> = {
    friendly: 'text-green-400',
    neutral: 'text-gray-400',
    suspicious: 'text-yellow-400',
    hostile: 'text-red-400',
    drunk: 'text-purple-400',
    melancholic: 'text-blue-400',
    excited: 'text-orange-400'
  }
  return moodClasses[props.npc.current_mood] || 'text-gray-400'
})

const getActivityIcon = () => {
  const activity = currentActivity.value
  if (activity.includes('piwo') || activity.includes('popija')) return UserIcon
  if (activity.includes('monety') || activity.includes('liczy')) return CurrencyDollarIcon
  if (activity.includes('czyta') || activity.includes('list')) return BookOpenIcon
  if (activity.includes('obserwuje') || activity.includes('słucha')) return EyeIcon
  if (activity.includes('ostrzą') || activity.includes('broń')) return BeakerIcon
  if (activity.includes('rozmawia') || activity.includes('opowiada')) return ChatBubbleOvalLeftIcon
  return UserIcon
}

// Methods
const relationshipColorClass = (type: string): string => {
  const colorClasses: Record<string, string> = {
    friend: 'bg-green-600 text-white',
    enemy: 'bg-red-600 text-white',
    rival: 'bg-orange-600 text-white',
    lover: 'bg-pink-600 text-white',
    family: 'bg-blue-600 text-white',
    acquaintance: 'bg-gray-600 text-white',
    business: 'bg-yellow-600 text-black',
    unknown: 'bg-gray-500 text-white'
  }
  return colorClasses[type] || 'bg-gray-500 text-white'
}
</script>

<style scoped>
.tavern-npc-card {
  transition: all 0.2s ease-in-out;
}

.tavern-npc-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}
</style>
