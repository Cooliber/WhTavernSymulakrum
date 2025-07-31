<template>
  <div class="tavern-status-indicator">
    <!-- Engine Status -->
    <div class="flex items-center space-x-2 text-sm">
      <div 
        class="w-3 h-3 rounded-full"
        :class="statusColor"
        :title="statusText"
      ></div>
      <span class="text-gray-400">{{ statusText }}</span>
    </div>

    <!-- Activity Indicators -->
    <div v-if="engineStatus.running" class="flex items-center space-x-4 text-xs text-gray-500 mt-1">
      <div class="flex items-center space-x-1">
        <UsersIcon class="w-3 h-3" />
        <span>{{ engineStatus.activeNPCCount }} BN</span>
      </div>
      
      <div class="flex items-center space-x-1">
        <ChatBubbleLeftRightIcon class="w-3 h-3" />
        <span>{{ engineStatus.activeConversationCount }} rozmów</span>
      </div>
      
      <div v-if="timeSinceLastActivity" class="flex items-center space-x-1">
        <ClockIcon class="w-3 h-3" />
        <span>{{ timeSinceLastActivity }}</span>
      </div>
    </div>

    <!-- Real-time Activity Feed -->
    <div v-if="showActivityFeed && recentActivities.length > 0" class="mt-2 space-y-1">
      <div class="text-xs text-gray-400 font-medium">{{ t('tavern.recentActivity') }}:</div>
      <div class="max-h-20 overflow-y-auto space-y-1">
        <div
          v-for="activity in recentActivities.slice(0, 3)"
          :key="activity.id"
          class="text-xs text-gray-500 p-1 rounded bg-wfrp-dark bg-opacity-30"
        >
          <span class="text-wfrp-gold">{{ formatTime(activity.timestamp) }}</span>
          - {{ activity.description }}
        </div>
      </div>
    </div>

    <!-- Toggle Activity Feed -->
    <button
      v-if="engineStatus.running"
      @click="showActivityFeed = !showActivityFeed"
      class="text-xs text-gray-400 hover:text-wfrp-gold transition-colors mt-1"
    >
      {{ showActivityFeed ? t('tavern.hideActivity') : t('tavern.showActivity') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { useI18n } from '@/composables/useI18n'
import { useTavernEngine } from '@/composables/useTavernEngine'
import {
  UsersIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
} from '@heroicons/vue/24/outline'

interface TavernActivity {
  id: string
  type: 'conversation_start' | 'conversation_end' | 'npc_join' | 'npc_leave' | 'message_sent' | 'atmosphere_change'
  description: string
  timestamp: number
}

const { t } = useI18n()
const { engineStatus } = useTavernEngine()

// State
const showActivityFeed = ref(false)
const recentActivities = ref<TavernActivity[]>([])
const activityUpdateInterval = ref<NodeJS.Timeout | null>(null)

// Computed
const statusColor = computed(() => {
  if (!engineStatus.value.sessionActive) return 'bg-gray-500'
  if (engineStatus.value.running) return 'bg-green-500 animate-pulse'
  return 'bg-yellow-500'
})

const statusText = computed(() => {
  if (!engineStatus.value.sessionActive) return t('tavern.status.inactive')
  if (engineStatus.value.running) return t('tavern.status.active')
  return t('tavern.status.paused')
})

const timeSinceLastActivity = computed(() => {
  if (!engineStatus.value.lastActivity) return null
  return formatDistanceToNow(engineStatus.value.lastActivity, { addSuffix: true })
})

// Methods
const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const addActivity = (activity: Omit<TavernActivity, 'id'>) => {
  const newActivity: TavernActivity = {
    id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...activity
  }
  
  recentActivities.value.unshift(newActivity)
  
  // Keep only last 10 activities
  if (recentActivities.value.length > 10) {
    recentActivities.value = recentActivities.value.slice(0, 10)
  }
}

const simulateActivity = () => {
  // This would normally be connected to real tavern events
  // For now, simulate some activity for demonstration
  if (engineStatus.value.running && Math.random() < 0.3) {
    const activities = [
      {
        type: 'message_sent' as const,
        description: 'BN wymienił uwagi o pogodzie',
        timestamp: Date.now()
      },
      {
        type: 'atmosphere_change' as const,
        description: 'Atmosfera w karczmie się zmieniła',
        timestamp: Date.now()
      },
      {
        type: 'conversation_start' as const,
        description: 'Rozpoczęła się nowa rozmowa',
        timestamp: Date.now()
      }
    ]
    
    const randomActivity = activities[Math.floor(Math.random() * activities.length)]
    addActivity(randomActivity)
  }
}

// Lifecycle
onMounted(() => {
  // Start activity simulation (in real app, this would listen to actual events)
  activityUpdateInterval.value = setInterval(simulateActivity, 5000)
})

onUnmounted(() => {
  if (activityUpdateInterval.value) {
    clearInterval(activityUpdateInterval.value)
  }
})
</script>

<style scoped>
.tavern-status-indicator {
  @apply p-3 rounded-lg bg-wfrp-gray bg-opacity-30 border border-wfrp-gray-light;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: .5;
  }
}
</style>
