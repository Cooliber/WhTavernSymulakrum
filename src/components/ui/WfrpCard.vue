<template>
  <div
    :class="cardClasses"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- Card header -->
    <div v-if="$slots.header || title" class="card-header">
      <slot name="header">
        <h3 v-if="title" class="text-lg font-medieval font-semibold text-wfrp-gold">
          {{ title }}
        </h3>
      </slot>
    </div>

    <!-- Card content -->
    <div class="card-content">
      <slot />
    </div>

    <!-- Card footer -->
    <div v-if="$slots.footer" class="card-footer">
      <slot name="footer" />
    </div>

    <!-- Glow overlay for hover effect -->
    <div
      v-if="glowOnHover"
      class="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 pointer-events-none"
      :class="glowClass"
      ref="glowOverlay"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Props {
  title?: string
  variant?: 'default' | 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  shadow?: boolean
  border?: boolean
  hover?: boolean
  glowOnHover?: boolean
  clickable?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  padding: 'md',
  shadow: true,
  border: true,
  hover: true,
  glowOnHover: false,
  clickable: false,
  loading: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const glowOverlay = ref<HTMLElement>()
const isHovered = ref(false)

const cardClasses = computed(() => {
  const baseClasses = [
    'relative',
    'rounded-lg',
    'transition-all',
    'duration-300',
    'animate-fade-in',
  ]

  // Background and border classes
  const variantClasses = {
    default: [
      'bg-wfrp-gray',
      props.border ? 'border border-wfrp-gray-light' : '',
    ],
    primary: [
      'bg-wfrp-red',
      'bg-opacity-10',
      props.border ? 'border border-wfrp-red' : '',
    ],
    secondary: [
      'bg-wfrp-gold',
      'bg-opacity-10',
      props.border ? 'border border-wfrp-gold' : '',
    ],
    danger: [
      'bg-red-600',
      'bg-opacity-10',
      props.border ? 'border border-red-600' : '',
    ],
  }

  // Padding classes
  const paddingClasses = {
    none: [],
    sm: ['p-3'],
    md: ['p-4'],
    lg: ['p-6'],
  }

  // Shadow classes
  const shadowClasses = props.shadow ? ['shadow-lg', 'shadow-black/20'] : []

  // Hover classes
  const hoverClasses = props.hover ? ['card-hover'] : []

  // Clickable classes
  const clickableClasses = props.clickable ? ['cursor-pointer'] : []

  // Loading classes
  const loadingClasses = props.loading ? ['animate-pulse'] : []

  return [
    ...baseClasses,
    ...variantClasses[props.variant],
    ...paddingClasses[props.padding],
    ...shadowClasses,
    ...hoverClasses,
    ...clickableClasses,
    ...loadingClasses,
  ].filter(Boolean).join(' ')
})

const glowClass = computed(() => {
  const glowClasses = {
    default: 'bg-gradient-to-r from-wfrp-gold/20 to-wfrp-red/20',
    primary: 'bg-wfrp-red/20',
    secondary: 'bg-wfrp-gold/20',
    danger: 'bg-red-600/20',
  }
  return glowClasses[props.variant]
})

const handleMouseEnter = () => {
  isHovered.value = true
  if (props.glowOnHover && glowOverlay.value) {
    glowOverlay.value.style.opacity = '1'
  }
}

const handleMouseLeave = () => {
  isHovered.value = false
  if (props.glowOnHover && glowOverlay.value) {
    glowOverlay.value.style.opacity = '0'
  }
}
</script>

<style scoped>
.card-header {
  @apply mb-4 pb-2 border-b border-wfrp-gray-light;
}

.card-content {
  @apply flex-1;
}

.card-footer {
  @apply mt-4 pt-4 border-t border-wfrp-gray-light;
}

.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

/* Loading skeleton animation */
.animate-pulse .card-content {
  @apply bg-gradient-to-r from-wfrp-gray via-wfrp-gray-light to-wfrp-gray bg-[length:200%_100%];
  animation: shimmer 2s infinite;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* Fade in animation */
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

.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}
</style>
