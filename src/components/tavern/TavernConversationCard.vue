<template>
  <WfrpCard class="tavern-conversation-card" padding="sm">
    <div class="space-y-3">
      <!-- Conversation Header -->
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="flex -space-x-2">
            <div
              v-for="participant in displayParticipants"
              :key="participant.id"
              class="w-8 h-8 bg-wfrp-gold rounded-full border-2 border-wfrp-dark flex items-center justify-center"
              :title="participant.name"
            >
              <span class="text-wfrp-dark text-xs font-semibold">
                {{ participant.name.charAt(0) }}
              </span>
            </div>
          </div>
          <div>
            <h4 class="font-medium text-white">
              {{ conversationTitle }}
            </h4>
            <p class="text-xs text-gray-400">
              {{ t(`tavern.mood.${conversation.mood}`) }} • {{ formatTime(conversation.started_at) }}
            </p>
          </div>
        </div>
        
        <div class="flex items-center space-x-2">
          <WfrpButton
            v-if="!isPlayerParticipating"
            variant="outline"
            size="xs"
            @click="$emit('join', conversation.id)"
          >
            {{ t('tavern.join') }}
          </WfrpButton>
          <WfrpButton
            v-else
            variant="ghost"
            size="xs"
            @click="$emit('leave', conversation.id)"
          >
            {{ t('tavern.leave') }}
          </WfrpButton>
        </div>
      </div>

      <!-- Topic -->
      <div v-if="conversation.topic" class="text-sm text-gray-300">
        <span class="text-gray-400">{{ t('tavern.topic') }}:</span>
        {{ conversation.topic }}
      </div>

      <!-- Recent Messages -->
      <div class="space-y-2 max-h-48 overflow-y-auto">
        <div
          v-for="message in recentMessages"
          :key="message.id"
          class="flex space-x-2"
        >
          <div class="w-6 h-6 bg-wfrp-gold rounded-full flex items-center justify-center flex-shrink-0">
            <span class="text-wfrp-dark text-xs font-semibold">
              {{ message.speaker_name.charAt(0) }}
            </span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center space-x-2">
              <span class="text-sm font-medium text-white">{{ message.speaker_name }}</span>
              <span class="text-xs text-gray-500">{{ formatTime(message.timestamp) }}</span>
            </div>
            <p class="text-sm text-gray-300 mt-1">{{ message.content }}</p>
            
            <!-- Message Reactions -->
            <div v-if="message.reactions && message.reactions.length > 0" class="flex items-center space-x-1 mt-1">
              <div
                v-for="reaction in message.reactions"
                :key="reaction.npc_id"
                class="text-xs text-gray-400"
                :title="getReactionDescription(reaction)"
              >
                {{ getReactionEmoji(reaction.reaction_type) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Typing Indicator -->
      <div v-if="isTyping" class="flex items-center space-x-2 text-sm text-gray-400">
        <div class="flex space-x-1">
          <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce"></div>
          <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
          <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
        </div>
        <span>{{ t('tavern.someoneIsTyping') }}</span>
      </div>

      <!-- Player Input (if participating) -->
      <div v-if="isPlayerParticipating" class="border-t border-wfrp-gray-light pt-3">
        <form @submit.prevent="sendMessage" class="flex space-x-2">
          <input
            v-model="playerMessage"
            type="text"
            :placeholder="t('tavern.typeYourMessage')"
            class="flex-1 px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded text-white placeholder-gray-400 text-sm focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            :disabled="isTyping"
          />
          <WfrpButton
            type="submit"
            variant="primary"
            size="sm"
            :disabled="!playerMessage.trim() || isTyping"
          >
            <PaperAirplaneIcon class="w-4 h-4" />
          </WfrpButton>
        </form>
      </div>
    </div>
  </WfrpCard>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { useI18n } from '@/composables/useI18n'
import { useTavernRealtime } from '@/composables/useTavernRealtime'
import type { TavernConversation, TavernNPC, MessageReaction, TavernMessage } from '@/types/tavern'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import { PaperAirplaneIcon } from '@heroicons/vue/24/outline'

interface Props {
  conversation: TavernConversation
  npcs: Map<string, TavernNPC>
}

const props = defineProps<Props>()

defineEmits<{
  join: [conversationId: string]
  leave: [conversationId: string]
  sendMessage: [conversationId: string, message: string]
}>()

const { t } = useI18n()
const { on: onRealtimeEvent, off: offRealtimeEvent, subscribeToConversationMessages } = useTavernRealtime()

// State
const playerMessage = ref('')
const isTyping = ref(false)
const localMessages = ref<TavernMessage[]>([...props.conversation.messages])

// Computed
const displayParticipants = computed(() => {
  return props.conversation.participants.slice(0, 4) // Show max 4 avatars
})

const conversationTitle = computed(() => {
  const participantNames = props.conversation.participants
    .filter(p => p.type === 'npc')
    .map(p => p.name)
    .slice(0, 3)
  
  if (participantNames.length === 0) return t('tavern.conversation')
  if (participantNames.length === 1) return participantNames[0]
  if (participantNames.length === 2) return `${participantNames[0]} i ${participantNames[1]}`
  
  return `${participantNames[0]}, ${participantNames[1]} i inni`
})

const recentMessages = computed(() => {
  return localMessages.value.slice(-5) // Show last 5 messages
})

const isPlayerParticipating = computed(() => {
  return props.conversation.participants.some(p => p.type === 'player')
})

// Methods
const formatTime = (timestamp: string | number) => {
  const time = typeof timestamp === 'string' ? new Date(timestamp).getTime() : timestamp
  return formatDistanceToNow(time, { addSuffix: true })
}

const sendMessage = () => {
  if (!playerMessage.value.trim()) return
  
  // TODO: Emit message to parent
  console.log('Sending message:', playerMessage.value)
  playerMessage.value = ''
}

const getReactionEmoji = (reactionType: string): string => {
  const emojiMap: Record<string, string> = {
    laugh: '😄',
    frown: '😔',
    nod: '👍',
    shake_head: '👎',
    surprise: '😲',
    anger: '😠',
    interest: '🤔',
    boredom: '😴'
  }
  return emojiMap[reactionType] || '🤷'
}

const getReactionDescription = (reaction: MessageReaction): string => {
  const npc = props.npcs.get(reaction.npc_id)
  const npcName = npc?.name || 'Nieznany BN'
  return `${npcName} reaguje: ${reaction.reaction_type}`
}

// Real-time message handling
const handleNewMessage = (message: TavernMessage) => {
  if (!localMessages.value.find(m => m.id === message.id)) {
    localMessages.value.push(message)
  }
}

// Lifecycle
onMounted(async () => {
  // Subscribe to real-time messages for this conversation
  await subscribeToConversationMessages(props.conversation.id)
  onRealtimeEvent('new_message', handleNewMessage)
})

onUnmounted(() => {
  offRealtimeEvent('new_message', handleNewMessage)
})
</script>

<style scoped>
.tavern-conversation-card {
  @apply border-l-4 border-wfrp-gold;
}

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
