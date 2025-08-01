<template>
  <div 
    class="message-bubble-container"
    :class="containerClasses"
    @click="handleClick"
  >
    <!-- NPC Avatar and Info (for NPC messages) -->
    <div v-if="message.type === 'npc'" class="flex items-start space-x-3">
      <!-- NPC Avatar -->
      <div class="flex-shrink-0">
        <div 
          class="w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold"
          :class="getAvatarClasses()"
        >
          {{ getAvatarInitials() }}
        </div>
        <!-- Mood indicator -->
        <div 
          class="w-3 h-3 rounded-full border border-wfrp-dark -mt-2 ml-7"
          :class="getMoodColor()"
          :title="getMoodTitle()"
        ></div>
      </div>

      <!-- Message Content -->
      <div class="flex-1 min-w-0">
        <!-- NPC Name and Profession -->
        <div class="flex items-center space-x-2 mb-1">
          <span class="text-sm font-medium text-wfrp-gold">
            {{ message.sender.name }}
          </span>
          <span class="text-xs text-gray-400">
            {{ message.sender.profession }}
          </span>
          <span class="text-xs text-gray-500">
            {{ formatTime(message.timestamp) }}
          </span>
        </div>

        <!-- Message Bubble -->
        <div 
          class="message-bubble npc-bubble"
          :class="getBubbleClasses()"
        >
          <div class="message-content" v-html="formatMessageContent(message.content)"></div>
          
          <!-- Message Actions -->
          <div v-if="showActions" class="message-actions mt-2 flex items-center space-x-2">
            <button
              @click.stop="$emit('reply', message)"
              class="text-xs text-gray-400 hover:text-wfrp-gold transition-colors"
            >
              {{ t('tavern.chat.reply') }}
            </button>
            <button
              @click.stop="$emit('react', message.id, '👍')"
              class="text-xs text-gray-400 hover:text-wfrp-gold transition-colors"
            >
              👍
            </button>
            <button
              @click.stop="$emit('react', message.id, '❤️')"
              class="text-xs text-gray-400 hover:text-wfrp-gold transition-colors"
            >
              ❤️
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Player Message -->
    <div v-else-if="message.type === 'player'" class="flex items-start justify-end space-x-3">
      <div class="flex-1 min-w-0 flex flex-col items-end">
        <!-- Timestamp -->
        <div class="text-xs text-gray-500 mb-1">
          {{ formatTime(message.timestamp) }}
        </div>

        <!-- Message Bubble -->
        <div 
          class="message-bubble player-bubble"
          :class="getBubbleClasses()"
        >
          <div class="message-content" v-html="formatMessageContent(message.content)"></div>
        </div>
      </div>

      <!-- Player Avatar -->
      <div class="flex-shrink-0">
        <div class="w-10 h-10 rounded-full bg-wfrp-gold text-wfrp-dark border-2 border-wfrp-gold flex items-center justify-center text-sm font-bold">
          {{ t('tavern.chat.playerInitial') }}
        </div>
      </div>
    </div>

    <!-- System/Event Message -->
    <div v-else class="flex justify-center">
      <div 
        class="message-bubble system-bubble"
        :class="getBubbleClasses()"
      >
        <div class="flex items-center space-x-2">
          <SparklesIcon v-if="message.type === 'event'" class="w-4 h-4 text-wfrp-gold flex-shrink-0" />
          <InformationCircleIcon v-else class="w-4 h-4 text-blue-400 flex-shrink-0" />
          <div class="message-content text-center" v-html="formatMessageContent(message.content)"></div>
        </div>
        <div class="text-xs text-gray-500 text-center mt-1">
          {{ formatTime(message.timestamp) }}
        </div>
      </div>
    </div>

    <!-- Message Reactions -->
    <div v-if="message.reactions && message.reactions.length > 0" class="message-reactions mt-1">
      <div class="flex flex-wrap gap-1 justify-center">
        <button
          v-for="reaction in message.reactions"
          :key="`${reaction.emoji}-${reaction.count}`"
          @click.stop="$emit('react', message.id, reaction.emoji)"
          class="px-2 py-1 bg-wfrp-gray/30 rounded-full text-xs flex items-center space-x-1 hover:bg-wfrp-gray/50 transition-colors"
        >
          <span>{{ reaction.emoji }}</span>
          <span class="text-gray-400">{{ reaction.count }}</span>
        </button>
      </div>
    </div>

    <!-- Reply Context (if this is a reply) -->
    <div v-if="message.replyTo" class="reply-context mt-2 opacity-75">
      <div class="text-xs text-gray-400 border-l-2 border-wfrp-gray-light pl-2">
        <div class="font-medium">{{ t('tavern.chat.replyingTo') }} {{ message.replyTo.sender.name }}</div>
        <div class="truncate">{{ message.replyTo.content.substring(0, 50) }}...</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { SparklesIcon, InformationCircleIcon } from '@heroicons/vue/24/outline'
