<template>
  <div class="chat-input-container bg-wfrp-gray bg-opacity-30 rounded-lg p-3 border border-wfrp-gray-light">
    <div class="flex items-end space-x-3">
      <!-- Avatar placeholder for player -->
      <div class="flex-shrink-0 w-8 h-8 bg-wfrp-gold rounded-full flex items-center justify-center text-black font-bold text-sm">
        G
      </div>
      
      <!-- Input area -->
      <div class="flex-1 min-w-0">
        <div class="relative">
          <textarea
            ref="textareaRef"
            v-model="message"
            :placeholder="placeholder"
            :disabled="loading"
            class="w-full bg-wfrp-dark border border-wfrp-gray-light rounded-lg px-3 py-2 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            rows="1"
            @keydown="handleKeydown"
            @input="adjustHeight"
          />
          
          <!-- Character count -->
          <div v-if="message.length > 0" class="absolute -bottom-5 right-0 text-xs text-gray-500">
            {{ message.length }}/{{ maxLength }}
          </div>
        </div>
      </div>
      
      <!-- Send button -->
      <button
        :disabled="!canSend"
        :class="[
          'flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all duration-200',
          canSend
            ? 'bg-wfrp-gold text-black hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-wfrp-gold'
            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
        ]"
        @click="sendMessage"
      >
        <div v-if="loading" class="flex items-center space-x-2">
          <div class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
          <span>Wysyłanie...</span>
        </div>
        <div v-else class="flex items-center space-x-2">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
          </svg>
          <span>Wyślij</span>
        </div>
      </button>
    </div>
    
    <!-- Error message -->
    <div v-if="error" class="mt-2 text-red-400 text-sm">
      {{ error }}
    </div>
    
    <!-- Typing hint -->
    <div v-if="!loading && message.length === 0" class="mt-2 text-gray-500 text-xs">
      Naciśnij Enter aby wysłać, Shift+Enter dla nowej linii
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'

interface Props {
  placeholder?: string
  maxLength?: number
  disabled?: boolean
}

interface Emits {
  (e: 'send', message: string): void
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Napisz wiadomość...',
  maxLength: 500,
  disabled: false
})

const emit = defineEmits<Emits>()

// Reactive state
const message = ref('')
const loading = ref(false)
const error = ref('')
const textareaRef = ref<HTMLTextAreaElement>()

// Computed properties
const canSend = computed(() => {
  return message.value.trim().length > 0 && 
         message.value.length <= props.maxLength && 
         !loading.value && 
         !props.disabled
})

// Methods
const sendMessage = async () => {
  if (!canSend.value) return
  
  const messageToSend = message.value.trim()
  message.value = ''
  error.value = ''
  loading.value = true
  
  try {
    emit('send', messageToSend)
  } catch (err) {
    error.value = 'Błąd podczas wysyłania wiadomości'
    message.value = messageToSend // Restore message on error
  } finally {
    loading.value = false
    await nextTick()
    adjustHeight()
    textareaRef.value?.focus()
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    sendMessage()
  }
}

const adjustHeight = async () => {
  await nextTick()
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    const scrollHeight = textareaRef.value.scrollHeight
    const maxHeight = 120 // Max 5 lines approximately
    textareaRef.value.style.height = Math.min(scrollHeight, maxHeight) + 'px'
  }
}

// Lifecycle
onMounted(() => {
  textareaRef.value?.focus()
})

// Expose methods for parent component
defineExpose({
  focus: () => textareaRef.value?.focus(),
  clear: () => {
    message.value = ''
    adjustHeight()
  },
  setLoading: (state: boolean) => {
    loading.value = state
  },
  setError: (errorMessage: string) => {
    error.value = errorMessage
  }
})
</script>

<style scoped>
.chat-input-container {
  transition: all 0.2s ease-in-out;
}

.chat-input-container:focus-within {
  border-color: #ffd700;
  box-shadow: 0 0 0 2px rgba(255, 215, 0, 0.2);
}

textarea {
  min-height: 40px;
  max-height: 120px;
  line-height: 1.5;
}

textarea::-webkit-scrollbar {
  width: 4px;
}

textarea::-webkit-scrollbar-track {
  background: transparent;
}

textarea::-webkit-scrollbar-thumb {
  background: #4a5568;
  border-radius: 2px;
}

textarea::-webkit-scrollbar-thumb:hover {
  background: #718096;
}
</style>
