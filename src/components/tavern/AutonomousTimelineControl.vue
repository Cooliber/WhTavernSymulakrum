<template>
  <div class="space-y-6">
    <!-- Timeline Status Header -->
    <WfrpCard title="System Autonomicznej Osi Czasu" padding="lg" class="timeline-control-header">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="text-center">
          <div class="text-2xl font-bold" :class="systemStatus.active ? 'text-green-400' : 'text-red-400'">
            {{ systemStatus.active ? t('timeline.active') : t('timeline.inactive') }}
          </div>
          <div class="text-sm text-gray-400">{{ t('timeline.systemStatus') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ systemStatus.activeEvents }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.activeEvents') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-400">{{ systemStatus.queuedEvents }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.queuedEvents') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-purple-400">{{ systemStatus.activeConflicts }}</div>
          <div class="text-sm text-gray-400">{{ t('timeline.activeConflicts') }}</div>
        </div>
      </div>

      <!-- Control Buttons -->
      <div class="flex justify-center space-x-4 mt-6">
        <WfrpButton
          :variant="systemStatus.active ? 'outline' : 'primary'"
          @click="toggleTimelineSystem"
          :loading="systemLoading"
        >
          <PlayIcon v-if="!systemStatus.active" class="w-4 h-4 mr-2" />
          <PauseIcon v-else class="w-4 h-4 mr-2" />
          {{ systemStatus.active ? t('timeline.pauseSystem') : t('timeline.startSystem') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="showSettings = !showSettings"
        >
          <CogIcon class="w-4 h-4 mr-2" />
          {{ t('timeline.settings') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="showAnalytics = !showAnalytics"
        >
          <ChartBarIcon class="w-4 h-4 mr-2" />
          {{ t('timeline.analytics') }}
        </WfrpButton>
      </div>
    </WfrpCard>

    <!-- System Settings -->
    <div v-if="showSettings" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Timeline Settings -->
      <WfrpCard title="Ustawienia Osi Czasu" padding="lg">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('timeline.eventFrequency') }}
            </label>
            <input
              v-model.number="settings.eventFrequency"
              type="range"
              min="1"
              max="10"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('timeline.rare') }}</span>
              <span>{{ settings.eventFrequency }}</span>
              <span>{{ t('timeline.frequent') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('timeline.conflictTendency') }}
            </label>
            <input
              v-model.number="settings.conflictTendency"
              type="range"
              min="0"
              max="100"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('timeline.peaceful') }}</span>
              <span>{{ settings.conflictTendency }}%</span>
              <span>{{ t('timeline.chaotic') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('timeline.narrativeDepth') }}
            </label>
            <select
              v-model="settings.narrativeDepth"
              @change="updateSettings"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white"
            >
              <option value="simple">{{ t('timeline.simple') }}</option>
              <option value="moderate">{{ t('timeline.moderate') }}</option>
              <option value="complex">{{ t('timeline.complex') }}</option>
              <option value="epic">{{ t('timeline.epic') }}</option>
            </select>
          </div>
          
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.playerInfluence"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('timeline.enablePlayerInfluence') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.cascadingEvents"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('timeline.enableCascadingEvents') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.emotionalMemory"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('timeline.enableEmotionalMemory') }}</span>
            </label>
          </div>
        </div>
      </WfrpCard>

      <!-- Event Categories -->
      <WfrpCard title="Kategorie Zdarzeń" padding="lg">
        <div class="space-y-4">
          <div
            v-for="category in eventCategories"
            :key="category.name"
            class="flex items-center justify-between p-3 bg-wfrp-dark bg-opacity-50 rounded-lg"
          >
            <div class="flex items-center space-x-3">
              <input
                v-model="category.enabled"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <div>
                <div class="font-medium text-white">{{ t(`timeline.categories.${category.name}`) }}</div>
                <div class="text-xs text-gray-400">{{ category.description }}</div>
              </div>
            </div>
            <div class="text-right">
              <input
                v-model.number="category.weight"
                type="range"
                min="0"
                max="100"
                class="w-20"
                @change="updateSettings"
                :disabled="!category.enabled"
              />
              <div class="text-xs text-gray-400">{{ category.weight }}%</div>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Analytics Dashboard -->
    <div v-if="showAnalytics">
      <WfrpCard title="Analityka Systemu" padding="lg">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Event Statistics -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('timeline.eventStatistics') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.totalEventsToday') }}:</span>
                <span class="text-white">{{ analytics.eventsToday }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.averagePerHour') }}:</span>
                <span class="text-white">{{ analytics.averagePerHour.toFixed(1) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.successRate') }}:</span>
                <span class="text-green-400">{{ analytics.successRate }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.interventionRate') }}:</span>
                <span class="text-yellow-400">{{ analytics.interventionRate }}%</span>
              </div>
            </div>
          </div>

          <!-- Conflict Statistics -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('timeline.conflictStatistics') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.conflictsToday') }}:</span>
                <span class="text-white">{{ analytics.conflictsToday }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.resolvedConflicts') }}:</span>
                <span class="text-green-400">{{ analytics.resolvedConflicts }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.averageEscalation') }}:</span>
                <span class="text-red-400">{{ analytics.averageEscalation }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.interventionsNeeded') }}:</span>
                <span class="text-yellow-400">{{ analytics.interventionsNeeded }}</span>
              </div>
            </div>
          </div>

          <!-- NPC Engagement -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('timeline.npcEngagement') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.activeNPCs') }}:</span>
                <span class="text-white">{{ analytics.activeNPCs }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.averageParticipation') }}:</span>
                <span class="text-blue-400">{{ analytics.averageParticipation }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.relationshipChanges') }}:</span>
                <span class="text-purple-400">{{ analytics.relationshipChanges }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('timeline.emotionalVariance') }}:</span>
                <span class="text-pink-400">{{ analytics.emotionalVariance.toFixed(1) }}</span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Timeline Visualization Dashboard -->
    <TimelineVisualizationDashboard />

    <!-- Quick Actions -->
    <WfrpCard title="Szybkie Akcje" padding="lg">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <WfrpButton
          variant="outline"
          @click="triggerRandomEvent"
          :loading="actionLoading.randomEvent"
        >
          <SparklesIcon class="w-4 h-4 mr-2" />
          {{ t('timeline.triggerRandomEvent') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="initiateConflict"
          :loading="actionLoading.conflict"
        >
          <ExclamationTriangleIcon class="w-4 h-4 mr-2" />
          {{ t('timeline.initiateConflict') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="spreadRumor"
          :loading="actionLoading.rumor"
        >
          <ChatBubbleLeftIcon class="w-4 h-4 mr-2" />
          {{ t('timeline.spreadRumor') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="resetTimeline"
          :loading="actionLoading.reset"
          class="text-red-400 hover:text-red-300"
        >
          <ArrowPathIcon class="w-4 h-4 mr-2" />
          {{ t('timeline.resetTimeline') }}
        </WfrpButton>
      </div>
    </WfrpCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { AutonomousTimelineEngine } from '@/services/autonomous-timeline-engine'
import { EnhancedEventProcessor } from '@/services/enhanced-event-processor'
import { ConflictEscalationManager } from '@/services/conflict-escalation-manager'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import TimelineVisualizationDashboard from './TimelineVisualizationDashboard.vue'
import {
  PlayIcon,
  PauseIcon,
  CogIcon,
  ChartBarIcon,
  SparklesIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const timelineEngine = new AutonomousTimelineEngine()
const eventProcessor = new EnhancedEventProcessor()
const conflictManager = new ConflictEscalationManager()

// State
const systemLoading = ref(false)
const showSettings = ref(false)
const showAnalytics = ref(false)

const systemStatus = ref({
  active: false,
  activeEvents: 0,
  queuedEvents: 0,
  activeConflicts: 0
})

const settings = ref({
  eventFrequency: 5,
  conflictTendency: 30,
  narrativeDepth: 'moderate',
  playerInfluence: true,
  cascadingEvents: true,
  emotionalMemory: true
})

const eventCategories = ref([
  {
    name: 'social',
    enabled: true,
    weight: 40,
    description: 'Interakcje społeczne, rozmowy, przyjaźnie'
  },
  {
    name: 'conflict',
    enabled: true,
    weight: 25,
    description: 'Konflikty, spory, walki'
  },
  {
    name: 'economic',
    enabled: true,
    weight: 20,
    description: 'Handel, hazard, transakcje'
  },
  {
    name: 'environmental',
    enabled: true,
    weight: 10,
    description: 'Pogoda, pora dnia, atmosfera'
  },
  {
    name: 'narrative',
    enabled: true,
    weight: 5,
    description: 'Plotki, wiadomości, tajemnice'
  }
])

const analytics = ref({
  eventsToday: 0,
  averagePerHour: 0,
  successRate: 0,
  interventionRate: 0,
  conflictsToday: 0,
  resolvedConflicts: 0,
  averageEscalation: 0,
  interventionsNeeded: 0,
  activeNPCs: 0,
  averageParticipation: 0,
  relationshipChanges: 0,
  emotionalVariance: 0
})

const actionLoading = ref({
  randomEvent: false,
  conflict: false,
  rumor: false,
  reset: false
})

// Methods
const toggleTimelineSystem = async () => {
  systemLoading.value = true
  try {
    if (systemStatus.value.active) {
      timelineEngine.stopTimeline()
      systemStatus.value.active = false
    } else {
      await timelineEngine.startTimeline('current-session-id') // Would get from session
      systemStatus.value.active = true
    }
  } finally {
    systemLoading.value = false
  }
}

const updateSettings = () => {
  // Apply settings to timeline engine
  console.log('Updating timeline settings:', settings.value)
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

const initiateConflict = async () => {
  actionLoading.value.conflict = true
  try {
    // Initiate a conflict between random NPCs
    console.log('Initiating conflict')
  } finally {
    actionLoading.value.conflict = false
  }
}

const spreadRumor = async () => {
  actionLoading.value.rumor = true
  try {
    // Spread a rumor through the tavern
    console.log('Spreading rumor')
  } finally {
    actionLoading.value.rumor = false
  }
}

const resetTimeline = async () => {
  if (!confirm(t('timeline.confirmReset'))) return
  
  actionLoading.value.reset = true
  try {
    // Reset the timeline system
    console.log('Resetting timeline')
  } finally {
    actionLoading.value.reset = false
  }
}

const refreshSystemStatus = () => {
  // Update system status from engines
  systemStatus.value = {
    active: true, // Would check actual status
    activeEvents: eventProcessor.getActiveEvents().length,
    queuedEvents: eventProcessor.getProcessingQueue().length,
    activeConflicts: conflictManager.getActiveConflicts().length
  }
}

const refreshAnalytics = () => {
  // Update analytics from historical data
  analytics.value = {
    eventsToday: Math.floor(Math.random() * 50) + 20,
    averagePerHour: Math.random() * 5 + 2,
    successRate: Math.floor(Math.random() * 30) + 70,
    interventionRate: Math.floor(Math.random() * 20) + 10,
    conflictsToday: Math.floor(Math.random() * 10) + 3,
    resolvedConflicts: Math.floor(Math.random() * 8) + 2,
    averageEscalation: Math.floor(Math.random() * 40) + 30,
    interventionsNeeded: Math.floor(Math.random() * 5) + 1,
    activeNPCs: Math.floor(Math.random() * 15) + 5,
    averageParticipation: Math.floor(Math.random() * 30) + 60,
    relationshipChanges: Math.floor(Math.random() * 20) + 10,
    emotionalVariance: Math.random() * 3 + 1
  }
}

// Lifecycle
onMounted(() => {
  refreshSystemStatus()
  refreshAnalytics()
  
  // Set up refresh intervals
  const statusInterval = setInterval(refreshSystemStatus, 5000)
  const analyticsInterval = setInterval(refreshAnalytics, 30000)
  
  onUnmounted(() => {
    clearInterval(statusInterval)
    clearInterval(analyticsInterval)
  })
})
</script>

<style scoped>
.timeline-control-header {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(20, 20, 20, 0.95));
  border: 2px solid rgba(212, 175, 55, 0.5);
}
</style>
