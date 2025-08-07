<template>
  <div class="tavern-chat-optimized h-full flex flex-col bg-wfrp-dark/95">
    <!-- Enhanced Header with Context -->
    <div class="bg-wfrp-gray/80 backdrop-blur-sm border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <ChatBubbleLeftRightIcon class="w-6 h-6 text-wfrp-gold" />
          <div>
            <h2 class="text-lg font-medieval font-semibold text-wfrp-gold">
              {{ t('tavern.chat.title') }}
            </h2>
            <p class="text-sm text-gray-400">
              {{ activeNPCs.length }} {{ t('tavern.chat.npcsActive') }} • 
              {{ conversationMessages.length }} {{ t('tavern.chat.messages') }}
            </p>
          </div>
        </div>
        
        <!-- Quick Actions -->
        <div class="flex items-center gap-2">
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="clearConversation"
            :disabled="conversationMessages.length === 0"
            title="Wyczyść rozmowę"
          >
            <TrashIcon class="w-4 h-4" />
          </WfrpButton>
          
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="exportConversation"
            :disabled="conversationMessages.length === 0"
            title="Eksportuj rozmowę"
          >
            <DocumentArrowDownIcon class="w-4 h-4" />
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Main Chat Area -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Left: NPC Management Panel -->
      <div class="w-80 border-r border-wfrp-gray-light bg-wfrp-gray/30 overflow-y-auto">
        <div class="p-4 space-y-4">
          <!-- Available NPCs -->
          <div class="bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-3">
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
                class="npc-card flex items-center justify-between p-2 bg-wfrp-gray/30 rounded border border-wfrp-gray-light hover:bg-wfrp-gray/50 transition-all duration-200 cursor-pointer"
                @click="addNPCToConversation(npc)"
              >
                <div class="flex items-center space-x-2">
                  <NPCAvatar :npc="npc" size="sm" />
                  <div class="min-w-0 flex-1">
                    <div class="text-sm text-gray-200 truncate">{{ npc.name }}</div>
                    <div class="text-xs text-gray-400">{{ npc.profession }}</div>
                  </div>
                </div>
                <NPCMoodIndicator :mood="npc.current_mood" />
              </div>
            </div>
          </div>

          <!-- Active Conversation NPCs -->
          <div class="bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-3">
            <div class="flex items-center justify-between mb-3">
              <h4 class="text-sm font-medium text-wfrp-gold">
                {{ t('tavern.chat.inConversation') }}
              </h4>
              <span class="text-xs text-gray-400">{{ activeNPCs.length }}</span>
            </div>
            
            <div class="space-y-2">
              <div
                v-for="npc in activeNPCs"
                :key="npc.id"
                class="flex items-center justify-between p-2 bg-wfrp-gold/10 rounded border border-wfrp-gold/30"
              >
                <div class="flex items-center space-x-2">
                  <NPCAvatar :npc="npc" size="sm" />
                  <div class="min-w-0 flex-1">
                    <div class="text-sm text-gray-200 truncate">{{ npc.name }}</div>
                    <div class="text-xs text-gray-400">{{ npc.profession }}</div>
                  </div>
                </div>
                <button
                  @click="removeNPCFromConversation(npc.id)"
                  class="text-gray-400 hover:text-red-400 transition-colors"
                  title="Usuń z rozmowy"
                >
                  <XMarkIcon class="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <!-- Conversation Context -->
          <div class="bg-wfrp-dark/50 rounded-lg border border-wfrp-gray-light p-3">
            <h4 class="text-sm font-medium text-wfrp-gold mb-3">
              {{ t('tavern.chat.context') }}
            </h4>
            
            <div class="space-y-2 text-xs text-gray-400">
              <div class="flex justify-between">
                <span>{{ t('tavern.atmosphere') }}:</span>
                <span class="text-wfrp-gold capitalize">{{ conversationContext.sessionMood }}</span>
              </div>
              <div class="flex justify-between">
                <span>{{ t('tavern.timeOfDay') }}:</span>
                <span class="text-gray-300">{{ conversationContext.timeOfDay }}</span>
              </div>
              <div class="flex justify-between">
                <span>{{ t('tavern.weather') }}:</span>
                <span class="text-gray-300">{{ conversationContext.weather }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Center: Conversation Display -->
      <div class="flex-1 flex flex-col">
        <!-- Messages Area -->
        <div 
          ref="messagesContainer"
          class="flex-1 overflow-y-auto p-4 space-y-4"
          @scroll="handleScroll"
        >
          <!-- Welcome Message -->
          <div v-if="conversationMessages.length === 0" class="text-center py-8">
            <ChatBubbleLeftRightIcon class="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-300 mb-2">
              {{ t('tavern.chat.welcomeTitle') }}
            </h3>
            <p class="text-gray-500 mb-4">
              {{ t('tavern.chat.welcomeDescription') }}
            </p>
            <WfrpButton
              v-if="activeNPCs.length > 0"
              variant="outline"
              @click="startConversation"
            >
              {{ t('tavern.chat.startConversation') }}
            </WfrpButton>
          </div>

          <!-- Conversation Messages -->
          <div
            v-for="message in conversationMessages"
            :key="message.id"
            class="message-bubble"
            :class="getMessageClasses(message)"
          >
            <ConversationMessage
              :message="message"
              :npc="getNPCById(message.sender?.id)"
              @action="handleMessageAction"
            />
          </div>

          <!-- Typing Indicators -->
          <div v-if="typingNPCs.length > 0" class="flex items-center space-x-2 text-gray-400">
            <div class="flex space-x-1">
              <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce"></div>
              <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
              <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            </div>
            <span class="text-sm">
              {{ typingNPCs.map(npc => npc.name).join(', ') }} {{ t('tavern.chat.typing') }}...
            </span>
          </div>
        </div>

        <!-- Input Area -->
        <div class="border-t border-wfrp-gray-light bg-wfrp-gray/50 p-4">
          <div class="flex items-end space-x-3">
            <div class="flex-1">
              <textarea
                v-model="currentMessage"
                ref="messageInput"
                :placeholder="t('tavern.chat.placeholder')"
                class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-gray-200 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-wfrp-gold/50 focus:border-wfrp-gold/50"
                rows="2"
                :disabled="isGeneratingResponse || activeNPCs.length === 0"
                @keydown="handleKeyDown"
              ></textarea>
            </div>
            
            <WfrpButton
              variant="primary"
              @click="sendMessage"
              :disabled="!canSendMessage || isGeneratingResponse"
              class="flex-shrink-0"
            >
              <PaperAirplaneIcon class="w-4 h-4" />
            </WfrpButton>
          </div>
          
          <!-- Quick Actions -->
          <div class="flex items-center justify-between mt-3">
            <div class="flex items-center space-x-2">
              <WfrpButton
                variant="ghost"
                size="sm"
                @click="triggerRandomEvent"
                :disabled="isGeneratingResponse || activeNPCs.length === 0"
              >
                <SparklesIcon class="w-4 h-4 mr-1" />
                {{ t('tavern.chat.randomEvent') }}
              </WfrpButton>
              
              <WfrpButton
                variant="ghost"
                size="sm"
                @click="startGroupConversation"
                :disabled="isGeneratingResponse || activeNPCs.length < 2"
              >
                <UsersIcon class="w-4 h-4 mr-1" />
                {{ t('tavern.chat.groupTalk') }}
              </WfrpButton>
            </div>
            
            <div class="text-xs text-gray-500">
              {{ t('tavern.chat.enterToSend') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useOptimizedWarhammerAGI } from '@/composables/useOptimizedWarhammerAGI'
import { useAuth } from '@/composables/useSupabase'
import { useTavernCache } from '@/composables/useTavernCache'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import ConversationMessage from './ConversationMessage.vue'
import NPCAvatar from './NPCAvatar.vue'
import NPCMoodIndicator from './NPCMoodIndicator.vue'
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  XMarkIcon,
  TrashIcon,
  DocumentArrowDownIcon,
  UsersIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC, ConversationMessage as ConversationMessageType, ConversationContext } from '@/types/tavern'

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
  generateNPCResponse: generateOptimizedNPCResponse,
  currentContext,
  updateContext
} = useOptimizedWarhammerAGI()
const { getCachedResponse, setCachedResponse, clearCache } = useTavernCache()

