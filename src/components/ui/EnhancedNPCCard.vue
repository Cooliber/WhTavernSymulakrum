<template>
  <div
    class="enhanced-npc-card group relative"
    :class="[
      'bg-gradient-to-br from-wfrp-dark/90 to-wfrp-gray/80',
      'backdrop-blur-sm rounded-lg border transition-all duration-300 ease-out',
      'hover:shadow-lg hover:shadow-wfrp-gold/20 hover:-translate-y-1',
      isActive ? 'border-wfrp-gold/60 shadow-md shadow-wfrp-gold/10' : 'border-wfrp-gray-light',
      isDragging ? 'opacity-50 scale-95' : '',
      canDrag ? 'cursor-grab active:cursor-grabbing' : ''
    ]"
    :draggable="canDrag"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    @click="handleClick"
    @keydown.enter="handleClick"
    @keydown.space.prevent="handleClick"
    tabindex="0"
    :aria-label="`${npc.name}, ${npc.profession}, nastrój: ${getMoodLabel(npc.current_mood)}`"
    role="button"
  >
    <!-- Loading Overlay -->
    <div
      v-if="isLoading"
      class="absolute inset-0 bg-wfrp-dark/80 backdrop-blur-sm rounded-lg flex items-center justify-center z-10"
    >
      <WarhammerSpinner size="sm" />
    </div>

    <!-- NPC Header -->
    <div class="p-4 pb-3">
      <div class="flex items-start justify-between">
        <!-- Avatar and Basic Info -->
        <div class="flex items-center space-x-3">
          <!-- Avatar with Mood Ring -->
          <div class="relative">
            <div
              class="w-12 h-12 rounded-full border-2 flex items-center justify-center text-sm font-bold transition-all duration-300 group-hover:scale-105"
              :class="getAvatarClasses()"
            >
              {{ getInitials() }}
            </div>
            
            <!-- Mood Indicator with Pulse Animation -->
            <div
              class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-wfrp-dark transition-all duration-500"
              :class="[
                getMoodColor(),
                moodChanged ? 'animate-pulse-mood' : ''
              ]"
              :title="getMoodTooltip()"
            >
              <!-- Mood Change Particle Effect -->
              <div
                v-if="moodChanged"
                class="absolute inset-0 rounded-full animate-ping"
                :class="getMoodColor()"
              ></div>
            </div>
          </div>

          <!-- Name and Profession -->
          <div class="min-w-0 flex-1">
            <h3 class="text-base font-semibold text-gray-100 truncate group-hover:text-wfrp-gold transition-colors duration-200">
              {{ npc.name }}
            </h3>
            <p class="text-sm text-gray-400 truncate">
              {{ npc.profession }}
            </p>
            <p class="text-xs text-gray-500 truncate">
              {{ npc.race }}
            </p>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Tooltip :content="isActive ? 'Usuń z rozmowy' : 'Dodaj do rozmowy'">
            <button
              @click.stop="toggleConversation"
              class="p-1.5 rounded-md transition-colors duration-200"
              :class="isActive 
                ? 'text-red-400 hover:bg-red-500/20 hover:text-red-300' 
                : 'text-wfrp-gold hover:bg-wfrp-gold/20 hover:text-wfrp-gold/80'"
              :aria-label="isActive ? 'Usuń z rozmowy' : 'Dodaj do rozmowy'"
            >
              <XMarkIcon v-if="isActive" class="w-4 h-4" />
              <PlusIcon v-else class="w-4 h-4" />
            </button>
          </Tooltip>

          <Tooltip content="Więcej opcji">
            <button
              @click.stop="showOptions = !showOptions"
              class="p-1.5 rounded-md text-gray-400 hover:bg-wfrp-gray/20 hover:text-gray-300 transition-colors duration-200"
              aria-label="Więcej opcji"
            >
              <EllipsisVerticalIcon class="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      </div>
    </div>

    <!-- NPC Stats/Info -->
    <div class="px-4 pb-3">
      <!-- Current Activity -->
      <div class="mb-2">
        <p class="text-xs text-gray-400 mb-1">Aktualnie:</p>
        <p class="text-sm text-gray-300">{{ getCurrentActivity() }}</p>
      </div>

      <!-- Relationship Level -->
      <div class="flex items-center justify-between text-xs">
        <span class="text-gray-400">Relacja:</span>
        <div class="flex items-center space-x-1">
          <div class="flex space-x-0.5">
            <div
              v-for="i in 5"
              :key="i"
              class="w-2 h-2 rounded-full transition-colors duration-300"
              :class="i <= getRelationshipLevel() ? 'bg-wfrp-gold' : 'bg-gray-600'"
            ></div>
          </div>
          <span class="text-gray-300 ml-1">{{ getRelationshipText() }}</span>
        </div>
      </div>
    </div>

    <!-- Quick Actions Bar -->
    <div
      class="border-t border-wfrp-gray-light/30 px-4 py-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0"
    >
      <div class="flex space-x-2">
        <button
          @click.stop="quickAction('greet')"
          class="flex-1 px-2 py-1 text-xs bg-wfrp-gold/10 text-wfrp-gold rounded hover:bg-wfrp-gold/20 transition-colors duration-200"
        >
          👋 Powitaj
        </button>
        <button
          @click.stop="quickAction('ask')"
          class="flex-1 px-2 py-1 text-xs bg-blue-500/10 text-blue-400 rounded hover:bg-blue-500/20 transition-colors duration-200"
        >
          ❓ Zapytaj
        </button>
        <button
          @click.stop="quickAction('trade')"
          class="flex-1 px-2 py-1 text-xs bg-green-500/10 text-green-400 rounded hover:bg-green-500/20 transition-colors duration-200"
        >
          💰 Handluj
        </button>
      </div>
    </div>

    <!-- Options Dropdown -->
    <Transition name="dropdown">
      <div
        v-if="showOptions"
        class="absolute top-full right-0 mt-2 w-48 bg-wfrp-dark border border-wfrp-gray-light rounded-lg shadow-lg z-20"
        @click.stop
      >
        <div class="p-2 space-y-1">
          <button
            @click="editNPC"
            class="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-wfrp-gray/20 rounded transition-colors duration-200"
          >
            ✏️ Edytuj NPC
          </button>
          <button
            @click="viewDetails"
            class="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-wfrp-gray/20 rounded transition-colors duration-200"
          >
            👁️ Zobacz szczegóły
          </button>
          <button
            @click="duplicateNPC"
            class="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-wfrp-gray/20 rounded transition-colors duration-200"
          >
            📋 Duplikuj
          </button>
          <hr class="border-wfrp-gray-light/30 my-1">
          <button
            @click="removeNPC"
            class="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/20 rounded transition-colors duration-200"
          >
            🗑️ Usuń
          </button>
        </div>
      </div>
    </Transition>

    <!-- Drag Handle -->
    <div
      v-if="canDrag"
      class="absolute top-2 left-2 opacity-0 group-hover:opacity-50 transition-opacity duration-200"
    >
      <Bars3Icon class="w-4 h-4 text-gray-400" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WarhammerSpinner from './WarhammerSpinner.vue'
