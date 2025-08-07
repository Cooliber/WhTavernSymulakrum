<template>
  <div
    class="tooltip-container"
    @mouseenter="showTooltip"
    @mouseleave="hideTooltip"
    @focus="showTooltip"
    @blur="hideTooltip"
  >
    <!-- Trigger Element -->
    <slot />
    
    <!-- Tooltip -->
    <Teleport to="body">
      <Transition name="tooltip">
        <div
          v-if="isVisible"
          ref="tooltipRef"
          class="tooltip"
          :class="[
            `tooltip-${position}`,
            sizeClass,
            themeClass
          ]"
          :style="tooltipStyle"
          role="tooltip"
          :aria-describedby="tooltipId"
        >
          <!-- Tooltip Arrow -->
          <div class="tooltip-arrow" :class="`arrow-${position}`"></div>
          
          <!-- Tooltip Content -->
          <div class="tooltip-content">
            <!-- Icon -->
            <component
              v-if="icon"
              :is="icon"
              class="tooltip-icon"
            />
            
            <!-- Title -->
            <div v-if="title" class="tooltip-title">
              {{ title }}
            </div>
            
            <!-- Main Content -->
            <div class="tooltip-text">
              <slot name="content">
                {{ content }}
              </slot>
            </div>
            
            <!-- Keyboard Shortcut -->
            <div v-if="shortcut" class="tooltip-shortcut">
              <kbd
                v-for="key in shortcutKeys"
                :key="key"
                class="tooltip-key"
              >
                {{ key }}
              </kbd>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'

// Types
type TooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'auto'
type TooltipSize = 'sm' | 'md' | 'lg'
type TooltipTheme = 'dark' | 'light' | 'warhammer'

// Props
interface Props {
  content?: string
  title?: string
  position?: TooltipPosition
  size?: TooltipSize
  theme?: TooltipTheme
  delay?: number
  icon?: any
  shortcut?: string
  disabled?: boolean
  maxWidth?: string
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  position: 'auto',
  size: 'md',
  theme: 'warhammer',
  delay: 500,
  disabled: false,
  maxWidth: '200px'
})

// State
const isVisible = ref(false)
const tooltipRef = ref<HTMLElement>()
const triggerRef = ref<HTMLElement>()
const showTimeout = ref<number>()
const hideTimeout = ref<number>()
const tooltipId = ref(`tooltip-${Math.random().toString(36).substr(2, 9)}`)
const actualPosition = ref<TooltipPosition>('top')
const tooltipStyle = ref({})

// Computed
const sizeClass = computed(() => {
  const sizes = {
    sm: 'tooltip-sm',
    md: 'tooltip-md',
    lg: 'tooltip-lg'
  }
  return sizes[props.size]
})

const themeClass = computed(() => {
  const themes = {
    dark: 'tooltip-dark',
    light: 'tooltip-light',
    warhammer: 'tooltip-warhammer'
  }
  return themes[props.theme]
})

const shortcutKeys = computed(() => {
  if (!props.shortcut) return []
  return props.shortcut.split('+').map(key => key.trim())
})

// Methods
const showTooltip = () => {
  if (props.disabled || !props.content) return
  
  clearTimeout(hideTimeout.value)
  
  showTimeout.value = setTimeout(() => {
    isVisible.value = true
    nextTick(() => {
      updatePosition()
    })
  }, props.delay)
}

const hideTooltip = () => {
  clearTimeout(showTimeout.value)
  
  hideTimeout.value = setTimeout(() => {
    isVisible.value = false
  }, 100)
}

const updatePosition = () => {
  if (!tooltipRef.value || !triggerRef.value) return
  
  const trigger = triggerRef.value.getBoundingClientRect()
  const tooltip = tooltipRef.value.getBoundingClientRect()
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight
  }
  
  let position = props.position
  
  // Auto-position logic
  if (position === 'auto') {
    const spaceTop = trigger.top
    const spaceBottom = viewport.height - trigger.bottom
    const spaceLeft = trigger.left
    const spaceRight = viewport.width - trigger.right
    
    if (spaceTop > tooltip.height + 10) {
      position = 'top'
    } else if (spaceBottom > tooltip.height + 10) {
      position = 'bottom'
    } else if (spaceRight > tooltip.width + 10) {
      position = 'right'
    } else if (spaceLeft > tooltip.width + 10) {
      position = 'left'
    } else {
      position = 'top' // fallback
    }
  }
  
  actualPosition.value = position
  
  // Calculate position
  let top = 0
  let left = 0
  
  switch (position) {
    case 'top':
      top = trigger.top - tooltip.height - 8
      left = trigger.left + (trigger.width - tooltip.width) / 2
      break
    case 'bottom':
      top = trigger.bottom + 8
      left = trigger.left + (trigger.width - tooltip.width) / 2
      break
    case 'left':
      top = trigger.top + (trigger.height - tooltip.height) / 2
      left = trigger.left - tooltip.width - 8
      break
    case 'right':
      top = trigger.top + (trigger.height - tooltip.height) / 2
      left = trigger.right + 8
      break
  }
  
  // Ensure tooltip stays within viewport
  left = Math.max(8, Math.min(left, viewport.width - tooltip.width - 8))
  top = Math.max(8, Math.min(top, viewport.height - tooltip.height - 8))
  
  tooltipStyle.value = {
    position: 'fixed',
    top: `${top}px`,
    left: `${left}px`,
    maxWidth: props.maxWidth,
    zIndex: 9999
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isVisible.value) {
    hideTooltip()
  }
}

