<template>
  <WfrpCard title="Test Systemu Agentów AI" padding="lg" class="ai-test-panel">
    <div class="space-y-6">
      <!-- System Status -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-2">{{ t('test.tavernEngine') }}</h3>
          <div class="space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.status') }}:</span>
              <span :class="engineStatus === 'running' ? 'text-green-400' : 'text-red-400'">
                {{ t(`test.${engineStatus}`) }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.activeNPCs') }}:</span>
              <span class="text-white">{{ activeNPCs.length }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.autonomousNPCs') }}:</span>
              <span class="text-wfrp-gold">{{ autonomousNPCs.length }}</span>
            </div>
          </div>
        </div>

        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-2">{{ t('test.autoGeneration') }}</h3>
          <div class="space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.enabled') }}:</span>
              <span :class="autoGenStats.isActive ? 'text-green-400' : 'text-red-400'">
                {{ autoGenStats.isActive ? t('common.yes') : t('common.no') }}
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.interval') }}:</span>
              <span class="text-white">{{ autoGenStats.settings.interval }}min</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.maxNPCs') }}:</span>
              <span class="text-white">{{ autoGenStats.settings.maxNPCs }}</span>
            </div>
          </div>
        </div>

        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-wfrp-gold mb-2">{{ t('test.emotionalEngine') }}</h3>
          <div class="space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.emotionalStates') }}:</span>
              <span class="text-white">{{ emotionalStatesCount }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.relationships') }}:</span>
              <span class="text-white">{{ relationshipsCount }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-400">{{ t('test.memoryEvents') }}:</span>
              <span class="text-white">{{ memoryEventsCount }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Test Actions -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('test.testActions') }}</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            variant="outline"
            size="sm"
            @click="testCreateAutonomousNPC"
            :loading="testing.createNPC"
          >
            {{ t('test.createTestNPC') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="testEmotionalTrigger"
            :loading="testing.emotionalTrigger"
            :disabled="autonomousNPCs.length === 0"
          >
            {{ t('test.triggerEmotion') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="testRelationshipUpdate"
            :loading="testing.relationship"
            :disabled="autonomousNPCs.length < 2"
          >
            {{ t('test.updateRelationship') }}
          </WfrpButton>
          
          <WfrpButton
            variant="outline"
            size="sm"
            @click="testAutonomousEvent"
            :loading="testing.autonomousEvent"
            :disabled="autonomousNPCs.length === 0"
          >
            {{ t('test.triggerEvent') }}
          </WfrpButton>
        </div>
      </div>

      <!-- Test Results -->
      <div v-if="testResults.length > 0">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('test.testResults') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4 max-h-64 overflow-y-auto">
          <div
            v-for="(result, index) in testResults"
            :key="index"
            class="mb-2 pb-2 border-b border-wfrp-gray-light last:border-b-0"
          >
            <div class="flex justify-between items-start">
              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <span class="text-sm text-gray-500">{{ formatTime(result.timestamp) }}</span>
                  <span
                    :class="{
                      'text-green-400': result.success,
                      'text-red-400': !result.success,
                      'text-yellow-400': result.warning
                    }"
                    class="text-sm font-medium"
                  >
                    {{ result.action }}
                  </span>
                </div>
                <p class="text-white text-sm mt-1">{{ result.message }}</p>
                <div v-if="result.data" class="text-xs text-gray-400 mt-1">
                  {{ JSON.stringify(result.data, null, 2) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- NPC Agent Details -->
      <div v-if="autonomousNPCs.length > 0">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('test.agentDetails') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="npc in autonomousNPCs.slice(0, 4)"
            :key="npc.id"
            class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4"
          >
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-semibold text-white">{{ npc.name }}</h4>
              <span class="text-xs text-gray-400">{{ npc.race }} {{ npc.career }}</span>
            </div>
            
            <div v-if="npcEmotionalStates[npc.id]" class="space-y-2">
              <div class="text-sm">
                <span class="text-gray-400">{{ t('test.mood') }}:</span>
                <span class="text-wfrp-gold ml-2">
                  {{ t(`npc.moods.${npcEmotionalStates[npc.id].mood_state}`) }}
                </span>
              </div>
              
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div
                  v-for="(value, emotion) in npcEmotionalStates[npc.id].emotional_data"
                  :key="emotion"
                  class="flex justify-between"
                >
                  <span class="text-gray-500">{{ t(`emotions.${emotion}`) }}:</span>
                  <span class="text-white">{{ Math.round(value) }}</span>
                </div>
              </div>
            </div>
            
            <div class="mt-3 pt-3 border-t border-wfrp-gray-light">
              <WfrpButton
                variant="ghost"
                size="xs"
                @click="testNPCDecision(npc)"
                class="w-full"
              >
                {{ t('test.testDecision') }}
              </WfrpButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </WfrpCard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernEngine } from '@/composables/useTavernEngine'
import { useTavernNPCs } from '@/composables/useTavernNPCs'
import { useTavernSessions } from '@/composables/useTavernSessions'
import { EmotionalIntelligenceEngine } from '@/services/emotional-intelligence-engine'
import { supabase } from '@/lib/supabase'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import type { TavernNPC } from '@/types/tavern'
import type { EmotionalTrigger, NPCEmotionalStateRecord } from '@/types/ai-agents'

const { t } = useI18n()
const {
  engineStatus,
  activeNPCs,
  getAutoNPCStatistics
} = useTavernEngine()
const {
  autonomousNPCs,
  createAutonomousNPC,
  getNPCAgent
} = useTavernNPCs()
const { currentSession } = useTavernSessions()

// State
const emotionalEngine = new EmotionalIntelligenceEngine()
const npcEmotionalStates = ref<Record<string, NPCEmotionalStateRecord>>({})
const emotionalStatesCount = ref(0)
const relationshipsCount = ref(0)
const memoryEventsCount = ref(0)

const testing = ref({
  createNPC: false,
  emotionalTrigger: false,
  relationship: false,
  autonomousEvent: false
})

const testResults = ref<Array<{
  timestamp: number
  action: string
  message: string
  success: boolean
  warning?: boolean
  data?: any
}>>([])

// Computed
const autoGenStats = computed(() => getAutoNPCStatistics())

// Methods
const testCreateAutonomousNPC = async () => {
  if (!currentSession.value) return

  testing.value.createNPC = true
  try {
    const npc = await createAutonomousNPC(currentSession.value.id, {
      name: `TestNPC_${Date.now()}`,
      race: 'Człowiek',
      career: 'Kupiec'
    })

    if (npc) {
      addTestResult('CREATE_NPC', `Utworzono testowego BN: ${npc.name}`, true, { npcId: npc.id })
      await loadNPCEmotionalState(npc.id)
    } else {
      addTestResult('CREATE_NPC', 'Nie udało się utworzyć testowego BN', false)
    }
  } catch (error) {
    addTestResult('CREATE_NPC', `Błąd podczas tworzenia BN: ${error}`, false)
  } finally {
    testing.value.createNPC = false
  }
}

const testEmotionalTrigger = async () => {
  if (autonomousNPCs.value.length === 0) return

  testing.value.emotionalTrigger = true
  try {
    const npc = autonomousNPCs.value[0]
    const agent = getNPCAgent(npc.id)

    if (agent) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'test_interaction',
        intensity: 30,
        context: { test: true }
      }

      await agent.processEmotionalTrigger(trigger, {
        session_id: currentSession.value?.id,
        location: 'tavern'
      })

      addTestResult('EMOTIONAL_TRIGGER', `Wywołano wyzwalacz emocjonalny dla ${npc.name}`, true, {
        npcId: npc.id,
        trigger: trigger.type
      })

      await loadNPCEmotionalState(npc.id)
    } else {
      addTestResult('EMOTIONAL_TRIGGER', `Brak agenta dla ${npc.name}`, false)
    }
  } catch (error) {
    addTestResult('EMOTIONAL_TRIGGER', `Błąd wyzwalacza emocjonalnego: ${error}`, false)
  } finally {
    testing.value.emotionalTrigger = false
  }
}

const testRelationshipUpdate = async () => {
  if (autonomousNPCs.value.length < 2) return

  testing.value.relationship = true
  try {
    const npc1 = autonomousNPCs.value[0]
    const npc2 = autonomousNPCs.value[1]

    await emotionalEngine.updateRelationship(
      npc1.id,
      npc2.id,
      'friendly_conversation',
      15,
      { test: true, location: 'tavern' }
    )

    addTestResult('RELATIONSHIP_UPDATE', `Zaktualizowano relację między ${npc1.name} i ${npc2.name}`, true, {
      npc1: npc1.id,
      npc2: npc2.id
    })

    await loadStatistics()
  } catch (error) {
    addTestResult('RELATIONSHIP_UPDATE', `Błąd aktualizacji relacji: ${error}`, false)
  } finally {
    testing.value.relationship = false
  }
}

const testAutonomousEvent = async () => {
  if (autonomousNPCs.value.length === 0) return

  testing.value.autonomousEvent = true
  try {
    // This would trigger an autonomous event through the timeline engine
    addTestResult('AUTONOMOUS_EVENT', 'Test autonomicznego zdarzenia - funkcjonalność w rozwoju', true, {
      warning: true
    })
  } catch (error) {
    addTestResult('AUTONOMOUS_EVENT', `Błąd autonomicznego zdarzenia: ${error}`, false)
  } finally {
    testing.value.autonomousEvent = false
  }
}

const testNPCDecision = async (npc: TavernNPC) => {
  try {
    const agent = getNPCAgent(npc.id)
    if (!agent) {
      addTestResult('NPC_DECISION', `Brak agenta dla ${npc.name}`, false)
      return
    }

    const decision = await agent.makeDecision(
      'test_situation',
      [
        { action: 'approach_player', parameters: {} },
        { action: 'order_drink', parameters: {} },
        { action: 'start_conversation', parameters: {} }
      ],
      { test: true }
    )

    addTestResult('NPC_DECISION', `${npc.name} podjął decyzję: ${decision.chosen_action.type}`, true, {
      npcId: npc.id,
      decision: decision.chosen_action.type,
      confidence: decision.confidence
    })
  } catch (error) {
    addTestResult('NPC_DECISION', `Błąd decyzji BN: ${error}`, false)
  }
}

const loadNPCEmotionalState = async (npcId: string) => {
  try {
    const state = await emotionalEngine.getCurrentEmotionalState(npcId)
    if (state) {
      npcEmotionalStates.value[npcId] = state
    }
  } catch (error) {
    console.error('Failed to load emotional state:', error)
  }
}

const loadAllEmotionalStates = async () => {
  for (const npc of autonomousNPCs.value) {
    await loadNPCEmotionalState(npc.id)
  }
}

const loadStatistics = async () => {
  try {
    // Load emotional states count
    const { count: emotionalCount } = await supabase
      .from('npc_emotional_states')
      .select('*', { count: 'exact', head: true })

    emotionalStatesCount.value = emotionalCount || 0

    // Load relationships count
    const { count: relationshipCount } = await supabase
      .from('npc_relationships')
      .select('*', { count: 'exact', head: true })

    relationshipsCount.value = relationshipCount || 0

    // Load memory events count
    const { count: memoryCount } = await supabase
      .from('npc_memory_events')
      .select('*', { count: 'exact', head: true })

    memoryEventsCount.value = memoryCount || 0
  } catch (error) {
    console.error('Failed to load statistics:', error)
  }
}

const addTestResult = (action: string, message: string, success: boolean, data?: any) => {
  testResults.value.push({
    timestamp: Date.now(),
    action,
    message,
    success,
    warning: data?.warning,
    data
  })

  // Keep only last 20 results
  if (testResults.value.length > 20) {
    testResults.value = testResults.value.slice(-20)
  }
}

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadAllEmotionalStates(),
    loadStatistics()
  ])

  // Refresh data every 10 seconds
  const refreshInterval = setInterval(async () => {
    await Promise.all([
      loadAllEmotionalStates(),
      loadStatistics()
    ])
  }, 10000)

  onUnmounted(() => {
    clearInterval(refreshInterval)
  })
})
</script>

<style scoped>
.ai-test-panel {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.8), rgba(20, 20, 20, 0.9));
  border: 1px solid rgba(212, 175, 55, 0.3);
}
</style>
