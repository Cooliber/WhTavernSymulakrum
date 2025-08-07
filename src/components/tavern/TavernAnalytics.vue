<template>
  <div class="tavern-analytics space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-medieval font-semibold text-wfrp-gold">
        {{ t('tavern.analytics.title') }}
      </h2>
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-400">
          {{ t('tavern.analytics.lastUpdate') }}: {{ formatTime(Date.now()) }}
        </span>
        <WfrpButton
          variant="ghost"
          size="sm"
          @click="refreshAnalytics"
          title="Odśwież dane"
        >
          <ArrowPathIcon class="w-4 h-4" />
        </WfrpButton>
      </div>
    </div>

    <!-- Key Metrics -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <WfrpCard title="Aktywność Sesji" padding="sm">
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ sessionMetrics.duration }}</div>
          <div class="text-sm text-gray-400">Czas trwania</div>
        </div>
      </WfrpCard>

      <WfrpCard title="Postacie NPC" padding="sm">
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ npcMetrics.total }}</div>
          <div class="text-sm text-gray-400">Łącznie postaci</div>
        </div>
      </WfrpCard>

      <WfrpCard title="Wydarzenia" padding="sm">
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ eventMetrics.total }}</div>
          <div class="text-sm text-gray-400">Wszystkich wydarzeń</div>
        </div>
      </WfrpCard>

      <WfrpCard title="Wydajność" padding="sm">
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ performanceScore }}%</div>
          <div class="text-sm text-gray-400">Wynik wydajności</div>
        </div>
      </WfrpCard>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- NPC Activity Chart -->
      <WfrpCard title="Aktywność NPC" padding="md">
        <div class="space-y-3">
          <div v-for="npc in npcActivityData" :key="npc.id" 
               class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full" 
                   :style="{ backgroundColor: npc.color }"></div>
              <span class="text-sm text-gray-300">{{ npc.name }}</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div class="h-full transition-all duration-500"
                     :style="{ 
                       width: npc.activity + '%', 
                       backgroundColor: npc.color 
                     }"></div>
              </div>
              <span class="text-xs text-gray-400 w-8">{{ npc.activity }}%</span>
            </div>
          </div>
        </div>
      </WfrpCard>

      <!-- Event Timeline -->
      <WfrpCard title="Oś Czasu Wydarzeń" padding="md">
        <div class="space-y-2 max-h-64 overflow-y-auto">
          <div v-for="event in recentEventsSample" :key="event.id"
               class="flex items-center gap-3 p-2 rounded bg-wfrp-gray/20">
            <div class="w-2 h-2 rounded-full flex-shrink-0"
                 :class="getEventColorClass(event.type)"></div>
            <div class="flex-1 min-w-0">
              <p class="text-sm text-gray-300 truncate">{{ event.description }}</p>
              <p class="text-xs text-gray-500">{{ formatTime(event.timestamp) }}</p>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Detailed Statistics -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Session Statistics -->
      <WfrpCard title="Statystyki Sesji" padding="md">
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-400">Rozpoczęta:</span>
            <span class="text-gray-300">{{ formatTime(session?.created_at) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Atmosfera:</span>
            <span class="text-wfrp-gold capitalize">{{ session?.atmosphere?.mood || 'neutral' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Poziom tłumu:</span>
            <span class="text-gray-300">{{ session?.atmosphere?.crowdLevel || 'moderate' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Pogoda:</span>
            <span class="text-gray-300">{{ session?.atmosphere?.weather || 'clear' }}</span>
          </div>
        </div>
      </WfrpCard>

      <!-- NPC Statistics -->
      <WfrpCard title="Statystyki NPC" padding="md">
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-400">Aktywne NPC:</span>
            <span class="text-wfrp-gold">{{ npcMetrics.active }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Najaktywniejszy:</span>
            <span class="text-gray-300">{{ npcMetrics.mostActive?.name || 'Brak' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Średni nastrój:</span>
            <span class="text-gray-300 capitalize">{{ npcMetrics.averageMood }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Konflikty:</span>
            <span class="text-gray-300">{{ npcMetrics.conflicts }}</span>
          </div>
        </div>
      </WfrpCard>

      <!-- Performance Metrics -->
      <WfrpCard title="Metryki Wydajności" padding="md">
        <div class="space-y-3">
          <div class="flex justify-between">
            <span class="text-gray-400">Cache Hit Rate:</span>
            <span class="text-wfrp-gold">{{ performanceMetrics?.cacheHitRate || 0 }}%</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Pamięć AGI:</span>
            <span class="text-gray-300">{{ performanceMetrics?.memorySize || 0 }} wpisów</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Status przetwarzania:</span>
            <span :class="performanceMetrics?.isProcessing ? 'text-yellow-400' : 'text-green-400'">
              {{ performanceMetrics?.isProcessing ? 'Aktywne' : 'Gotowe' }}
            </span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-400">Kolejka zadań:</span>
            <span class="text-gray-300">{{ performanceMetrics?.queueSize || 0 }}</span>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Export Options -->
    <WfrpCard title="Eksport Danych" padding="md">
      <div class="flex items-center justify-between">
        <p class="text-gray-400">
          Eksportuj dane analityczne sesji do dalszej analizy
        </p>
        <div class="flex gap-2">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="exportAnalytics('json')"
          >
            <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
            JSON
          </WfrpButton>
          <WfrpButton
            variant="outline"
            size="sm"
            @click="exportAnalytics('csv')"
          >
            <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
            CSV
          </WfrpButton>
        </div>
      </div>
    </WfrpCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { pl } from 'date-fns/locale'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import {
  ArrowPathIcon,
  DocumentArrowDownIcon
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  session?: any
  npcs?: any[]
  events?: any[]
  performanceMetrics?: any
}

const props = withDefaults(defineProps<Props>(), {
  session: null,
  npcs: () => [],
  events: () => [],
  performanceMetrics: () => ({})
})

// Composables
const { t } = useI18n()

// Computed analytics
const sessionMetrics = computed(() => {
  const startTime = props.session?.created_at ? new Date(props.session.created_at).getTime() : Date.now()
  const duration = Date.now() - startTime
  
  return {
    duration: formatDuration(duration),
    startTime: formatTime(startTime)
  }
})

const npcMetrics = computed(() => {
  const npcs = props.npcs || []
  const total = npcs.length
  const active = npcs.filter(npc => npc.isActive).length
  
  // Find most active NPC (placeholder logic)
  const mostActive = npcs.reduce((prev, current) => 
    (prev.messageCount || 0) > (current.messageCount || 0) ? prev : current, 
    npcs[0]
  )
  
  // Calculate average mood
  const moods = npcs.map(npc => npc.current_mood || 'neutral')
  const moodCounts = moods.reduce((acc, mood) => {
    acc[mood] = (acc[mood] || 0) + 1
    return acc
  }, {} as Record<string, number>)
  
  const averageMood = Object.keys(moodCounts).reduce((a, b) => 
    moodCounts[a] > moodCounts[b] ? a : b, 'neutral'
  )
  
  const conflicts = (props.events || []).filter(e => e.type === 'conflict').length
  
  return {
    total,
    active,
    mostActive,
    averageMood,
    conflicts
  }
})

const eventMetrics = computed(() => {
  const events = props.events || []
  return {
    total: events.length,
    byType: events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)
  }
})

const performanceScore = computed(() => {
  const cacheHitRate = props.performanceMetrics?.cacheHitRate || 0
  const memoryEfficiency = Math.max(0, 100 - (props.performanceMetrics?.memorySize || 0) * 2)
  const processingEfficiency = props.performanceMetrics?.isProcessing ? 80 : 100
  
  return Math.round((cacheHitRate + memoryEfficiency + processingEfficiency) / 3)
})

const npcActivityData = computed(() => {
  const colors = ['#3b82f6', '#f97316', '#10b981', '#eab308', '#dc2626', '#8b5cf6']
  
  return (props.npcs || []).map((npc, index) => ({
    id: npc.id,
    name: npc.name,
    activity: Math.floor(Math.random() * 100), // Placeholder - would be real activity data
    color: colors[index % colors.length]
  }))
})

const recentEventsSample = computed(() => {
  return (props.events || []).slice(0, 10)
})

// Methods
const formatTime = (timestamp: number | string) => {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp)
  return formatDistanceToNow(date, { addSuffix: true, locale: pl })
}

const formatDuration = (duration: number) => {
  const minutes = Math.floor(duration / 60000)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`
  }
  return `${minutes}m`
}

const getEventColorClass = (type: string) => {
  const classes = {
    arrival: 'bg-blue-500',
    conflict: 'bg-red-500',
    mystery: 'bg-purple-500',
    atmosphere: 'bg-gray-500',
    quest_created: 'bg-green-500',
    gossip: 'bg-yellow-500'
  }
  return classes[type as keyof typeof classes] || 'bg-gray-500'
}

const refreshAnalytics = () => {
  // Refresh analytics data
  console.log('Refreshing analytics...')
}

const exportAnalytics = (format: 'json' | 'csv') => {
  const data = {
    session: props.session,
    npcs: props.npcs,
    events: props.events,
    metrics: {
      session: sessionMetrics.value,
      npcs: npcMetrics.value,
      events: eventMetrics.value,
      performance: performanceScore.value
    },
    exportedAt: new Date().toISOString()
  }
  
  let content: string
  let filename: string
  let mimeType: string
  
  if (format === 'json') {
    content = JSON.stringify(data, null, 2)
    filename = `tavern-analytics-${Date.now()}.json`
    mimeType = 'application/json'
  } else {
    // Simple CSV export
    content = 'Type,Value\n'
    content += `Session Duration,${sessionMetrics.value.duration}\n`
    content += `Total NPCs,${npcMetrics.value.total}\n`
    content += `Total Events,${eventMetrics.value.total}\n`
    content += `Performance Score,${performanceScore.value}%\n`
    
    filename = `tavern-analytics-${Date.now()}.csv`
    mimeType = 'text/csv'
  }
  
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.tavern-analytics {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