// Lifecycle
onMounted(() => {
  // Find the trigger element (first child)
  const container = document.querySelector('.tooltip-container')
  if (container) {
    triggerRef.value = container.firstElementChild as HTMLElement
  }
  
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', hideTooltip, true)
  window.addEventListener('resize', hideTooltip)
})

onUnmounted(() => {
  clearTimeout(showTimeout.value)
  clearTimeout(hideTimeout.value)
  document.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', hideTooltip, true)
  window.removeEventListener('resize', hideTooltip)
})
</script>

<style scoped>
.tooltip-container {
  @apply inline-block;
}

.tooltip {
  @apply absolute z-50 px-3 py-2 text-sm rounded-lg shadow-lg pointer-events-none;
  font-family: 'Inter', sans-serif;
}

/* Sizes */
.tooltip-sm {
  @apply px-2 py-1 text-xs;
}

.tooltip-md {
  @apply px-3 py-2 text-sm;
}

.tooltip-lg {
  @apply px-4 py-3 text-base;
}

/* Themes */
.tooltip-dark {
  @apply bg-gray-900 text-white border border-gray-700;
}

.tooltip-light {
  @apply bg-white text-gray-900 border border-gray-200;
}

.tooltip-warhammer {
  @apply bg-wfrp-dark text-gray-100 border border-wfrp-gold/30;
  background: linear-gradient(135deg, rgba(31, 41, 55, 0.95) 0%, rgba(17, 24, 39, 0.95) 100%);
  backdrop-filter: blur(8px);
}

/* Content */
.tooltip-content {
  @apply flex flex-col space-y-1;
}

.tooltip-icon {
  @apply w-4 h-4 text-wfrp-gold mb-1;
}

.tooltip-title {
  @apply font-semibold text-wfrp-gold text-xs uppercase tracking-wide;
}

.tooltip-text {
  @apply leading-relaxed;
}

.tooltip-shortcut {
  @apply flex items-center space-x-1 mt-2 pt-2 border-t border-wfrp-gray-light/20;
}

.tooltip-key {
  @apply px-1.5 py-0.5 text-xs bg-wfrp-gray/50 text-gray-300 rounded border border-wfrp-gray-light/30 font-mono;
}

/* Arrows */
.tooltip-arrow {
  @apply absolute w-2 h-2 transform rotate-45;
}

.tooltip-warhammer .tooltip-arrow {
  @apply bg-wfrp-dark border-l border-t border-wfrp-gold/30;
}

.tooltip-dark .tooltip-arrow {
  @apply bg-gray-900 border-l border-t border-gray-700;
}

.tooltip-light .tooltip-arrow {
  @apply bg-white border-l border-t border-gray-200;
}

/* Arrow positions */
.arrow-top {
  @apply -bottom-1 left-1/2 transform -translate-x-1/2;
}

.arrow-bottom {
  @apply -top-1 left-1/2 transform -translate-x-1/2;
}

.arrow-left {
  @apply -right-1 top-1/2 transform -translate-y-1/2;
}

.arrow-right {
  @apply -left-1 top-1/2 transform -translate-y-1/2;
}

/* Transitions */
.tooltip-enter-active,
.tooltip-leave-active {
  transition: all 0.2s ease;
}

.tooltip-enter-from,
.tooltip-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-5px);
}

.tooltip-enter-to,
.tooltip-leave-from {
  opacity: 1;
  transform: scale(1) translateY(0);
}

/* Responsive */
@media (max-width: 640px) {
  .tooltip {
    @apply max-w-xs text-xs;
  }
  
  .tooltip-lg {
    @apply px-3 py-2 text-sm;
  }
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .tooltip-enter-active,
  .tooltip-leave-active {
    transition: none;
  }
}

/* High contrast mode */
@media (prefers-contrast: high) {
  .tooltip-warhammer {
    @apply bg-black text-white border-white;
  }
}
</style>
