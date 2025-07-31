<template>
  <div class="wfrp-loading-spinner" :class="sizeClass">
    <div class="spinner-container">
      <!-- Główny spinner -->
      <div class="spinner-ring">
        <div class="spinner-segment"></div>
        <div class="spinner-segment"></div>
        <div class="spinner-segment"></div>
        <div class="spinner-segment"></div>
      </div>
      
      <!-- Wewnętrzny symbol -->
      <div class="spinner-symbol">
        <div class="hammer-symbol">⚒️</div>
      </div>
    </div>
    
    <!-- Tekst ładowania -->
    <div v-if="showText" class="loading-text">
      <p class="text-wfrp-gold font-medieval">{{ text || t('common.loading') }}</p>
      <div v-if="subtext" class="text-gray-400 text-sm mt-1">{{ subtext }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'

interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  text?: string
  subtext?: string
  showText?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  showText: true
})

const { t } = useI18n()

const sizeClass = computed(() => {
  const sizes = {
    sm: 'spinner-sm',
    md: 'spinner-md', 
    lg: 'spinner-lg',
    xl: 'spinner-xl'
  }
  return sizes[props.size]
})
</script>

<style scoped>
.wfrp-loading-spinner {
  @apply flex flex-col items-center justify-center;
}

.spinner-container {
  @apply relative;
}

.spinner-ring {
  @apply relative;
  animation: spin 2s linear infinite;
}

.spinner-segment {
  @apply absolute border-4 border-transparent rounded-full;
  border-top-color: #ffd700;
  border-right-color: #ffd700;
}

.spinner-segment:nth-child(1) {
  animation: spin 1.5s linear infinite;
}

.spinner-segment:nth-child(2) {
  animation: spin 2s linear infinite reverse;
  animation-delay: -0.5s;
  border-top-color: #b8860b;
  border-right-color: #b8860b;
}

.spinner-segment:nth-child(3) {
  animation: spin 2.5s linear infinite;
  animation-delay: -1s;
  border-top-color: #daa520;
  border-right-color: #daa520;
}

.spinner-segment:nth-child(4) {
  animation: spin 3s linear infinite reverse;
  animation-delay: -1.5s;
  border-top-color: #ffd700;
  border-right-color: #ffd700;
  opacity: 0.5;
}

.spinner-symbol {
  @apply absolute inset-0 flex items-center justify-center;
}

.hammer-symbol {
  @apply text-wfrp-gold;
  animation: pulse 2s ease-in-out infinite;
}

.loading-text {
  @apply mt-4 text-center;
}

/* Rozmiary */
.spinner-sm .spinner-segment {
  @apply w-6 h-6;
}

.spinner-sm .hammer-symbol {
  @apply text-sm;
}

.spinner-md .spinner-segment {
  @apply w-12 h-12;
}

.spinner-md .hammer-symbol {
  @apply text-lg;
}

.spinner-lg .spinner-segment {
  @apply w-16 h-16;
}

.spinner-lg .hammer-symbol {
  @apply text-xl;
}

.spinner-xl .spinner-segment {
  @apply w-24 h-24;
}

.spinner-xl .hammer-symbol {
  @apply text-2xl;
}

/* Animacje */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% { 
    opacity: 1;
    transform: scale(1);
  }
  50% { 
    opacity: 0.7;
    transform: scale(1.1);
  }
}

/* Responsywność */
@media (max-width: 768px) {
  .spinner-lg .spinner-segment {
    @apply w-12 h-12;
  }
  
  .spinner-xl .spinner-segment {
    @apply w-16 h-16;
  }
}
</style>
