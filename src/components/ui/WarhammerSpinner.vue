<template>
  <div class="warhammer-spinner" :class="sizeClasses">
    <!-- Hammer Spinner -->
    <div v-if="type === 'hammer'" class="hammer-spinner">
      <div class="hammer-head"></div>
      <div class="hammer-handle"></div>
      <div class="sparks">
        <div class="spark" v-for="i in 6" :key="i"></div>
      </div>
    </div>

    <!-- Sigmar Comet -->
    <div v-else-if="type === 'comet'" class="comet-spinner">
      <div class="comet-body">
        <div class="comet-tail"></div>
        ⭐
      </div>
    </div>

    <!-- Shield Spinner -->
    <div v-else-if="type === 'shield'" class="shield-spinner">
      <div class="shield-outer">
        <div class="shield-inner">
          <div class="shield-emblem">⚔️</div>
        </div>
      </div>
    </div>

    <!-- Dice Spinner -->
    <div v-else-if="type === 'dice'" class="dice-spinner">
      <div class="dice-face">
        <div class="dice-dots">
          <div class="dot" v-for="i in currentDots" :key="i"></div>
        </div>
      </div>
    </div>

    <!-- Rune Circle -->
    <div v-else-if="type === 'runes'" class="rune-spinner">
      <div class="rune-circle">
        <div class="rune" v-for="(rune, index) in runes" :key="index" :style="{ '--delay': index * 0.1 + 's' }">
          {{ rune }}
        </div>
      </div>
    </div>

    <!-- Default Gear Spinner -->
    <div v-else class="gear-spinner">
      <div class="gear-outer">
        <div class="gear-inner"></div>
      </div>
    </div>

    <!-- Loading Text -->
    <div v-if="showText" class="spinner-text">
      {{ loadingText }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

// Props
interface Props {
  type?: 'hammer' | 'comet' | 'shield' | 'dice' | 'runes' | 'gear'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  text?: string
  color?: 'gold' | 'silver' | 'bronze' | 'red' | 'blue'
}

const props = withDefaults(defineProps<Props>(), {
  type: 'gear',
  size: 'md',
  showText: false,
  text: '',
  color: 'gold'
})

// State
const currentDots = ref(1)
const diceInterval = ref<number>()

// Computed
const sizeClasses = computed(() => {
  const sizes = {
    xs: 'w-4 h-4 text-xs',
    sm: 'w-6 h-6 text-sm',
    md: 'w-8 h-8 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl'
  }
  return sizes[props.size]
})

const loadingText = computed(() => {
  if (props.text) return props.text
  
  const texts = [
    'Sigmar błogosławi...',
    'Ładowanie...',
    'Przygotowywanie...',
    'Wzywanie duchów...',
    'Mieszanie eliksirów...',
    'Ostrzenie mieczy...',
    'Czytanie run...',
    'Sprawdzanie map...'
  ]
  
  return texts[Math.floor(Math.random() * texts.length)]
})

const runes = computed(() => [
  '᚛', '᚜', 'ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ'
])

// Methods
const startDiceAnimation = () => {
  diceInterval.value = setInterval(() => {
    currentDots.value = Math.floor(Math.random() * 6) + 1
  }, 500)
}

const stopDiceAnimation = () => {
  if (diceInterval.value) {
    clearInterval(diceInterval.value)
  }
}

// Lifecycle
onMounted(() => {
  if (props.type === 'dice') {
    startDiceAnimation()
  }
})

onUnmounted(() => {
  stopDiceAnimation()
})
</script>

<style scoped>
.warhammer-spinner {
  @apply flex flex-col items-center justify-center;
}

/* Hammer Spinner */
.hammer-spinner {
  @apply relative;
  animation: hammer-swing 1.5s ease-in-out infinite;
}

.hammer-head {
  @apply w-6 h-4 bg-gradient-to-r from-gray-400 to-gray-600 rounded-t-lg;
  position: relative;
}

.hammer-handle {
  @apply w-1 h-8 bg-gradient-to-b from-amber-700 to-amber-900 mx-auto;
}

.sparks {
  @apply absolute top-0 left-1/2 transform -translate-x-1/2;
}

.spark {
  @apply absolute w-1 h-1 bg-wfrp-gold rounded-full;
  animation: spark-fly 1.5s ease-out infinite;
}

.spark:nth-child(1) { --delay: 0s; --angle: -30deg; }
.spark:nth-child(2) { --delay: 0.1s; --angle: -15deg; }
.spark:nth-child(3) { --delay: 0.2s; --angle: 0deg; }
.spark:nth-child(4) { --delay: 0.3s; --angle: 15deg; }
.spark:nth-child(5) { --delay: 0.4s; --angle: 30deg; }
.spark:nth-child(6) { --delay: 0.5s; --angle: 45deg; }

/* Comet Spinner */
.comet-spinner {
  @apply relative;
}

.comet-body {
  @apply text-2xl;
  animation: comet-orbit 2s linear infinite;
}

.comet-tail {
  @apply absolute top-1/2 left-full w-8 h-0.5 bg-gradient-to-r from-wfrp-gold to-transparent;
  transform: translateY(-50%);
  animation: comet-tail 2s linear infinite;
}

/* Shield Spinner */
.shield-spinner {
  @apply relative;
}

.shield-outer {
  @apply w-12 h-14 bg-gradient-to-b from-gray-300 to-gray-600 rounded-t-full;
  clip-path: polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%);
  animation: shield-glow 2s ease-in-out infinite alternate;
}