import type { ConversationMessage, TavernNPC } from '@/types/tavern'

// Props
interface Props {
  message: ConversationMessage
  previousMessage?: ConversationMessage | null
  nextMessage?: ConversationMessage | null
  npcs: TavernNPC[]
  showActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: true
})

// Emits
interface Emits {
  (e: 'action', action: string, messageId: string): void
  (e: 'reply', message: ConversationMessage): void
  (e: 'react', messageId: string, reaction: string): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()

// Computed
const containerClasses = computed(() => {
  const classes = ['message-bubble-container']
  
  // Add spacing classes based on message grouping
  const isSameSender = props.previousMessage?.sender.id === props.message.sender.id
  const isNextSameSender = props.nextMessage?.sender.id === props.message.sender.id
  
  if (!isSameSender) {
    classes.push('mt-4')
  } else {
    classes.push('mt-1')
  }
  
  if (props.message.type === 'player') {
    classes.push('justify-end')
  } else if (props.message.type === 'npc') {
    classes.push('justify-start')
  } else {
    classes.push('justify-center')
  }
  
  return classes.join(' ')
})

const npcData = computed(() => {
  if (props.message.type === 'npc') {
    return props.npcs.find(npc => npc.id === props.message.sender.id) || {
      current_mood: props.message.sender.mood || 'neutral',
      profession: props.message.sender.profession || 'Nieznany'
    }
  }
  return null
})

// Methods
const handleClick = () => {
  emit('action', 'select', props.message.id)
}

const getAvatarClasses = (): string => {
  const mood = npcData.value?.current_mood || 'neutral'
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

const getAvatarInitials = (): string => {
  const name = props.message.sender.name
  return name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2)
}

const getMoodColor = (): string => {
  const mood = npcData.value?.current_mood || 'neutral'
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

const getMoodTitle = (): string => {
  const mood = npcData.value?.current_mood || 'neutral'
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

const getBubbleClasses = (): string => {
  const classes = []
  
  if (props.message.type === 'player') {
    classes.push('bg-wfrp-gold', 'text-wfrp-dark')
  } else if (props.message.type === 'npc') {
    classes.push('bg-wfrp-gray/50', 'text-gray-100', 'border', 'border-wfrp-gray-light')
  } else {
    classes.push('bg-wfrp-dark/50', 'text-gray-300', 'border', 'border-wfrp-gray-light')
  }
  
  return classes.join(' ')
}

const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('pl-PL', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const formatMessageContent = (content: string): string => {
  // Basic formatting for message content
  let formatted = content
  
  // Convert line breaks to <br>
  formatted = formatted.replace(/\n/g, '<br>')
  
  // Bold text **text**
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  
  // Italic text *text*
  formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>')
  
  // Highlight Warhammer terms
  const warhammerTerms = [
    'Sigmar', 'Imperium', 'Altdorf', 'Reikland', 'Chaos', 'Skaven',
    'Bretonnia', 'Kislev', 'Tilea', 'Estalia', 'Norsca'
  ]
  
  warhammerTerms.forEach(term => {
    const regex = new RegExp(`\\b(${term})\\b`, 'gi')
    formatted = formatted.replace(regex, '<span class="text-wfrp-gold font-medium">$1</span>')
  })
  
  return formatted
}
</script>

<style scoped>
.message-bubble-container {
  @apply flex w-full;
  cursor: pointer;
  transition: all 0.2s ease;
}

.message-bubble-container:hover {
  @apply bg-wfrp-gray/10 rounded-lg p-2 -m-2;
}

.message-bubble {
  @apply px-4 py-3 rounded-lg max-w-xs lg:max-w-md;
  word-wrap: break-word;
  position: relative;
}

.npc-bubble {
  border-radius: 18px 18px 18px 4px;
}

.player-bubble {
  border-radius: 18px 18px 4px 18px;
}

.system-bubble {
  @apply px-6 py-2 rounded-full max-w-lg;
}

.message-content {
  @apply text-sm leading-relaxed;
}

.message-content :deep(strong) {
  @apply font-semibold;
}

.message-content :deep(em) {
  @apply italic;
}

.message-actions {
  @apply opacity-0 transition-opacity duration-200;
}

.message-bubble-container:hover .message-actions {
  @apply opacity-100;
}

.message-reactions {
  @apply flex justify-center;
}

.reply-context {
  @apply text-xs;
}

/* Animation for new messages */
.message-bubble-container {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive adjustments */
@media (max-width: 640px) {
  .message-bubble {
    @apply max-w-xs;
  }
  
  .system-bubble {
    @apply max-w-sm px-4;
  }
}
</style>
