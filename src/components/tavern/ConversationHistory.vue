<template>
  <div class="conversation-history h-full flex flex-col">
    <!-- Virtualized Message List -->
    <div 
      ref="scrollContainer"
      class="flex-1 overflow-y-auto px-4 py-2 space-y-3"
      @scroll="handleScroll"
    >
      <!-- Loading older messages -->
      <div v-if="isLoadingOlder" class="flex justify-center py-4">
        <div class="flex items-center space-x-2 text-gray-400">
          <div class="w-4 h-4 border-2 border-wfrp-gold border-t-transparent rounded-full animate-spin"></div>
          <span class="text-sm">{{ t('tavern.chat.loadingOlder') }}</span>
        </div>
      </div>

      <!-- Messages -->
      <div
        v-for="(message, index) in visibleMessages"
        :key="message.id"
        class="message-container"
        :class="getMessageContainerClass(message)"
      >
        <MessageBubble
          :message="message"
          :previous-message="index > 0 ? visibleMessages[index - 1] : null"
          :next-message="index < visibleMessages.length - 1 ? visibleMessages[index + 1] : null"
          :npcs="npcs"
          @action="handleMessageAction"
          @reply="handleReply"
          @react="handleReact"
        />
      </div>

      <!-- Typing indicator -->
      <div v-if="isLoading" class="flex justify-start">
        <div class="max-w-xs lg:max-w-md">
          <div class="bg-wfrp-gray/50 rounded-lg px-4 py-3 border border-wfrp-gray-light">
            <div class="flex items-center space-x-2">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-wfrp-gold rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
              </div>
              <span class="text-sm text-gray-400">{{ t('tavern.chat.aiThinking') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Scroll to bottom button -->
      <Transition name="fade">
        <button
          v-if="showScrollButton"
          @click="scrollToBottom"
          class="fixed bottom-20 right-6 z-10 p-3 bg-wfrp-gold text-wfrp-dark rounded-full shadow-lg hover:bg-wfrp-gold/90 transition-colors"
        >
          <ChevronDownIcon class="w-5 h-5" />
        </button>
      </Transition>
    </div>

    <!-- Message Actions Bar (when message is selected) -->
    <Transition name="slide-up">
      <div v-if="selectedMessage" class="flex-shrink-0 p-3 bg-wfrp-gray/30 border-t border-wfrp-gray-light">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2 text-sm text-gray-400">
            <span>{{ t('tavern.chat.messageSelected') }}</span>
            <span class="text-wfrp-gold">{{ selectedMessage.sender.name }}</span>
          </div>
          <div class="flex items-center space-x-2">
            <button
              @click="replyToMessage(selectedMessage)"
              class="px-3 py-1 text-sm bg-wfrp-gold text-wfrp-dark rounded hover:bg-wfrp-gold/90 transition-colors"
            >
              {{ t('tavern.chat.reply') }}
            </button>
            <button
              @click="copyMessage(selectedMessage)"
              class="px-3 py-1 text-sm bg-wfrp-gray border border-wfrp-gray-light text-gray-300 rounded hover:bg-wfrp-gray/80 transition-colors"
            >
              {{ t('tavern.chat.copy') }}
            </button>
            <button
              @click="selectedMessage = null"
              class="p-1 text-gray-400 hover:text-gray-300 transition-colors"
            >
              <XMarkIcon class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import MessageBubble from './MessageBubble.vue'
import { ChevronDownIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import type { ConversationMessage, TavernNPC } from '@/types/tavern'

// Props
interface Props {
  messages: ConversationMessage[]
  npcs: TavernNPC[]
  isLoading?: boolean
  maxVisibleMessages?: number
}

const props = withDefaults(defineProps<Props>(), {
  isLoading: false,
  maxVisibleMessages: 100
})

// Emits
interface Emits {
  (e: 'message-action', action: string, messageId: string): void
  (e: 'scroll-to-bottom'): void
  (e: 'load-older-messages'): void
  (e: 'reply-to-message', message: ConversationMessage): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()

// State
const scrollContainer = ref<HTMLElement>()
const selectedMessage = ref<ConversationMessage | null>(null)
const showScrollButton = ref(false)
const isLoadingOlder = ref(false)
const isNearBottom = ref(true)
const lastScrollTop = ref(0)

// Virtualization state
const visibleStartIndex = ref(0)
const visibleEndIndex = ref(props.maxVisibleMessages)

// Computed
const visibleMessages = computed(() => {
  const start = Math.max(0, props.messages.length - props.maxVisibleMessages)
  return props.messages.slice(start)
})

const shouldAutoScroll = computed(() => {
  return isNearBottom.value && !selectedMessage.value
})

// Methods
const handleScroll = () => {
  if (!scrollContainer.value) return

  const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value
  const isAtBottom = scrollHeight - scrollTop - clientHeight < 50
  
  isNearBottom.value = isAtBottom
  showScrollButton.value = !isAtBottom && props.messages.length > 5

  // Load older messages when scrolled to top
  if (scrollTop < 100 && !isLoadingOlder.value && props.messages.length > 0) {
    loadOlderMessages()
  }

  lastScrollTop.value = scrollTop
}

const scrollToBottom = (smooth = true) => {
  nextTick(() => {
    if (scrollContainer.value) {
      scrollContainer.value.scrollTo({
        top: scrollContainer.value.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto'
      })
    }
  })
  emit('scroll-to-bottom')
}

const loadOlderMessages = async () => {
  if (isLoadingOlder.value) return
  
  isLoadingOlder.value = true
  
  try {
    // Store current scroll position
    const currentScrollHeight = scrollContainer.value?.scrollHeight || 0
    
    emit('load-older-messages')
    
    // Restore scroll position after new messages are loaded
    await nextTick()
    
    if (scrollContainer.value) {
      const newScrollHeight = scrollContainer.value.scrollHeight
      const scrollDiff = newScrollHeight - currentScrollHeight
      scrollContainer.value.scrollTop = lastScrollTop.value + scrollDiff
    }
  } finally {
    isLoadingOlder.value = false
  }
}

const getMessageContainerClass = (message: ConversationMessage): string => {
  const classes = ['message-item']
  
  if (message.type === 'player') {
    classes.push('message-player')
  } else if (message.type === 'npc') {
    classes.push('message-npc')
  } else if (message.type === 'system' || message.type === 'event') {
    classes.push('message-system')
  }
  
  if (selectedMessage.value?.id === message.id) {
    classes.push('message-selected')
  }
  
  return classes.join(' ')
}

const handleMessageAction = (action: string, messageId: string) => {
  const message = props.messages.find(m => m.id === messageId)
  
  if (action === 'select' && message) {
    selectedMessage.value = selectedMessage.value?.id === messageId ? null : message
  } else {
    emit('message-action', action, messageId)
  }
}

const handleReply = (message: ConversationMessage) => {
  selectedMessage.value = null
  emit('reply-to-message', message)
}

const handleReact = (messageId: string, reaction: string) => {
  emit('message-action', `react:${reaction}`, messageId)
}

const replyToMessage = (message: ConversationMessage) => {
  handleReply(message)
}

const copyMessage = async (message: ConversationMessage) => {
  try {
    await navigator.clipboard.writeText(message.content)
    // TODO: Show toast notification
    selectedMessage.value = null
  } catch (error) {
    console.error('Failed to copy message:', error)
  }
}

// Watchers
watch(
  () => props.messages.length,
  (newLength, oldLength) => {
    if (newLength > oldLength && shouldAutoScroll.value) {
      scrollToBottom()
    }
  }
)

watch(
  () => props.isLoading,
  (isLoading) => {
    if (!isLoading && shouldAutoScroll.value) {
      scrollToBottom()
    }
  }
)

// Lifecycle
onMounted(() => {
  scrollToBottom(false)
  
  // Add keyboard shortcuts
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && selectedMessage.value) {
      selectedMessage.value = null
    }
  }
  
  document.addEventListener('keydown', handleKeydown)
  
  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
  })
})

// Auto-scroll to bottom when component mounts or messages change
watch(
  () => props.messages,
  () => {
    if (shouldAutoScroll.value) {
      nextTick(() => scrollToBottom())
    }
  },
  { immediate: true, deep: true }
)
</script>

<style scoped>
.conversation-history {
  position: relative;
}

.message-item {
  transition: all 0.2s ease;
}

.message-player {
  @apply flex justify-end;
}

.message-npc {
  @apply flex justify-start;
}

.message-system {
  @apply flex justify-center;
}

.message-selected {
  @apply bg-wfrp-gold/10 rounded-lg p-2 -m-2;
}

/* Scrollbar styling */
.conversation-history ::-webkit-scrollbar {
  width: 6px;
}

.conversation-history ::-webkit-scrollbar-track {
  @apply bg-wfrp-gray/30;
}

.conversation-history ::-webkit-scrollbar-thumb {
  @apply bg-wfrp-gray-light rounded-full;
}

.conversation-history ::-webkit-scrollbar-thumb:hover {
  @apply bg-wfrp-gold/50;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

/* Animation for typing dots */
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

.animate-bounce {
  animation: bounce 1s infinite;
}
</style>
