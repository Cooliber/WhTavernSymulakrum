<template>
  <div class="tavern-chat h-full flex flex-col bg-wfrp-dark/90 backdrop-blur-sm rounded-lg border border-wfrp-gray-light">
    <!-- Chat Header -->
    <div class="flex-shrink-0 p-4 border-b border-wfrp-gray-light bg-wfrp-gray/30">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <ChatBubbleLeftRightIcon class="w-6 h-6 text-wfrp-gold" />
          <div>
            <h3 class="text-lg font-medieval font-semibold text-wfrp-gold">
              {{ t('tavern.chat.title') }}
            </h3>
            <p class="text-sm text-gray-400">
              {{ activeNPCs.length }} {{ t('tavern.chat.activeNPCs') }}
            </p>
          </div>
        </div>
        
        <!-- Chat Controls -->
        <ConversationControls
          :is-recording="isRecording"
          :can-send="canSendMessage"
          :conversation-mode="conversationMode"
          @toggle-recording="toggleRecording"
          @clear-conversation="clearConversation"
          @change-mode="setConversationMode"
        />
      </div>
      
      <!-- Active NPCs Bar -->
      <div v-if="activeNPCs.length > 0" class="mt-3 flex flex-wrap gap-2">
        <div
          v-for="npc in activeNPCs"
          :key="npc.id"
          class="flex items-center space-x-2 px-3 py-1 bg-wfrp-dark/50 rounded-full border border-wfrp-gray-light"
        >
          <div 
            class="w-2 h-2 rounded-full"
            :class="getNPCMoodColor(npc.current_mood)"
          ></div>
          <span class="text-sm text-gray-300">{{ npc.name }}</span>
          <button
            @click="removeNPCFromConversation(npc.id)"
            class="text-gray-400 hover:text-red-400 transition-colors"
          >
            <XMarkIcon class="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>

    <!-- Conversation History -->
    <div class="flex-1 overflow-hidden">
      <ConversationHistory
        :messages="conversationMessages"
        :npcs="activeNPCs"
        :is-loading="isGeneratingResponse"
        @message-action="handleMessageAction"
        @scroll-to-bottom="scrollToBottom"
      />
    </div>

    <!-- Multi-NPC Conversation Panel -->
    <div v-if="conversationMode === 'multi-npc'" class="flex-shrink-0">
      <NPCConversationPanel
        :active-npcs="activeNPCs"
        :conversation-context="conversationContext"
        :is-generating="isGeneratingResponse"
        @npc-response="handleNPCResponse"
        @context-update="updateConversationContext"
      />
    </div>

    <!-- Message Input -->
    <div class="flex-shrink-0 p-4 border-t border-wfrp-gray-light bg-wfrp-gray/20">
      <div class="flex space-x-3">
        <div class="flex-1">
          <textarea
            v-model="currentMessage"
            :placeholder="getMessagePlaceholder()"
            :disabled="isGeneratingResponse"
            class="w-full px-4 py-3 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-gray-100 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            rows="2"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.enter.shift.exact="addNewLine"
          />
        </div>
        <div class="flex flex-col space-y-2">
          <button
            @click="sendMessage"
            :disabled="!canSendMessage || isGeneratingResponse"
            class="px-4 py-2 bg-wfrp-gold text-wfrp-dark font-medium rounded-lg hover:bg-wfrp-gold/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <PaperAirplaneIcon class="w-5 h-5" />
          </button>
          <button
            @click="triggerRandomEvent"
            :disabled="isGeneratingResponse"
            class="px-4 py-2 bg-wfrp-gray border border-wfrp-gray-light text-gray-300 rounded-lg hover:bg-wfrp-gray/80 disabled:opacity-50 transition-colors"
            :title="t('tavern.chat.randomEvent')"
          >
            <SparklesIcon class="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <!-- Typing Indicators -->
      <div v-if="typingNPCs.length > 0" class="mt-2 flex items-center space-x-2 text-sm text-gray-400">
        <div class="flex space-x-1">
          <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce"></div>
          <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
          <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
        </div>
        <span>
          {{ typingNPCs.map(npc => npc.name).join(', ') }} {{ t('tavern.chat.typing') }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useWarhammerAGI } from '@/composables/useWarhammerAGI'
import { useAuth } from '@/composables/useSupabase'
import ConversationHistory from './ConversationHistory.vue'
import NPCConversationPanel from './NPCConversationPanel.vue'
import ConversationControls from './ConversationControls.vue'
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC, ConversationMessage, ConversationContext } from '@/types/tavern'

// Props
interface Props {
  npcs: TavernNPC[]
  initialActiveNPCs?: TavernNPC[]
  tavernContext?: any
}

const props = withDefaults(defineProps<Props>(), {
  initialActiveNPCs: () => [],
  tavernContext: () => ({})
})

