<template>
  <div class="living-tavern-panel bg-wfrp-dark/95 border border-wfrp-gray-light rounded-lg p-4 space-y-4">
    <!-- Panel Header -->
    <div class="flex items-center justify-between">
      <h3 class="text-lg font-medieval font-semibold text-wfrp-gold flex items-center gap-2">
        <BuildingStorefrontIcon class="w-5 h-5" />
        {{ t('tavern.livingPanel.title') }}
      </h3>
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full animate-pulse"
             :class="isActive ? 'bg-green-400' : 'bg-gray-400'"></div>
        <span class="text-xs text-gray-400">
          {{ isActive ? t('tavern.livingPanel.active') : t('tavern.livingPanel.inactive') }}
        </span>
      </div>
    </div>

    <!-- Atmosphere Indicator -->
    <div class="atmosphere-section">
      <h4 class="text-sm font-semibold text-wfrp-gold mb-2 flex items-center gap-2">
        <CloudIcon class="w-4 h-4" />
        {{ t('tavern.atmosphere') }}
      </h4>
      
      <div class="bg-wfrp-gray/30 rounded-lg p-3">
        <div class="flex items-center justify-between mb-2">
          <span class="text-gray-300 text-sm">{{ t('tavern.mood.current') }}:</span>
          <span class="text-wfrp-gold font-semibold capitalize">
            {{ t(`tavern.mood.${currentMood}`) }}
          </span>
        </div>
        
        <!-- Mood Meter -->
        <div class="mood-meter w-full h-2 bg-gray-700 rounded-full overflow-hidden">
          <div class="h-full transition-all duration-1000 rounded-full"
               :class="getMoodColorClass(currentMood)"
               :style="{ width: moodIntensity + '%' }"></div>
        </div>
        
        <div class="flex justify-between text-xs text-gray-500 mt-1">
          <span>{{ t('tavern.mood.calm') }}</span>
          <span>{{ t('tavern.mood.intense') }}</span>
        </div>
      </div>
    </div>

    <!-- Event Feed -->
    <div class="event-feed-section">
      <div class="flex items-center justify-between mb-2">
        <h4 class="text-sm font-semibold text-wfrp-gold flex items-center gap-2">
          <ClockIcon class="w-4 h-4" />
          {{ t('tavern.livingPanel.eventFeed') }}
        </h4>
        <WfrpButton
          variant="ghost"
          size="xs"
          @click="clearEvents"
          title="Wyczyść wydarzenia"
        >
          <TrashIcon class="w-3 h-3" />
        </WfrpButton>
      </div>
      
      <div class="event-list max-h-48 overflow-y-auto space-y-2">
        <div v-if="recentEvents.length === 0" 
             class="text-center py-4 text-gray-500 text-sm">
          {{ t('tavern.livingPanel.noEvents') }}
        </div>
        
        <div v-for="event in recentEvents" 
             :key="event.id"
             class="event-item bg-wfrp-gray/20 rounded-lg p-2 border-l-2 transition-all duration-300"
             :class="getEventBorderClass(event.type)">
          
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-1">
                <component :is="getEventIcon(event.type)" class="w-3 h-3 text-gray-400" />
                <span class="text-xs text-gray-400">
                  {{ formatEventTime(event.timestamp) }}
                </span>
                <span v-if="event.priority" 
                      class="text-xs px-1 py-0.5 rounded"
                      :class="getPriorityClass(event.priority)">
                  {{ event.priority }}
                </span>
              </div>
              
              <p class="text-sm text-gray-200">{{ event.description }}</p>
              
              <div v-if="event.participants" class="mt-1">
                <span class="text-xs text-gray-400">
                  {{ t('tavern.livingPanel.participants') }}:
                </span>
                <span class="text-xs text-wfrp-gold ml-1">
                  {{ event.participants.join(', ') }}
                </span>
              </div>
            </div>
            
            <WfrpButton
              v-if="event.actionable"
              variant="ghost"
              size="xs"
              @click="handleEventAction(event)"
              class="ml-2"
            >
              <ArrowRightIcon class="w-3 h-3" />
            </WfrpButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Gossip Generator -->
    <div class="gossip-section">
      <div class="flex items-center justify-between mb-2">
        <h4 class="text-sm font-semibold text-wfrp-gold flex items-center gap-2">
          <ChatBubbleLeftRightIcon class="w-4 h-4" />
          {{ t('tavern.livingPanel.gossip') }}
        </h4>
        <WfrpButton
          variant="ghost"
          size="xs"
          @click="generateGossip"
          :disabled="isGeneratingGossip"
        >
          <ArrowPathIcon class="w-3 h-3" :class="{ 'animate-spin': isGeneratingGossip }" />
        </WfrpButton>
      </div>
      
      <div class="gossip-list space-y-2 max-h-32 overflow-y-auto">
        <div v-if="currentGossip.length === 0" 
             class="text-center py-2 text-gray-500 text-sm">
          {{ t('tavern.livingPanel.noGossip') }}
        </div>
        
        <div v-for="gossip in currentGossip" 
             :key="gossip.id"
             class="gossip-item bg-wfrp-gold/10 rounded-lg p-2 border border-wfrp-gold/20">
          <p class="text-sm text-gray-200 italic">"{{ gossip.content }}"</p>
          <div class="flex items-center justify-between mt-1">
            <span class="text-xs text-gray-400">
              - {{ gossip.source }}
            </span>
            <WfrpButton
              variant="ghost"
              size="xs"
              @click="useGossipAsQuest(gossip)"
              title="Użyj jako zadanie"
            >
              <PlusIcon class="w-3 h-3" />
            </WfrpButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions-section">
      <h4 class="text-sm font-semibold text-wfrp-gold mb-2 flex items-center gap-2">
        <BoltIcon class="w-4 h-4" />
        {{ t('tavern.livingPanel.quickActions') }}
      </h4>
      
      <div class="grid grid-cols-2 gap-2">
        <WfrpButton
          variant="outline"
          size="sm"
          @click="triggerRandomEvent"
          :disabled="isGeneratingEvent"
        >
          <SparklesIcon class="w-3 h-3 mr-1" />
          {{ t('tavern.livingPanel.randomEvent') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          size="sm"
          @click="addMysteriousStranger"
          :disabled="isGeneratingEvent"
        >
          <UserPlusIcon class="w-3 h-3 mr-1" />
          {{ t('tavern.livingPanel.addStranger') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          size="sm"
          @click="startBrawl"
          :disabled="isGeneratingEvent"
        >
          <FireIcon class="w-3 h-3 mr-1" />
          {{ t('tavern.livingPanel.startBrawl') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          size="sm"
          @click="changeWeather"
          :disabled="isGeneratingEvent"
        >
          <CloudIcon class="w-3 h-3 mr-1" />
          {{ t('tavern.livingPanel.changeWeather') }}
        </WfrpButton>
      </div>
    </div>

    <!-- Statistics -->
    <div class="stats-section">
      <h4 class="text-sm font-semibold text-wfrp-gold mb-2">
        {{ t('tavern.livingPanel.statistics') }}
      </h4>
      
      <div class="grid grid-cols-3 gap-2 text-center">
        <div class="bg-wfrp-gray/20 rounded p-2">
          <div class="text-lg font-bold text-wfrp-gold">{{ totalEvents }}</div>
          <div class="text-xs text-gray-400">{{ t('tavern.livingPanel.totalEvents') }}</div>
        </div>
        
        <div class="bg-wfrp-gray/20 rounded p-2">
          <div class="text-lg font-bold text-wfrp-gold">{{ activeNPCs }}</div>
          <div class="text-xs text-gray-400">{{ t('tavern.livingPanel.activeNPCs') }}</div>
        </div>
        
        <div class="bg-wfrp-gray/20 rounded p-2">
          <div class="text-lg font-bold text-wfrp-gold">{{ sessionDuration }}</div>
          <div class="text-xs text-gray-400">{{ t('tavern.livingPanel.sessionTime') }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { pl } from 'date-fns/locale'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  BuildingStorefrontIcon,
  CloudIcon,
  ClockIcon,
  TrashIcon,
  ChatBubbleLeftRightIcon,
  ArrowPathIcon,
  PlusIcon,
  BoltIcon,
  SparklesIcon,
  UserPlusIcon,
  FireIcon,
  ArrowRightIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  UserIcon
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  isActive?: boolean
  atmosphere?: any
  npcs?: any[]
  sessionStartTime?: number
}

const props = withDefaults(defineProps<Props>(), {
  isActive: false,
  atmosphere: () => ({ mood: 'neutral', intensity: 50 }),
  npcs: () => [],
  sessionStartTime: 0
})

// Emits
interface Emits {
  (e: 'event-triggered', event: any): void
  (e: 'gossip-generated', gossip: any): void
  (e: 'quest-created', quest: any): void
  (e: 'action-performed', action: string, data?: any): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()

// Reactive state
const recentEvents = ref<any[]>([])
const currentGossip = ref<any[]>([])
const isGeneratingGossip = ref(false)
const isGeneratingEvent = ref(false)
const eventCounter = ref(0)

// Computed
const currentMood = computed(() => props.atmosphere?.mood || 'neutral')
const moodIntensity = computed(() => props.atmosphere?.intensity || 50)
const activeNPCs = computed(() => props.npcs?.length || 0)
const totalEvents = computed(() => recentEvents.value.length)

const sessionDuration = computed(() => {
  if (!props.sessionStartTime) return '0m'
  const duration = Date.now() - props.sessionStartTime
  const minutes = Math.floor(duration / 60000)
  const hours = Math.floor(minutes / 60)

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`
  }
  return `${minutes}m`
})

// Event templates
const eventTemplates = [
  {
    type: 'arrival',
    templates: [
      'Do karczmy wchodzi tajemnicza postać w płaszczu',
      'Grupa podróżnych przekracza próg, otrzepując śnieg z płaszczy',
      'Młody chłopak wbiega do środka, wyglądając na przestraszonego',
      'Elegancko ubrany kupiec wchodzi, rozglądając się podejrzliwie',
      'Kapłan Sigmara wchodzi, błogosławiąc obecnych',
      'Wędrowny mnich prosi o schronienie na noc',
      'Grupa najemników wchodzi, szukając pracy',
      'Tajemnicza kobieta w welonie zajmuje miejsce w rogu'
    ]
  },
  {
    type: 'conflict',
    templates: [
      'Przy stole w rogu wybucha głośna kłótnia',
      'Dwóch najemników zaczyna się przepychać przy barze',
      'Karczmarz krzyczy na pijanego gościa',
      'Grupa żołnierzy głośno spiera się o podział łupu'
    ]
  },
  {
    type: 'mystery',
    templates: [
      'Ktoś szepcze o dziwnych światłach widzianych w lesie',
      'Plotka o zaginięciu miejscowego kupca rozchodzi się po karczmie',
      'Staruszka opowiada o przeklętym skarbie ukrytym w ruinach',
      'Wędrowny bard wspomina o nawiedzonym zamku na wzgórzu'
    ]
  },
  {
    type: 'atmosphere',
    templates: [
      'Burza za oknem nasila się, błyskawice oświetlają karczmę',
      'Ogień w kominku trzaska, rzucając tańczące cienie na ściany',
      'Karczmarz zapala więcej świec, gdy zmrok zapada',
      'Dźwięk deszczu o szyby tworzy uspokajający rytm',
      'Wiatr wyje za oknami, kołysząc szyldami',
      'Mgła opada na okolicę, ograniczając widoczność',
      'Słychać odgłosy nocnych ptaków za oknem',
      'Świece migocą, gdy ktoś otwiera drzwi'
    ]
  },
  {
    type: 'trade',
    templates: [
      'Kupiec oferuje rzadkie towary z dalekich krain',
      'Ktoś próbuje sprzedać podejrzaną mapę skarbu',
      'Handlarz bronią prezentuje swoje wyroby',
      'Wędrowny alchemik oferuje mikstury i eliksiry',
      'Złotnik pokazuje piękną biżuterię',
      'Kupiec koni szuka nabywców na swoje zwierzęta'
    ]
  },
  {
    type: 'entertainment',
    templates: [
      'Bard zaczyna opowiadać historię o dawnych bohaterach',
      'Ktoś proponuje grę w kości za pieniądze',
      'Wędrowny akrobata prezentuje swoje umiejętności',
      'Grupa żołnierzy śpiewa pieśni bojowe',
      'Miejscowy opowiada legendy o okolicy',
      'Ktoś gra na flecie melancholijną melodię'
    ]
  }
]

const gossipTemplates = [
  'Słyszałem, że w starym forcie na północy ktoś widział światła...',
  'Podobno hrabia von Kessel szuka najemników do delikatnej sprawy',
  'Mówią, że w Mrocznym Lesie pojawiły się dziwne stworzenia',
  'Kupcy szepcą o nowej trasie handlowej przez przełęcz',
  'Ktoś widział dziwne znaki na drzewach przy starej drodze',
  'Plotka głosi, że w opuszczonej kopalni znaleziono coś cennego',
  'Podobno w ruinach zamku straszy duch dawnego lorda',
  'Mówią, że w bagnie znaleziono starożytny artefakt',
  'Ktoś widział kultystów odprawiających rytuały w lesie',
  'Plotka głosi o skarbie ukrytym w kryptach pod miastem',
  'Podobno w górach pojawiły się orkowie',
  'Mówią, że czarodziej poszukuje ucznia w okolicy',
  'Ktoś słyszał o nawiedzonym domu na przedmieściach',
  'Plotka głosi o zaginionych karawanach na szlaku',
  'Podobno w jeziorze mieszka pradawna bestia',
  'Mówią, że w klasztorze dzieją się dziwne rzeczy'
]

// Methods
const addEvent = (event: any) => {
  const newEvent = {
    id: `event-${Date.now()}-${++eventCounter.value}`,
    timestamp: Date.now(),
    priority: event.priority || 'normal',
    actionable: event.actionable || false,
    ...event
  }

  recentEvents.value.unshift(newEvent)

  // Keep only last 20 events
  if (recentEvents.value.length > 20) {
    recentEvents.value = recentEvents.value.slice(0, 20)
  }

  emit('event-triggered', newEvent)
}

const generateRandomEvent = () => {
  const category = eventTemplates[Math.floor(Math.random() * eventTemplates.length)]
  const template = category.templates[Math.floor(Math.random() * category.templates.length)]

  return {
    type: category.type,
    description: template,
    priority: category.type === 'conflict' ? 'high' : 'normal',
    actionable: category.type === 'mystery' || category.type === 'conflict'
  }
}

const triggerRandomEvent = async () => {
  isGeneratingEvent.value = true

  try {
    // Simulate AI generation delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    const event = generateRandomEvent()
    addEvent(event)

  } catch (error) {
    console.error('Failed to generate event:', error)
  } finally {
    isGeneratingEvent.value = false
  }
}

const generateGossip = async () => {
  isGeneratingGossip.value = true

  try {
    await new Promise(resolve => setTimeout(resolve, 800))

    const template = gossipTemplates[Math.floor(Math.random() * gossipTemplates.length)]
    const sources = ['Stary żebrak', 'Kupiec z Altdorfu', 'Wędrowny bard', 'Miejscowy farmer', 'Tajemniczy nieznajomy']
    const source = sources[Math.floor(Math.random() * sources.length)]

    const gossip = {
      id: `gossip-${Date.now()}`,
      content: template,
      source,
      timestamp: Date.now(),
      questPotential: Math.random() > 0.5
    }

    currentGossip.value.unshift(gossip)

    // Keep only last 5 gossips
    if (currentGossip.value.length > 5) {
      currentGossip.value = currentGossip.value.slice(0, 5)
    }

    emit('gossip-generated', gossip)

  } catch (error) {
    console.error('Failed to generate gossip:', error)
  } finally {
    isGeneratingGossip.value = false
  }
}

const useGossipAsQuest = (gossip: any) => {
  const quest = {
    id: `quest-${Date.now()}`,
    title: 'Nowe zadanie',
    description: gossip.content,
    source: gossip.source,
    difficulty: 'unknown',
    reward: 'Do ustalenia',
    type: 'investigation'
  }

  emit('quest-created', quest)

  addEvent({
    type: 'quest_created',
    description: `Nowe zadanie utworzone na podstawie plotki: "${gossip.content.substring(0, 50)}..."`,
    priority: 'high',
    actionable: true
  })
}

const addMysteriousStranger = () => {
  addEvent({
    type: 'arrival',
    description: 'Do karczmy wchodzi tajemnicza postać w ciemnym płaszczu, ukrywając twarz pod kapturem',
    priority: 'high',
    actionable: true,
    participants: ['Tajemniczy nieznajomy']
  })

  emit('action-performed', 'add-stranger')
}

const startBrawl = () => {
  const participants = props.npcs?.slice(0, 2).map(npc => npc.name) || ['Nieznany', 'Nieznany']

  addEvent({
    type: 'conflict',
    description: 'Wybucha bójka! Krzesła latają, kufle się tłuką!',
    priority: 'critical',
    actionable: true,
    participants
  })

  emit('action-performed', 'start-brawl', { participants })
}

const changeWeather = () => {
  const weatherEvents = [
    'Burza nasila się, błyskawice rozświetlają niebo',
    'Deszcz zaczyna bębnić o szyby karczmy',
    'Mgła opada na okolicę, ograniczając widoczność',
    'Wiatr wyje za oknami, kołysząc szyldami'
  ]

  const weather = weatherEvents[Math.floor(Math.random() * weatherEvents.length)]

  addEvent({
    type: 'atmosphere',
    description: weather,
    priority: 'normal'
  })

  emit('action-performed', 'change-weather', { weather })
}

const clearEvents = () => {
  recentEvents.value = []
}

const handleEventAction = (event: any) => {
  emit('action-performed', 'event-action', event)
}

// Utility methods
const formatEventTime = (timestamp: number) => {
  return formatDistanceToNow(new Date(timestamp), {
    addSuffix: true,
    locale: pl
  })
}

const getEventIcon = (type: string) => {
  const icons = {
    arrival: UserIcon,
    conflict: FireIcon,
    mystery: ExclamationTriangleIcon,
    atmosphere: CloudIcon,
    quest_created: PlusIcon,
    default: InformationCircleIcon
  }
  return icons[type as keyof typeof icons] || icons.default
}

const getEventBorderClass = (type: string) => {
  const classes = {
    arrival: 'border-blue-500',
    conflict: 'border-red-500',
    mystery: 'border-purple-500',
    atmosphere: 'border-gray-500',
    quest_created: 'border-green-500'
  }
  return classes[type as keyof typeof classes] || 'border-gray-500'
}

const getPriorityClass = (priority: string) => {
  const classes = {
    low: 'bg-gray-600 text-gray-200',
    normal: 'bg-blue-600 text-blue-200',
    high: 'bg-yellow-600 text-yellow-200',
    critical: 'bg-red-600 text-red-200'
  }
  return classes[priority as keyof typeof classes] || classes.normal
}

const getMoodColorClass = (mood: string) => {
  const classes = {
    friendly: 'bg-green-500',
    neutral: 'bg-gray-500',
    suspicious: 'bg-yellow-500',
    hostile: 'bg-red-500',
    festive: 'bg-purple-500',
    somber: 'bg-blue-500'
  }
  return classes[mood as keyof typeof classes] || classes.neutral
}

// Auto-generate events periodically
let eventInterval: number | null = null

onMounted(() => {
  // Generate initial gossip
  generateGossip()

  // Start auto-event generation (every 30-60 seconds)
  eventInterval = window.setInterval(() => {
    if (props.isActive && Math.random() > 0.7) {
      triggerRandomEvent()
    }
  }, 45000)
})

onUnmounted(() => {
  if (eventInterval) {
    clearInterval(eventInterval)
  }
})
</script>
