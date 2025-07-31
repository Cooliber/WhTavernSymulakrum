<template>
  <div class="h-full flex flex-col">
    <!-- Header -->
    <div class="bg-wfrp-gray border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <h1 class="text-xl font-medieval font-semibold text-wfrp-gold">
            {{ t('chat.title') }}
          </h1>
          <div v-if="activeNPC" class="flex items-center space-x-2">
            <div class="w-8 h-8 bg-wfrp-gold rounded-full flex items-center justify-center">
              <span class="text-wfrp-dark text-sm font-semibold">
                {{ activeNPC.name.charAt(0) }}
              </span>
            </div>
            <span class="text-white">{{ activeNPC.name }}</span>
          </div>
        </div>

        <div class="flex items-center space-x-2">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="showNPCSelector = true"
          >
            {{ t('chat.selectNPC') }}
          </WfrpButton>
          <WfrpButton
            v-if="activeConversation"
            variant="ghost"
            size="sm"
            @click="exportConversation"
          >
            {{ t('chat.export') }}
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Main content -->
    <div class="flex-1 flex overflow-hidden">
      <!-- Chat area -->
      <div class="flex-1 flex flex-col">
        <!-- Messages -->
        <div
          ref="messagesContainer"
          class="flex-1 overflow-y-auto p-4 space-y-4"
        >
          <div v-if="!activeConversation" class="text-center py-12">
            <ChatBubbleLeftRightIcon class="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 class="text-lg font-medium text-gray-400 mb-2">{{ t('chat.noConversationActive') }}</h3>
            <p class="text-gray-500 mb-4">{{ t('chat.selectNPCToStart') }}</p>
            <WfrpButton variant="primary" @click="showNPCSelector = true">
              {{ t('chat.selectNPC') }}
            </WfrpButton>
          </div>

          <div
            v-for="message in messages"
            :key="message.id"
            :class="[
              'flex',
              message.role === 'user' ? 'justify-end' : 'justify-start'
            ]"
          >
            <div
              :class="[
                'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
                message.role === 'user'
                  ? 'bg-wfrp-red text-white'
                  : 'bg-wfrp-gray border border-wfrp-gray-light text-white'
              ]"
            >
              <p class="text-sm">{{ message.content }}</p>
              <p class="text-xs opacity-70 mt-1">
                {{ formatTime(message.timestamp) }}
              </p>
            </div>
          </div>

          <div v-if="isTyping" class="flex justify-start">
            <div class="bg-wfrp-gray border border-wfrp-gray-light px-4 py-2 rounded-lg">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Message input -->
        <div v-if="activeConversation" class="border-t border-wfrp-gray-light p-4">
          <form @submit.prevent="sendMessage" class="flex space-x-2">
            <input
              v-model="newMessage"
              type="text"
              :placeholder="t('chat.typeMessage')"
              class="flex-1 px-4 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              :disabled="isTyping"
            />
            <WfrpButton
              type="submit"
              variant="primary"
              :disabled="!newMessage.trim() || isTyping"
            >
              <PaperAirplaneIcon class="w-4 h-4" />
            </WfrpButton>
          </form>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="w-80 border-l border-wfrp-gray-light bg-wfrp-gray bg-opacity-50">
        <div class="p-4 space-y-4">
          <!-- NPC Info -->
          <WfrpCard v-if="activeNPC" :title="t('chat.currentNPC')" padding="sm">
            <div class="space-y-2">
              <div class="flex items-center space-x-2">
                <div class="w-10 h-10 bg-wfrp-gold rounded-full flex items-center justify-center">
                  <span class="text-wfrp-dark font-semibold">
                    {{ activeNPC.name.charAt(0) }}
                  </span>
                </div>
                <div>
                  <p class="font-medium text-white">{{ activeNPC.name }}</p>
                  <p class="text-xs text-gray-400">{{ activeNPC.race }} {{ activeNPC.career }}</p>
                </div>
              </div>
              <p class="text-sm text-gray-300">{{ activeNPC.description }}</p>
            </div>
          </WfrpCard>

          <!-- Conversation History -->
          <WfrpCard :title="t('chat.recentConversations')" padding="sm">
            <div v-if="conversationHistory.length === 0" class="text-center py-4">
              <p class="text-gray-400 text-sm">{{ t('chat.noConversationsYet') }}</p>
            </div>
            <div v-else class="space-y-2">
              <div
                v-for="conversation in conversationHistory"
                :key="conversation.id"
                class="p-2 rounded-lg bg-wfrp-dark bg-opacity-50 hover:bg-opacity-70 transition-colors cursor-pointer"
                @click="loadConversation(conversation.id)"
              >
                <p class="text-sm text-white truncate">{{ conversation.title }}</p>
                <p class="text-xs text-gray-400">{{ formatTime(conversation.updatedAt) }}</p>
              </div>
            </div>
          </WfrpCard>

          <!-- Context -->
          <WfrpCard v-if="activeConversation" :title="t('chat.context')" padding="sm">
            <div class="space-y-2 text-sm">
              <div v-if="activeConversation.context.location">
                <span class="text-gray-400">{{ t('common.location') }}:</span>
                <span class="text-white ml-1">{{ activeConversation.context.location }}</span>
              </div>
              <div v-if="activeConversation.context.situation">
                <span class="text-gray-400">{{ t('chat.situation') }}:</span>
                <span class="text-white ml-1">{{ activeConversation.context.situation }}</span>
              </div>
            </div>
          </WfrpCard>
        </div>
      </div>
    </div>

    <!-- NPC Selector Modal -->
    <WfrpModal
      v-model="showNPCSelector"
      :title="t('chat.selectNPC')"
      size="lg"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <WfrpCard
            v-for="npc in availableNPCs"
            :key="npc.id"
            hover
            clickable
            class="cursor-pointer"
            @click="selectNPC(npc)"
          >
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 bg-wfrp-gold rounded-full flex items-center justify-center">
                <span class="text-wfrp-dark font-semibold">
                  {{ npc.name.charAt(0) }}
                </span>
              </div>
              <div class="flex-1">
                <p class="font-medium text-white">{{ npc.name }}</p>
                <p class="text-sm text-gray-400">{{ npc.race }} {{ npc.career }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ npc.description }}</p>
              </div>
            </div>
          </WfrpCard>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end">
          <WfrpButton variant="ghost" @click="showNPCSelector = false">
            {{ t('common.cancel') }}
          </WfrpButton>
        </div>
      </template>
    </WfrpModal>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, computed } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { useI18n } from '@/composables/useI18n'
