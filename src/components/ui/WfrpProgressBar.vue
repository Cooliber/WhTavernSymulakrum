<template>
  <div class="w-full">
    <!-- Label -->
    <div v-if="label || showPercentage" class="flex items-center justify-between mb-2">
      <span v-if="label" class="text-sm font-medium text-gray-300">
        {{ label }}
      </span>
      <span v-if="showPercentage" class="text-sm text-wfrp-gold font-medieval">
        {{ Math.round(percentage) }}%
      </span>
    </div>
    
    <!-- Progress bar container -->
    <div 
      :class="[
        'relative overflow-hidden rounded-full',
        sizeClasses,
        backgroundClasses
      ]"
    >
      <!-- Background pattern -->
      <div v-if="showPattern" class="absolute inset-0 opacity-10">
        <div class="w-full h-full bg-repeat-x" :style="patternStyle"></div>
      </div>
      
      <!-- Progress fill -->
      <div
        :class="[
          'h-full transition-all duration-500 ease-out relative overflow-hidden',
          fillClasses
        ]"
        :style="{ width: `${Math.min(100, Math.max(0, percentage))}%` }"
      >
        <!-- Shimmer effect -->
        <div 
          v-if="animated"
          class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"
        ></div>
        
        <!-- Sigmar blessing -->
        <div v-if="sigmarBlessing" class="absolute inset-0 flex items-center justify-center">
          <SigmarIcon 
            icon="comet" 
            size="xs" 
            color="current" 
            :glowing="true"
            class="opacity-30"
          />
        </div>
      </div>
      
      <!-- Glow effect -->
      <div 
        v-if="glowing"
        class="absolute inset-0 rounded-full"
        :style="{ 
          boxShadow: `inset 0 0 10px ${glowColor}, 0 0 10px ${glowColor}`,
          opacity: 0.6
        }"
      ></div>
    </div>
    
    <!-- Status text -->
    <div v-if="status" class="mt-2 text-xs text-gray-400 text-center">
      {{ status }}
    </div>
    
    <!-- Steps indicator -->
    <div v-if="steps && steps.length > 0" class="mt-3">
      <div class="flex items-center justify-between text-xs">
        <div
          v-for="(step, index) in steps"
          :key="index"
          :class="[
            'flex items-center space-x-1',
            index <= currentStep ? 'text-wfrp-gold' : 'text-gray-500'
          ]"
        >
          <div 
            :class="[
              'w-2 h-2 rounded-full',
              index < currentStep ? 'bg-wfrp-gold' : 
              index === currentStep ? 'bg-wfrp-gold animate-pulse' : 
              'bg-gray-600'
            ]"
          ></div>
          <span>{{ step }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface Props {
  value: number
  max?: number
  label?: string
  status?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'sigmar'
  animated?: boolean
  glowing?: boolean
  showPercentage?: boolean
  showPattern?: boolean
  sigmarBlessing?: boolean
  steps?: string[]
  currentStep?: number
}

const props = withDefaults(defineProps<Props>(), {
  max: 100,
  size: 'md',
  variant: 'default',
  animated: true,
  glowing: false,
  showPercentage: true,
  showPattern: false,
  sigmarBlessing: false,
  currentStep: 0,
})

const percentage = computed(() => {
  return (props.value / props.max) * 100
})

const sizeClasses = computed(() => {
  const sizes = {
    xs: 'h-1',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  }
  return sizes[props.size]
})

const backgroundClasses = computed(() => {
  return 'bg-wfrp-dark border border-gray-700'
})

const fillClasses = computed(() => {
  const variants = {
    default: 'bg-gradient-to-r from-blue-500 to-blue-600',
    success: 'bg-gradient-to-r from-green-500 to-green-600',
    warning: 'bg-gradient-to-r from-yellow-500 to-yellow-600',
    danger: 'bg-gradient-to-r from-red-500 to-red-600',
    sigmar: 'bg-gradient-to-r from-wfrp-gold to-wfrp-red',
  }
  return variants[props.variant]
})

const glowColor = computed(() => {
  const colors = {
    default: '#3b82f6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    sigmar: '#d4af37',
  }
  return colors[props.variant]
})

const patternStyle = computed(() => {
  // Simple diagonal stripes pattern
  return {
    backgroundImage: `repeating-linear-gradient(
      45deg,
      transparent,
      transparent 4px,
      rgba(255,255,255,0.1) 4px,
      rgba(255,255,255,0.1) 8px
    )`
  }
})
</script>

<style scoped>
@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.animate-shimmer {
  animation: shimmer 2s infinite;
}
</style>
