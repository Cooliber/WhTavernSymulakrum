<template>
  <div
    :class="[
      'inline-flex items-center justify-center',
      sizeClasses,
      colorClasses,
      { 'animate-pulse': animated },
      { 'drop-shadow-lg': glowing }
    ]"
    :style="glowing ? { filter: 'drop-shadow(0 0 8px currentColor)' } : {}"
  >
    <div
      v-html="iconSvg"
      :class="['w-full h-full', { 'animate-spin-slow': spinning }]"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  icon: 'comet' | 'hammer' | 'eagle'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  color?: 'gold' | 'silver' | 'bronze' | 'red' | 'blue' | 'current'
  animated?: boolean
  spinning?: boolean
  glowing?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  color: 'gold',
  animated: false,
  spinning: false,
  glowing: false,
})

// SVG content as strings to avoid import issues
const iconSvg = computed(() => {
  const iconMap = {
    comet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <!-- Twin-Tailed Comet of Sigmar -->
      <defs>
        <radialGradient id="cometGlow" cx="50%" cy="30%" r="40%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#FFA500;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#FF6B35;stop-opacity:0.3" />
        </radialGradient>
        <linearGradient id="tailGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:0.9" />
          <stop offset="50%" style="stop-color:#FFA500;stop-opacity:0.6" />
          <stop offset="100%" style="stop-color:#FF6B35;stop-opacity:0.2" />
        </linearGradient>
      </defs>
      <!-- Comet head -->
      <circle cx="25" cy="25" r="8" fill="url(#cometGlow)" />
      <circle cx="25" cy="25" r="5" fill="#FFD700" />
      <!-- First tail (upper) -->
      <path d="M 33 22 Q 50 15 75 8 Q 85 5 95 2" stroke="url(#tailGradient)" stroke-width="3" fill="none" opacity="0.8"/>
      <path d="M 33 22 Q 45 18 65 12 Q 75 9 85 6" stroke="#FFD700" stroke-width="1.5" fill="none" opacity="0.9"/>
      <!-- Second tail (lower) -->
      <path d="M 33 28 Q 55 35 80 45 Q 88 50 95 55" stroke="url(#tailGradient)" stroke-width="3" fill="none" opacity="0.8"/>
      <path d="M 33 28 Q 50 32 70 40 Q 80 45 88 50" stroke="#FFD700" stroke-width="1.5" fill="none" opacity="0.9"/>
      <!-- Sparkles around comet -->
      <circle cx="20" cy="15" r="1" fill="#FFD700" opacity="0.8"/>
      <circle cx="30" cy="18" r="0.8" fill="#FFA500" opacity="0.7"/>
      <circle cx="18" cy="30" r="1.2" fill="#FFD700" opacity="0.6"/>
      <circle cx="35" cy="35" r="0.6" fill="#FF6B35" opacity="0.5"/>
    </svg>`,
    hammer: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <!-- Ghal Maraz - Sigmar's Hammer -->
      <defs>
        <linearGradient id="hammerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#C0C0C0;stop-opacity:1" />
          <stop offset="30%" style="stop-color:#E6E6FA;stop-opacity:1" />
          <stop offset="70%" style="stop-color:#A9A9A9;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#696969;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="handleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#8B4513;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#A0522D;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#654321;stop-opacity:1" />
        </linearGradient>
        <radialGradient id="runeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:#00BFFF;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#0080FF;stop-opacity:0.3" />
        </radialGradient>
      </defs>
      <!-- Hammer handle -->
      <rect x="47" y="25" width="6" height="50" fill="url(#handleGradient)" rx="3"/>
      <rect x="46" y="70" width="8" height="8" fill="#654321" rx="2"/>
      <!-- Hammer head -->
      <rect x="25" y="15" width="50" height="20" fill="url(#hammerGradient)" rx="3"/>
      <!-- Hammer details -->
      <rect x="27" y="17" width="46" height="3" fill="#E6E6FA" opacity="0.8"/>
      <rect x="27" y="30" width="46" height="3" fill="#696969" opacity="0.6"/>
      <!-- Dwarf runes on hammer head -->
      <circle cx="35" cy="25" r="3" fill="url(#runeGlow)" opacity="0.7"/>
      <path d="M 33 25 L 37 25 M 35 23 L 35 27" stroke="#00BFFF" stroke-width="1" opacity="0.9"/>
      <circle cx="50" cy="25" r="3" fill="url(#runeGlow)" opacity="0.7"/>
      <path d="M 48 23 L 52 27 M 48 27 L 52 23" stroke="#00BFFF" stroke-width="1" opacity="0.9"/>
      <circle cx="65" cy="25" r="3" fill="url(#runeGlow)" opacity="0.7"/>
      <path d="M 63 25 Q 65 23 67 25 Q 65 27 63 25" stroke="#00BFFF" stroke-width="1" fill="none" opacity="0.9"/>
      <!-- Magical aura -->
      <circle cx="50" cy="25" r="30" fill="none" stroke="#00BFFF" stroke-width="0.5" opacity="0.3"/>
      <circle cx="50" cy="25" r="35" fill="none" stroke="#0080FF" stroke-width="0.3" opacity="0.2"/>
    </svg>`,
    eagle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor">
      <!-- Imperial Eagle of Sigmar -->
      <defs>
        <linearGradient id="eagleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="50%" style="stop-color:#FFA500;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FF8C00;stop-opacity:1" />
        </linearGradient>
        <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:#FF0000;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#8B0000;stop-opacity:0.8" />
        </radialGradient>
      </defs>
      <!-- Eagle body -->
      <ellipse cx="50" cy="55" rx="8" ry="15" fill="url(#eagleGradient)"/>
      <!-- Eagle head -->
      <circle cx="50" cy="35" r="10" fill="url(#eagleGradient)"/>
      <!-- Eagle beak -->
      <path d="M 50 30 L 45 25 L 50 28 Z" fill="#FFA500"/>
      <!-- Eagle eyes -->
      <circle cx="47" cy="32" r="2" fill="url(#eyeGlow)"/>
      <circle cx="53" cy="32" r="2" fill="url(#eyeGlow)"/>
      <circle cx="47" cy="32" r="1" fill="#FFFFFF"/>
      <circle cx="53" cy="32" r="1" fill="#FFFFFF"/>
      <!-- Left wing -->
      <path d="M 42 45 Q 20 35 15 25 Q 18 30 25 40 Q 35 50 42 55 Z" fill="url(#eagleGradient)"/>
      <path d="M 40 47 Q 25 40 20 32 Q 22 35 30 42 Q 38 48 40 52" stroke="#FF8C00" stroke-width="1" fill="none"/>
      <!-- Right wing -->
      <path d="M 58 45 Q 80 35 85 25 Q 82 30 75 40 Q 65 50 58 55 Z" fill="url(#eagleGradient)"/>
      <path d="M 60 47 Q 75 40 80 32 Q 78 35 70 42 Q 62 48 60 52" stroke="#FF8C00" stroke-width="1" fill="none"/>
      <!-- Eagle talons -->
      <path d="M 45 68 L 43 75 M 47 68 L 45 75 M 49 68 L 47 75" stroke="#8B4513" stroke-width="2"/>
      <path d="M 55 68 L 57 75 M 53 68 L 55 75 M 51 68 L 53 75" stroke="#8B4513" stroke-width="2"/>
      <!-- Tail feathers -->
      <path d="M 50 70 Q 45 80 40 85 Q 47 82 50 75" fill="url(#eagleGradient)"/>
      <path d="M 50 70 Q 55 80 60 85 Q 53 82 50 75" fill="url(#eagleGradient)"/>
      <path d="M 50 70 Q 50 82 50 88 Q 50 85 50 75" fill="url(#eagleGradient)"/>
      <!-- Wing details -->
      <path d="M 35 42 Q 30 38 25 35" stroke="#FFD700" stroke-width="1" fill="none"/>
      <path d="M 37 47 Q 32 43 27 40" stroke="#FFD700" stroke-width="1" fill="none"/>
      <path d="M 65 42 Q 70 38 75 35" stroke="#FFD700" stroke-width="1" fill="none"/>
      <path d="M 63 47 Q 68 43 73 40" stroke="#FFD700" stroke-width="1" fill="none"/>
      <!-- Crown/Imperial symbol on head -->
      <path d="M 45 25 L 47 20 L 50 22 L 53 20 L 55 25" stroke="#FFD700" stroke-width="1.5" fill="none"/>
      <circle cx="50" cy="22" r="1" fill="#FFD700"/>
    </svg>`
  }
  return iconMap[props.icon]
})

const sizeClasses = computed(() => {
  const sizes = {
    xs: 'w-4 h-4',
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
    '2xl': 'w-24 h-24',
  }
  return sizes[props.size]
})

const colorClasses = computed(() => {
  const colors = {
    gold: 'text-wfrp-gold',
    silver: 'text-gray-300',
    bronze: 'text-amber-600',
    red: 'text-wfrp-red',
    blue: 'text-blue-400',
    current: 'text-current',
  }
  return colors[props.color]
})
</script>

<style scoped>
@keyframes spin-slow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-spin-slow {
  animation: spin-slow 3s linear infinite;
}
</style>