import { useAI } from '@/composables/useAI'
import { useSupabase } from '@/composables/useSupabase'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
} from '@heroicons/vue/24/outline'

// Composables
const { t } = useI18n()
const { generateConversationResponse, isGenerating } = useAI()
const { tables, user } = useSupabase()

// State
const activeNPC = ref<any>(null)
const activeConversation = ref<any>(null)
const messages = ref<any[]>([])
const newMessage = ref('')
const showNPCSelector = ref(false)
const messagesContainer = ref<HTMLElement>()
const availableNPCs = ref<any[]>([])
const conversationHistory = ref<any[]>([])
const loading = ref(false)

// Computed
const isTyping = computed(() => isGenerating.value)

// Methods
const selectNPC = async (npc: any) => {
  try {
    loading.value = true
    activeNPC.value = npc

    // Create new conversation in database
    const { data: conversation } = await tables.conversations().insert({
      npc_id: npc.id,
      npc_name: npc.name,
      title: `Rozmowa z ${npc.name}`,
      messages: [],
      context: {
        location: 'Karczma Czerwonego Księżyca',
        situation: 'Wieczorna rozmowa przy drinku',
        relationships: [],
        previousEvents: []
      },
      is_active: true,
      is_archived: false
    }).select().single()

    if (conversation) {
      activeConversation.value = conversation
      messages.value = conversation.messages || []
    }

    showNPCSelector.value = false
  } catch (error) {
    console.error('Failed to create conversation:', error)
    // TODO: Show error notification
  } finally {
    loading.value = false
  }
}

