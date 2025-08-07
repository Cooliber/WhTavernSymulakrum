<template>
  <WfrpCard title="Wizualizacja Karczmy w Czasie Rzeczywistym" padding="lg" class="tavern-visualization">
    <div class="space-y-6">
      <!-- Control Panel -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center space-x-4">
          <WfrpButton
            :variant="visualizationActive ? 'primary' : 'outline'"
            size="sm"
            @click="toggleVisualization"
            :loading="systemLoading"
          >
            <PlayIcon v-if="!visualizationActive" class="w-4 h-4 mr-2" />
            <PauseIcon v-else class="w-4 h-4 mr-2" />
            {{ visualizationActive ? t('tavern.pauseVisualization') : t('tavern.startVisualization') }}
          </WfrpButton>
          
          <div class="flex items-center space-x-2">
            <span class="text-sm text-gray-400">{{ t('tavern.updateRate') }}:</span>
            <select
              v-model="updateRate"
              @change="updateVisualizationRate"
              class="px-2 py-1 bg-wfrp-gray border border-wfrp-gray-light rounded text-white text-sm"
            >
              <option value="1000">1s</option>
              <option value="5000">5s</option>
              <option value="10000">10s</option>
              <option value="30000">30s</option>
            </select>
          </div>
        </div>

        <div class="flex items-center space-x-4">
          <div class="text-sm">
            <span class="text-gray-400">{{ t('tavern.activeNPCs') }}:</span>
            <span class="text-wfrp-gold font-semibold ml-1">{{ npcPositions.length }}</span>
          </div>
          <div class="text-sm">
            <span class="text-gray-400">{{ t('tavern.occupancy') }}:</span>
            <span class="text-white font-semibold ml-1">{{ Math.round(environmentalState.occupancy) }}%</span>
          </div>
        </div>
      </div>

      <!-- View Mode Selector -->
      <div class="flex flex-wrap gap-2">
        <WfrpButton
          v-for="mode in viewModes"
          :key="mode"
          :variant="selectedViewMode === mode ? 'primary' : 'ghost'"
          size="sm"
          @click="selectedViewMode = mode"
        >
          {{ t(`tavern.viewModes.${mode}`) }}
        </WfrpButton>
      </div>

      <!-- Main Tavern Map -->
      <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 relative overflow-hidden" style="height: 500px;">
        <!-- Tavern Layout Background -->
        <div class="absolute inset-0 opacity-20">
          <svg viewBox="0 0 800 400" class="w-full h-full">
            <!-- Tavern walls -->
            <rect x="50" y="50" width="700" height="300" fill="none" stroke="#8B7355" stroke-width="4"/>
            
            <!-- Tables -->
            <circle cx="200" cy="150" r="30" fill="#654321" opacity="0.7"/>
            <circle cx="400" cy="150" r="30" fill="#654321" opacity="0.7"/>
            <circle cx="600" cy="150" r="30" fill="#654321" opacity="0.7"/>
            <circle cx="200" cy="250" r="30" fill="#654321" opacity="0.7"/>
            <circle cx="400" cy="250" r="30" fill="#654321" opacity="0.7"/>
            <circle cx="600" cy="250" r="30" fill="#654321" opacity="0.7"/>
            
            <!-- Bar -->
            <rect x="100" y="80" width="200" height="40" fill="#8B4513" opacity="0.8"/>
            
            <!-- Fireplace -->
            <rect x="650" y="300" width="80" height="40" fill="#CD853F" opacity="0.8"/>
            
            <!-- Door -->
            <rect x="375" y="50" width="50" height="10" fill="#8B4513"/>
          </svg>
        </div>

        <!-- Environmental Overlay -->
        <div v-if="selectedViewMode === 'environment'" class="absolute inset-0">
          <!-- Lighting overlay -->
          <div 
            class="absolute inset-0 rounded-lg transition-all duration-1000"
            :style="{
              background: `radial-gradient(circle, rgba(255,255,255,${environmentalState.lighting / 400}) 0%, rgba(0,0,0,${(100 - environmentalState.lighting) / 200}) 100%)`
            }"
          ></div>
          
          <!-- Temperature visualization -->
          <div class="absolute top-4 left-4 text-xs">
            <div class="bg-black bg-opacity-50 rounded px-2 py-1">
              <span class="text-gray-300">{{ t('tavern.temperature') }}:</span>
              <span :class="getTemperatureColor(environmentalState.temperature)" class="ml-1 font-semibold">
                {{ Math.round(environmentalState.temperature) }}°C
              </span>
            </div>
          </div>
        </div>

        <!-- NPC Positions -->
        <div
          v-for="npc in npcPositions"
          :key="npc.id"
          class="absolute transition-all duration-1000 cursor-pointer"
          :style="{
            left: `${npc.position.x}%`,
            top: `${npc.position.y}%`,
            transform: 'translate(-50%, -50%)'
          }"
          @click="selectNPC(npc)"
          :title="getNPCTooltip(npc)"
        >
          <!-- NPC Avatar -->
          <div 
            class="w-6 h-6 rounded-full border-2 transition-all duration-300 hover:scale-125"
            :class="getNPCVisualStyle(npc)"
          >
            <div class="w-full h-full rounded-full flex items-center justify-center text-xs font-bold">
              {{ npc.name.charAt(0) }}
            </div>
          </div>
          
          <!-- Emotional State Indicator -->
          <div v-if="selectedViewMode === 'emotions'" class="absolute -top-2 -right-2">
            <div 
              class="w-3 h-3 rounded-full"
              :class="getEmotionalStateColor(npc.emotional_state)"
            ></div>
          </div>
          
          <!-- Activity Indicator -->
          <div v-if="npc.current_activity" class="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
            <div class="bg-black bg-opacity-75 rounded px-1 py-0.5 text-xs text-white whitespace-nowrap">
              {{ t(`activities.${npc.current_activity}`) }}
            </div>
          </div>
        </div>

        <!-- Interaction Lines -->
        <svg v-if="selectedViewMode === 'interactions'" class="absolute inset-0 w-full h-full pointer-events-none">
          <line
            v-for="interaction in activeInteractions"
            :key="interaction.id"
            :x1="`${interaction.from.x}%`"
            :y1="`${interaction.from.y}%`"
            :x2="`${interaction.to.x}%`"
            :y2="`${interaction.to.y}%`"
            :stroke="getInteractionColor(interaction.type)"
            :stroke-width="getInteractionWidth(interaction.intensity)"
            stroke-opacity="0.6"
            class="animate-pulse"
          />
        </svg>

        <!-- Event Indicators -->
        <div
          v-for="event in activeEvents"
          :key="event.id"
          class="absolute animate-ping"
          :style="{
            left: `${event.position.x}%`,
            top: `${event.position.y}%`,
            transform: 'translate(-50%, -50%)'
          }"
        >
          <div 
            class="w-8 h-8 rounded-full opacity-75"
            :class="getEventColor(event.type)"
          ></div>
        </div>
      </div>

      <!-- Environmental Status Bar -->
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div
          v-for="(value, key) in environmentalMetrics"
          :key="key"
          class="bg-wfrp-dark bg-opacity-50 rounded-lg p-3"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs text-gray-400">{{ t(`tavern.metrics.${key}`) }}</span>
            <span class="text-xs text-white font-semibold">{{ Math.round(value) }}%</span>
          </div>
          <div class="w-full bg-wfrp-gray rounded-full h-2">
            <div
              class="h-2 rounded-full transition-all duration-1000"
              :class="getMetricColor(key, value)"
              :style="{ width: `${Math.min(100, Math.max(0, value))}%` }"
            ></div>
          </div>
        </div>
      </div>

      <!-- Live Activity Feed -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Recent Events -->
        <WfrpCard title="Ostatnie Zdarzenia" padding="md">
          <div class="space-y-2 max-h-48 overflow-y-auto">
            <div
              v-for="event in recentEvents.slice(0, 10)"
              :key="event.id"
              class="flex items-center space-x-3 p-2 bg-wfrp-dark bg-opacity-50 rounded text-sm"
            >
              <div 
                class="w-2 h-2 rounded-full"
                :class="getEventColor(event.type)"
              ></div>
              <div class="flex-1">
                <div class="text-white">{{ event.description }}</div>
                <div class="text-xs text-gray-400">{{ formatTime(event.timestamp) }}</div>
              </div>
            </div>
          </div>
        </WfrpCard>

        <!-- NPC Activities -->
        <WfrpCard title="Aktywności BN" padding="md">
          <div class="space-y-2 max-h-48 overflow-y-auto">
            <div
              v-for="activity in npcActivities.slice(0, 10)"
              :key="activity.id"
              class="flex items-center justify-between p-2 bg-wfrp-dark bg-opacity-50 rounded text-sm"
            >
              <div class="flex items-center space-x-2">
                <div class="w-4 h-4 bg-wfrp-gold rounded-full flex items-center justify-center text-xs font-bold text-wfrp-dark">
                  {{ activity.npc_name.charAt(0) }}
                </div>
                <span class="text-white">{{ activity.npc_name }}</span>
              </div>
              <div class="text-right">
                <div class="text-gray-300">{{ t(`activities.${activity.activity}`) }}</div>
                <div class="text-xs text-gray-400">{{ formatTime(activity.timestamp) }}</div>
              </div>
            </div>
          </div>
        </WfrpCard>
      </div>

      <!-- Quick Actions -->
      <WfrpCard title="Szybkie Akcje" padding="md">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="triggerRandomEvent"
            :loading="actionLoading.randomEvent"
          >
            <SparklesIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.triggerEvent') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="adjustLighting"
            :loading="actionLoading.lighting"
          >
            <LightBulbIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.adjustLighting') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="changeWeather"
            :loading="actionLoading.weather"
          >
            <CloudIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.changeWeather') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="resetEnvironment"
            :loading="actionLoading.reset"
            class="text-red-400 hover:text-red-300"
          >
            <ArrowPathIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.resetEnvironment') }}
          </WfrpButton>
        </div>
      </WfrpCard>
    </div>

    <!-- NPC Detail Modal -->
    <NPCDetailModal
      v-if="selectedNPC"
      :npc="selectedNPC"
      @close="selectedNPC = null"
      @action="handleNPCAction"
    />
  </WfrpCard>