// Emits
interface Emits {
  (e: 'npc-mood-change', npcId: string, newMood: string): void
  (e: 'conversation-event', event: any): void
  (e: 'npc-relationship-change', npcId: string, targetId: string, change: number): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()
const { user } = useAuth()
const { 
  processUserInput, 
  generateContextualNPC, 
  currentContext, 
  updateContext 
} = useWarhammerAGI()

// State
const activeNPCs = ref<TavernNPC[]>([...props.initialActiveNPCs])
const conversationMessages = ref<ConversationMessage[]>([])
const currentMessage = ref('')
const isGeneratingResponse = ref(false)
const isRecording = ref(false)
const conversationMode = ref<'single' | 'multi-npc' | 'group'>('multi-npc')
const typingNPCs = ref<TavernNPC[]>([])

// Conversation Context
const conversationContext = ref<ConversationContext>({
  sessionId: `tavern-${Date.now()}`,
  currentLocation: {
    name: 'Karczma "Pod Złamanym Mieczem"',
    type: 'tavern'
  },
  activeNPCs: activeNPCs.value,
  sessionMood: 'neutral',
  timeOfDay: 'evening',
  weather: 'clear',
  ongoingEvents: [],
  recentPlayerActions: []
})

// Computed
const canSendMessage = computed(() => 
  currentMessage.value.trim().length > 0 && activeNPCs.value.length > 0
)

// Methods
const sendMessage = async () => {
  if (!canSendMessage.value || isGeneratingResponse.value) return

  const message: ConversationMessage = {
    id: `msg-${Date.now()}`,
    type: 'player',
    content: currentMessage.value.trim(),
    timestamp: Date.now(),
    sender: {
      id: user.value?.id || 'player',
      name: 'Gracz',
      type: 'player'
    }
  }

  conversationMessages.value.push(message)
  const userInput = currentMessage.value.trim()
  currentMessage.value = ''

  // Update context with player action
  conversationContext.value.recentPlayerActions.push({
    action: userInput,
    timestamp: Date.now()
  })

  await generateNPCResponses(userInput)
}

const generateNPCResponses = async (userInput: string) => {
  isGeneratingResponse.value = true
  
  try {
    // Determine which NPCs should respond based on context and relationships
    const respondingNPCs = selectRespondingNPCs(userInput)
    
    // Show typing indicators
    typingNPCs.value = respondingNPCs
    
    // Generate responses for each NPC
    for (const npc of respondingNPCs) {
      await generateNPCResponse(npc, userInput)
      
      // Remove from typing indicators
      typingNPCs.value = typingNPCs.value.filter(n => n.id !== npc.id)
      
      // Small delay between responses for natural flow
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
    
  } catch (error) {
    console.error('Error generating NPC responses:', error)
  } finally {
    isGeneratingResponse.value = false
    typingNPCs.value = []
  }
}

const generateNPCResponse = async (npc: TavernNPC, userInput: string) => {
  // Build context for this specific NPC
  const npcContext = buildNPCContext(npc, userInput)
  
  // Generate response using AGI system
  const response = await processUserInput(
    `${npc.name} odpowiada na: "${userInput}". Kontekst: ${JSON.stringify(npcContext)}`
  )

  if (response?.content) {
    const npcMessage: ConversationMessage = {
      id: `msg-${Date.now()}-${npc.id}`,
      type: 'npc',
      content: response.content,
      timestamp: Date.now(),
      sender: {
        id: npc.id,
        name: npc.name,
        type: 'npc',
        mood: npc.current_mood,
        profession: npc.profession
      },
      metadata: {
        agentId: response.agentId,
        confidence: response.confidence
      }
    }

    conversationMessages.value.push(npcMessage)
    
    // Update NPC mood based on conversation
    updateNPCMood(npc, userInput, response.content)
  }
}

const selectRespondingNPCs = (userInput: string): TavernNPC[] => {
  // Logic to determine which NPCs should respond
  // Based on: direct address, mood, relationships, conversation context
  
  const responding: TavernNPC[] = []
  
  // Check if player directly addressed any NPC
  const directlyAddressed = activeNPCs.value.filter(npc => 
    userInput.toLowerCase().includes(npc.name.toLowerCase())
  )
  
  if (directlyAddressed.length > 0) {
    responding.push(...directlyAddressed)
  } else {
    // Select NPCs based on mood and context
    const interestedNPCs = activeNPCs.value.filter(npc => {
      // Friendly NPCs are more likely to respond
      if (npc.current_mood === 'friendly') return Math.random() > 0.3
      if (npc.current_mood === 'neutral') return Math.random() > 0.6
      if (npc.current_mood === 'suspicious') return Math.random() > 0.8
      return Math.random() > 0.9
    })
    
    // Limit to 2-3 NPCs to avoid chaos
    responding.push(...interestedNPCs.slice(0, Math.min(3, interestedNPCs.length)))
  }
  
  return responding.length > 0 ? responding : [activeNPCs.value[0]].filter(Boolean)
}

const buildNPCContext = (npc: TavernNPC, userInput: string) => {
  return {
    npc: {
      name: npc.name,
      profession: npc.profession,
      mood: npc.current_mood,
      background: npc.background_story,
      personality: npc.personality_traits
    },
    tavern: conversationContext.value.currentLocation,
    otherNPCs: activeNPCs.value.filter(n => n.id !== npc.id).map(n => ({
      name: n.name,
      profession: n.profession,
      mood: n.current_mood
    })),
    recentMessages: conversationMessages.value.slice(-5),
    userInput
  }
}

const updateNPCMood = (npc: TavernNPC, userInput: string, npcResponse: string) => {
  // Simple mood update logic - can be enhanced with AI analysis
  const positiveWords = ['dziękuję', 'świetnie', 'doskonale', 'podoba mi się']
  const negativeWords = ['nie', 'źle', 'okropne', 'nie podoba mi się']
  
  const isPositive = positiveWords.some(word => 
    userInput.toLowerCase().includes(word) || npcResponse.toLowerCase().includes(word)
  )
  const isNegative = negativeWords.some(word => 
    userInput.toLowerCase().includes(word) || npcResponse.toLowerCase().includes(word)
  )
  
  let newMood = npc.current_mood
  
  if (isPositive && npc.current_mood !== 'friendly') {
    newMood = 'friendly'
  } else if (isNegative && npc.current_mood !== 'hostile') {
    newMood = 'suspicious'
  }
  
  if (newMood !== npc.current_mood) {
    npc.current_mood = newMood
    emit('npc-mood-change', npc.id, newMood)
  }
}

const removeNPCFromConversation = (npcId: string) => {
  activeNPCs.value = activeNPCs.value.filter(npc => npc.id !== npcId)
  conversationContext.value.activeNPCs = activeNPCs.value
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
  return moodColors[mood] || 'bg-gray-400'
}

const getMessagePlaceholder = (): string => {
  if (activeNPCs.value.length === 0) {
    return t('tavern.chat.placeholder.noNPCs')
  } else if (activeNPCs.value.length === 1) {
    return t('tavern.chat.placeholder.single', { name: activeNPCs.value[0].name })
  } else {
    return t('tavern.chat.placeholder.multiple')
  }
}

const toggleRecording = () => {
  isRecording.value = !isRecording.value
  // TODO: Implement voice recording functionality
}

const clearConversation = () => {
  conversationMessages.value = []
  conversationContext.value.recentPlayerActions = []
}

const setConversationMode = (mode: 'single' | 'multi-npc' | 'group') => {
  conversationMode.value = mode
}

const triggerRandomEvent = async () => {
  // Generate random tavern event
  const events = [
    'brawl', 'celebration', 'rumor', 'merchant_arrival', 
    'weather_change', 'mysterious_stranger'
  ]
  
  const randomEvent = events[Math.floor(Math.random() * events.length)]
  
  // Generate event description using AGI
  const eventResponse = await processUserInput(
    `Wygeneruj krótki opis wydarzenia w karczmie: ${randomEvent}. Uwzględnij obecnych NPC.`
  )
  
  if (eventResponse?.content) {
    const eventMessage: ConversationMessage = {
      id: `event-${Date.now()}`,
      type: 'event',
      content: eventResponse.content,
      timestamp: Date.now(),
      sender: {
        id: 'tavern',
        name: 'Karczma',
        type: 'system'
      }
    }
    
    conversationMessages.value.push(eventMessage)
    emit('conversation-event', { type: randomEvent, description: eventResponse.content })
  }
}

const handleMessageAction = (action: string, messageId: string) => {
  // Handle message actions like reply, react, etc.
  console.log('Message action:', action, messageId)
}

const handleNPCResponse = (npcId: string, response: string) => {
  // Handle direct NPC responses from the conversation panel
  const npc = activeNPCs.value.find(n => n.id === npcId)
  if (npc) {
    const npcMessage: ConversationMessage = {
      id: `msg-${Date.now()}-${npcId}`,
      type: 'npc',
      content: response,
      timestamp: Date.now(),
      sender: {
        id: npc.id,
        name: npc.name,
        type: 'npc',
        mood: npc.current_mood,
        profession: npc.profession
      }
    }
    
    conversationMessages.value.push(npcMessage)
  }
}

const updateConversationContext = (updates: Partial<ConversationContext>) => {
  Object.assign(conversationContext.value, updates)
  updateContext(updates)
}

const scrollToBottom = () => {
  nextTick(() => {
    // Scroll to bottom logic will be handled by ConversationHistory component
  })
}

const addNewLine = () => {
  currentMessage.value += '\n'
}

// Lifecycle
onMounted(() => {
  // Initialize conversation context
  updateContext(conversationContext.value)
  
  // Add welcome message if no messages
  if (conversationMessages.value.length === 0 && activeNPCs.value.length > 0) {
    const welcomeMessage: ConversationMessage = {
      id: 'welcome',
      type: 'system',
      content: t('tavern.chat.welcome'),
      timestamp: Date.now(),
      sender: {
        id: 'system',
        name: 'System',
        type: 'system'
      }
    }
    conversationMessages.value.push(welcomeMessage)
  }
})

onUnmounted(() => {
  // Cleanup
  typingNPCs.value = []
  isGeneratingResponse.value = false
})
</script>

<style scoped>
.tavern-chat {
  min-height: 600px;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}
</style>
