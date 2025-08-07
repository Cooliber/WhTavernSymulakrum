<template>
  <div
    class="drag-drop-zone"
    :class="[
      zoneClasses,
      {
        'drag-over': isDragOver,
        'drag-active': isDragActive,
        'drop-valid': isDropValid,
        'drop-invalid': isDragOver && !isDropValid
      }
    ]"
    @dragover.prevent="handleDragOver"
    @dragenter.prevent="handleDragEnter"
    @dragleave.prevent="handleDragLeave"
    @drop.prevent="handleDrop"
  >
    <!-- Drop Indicator -->
    <Transition name="drop-indicator">
      <div
        v-if="isDragOver"
        class="drop-indicator"
        :class="{ 'valid': isDropValid, 'invalid': !isDropValid }"
      >
        <div class="drop-icon">
          <component
            :is="isDropValid ? validIcon : invalidIcon"
            class="w-8 h-8"
          />
        </div>
        <div class="drop-text">
          {{ isDropValid ? validMessage : invalidMessage }}
        </div>
      </div>
    </Transition>

    <!-- Default Content -->
    <div
      v-if="!isDragOver"
      class="zone-content"
      :class="{ 'has-items': hasItems }"
    >
      <!-- Empty State -->
      <div v-if="!hasItems && showEmptyState" class="empty-state">
        <component
          v-if="emptyIcon"
          :is="emptyIcon"
          class="empty-icon"
        />
        <div class="empty-text">
          {{ emptyMessage }}
        </div>
        <div v-if="emptyHint" class="empty-hint">
          {{ emptyHint }}
        </div>
      </div>

      <!-- Slot Content -->
      <slot :is-drag-active="isDragActive" :drop-zone-id="zoneId" />
    </div>

    <!-- Visual Effects -->
    <div
      v-if="isDragOver && showEffects"
      class="drag-effects"
    >
      <div class="ripple" v-for="i in 3" :key="i"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  PlusCircleIcon,
  XCircleIcon,
  ArrowDownTrayIcon,
  UsersIcon
} from '@heroicons/vue/24/outline'

// Types
interface DragData {
  type: string
  data: any
  source?: string
}

// Props
interface Props {
  zoneId: string
  acceptTypes?: string[]
  maxItems?: number
  disabled?: boolean
  showEmptyState?: boolean
  emptyMessage?: string
  emptyHint?: string
  emptyIcon?: any
  validMessage?: string
  invalidMessage?: string
  validIcon?: any
  invalidIcon?: any
  showEffects?: boolean
  variant?: 'default' | 'compact' | 'minimal'
}

const props = withDefaults(defineProps<Props>(), {
  acceptTypes: () => ['npc'],
  maxItems: 10,
  disabled: false,
  showEmptyState: true,
  emptyMessage: 'Przeciągnij tutaj elementy',
  emptyHint: 'Lub kliknij aby dodać',
  emptyIcon: ArrowDownTrayIcon,
  validMessage: 'Upuść tutaj',
  invalidMessage: 'Nieprawidłowy typ',
  validIcon: PlusCircleIcon,
  invalidIcon: XCircleIcon,
  showEffects: true,
  variant: 'default'
})

// Emits
interface Emits {
  (e: 'drop', data: DragData, zoneId: string): void
  (e: 'drag-enter', data: DragData, zoneId: string): void
  (e: 'drag-leave', zoneId: string): void
  (e: 'drag-over', data: DragData, zoneId: string): void
}

const emit = defineEmits<Emits>()

// State
const isDragOver = ref(false)
const isDragActive = ref(false)
const dragCounter = ref(0)
const currentDragData = ref<DragData | null>(null)

// Computed
const hasItems = computed(() => {
  // This should be passed from parent or calculated based on slot content
  return false // Placeholder
})

const isDropValid = computed(() => {
  if (!currentDragData.value || props.disabled) return false
  
  // Check if the drag type is accepted
  const isTypeAccepted = props.acceptTypes.includes(currentDragData.value.type)
  
  // Check max items limit (would need to be passed from parent)
  const isUnderLimit = true // Placeholder
  
  return isTypeAccepted && isUnderLimit
})

const zoneClasses = computed(() => {
  const baseClasses = [
    'transition-all duration-300 ease-out',
    'border-2 border-dashed rounded-lg',
    'min-h-[120px] p-4'
  ]
  
  const variantClasses = {
    default: [
      'bg-wfrp-dark/20 border-wfrp-gray-light/50',
      'hover:bg-wfrp-dark/30 hover:border-wfrp-gray-light/70'
    ],
    compact: [
      'bg-wfrp-dark/10 border-wfrp-gray-light/30',
      'min-h-[80px] p-3'
    ],
    minimal: [
      'bg-transparent border-wfrp-gray-light/20',
      'min-h-[60px] p-2'
    ]
  }
  
  const stateClasses = []
  
  if (props.disabled) {
    stateClasses.push('opacity-50 cursor-not-allowed')
  }
  
  return [
    ...baseClasses,
    ...variantClasses[props.variant],
    ...stateClasses
  ]
})

