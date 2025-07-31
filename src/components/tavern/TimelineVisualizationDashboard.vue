<template>
  <WfrpCard title="Autonomiczna Oś Czasu - Dashboard" padding="lg" class="timeline-dashboard">
    <div class="space-y-6">
      <!-- Timeline Controls -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center space-x-4">
          <WfrpButton
            :variant="timelineActive ? 'primary' : 'outline'"
            size="sm"
            @click="toggleTimeline"
          >
            <PlayIcon v-if="!timelineActive" class="w-4 h-4 mr-2" />
            <PauseIcon v-else class="w-4 h-4 mr-2" />
            {{ timelineActive ? t('timeline.pause') : t('timeline.start') }}
          </WfrpButton>
          
          <div class="flex items-center space-x-2">
            <span class="text-sm text-gray-400">{{ t('timeline.speed') }}:</span>
            <select
              v-model="timelineSpeed"
              @change="updateTimelineSpeed"
              class="px-2 py-1 bg-wfrp-gray border border-wfrp-gray-light rounded text-white text-sm"
            >
              <option value="0.5">0.5x</option>
              <option value="1">1x</option>
              <option value="2">2x</option>
              <option value="5">5x</option>
            </select>
          </div>
        </div>

        <div class="flex items-center space-x-4">
          <div class="text-sm">
            <span class="text-gray-400">{{ t('timeline.activeEvents') }}:</span>
            <span class="text-wfrp-gold font-semibold ml-1">{{ activeEvents.length }}</span>
          </div>
          <div class="text-sm">
            <span class="text-gray-400">{{ t('timeline.queuedEvents') }}:</span>
            <span class="text-white font-semibold ml-1">{{ queuedEvents.length }}</span>
          </div>
        </div>
      </div>

      <!-- Event Filters -->
      <div class="flex flex-wrap gap-2">
        <WfrpButton
          v-for="category in eventCategories"
          :key="category"
          :variant="selectedCategories.includes(category) ? 'primary' : 'ghost'"
          size="xs"
          @click="toggleCategory(category)"
        >
          {{ t(`timeline.categories.${category}`) }}
        </WfrpButton>
      </div>

      <!-- Timeline Visualization -->
      <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('timeline.eventTimeline') }}</h3>
          <div class="text-sm text-gray-400">
            {{ t('timeline.currentTime') }}: {{ formatCurrentTime() }}
          </div>
        </div>

        <!-- Timeline Track -->
        <div class="relative">
          <!-- Time markers -->
          <div class="flex justify-between text-xs text-gray-500 mb-2">
            <span v-for="marker in timeMarkers" :key="marker">{{ marker }}</span>
          </div>

          <!-- Timeline bar -->
          <div class="relative h-8 bg-wfrp-gray rounded-lg overflow-hidden">
            <!-- Current time indicator -->
            <div
              class="absolute top-0 bottom-0 w-0.5 bg-wfrp-gold z-10"
              :style="{ left: `${currentTimePosition}%` }"
            ></div>

            <!-- Event blocks -->
            <div
              v-for="event in visibleTimelineEvents"
              :key="event.id"
              class="absolute top-1 bottom-1 rounded cursor-pointer transition-all hover:opacity-80"
              :class="getEventColor(event.event_category)"
              :style="getEventPosition(event)"
              :title="getEventTooltip(event)"
              @click="selectEvent(event)"
            ></div>
          </div>

          <!-- Event labels -->
          <div class="mt-2 space-y-1">
            <div
              v-for="event in visibleTimelineEvents.slice(0, 5)"
              :key="event.id"
              class="flex items-center justify-between text-xs"
            >
              <div class="flex items-center space-x-2">
                <div
                  class="w-2 h-2 rounded-full"
                  :class="getEventColor(event.event_category)"
                ></div>
                <span class="text-white">{{ getEventTitle(event) }}</span>
              </div>
              <span class="text-gray-400">{{ formatEventTime(event.scheduled_time) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Active Events -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <!-- Current Events -->
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('timeline.currentEvents') }}</h3>
          <div class="space-y-3 max-h-64 overflow-y-auto">
            <div
              v-for="event in activeEvents"
              :key="event.id"
              class="border border-wfrp-gray-light rounded-lg p-3 hover:border-wfrp-gold transition-colors cursor-pointer"
              @click="selectEvent(event)"
            >
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-2">
                  <div
                    class="w-3 h-3 rounded-full"
                    :class="getEventColor(event.event_category)"
                  ></div>
                  <span class="font-medium text-white">{{ getEventTitle(event) }}</span>
                </div>
                <span class="text-xs text-gray-400">{{ event.priority }}</span>
              </div>
              <p class="text-sm text-gray-300">{{ getEventDescription(event) }}</p>
              <div class="flex items-center justify-between mt-2">
                <div class="flex items-center space-x-2">
                  <UsersIcon class="w-3 h-3 text-gray-400" />
                  <span class="text-xs text-gray-400">{{ event.participants.length }} BN</span>
                </div>
                <div class="flex space-x-1">
                  <WfrpButton
                    variant="ghost"
                    size="xs"
                    @click.stop="interventeEvent(event)"
                    :title="t('timeline.intervene')"
                  >
                    <HandRaisedIcon class="w-3 h-3" />
                  </WfrpButton>
                  <WfrpButton
                    variant="ghost"
                    size="xs"
                    @click.stop="cancelEvent(event)"
                    :title="t('timeline.cancel')"
                    class="text-red-400 hover:text-red-300"
                  >
                    <XMarkIcon class="w-3 h-3" />
                  </WfrpButton>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Upcoming Events -->
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('timeline.upcomingEvents') }}</h3>
          <div class="space-y-3 max-h-64 overflow-y-auto">
            <div
              v-for="event in queuedEvents.slice(0, 10)"
              :key="event.id"
              class="border border-wfrp-gray-light rounded-lg p-3 hover:border-wfrp-gold transition-colors cursor-pointer"
              @click="selectEvent(event)"
            >
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-2">
                  <div
                    class="w-3 h-3 rounded-full"
                    :class="getEventColor(event.event_category)"
                  ></div>
                  <span class="font-medium text-white">{{ getEventTitle(event) }}</span>
                </div>
                <span class="text-xs text-gray-400">
                  {{ getTimeUntilEvent(event.scheduled_time) }}
                </span>
              </div>
              <p class="text-sm text-gray-300">{{ getEventDescription(event) }}</p>
              <div class="flex items-center justify-between mt-2">
                <div class="flex items-center space-x-2">
                  <UsersIcon class="w-3 h-3 text-gray-400" />
                  <span class="text-xs text-gray-400">{{ event.participants.length }} BN</span>
                </div>
                <div class="flex space-x-1">
                  <WfrpButton
                    variant="ghost"
                    size="xs"
                    @click.stop="modifyEvent(event)"
                    :title="t('timeline.modify')"
                  >
                    <PencilIcon class="w-3 h-3" />
                  </WfrpButton>
                  <WfrpButton
                    variant="ghost"
                    size="xs"
                    @click.stop="cancelEvent(event)"
                    :title="t('timeline.cancel')"
                    class="text-red-400 hover:text-red-300"
                  >
                    <XMarkIcon class="w-3 h-3" />
                  </WfrpButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Event Statistics -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ eventStats.total }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.totalEvents') }}</div>
        </div>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-green-400">{{ eventStats.completed }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.completed') }}</div>
        </div>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-red-400">{{ eventStats.cancelled }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.cancelled') }}</div>
        </div>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 text-center">
          <div class="text-2xl font-bold text-yellow-400">{{ eventStats.interventions }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.interventions') }}</div>
        </div>
      </div>
    </div>

    <!-- Event Detail Modal -->
    <EventDetailModal
      v-if="selectedEvent"
      :event="selectedEvent"
      @close="selectedEvent = null"
      @intervene="handleEventIntervention"
      @modify="handleEventModification"
      @cancel="handleEventCancellation"
    />
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { AutonomousTimelineEngine } from '@/services/autonomous-timeline-engine'
import { EnhancedEventProcessor } from '@/services/enhanced-event-processor'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import EventDetailModal from './EventDetailModal.vue'
import {
  PlayIcon,
  PauseIcon,
  UsersIcon,
  HandRaisedIcon,
  XMarkIcon,
  PencilIcon
} from '@heroicons/vue/24/outline'
import type { AutonomousEvent } from '@/types/ai-agents'

const { t } = useI18n()

// State
const timelineEngine = new AutonomousTimelineEngine()
const eventProcessor = new EnhancedEventProcessor()
const timelineActive = ref(false)
const timelineSpeed = ref(1)
const selectedEvent = ref<AutonomousEvent | null>(null)
const currentTime = ref(new Date())
const refreshInterval = ref<NodeJS.Timeout | null>(null)

const selectedCategories = ref<string[]>(['social', 'conflict', 'economic', 'environmental'])
const eventCategories = ['social', 'conflict', 'economic', 'environmental', 'narrative']

// Mock data - in real implementation, this would come from the timeline engine
const activeEvents = ref<AutonomousEvent[]>([])
const queuedEvents = ref<AutonomousEvent[]>([])
const eventHistory = ref<AutonomousEvent[]>([])

// Computed
const visibleTimelineEvents = computed(() => {
  return [...activeEvents.value, ...queuedEvents.value]
    .filter(event => selectedCategories.value.includes(event.event_category))
    .sort((a, b) => new Date(a.scheduled_time).getTime() - new Date(b.scheduled_time).getTime())
})

const timeMarkers = computed(() => {
  const now = currentTime.value
  const markers = []
  for (let i = -2; i <= 2; i++) {
    const time = new Date(now.getTime() + i * 15 * 60 * 1000) // 15-minute intervals
    markers.push(time.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }))
  }
  return markers
})