// Reactive state
const messagesContainer = ref<HTMLElement>()
const messageInput = ref<HTMLTextAreaElement>()
const currentMessage = ref('')
const conversationMessages = ref<ConversationMessageType[]>([])
const activeNPCs = ref<TavernNPC[]>([...props.initialActiveNPCs])
const typingNPCs = ref<TavernNPC[]>([])
const isGeneratingResponse = ref(false)
const conversationContext = ref<ConversationContext>({
  sessionId: `session-${Date.now()}`,
  currentLocation: null,
  activeNPCs: [],
  sessionMood: 'neutral',
  timeOfDay: 'evening',
  weather: 'clear',
  ongoingEvents: [],
  recentPlayerActions: []
})

// Computed
const availableNPCs = computed(() =>
  props.npcs.filter(npc => !activeNPCs.value.some(active => active.id === npc.id))
)

const canSendMessage = computed(() =>
  currentMessage.value.trim().length > 0 &&
  activeNPCs.value.length > 0 &&
  !isGeneratingResponse.value
)

// Methods
const addNPCToConversation = (npc: TavernNPC) => {
  if (!activeNPCs.value.some(active => active.id === npc.id)) {
    activeNPCs.value.push(npc)

    // Add join message
    const joinMessage: ConversationMessageType = {
      id: `join-${Date.now()}`,
      type: 'system',
      content: `${npc.name} dołącza do rozmowy`,
      timestamp: Date.now(),
      sender: {
        id: 'system',
        name: 'System',
        type: 'system'
      }
    }

    conversationMessages.value.push(joinMessage)
    emit('conversation-event', {
      type: 'npc-join',
      npcId: npc.id,
      npcName: npc.name,
      timestamp: Date.now()
    })

    scrollToBottom()
  }
}

