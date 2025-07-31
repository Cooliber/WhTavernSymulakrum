<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click="handleBackdropClick"
      >
        <!-- Backdrop with Sigmar's blessing -->
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm">
          <!-- Floating Sigmar icons -->
          <div
            v-for="i in 3"
            :key="i"
            class="absolute opacity-5 animate-float"
            :style="getFloatingIconStyle(i)"
          >
            <SigmarIcon
              :icon="getRandomIcon()"
              size="2xl"
              color="gold"
              :spinning="true"
            />
          </div>
        </div>
        
        <!-- Modal container -->
        <Transition
          enter-active-class="transition-all duration-300"
          enter-from-class="opacity-0 scale-95 translate-y-4"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-300"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-4"
        >
          <div
            v-if="modelValue"
            :class="modalClasses"
            @click.stop
          >
            <!-- Header -->
            <div v-if="$slots.header || title || closable" class="modal-header">
              <div class="flex items-center justify-between">
                <div class="flex-1">
                  <slot name="header">
                    <h2 v-if="title" class="text-xl font-medieval font-semibold text-wfrp-gold">
                      {{ title }}
                    </h2>
                  </slot>
                </div>
                
                <WfrpButton
                  v-if="closable"
                  variant="ghost"
                  size="sm"
                  @click="close"
                  class="ml-4 !p-1"
                >
                  <XMarkIcon class="w-5 h-5" />
                </WfrpButton>
              </div>
            </div>

            <!-- Content -->
            <div class="modal-content">
              <slot />
            </div>

            <!-- Footer -->
            <div v-if="$slots.footer" class="modal-footer">
              <slot name="footer" />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, watch } from 'vue'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import WfrpButton from './WfrpButton.vue'
import SigmarIcon from './SigmarIcon.vue'

interface Props {
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  closable?: boolean
  closeOnBackdrop?: boolean
  persistent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  closable: true,
  closeOnBackdrop: true,
  persistent: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  close: []
  open: []
}>()

const modalClasses = computed(() => {
  const baseClasses = [
    'relative',
    'bg-wfrp-gray',
    'border',
    'border-wfrp-gray-light',
    'rounded-lg',
    'shadow-2xl',
    'max-h-[90vh]',
    'overflow-hidden',
    'flex',
    'flex-col',
    'glow-gold',
  ]

  const sizeClasses = {
    sm: ['w-full', 'max-w-md'],
    md: ['w-full', 'max-w-lg'],
    lg: ['w-full', 'max-w-2xl'],
    xl: ['w-full', 'max-w-4xl'],
    full: ['w-full', 'h-full', 'max-w-none', 'max-h-none', 'rounded-none'],
  }

  return [
    ...baseClasses,
    ...sizeClasses[props.size],
  ].join(' ')
})

const close = () => {
  if (!props.persistent) {
    emit('update:modelValue', false)
    emit('close')
  }
}

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) {
    close()
  }
}

const handleEscapeKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.modelValue && props.closable) {
    close()
  }
}

// Watch for modal open/close to manage body scroll
watch(() => props.modelValue, (isOpen) => {
  if (isOpen) {
    document.body.style.overflow = 'hidden'
    emit('open')
  } else {
    document.body.style.overflow = ''
  }
})

onMounted(() => {
  document.addEventListener('keydown', handleEscapeKey)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscapeKey)
  document.body.style.overflow = ''
})

const getFloatingIconStyle = (index: number) => {
  const positions = [
    { top: '10%', left: '10%' },
    { top: '20%', right: '15%' },
    { bottom: '15%', left: '20%' },
  ]

  return {
    ...positions[index - 1],
    animationDelay: `${index * 0.5}s`,
    animationDuration: '8s',
  }
}

const getRandomIcon = () => {
  const icons = ['comet', 'hammer', 'eagle'] as const
  return icons[Math.floor(Math.random() * icons.length)]
}
</script>

<style scoped>
.modal-header {
  @apply px-6 py-4 border-b border-wfrp-gray-light;
}

.modal-content {
  @apply flex-1 px-6 py-4 overflow-y-auto;
}

.modal-footer {
  @apply px-6 py-4 border-t border-wfrp-gray-light bg-wfrp-gray bg-opacity-50;
}

/* Custom scrollbar for modal content */
.modal-content::-webkit-scrollbar {
  width: 6px;
}

.modal-content::-webkit-scrollbar-track {
  background: var(--wfrp-surface);
}

.modal-content::-webkit-scrollbar-thumb {
  background: var(--wfrp-primary);
  border-radius: 3px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: #a52a2a;
}

/* Floating animation for background icons */
@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

.animate-float {
  animation: float 8s ease-in-out infinite;
}
</style>