import Tooltip from './Tooltip.vue'
import {
  XMarkIcon,
  PlusIcon,
  EllipsisVerticalIcon,
  Bars3Icon
} from '@heroicons/vue/24/outline'
import type { TavernNPC } from '@/types/tavern'

// Props
interface Props {
  npc: TavernNPC
  isActive?: boolean
  isLoading?: boolean
  canDrag?: boolean
  showQuickActions?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isActive: false,
  isLoading: false,
  canDrag: false,
  showQuickActions: true
})

// Emits
interface Emits {
  (e: 'toggle-conversation', npc: TavernNPC): void
  (e: 'quick-action', action: string, npc: TavernNPC): void
  (e: 'edit-npc', npc: TavernNPC): void
  (e: 'remove-npc', npc: TavernNPC): void
  (e: 'duplicate-npc', npc: TavernNPC): void
  (e: 'view-details', npc: TavernNPC): void
  (e: 'drag-start', npc: TavernNPC): void
  (e: 'drag-end', npc: TavernNPC): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()

// State
const showOptions = ref(false)
const isDragging = ref(false)
const moodChanged = ref(false)
const previousMood = ref(props.npc.current_mood)

// Computed
const currentMood = computed(() => props.npc.current_mood)

// Methods
const handleClick = () => {
  if (!props.isLoading) {
    emit('toggle-conversation', props.npc)
  }
}

const toggleConversation = () => {
  emit('toggle-conversation', props.npc)
}

const quickAction = (action: string) => {
  emit('quick-action', action, props.npc)
}

const editNPC = () => {
  showOptions.value = false
  emit('edit-npc', props.npc)
}

const removeNPC = () => {
  showOptions.value = false
  emit('remove-npc', props.npc)
}

const duplicateNPC = () => {
  showOptions.value = false
  emit('duplicate-npc', props.npc)
}

const viewDetails = () => {
  showOptions.value = false
  emit('view-details', props.npc)
}

const handleDragStart = (event: DragEvent) => {
  isDragging.value = true
  emit('drag-start', props.npc)
  
  if (event.dataTransfer) {
    event.dataTransfer.setData('application/json', JSON.stringify(props.npc))
    event.dataTransfer.effectAllowed = 'move'
  }
}

const handleDragEnd = () => {
  isDragging.value = false
  emit('drag-end', props.npc)
}

const getInitials = (): string => {
  return props.npc.name.split(' ').map(word => word[0]).join('').toUpperCase().substring(0, 2)
}

const getAvatarClasses = (): string => {
  const mood = props.npc.current_mood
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

const getMoodColor = (): string => {
  const mood = props.npc.current_mood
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

const getMoodLabel = (mood: string): string => {
  const moodLabels: Record<string, string> = {
    friendly: 'Przyjazny',
    neutral: 'Neutralny',
    suspicious: 'Podejrzliwy',
    hostile: 'Wrogi',
    drunk: 'Podchmielony',
    melancholic: 'Melancholijny',
    excited: 'Podekscytowany'
  }
  return moodLabels[mood] || moodLabels.neutral
}

const getMoodTooltip = (): string => {
  return `Nastrój: ${getMoodLabel(props.npc.current_mood)}`
}

const getCurrentActivity = (): string => {
  const activities = [
    'Popija piwo przy barze',
    'Rozmawia z innymi gośćmi',
    'Obserwuje salę',
    'Liczy monety',
    'Czyta list',
    'Ostrzą broń',
    'Opowiada historie',
    'Słucha plotek',
    'Gra w kości',
    'Śpiewa pieśni'
  ]
  
  // Simple hash to get consistent activity for each NPC
  const hash = props.npc.id.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)
  
  return activities[Math.abs(hash) % activities.length]
}

const getRelationshipLevel = (): number => {
  // Simple relationship calculation - can be enhanced
  return Math.floor(Math.random() * 5) + 1
}

const getRelationshipText = (): string => {
  const level = getRelationshipLevel()
  const texts = ['Wrogi', 'Chłodny', 'Neutralny', 'Przyjazny', 'Bliski']
  return texts[level - 1] || 'Neutralny'
}

// Watchers
watch(currentMood, (newMood, oldMood) => {
  if (newMood !== oldMood) {
    moodChanged.value = true
    setTimeout(() => {
      moodChanged.value = false
    }, 2000)
  }
})

// Click outside handler for options
const handleClickOutside = (event: MouseEvent) => {
  if (showOptions.value && !(event.target as Element).closest('.enhanced-npc-card')) {
    showOptions.value = false
  }
}

// Lifecycle
import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.enhanced-npc-card {
  @apply transform transition-all duration-300 ease-out;
}

.enhanced-npc-card:hover {
  @apply shadow-xl;
}

/* Mood Change Animation */
@keyframes pulse-mood {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
}

.animate-pulse-mood {
  animation: pulse-mood 1s ease-in-out 3;
}

/* Dropdown Animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}

/* Drag States */
.cursor-grab:active {
  cursor: grabbing;
}

/* Focus States */
.enhanced-npc-card:focus {
  @apply outline-none ring-2 ring-wfrp-gold/50 ring-offset-2 ring-offset-wfrp-dark;
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .enhanced-npc-card,
  .enhanced-npc-card * {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
</style>