const removeNPCFromConversation = (npcId: string) => {
  const npcIndex = activeNPCs.value.findIndex(npc => npc.id === npcId)
  if (npcIndex !== -1) {
    const npc = activeNPCs.value[npcIndex]
    activeNPCs.value.splice(npcIndex, 1)

    // Add leave message
    const leaveMessage: ConversationMessageType = {
      id: `leave-${Date.now()}`,
      type: 'system',
      content: `${npc.name} opuszcza rozmowę`,
      timestamp: Date.now(),
      sender: {
        id: 'system',
        name: 'System',
        type: 'system'
      }
    }

    conversationMessages.value.push(leaveMessage)
    emit('conversation-event', {
      type: 'npc-leave',
      npcId: npc.id,
      npcName: npc.name,
      timestamp: Date.now()
    })

    scrollToBottom()
  }
}

const sendMessage = async () => {
  if (!canSendMessage.value) return

  const message: ConversationMessageType = {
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
  scrollToBottom()
}

const generateNPCResponses = async (userInput: string) => {
  isGeneratingResponse.value = true

  try {
    // Determine which NPCs should respond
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
  // Check cache first
  const cacheKey = `${npc.id}-${userInput.substring(0, 50)}`
  const cachedResponse = getCachedResponse(cacheKey)

  if (cachedResponse) {
    addNPCMessage(npc, cachedResponse)
    return
  }

  // Build context for this specific NPC
  const npcContext = buildNPCContext(npc, userInput)

  // Generate response using optimized AGI system
  const response = await generateOptimizedNPCResponse(
    npc,
    userInput,
    conversationMessages.value.slice(-5) // Last 5 messages for context
  )

  if (response) {
    // Cache the response
    setCachedResponse(cacheKey, response)
    addNPCMessage(npc, response)
  }
}

const addNPCMessage = (npc: TavernNPC, content: string, metadata?: any) => {
  const npcMessage: ConversationMessageType = {
    id: `msg-${Date.now()}-${npc.id}`,
    type: 'npc',
    content,
    timestamp: Date.now(),
    sender: {
      id: npc.id,
      name: npc.name,
      type: 'npc',
      mood: npc.current_mood,
      profession: npc.profession
    },
    metadata: metadata ? {
      agentId: metadata.agentId,
      confidence: metadata.confidence
    } : undefined
  }

  conversationMessages.value.push(npcMessage)

  // Update NPC mood based on conversation
  updateNPCMood(npc, content)
  scrollToBottom()
}

const selectRespondingNPCs = (userInput: string): TavernNPC[] => {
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
      personality: npc.personality,
      backstory: npc.backstory
    },
    conversation: {
      recentMessages: conversationMessages.value.slice(-5),
      participants: activeNPCs.value.map(n => n.name),
      context: conversationContext.value
    },
    userInput,
    timestamp: Date.now()
  }
}

