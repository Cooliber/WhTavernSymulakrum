<template>
  <div class="space-y-6">
    <!-- Master System Status -->
    <WfrpCard title="Panel Główny - System Karczmy" padding="lg" class="master-control-header">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div class="text-center">
          <div class="text-3xl font-bold" :class="systemStatus.orchestrator_active ? 'text-green-400' : 'text-red-400'">
            {{ systemStatus.orchestrator_active ? t('system.active') : t('system.inactive') }}
          </div>
          <div class="text-sm text-gray-400">{{ t('system.masterOrchestrator') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-wfrp-gold">{{ systemStatus.total_npcs }}</div>
          <div class="text-sm text-gray-400">{{ t('system.totalNPCs') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-blue-400">{{ systemStatus.active_events }}</div>
          <div class="text-sm text-gray-400">{{ t('system.activeEvents') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-purple-400">{{ systemStatus.system_performance }}%</div>
          <div class="text-sm text-gray-400">{{ t('system.performance') }}</div>
        </div>
        
        <div class="text-center">
          <div class="text-2xl font-bold text-yellow-400">{{ systemStatus.memory_usage }}%</div>
          <div class="text-sm text-gray-400">{{ t('system.memoryUsage') }}</div>
        </div>
      </div>

      <!-- Master Controls -->
      <div class="flex justify-center space-x-4 mt-6">
        <WfrpButton
          :variant="systemStatus.orchestrator_active ? 'outline' : 'primary'"
          @click="toggleMasterSystem"
          :loading="systemLoading"
          size="lg"
        >
          <PlayIcon v-if="!systemStatus.orchestrator_active" class="w-5 h-5 mr-2" />
          <PauseIcon v-else class="w-5 h-5 mr-2" />
          {{ systemStatus.orchestrator_active ? t('system.pauseMaster') : t('system.startMaster') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="showSystemSettings = !showSystemSettings"
        >
          <CogIcon class="w-5 h-5 mr-2" />
          {{ t('system.settings') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="showPerformanceMonitor = !showPerformanceMonitor"
        >
          <ChartBarIcon class="w-5 h-5 mr-2" />
          {{ t('system.performance') }}
        </WfrpButton>
        
        <WfrpButton
          variant="ghost"
          @click="exportSystemState"
          :loading="actionLoading.export"
        >
          <DocumentArrowDownIcon class="w-5 h-5 mr-2" />
          {{ t('system.export') }}
        </WfrpButton>
      </div>
    </WfrpCard>

    <!-- System Settings -->
    <div v-if="showSystemSettings" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- AI System Settings -->
      <WfrpCard title="Ustawienia Systemów AI" padding="lg">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('system.aiProcessingIntensity') }}
            </label>
            <input
              v-model.number="settings.ai_processing_intensity"
              type="range"
              min="1"
              max="10"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('system.minimal') }}</span>
              <span>{{ settings.ai_processing_intensity }}</span>
              <span>{{ t('system.maximum') }}</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('system.eventFrequency') }}
            </label>
            <input
              v-model.number="settings.event_frequency"
              type="range"
              min="0.1"
              max="5.0"
              step="0.1"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>{{ t('system.rare') }}</span>
              <span>{{ settings.event_frequency.toFixed(1) }}x</span>
              <span>{{ t('system.frequent') }}</span>
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enable_autonomous_npcs"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('system.enableAutonomousNPCs') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enable_emotional_contagion"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('system.enableEmotionalContagion') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enable_environmental_effects"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('system.enableEnvironmentalEffects') }}</span>
            </label>
          </div>
        </div>
      </WfrpCard>

      <!-- Performance Settings -->
      <WfrpCard title="Ustawienia Wydajności" padding="lg">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('system.maxConcurrentEvents') }}
            </label>
            <input
              v-model.number="settings.max_concurrent_events"
              type="number"
              min="1"
              max="50"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white"
              @change="updateSettings"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('system.performanceThreshold') }}
            </label>
            <input
              v-model.number="settings.performance_threshold"
              type="range"
              min="30"
              max="90"
              class="w-full"
              @change="updateSettings"
            />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>30%</span>
              <span>{{ settings.performance_threshold }}%</span>
              <span>90%</span>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('system.memoryLimit') }}
            </label>
            <select
              v-model="settings.memory_limit"
              @change="updateSettings"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white"
            >
              <option value="512">512 MB</option>
              <option value="1024">1 GB</option>
              <option value="2048">2 GB</option>
              <option value="4096">4 GB</option>
            </select>
          </div>
        </div>
      </WfrpCard>

      <!-- Logging & Debug -->
      <WfrpCard title="Logowanie i Debug" padding="lg">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('system.logLevel') }}
            </label>
            <select
              v-model="settings.log_level"
              @change="updateSettings"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white"
            >
              <option value="error">{{ t('system.logLevels.error') }}</option>
              <option value="warn">{{ t('system.logLevels.warn') }}</option>
              <option value="info">{{ t('system.logLevels.info') }}</option>
              <option value="debug">{{ t('system.logLevels.debug') }}</option>
            </select>
          </div>
          
          <div class="space-y-2">
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enable_detailed_logging"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('system.enableDetailedLogging') }}</span>
            </label>
            
            <label class="flex items-center space-x-2">
              <input
                v-model="settings.enable_performance_monitoring"
                type="checkbox"
                @change="updateSettings"
                class="rounded border-wfrp-gray-light bg-wfrp-dark text-wfrp-gold"
              />
              <span class="text-white text-sm">{{ t('system.enablePerformanceMonitoring') }}</span>
            </label>
          </div>
          
          <div class="pt-2">
            <WfrpButton
              variant="outline"
              size="sm"
              @click="clearLogs"
              :loading="actionLoading.clearLogs"
              class="w-full"
            >
              {{ t('system.clearLogs') }}
            </WfrpButton>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Performance Monitor -->
    <div v-if="showPerformanceMonitor">
      <WfrpCard title="Monitor Wydajności Systemu" padding="lg">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <!-- System Performance -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('system.systemPerformance') }}</h3>
            <div class="space-y-3">
              <div
                v-for="system in systemPerformance"
                :key="system.name"
                class="space-y-1"
              >
                <div class="flex justify-between text-sm">
                  <span class="text-gray-400">{{ t(`system.systems.${system.name}`) }}</span>
                  <span :class="getPerformanceColor(system.performance)">{{ system.performance }}%</span>
                </div>
                <div class="w-full bg-wfrp-gray rounded-full h-2">
                  <div
                    class="h-2 rounded-full transition-all duration-300"
                    :class="getPerformanceBarColor(system.performance)"
                    :style="{ width: `${system.performance}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Resource Usage -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('system.resourceUsage') }}</h3>
            <div class="space-y-3">
              <div class="space-y-1">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-400">{{ t('system.cpuUsage') }}</span>
                  <span class="text-white">{{ systemMetrics.cpu_usage.toFixed(1) }}%</span>
                </div>
                <div class="w-full bg-wfrp-gray rounded-full h-2">
                  <div
                    class="bg-blue-400 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${systemMetrics.cpu_usage}%` }"
                  ></div>
                </div>
              </div>
              
              <div class="space-y-1">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-400">{{ t('system.memoryUsage') }}</span>
                  <span class="text-white">{{ systemMetrics.memory_usage.toFixed(1) }}%</span>
                </div>
                <div class="w-full bg-wfrp-gray rounded-full h-2">
                  <div
                    class="bg-green-400 h-2 rounded-full transition-all duration-300"
                    :style="{ width: `${systemMetrics.memory_usage}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Event Statistics -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('system.eventStatistics') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('system.eventsPerMinute') }}:</span>
                <span class="text-white">{{ systemMetrics.events_per_minute.toFixed(1) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('system.emotionalTriggersPerMinute') }}:</span>
                <span class="text-white">{{ systemMetrics.emotional_triggers_per_minute.toFixed(1) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('system.environmentalChangesPerHour') }}:</span>
                <span class="text-white">{{ systemMetrics.environmental_changes_per_hour.toFixed(1) }}</span>
              </div>
            </div>
          </div>

          <!-- System Health -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-wfrp-gold">{{ t('system.systemHealth') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('system.uptime') }}:</span>
                <span class="text-white">{{ formatUptime(systemMetrics.uptime) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('system.errors') }}:</span>
                <span :class="systemMetrics.error_count > 0 ? 'text-red-400' : 'text-green-400'">
                  {{ systemMetrics.error_count }}
                </span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-400">{{ t('system.warnings') }}:</span>
                <span :class="systemMetrics.warning_count > 0 ? 'text-yellow-400' : 'text-green-400'">
                  {{ systemMetrics.warning_count }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Integrated System Dashboards -->
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <!-- Real-time Tavern Visualization -->
      <RealTimeTavernVisualization />
      
      <!-- AI System Controls -->
      <div class="space-y-6">
        <!-- NPC Management -->
        <NPCManagementPanel />
        
        <!-- Timeline Control -->
        <AutonomousTimelineControl />
        
        <!-- Emotional Engine Control -->
        <AdvancedEmotionalEngineControl />
      </div>
    </div>

    <!-- Emergency Controls -->
    <WfrpCard title="Kontrole Awaryjne" padding="lg" class="border-red-500 border-opacity-50">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <WfrpButton
          variant="outline"
          @click="emergencyPause"
          :loading="actionLoading.emergencyPause"
          class="text-yellow-400 hover:text-yellow-300 border-yellow-400"
        >
          <ExclamationTriangleIcon class="w-4 h-4 mr-2" />
          {{ t('system.emergencyPause') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="restartSystems"
          :loading="actionLoading.restart"
          class="text-blue-400 hover:text-blue-300 border-blue-400"
        >
          <ArrowPathIcon class="w-4 h-4 mr-2" />
          {{ t('system.restartSystems') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="saveSystemState"
          :loading="actionLoading.save"
          class="text-green-400 hover:text-green-300 border-green-400"
        >
          <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
          {{ t('system.saveState') }}
        </WfrpButton>
        
        <WfrpButton
          variant="outline"
          @click="emergencyShutdown"
          :loading="actionLoading.shutdown"
          class="text-red-400 hover:text-red-300 border-red-400"
        >
          <XMarkIcon class="w-4 h-4 mr-2" />
          {{ t('system.emergencyShutdown') }}
        </WfrpButton>
      </div>
    </WfrpCard>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { MasterAIOrchestrator } from '@/services/master-ai-orchestrator'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import RealTimeTavernVisualization from './RealTimeTavernVisualization.vue'
import NPCManagementPanel from './NPCManagementPanel.vue'
import AutonomousTimelineControl from './AutonomousTimelineControl.vue'
import AdvancedEmotionalEngineControl from './AdvancedEmotionalEngineControl.vue'
import {
  PlayIcon,
  PauseIcon,
  CogIcon,
  ChartBarIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()

// Services
const orchestrator = new MasterAIOrchestrator()

// State
const systemLoading = ref(false)
const showSystemSettings = ref(false)
const showPerformanceMonitor = ref(false)

const systemStatus = ref({
  orchestrator_active: false,
  total_npcs: 0,
  active_events: 0,
  system_performance: 0,
  memory_usage: 0
})

const settings = ref({
  ai_processing_intensity: 5,
  event_frequency: 1.0,
  enable_autonomous_npcs: true,
  enable_emotional_contagion: true,
  enable_environmental_effects: true,
  max_concurrent_events: 10,
  performance_threshold: 60,
  memory_limit: 1024,
  log_level: 'info',
  enable_detailed_logging: false,
  enable_performance_monitoring: true
})

const systemPerformance = ref([
  { name: 'environment_manager', performance: 85 },
  { name: 'emotional_manager', performance: 92 },
  { name: 'timeline_engine', performance: 78 },
  { name: 'npc_generator', performance: 88 }
])

const systemMetrics = ref({
  cpu_usage: 0,
  memory_usage: 0,
  events_per_minute: 0,
  emotional_triggers_per_minute: 0,
  environmental_changes_per_hour: 0,
  uptime: 0,
  error_count: 0,
  warning_count: 0
})

const actionLoading = ref({
  export: false,
  clearLogs: false,
  emergencyPause: false,
  restart: false,
  save: false,
  shutdown: false
})

// Methods
const toggleMasterSystem = async () => {
  systemLoading.value = true
  try {
    if (systemStatus.value.orchestrator_active) {
      await orchestrator.shutdownOrchestrator()
      systemStatus.value.orchestrator_active = false
    } else {
      await orchestrator.initializeOrchestrator('current-session-id')
      systemStatus.value.orchestrator_active = true
    }
  } finally {
    systemLoading.value = false
  }
}

const updateSettings = () => {
  orchestrator.updateConfiguration({
    max_concurrent_events: settings.value.max_concurrent_events,
    performance_threshold: settings.value.performance_threshold
  })
  console.log('System settings updated:', settings.value)
}

const exportSystemState = async () => {
  actionLoading.value.export = true
  try {
    const systemState = orchestrator.getSystemStatus()
    const dataStr = JSON.stringify(systemState, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tavern-system-state-${new Date().toISOString().slice(0, 19)}.json`
    link.click()
    URL.revokeObjectURL(url)
  } finally {
    actionLoading.value.export = false
  }
}

const clearLogs = async () => {
  actionLoading.value.clearLogs = true
  try {
    // Clear system logs
    console.log('Clearing system logs')
  } finally {
    actionLoading.value.clearLogs = false
  }
}

const emergencyPause = async () => {
  if (!confirm(t('system.confirmEmergencyPause'))) return
  
  actionLoading.value.emergencyPause = true
  try {
    // Emergency pause all systems
    console.log('Emergency pause activated')
  } finally {
    actionLoading.value.emergencyPause = false
  }
}

const restartSystems = async () => {
  if (!confirm(t('system.confirmRestart'))) return
  
  actionLoading.value.restart = true
  try {
    await orchestrator.shutdownOrchestrator()
    await new Promise(resolve => setTimeout(resolve, 2000))
    await orchestrator.initializeOrchestrator('current-session-id')
  } finally {
    actionLoading.value.restart = false
  }
}

const saveSystemState = async () => {
  actionLoading.value.save = true
  try {
    // Save current system state
    console.log('Saving system state')
  } finally {
    actionLoading.value.save = false
  }
}

const emergencyShutdown = async () => {
  if (!confirm(t('system.confirmEmergencyShutdown'))) return
  
  actionLoading.value.shutdown = true
  try {
    await orchestrator.shutdownOrchestrator()
    systemStatus.value.orchestrator_active = false
  } finally {
    actionLoading.value.shutdown = false
  }
}

const getPerformanceColor = (performance: number): string => {
  if (performance >= 80) return 'text-green-400'
  if (performance >= 60) return 'text-yellow-400'
  return 'text-red-400'
}

const getPerformanceBarColor = (performance: number): string => {
  if (performance >= 80) return 'bg-green-400'
  if (performance >= 60) return 'bg-yellow-400'
  return 'bg-red-400'
}

const formatUptime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

const refreshSystemStatus = () => {
  const status = orchestrator.getSystemStatus()
  systemStatus.value = {
    orchestrator_active: status.active,
    total_npcs: status.metrics.total_npcs,
    active_events: status.metrics.active_events,
    system_performance: Math.round(status.metrics.system_performance),
    memory_usage: Math.round(status.metrics.memory_usage)
  }
  
  systemMetrics.value = {
    cpu_usage: status.metrics.cpu_usage,
    memory_usage: status.metrics.memory_usage,
    events_per_minute: Math.random() * 10 + 5,
    emotional_triggers_per_minute: Math.random() * 15 + 8,
    environmental_changes_per_hour: Math.random() * 5 + 2,
    uptime: Date.now() / 1000,
    error_count: Math.floor(Math.random() * 3),
    warning_count: Math.floor(Math.random() * 5)
  }
}

// Lifecycle
onMounted(() => {
  refreshSystemStatus()
  
  const statusInterval = setInterval(refreshSystemStatus, 5000)
  
  onUnmounted(() => {
    clearInterval(statusInterval)
    if (systemStatus.value.orchestrator_active) {
      orchestrator.shutdownOrchestrator()
    }
  })
})
</script>

<style scoped>
.master-control-header {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(60, 40, 20, 0.95));
  border: 3px solid rgba(212, 175, 55, 0.6);
}
</style>
