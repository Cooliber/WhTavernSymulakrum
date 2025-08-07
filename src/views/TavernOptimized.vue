<template>
  <WfrpErrorBoundary component-name="TavernOptimizedView">
    <!-- Loading State -->
    <div v-if="isLoading" class="min-h-screen flex items-center justify-center bg-wfrp-dark">
      <WfrpLoadingSpinner
        size="xl"
        :text="t('tavern.loading.title')"
        :subtext="t('tavern.loading.subtitle')"
      />
    </div>

    <!-- Main Tavern View -->
    <div v-else class="h-full flex flex-col bg-wfrp-dark relative overflow-hidden">
      <!-- Background -->
      <div
        class="tavern-background absolute inset-0 bg-cover bg-center bg-no-repeat opacity-15"
        :style="{ backgroundImage: `url('/data/tavern-background1.jpg')` }"
      ></div>
      <div class="absolute inset-0 bg-gradient-to-b from-wfrp-dark/85 via-wfrp-dark/90 to-wfrp-dark/95"></div>

      <!-- Content Container -->
      <div class="relative z-10 h-full flex flex-col">
        <!-- Enhanced Header -->
        <div class="bg-wfrp-gray/80 backdrop-blur-sm border-b border-wfrp-gray-light p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <BuildingStorefrontIcon class="w-8 h-8 text-wfrp-gold" />
              <div>
                <h1 class="text-xl font-medieval font-semibold text-wfrp-gold">
                  {{ currentSession?.tavern_name || t('nav.tavern') }}
                </h1>
                <div class="flex items-center gap-4 text-sm text-gray-400">
                  <span>{{ activeNPCs.length }} NPC aktywnych</span>
                  <span>•</span>
                  <span>{{ formatTime(sessionStartTime) }}</span>
                  <span>•</span>
                  <span class="capitalize">{{ currentSession?.atmosphere?.mood || 'casual' }}</span>
                </div>
              </div>
            </div>
            
            <!-- Header Actions -->
            <div class="flex items-center gap-2">
              <!-- Performance Monitor -->
              <div v-if="isDevelopment" class="text-xs text-gray-500 mr-4">
                <div>Cache: {{ cacheStats.hitRate }}% hit rate</div>
                <div>Memory: {{ performanceMetrics.memorySize }} entries</div>
              </div>
              
              <!-- Session Controls -->
              <WfrpButton
                v-if="!sessionActive"
                variant="primary"
                @click="startTavernSession"
                :disabled="isLoading"
              >
                <PlayIcon class="w-4 h-4 mr-2" />
                {{ t('tavern.startSession') }}
              </WfrpButton>
              
              <WfrpButton
                v-else
                variant="ghost"
                @click="endTavernSession"
                :disabled="isLoading"
              >
                <StopIcon class="w-4 h-4 mr-2" />
                {{ t('tavern.endSession') }}
              </WfrpButton>
              
              <WfrpButton
                variant="ghost"
                size="sm"
                @click="showSettings = true"
                title="Ustawienia"
              >
                <CogIcon class="w-4 h-4" />
              </WfrpButton>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="flex-1 flex overflow-hidden">
          <!-- No Active Session -->
          <div v-if="!sessionActive" class="flex-1 flex items-center justify-center">
            <div class="text-center max-w-md">
              <BuildingStorefrontIcon class="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h2 class="text-2xl font-medieval font-semibold text-wfrp-gold mb-4">
                {{ t('tavern.welcomeTitle') }}
              </h2>
              <p class="text-gray-400 mb-6 leading-relaxed">
                {{ t('tavern.welcomeDescription') }}
              </p>
              <WfrpButton
                variant="primary"
                size="lg"
                @click="startTavernSession"
                :disabled="isLoading"
              >
                <PlayIcon class="w-5 h-5 mr-2" />
                {{ t('tavern.startFirstSession') }}
              </WfrpButton>
            </div>
          </div>

          <!-- Active Session -->
          <div v-else class="flex-1 flex">
            <!-- Left Sidebar: Living Tavern Panel -->
            <div class="w-80 border-r border-wfrp-gray-light bg-wfrp-gray/30 overflow-y-auto">
              <div class="p-4">
                <LivingTavernPanel
                  :is-active="sessionActive"
                  :atmosphere="currentSession?.atmosphere"
                  :npcs="activeNPCs"
                  :session-start-time="sessionStartTime"
                  @event-triggered="handleTavernEvent"
                  @gossip-generated="handleGossipGenerated"
                  @quest-created="handleQuestCreated"
                  @action-performed="handleTavernAction"
                />
              </div>
            </div>

            <!-- Center: Main Content Tabs -->
            <div class="flex-1 flex flex-col">
              <!-- Tab Navigation -->
              <div class="bg-wfrp-gray/50 border-b border-wfrp-gray-light">
                <div class="flex">
                  <button
                    v-for="tab in mainTabs"
                    :key="tab.id"
                    @click="activeMainTab = tab.id"
                    class="px-4 py-3 text-sm font-medium transition-colors border-b-2"
                    :class="activeMainTab === tab.id
                      ? 'text-wfrp-gold border-wfrp-gold bg-wfrp-dark/50'
                      : 'text-gray-400 border-transparent hover:text-gray-300 hover:border-gray-600'"
                  >
                    <component :is="tab.icon" class="w-4 h-4 mr-2 inline" />
                    {{ tab.name }}
                  </button>
                </div>
              </div>

              <!-- Tab Content -->
              <div class="flex-1 overflow-hidden">
                <!-- Chat Tab -->
                <div v-if="activeMainTab === 'chat'" class="h-full">
                  <TavernChatOptimized
                    :npcs="availableNPCs"
                    :initial-active-npcs="activeNPCs"
                    :tavern-context="tavernContext"
                    @npc-mood-change="handleNPCMoodChange"
                    @conversation-event="handleConversationEvent"
                    @npc-relationship-change="handleNPCRelationshipChange"
                  />
                </div>

                <!-- Map Tab -->
                <div v-else-if="activeMainTab === 'map'" class="h-full">
                  <InteractiveTavernMap
                    :npcs="activeNPCs"
                    :events="recentEvents"
                    :atmosphere="currentSession?.atmosphere"
                    @npc-select="handleMapNPCSelect"
                    @table-select="handleMapTableSelect"
                    @area-interact="handleMapAreaInteract"
                    @map-event="handleMapEvent"
                  />
                </div>

                <!-- Quest Board Tab -->
                <div v-else-if="activeMainTab === 'quests'" class="h-full overflow-y-auto">
                  <div class="p-4">
                    <InteractiveQuestBoard
                      :conversations="[]"
                      :npcs="activeNPCs"
                      :events="recentEvents"
                      @quest-selected="handleQuestSelected"
                      @quest-generated="handleQuestGenerated"
                      @quest-used="handleQuestUsed"
                    />
                  </div>
                </div>

                <!-- Analytics Tab -->
                <div v-else-if="activeMainTab === 'analytics'" class="h-full overflow-y-auto">
                  <div class="p-4">
                    <TavernAnalytics
                      :session="currentSession"
                      :npcs="activeNPCs"
                      :events="recentEvents"
                      :performance-metrics="performanceMetrics"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Sidebar: Quick Info -->
            <div class="w-80 border-l border-wfrp-gray-light bg-wfrp-gray/30 overflow-y-auto">
              <div class="p-4 space-y-4">
                <!-- Session Status -->
                <WfrpCard title="Status Sesji" padding="sm">
                  <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                      <span class="text-gray-400">Czas trwania:</span>
                      <span class="text-wfrp-gold">{{ formatDuration(sessionDuration) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-400">Aktywne NPC:</span>
                      <span class="text-gray-300">{{ activeNPCs.length }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-400">Wiadomości:</span>
                      <span class="text-gray-300">{{ totalMessages }}</span>
                    </div>
                  </div>
                </WfrpCard>

                <!-- Quick NPC Actions -->
                <WfrpCard title="Szybkie Akcje" padding="sm">
                  <div class="space-y-2">
                    <WfrpButton
                      variant="outline"
                      size="sm"
                      class="w-full"
                      @click="addRandomNPC"
                      :disabled="isLoading || activeNPCs.length >= 8"
                    >
                      <UserPlusIcon class="w-4 h-4 mr-2" />
                      Dodaj NPC
                    </WfrpButton>
                    
                    <WfrpButton
                      variant="outline"
                      size="sm"
                      class="w-full"
                      @click="triggerRandomEvent"
                      :disabled="isLoading"
                    >
                      <SparklesIcon class="w-4 h-4 mr-2" />
                      Losowe Wydarzenie
                    </WfrpButton>
                    
                    <WfrpButton
                      variant="outline"
                      size="sm"
                      class="w-full"
                      @click="saveSession"
                      :disabled="isLoading"
                    >
                      <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
                      Zapisz Sesję
                    </WfrpButton>
                  </div>
                </WfrpCard>

                <!-- Recent Events -->
                <WfrpCard title="Ostatnie Wydarzenia" padding="sm">
                  <div v-if="recentEvents.length === 0" class="text-center py-4">
                    <p class="text-gray-400 text-sm">Brak wydarzeń</p>
                  </div>
                  <div v-else class="space-y-2 max-h-48 overflow-y-auto">
                    <div
                      v-for="event in recentEvents.slice(0, 5)"
                      :key="event.id"
                      class="p-2 rounded bg-wfrp-dark/50 text-sm"
                    >
                      <p class="text-gray-300">{{ event.description }}</p>
                      <p class="text-xs text-gray-500 mt-1">
                        {{ formatTime(event.timestamp) }}
                      </p>
                    </div>
                  </div>
                </WfrpCard>

                <!-- Performance Info (Dev) -->
                <div v-if="isDevelopment">
                  <WfrpCard title="Wydajność" padding="sm">
                    <div class="space-y-1 text-xs text-gray-400">
                      <div class="flex justify-between">
                        <span>Cache Hit Rate:</span>
                        <span>{{ Math.round(cacheStats.hitRate * 100) }}%</span>
                      </div>
                      <div class="flex justify-between">
                        <span>Pamięć AGI:</span>
                        <span>{{ performanceMetrics.memorySize }}</span>
                      </div>
                      <div class="flex justify-between">
                        <span>Przetwarzanie:</span>
                        <span :class="performanceMetrics.isProcessing ? 'text-yellow-400' : 'text-green-400'">
                          {{ performanceMetrics.isProcessing ? 'Aktywne' : 'Gotowe' }}
                        </span>
                      </div>
                    </div>
                  </WfrpCard>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Settings Modal -->
      <WfrpModal
        v-model="showSettings"
        title="Ustawienia Karczmy"
        size="lg"
      >
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Maksymalna liczba NPC
            </label>
            <input
              v-model.number="settings.maxNPCs"
              type="number"
              min="1"
              max="12"
              class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded text-gray-200"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Częstotliwość wydarzeń (minuty)
            </label>
            <input
              v-model.number="settings.eventFrequency"
              type="number"
              min="1"
              max="60"
              class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded text-gray-200"
            />
          </div>
          
          <div class="flex items-center">
            <input
              v-model="settings.autoEvents"
              type="checkbox"
              class="mr-2"
            />
            <label class="text-sm text-gray-300">
              Automatyczne wydarzenia
            </label>
          </div>
        </div>
        
        <template #footer>
          <div class="flex justify-end gap-2">
            <WfrpButton variant="ghost" @click="showSettings = false">
              Anuluj
            </WfrpButton>
            <WfrpButton variant="primary" @click="saveSettings">
              Zapisz
            </WfrpButton>
          </div>
        </template>
      </WfrpModal>
    </div>
  </WfrpErrorBoundary>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, reactive } from 'vue'
import { formatDistanceToNow, formatDuration as formatDurationFns } from 'date-fns'
import { pl } from 'date-fns/locale'
import { useI18n } from '@/composables/useI18n'
import { useAuth } from '@/composables/useSupabase'
import { useOptimizedWarhammerAGI } from '@/composables/useOptimizedWarhammerAGI'
import { useTavernCache } from '@/composables/useTavernCache'
import WfrpErrorBoundary from '@/components/ui/WfrpErrorBoundary.vue'
import WfrpLoadingSpinner from '@/components/ui/WfrpLoadingSpinner.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import TavernChatOptimized from '@/components/tavern/TavernChatOptimized.vue'
import LivingTavernPanel from '@/components/tavern/LivingTavernPanel.vue'
import InteractiveTavernMap from '@/components/tavern/InteractiveTavernMap.vue'
import InteractiveQuestBoard from '@/components/tavern/InteractiveQuestBoard.vue'
import TavernAnalytics from '@/components/tavern/TavernAnalytics.vue'
import {
  BuildingStorefrontIcon,
  PlayIcon,
  StopIcon,
  CogIcon,
  UserPlusIcon,
  SparklesIcon,
  DocumentArrowDownIcon,
  ChatBubbleLeftRightIcon,
  MapIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon
} from '@heroicons/vue/24/outline'
import type { TavernNPC, TavernSession } from '@/types/tavern'

// Composables
const { t } = useI18n()
const { user } = useAuth()
const {
  processUserInput,
  generateNPCResponse,
  currentContext,
  getPerformanceMetrics,
  isProcessing
} = useOptimizedWarhammerAGI()
const { getCacheStats, preloadNPCData } = useTavernCache()

// State
const isLoading = ref(true)
const sessionActive = ref(false)
const showSettings = ref(false)
const isDevelopment = ref(import.meta.env.DEV)
const activeMainTab = ref('chat')

const sessionStartTime = ref<number>(0)
const totalMessages = ref(0)
const currentSession = ref<TavernSession | null>(null)
const activeNPCs = ref<TavernNPC[]>([])
const availableNPCs = ref<TavernNPC[]>([])
const recentEvents = ref<any[]>([])
const generatedQuests = ref<any[]>([])

// Main tabs configuration
const mainTabs = ref([
  {
    id: 'chat',
    name: 'Rozmowy',
    icon: ChatBubbleLeftRightIcon
  },
  {
    id: 'map',
    name: 'Mapa Taverny',
    icon: MapIcon
  },
  {
    id: 'quests',
    name: 'Tablica Ogłoszeń',
    icon: ClipboardDocumentListIcon
  },
  {
    id: 'analytics',
    name: 'Analityka',
    icon: ChartBarIcon
  }
])

// Settings
const settings = reactive({
  maxNPCs: 6,
  eventFrequency: 5,
  autoEvents: true
})

// Computed
const sessionDuration = computed(() => {
  if (!sessionActive.value || !sessionStartTime.value) return 0
  return Date.now() - sessionStartTime.value
})

const tavernContext = computed(() => ({
  atmosphere: currentSession.value?.atmosphere || { mood: 'casual' },
  activeNPCs: activeNPCs.value.length,
  sessionDuration: sessionDuration.value
}))

const cacheStats = computed(() => {
  const stats = getCacheStats()
  return {
    hitRate: stats.hits / (stats.hits + stats.misses) || 0,
    size: stats.size
  }
})

const performanceMetrics = computed(() => getPerformanceMetrics())

// NPC Database (simplified for demo)
const npcTemplates = [
  {
    name: 'Hans Müller',
    race: 'human',
    profession: 'Karczarz',
    current_mood: 'friendly',
    personality: { traits: ['gościnny', 'plotkarz'] },
    backstory: 'Prowadzi karczmę od 20 lat'
  },
  {
    name: 'Greta Steinberg',
    race: 'dwarf',
    profession: 'Kowal',
    current_mood: 'gruff',
    personality: { traits: ['szorstka', 'uczciwa'] },
    backstory: 'Mistrzyni kowalstwa z Karak Kadrin'
  },
  {
    name: 'Wilhelm Steinhart',
    race: 'human',
    profession: 'Kupiec',
    current_mood: 'calculating',
    personality: { traits: ['chciwy', 'sprytny'] },
    backstory: 'Handluje egzotycznymi towarami'
  },
  {
    name: 'Rosie Greenhill',
    race: 'halfling',
    profession: 'Kucharka',
    current_mood: 'cheerful',
    personality: { traits: ['radosna', 'gościnna'] },
    backstory: 'Najlepsza kucharka w okolicy'
  }
]

// Methods
const startTavernSession = async () => {
  try {
    isLoading.value = true
    sessionActive.value = true
    sessionStartTime.value = Date.now()

    // Create session
    currentSession.value = {
      id: `session-${Date.now()}`,
      user_id: user.value?.id || '',
      tavern_name: 'Karczma Czerwonego Księżyca',
      active_npcs: [],
      atmosphere: {
        mood: 'casual',
        crowdLevel: 'moderate',
        noiseLevel: 'normal',
        timeOfDay: 'evening',
        weather: 'clear',
        temperature: 'comfortable',
        lighting: 'dim',
        music: false,
        specialEvents: []
      },
      current_events: [],
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    // Add initial NPCs
    await addInitialNPCs()

    // Preload NPC data for better performance
    await preloadNPCData(activeNPCs.value.map(npc => npc.id))

    // Add session start event
    addEvent({
      id: `event-${Date.now()}`,
      type: 'session_start',
      description: 'Sesja karczemna rozpoczęta. Karczma tętni życiem.',
      timestamp: Date.now()
    })

    console.log('Tavern session started successfully')
  } catch (error) {
    console.error('Failed to start tavern session:', error)
  } finally {
    isLoading.value = false
  }
}

const endTavernSession = async () => {
  try {
    isLoading.value = true

    // Add session end event
    addEvent({
      id: `event-${Date.now()}`,
      type: 'session_end',
      description: 'Sesja karczemna zakończona.',
      timestamp: Date.now()
    })

    // Reset state
    sessionActive.value = false
    activeNPCs.value = []
    currentSession.value = null
    totalMessages.value = 0

    console.log('Tavern session ended successfully')
  } catch (error) {
    console.error('Failed to end tavern session:', error)
  } finally {
    isLoading.value = false
  }
}

const addInitialNPCs = async () => {
  // Add 2-3 random NPCs to start
  const shuffled = [...npcTemplates].sort(() => 0.5 - Math.random())
  const selected = shuffled.slice(0, 3)

  for (const template of selected) {
    const npc: TavernNPC = {
      id: `npc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...template,
      created_at: new Date().toISOString()
    }

    activeNPCs.value.push(npc)

    addEvent({
      id: `event-${Date.now()}-${npc.id}`,
      type: 'npc_arrival',
      description: `${npc.name} wchodzi do karczmy`,
      timestamp: Date.now(),
      npcId: npc.id
    })
  }

  // Update available NPCs
  availableNPCs.value = npcTemplates.filter(template =>
    !activeNPCs.value.some(active => active.name === template.name)
  ).map(template => ({
    id: `available-${template.name}`,
    ...template,
    created_at: new Date().toISOString()
  }))
}

const addRandomNPC = async () => {
  if (activeNPCs.value.length >= settings.maxNPCs) return

  const available = npcTemplates.filter(template =>
    !activeNPCs.value.some(active => active.name === template.name)
  )

  if (available.length === 0) return

  const template = available[Math.floor(Math.random() * available.length)]
  const npc: TavernNPC = {
    id: `npc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...template,
    created_at: new Date().toISOString()
  }

  activeNPCs.value.push(npc)

  // Update available NPCs
  availableNPCs.value = availableNPCs.value.filter(n => n.name !== template.name)

  addEvent({
    id: `event-${Date.now()}-${npc.id}`,
    type: 'npc_arrival',
    description: `${npc.name} dołącza do karczmy`,
    timestamp: Date.now(),
    npcId: npc.id
  })
}

const triggerRandomEvent = async () => {
  const events = [
    'Karczarz ogłasza ostatnie zamówienia',
    'Grupa podróżnych wchodzi do karczmy',
    'Ktoś zaczyna śpiewać starą pieśń',
    'Wybuchła kłótnia przy jednym ze stołów',
    'Kupiec oferuje swoje towary',
    'Nadchodzi burza - słychać grzmoty'
  ]

  const event = events[Math.floor(Math.random() * events.length)]

  addEvent({
    id: `event-${Date.now()}`,
    type: 'random_event',
    description: event,
    timestamp: Date.now()
  })
}

const saveSession = async () => {
  const sessionData = {
    session: currentSession.value,
    npcs: activeNPCs.value,
    events: recentEvents.value,
    duration: sessionDuration.value,
    messages: totalMessages.value
  }

  const blob = new Blob([JSON.stringify(sessionData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tavern-session-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const addEvent = (event: any) => {
  recentEvents.value.unshift(event)

  // Keep only last 20 events
  if (recentEvents.value.length > 20) {
    recentEvents.value = recentEvents.value.slice(0, 20)
  }
}

const saveSettings = () => {
  // Save settings to localStorage or backend
  localStorage.setItem('tavern-settings', JSON.stringify(settings))
  showSettings.value = false
}

// Event handlers
const handleNPCMoodChange = (npcId: string, newMood: string) => {
  const npc = activeNPCs.value.find(n => n.id === npcId)
  if (npc) {
    npc.current_mood = newMood
    addEvent({
      id: `mood-${Date.now()}`,
      type: 'mood_change',
      description: `${npc.name} zmienia nastrój na ${newMood}`,
      timestamp: Date.now(),
      npcId
    })
  }
}

const handleConversationEvent = (event: any) => {
  addEvent({
    id: `conv-${Date.now()}`,
    type: 'conversation',
    description: event.description || 'Wydarzenie w rozmowie',
    timestamp: Date.now(),
    ...event
  })

  if (event.type === 'message') {
    totalMessages.value++
  }
}

const handleNPCRelationshipChange = (npcId: string, targetId: string, change: number) => {
  console.log('Relationship change:', npcId, targetId, change)
  // Handle relationship changes between NPCs
}

// New event handlers for enhanced components
const handleTavernEvent = (event: any) => {
  recentEvents.value.unshift(event)

  // Keep only last 50 events
  if (recentEvents.value.length > 50) {
    recentEvents.value = recentEvents.value.slice(0, 50)
  }

  console.log('Tavern event:', event)
}

const handleGossipGenerated = (gossip: any) => {
  console.log('Gossip generated:', gossip)

  // Add gossip as a low-priority event
  addEvent({
    id: `gossip-${Date.now()}`,
    type: 'gossip',
    description: `Nowa plotka: "${gossip.content.substring(0, 50)}..."`,
    timestamp: Date.now()
  })
}

const handleQuestCreated = (quest: any) => {
  generatedQuests.value.unshift(quest)
  console.log('Quest created:', quest)

  addEvent({
    id: `quest-created-${Date.now()}`,
    type: 'quest_created',
    description: `Nowe zadanie: ${quest.title}`,
    timestamp: Date.now()
  })
}

const handleTavernAction = (action: string, data?: any) => {
  console.log('Tavern action:', action, data)

  switch (action) {
    case 'add-stranger':
      // Add mysterious stranger to NPCs
      const stranger = createMysteriousStranger()
      activeNPCs.value.push(stranger)
      break

    case 'start-brawl':
      // Trigger brawl event
      addEvent({
        type: 'conflict',
        description: 'Wybuchła bójka w karczmie!',
        participants: data?.participants || [],
        timestamp: Date.now()
      })
      break

    case 'change-weather':
      // Update session atmosphere
      if (currentSession.value?.atmosphere) {
        currentSession.value.atmosphere.weather = data?.weather || 'stormy'
      }
      break
  }
}

// Map event handlers
const handleMapNPCSelect = (npc: any) => {
  console.log('Map NPC selected:', npc)
  // Could open NPC detail panel or start conversation
}

const handleMapTableSelect = (table: any) => {
  console.log('Map table selected:', table)
  // Could show table occupants or allow joining conversation
}

const handleMapAreaInteract = (area: string, action: string) => {
  console.log('Map area interaction:', area, action)

  addEvent({
    type: 'area_interaction',
    description: `Interakcja z ${area}`,
    timestamp: Date.now()
  })
}

const handleMapEvent = (event: any) => {
  console.log('Map event:', event)
}

// Quest board handlers
const handleQuestSelected = (quest: any) => {
  console.log('Quest selected:', quest)
}

const handleQuestGenerated = (quest: any) => {
  generatedQuests.value.unshift(quest)
  console.log('Quest generated:', quest)
}

const handleQuestUsed = (quest: any) => {
  console.log('Quest used for session:', quest)

  addEvent({
    type: 'quest_started',
    description: `Rozpoczęto zadanie: ${quest.title}`,
    timestamp: Date.now()
  })
}

// Utility functions
const formatTime = (timestamp: number) => {
  return formatDistanceToNow(new Date(timestamp), {
    addSuffix: true,
    locale: pl
  })
}

const formatDuration = (duration: number) => {
  return formatDurationFns({ seconds: Math.floor(duration / 1000) })
}

const createMysteriousStranger = (): TavernNPC => {
  const strangerNames = [
    'Tajemniczy Nieznajomy',
    'Postać w Płaszczu',
    'Zamaskowany Wędrowiec',
    'Cichy Obserwator'
  ]

  const name = strangerNames[Math.floor(Math.random() * strangerNames.length)]

  return {
    id: `stranger-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    race: 'human',
    profession: 'Nieznana',
    current_mood: 'mysterious',
    personality: { traits: ['tajemniczy', 'obserwujący'] },
    backstory: 'Nikt nie wie skąd przyszedł ani czego szuka...',
    created_at: new Date().toISOString()
  }
}

// Lifecycle
onMounted(async () => {
  try {
    // Load settings
    const savedSettings = localStorage.getItem('tavern-settings')
    if (savedSettings) {
      Object.assign(settings, JSON.parse(savedSettings))
    }

    // Initialize available NPCs
    availableNPCs.value = npcTemplates.map(template => ({
      id: `available-${template.name}`,
      ...template,
      created_at: new Date().toISOString()
    }))

  } catch (error) {
    console.error('Failed to initialize tavern:', error)
  } finally {
    isLoading.value = false
  }
})

onUnmounted(() => {
  // Cleanup if needed
  if (sessionActive.value) {
    endTavernSession()
  }
})
</script>

<style scoped>
.tavern-background {
  filter: sepia(20%) saturate(80%) hue-rotate(15deg);
}

/* Smooth transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Custom scrollbar for sidebar */
.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: rgba(212, 175, 55, 0.3);
  border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: rgba(212, 175, 55, 0.5);
}
</style>
