<template>
  <div class="npc-conversation-panel bg-wfrp-gray/20 border-t border-wfrp-gray-light">
    <!-- Panel Header -->
    <div class="p-3 border-b border-wfrp-gray-light">
      <div class="flex items-center justify-between">
        <h4 class="text-sm font-medium text-wfrp-gold flex items-center space-x-2">
          <UsersIcon class="w-4 h-4" />
          <span>{{ t('tavern.chat.multiNPCPanel') }}</span>
        </h4>
        <div class="flex items-center space-x-2">
          <span class="text-xs text-gray-400">
            {{ activeNpcs.length }} {{ t('tavern.chat.activeNPCs') }}
          </span>
          <button
            @click="togglePanelExpanded"
            class="p-1 text-gray-400 hover:text-wfrp-gold transition-colors"
          >
            <ChevronUpIcon v-if="isPanelExpanded" class="w-4 h-4" />
            <ChevronDownIcon v-else class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Expanded Panel Content -->
    <Transition name="slide-down">
      <div v-if="isPanelExpanded" class="p-4 space-y-4">
        <!-- NPC Interaction Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="npc in activeNpcs"
            :key="npc.id"
            class="npc-interaction-card bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-3"
          >
            <!-- NPC Header -->
            <div class="flex items-center space-x-3 mb-3">
              <div 
                class="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold"
                :class="getNPCAvatarClasses(npc)"
              >
                {{ getNPCInitials(npc) }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium text-gray-200 truncate">
                  {{ npc.name }}
                </div>
                <div class="text-xs text-gray-400">
                  {{ npc.profession }}
                </div>
              </div>
              <div 
                class="w-3 h-3 rounded-full"
                :class="getNPCMoodColor(npc.current_mood)"
                :title="getNPCMoodTitle(npc.current_mood)"
              ></div>
            </div>

            <!-- NPC Current State -->
            <div class="mb-3">
              <div class="text-xs text-gray-400 mb-1">{{ t('tavern.chat.currentState') }}:</div>
              <div class="text-sm text-gray-300">
                {{ getNPCCurrentActivity(npc) }}
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="flex flex-wrap gap-2">
              <button
                @click="promptNPCResponse(npc, 'greeting')"
                :disabled="isGenerating"
                class="px-2 py-1 text-xs bg-wfrp-gold/20 text-wfrp-gold rounded hover:bg-wfrp-gold/30 disabled:opacity-50 transition-colors"
              >
                {{ t('tavern.chat.greet') }}
              </button>
              <button
                @click="promptNPCResponse(npc, 'question')"
                :disabled="isGenerating"
                class="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500/30 disabled:opacity-50 transition-colors"
              >
                {{ t('tavern.chat.ask') }}
              </button>
              <button
                @click="promptNPCResponse(npc, 'trade')"
                :disabled="isGenerating"
                class="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 disabled:opacity-50 transition-colors"
              >
                {{ t('tavern.chat.trade') }}
              </button>
            </div>

            <!-- NPC Relationship Status -->
            <div class="mt-3 pt-3 border-t border-wfrp-gray-light">
              <div class="flex items-center justify-between text-xs">
                <span class="text-gray-400">{{ t('tavern.chat.relationship') }}:</span>
                <div class="flex items-center space-x-1">
                  <div class="flex space-x-1">
                    <div
                      v-for="i in 5"
                      :key="i"
                      class="w-2 h-2 rounded-full"
                      :class="i <= getNPCRelationshipLevel(npc) ? 'bg-wfrp-gold' : 'bg-gray-600'"
                    ></div>
                  </div>
                  <span class="text-gray-300 ml-2">
                    {{ getNPCRelationshipText(npc) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Group Conversation Controls -->
        <div class="border-t border-wfrp-gray-light pt-4">
          <div class="flex items-center justify-between mb-3">
            <h5 class="text-sm font-medium text-gray-300">
              {{ t('tavern.chat.groupConversation') }}
            </h5>
            <div class="flex items-center space-x-2">
              <label class="flex items-center space-x-2 text-xs text-gray-400">
                <input
                  v-model="autoGenerateResponses"
                  type="checkbox"
                  class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
                >
                <span>{{ t('tavern.chat.autoResponses') }}</span>
              </label>
            </div>
          </div>

          <!-- Conversation Scenarios -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
            <button
              v-for="scenario in conversationScenarios"
              :key="scenario.id"
              @click="triggerConversationScenario(scenario)"
              :disabled="isGenerating"
              class="px-3 py-2 text-xs bg-wfrp-gray/30 text-gray-300 rounded border border-wfrp-gray-light hover:bg-wfrp-gray/50 disabled:opacity-50 transition-colors"
            >
              {{ scenario.name }}
            </button>
          </div>
        </div>

        <!-- NPC Relationships Matrix -->
        <div v-if="activeNpcs.length > 1" class="border-t border-wfrp-gray-light pt-4">
          <h5 class="text-sm font-medium text-gray-300 mb-3">
            {{ t('tavern.chat.npcRelationships') }}
          </h5>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div
              v-for="relationship in npcRelationships"
              :key="`${relationship.npc1.id}-${relationship.npc2.id}`"
              class="flex items-center justify-between p-2 bg-wfrp-dark/30 rounded border border-wfrp-gray-light"
            >
              <div class="flex items-center space-x-2 text-sm">
                <span class="text-gray-300">{{ relationship.npc1.name }}</span>
                <span class="text-gray-500">↔</span>
                <span class="text-gray-300">{{ relationship.npc2.name }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span 
                  class="text-xs px-2 py-1 rounded"
                  :class="getRelationshipTypeClasses(relationship.type)"
                >
                  {{ getRelationshipTypeText(relationship.type) }}
                </span>
                <div class="flex space-x-1">
                  <div
                    v-for="i in 3"
                    :key="i"
                    class="w-1.5 h-1.5 rounded-full"
                    :class="i <= Math.abs(relationship.strength) ? 
                      (relationship.strength > 0 ? 'bg-green-400' : 'bg-red-400') : 'bg-gray-600'"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Collapsed Panel Content -->
    <div v-if="!isPanelExpanded" class="p-3">
      <div class="flex items-center justify-between">
        <div class="flex -space-x-2">
          <div
            v-for="npc in activeNpcs.slice(0, 4)"
            :key="npc.id"
            class="w-8 h-8 rounded-full border-2 border-wfrp-dark flex items-center justify-center text-xs font-bold"
            :class="getNPCAvatarClasses(npc)"
          >
            {{ getNPCInitials(npc) }}
          </div>
          <div
            v-if="activeNpcs.length > 4"
            class="w-8 h-8 rounded-full border-2 border-wfrp-dark bg-wfrp-gray text-gray-300 flex items-center justify-center text-xs font-bold"
          >
            +{{ activeNpcs.length - 4 }}
          </div>
        </div>
        <button
          @click="triggerGroupConversation"
          :disabled="isGenerating"
          class="px-3 py-1 text-xs bg-wfrp-gold text-wfrp-dark rounded hover:bg-wfrp-gold/90 disabled:opacity-50 transition-colors"
        >
          {{ t('tavern.chat.startGroupTalk') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useWarhammerAGI } from '@/composables/useWarhammerAGI'
import {
  UsersIcon,
  ChevronUpIcon,
  ChevronDownIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC, ConversationContext, NPCRelationship } from '@/types/tavern'

// Props
interface Props {
  activeNpcs: TavernNPC[]
  conversationContext: ConversationContext
  isGenerating?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isGenerating: false
})

// Emits
interface Emits {
  (e: 'npc-response', npcId: string, response: string): void
  (e: 'context-update', updates: Partial<ConversationContext>): void
  (e: 'relationship-change', npc1Id: string, npc2Id: string, change: number): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()
const { processUserInput } = useWarhammerAGI()

// State
const isPanelExpanded = ref(false)
const autoGenerateResponses = ref(true)

// Conversation scenarios
const conversationScenarios = [
  { id: 'gossip', name: 'Plotki' },
  { id: 'trade', name: 'Handel' },
  { id: 'rumors', name: 'Pogłoski' },
  { id: 'politics', name: 'Polityka' },
  { id: 'weather', name: 'Pogoda' },
  { id: 'celebration', name: 'Świętowanie' },
  { id: 'complaint', name: 'Narzekanie' },
  { id: 'storytelling', name: 'Opowieści' }
]

// Computed
const npcRelationships = computed(() => {
  const relationships: Array<{
    npc1: TavernNPC
    npc2: TavernNPC
    type: string
    strength: number
  }> = []

  for (let i = 0; i < props.activeNpcs.length; i++) {
    for (let j = i + 1; j < props.activeNpcs.length; j++) {
      const npc1 = props.activeNpcs[i]
      const npc2 = props.activeNpcs[j]
      
      // Generate or retrieve relationship
      const relationship = generateNPCRelationship(npc1, npc2)
      relationships.push({
        npc1,
        npc2,
        type: relationship.type,
        strength: relationship.strength
      })
    }
  }

  return relationships
})

// Methods
const togglePanelExpanded = () => {
  isPanelExpanded.value = !isPanelExpanded.value
}

const getNPCAvatarClasses = (npc: TavernNPC): string => {
  const mood = npc.current_mood
  const moodClasses: Record<string, string> = {
    friendly: 'bg-green-100 text-green-800 border-green-300',
    neutral: 'bg-gray-100 text-gray-800 border-gray-300',
    suspicious: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    hostile: 'bg-red-100 text-red-800 border-red-300',
    drunk: 'bg-purple-100 text-purple-800 border-purple-300',
    melancholic: 'bg-blue-100 text-blue-800 border-blue-300',
    excited: 'bg-orange-100 text-orange-800 border-orange-300'
  }
  return moodClasses[mood] || moodClasses.neutral
}

const getNPCInitials = (npc: TavernNPC): string => {
  return npc.name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2)
}

const getNPCMoodColor = (mood: string): string => {
  const moodColors: Record<string, string> = {
    friendly: 'bg-green-400',
    neutral: 'bg-gray-400',
    suspicious: 'bg-yellow-400',
    hostile: 'bg-red-400',
    drunk: 'bg-purple-400',
    melancholic: 'bg-blue-400',
    excited: 'bg-orange-400'
  }
  return moodColors[mood] || moodColors.neutral
}

const getNPCMoodTitle = (mood: string): string => {
  const moodTitles: Record<string, string> = {
    friendly: 'Przyjazny',
    neutral: 'Neutralny',
    suspicious: 'Podejrzliwy',
    hostile: 'Wrogi',
    drunk: 'Podchmielony',
    melancholic: 'Melancholijny',
    excited: 'Podekscytowany'
  }
  return moodTitles[mood] || moodTitles.neutral
}

const getNPCCurrentActivity = (npc: TavernNPC): string => {
  const activities = [
    'Popija piwo przy barze',
    'Rozmawia z innymi gośćmi',
    'Obserwuje salę',
    'Liczy monety',
    'Czyta list',
    'Ostrzą broń',
    'Opowiada historie'
  ]
  
  // Simple hash to get consistent activity for each NPC
  const hash = npc.id.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)
  
  return activities[Math.abs(hash) % activities.length]
}

const getNPCRelationshipLevel = (npc: TavernNPC): number => {
  // Simple relationship calculation - can be enhanced
  return Math.floor(Math.random() * 5) + 1
}

const getNPCRelationshipText = (npc: TavernNPC): string => {
  const level = getNPCRelationshipLevel(npc)
  const texts = ['Wrogi', 'Chłodny', 'Neutralny', 'Przyjazny', 'Bliski']
  return texts[level - 1] || 'Neutralny'
}

const generateNPCRelationship = (npc1: TavernNPC, npc2: TavernNPC) => {
  // Generate relationship based on NPC characteristics
  const types = ['friend', 'neutral', 'rival', 'business', 'family']
  const type = types[Math.floor(Math.random() * types.length)]
  const strength = Math.floor(Math.random() * 6) - 3 // -3 to +3
  
  return { type, strength }
}

const getRelationshipTypeClasses = (type: string): string => {
  const typeClasses: Record<string, string> = {
    friend: 'bg-green-500/20 text-green-400',
    neutral: 'bg-gray-500/20 text-gray-400',
    rival: 'bg-red-500/20 text-red-400',
    business: 'bg-yellow-500/20 text-yellow-400',
    family: 'bg-blue-500/20 text-blue-400'
  }
  return typeClasses[type] || typeClasses.neutral
}

const getRelationshipTypeText = (type: string): string => {
  const typeTexts: Record<string, string> = {
    friend: 'Przyjaciel',
    neutral: 'Neutralny',
    rival: 'Rywal',
    business: 'Biznes',
    family: 'Rodzina'
  }
  return typeTexts[type] || typeTexts.neutral
}

const promptNPCResponse = async (npc: TavernNPC, type: string) => {
  const prompts: Record<string, string> = {
    greeting: `${npc.name} wita gracza w karczmie`,
    question: `${npc.name} zadaje pytanie graczowi`,
    trade: `${npc.name} proponuje handel graczowi`
  }
  
  const response = await processUserInput(prompts[type] || prompts.greeting)
  
  if (response?.content) {
    emit('npc-response', npc.id, response.content)
  }
}

const triggerConversationScenario = async (scenario: any) => {
  const prompt = `Rozpocznij scenariusz konwersacji: ${scenario.name} między NPC w karczmie`
  const response = await processUserInput(prompt)
  
  if (response?.content) {
    // Emit response for random NPC
    const randomNPC = props.activeNpcs[Math.floor(Math.random() * props.activeNpcs.length)]
    emit('npc-response', randomNPC.id, response.content)
  }
}

const triggerGroupConversation = async () => {
  const prompt = `Rozpocznij grupową konwersację między ${props.activeNpcs.length} NPC w karczmie`
  const response = await processUserInput(prompt)
  
  if (response?.content) {
    // Emit response for first NPC
    emit('npc-response', props.activeNpcs[0].id, response.content)
  }
}
</script>

<style scoped>
.npc-conversation-panel {
  max-height: 400px;
  overflow-y: auto;
}

.npc-interaction-card {
  transition: all 0.2s ease;
}

.npc-interaction-card:hover {
  @apply bg-wfrp-dark/70 border-wfrp-gold/30;
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  max-height: 0;
  opacity: 0;
  transform: translateY(-10px);
}

.slide-down-enter-to,
.slide-down-leave-from {
  max-height: 400px;
  opacity: 1;
  transform: translateY(0);
}
</style>
