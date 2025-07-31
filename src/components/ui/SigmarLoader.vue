<template>
  <div class="flex flex-col items-center justify-center space-y-4">
    <!-- Main loader animation -->
    <div class="relative">
      <!-- Outer ring with comet trail -->
      <div class="w-16 h-16 relative">
        <div class="absolute inset-0 rounded-full border-2 border-wfrp-gold/30"></div>
        <div 
          class="absolute inset-0 rounded-full border-2 border-transparent border-t-wfrp-gold border-r-wfrp-gold animate-spin"
          style="animation-duration: 2s;"
        ></div>
        
        <!-- Center Sigmar icon -->
        <div class="absolute inset-0 flex items-center justify-center">
          <SigmarIcon 
            :icon="iconType" 
            size="lg" 
            color="gold" 
            :spinning="spinning"
            :glowing="true"
            class="animate-pulse"
          />
        </div>
        
        <!-- Floating particles -->
        <div 
          v-for="i in 6" 
          :key="i"
          class="absolute w-1 h-1 bg-wfrp-gold rounded-full animate-ping"
          :style="getParticleStyle(i)"
        ></div>
      </div>
    </div>
    
    <!-- Loading text with typewriter effect -->
    <div class="text-center">
      <p class="text-wfrp-gold font-medieval text-lg mb-2">
        {{ displayText }}
        <span class="animate-pulse">|</span>
      </p>
      <p v-if="subtitle" class="text-gray-400 text-sm">
        {{ subtitle }}
      </p>
    </div>
    
    <!-- Progress bar (optional) -->
    <div v-if="showProgress" class="w-64 bg-wfrp-dark rounded-full h-2 overflow-hidden">
      <div 
        class="h-full bg-gradient-to-r from-wfrp-gold to-wfrp-red transition-all duration-300 ease-out relative"
        :style="{ width: `${progress}%` }"
      >
        <!-- Shimmer effect -->
        <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
      </div>
    </div>
    
    <!-- Blessing text -->
    <div v-if="showBlessing" class="text-center mt-4 opacity-70">
      <p class="text-wfrp-gold text-xs font-medieval italic">
        "{{ currentBlessing }}"
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface Props {
  text?: string
  subtitle?: string
  iconType?: 'comet' | 'hammer' | 'eagle'
  spinning?: boolean
  showProgress?: boolean
  progress?: number
  showBlessing?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  text: 'Ładowanie...',
  iconType: 'comet',
  spinning: false,
  showProgress: false,
  progress: 0,
  showBlessing: true,
  size: 'md',
})

const displayText = ref('')
const currentCharIndex = ref(0)
const currentBlessing = ref('')

const blessings = [
  'Niech Sigmar błogosławi wasze przygody',
  'Dwuogoniasta kometa prowadzi nas',
  'Ghal Maraz chroni wiernych',
  'W jedności siła Imperium',
  'Chaos nie pokona prawdziwej wiary',
  'Młot sprawiedliwości uderza',
]

// Typewriter effect
const typewriterEffect = () => {
  if (currentCharIndex.value < props.text.length) {
    displayText.value = props.text.slice(0, currentCharIndex.value + 1)
    currentCharIndex.value++
  } else {
    // Reset and start over
    setTimeout(() => {
      currentCharIndex.value = 0
      displayText.value = ''
    }, 2000)
  }
}

// Particle positioning
const getParticleStyle = (index: number) => {
  const angle = (index * 60) * (Math.PI / 180)
  const radius = 35
  const x = Math.cos(angle) * radius
  const y = Math.sin(angle) * radius
  
  return {
    left: `calc(50% + ${x}px)`,
    top: `calc(50% + ${y}px)`,
    animationDelay: `${index * 0.2}s`,
    animationDuration: '2s',
  }
}

let typewriterInterval: NodeJS.Timeout
let blessingInterval: NodeJS.Timeout

onMounted(() => {
  // Start typewriter effect
  typewriterInterval = setInterval(typewriterEffect, 150)
  
  // Random blessing
  currentBlessing.value = blessings[Math.floor(Math.random() * blessings.length)]
  
  // Change blessing every 5 seconds
  blessingInterval = setInterval(() => {
    currentBlessing.value = blessings[Math.floor(Math.random() * blessings.length)]
  }, 5000)
})

onUnmounted(() => {
  if (typewriterInterval) clearInterval(typewriterInterval)
  if (blessingInterval) clearInterval(blessingInterval)
})

// Reset typewriter when text changes
watch(() => props.text, () => {
  currentCharIndex.value = 0
  displayText.value = ''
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
