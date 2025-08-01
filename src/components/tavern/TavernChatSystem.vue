<template>
  <div class="tavern-chat-system h-full flex flex-col">
    <!-- Enhanced Chat Interface -->
    <div class="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 h-full">
      <!-- Left Sidebar: NPC Management -->
      <div class="lg:col-span-1 space-y-4">
        <!-- Available NPCs -->
        <div class="bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-4">
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-medium text-wfrp-gold">
              {{ t('tavern.chat.availableNPCs') }}
            </h4>
            <span class="text-xs text-gray-400">{{ availableNPCs.length }}</span>
          </div>
          
          <div class="space-y-2 max-h-48 overflow-y-auto">
            <div
              v-for="npc in availableNPCs"
              :key="npc.id"
              class="flex items-center justify-between p-2 bg-wfrp-gray/30 rounded border border-wfrp-gray-light hover:bg-wfrp-gray/50 transition-colors cursor-pointer"
              @click="addNPCToConversation(npc)"
            >
              <div class="flex items-center space-x-2">
                <div 
                  class="w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold"
                  :class="getNPCAvatarClasses(npc)"
                >
                  {{ getNPCInitials(npc) }}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-sm text-gray-200 truncate">{{ npc.name }}</div>
                  <div class="text-xs text-gray-400">{{ npc.profession }}</div>
                </div>
              </div>
              <div 
                class="w-2 h-2 rounded-full"
                :class="getNPCMoodColor(npc.current_mood)"
              ></div>
            </div>
          </div>
        </div>

        <!-- Conversation NPCs -->
        <div class="bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-4">
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-medium text-wfrp-gold">
              {{ t('tavern.chat.inConversation') }}
            </h4>
            <span class="text-xs text-gray-400">{{ conversationNPCs.length }}</span>
          </div>
          
          <div class="space-y-2">
            <div
              v-for="npc in conversationNPCs"
              :key="npc.id"
              class="flex items-center justify-between p-2 bg-wfrp-gold/10 rounded border border-wfrp-gold/30"
            >
              <div class="flex items-center space-x-2">
                <div 
                  class="w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold"
                  :class="getNPCAvatarClasses(npc)"
                >
                  {{ getNPCInitials(npc) }}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-sm text-gray-200 truncate">{{ npc.name }}</div>
                  <div class="text-xs text-gray-400">{{ npc.profession }}</div>
                </div>
              </div>
              <button
                @click="removeNPCFromConversation(npc.id)"
                class="text-gray-400 hover:text-red-400 transition-colors"
              >
                <XMarkIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-4">
          <h4 class="text-sm font-medium text-wfrp-gold mb-3">
            {{ t('tavern.chat.quickActions') }}
          </h4>
          
          <div class="space-y-2">
            <button
              @click="triggerRandomEvent"
              :disabled="isGenerating || conversationNPCs.length === 0"
              class="w-full px-3 py-2 text-sm bg-wfrp-gray/30 text-gray-300 rounded border border-wfrp-gray-light hover:bg-wfrp-gray/50 disabled:opacity-50 transition-colors"
            >
              <SparklesIcon class="w-4 h-4 mr-2 inline" />
              {{ t('tavern.chat.randomEvent') }}
            </button>
            
            <button
              @click="startGroupConversation"
              :disabled="isGenerating || conversationNPCs.length < 2"
              class="w-full px-3 py-2 text-sm bg-wfrp-gold/20 text-wfrp-gold rounded border border-wfrp-gold/30 hover:bg-wfrp-gold/30 disabled:opacity-50 transition-colors"
            >
              <UsersIcon class="w-4 h-4 mr-2 inline" />
              {{ t('tavern.chat.startGroup') }}
            </button>
            
            <button
              @click="clearConversation"
              :disabled="conversationMessages.length === 0"
              class="w-full px-3 py-2 text-sm bg-red-500/20 text-red-400 rounded border border-red-500/30 hover:bg-red-500/30 disabled:opacity-50 transition-colors"
            >
              <TrashIcon class="w-4 h-4 mr-2 inline" />
              {{ t('tavern.chat.clear') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Main Chat Area -->
      <div class="lg:col-span-3 flex flex-col h-full">
        <TavernChat
          :npcs="allNPCs"
          :initial-active-npcs="conversationNPCs"
          :tavern-context="tavernContext"
          @npc-mood-change="handleNPCMoodChange"
          @conversation-event="handleConversationEvent"
          @npc-relationship-change="handleNPCRelationshipChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useWarhammerAGI } from '@/composables/useWarhammerAGI'
import TavernChat from './TavernChat.vue'
import {
  XMarkIcon,
  SparklesIcon,
  UsersIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC } from '@/types/tavern'

// Props
interface Props {
  npcs: TavernNPC[]
  tavernContext?: any
}

const props = withDefaults(defineProps<Props>(), {
  npcs: () => [],
  tavernContext: () => ({})
})

// Emits
interface Emits {
  (e: 'npc-added-to-conversation', npc: TavernNPC): void
  (e: 'npc-removed-from-conversation', npcId: string): void
  (e: 'conversation-event', event: any): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()
const { processUserInput } = useWarhammerAGI()

// State
const conversationNPCs = ref<TavernNPC[]>([])
const conversationMessages = ref<any[]>([])
const isGenerating = ref(false)

// Computed
const allNPCs = computed(() => props.npcs)

const availableNPCs = computed(() => 
  props.npcs.filter(npc => !conversationNPCs.value.some(cNpc => cNpc.id === npc.id))
)

// Methods
const addNPCToConversation = (npc: TavernNPC) => {
  if (!conversationNPCs.value.some(cNpc => cNpc.id === npc.id)) {
    conversationNPCs.value.push(npc)
    emit('npc-added-to-conversation', npc)
  }
}

const removeNPCFromConversation = (npcId: string) => {
  conversationNPCs.value = conversationNPCs.value.filter(npc => npc.id !== npcId)
  emit('npc-removed-from-conversation', npcId)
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

const triggerRandomEvent = async () => {
  if (isGenerating.value || conversationNPCs.value.length === 0) return
  
  isGenerating.value = true
  
  try {
    const events = [
      'brawl', 'celebration', 'rumor', 'merchant_arrival', 
      'weather_change', 'mysterious_stranger'
    ]
    
    const randomEvent = events[Math.floor(Math.random() * events.length)]
    
    const response = await processUserInput(
      `Wygeneruj krótki opis wydarzenia w karczmie: ${randomEvent}. Uwzględnij obecnych NPC: ${conversationNPCs.value.map(npc => npc.name).join(', ')}.`
    )
    
    if (response?.content) {
      emit('conversation-event', {
        type: randomEvent,
        description: response.content,
        affectedNPCs: conversationNPCs.value.map(npc => npc.id)
      })
    }
  } catch (error) {
    console.error('Error triggering random event:', error)
  } finally {
    isGenerating.value = false
  }
}

const startGroupConversation = async () => {
  if (isGenerating.value || conversationNPCs.value.length < 2) return
  
  isGenerating.value = true
  
  try {
    const response = await processUserInput(
      `Rozpocznij grupową konwersację między NPC w karczmie: ${conversationNPCs.value.map(npc => `${npc.name} (${npc.profession})`).join(', ')}. Stwórz naturalny temat rozmowy.`
    )
    
    if (response?.content) {
      emit('conversation-event', {
        type: 'group-conversation-start',
        description: response.content,
        participants: conversationNPCs.value.map(npc => npc.id)
      })
    }
  } catch (error) {
    console.error('Error starting group conversation:', error)
  } finally {
    isGenerating.value = false
  }
}

const clearConversation = () => {
  conversationMessages.value = []
  // Emit event to clear conversation in TavernChat component
  emit('conversation-event', {
    type: 'conversation-cleared',
    description: 'Konwersacja została wyczyszczona'
  })
}

const handleNPCMoodChange = (npcId: string, newMood: string) => {
  const npc = conversationNPCs.value.find(n => n.id === npcId)
  if (npc) {
    npc.current_mood = newMood
  }
}

const handleConversationEvent = (event: any) => {
  emit('conversation-event', event)
}

const handleNPCRelationshipChange = (npc1Id: string, npc2Id: string, change: number) => {
  // Handle relationship changes between NPCs
  console.log('NPC relationship change:', npc1Id, npc2Id, change)
}

// Lifecycle
onMounted(() => {
  // Auto-add first 2 NPCs to conversation if available
  if (props.npcs.length >= 2) {
    addNPCToConversation(props.npcs[0])
    addNPCToConversation(props.npcs[1])
  }
})
</script>

<style scoped>
.tavern-chat-system {
  min-height: 600px;
}

/* Custom scrollbar for NPC lists */
.space-y-2::-webkit-scrollbar {
  width: 4px;
}

.space-y-2::-webkit-scrollbar-track {
  @apply bg-wfrp-gray/30;
}

.space-y-2::-webkit-scrollbar-thumb {
  @apply bg-wfrp-gray-light rounded-full;
}

.space-y-2::-webkit-scrollbar-thumb:hover {
  @apply bg-wfrp-gold/50;
}
</style>
