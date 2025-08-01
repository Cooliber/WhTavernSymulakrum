<template>
  <div class="conversation-controls flex items-center space-x-2">
    <!-- Conversation Mode Selector -->
    <div class="relative">
      <select
        :value="conversationMode"
        @change="$emit('change-mode', ($event.target as HTMLSelectElement).value)"
        class="text-xs bg-wfrp-dark border border-wfrp-gray-light text-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-wfrp-gold"
      >
        <option value="single">{{ t('tavern.chat.modes.single') }}</option>
        <option value="multi-npc">{{ t('tavern.chat.modes.multiNPC') }}</option>
        <option value="group">{{ t('tavern.chat.modes.group') }}</option>
      </select>
    </div>

    <!-- Voice Recording Toggle -->
    <button
      @click="$emit('toggle-recording')"
      :class="[
        'p-2 rounded-lg transition-colors',
        isRecording 
          ? 'bg-red-500 text-white animate-pulse' 
          : 'bg-wfrp-gray border border-wfrp-gray-light text-gray-300 hover:bg-wfrp-gray/80'
      ]"
      :title="isRecording ? t('tavern.chat.stopRecording') : t('tavern.chat.startRecording')"
    >
      <MicrophoneIcon class="w-4 h-4" />
    </button>

    <!-- Settings Dropdown -->
    <div class="relative" ref="settingsDropdown">
      <button
        @click="toggleSettingsDropdown"
        class="p-2 bg-wfrp-gray border border-wfrp-gray-light text-gray-300 rounded-lg hover:bg-wfrp-gray/80 transition-colors"
        :title="t('tavern.chat.settings')"
      >
        <Cog6ToothIcon class="w-4 h-4" />
      </button>

      <!-- Settings Dropdown Menu -->
      <Transition name="dropdown">
        <div
          v-if="showSettingsDropdown"
          class="absolute right-0 top-full mt-2 w-64 bg-wfrp-dark border border-wfrp-gray-light rounded-lg shadow-lg z-50"
        >
          <div class="p-3 space-y-3">
            <!-- AI Response Speed -->
            <div>
              <label class="block text-xs text-gray-400 mb-1">
                {{ t('tavern.chat.settings.responseSpeed') }}
              </label>
              <select
                v-model="settings.responseSpeed"
                @change="updateSettings"
                class="w-full text-xs bg-wfrp-gray border border-wfrp-gray-light text-gray-300 rounded px-2 py-1"
              >
                <option value="fast">{{ t('tavern.chat.settings.fast') }}</option>
                <option value="balanced">{{ t('tavern.chat.settings.balanced') }}</option>
                <option value="detailed">{{ t('tavern.chat.settings.detailed') }}</option>
              </select>
            </div>

            <!-- Auto-scroll -->
            <div class="flex items-center justify-between">
              <label class="text-xs text-gray-400">
                {{ t('tavern.chat.settings.autoScroll') }}
              </label>
              <input
                v-model="settings.autoScroll"
                @change="updateSettings"
                type="checkbox"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              >
            </div>

            <!-- Sound Effects -->
            <div class="flex items-center justify-between">
              <label class="text-xs text-gray-400">
                {{ t('tavern.chat.settings.soundEffects') }}
              </label>
              <input
                v-model="settings.soundEffects"
                @change="updateSettings"
                type="checkbox"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              >
            </div>

            <!-- NPC Response Delay -->
            <div>
              <label class="block text-xs text-gray-400 mb-1">
                {{ t('tavern.chat.settings.responseDelay') }}
              </label>
              <input
                v-model="settings.responseDelay"
                @change="updateSettings"
                type="range"
                min="0"
                max="5000"
                step="500"
                class="w-full"
              >
              <div class="flex justify-between text-xs text-gray-500 mt-1">
                <span>0s</span>
                <span>{{ (settings.responseDelay / 1000).toFixed(1) }}s</span>
                <span>5s</span>
              </div>
            </div>

            <!-- Max Active NPCs -->
            <div>
              <label class="block text-xs text-gray-400 mb-1">
                {{ t('tavern.chat.settings.maxActiveNPCs') }}
              </label>
              <input
                v-model="settings.maxActiveNPCs"
                @change="updateSettings"
                type="range"
                min="1"
                max="6"
                step="1"
                class="w-full"
              >
              <div class="flex justify-between text-xs text-gray-500 mt-1">
                <span>1</span>
                <span>{{ settings.maxActiveNPCs }}</span>
                <span>6</span>
              </div>
            </div>

            <!-- Conversation Memory -->
            <div class="flex items-center justify-between">
              <label class="text-xs text-gray-400">
                {{ t('tavern.chat.settings.conversationMemory') }}
              </label>
              <input
                v-model="settings.conversationMemory"
                @change="updateSettings"
                type="checkbox"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold focus:ring-wfrp-gold"
              >
            </div>

            <!-- Divider -->
            <hr class="border-wfrp-gray-light">

            <!-- Action Buttons -->
            <div class="flex space-x-2">
              <button
                @click="exportConversation"
                class="flex-1 px-3 py-2 text-xs bg-wfrp-gold text-wfrp-dark rounded hover:bg-wfrp-gold/90 transition-colors"
              >
                {{ t('tavern.chat.export') }}
              </button>
              <button
                @click="$emit('clear-conversation')"
                class="flex-1 px-3 py-2 text-xs bg-red-500/20 text-red-400 border border-red-500/30 rounded hover:bg-red-500/30 transition-colors"
              >
                {{ t('tavern.chat.clear') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import {
  MicrophoneIcon,
  Cog6ToothIcon
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  isRecording?: boolean
  canSend?: boolean
  conversationMode?: string
}

const props = withDefaults(defineProps<Props>(), {
  isRecording: false,
  canSend: true,
  conversationMode: 'multi-npc'
})

// Emits
interface Emits {
  (e: 'toggle-recording'): void
  (e: 'clear-conversation'): void
  (e: 'change-mode', mode: string): void
  (e: 'settings-change', settings: ConversationSettings): void
}

const emit = defineEmits<Emits>()

// Types
interface ConversationSettings {
  responseSpeed: 'fast' | 'balanced' | 'detailed'
  autoScroll: boolean
  soundEffects: boolean
  responseDelay: number
  maxActiveNPCs: number
  conversationMemory: boolean
}

// Composables
const { t } = useI18n()

// State
const settingsDropdown = ref<HTMLElement>()
const showSettingsDropdown = ref(false)

const settings = reactive<ConversationSettings>({
  responseSpeed: 'balanced',
  autoScroll: true,
  soundEffects: true,
  responseDelay: 1000,
  maxActiveNPCs: 4,
  conversationMemory: true
})

// Methods
const toggleSettingsDropdown = () => {
  showSettingsDropdown.value = !showSettingsDropdown.value
}

const updateSettings = () => {
  emit('settings-change', { ...settings })
  
  // Save to localStorage
  localStorage.setItem('tavern-chat-settings', JSON.stringify(settings))
}

const exportConversation = () => {
  // TODO: Implement conversation export functionality
  console.log('Exporting conversation...')
}

const loadSettings = () => {
  try {
    const saved = localStorage.getItem('tavern-chat-settings')
    if (saved) {
      const parsedSettings = JSON.parse(saved)
      Object.assign(settings, parsedSettings)
    }
  } catch (error) {
    console.error('Failed to load settings:', error)
  }
}

// Click outside handler
const handleClickOutside = (event: MouseEvent) => {
  if (settingsDropdown.value && !settingsDropdown.value.contains(event.target as Node)) {
    showSettingsDropdown.value = false
  }
}

// Lifecycle
onMounted(() => {
  loadSettings()
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.conversation-controls {
  @apply flex-shrink-0;
}

/* Dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

.dropdown-enter-to,
.dropdown-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Recording animation */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

/* Custom range slider styling */
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

input[type="range"]::-webkit-slider-track {
  background: #374151;
  height: 4px;
  border-radius: 2px;
}

input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  background: #d4af37;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  cursor: pointer;
}

input[type="range"]::-moz-range-track {
  background: #374151;
  height: 4px;
  border-radius: 2px;
  border: none;
}

input[type="range"]::-moz-range-thumb {
  background: #d4af37;
  height: 16px;
  width: 16px;
  border-radius: 50%;
  cursor: pointer;
  border: none;
}

/* Custom checkbox styling */
input[type="checkbox"] {
  @apply w-4 h-4;
}

input[type="checkbox"]:checked {
  background-color: #d4af37;
  border-color: #d4af37;
}

input[type="checkbox"]:focus {
  ring-color: #d4af37;
}
</style>
