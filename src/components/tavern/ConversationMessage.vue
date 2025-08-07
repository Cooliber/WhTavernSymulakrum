<template>
  <div 
    class="conversation-message p-3 rounded-lg transition-all duration-200"
    :class="messageClasses"
  >
    <!-- Message Header -->
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center space-x-2">
        <NPCAvatar 
          v-if="message.type === 'npc' && npc"
          :npc="npc" 
          size="sm" 
        />
        <div 
          v-else-if="message.type === 'player'"
          class="w-6 h-6 bg-wfrp-gold rounded-full flex items-center justify-center text-xs font-bold text-wfrp-dark"
        >
          G
        </div>
        <div 
          v-else
          class="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center text-xs font-bold text-white"
        >
          S
        </div>
        
        <div class="flex flex-col">
          <span class="text-sm font-medium" :class="nameClasses">
            {{ message.sender?.name || 'Nieznany' }}
          </span>
          <span v-if="message.sender?.profession" class="text-xs text-gray-400">
            {{ message.sender.profession }}
          </span>
        </div>
      </div>
      
      <div class="flex items-center space-x-2">
        <!-- Mood indicator for NPCs -->
        <NPCMoodIndicator 
          v-if="message.type === 'npc' && message.sender?.mood"
          :mood="message.sender.mood"
          :animated="true"
          size="sm"
        />
        
        <!-- Timestamp -->
        <span class="text-xs text-gray-500">
          {{ formatTime(message.timestamp) }}
        </span>
        
        <!-- Message actions -->
        <div class="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            @click="$emit('action', 'react', message.id)"
            class="p-1 text-gray-400 hover:text-wfrp-gold transition-colors"
            title="Zareaguj"
          >
            <HeartIcon class="w-3 h-3" />
          </button>
          
          <button
            @click="$emit('action', 'reply', message.id)"
            class="p-1 text-gray-400 hover:text-wfrp-gold transition-colors"
            title="Odpowiedz"
          >
            <ArrowUturnLeftIcon class="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
    
    <!-- Message Content -->
    <div class="message-content">
      <p class="text-gray-200 leading-relaxed whitespace-pre-wrap">
        {{ message.content }}
      </p>
      
      <!-- Action text (if any) -->
      <div 
        v-if="message.action"
        class="mt-2 text-sm italic text-gray-400 border-l-2 border-wfrp-gold/30 pl-3"
      >
        *{{ message.action }}*
      </div>
      
      <!-- Emotion indicator -->
      <div 
        v-if="message.emotion && message.emotion !== 'neutral'"
        class="mt-2 flex items-center space-x-1"
      >
        <span class="text-xs text-gray-500">Nastrój:</span>
        <span 
          class="text-xs px-2 py-1 rounded-full"
          :class="getEmotionClasses(message.emotion)"
        >
          {{ getEmotionLabel(message.emotion) }}
        </span>
      </div>
    </div>
    
    <!-- Message metadata -->
    <div 
      v-if="message.metadata && showMetadata"
      class="mt-3 pt-2 border-t border-gray-700 text-xs text-gray-500"
    >
      <div class="flex items-center justify-between">
        <span v-if="message.metadata.agentId">
          Agent: {{ message.metadata.agentId }}
        </span>
        <span v-if="message.metadata.confidence">
          Pewność: {{ Math.round(message.metadata.confidence * 100) }}%
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { pl } from 'date-fns/locale'
import NPCAvatar from './NPCAvatar.vue'
import NPCMoodIndicator from './NPCMoodIndicator.vue'
import { HeartIcon, ArrowUturnLeftIcon } from '@heroicons/vue/24/outline'
import type { ConversationMessage, TavernNPC } from '@/types/tavern'

interface Props {
  message: ConversationMessage
  npc?: TavernNPC | null
  showMetadata?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  npc: null,
  showMetadata: false
})

defineEmits<{
  action: [action: string, messageId: string]
}>()

const messageClasses = computed(() => {
  const baseClasses = 'group hover:bg-wfrp-gray/20'
  
  switch (props.message.type) {
    case 'player':
      return `${baseClasses} bg-wfrp-gold/10 border border-wfrp-gold/20`
    case 'npc':
      return `${baseClasses} bg-wfrp-gray/10 border border-wfrp-gray-light/20`
    case 'system':
      return `${baseClasses} bg-gray-800/50 border border-gray-600/20`
    default:
      return baseClasses
  }
})

const nameClasses = computed(() => {
  switch (props.message.type) {
    case 'player':
      return 'text-wfrp-gold'
    case 'npc':
      return 'text-gray-200'
    case 'system':
      return 'text-gray-400'
    default:
      return 'text-gray-200'
  }
})

const formatTime = (timestamp: number) => {
  return formatDistanceToNow(new Date(timestamp), { 
    addSuffix: true, 
    locale: pl 
  })
}

const getEmotionClasses = (emotion: string) => {
  const emotionClasses = {
    happy: 'bg-green-900/50 text-green-300',
    sad: 'bg-blue-900/50 text-blue-300',
    angry: 'bg-red-900/50 text-red-300',
    surprised: 'bg-yellow-900/50 text-yellow-300',
    disgusted: 'bg-purple-900/50 text-purple-300',
    fearful: 'bg-gray-900/50 text-gray-300',
    excited: 'bg-orange-900/50 text-orange-300'
  }
  
  return emotionClasses[emotion as keyof typeof emotionClasses] || 'bg-gray-900/50 text-gray-300'
}

const getEmotionLabel = (emotion: string) => {
  const emotionLabels = {
    happy: 'Szczęśliwy',
    sad: 'Smutny',
    angry: 'Zły',
    surprised: 'Zaskoczony',
    disgusted: 'Zniesmaczony',
    fearful: 'Przestraszony',
    excited: 'Podekscytowany'
  }
  
  return emotionLabels[emotion as keyof typeof emotionLabels] || emotion
}
</script>

<style scoped>
.conversation-message {
  animation: fadeIn 0.3s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-content {
  line-height: 1.6;
}

.message-content p {
  margin: 0;
}
</style>
