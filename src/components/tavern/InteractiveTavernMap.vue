<template>
  <div class="interactive-tavern-map relative w-full h-full bg-wfrp-dark overflow-hidden">
    <!-- Map Container -->
    <div class="map-container relative w-full h-full">
      <!-- SVG Map -->
      <svg
        ref="mapSvg"
        class="tavern-map w-full h-full"
        viewBox="0 0 1200 800"
        xmlns="http://www.w3.org/2000/svg"
        @click="handleMapClick"
      >
        <!-- Background -->
        <defs>
          <!-- Gradients and Patterns -->
          <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" style="stop-color:#ff6b35;stop-opacity:0.8" />
            <stop offset="100%" style="stop-color:#ff6b35;stop-opacity:0" />
          </radialGradient>
          
          <pattern id="woodPattern" patternUnits="userSpaceOnUse" width="20" height="20">
            <rect width="20" height="20" fill="#8B4513"/>
            <rect x="0" y="0" width="10" height="10" fill="#A0522D"/>
            <rect x="10" y="10" width="10" height="10" fill="#A0522D"/>
          </pattern>
        </defs>

        <!-- Tavern Structure -->
        <!-- Walls -->
        <rect x="50" y="50" width="1100" height="700" 
              fill="#654321" stroke="#4a3018" stroke-width="8" rx="10"/>
        
        <!-- Floor -->
        <rect x="70" y="70" width="1060" height="660" 
              fill="url(#woodPattern)" opacity="0.3"/>

        <!-- Fireplace -->
        <g id="fireplace" class="interactive-element" @click="handleFireplaceClick">
          <rect x="500" y="80" width="200" height="120" 
                fill="#8B4513" stroke="#654321" stroke-width="3" rx="5"/>
          <circle cx="600" cy="140" r="30" fill="url(#fireGlow)" 
                  class="fire-glow animate-pulse"/>
          <text x="600" y="220" text-anchor="middle" 
                class="text-xs fill-wfrp-gold font-medieval">Kominek</text>
        </g>

        <!-- Tables -->
        <g v-for="table in tables" :key="table.id" 
           :id="`table-${table.id}`"
           class="interactive-element table-group"
           @click="handleTableClick(table)"
           @mouseenter="handleTableHover(table, true)"
           @mouseleave="handleTableHover(table, false)">
          
          <!-- Table Surface -->
          <ellipse :cx="table.x" :cy="table.y" 
                   :rx="table.width/2" :ry="table.height/2"
                   :fill="table.occupied ? '#8B4513' : '#A0522D'"
                   :stroke="table.highlighted ? '#d4af37' : '#654321'"
                   :stroke-width="table.highlighted ? '4' : '2'"
                   class="transition-all duration-300"/>
          
          <!-- Table Label -->
          <text :x="table.x" :y="table.y + table.height/2 + 20" 
                text-anchor="middle" 
                class="text-xs fill-gray-400 font-medieval">
            {{ table.name }}
          </text>
        </g>

        <!-- Bar Counter -->
        <g id="bar" class="interactive-element" @click="handleBarClick">
          <rect x="100" y="600" width="400" height="80" 
                fill="#8B4513" stroke="#654321" stroke-width="3" rx="5"/>
          <text x="300" y="680" text-anchor="middle" 
                class="text-xs fill-wfrp-gold font-medieval">Bar</text>
        </g>

        <!-- Entrance -->
        <g id="entrance" class="interactive-element">
          <rect x="1050" y="350" width="100" height="100" 
                fill="#4a3018" stroke="#654321" stroke-width="3" rx="5"/>
          <text x="1100" y="420" text-anchor="middle" 
                class="text-xs fill-wfrp-gold font-medieval">Wejście</text>
        </g>

        <!-- NPC Characters -->
        <g v-for="npc in mapNPCs" :key="npc.id"
           :id="`npc-${npc.id}`"
           class="npc-marker interactive-element"
           :transform="`translate(${npc.x}, ${npc.y})`"
           @click="handleNPCClick(npc)"
           @mouseenter="handleNPCHover(npc, true)"
           @mouseleave="handleNPCHover(npc, false)">
          
          <!-- NPC Base Circle -->
          <circle r="20" 
                  :fill="getNPCColor(npc)"
                  :stroke="npc.isActive ? '#d4af37' : '#666'"
                  :stroke-width="npc.isActive ? '3' : '1'"
                  class="transition-all duration-300"
                  :class="{ 'animate-pulse': npc.isSpeaking }"/>
          
          <!-- NPC Avatar/Initial -->
          <text y="5" text-anchor="middle" 
                class="text-sm font-bold fill-white">
            {{ npc.name.charAt(0) }}
          </text>
          
          <!-- Speech Indicator -->
          <g v-if="npc.isSpeaking" class="speech-indicator">
            <circle cx="25" cy="-15" r="8" fill="#fff" stroke="#333" stroke-width="1"/>
            <circle cx="22" cy="-18" r="2" fill="#333"/>
            <circle cx="25" cy="-15" r="2" fill="#333"/>
            <circle cx="28" cy="-12" r="2" fill="#333"/>
          </g>
          
          <!-- Mood Indicator -->
          <circle cx="15" cy="15" r="5" 
                  :fill="getMoodColor(npc.mood)"
                  class="mood-indicator"/>
        </g>

        <!-- Dynamic Effects -->
        <g v-for="effect in activeEffects" :key="effect.id"
           class="map-effect">
          <circle v-if="effect.type === 'attention'"
                  :cx="effect.x" :cy="effect.y" :r="effect.radius"
                  fill="none" stroke="#d4af37" stroke-width="2"
                  class="animate-ping"/>
          
          <rect v-if="effect.type === 'conflict'"
                :x="effect.x - 50" :y="effect.y - 30"
                width="100" height="60"
                fill="rgba(255, 0, 0, 0.2)" stroke="#ff0000" stroke-width="2"
                class="animate-pulse"/>
        </g>
      </svg>

      <!-- Hover Tooltip -->
      <div v-if="hoveredElement"
           class="absolute z-50 bg-wfrp-dark border border-wfrp-gold rounded-lg p-3 shadow-lg pointer-events-none"
           :style="{ left: tooltipPosition.x + 'px', top: tooltipPosition.y + 'px' }">
        <div class="text-wfrp-gold font-semibold">{{ hoveredElement.name }}</div>
        <div class="text-gray-300 text-sm">{{ hoveredElement.description }}</div>
        <div v-if="hoveredElement.occupants" class="text-gray-400 text-xs mt-1">
          Obecni: {{ hoveredElement.occupants.join(', ') }}
        </div>
      </div>
    </div>

    <!-- Map Controls -->
    <div class="absolute top-4 right-4 flex flex-col gap-2">
      <WfrpButton
        variant="ghost"
        size="sm"
        @click="toggleMapMode"
        :title="mapMode === 'overview' ? 'Przełącz na tryb szczegółowy' : 'Przełącz na tryb przeglądu'"
      >
        <EyeIcon v-if="mapMode === 'overview'" class="w-4 h-4" />
        <MagnifyingGlassIcon v-else class="w-4 h-4" />
      </WfrpButton>
      
      <WfrpButton
        variant="ghost"
        size="sm"
        @click="centerMap"
        title="Wyśrodkuj mapę"
      >
        <ArrowsPointingInIcon class="w-4 h-4" />
      </WfrpButton>
      
      <WfrpButton
        variant="ghost"
        size="sm"
        @click="toggleEffects"
        title="Przełącz efekty"
      >
        <SparklesIcon class="w-4 h-4" />
      </WfrpButton>
    </div>

    <!-- Legend -->
    <div class="absolute bottom-4 left-4 bg-wfrp-dark/90 border border-wfrp-gray-light rounded-lg p-3">
      <h4 class="text-wfrp-gold font-semibold text-sm mb-2">Legenda</h4>
      <div class="space-y-1 text-xs">
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-blue-500"></div>
          <span class="text-gray-300">Człowiek</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-orange-500"></div>
          <span class="text-gray-300">Krasnolud</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-green-500"></div>
          <span class="text-gray-300">Elf</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
          <span class="text-gray-300">Niziołek</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  EyeIcon,
  MagnifyingGlassIcon,
  ArrowsPointingInIcon,
  SparklesIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC } from '@/types/tavern'