// Methods
const handleDragEnter = (event: DragEvent) => {
  if (props.disabled) return
  
  dragCounter.value++
  
  if (dragCounter.value === 1) {
    isDragOver.value = true
    isDragActive.value = true
    
    const dragData = extractDragData(event)
    currentDragData.value = dragData
    
    emit('drag-enter', dragData, props.zoneId)
  }
}

const handleDragOver = (event: DragEvent) => {
  if (props.disabled) return
  
  const dragData = extractDragData(event)
  emit('drag-over', dragData, props.zoneId)
}

const handleDragLeave = (event: DragEvent) => {
  if (props.disabled) return
  
  dragCounter.value--
  
  if (dragCounter.value === 0) {
    isDragOver.value = false
    isDragActive.value = false
    currentDragData.value = null
    
    emit('drag-leave', props.zoneId)
  }
}

const handleDrop = (event: DragEvent) => {
  if (props.disabled) return
  
  dragCounter.value = 0
  isDragOver.value = false
  isDragActive.value = false
  
  const dragData = extractDragData(event)
  
  if (isDropValid.value && dragData) {
    emit('drop', dragData, props.zoneId)
  }
  
  currentDragData.value = null
}

const extractDragData = (event: DragEvent): DragData => {
  try {
    const jsonData = event.dataTransfer?.getData('application/json')
    if (jsonData) {
      const parsed = JSON.parse(jsonData)
      return {
        type: parsed.type || 'unknown',
        data: parsed.data || parsed,
        source: parsed.source
      }
    }
  } catch (error) {
    console.warn('Failed to parse drag data:', error)
  }
  
  // Fallback to text data
  const textData = event.dataTransfer?.getData('text/plain')
  return {
    type: 'text',
    data: textData,
    source: 'unknown'
  }
}

// Global drag state management
const handleGlobalDragStart = () => {
  isDragActive.value = true
}

const handleGlobalDragEnd = () => {
  isDragActive.value = false
  isDragOver.value = false
  dragCounter.value = 0
  currentDragData.value = null
}

// Lifecycle
onMounted(() => {
  document.addEventListener('dragstart', handleGlobalDragStart)
  document.addEventListener('dragend', handleGlobalDragEnd)
})

onUnmounted(() => {
  document.removeEventListener('dragstart', handleGlobalDragStart)
  document.removeEventListener('dragend', handleGlobalDragEnd)
})
</script>

<style scoped>
.drag-drop-zone {
  @apply relative overflow-hidden;
}

/* Drag States */
.drag-drop-zone.drag-over {
  @apply border-wfrp-gold/60 bg-wfrp-gold/5;
  box-shadow: 0 0 20px rgba(212, 175, 55, 0.2);
}

.drag-drop-zone.drop-valid {
  @apply border-green-400/60 bg-green-400/5;
  box-shadow: 0 0 20px rgba(34, 197, 94, 0.2);
}

.drag-drop-zone.drop-invalid {
  @apply border-red-400/60 bg-red-400/5;
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.2);
}

/* Drop Indicator */
.drop-indicator {
  @apply absolute inset-0 flex flex-col items-center justify-center;
  @apply bg-wfrp-dark/80 backdrop-blur-sm rounded-lg;
  @apply text-center z-10;
}

.drop-indicator.valid {
  @apply text-green-400;
}

.drop-indicator.invalid {
  @apply text-red-400;
}

.drop-icon {
  @apply mb-2;
}

.drop-text {
  @apply text-lg font-semibold;
}

/* Zone Content */
.zone-content {
  @apply h-full flex flex-col;
}

.zone-content.has-items {
  @apply space-y-2;
}

/* Empty State */
.empty-state {
  @apply flex flex-col items-center justify-center h-full text-center;
  @apply text-gray-400;
}

.empty-icon {
  @apply w-12 h-12 mb-3 opacity-50;
}

.empty-text {
  @apply text-base font-medium mb-1;
}

.empty-hint {
  @apply text-sm opacity-75;
}

/* Visual Effects */
.drag-effects {
  @apply absolute inset-0 pointer-events-none;
}

.ripple {
  @apply absolute inset-0 border-2 border-wfrp-gold/30 rounded-lg;
  animation: ripple 2s ease-out infinite;
}

.ripple:nth-child(2) {
  animation-delay: 0.5s;
}

.ripple:nth-child(3) {
  animation-delay: 1s;
}

/* Transitions */
.drop-indicator-enter-active,
.drop-indicator-leave-active {
  transition: all 0.3s ease;
}

.drop-indicator-enter-from,
.drop-indicator-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

/* Animations */
@keyframes ripple {
  0% {
    transform: scale(1);
    opacity: 0.6;
  }
  100% {
    transform: scale(1.05);
    opacity: 0;
  }
}

/* Responsive */
@media (max-width: 640px) {
  .drag-drop-zone {
    @apply min-h-[100px] p-3;
  }
  
  .empty-icon {
    @apply w-8 h-8 mb-2;
  }
  
  .empty-text {
    @apply text-sm;
  }
  
  .empty-hint {
    @apply text-xs;
  }
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .drag-drop-zone,
  .drop-indicator,
  .ripple {
    transition: none !important;
    animation: none !important;
  }
}
</style>