const updateNPCMood = (npc: TavernNPC, response: string) => {
  // Simple mood update logic - can be enhanced
  const positiveWords = ['dziękuję', 'świetnie', 'dobrze', 'miło', 'wspaniale']
  const negativeWords = ['nie', 'źle', 'okropnie', 'nienawidzę', 'problem']

  const hasPositive = positiveWords.some(word => response.toLowerCase().includes(word))
  const hasNegative = negativeWords.some(word => response.toLowerCase().includes(word))

  let newMood = npc.current_mood

  if (hasPositive && !hasNegative) {
    if (npc.current_mood === 'neutral') newMood = 'friendly'
    else if (npc.current_mood === 'suspicious') newMood = 'neutral'
  } else if (hasNegative && !hasPositive) {
    if (npc.current_mood === 'friendly') newMood = 'neutral'
    else if (npc.current_mood === 'neutral') newMood = 'suspicious'
  }

  if (newMood !== npc.current_mood) {
    npc.current_mood = newMood
    emit('npc-mood-change', npc.id, newMood)
  }
}

// Utility methods
const getNPCById = (id?: string) => {
  if (!id) return null
  return activeNPCs.value.find(npc => npc.id === id) || null
}

const getMessageClasses = (message: ConversationMessageType) => {
  return {
    'player-message': message.type === 'player',
    'npc-message': message.type === 'npc',
    'system-message': message.type === 'system'
  }
}

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
}

const handleScroll = () => {
  // Handle scroll events if needed
}

const handleMessageAction = (action: string, messageId: string) => {
  console.log('Message action:', action, messageId)
  // Handle message actions like reactions, replies, etc.
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const clearConversation = () => {
  if (confirm('Czy na pewno chcesz wyczyścić rozmowę?')) {
    conversationMessages.value = []
    clearCache()
  }
}

const exportConversation = () => {
  const conversation = {
    timestamp: Date.now(),
    participants: activeNPCs.value.map(npc => npc.name),
    messages: conversationMessages.value
  }

  const blob = new Blob([JSON.stringify(conversation, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tavern-conversation-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const startConversation = () => {
  if (activeNPCs.value.length > 0) {
    const welcomeMessage: ConversationMessageType = {
      id: `welcome-${Date.now()}`,
      type: 'system',
      content: 'Rozmowa rozpoczęta. Możesz teraz rozmawiać z NPC w karczmie.',
      timestamp: Date.now(),
      sender: {
        id: 'system',
        name: 'System',
        type: 'system'
      }
    }

    conversationMessages.value.push(welcomeMessage)
    scrollToBottom()
  }
}

const triggerRandomEvent = async () => {
  // Implementation for random events
  console.log('Triggering random event...')
}

const startGroupConversation = async () => {
  // Implementation for group conversation
  console.log('Starting group conversation...')
}

// Lifecycle
onMounted(() => {
  // Focus message input
  nextTick(() => {
    messageInput.value?.focus()
  })
})

// Watch for prop changes
watch(() => props.npcs, (newNPCs) => {
  // Update available NPCs when props change
}, { deep: true })

watch(() => props.tavernContext, (newContext) => {
  // Update conversation context when tavern context changes
  Object.assign(conversationContext.value, newContext)
}, { deep: true })
</script>