const currentTimePosition = computed(() => {
  // Position of current time on the timeline (0-100%)
  return 50 // Center position for current time
})

const eventStats = computed(() => {
  return {
    total: eventHistory.value.length + activeEvents.value.length + queuedEvents.value.length,
    completed: eventHistory.value.filter(e => e.status === 'completed').length,
    cancelled: eventHistory.value.filter(e => e.status === 'cancelled').length,
    interventions: eventHistory.value.filter(e => e.event_data?.intervention).length
  }
})

// Methods
const toggleTimeline = () => {
  timelineActive.value = !timelineActive.value
  // In real implementation, this would start/stop the timeline engine
}

const updateTimelineSpeed = () => {
  // In real implementation, this would update the timeline engine speed
  console.log(`Timeline speed updated to ${timelineSpeed.value}x`)
}

const toggleCategory = (category: string) => {
  const index = selectedCategories.value.indexOf(category)
  if (index > -1) {
    selectedCategories.value.splice(index, 1)
  } else {
    selectedCategories.value.push(category)
  }
}

const selectEvent = (event: AutonomousEvent) => {
  selectedEvent.value = event
}

const interventeEvent = (event: AutonomousEvent) => {
  // Handle event intervention
  console.log(`Intervening in event: ${event.id}`)
}