.shield-inner {
  @apply absolute inset-1 bg-gradient-to-b from-wfrp-gold to-yellow-600 rounded-t-full flex items-center justify-center;
  clip-path: polygon(0 0, 100% 0, 100% 70%, 50% 100%, 0 70%);
}

.shield-emblem {
  @apply text-lg;
  animation: emblem-pulse 1s ease-in-out infinite alternate;
}

/* Dice Spinner */
.dice-spinner {
  @apply relative;
}

.dice-face {
  @apply w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-300 rounded-lg border-2 border-gray-400 flex items-center justify-center;
  animation: dice-roll 0.5s ease-in-out infinite;
}

.dice-dots {
  @apply grid gap-1;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
}

.dot {
  @apply w-1.5 h-1.5 bg-gray-800 rounded-full;
}

/* Rune Spinner */
.rune-spinner {
  @apply relative;
}

.rune-circle {
  @apply relative w-16 h-16;
}

.rune {
  @apply absolute text-wfrp-gold text-lg font-bold;
  animation: rune-glow 2s ease-in-out infinite;
  animation-delay: var(--delay);
}

.rune:nth-child(1) { top: 0; left: 50%; transform: translateX(-50%); }
.rune:nth-child(2) { top: 15%; right: 15%; }
.rune:nth-child(3) { top: 50%; right: 0; transform: translateY(-50%); }
.rune:nth-child(4) { bottom: 15%; right: 15%; }
.rune:nth-child(5) { bottom: 0; left: 50%; transform: translateX(-50%); }
.rune:nth-child(6) { bottom: 15%; left: 15%; }
.rune:nth-child(7) { top: 50%; left: 0; transform: translateY(-50%); }
.rune:nth-child(8) { top: 15%; left: 15%; }

/* Gear Spinner */
.gear-spinner {
  @apply relative;
}

.gear-outer {
  @apply w-12 h-12 border-4 border-wfrp-gold border-t-transparent rounded-full;
  animation: gear-spin 1s linear infinite;
}

.gear-inner {
  @apply absolute inset-2 border-2 border-wfrp-gold/50 border-b-transparent rounded-full;
  animation: gear-spin-reverse 1.5s linear infinite;
}

/* Spinner Text */
.spinner-text {
  @apply mt-2 text-sm text-gray-400 font-medieval;
  animation: text-fade 2s ease-in-out infinite alternate;
}

/* Animations */
@keyframes hammer-swing {
  0%, 100% { transform: rotate(-15deg); }
  50% { transform: rotate(15deg); }
}

@keyframes spark-fly {
  0% {
    opacity: 1;
    transform: rotate(var(--angle)) translateY(0);
  }
  100% {
    opacity: 0;
    transform: rotate(var(--angle)) translateY(-20px);
  }
}

@keyframes comet-orbit {
  0% { transform: rotate(0deg) translateX(20px) rotate(0deg); }
  100% { transform: rotate(360deg) translateX(20px) rotate(-360deg); }
}

@keyframes comet-tail {
  0%, 100% { opacity: 0.8; width: 8px; }
  50% { opacity: 0.4; width: 12px; }
}

@keyframes shield-glow {
  0% { box-shadow: 0 0 5px rgba(212, 175, 55, 0.5); }
  100% { box-shadow: 0 0 20px rgba(212, 175, 55, 0.8); }
}

@keyframes emblem-pulse {
  0% { transform: scale(1); }
  100% { transform: scale(1.1); }
}

@keyframes dice-roll {
  0%, 100% { transform: rotateX(0deg) rotateY(0deg); }
  25% { transform: rotateX(90deg) rotateY(0deg); }
  50% { transform: rotateX(90deg) rotateY(90deg); }
  75% { transform: rotateX(0deg) rotateY(90deg); }
}

@keyframes rune-glow {
  0%, 100% { 
    opacity: 0.3; 
    transform: scale(1);
    text-shadow: 0 0 5px currentColor;
  }
  50% { 
    opacity: 1; 
    transform: scale(1.2);
    text-shadow: 0 0 15px currentColor;
  }
}

@keyframes gear-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes gear-spin-reverse {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(-360deg); }
}

@keyframes text-fade {
  0% { opacity: 0.5; }
  100% { opacity: 1; }
}

/* Dice Dot Patterns */
.dice-dots:has(.dot:nth-child(1)) {
  grid-template-areas: ". . ." ". dot ." ". . .";
}

.dice-dots .dot:nth-child(1) { grid-area: dot; }

/* Responsive adjustments */
@media (max-width: 640px) {
  .warhammer-spinner {
    @apply scale-75;
  }
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .warhammer-spinner * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}
</style>