const sendMessage = async () => {
  if (!newMessage.value.trim() || !activeConversation.value || !activeNPC.value) return

  const userMessageContent = newMessage.value
  newMessage.value = ''

  // Add user message to local state immediately
  const userMessage = {
    id: Date.now().toString(),
    role: 'user' as const,
    content: userMessageContent,
    timestamp: Date.now(),
  }
  messages.value.push(userMessage)

  // Scroll to bottom
  await nextTick()
  scrollToBottom()

  try {
    // Generate AI response using the AI composable
    const npcResponse = await generateConversationResponse({
      conversationId: activeConversation.value.id,
      npcName: activeNPC.value.name,
      npcDescription: activeNPC.value.description,
      context: `Lokacja: ${activeConversation.value.context.location}. Sytuacja: ${activeConversation.value.context.situation}`,
      messageHistory: messages.value.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      userMessage: userMessageContent
    })

    // Add NPC response to local state
    const assistantMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant' as const,
      content: npcResponse,
      timestamp: Date.now(),
    }
    messages.value.push(assistantMessage)

    // Scroll to bottom
    await nextTick()
    scrollToBottom()
  } catch (error) {
    console.error('Failed to send message:', error)
    // TODO: Show error notification
    // Remove the user message if AI response failed
    messages.value.pop()
  }
}

const loadConversation = async (conversationId: string) => {
  try {
    loading.value = true
    const { data: conversation } = await tables.conversations().select('*').eq('id', conversationId).single()

    if (conversation) {
      activeConversation.value = conversation
      messages.value = conversation.messages || []

      // Find the NPC from available NPCs
      const npc = availableNPCs.value.find(n => n.id === conversation.npc_id)
      if (npc) {
        activeNPC.value = npc
      }

      // Scroll to bottom
      await nextTick()
      scrollToBottom()
    }
  } catch (error) {
    console.error('Failed to load conversation:', error)
  } finally {
    loading.value = false
  }
}

const exportConversation = () => {
  // TODO: Export conversation as PDF or text
  console.log('Export conversation')
}

const formatTime = (timestamp: number) => {
  return formatDistanceToNow(timestamp, { addSuffix: true })
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Load NPCs and conversations
const loadNPCs = async () => {
  try {
    // Load NPCs from generated content (assuming they're stored as NPC generations)
    const { data: npcGenerations } = await tables.generations()
      .select('*')
      .eq('type', 'npc')
      .eq('user_id', user.value?.id)
      .order('created_at', { ascending: false })
      .limit(20)

    if (npcGenerations) {
      availableNPCs.value = npcGenerations.map(gen => ({
        id: gen.id,
        name: extractNPCName(gen.content) || `BN ${gen.id.slice(0, 8)}`,
        race: extractNPCRace(gen.content) || 'Człowiek',
        career: extractNPCCareer(gen.content) || 'Nieznany',
        description: gen.content.substring(0, 200) + '...'
      }))
    }
  } catch (error) {
    console.error('Failed to load NPCs:', error)
  }
}

const loadConversations = async () => {
  try {
    const { data: conversations } = await tables.conversations()
      .select('*')
      .eq('user_id', user.value?.id)
      .eq('is_archived', false)
      .order('updated_at', { ascending: false })
      .limit(10)

    if (conversations) {
      conversationHistory.value = conversations
    }
  } catch (error) {
    console.error('Failed to load conversations:', error)
  }
}

// Helper functions to extract NPC details from generated content
const extractNPCName = (content: string): string | null => {
  const nameMatch = content.match(/(?:Imię|Name|Nazwa):\s*([^\n\r]+)/i)
  return nameMatch ? nameMatch[1].trim() : null
}

const extractNPCRace = (content: string): string | null => {
  const raceMatch = content.match(/(?:Rasa|Race):\s*([^\n\r]+)/i)
  return raceMatch ? raceMatch[1].trim() : null
}

const extractNPCCareer = (content: string): string | null => {
  const careerMatch = content.match(/(?:Zawód|Career|Profesja):\s*([^\n\r]+)/i)
  return careerMatch ? careerMatch[1].trim() : null
}

// Initialize
onMounted(async () => {
  if (user.value) {
    await Promise.all([loadNPCs(), loadConversations()])
  }
})
</script>

<style scoped>
.animate-bounce {
  animation: bounce 1.4s infinite;
}

.animate-bounce:nth-child(2) {
  animation-delay: 0.2s;
}

.animate-bounce:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}
</style>