// Props
interface Props {
  npcs: TavernNPC[]
  events: any[]
  atmosphere: any
}

const props = defineProps<Props>()

// Emits
interface Emits {
  (e: 'npc-select', npc: TavernNPC): void
  (e: 'table-select', table: any): void
  (e: 'area-interact', area: string, action: string): void
  (e: 'map-event', event: any): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()

// Reactive state
const mapSvg = ref<SVGElement>()
const mapMode = ref<'overview' | 'detailed'>('overview')
const hoveredElement = ref<any>(null)
const tooltipPosition = ref({ x: 0, y: 0 })
const activeEffects = ref<any[]>([])
const effectsEnabled = ref(true)

// Tables configuration
const tables = ref([
  {
    id: 'table-1',
    name: 'Stół przy kominku',
    x: 400,
    y: 250,
    width: 80,
    height: 60,
    occupied: false,
    highlighted: false,
    occupants: []
  },
  {
    id: 'table-2',
    name: 'Stół w rogu',
    x: 200,
    y: 400,
    width: 80,
    height: 60,
    occupied: false,
    highlighted: false,
    occupants: []
  },
  {
    id: 'table-3',
    name: 'Stół centralny',
    x: 600,
    y: 400,
    width: 100,
    height: 80,
    occupied: false,
    highlighted: false,
    occupants: []
  },
  {
    id: 'table-4',
    name: 'Stół przy oknie',
    x: 900,
    y: 300,
    width: 80,
    height: 60,
    occupied: false,
    highlighted: false,
    occupants: []
  }
])

// Map NPCs with positions
const mapNPCs = computed(() => {
  return props.npcs.map(npc => ({
    ...npc,
    x: getNPCPosition(npc).x,
    y: getNPCPosition(npc).y,
    isActive: npc.isActive || false,
    isSpeaking: npc.isSpeaking || false,
    mood: npc.current_mood || 'neutral'
  }))
})

// Methods
const getNPCPosition = (npc: TavernNPC) => {
  // Enhanced positioning based on NPC characteristics
  const positions = {
    'table-1': { x: 380, y: 230, preference: ['friendly', 'social'] },
    'table-2': { x: 180, y: 380, preference: ['suspicious', 'secretive'] },
    'table-3': { x: 580, y: 380, preference: ['neutral', 'merchant'] },
    'table-4': { x: 880, y: 280, preference: ['noble', 'wealthy'] },
    'bar': { x: 250, y: 580, preference: ['drunk', 'talkative'] },
    'fireplace': { x: 550, y: 200, preference: ['melancholic', 'storyteller'] },
    'entrance': { x: 1000, y: 400, preference: ['newcomer', 'mysterious'] }
  }

  // Smart assignment based on NPC characteristics
  const npcMood = npc.current_mood || 'neutral'
  const npcProfession = npc.profession?.toLowerCase() || ''

  // Find best matching position
  let bestMatch = 'table-3' // default
  let bestScore = 0

  Object.entries(positions).forEach(([key, pos]) => {
    let score = 0

    // Mood matching
    if (pos.preference.includes(npcMood)) score += 3

    // Profession matching
    if (npcProfession.includes('kupiec') && key === 'table-3') score += 2
    if (npcProfession.includes('bard') && key === 'fireplace') score += 3
    if (npcProfession.includes('karczarz') && key === 'bar') score += 3
    if (npcProfession.includes('szlachcic') && key === 'table-4') score += 2

    // Add some randomness to avoid clustering
    score += Math.random() * 0.5

    if (score > bestScore) {
      bestScore = score
      bestMatch = key
    }
  })

  const selectedPos = positions[bestMatch as keyof typeof positions]

  // Add slight random offset to avoid exact overlap
  const offsetX = (Math.random() - 0.5) * 20
  const offsetY = (Math.random() - 0.5) * 20

  return {
    x: selectedPos.x + offsetX,
    y: selectedPos.y + offsetY
  }
}

const getNPCColor = (npc: any) => {
  const raceColors = {
    human: '#3b82f6',
    dwarf: '#f97316',
    elf: '#10b981',
    halfling: '#eab308',
    ogre: '#dc2626',
    beastman: '#8b5cf6'
  }
  return raceColors[npc.race as keyof typeof raceColors] || '#6b7280'
}

const getMoodColor = (mood: string) => {
  const moodColors = {
    friendly: '#10b981',
    neutral: '#6b7280',
    suspicious: '#eab308',
    hostile: '#dc2626',
    drunk: '#8b5cf6',
    melancholic: '#3b82f6',
    excited: '#f97316'
  }
  return moodColors[mood as keyof typeof moodColors] || '#6b7280'
}

// Event handlers
const handleMapClick = (event: MouseEvent) => {
  const rect = mapSvg.value?.getBoundingClientRect()
  if (!rect) return

  const x = event.clientX - rect.left
  const y = event.clientY - rect.top

  emit('map-event', {
    type: 'map-click',
    position: { x, y },
    timestamp: Date.now()
  })
}

const handleNPCClick = (npc: any) => {
  emit('npc-select', npc)

  // Add attention effect
  if (effectsEnabled.value) {
    addEffect({
      type: 'attention',
      x: npc.x,
      y: npc.y,
      radius: 30,
      duration: 2000
    })
  }
}

const handleNPCHover = (npc: any, isEntering: boolean) => {
  if (isEntering) {
    hoveredElement.value = {
      name: npc.name,
      description: `${npc.race} - ${npc.profession}`,
      mood: npc.mood,
      status: npc.isSpeaking ? 'Mówi' : 'Słucha'
    }
    updateTooltipPosition(npc.x, npc.y)
  } else {
    hoveredElement.value = null
  }
}

const handleTableClick = (table: any) => {
  emit('table-select', table)

  // Highlight table temporarily
  table.highlighted = true
  setTimeout(() => {
    table.highlighted = false
  }, 2000)
}

const handleTableHover = (table: any, isEntering: boolean) => {
  if (isEntering) {
    const occupants = mapNPCs.value
      .filter(npc => Math.abs(npc.x - table.x) < 100 && Math.abs(npc.y - table.y) < 100)
      .map(npc => npc.name)

    hoveredElement.value = {
      name: table.name,
      description: occupants.length > 0 ? 'Zajęty' : 'Wolny',
      occupants: occupants.length > 0 ? occupants : undefined
    }
    updateTooltipPosition(table.x, table.y)
  } else {
    hoveredElement.value = null
  }
}

const handleFireplaceClick = () => {
  emit('area-interact', 'fireplace', 'click')
}

const handleBarClick = () => {
  emit('area-interact', 'bar', 'click')
}

const updateTooltipPosition = (x: number, y: number) => {
  const rect = mapSvg.value?.getBoundingClientRect()
  if (!rect) return

  tooltipPosition.value = {
    x: x + 20,
    y: y - 10
  }
}

const addEffect = (effect: any) => {
  const id = `effect-${Date.now()}-${Math.random()}`
  const newEffect = { ...effect, id }

  activeEffects.value.push(newEffect)

  // Remove effect after duration
  setTimeout(() => {
    const index = activeEffects.value.findIndex(e => e.id === id)
    if (index !== -1) {
      activeEffects.value.splice(index, 1)
    }
  }, effect.duration || 3000)
}

// Map controls
const toggleMapMode = () => {
  mapMode.value = mapMode.value === 'overview' ? 'detailed' : 'overview'
}

const centerMap = () => {
  // Center the map view
  if (mapSvg.value) {
    mapSvg.value.setAttribute('viewBox', '0 0 1200 800')
  }
}

const toggleEffects = () => {
  effectsEnabled.value = !effectsEnabled.value
  if (!effectsEnabled.value) {
    activeEffects.value = []
  }
}

// Watch for events from parent
watch(() => props.events, (newEvents) => {
  newEvents.forEach(event => {
    handleExternalEvent(event)
  })
}, { deep: true })

const handleExternalEvent = (event: any) => {
  if (!effectsEnabled.value) return

  switch (event.type) {
    case 'npc-speaking':
      const speakingNPC = mapNPCs.value.find(npc => npc.id === event.npcId)
      if (speakingNPC) {
        speakingNPC.isSpeaking = true
        setTimeout(() => {
          speakingNPC.isSpeaking = false
        }, 3000)
      }
      break

    case 'conflict-start':
      if (event.location) {
        const table = tables.value.find(t => t.id === event.location)
        if (table) {
          addEffect({
            type: 'conflict',
            x: table.x,
            y: table.y,
            duration: 5000
          })
        }
      }
      break

    case 'npc-mood-change':
      const npc = mapNPCs.value.find(n => n.id === event.npcId)
      if (npc) {
        npc.mood = event.newMood
      }
      break
  }
}

// Lifecycle
onMounted(() => {
  // Initialize map
  console.log('Interactive Tavern Map mounted')
})

onUnmounted(() => {
  // Cleanup
  activeEffects.value = []
})
</script>

<style scoped>
.interactive-tavern-map {
  background: radial-gradient(ellipse at center, #2d1810 0%, #1a0f08 100%);
}

.tavern-map {
  cursor: crosshair;
  transition: all 0.3s ease;
}

.interactive-element {
  cursor: pointer;
  transition: all 0.3s ease;
}

.interactive-element:hover {
  filter: brightness(1.2);
  transform: scale(1.05);
}

.npc-marker {
  transition: all 0.3s ease;
}

.npc-marker:hover {
  transform: scale(1.1);
}

.table-group:hover ellipse {
  filter: drop-shadow(0 0 8px rgba(212, 175, 55, 0.6));
}

.fire-glow {
  filter: blur(2px);
}

.speech-indicator {
  animation: bounce 1s infinite;
}

.mood-indicator {
  transition: all 0.3s ease;
}

.map-effect {
  pointer-events: none;
}

/* Animations */
@keyframes bounce {
  0%, 20%, 53%, 80%, 100% {
    transform: translate3d(0,0,0);
  }
  40%, 43% {
    transform: translate3d(0,-5px,0);
  }
  70% {
    transform: translate3d(0,-3px,0);
  }
  90% {
    transform: translate3d(0,-1px,0);
  }
}

@keyframes ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}

.animate-ping {
  animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .tavern-map {
    height: 60vh;
  }

  .interactive-element text {
    font-size: 10px;
  }
}

/* Dark theme enhancements */
.interactive-element text {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
}

/* Tooltip styling */
.absolute.z-50 {
  backdrop-filter: blur(8px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
</style>