const modifyEvent = (event: AutonomousEvent) => {
  // Handle event modification
  console.log(`Modifying event: ${event.id}`)
}

const cancelEvent = (event: AutonomousEvent) => {
  // Handle event cancellation
  console.log(`Cancelling event: ${event.id}`)
}

const getEventColor = (category: string): string => {
  const colors = {
    social: 'bg-blue-500',
    conflict: 'bg-red-500',
    economic: 'bg-green-500',
    environmental: 'bg-yellow-500',
    narrative: 'bg-purple-500'
  }
  return colors[category] || 'bg-gray-500'
}

const getEventPosition = (event: AutonomousEvent): { left: string; width: string } => {
  // Calculate position based on scheduled time
  const now = currentTime.value.getTime()
  const eventTime = new Date(event.scheduled_time).getTime()
  const timeDiff = eventTime - now
  const hourInMs = 60 * 60 * 1000
  
  // Position relative to current time (center at 50%)
  const position = 50 + (timeDiff / hourInMs) * 10 // 10% per hour
  
  return {
    left: `${Math.max(0, Math.min(95, position))}%`,
    width: '4%'
  }
}

const getEventTitle = (event: AutonomousEvent): string => {
  return t(`timeline.eventTypes.${event.event_type}`) || event.event_type
}

const getEventDescription = (event: AutonomousEvent): string => {
  return event.event_data?.description || t('timeline.noDescription')
}

const getEventTooltip = (event: AutonomousEvent): string => {
  return `${getEventTitle(event)} - ${formatEventTime(event.scheduled_time)}`
}

const formatCurrentTime = (): string => {
  return currentTime.value.toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const formatEventTime = (timeString: string): string => {
  return new Date(timeString).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getTimeUntilEvent = (timeString: string): string => {
  const eventTime = new Date(timeString).getTime()
  const now = currentTime.value.getTime()
  const diff = eventTime - now
  
  if (diff < 0) return t('timeline.overdue')
  
  const minutes = Math.floor(diff / (1000 * 60))
  if (minutes < 60) return t('timeline.inMinutes', { minutes })
  
  const hours = Math.floor(minutes / 60)
  return t('timeline.inHours', { hours })
}

const handleEventIntervention = (event: AutonomousEvent, interventionType: string) => {
  // Handle intervention from modal
  console.log(`Intervention: ${interventionType} on event ${event.id}`)
  selectedEvent.value = null
}

const handleEventModification = (event: AutonomousEvent, modifications: any) => {
  // Handle modification from modal
  console.log(`Modifying event ${event.id}:`, modifications)
  selectedEvent.value = null
}

const handleEventCancellation = (event: AutonomousEvent) => {
  // Handle cancellation from modal
  console.log(`Cancelling event ${event.id}`)
  selectedEvent.value = null
}

const refreshData = () => {
  currentTime.value = new Date()
  // In real implementation, refresh event data from timeline engine
}

// Lifecycle
onMounted(() => {
  // Start refresh interval
  refreshInterval.value = setInterval(refreshData, 1000)
  
  // Load initial data
  refreshData()
})

onUnmounted(() => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
  }
})
</script>

<style scoped>
.timeline-dashboard {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(20, 20, 20, 0.95));
  border: 1px solid rgba(212, 175, 55, 0.3);
}

.timeline-track {
  background: linear-gradient(90deg, 
    rgba(212, 175, 55, 0.1) 0%, 
    rgba(212, 175, 55, 0.3) 50%, 
    rgba(212, 175, 55, 0.1) 100%
  );
}
</style>
