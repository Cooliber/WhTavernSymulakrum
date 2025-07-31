<template>
  <button
    :class="buttonClasses"
    :disabled="disabled || loading"
    @click="handleClick"
    v-bind="$attrs"
  >
    <div class="flex items-center justify-center space-x-2">
      <!-- Loading spinner -->
      <div v-if="loading" class="spinner"></div>
      
      <!-- Sigmar Icon (left) -->
      <SigmarIcon
        v-if="sigmarIcon && !loading"
        :icon="sigmarIcon"
        size="sm"
        color="current"
        :glowing="variant === 'sigmar'"
        class="mr-1"
      />

      <!-- Icon (left) -->
      <component
        v-if="iconLeft && !loading && !sigmarIcon"
        :is="iconLeft"
        class="w-4 h-4"
      />
      
      <!-- Button text -->
      <span v-if="$slots.default" class="font-medium">
        <slot />
      </span>
      
      <!-- Icon (right) -->
      <component
        v-if="iconRight && !loading"
        :is="iconRight"
        class="w-4 h-4"
      />
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'sigmar'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  disabled?: boolean
  iconLeft?: Component
  iconRight?: Component
  fullWidth?: boolean
  glow?: boolean
  sigmarIcon?: 'comet' | 'hammer' | 'eagle'
  tooltip?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  fullWidth: false,
  glow: false,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const buttonClasses = computed(() => {
  const baseClasses = [
    'relative',
    'inline-flex',
    'items-center',
    'justify-center',
    'font-medium',
    'rounded-lg',
    'transition-all',
    'duration-200',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-offset-2',
    'focus:ring-offset-wfrp-dark',
    'disabled:opacity-50',
    'disabled:cursor-not-allowed',
    'btn-hover-lift',
  ]

  // Size classes
  const sizeClasses = {
    sm: ['px-3', 'py-1.5', 'text-sm'],
    md: ['px-4', 'py-2', 'text-base'],
    lg: ['px-6', 'py-3', 'text-lg'],
  }

  // Variant classes
  const variantClasses = {
    primary: [
      'bg-wfrp-red',
      'text-white',
      'border-2',
      'border-wfrp-red',
      'hover:bg-wfrp-red-light',
      'hover:border-wfrp-red-light',
      'focus:ring-wfrp-red',
      props.glow ? 'glow-red' : '',
    ],
    secondary: [
      'bg-wfrp-gold',
      'text-wfrp-dark',
      'border-2',
      'border-wfrp-gold',
      'hover:bg-wfrp-gold-dark',
      'hover:border-wfrp-gold-dark',
      'focus:ring-wfrp-gold',
      props.glow ? 'glow-gold' : '',
    ],
    danger: [
      'bg-red-600',
      'text-white',
      'border-2',
      'border-red-600',
      'hover:bg-red-700',
      'hover:border-red-700',
      'focus:ring-red-500',
    ],
    ghost: [
      'bg-transparent',
      'text-wfrp-gold',
      'border-2',
      'border-transparent',
      'hover:bg-wfrp-gold',
      'hover:text-wfrp-dark',
      'focus:ring-wfrp-gold',
    ],
    outline: [
      'bg-transparent',
      'text-wfrp-gold',
      'border-2',
      'border-wfrp-gold',
      'hover:bg-wfrp-gold',
      'hover:text-wfrp-dark',
      'focus:ring-wfrp-gold',
    ],
    sigmar: [
      'bg-gradient-to-r',
      'from-wfrp-gold',
      'to-wfrp-red',
      'text-wfrp-dark',
      'border-2',
      'border-wfrp-gold',
      'hover:from-wfrp-red',
      'hover:to-wfrp-gold',
      'hover:shadow-lg',
      'hover:shadow-wfrp-gold/25',
      'focus:ring-wfrp-gold',
      'font-medieval',
      'font-bold',
      'relative',
      'overflow-hidden',
      props.glow ? 'glow-gold' : '',
    ],
  }

  const widthClasses = props.fullWidth ? ['w-full'] : []

  return [
    ...baseClasses,
    ...sizeClasses[props.size],
    ...variantClasses[props.variant],
    ...widthClasses,
  ].filter(Boolean).join(' ')
})

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<style scoped>
.btn-hover-lift:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.spinner {
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top: 2px solid currentColor;
  width: 16px;
  height: 16px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