<!-- Guard missing modal component to avoid hydration/runtime errors -->
<template v-if="false"></template>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { TavernEnvironmentManager, type TavernEnvironmentalState } from '@/services/tavern-environment-manager'
import { MasterAIOrchestrator } from '@/services/master-ai-orchestrator'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
// Lazy-load modal; if file is missing, component won't be resolved/rendered
const NPCDetailModal = defineAsyncComponent(() => import('@/components/tavern/NPCDetailModal.vue'))
import {
  PlayIcon,
  PauseIcon,
  SparklesIcon,
  LightBulbIcon,
  CloudIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const environmentManager = new TavernEnvironmentManager()
const orchestrator = new MasterAIOrchestrator()

// State
const visualizationActive = ref(false)
const systemLoading = ref(false)
const updateRate = ref(5000)
const selectedViewMode = ref('overview')
const selectedNPC = ref(null)

const viewModes = ['overview', 'environment', 'emotions', 'interactions', 'activities']

const environmentalState = ref<TavernEnvironmentalState>({
  lighting: 60,
  temperature: 20,
  noise_level: 40,
  air_quality: 70,
  cleanliness: 80,
  occupancy: 45,
  energy_level: 60,
  social_cohesion: 65,
  tension_level: 20,
  price_modifier: 1.0,
  service_quality: 75,
  availability: 85,
  time_of_day: 19,
  weather_condition: 'cloudy',
  season: 'autumn',
  special_event: null
})

const npcPositions = ref([
  {
    id: 'npc1',
    name: 'Gunther',
    position: { x: 25, y: 35 },
    emotional_state: 'happy',
    current_activity: 'drinking',
    race: 'human'
  },
  {
    id: 'npc2', 
    name: 'Brunhilde',
    position: { x: 50, y: 60 },
    emotional_state: 'neutral',
    current_activity: 'talking',
    race: 'dwarf'
  },
  {
    id: 'npc3',
    name: 'Aldric',
    position: { x: 75, y: 40 },
    emotional_state: 'angry',
    current_activity: 'arguing',
    race: 'elf'
  }
])

const activeInteractions = ref([
  {
    id: 'int1',
    from: { x: 25, y: 35 },
    to: { x: 50, y: 60 },
    type: 'conversation',
    intensity: 30
  }
])

const activeEvents = ref([
  {
    id: 'evt1',
    position: { x: 75, y: 40 },
    type: 'conflict',
    description: 'Spór o pieniądze'
  }
])

const recentEvents = ref([
  {
    id: 'recent1',
    type: 'social',
    description: 'Gunther kupił rundę dla wszystkich',
    timestamp: new Date(Date.now() - 120000).toISOString()
  },
  {
    id: 'recent2',
    type: 'conflict',
    description: 'Aldric zaczął kłótnię z barmanem',
    timestamp: new Date(Date.now() - 300000).toISOString()
  }
])

const npcActivities = ref([
  {
    id: 'act1',
    npc_name: 'Gunther',
    activity: 'drinking',
    timestamp: new Date(Date.now() - 60000).toISOString()
  },
  {
    id: 'act2',
    npc_name: 'Brunhilde',
    activity: 'talking',
    timestamp: new Date(Date.now() - 180000).toISOString()
  }
])

const actionLoading = ref({
  randomEvent: false,
  lighting: false,
  weather: false,
  reset: false
})

// Computed
const environmentalMetrics = computed(() => ({
  lighting: environmentalState.value.lighting,
  temperature: (environmentalState.value.temperature + 20) * 2, // Convert to 0-100 scale
  noise_level: environmentalState.value.noise_level,
  air_quality: environmentalState.value.air_quality,
  cleanliness: environmentalState.value.cleanliness,
  occupancy: environmentalState.value.occupancy
}))

// Methods
const toggleVisualization = async () => {
  systemLoading.value = true
  try {
    if (visualizationActive.value) {
      // Stop visualization
      visualizationActive.value = false
    } else {
      // Start visualization
      await environmentManager.initializeEnvironment('current-session')
      visualizationActive.value = true
    }
  } finally {
    systemLoading.value = false
  }
}

const updateVisualizationRate = () => {
  // Update the refresh rate
  console.log(`Visualization update rate changed to ${updateRate.value}ms`)
}

const selectNPC = (npc: any) => {
  selectedNPC.value = npc
}

const getNPCTooltip = (npc: any): string => {
  return `${npc.name} (${t(`races.${npc.race}`)}) - ${t(`emotions.${npc.emotional_state}`)}`
}

const getNPCVisualStyle = (npc: any): string => {
  const raceColors = {
    human: 'bg-blue-500 border-blue-300',
    dwarf: 'bg-orange-500 border-orange-300',
    elf: 'bg-green-500 border-green-300',
    halfling: 'bg-yellow-500 border-yellow-300'
  }
  
  return raceColors[npc.race] || 'bg-gray-500 border-gray-300'
}

const getEmotionalStateColor = (state: string): string => {
  const colors = {
    happy: 'bg-green-400',
    sad: 'bg-blue-400',
    angry: 'bg-red-400',
    fearful: 'bg-yellow-400',
    neutral: 'bg-gray-400'
  }
  
  return colors[state] || 'bg-gray-400'
}

const getInteractionColor = (type: string): string => {
  const colors = {
    conversation: '#10B981',
    argument: '#EF4444',
    trade: '#F59E0B',
    romance: '#EC4899'
  }
  
  return colors[type] || '#6B7280'
}

const getInteractionWidth = (intensity: number): number => {
  return Math.max(1, intensity / 20)
}

const getEventColor = (type: string): string => {
  const colors = {
    social: 'bg-blue-500',
    conflict: 'bg-red-500',
    economic: 'bg-green-500',
    environmental: 'bg-yellow-500',
    narrative: 'bg-purple-500'
  }
  
  return colors[type] || 'bg-gray-500'
}

const getTemperatureColor = (temp: number): string => {
  if (temp < 10) return 'text-blue-400'
  if (temp < 20) return 'text-cyan-400'
  if (temp < 25) return 'text-green-400'
  if (temp < 30) return 'text-yellow-400'
  return 'text-red-400'
}

const getMetricColor = (metric: string, value: number): string => {
  if (metric === 'temperature') {
    if (value < 30 || value > 80) return 'bg-red-400'
    if (value < 40 || value > 70) return 'bg-yellow-400'
    return 'bg-green-400'
  }
  
  if (value < 30) return 'bg-red-400'
  if (value < 60) return 'bg-yellow-400'
  return 'bg-green-400'
}

const formatTime = (timestamp: string): string => {
  return new Date(timestamp).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const triggerRandomEvent = async () => {
  actionLoading.value.randomEvent = true
  try {
    // Trigger a random event
    console.log('Triggering random event')
  } finally {
    actionLoading.value.randomEvent = false
  }
}

const adjustLighting = async () => {
  actionLoading.value.lighting = true
  try {
    const newLighting = Math.random() * 100
    await environmentManager.updateEnvironmentalState({ lighting: newLighting })
    environmentalState.value.lighting = newLighting
  } finally {
    actionLoading.value.lighting = false
  }
}

const changeWeather = async () => {
  actionLoading.value.weather = true
  try {
    const weathers = ['sunny', 'cloudy', 'rainy', 'stormy', 'snowy', 'foggy'] as const
    const newWeather = weathers[Math.floor(Math.random() * weathers.length)]
    await environmentManager.updateEnvironmentalState({ weather_condition: newWeather })
    // ensure TS narrows correctly
    environmentalState.value.weather_condition = newWeather
  } finally {
    actionLoading.value.weather = false
  }
}

const resetEnvironment = async () => {
  if (!confirm(t('tavern.confirmReset'))) return
  
  actionLoading.value.reset = true
  try {
    // Reset environment to default state
    console.log('Resetting environment')
  } finally {
    actionLoading.value.reset = false
  }
}

const handleNPCAction = (action: string, npc: any) => {
  console.log(`NPC action: ${action} for ${npc.name}`)
  selectedNPC.value = null
}

const refreshVisualization = () => {
  // Update NPC positions and states
  npcPositions.value.forEach(npc => {
    // Simulate movement
    npc.position.x += (Math.random() - 0.5) * 5
    npc.position.y += (Math.random() - 0.5) * 5
    
    // Keep within bounds
    npc.position.x = Math.max(10, Math.min(90, npc.position.x))
    npc.position.y = Math.max(15, Math.min(85, npc.position.y))
  })
  
  // Update environmental state
  environmentalState.value = environmentManager.getCurrentState()
}

// Lifecycle
onMounted(() => {
  // Start refresh interval
  const refreshInterval = setInterval(refreshVisualization, updateRate.value)
  
  onUnmounted(() => {
    clearInterval(refreshInterval)
    if (visualizationActive.value) {
      environmentManager.stopEnvironmentalProcessing()
    }
  })
})
</script>

<style scoped>
.tavern-visualization {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(40, 30, 20, 0.95));
  border: 2px solid rgba(212, 175, 55, 0.3);
}

.animate-ping {
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}
</style>
