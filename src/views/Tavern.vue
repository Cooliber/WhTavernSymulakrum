<template>
  <WfrpErrorBoundary component-name="TavernView">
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
    <!-- Background Image -->
    <div
      class="tavern-background absolute inset-0 bg-cover bg-center bg-no-repeat opacity-15"
      :style="{ backgroundImage: `url('/data/tavern-background1.jpg')` }"
    ></div>

    <!-- Background Overlay -->
    <div class="absolute inset-0 bg-gradient-to-b from-wfrp-dark/85 via-wfrp-dark/90 to-wfrp-dark/95"></div>

    <!-- Content Container -->
    <div class="relative z-10 h-full flex flex-col">
      <!-- Header -->
      <div class="bg-wfrp-gray/80 backdrop-blur-sm border-b border-wfrp-gray-light p-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <BuildingStorefrontIcon class="w-8 h-8 text-wfrp-gold" />
          <div>
            <h1 class="text-xl font-medieval font-semibold text-wfrp-gold">
              {{ currentSession?.tavern_name || t('nav.tavern') }}
            </h1>
            <p class="text-sm text-gray-400">
              {{ t('tavern.subtitle') }}
            </p>
          </div>
          <!-- Global tabs -->
          <nav class="ml-6 hidden md:flex items-center gap-1">
            <button
              class="px-3 py-1.5 rounded text-sm"
              :class="activeTab === 'tavern' ? 'bg-wfrp-gray/60 text-wfrp-gold' : 'text-gray-300 hover:text-wfrp-gold/80'"
              @click="activeTab = 'tavern'"
            >
              Karczma
            </button>
            <button
              class="px-3 py-1.5 rounded text-sm"
              :class="activeTab === 'conversations' ? 'bg-wfrp-gray/60 text-wfrp-gold' : 'text-gray-300 hover:text-wfrp-gold/80'"
              @click="activeTab = 'conversations'"
            >
              Rozmowy
            </button>
            <button
              class="px-3 py-1.5 rounded text-sm"
              :class="activeTab === 'agi-chat' ? 'bg-wfrp-gray/60 text-wfrp-gold' : 'text-gray-300 hover:text-wfrp-gold/80'"
              @click="activeTab = 'agi-chat'"
            >
              <SparklesIcon class="w-4 h-4 mr-1 inline" />
              AGI Chat
            </button>
            <button
              class="px-3 py-1.5 rounded text-sm"
              :class="activeTab === 'trade' ? 'bg-wfrp-gray/60 text-wfrp-gold' : 'text-gray-300 hover:text-wfrp-gold/80'"
              @click="activeTab = 'trade'"
            >
              Handel
            </button>
            <button
              class="px-3 py-1.5 rounded text-sm"
              :class="activeTab === 'recruitment' ? 'bg-wfrp-gray/60 text-wfrp-gold' : 'text-gray-300 hover:text-wfrp-gold/80'"
              @click="activeTab = 'recruitment'"
            >
              Rekrutacja
            </button>
          </nav>
        </div>
        
        <div class="flex items-center gap-2">
          <!-- Notification Center -->
          <TavernNotificationCenter />

          <!-- Compact Settings shortcut -->
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="showSettings = true"
            :disabled="isLoading"
            class="hidden sm:inline-flex"
            title="Ustawienia"
          >
            <CogIcon class="w-4 h-4" />
          </WfrpButton>

          <!-- Dev shortcuts -->
          <WfrpButton
            v-if="isDevelopment"
            variant="ghost"
            size="sm"
            @click="showTestPanel = !showTestPanel"
            class="hidden lg:inline-flex"
            title="Panel testów"
          >
            <BeakerIcon class="w-4 h-4" />
          </WfrpButton>
          <WfrpButton
            v-if="isDevelopment"
            variant="ghost"
            size="sm"
            @click="demoNotifications"
            class="hidden lg:inline-flex"
            title="Demo powiadomień"
          >
            🔔
          </WfrpButton>
          <WfrpButton
            v-if="!sessionActive"
            variant="primary"
            size="sm"
            @click="startTavernSession"
            :disabled="isLoading"
          >
            <PlayIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.startSession') }}
          </WfrpButton>
          <WfrpButton
            v-else
            variant="ghost"
            size="sm"
            @click="endTavernSession"
            :disabled="isLoading"
          >
            <StopIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.endSession') }}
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
        <!-- Main Area switches by global tab -->
        <div class="flex-1 flex">
          <!-- Left: Conversation Focus (Primary by default) -->
          <div class="flex-1 flex flex-col">
            <!-- Atmosphere Bar (condensed) -->
            <div class="bg-wfrp-gray/50 border-b border-wfrp-gray-light px-3 py-2 text-xs">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="text-gray-400">{{ t('tavern.atmosphere') }}:</span>
                  <span class="text-wfrp-gold capitalize">{{ currentSession?.atmosphere.mood || 'casual' }}</span>
                  <span class="text-gray-600">•</span>
                  <span class="text-gray-300">{{ t(`tavern.crowdLevel.${currentSession?.atmosphere.crowdLevel || 'moderate'}`) }}</span>
                  <span class="text-gray-600">•</span>
                  <span class="text-gray-300">{{ t(`tavern.timeOfDay.${currentSession?.atmosphere.timeOfDay || 'evening'}`) }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-gray-400">{{ t('tavern.activeNPCs') }}:</span>
                  <span class="text-wfrp-gold font-semibold">{{ activeNPCs.length }}</span>
                </div>
              </div>
            </div>

            <!-- Conversation Primary Stage -->
            <div class="flex-1 overflow-hidden p-4">
              <div v-if="activeConversations.length === 0" class="h-full flex flex-col items-center justify-center">
                <ChatBubbleLeftRightIcon class="w-16 h-16 text-gray-600 mb-4" />
                <h3 class="text-lg font-medium text-gray-300 mb-2">
                  {{ t('tavern.noConversations') }}
                </h3>
                <p class="text-gray-500 mb-4">
                  {{ t('tavern.waitingForNPCs') }}
                </p>
                <WfrpButton
                  variant="outline"
                  @click="triggerRandomConversation"
                  :disabled="isLoading || activeNPCs.length < 2"
                >
                  {{ t('tavern.startConversation') }}
                </WfrpButton>
              </div>
  
              <!-- Multi-conversation grid (only when Conversations tab is active) -->
              <div v-else v-show="activeTab === 'conversations' || activeTab === 'tavern'" class="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div
                  v-for="conversation in activeConversations"
                  :key="conversation.id"
                  class="bg-wfrp-gray/50 rounded-lg border border-wfrp-gray-light overflow-hidden flex flex-col"
                >
                  <!-- Header -->
                  <div class="flex items-center justify-between px-3 py-2 border-b border-wfrp-gray-light">
                    <div class="flex items-center gap-2">
                      <h3 class="font-medium text-wfrp-gold truncate max-w-[22rem]">{{ conversation.topic }}</h3>
                      <span v-if="conversation.is_private" class="text-xs text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded">
                        Prywatna
                      </span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span v-if="!conversation.is_private" class="text-[10px] text-gray-400">
                        {{ isPlayerInConversation(conversation) ? 'Uczestniczysz' : 'Obserwujesz' }}
                      </span>
                      <WfrpButton
                        v-if="!conversation.is_private && !isPlayerInConversation(conversation)"
                        variant="outline"
                        size="sm"
                        @click="joinConversation(conversation.id)"
                        :disabled="isLoading"
                      >
                        👥 Dołącz
                      </WfrpButton>
                      <WfrpButton
                        v-if="conversation.is_private || isPlayerInConversation(conversation)"
                        :variant="getConversationButtonVariant(conversation)"
                        size="sm"
                        @click="leaveConversation(conversation.id)"
                        :disabled="isLoading"
                      >
                        {{ getConversationButtonText(conversation) }}
                      </WfrpButton>
                    </div>
                  </div>
  
                  <!-- Chat body -->
                  <div class="p-3 flex-1 min-h-[340px]">
                    <ChatPanel
                      :title="conversation.is_private ? 'Prywatna rozmowa' : 'Rozmowa grupowa'"
                      domain="npc_chat"
                      :initial-messages="mapConversationToChatPanel(conversation)"
                      placeholder="Napisz wiadomość..."
                      :compact="true"
                    />
                  </div>
                </div>
              </div>

              <!-- AGI Chat tab content -->
              <div v-show="activeTab === 'agi-chat'" class="h-full">
                <TavernChatSystem
                  :npcs="activeNPCs"
                  :tavern-context="tavernSettings"
                  @npc-added-to-conversation="handleNPCAddedToConversation"
                  @npc-removed-from-conversation="handleNPCRemovedFromConversation"
                  @conversation-event="handleConversationEvent"
                />
              </div>

              <!-- Trade tab content -->
              <div v-show="activeTab === 'trade'" class="space-y-4">
                <TavernTradePanel />
              </div>

              <!-- Recruitment tab content -->
              <div v-show="activeTab === 'recruitment'" class="space-y-4">
                <TavernRecruitmentPanel />
              </div>
            </div>
          </div>

          <!-- Right: Tools Drawer (secondary) -->
          <div class="w-96 border-l border-wfrp-gray-light bg-wfrp-gray/30 overflow-y-auto">
            <div class="p-4 space-y-4">
              <!-- Status Indicator -->
              <div class="text-center py-2">
                <div class="text-sm text-wfrp-gold">
                  Status: {{ sessionActive ? 'Aktywna' : 'Nieaktywna' }}
                </div>
              </div>

              <!-- NPCs in Tavern -->
              <WfrpCard :title="t('tavern.npcsInTavern')" padding="sm">
                <div v-if="activeNPCs.length === 0" class="text-center py-4">
                  <p class="text-gray-400 text-sm">{{ t('tavern.noNPCs') }}</p>
                  <WfrpButton
                    variant="outline"
                    size="sm"
                    class="mt-2"
                    @click="addNPCToTavern"
                    :disabled="isLoading"
                  >
                    {{ t('tavern.addNPC') }}
                  </WfrpButton>
                </div>
                <div v-else class="space-y-2">
                  <div
                    v-for="npc in activeNPCs"
                    :key="npc.id"
                    class="bg-wfrp-gray bg-opacity-50 rounded-lg p-3 border border-wfrp-gray-light"
                  >
                    <div class="flex items-center justify-between">
                      <div>
                        <h4 class="font-medium text-wfrp-gold">{{ npc.name }}</h4>
                        <p class="text-sm text-gray-400">{{ npc.career }} ({{ npc.race }})</p>
                        <p class="text-xs text-gray-500 mt-1">{{ npc.description }}</p>
                      </div>
                      <div class="flex flex-wrap gap-1">
                        <WfrpButton variant="ghost" size="sm" @click="interactWithNPC(npc.id)">💬 Rozmawiaj</WfrpButton>
                        <WfrpButton variant="ghost" size="sm" @click="buyDrink(npc)" :disabled="isLoading" class="text-xs">🍺 Drink</WfrpButton>
                        <WfrpButton variant="ghost" size="sm" @click="askForGossip(npc)" :disabled="isLoading" class="text-xs">👂 Plotki</WfrpButton>
                        <WfrpButton v-if="npc.career === 'Kupiec'" variant="ghost" size="sm" @click="proposeTrade(npc)" :disabled="isLoading" class="text-xs">💰 Handel</WfrpButton>
                        <WfrpButton v-if="['Najemnik', 'Weteran'].includes(npc.career)" variant="ghost" size="sm" @click="challengeToGame(npc)" :disabled="isLoading" class="text-xs">🎲 Kości</WfrpButton>
                        <WfrpButton variant="ghost" size="sm" @click="removeNPCFromTavern(npc.id)" class="text-red-400 hover:text-red-300 text-xs">❌ Usuń</WfrpButton>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Add More NPCs Button -->
                <div class="mt-3 text-center">
                  <WfrpButton
                    variant="outline"
                    size="sm"
                    @click="addNPCToTavern"
                    :disabled="isLoading || activeNPCs.length >= 8"
                  >
                    <UserPlusIcon class="w-4 h-4 mr-1" />
                    {{ activeNPCs.length >= 8 ? 'Karczma pełna' : 'Dodaj NPC' }}
                  </WfrpButton>
                </div>
              </WfrpCard>

              <!-- Recent Events -->
              <WfrpCard :title="t('tavern.recentEvents')" padding="sm">
                <div v-if="tavernEvents.length === 0" class="text-center py-4">
                  <p class="text-gray-400 text-sm">{{ t('tavern.noEvents') }}</p>
                </div>
                <div v-else class="space-y-2 max-h-48 overflow-y-auto">
                  <div
                    v-for="event in tavernEvents.slice(0, 10)"
                    :key="event.id"
                    class="p-2 rounded bg-wfrp-dark bg-opacity-50 text-sm"
                  >
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <p class="text-gray-300">{{ event.description }}</p>
                        <p class="text-xs text-gray-500 mt-1">
                          {{ formatTime(event.timestamp) }}
                        </p>
                      </div>
                      <div v-if="event.type" class="ml-2">
                        <span
                          class="inline-block w-2 h-2 rounded-full"
                          :class="{
                            'bg-green-500': event.type === 'arrival',
                            'bg-red-500': event.type === 'departure',
                            'bg-blue-500': event.type === 'conversation',
                            'bg-yellow-500': event.type === 'event',
                            'bg-purple-500': event.type === 'interaction'
                          }"
                        ></span>
                      </div>
                    </div>
                  </div>
                </div>
              </WfrpCard>

              <!-- Optional Dev/Test Tools -->
              <div v-if="showTestPanel" class="space-y-4">
                <TavernTestPanel :session-id="currentSession?.id || ''" />
                <TavernPerformanceMonitor />
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="w-80 border-l border-wfrp-gray-light bg-wfrp-gray bg-opacity-30">
          <div class="p-4 space-y-4">
            <!-- Status Indicator -->
            <div class="text-center py-2">
              <div class="text-sm text-wfrp-gold">
                Status: {{ sessionActive ? 'Aktywna' : 'Nieaktywna' }}
              </div>
            </div>
            <!-- NPCs in Tavern -->
            <WfrpCard :title="t('tavern.npcsInTavern')" padding="sm">
              <div v-if="activeNPCs.length === 0" class="text-center py-4">
                <p class="text-gray-400 text-sm">{{ t('tavern.noNPCs') }}</p>
                <WfrpButton
                  variant="outline"
                  size="sm"
                  class="mt-2"
                  @click="addNPCToTavern"
                  :disabled="isLoading"
                >
                  {{ t('tavern.addNPC') }}
                </WfrpButton>
              </div>
              <div v-else class="space-y-2">
                <div
                  v-for="npc in activeNPCs"
                  :key="npc.id"
                  class="bg-wfrp-gray bg-opacity-50 rounded-lg p-3 border border-wfrp-gray-light"
                >
                  <div class="flex items-center justify-between">
                    <div>
                      <h4 class="font-medium text-wfrp-gold">{{ npc.name }}</h4>
                      <p class="text-sm text-gray-400">{{ npc.career }} ({{ npc.race }})</p>
                      <p class="text-xs text-gray-500 mt-1">{{ npc.description }}</p>
                    </div>
                    <div class="flex flex-wrap gap-1">
                      <WfrpButton
                        variant="ghost"
                        size="sm"
                        @click="interactWithNPC(npc.id)"
                      >
                        💬 Rozmawiaj
                      </WfrpButton>

                      <!-- Additional interaction options -->
                      <WfrpButton
                        variant="ghost"
                        size="sm"
                        @click="buyDrink(npc)"
                        :disabled="isLoading"
                        class="text-xs"
                      >
                        🍺 Drink
                      </WfrpButton>

                      <WfrpButton
                        variant="ghost"
                        size="sm"
                        @click="askForGossip(npc)"
                        :disabled="isLoading"
                        class="text-xs"
                      >
                        👂 Plotki
                      </WfrpButton>

                      <WfrpButton
                        v-if="npc.career === 'Kupiec'"
                        variant="ghost"
                        size="sm"
                        @click="proposeTrade(npc)"
                        :disabled="isLoading"
                        class="text-xs"
                      >
                        💰 Handel
                      </WfrpButton>

                      <WfrpButton
                        v-if="['Najemnik', 'Weteran'].includes(npc.career)"
                        variant="ghost"
                        size="sm"
                        @click="challengeToGame(npc)"
                        :disabled="isLoading"
                        class="text-xs"
                      >
                        🎲 Kości
                      </WfrpButton>

                      <WfrpButton
                        variant="ghost"
                        size="sm"
                        @click="removeNPCFromTavern(npc.id)"
                        class="text-red-400 hover:text-red-300 text-xs"
                      >
                        ❌ Usuń
                      </WfrpButton>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Add More NPCs Button -->
              <div class="mt-3 text-center">
                <WfrpButton
                  variant="outline"
                  size="sm"
                  @click="addNPCToTavern"
                  :disabled="isLoading || activeNPCs.length >= 8"
                >
                  <UserPlusIcon class="w-4 h-4 mr-1" />
                  {{ activeNPCs.length >= 8 ? 'Karczma pełna' : 'Dodaj NPC' }}
                </WfrpButton>
              </div>
            </WfrpCard>

            <!-- Recent Events -->
            <WfrpCard :title="t('tavern.recentEvents')" padding="sm">
              <div v-if="tavernEvents.length === 0" class="text-center py-4">
                <p class="text-gray-400 text-sm">{{ t('tavern.noEvents') }}</p>
              </div>
              <div v-else class="space-y-2 max-h-48 overflow-y-auto">
                <div
                  v-for="event in tavernEvents.slice(0, 10)"
                  :key="event.id"
                  class="p-2 rounded bg-wfrp-dark bg-opacity-50 text-sm"
                >
                  <div class="flex items-start justify-between">
                    <div class="flex-1">
                      <p class="text-gray-300">{{ event.description }}</p>
                      <p class="text-xs text-gray-500 mt-1">
                        {{ formatTime(event.timestamp) }}
                      </p>
                    </div>
                    <div v-if="event.type" class="ml-2">
                      <span
                        class="inline-block w-2 h-2 rounded-full"
                        :class="{
                          'bg-green-500': event.type === 'arrival',
                          'bg-red-500': event.type === 'departure',
                          'bg-blue-500': event.type === 'conversation',
                          'bg-yellow-500': event.type === 'event',
                          'bg-purple-500': event.type === 'interaction'
                        }"
                      ></span>
                    </div>
                  </div>
                </div>
              </div>
            </WfrpCard>
          </div>
        </div>
      </div>
    </div>

    <!-- Settings Modal -->
    <WfrpModal
      v-model="showSettings"
      :title="t('tavern.settings')"
      size="lg"
    >
      <div class="space-y-4">
        <p class="text-gray-400">{{ t('tavern.settingsComingSoon') }}</p>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <WfrpButton variant="ghost" @click="showSettings = false">
            {{ t('common.close') }}
          </WfrpButton>
        </div>
      </template>
    </WfrpModal>

    </div> <!-- Close Content Container -->
    </div> <!-- Close main div with background -->
  </WfrpErrorBoundary>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { useI18n } from '@/composables/useI18n'
import { useAgno } from '@/composables/useAgno'
import { useSupabase } from '@/composables/useSupabase'
import { useTavernNotifications } from '@/composables/useTavernNotifications'
import { useKeyboardShortcuts } from '@/composables/useKeyboardShortcuts'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import ChatInput from '@/components/ChatInput.vue'
import ChatPanel from '@/components/ui/ChatPanel.vue'
import InteractiveDialoguePanel from '@/components/tavern/InteractiveDialoguePanel.vue'
import TavernTestPanel from '@/components/tavern/TavernTestPanel.vue'
// Lazy loaded components for better performance
const TavernNotificationCenter = defineAsyncComponent(() => import('@/components/tavern/TavernNotificationCenter.vue'))
const TavernPerformanceMonitor = defineAsyncComponent(() => import('@/components/tavern/TavernPerformanceMonitor.vue'))
const TavernTradePanel = defineAsyncComponent(() => import('@/components/tavern/TavernTradePanel.vue'))
const TavernRecruitmentPanel = defineAsyncComponent(() => import('@/components/tavern/TavernRecruitmentPanel.vue'))
const TavernChatSystem = defineAsyncComponent(() => import('@/components/tavern/TavernChatSystem.vue'))
import WfrpLoadingSpinner from '@/components/ui/WfrpLoadingSpinner.vue'
import WfrpErrorBoundary from '@/components/ui/WfrpErrorBoundary.vue'
// Enhanced UI Components
import AnimatedTabs from '@/components/ui/AnimatedTabs.vue'
import EnhancedNPCCard from '@/components/ui/EnhancedNPCCard.vue'
import WarhammerSpinner from '@/components/ui/WarhammerSpinner.vue'
import Tooltip from '@/components/ui/Tooltip.vue'
import DragDropZone from '@/components/ui/DragDropZone.vue'
import NotificationSystem from '@/components/ui/NotificationSystem.vue'
import {
  BuildingStorefrontIcon,
  ChatBubbleLeftRightIcon,
  CogIcon,
  PlayIcon,
  StopIcon,
  UserPlusIcon,
  BeakerIcon,
  SparklesIcon
} from '@heroicons/vue/24/outline'

// Composables
const { t } = useI18n()
// Prefer SSE in Tavern by default; JSON remains fallback internally when stream=false
const { sendMessage } = useAgno('sse')
const { user } = useSupabase()
const notifications = useTavernNotifications()
const { shortcuts } = useKeyboardShortcuts()

// Simplified state for testing
const isLoading = ref(true)
const showSettings = ref(false)
const sessionActive = ref(false)
const isDevelopment = ref(true) // Zawsze włączone dla testów
const showTestPanel = ref(false)
// Global navigation tabs: tavern (default), conversations, agi-chat, trade, recruitment
const activeTab = ref<'tavern' | 'conversations' | 'agi-chat' | 'trade' | 'recruitment'>('tavern')
const activeNPCs = ref([])
const activeConversations = ref([])
const currentSession = ref(null)
const recentEvents = ref([])
const tavernEvents = ref([])
const tavernSettings = ref({
  atmosphere: 'casual',
  crowdLevel: 'moderate',
  timeOfDay: 'evening'
})

// Mock engine status
const engineStatus = computed(() => ({
  running: sessionActive.value,
  sessionActive: sessionActive.value,
  activeNPCCount: activeNPCs.value.length,
  activeConversationCount: activeConversations.value.length,
  lastActivity: Date.now()
}))

// Computed
const npcMap = computed(() => {
  const map = new Map()
  activeNPCs.value.forEach(npc => map.set(npc.id, npc))
  return map
})

const isEngineRunning = computed(() => engineStatus.value.running)

// Enhanced UI computed properties
const tavernTabs = computed(() => [
  {
    id: 'tavern',
    label: 'Karczma',
    icon: BuildingStorefrontIcon,
    badge: activeNPCs.value.length > 0 ? activeNPCs.value.length.toString() : undefined,
    tooltip: 'Główna sala karczmy z NPC',
    ariaLabel: 'Zakładka głównej sali karczmy'
  },
  {
    id: 'conversations',
    label: 'Rozmowy',
    icon: ChatBubbleLeftRightIcon,
    badge: activeConversations.value.length > 0 ? activeConversations.value.length.toString() : undefined,
    tooltip: 'Aktywne rozmowy między NPC',
    ariaLabel: 'Zakładka rozmów między NPC'
  },
  {
    id: 'agi-chat',
    label: 'AGI Chat',
    icon: SparklesIcon,
    tooltip: 'Zaawansowany system rozmów z AI',
    ariaLabel: 'Zakładka zaawansowanego systemu AGI Chat'
  },
  {
    id: 'trade',
    label: 'Handel',
    tooltip: 'System handlu i transakcji',
    ariaLabel: 'Zakładka systemu handlu'
  },
  {
    id: 'recruitment',
    label: 'Rekrutacja',
    tooltip: 'Rekrutacja nowych członków drużyny',
    ariaLabel: 'Zakładka rekrutacji'
  }
])

// Helper functions
const isPlayerInConversation = (conversation: any) => {
  return conversation.participants.some((p: any) => p.type === 'player')
}

const getConversationButtonText = (conversation: any) => {
  if (conversation.is_private) {
    return 'Zakończ'
  }
  return isPlayerInConversation(conversation) ? 'Opuść' : 'Dołącz'
}

const getConversationButtonVariant = (conversation: any) => {
  if (conversation.is_private) {
    return 'ghost'
  }
  return isPlayerInConversation(conversation) ? 'ghost' : 'outline'
}

// AGI Chat System Event Handlers
const handleNPCAddedToConversation = (npc: any) => {
  console.log('NPC added to conversation:', npc.name)
  // Add event to tavern events
  tavernEvents.value.unshift({
    id: `npc-join-${Date.now()}`,
    type: 'conversation',
    description: `${npc.name} dołączył do rozmowy`,
    timestamp: Date.now(),
    participants: [npc.id],
    impact: 'minor'
  })
}

const handleNPCRemovedFromConversation = (npcId: string) => {
  const npc = activeNPCs.value.find((n: any) => n.id === npcId)
  if (npc) {
    console.log('NPC removed from conversation:', npc.name)
    // Add event to tavern events
    tavernEvents.value.unshift({
      id: `npc-leave-${Date.now()}`,
      type: 'conversation',
      description: `${npc.name} opuścił rozmowę`,
      timestamp: Date.now(),
      participants: [npcId],
      impact: 'minor'
    })
  }
}

const handleConversationEvent = (event: any) => {
  console.log('Conversation event:', event)
  // Add event to tavern events
  tavernEvents.value.unshift({
    id: `conv-event-${Date.now()}`,
    type: event.type || 'conversation',
    description: event.description,
    timestamp: Date.now(),
    participants: event.affectedNPCs || event.participants || [],
    impact: event.impact || 'minor'
  })

  // Trigger notification if it's a significant event
  if (event.impact === 'major' || event.type === 'brawl') {
    notifications.addNotification({
      id: `event-${Date.now()}`,
      type: 'event',
      title: 'Wydarzenie w karczmie',
      message: event.description,
      timestamp: Date.now()
    })
  }
}

// Keyboard Shortcut Event Handlers
const handleTabSwitch = (event: CustomEvent) => {
  const tabId = event.detail
  if (['tavern', 'conversations', 'agi-chat', 'trade', 'recruitment'].includes(tabId)) {
    activeTab.value = tabId
  }
}

const handleAddNPC = () => {
  // Trigger NPC generator or add random NPC
  console.log('Adding new NPC via keyboard shortcut')
  // You can emit an event or call existing NPC generation logic
}

const handleRandomEvent = () => {
  // Trigger random tavern event
  console.log('Triggering random event via keyboard shortcut')
  // Call existing random event logic
}

const handleClearChat = () => {
  // Clear conversation with confirmation
  if (confirm('Czy na pewno chcesz wyczyścić rozmowę?')) {
    console.log('Clearing chat via keyboard shortcut')
    // Call existing clear chat logic
  }
}

const handleTabChange = (newTab: string, previousTab: string) => {
  console.log(`Tab changed from ${previousTab} to ${newTab}`)
  // Add any additional logic for tab changes
}

// Methods
const startTavernSession = async () => {
  try {
    isLoading.value = true
    // Simulate starting session
    sessionActive.value = true

    // Add initial NPCs from database
    const initialNPCs = ['Hans Müller', 'Greta Steinberg']
    for (const npcName of initialNPCs) {
      const npcTemplate = npcDatabase.find(npc => npc.name === npcName)
      if (npcTemplate) {
        const newNPC = {
          id: Date.now().toString() + Math.random(),
          ...npcTemplate,
          arrivalTime: Date.now(),
          currentActivity: getRandomActivity(),
          drinkPreference: getRandomDrink(),
          conversationTopics: generateConversationTopics(npcTemplate)
        }
        activeNPCs.value.push(newNPC)
      }
    }

    // Start random events system
    startEventSystem()

    // Add session start event
    tavernEvents.value.unshift({
      id: Date.now().toString(),
      type: 'event',
      description: 'Sesja karczemna rozpoczęta. Karczma tętni życiem.',
      timestamp: Date.now(),
      eventType: 'session_start'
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

    // Stop random events system
    stopEventSystem()

    // Add session end event
    tavernEvents.value.unshift({
      id: Date.now().toString(),
      type: 'event',
      description: 'Sesja karczemna zakończona. Karczma pustoszeje.',
      timestamp: Date.now(),
      eventType: 'session_end'
    })

    // End session
    sessionActive.value = false
    activeNPCs.value = []
    activeConversations.value = []

    console.log('Tavern session ended successfully')
  } catch (error) {
    console.error('Failed to end tavern session:', error)
  } finally {
    isLoading.value = false
  }
}

const triggerRandomConversation = async () => {
  try {
    isLoading.value = true

    if (activeNPCs.value.length < 2) {
      console.warn('Need at least 2 NPCs for conversation')
      return
    }

    // Select 2-3 random NPCs for conversation
    const shuffled = [...activeNPCs.value].sort(() => 0.5 - Math.random())
    const participants = shuffled.slice(0, Math.min(3, shuffled.length))

    // Generate conversation topics based on NPCs
    const topics = [
      'ostatnie wydarzenia w mieście',
      'pogoda i urodzaje',
      'plotki z dworu',
      'problemy z potworami',
      'handel i ceny',
      'lokalne święta',
      'wspomnienia z przeszłości'
    ]
    const topic = topics[Math.floor(Math.random() * topics.length)]

    // Call AI API to generate conversation using useAgno
    const prompt = `Jesteś mistrzem gry w Warhammer Fantasy Roleplay. Wygeneruj naturalną rozmowę między postaciami niezależnymi w karczmie na temat: "${topic}".

Uczestnicy rozmowy:
${participants.map(p => `- ${p.name} (${p.race}, ${p.career}) - nastrój: ${p.mood}`).join('\n')}

Kontekst: Casual atmosfera w karczmie, wieczór. Rozmowa powinna być naturalna i odzwierciedlać osobowości postaci.

Odpowiedz w formacie JSON:
{
  "topic": "${topic}",
  "conversation": [
    {
      "speaker": "nazwa_postaci",
      "message": "treść_wypowiedzi",
      "emotion": "emocja",
      "action": "opcjonalna_akcja"
    }
  ]
}`

    const aiResponse = await sendMessage({
      prompt,
      model: 'anthropic/claude-3.5-sonnet',
      temperature: 0.8,
      max_tokens: 1000,
      domain: 'npc_chat'
    })

    if (aiResponse) {
      try {
        const result = JSON.parse(aiResponse)
        if (result.conversation && Array.isArray(result.conversation)) {
          // Create new conversation object
          const newConversation = {
            id: Date.now().toString(),
            topic: result.topic || topic,
            participants: participants.map(npc => ({
              id: npc.id,
              name: npc.name,
              type: 'npc' as const
            })),
            messages: result.conversation.map((msg: any, index: number) => ({
              id: `${Date.now()}-${index}`,
              speaker_id: participants.find(p => p.name === msg.speaker)?.id || participants[0].id,
              speaker_name: msg.speaker,
              content: msg.message,
              emotion: msg.emotion || 'neutral',
              action: msg.action,
              timestamp: Date.now() + index * 1000
            })),
            created_at: Date.now(),
            is_active: true
          }

          // Add to active conversations
          activeConversations.value.push(newConversation)

          console.log('AI conversation generated successfully:', newConversation.topic)
        } else {
          console.error('Invalid AI response format:', result)
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError)
      }
    } else {
      console.error('No AI response received')
    }
  } catch (error) {
    console.error('Failed to trigger conversation:', error)
  } finally {
    isLoading.value = false
  }
}

// Auto-continue group conversations
const continueGroupConversations = async () => {
  if (!sessionActive.value || activeConversations.value.length === 0) return

  // Find group conversations that haven't had activity recently
  const groupConversations = activeConversations.value.filter(conv =>
    !conv.is_private &&
    conv.messages.length > 0 &&
    (Date.now() - conv.messages[conv.messages.length - 1].timestamp) > 30000 // 30 seconds
  )

  for (const conversation of groupConversations) {
    // Skip if player is in conversation (let them drive it)
    const playerInConversation = conversation.participants.some((p: any) => p.type === 'player')
    if (playerInConversation) continue

    try {
      const npcParticipants = activeNPCs.value.filter(npc =>
        conversation.participants.some((p: any) => p.id === npc.id && p.type === 'npc')
      )

      if (npcParticipants.length < 2) continue

      // Generate continuation prompt
      const prompt = `W karczmie trwa rozmowa grupowa na temat: "${conversation.topic}"

Uczestnicy: ${npcParticipants.map(npc => `${npc.name} (${npc.race}, ${npc.career})`).join(', ')}

Ostatnie wiadomości:
${conversation.messages.slice(-3).map((m: any) => `${m.speaker_name}: ${m.content}`).join('\n')}

Rozmowa ucichła na chwilę. Wygeneruj naturalną kontynuację - jeden z NPC podejmuje wątek lub wprowadza nowy aspekt tematu.

Odpowiedz w formacie JSON:
{
  "speaker": "nazwa_npc",
  "message": "treść_wypowiedzi",
  "emotion": "emocja",
  "action": "opcjonalna_akcja"
}

Uwzględnij osobowość NPC i naturalny przepływ rozmowy w stylu WFRP.`

      const response = await sendMessage({
        prompt: prompt,
        stream: false,
        domain: 'general'
      })

      if (response) {
        const result = JSON.parse(response)
        if (result.speaker && result.message) {
          const speakerNPC = npcParticipants.find(npc => npc.name === result.speaker)

          const continuationMessage = {
            id: `${Date.now()}-continuation`,
            speaker_id: speakerNPC?.id || 'npc',
            speaker_name: result.speaker,
            content: result.message,
            emotion: result.emotion || 'neutral',
            action: result.action,
            timestamp: Date.now(),
            type: 'continuation'
          }

          conversation.messages.push(continuationMessage)

          // Add to tavern events
          tavernEvents.value.unshift({
            id: Date.now().toString(),
            type: 'conversation',
            description: `${result.speaker} kontynuuje rozmowę: "${result.message.substring(0, 50)}..."`,
            timestamp: Date.now(),
            conversationId: conversation.id
          })

          console.log(`Conversation continued by ${result.speaker}`)
        }
      }
    } catch (error) {
      console.error('Failed to continue conversation:', error)
    }

    // Only continue one conversation per call to avoid spam
    break
  }
}

// Extended NPC database with diverse WFRP characters
const npcDatabase = [
  // Humans
  {
    name: 'Hans Müller',
    race: 'human',
    career: 'Karczarz',
    mood: 'friendly',
    description: 'Przyjazny karczarz z Altdorfu, zna wszystkie plotki w okolicy',
    personality: 'gościnny, plotkarz, lubi opowiadać historie',
    background: 'Prowadzi karczmę od 20 lat, ma żonę i dwoje dzieci',
    quirks: ['wyciera kufel ścierką gdy jest zdenerwowany', 'zna każdego w mieście', 'ma słabość do dobrych historii']
  },
  {
    name: 'Wilhelm Steinhart',
    race: 'human',
    career: 'Kupiec',
    mood: 'calculating',
    description: 'Przebiegły kupiec z Marienburg, zawsze szuka okazji do interesu',
    personality: 'chciwy, sprytny, nie ufa nikomu',
    background: 'Handluje egzotycznymi towarami z dalekich krain',
    quirks: ['liczy monety pod stołem', 'zawsze nosi rękawiczki', 'mówi szeptem o interesach']
  },
  {
    name: 'Katarina von Raukov',
    race: 'human',
    career: 'Szlachcianka',
    mood: 'haughty',
    description: 'Młoda szlachcianka z Ostlandu, podróżuje incognito',
    personality: 'dumna, wykształcona, ukrywa swoją tożsamość',
    background: 'Ucieka przed przymusowym małżeństwem',
    quirks: ['poprawia innych gdy mówią niepoprawnie', 'ukrywa herb pod płaszczem', 'nie lubi być dotykana']
  },
  {
    name: 'Brother Marcus',
    race: 'human',
    career: 'Kapłan Sigmara',
    mood: 'righteous',
    description: 'Wędrowny kapłan Sigmara, poszukuje śladów herezji',
    personality: 'fanatyczny, sprawiedliwy, podejrzliwy',
    background: 'Służy w Templum Sigmara w Altdorfie',
    quirks: ['dotyka młota Sigmara gdy się modli', 'cytuje święte teksty', 'nie pije alkoholu']
  },

  // Dwarfs
  {
    name: 'Greta Steinberg',
    race: 'dwarf',
    career: 'Kowal',
    mood: 'gruff',
    description: 'Krasnoludzka kowal z charakterem, mistrzyni swojego fachu',
    personality: 'szorstka, uczciwa, dumna ze swojej pracy',
    background: 'Przybyła z Karak Kadrin, szuka rzadkich metali',
    quirks: ['klnie po khazalid', 'sprawdza jakość każdego narzędzia', 'nie znosi elfów']
  },
  {
    name: 'Thorek Grudgebearer',
    race: 'dwarf',
    career: 'Weteran',
    mood: 'bitter',
    description: 'Stary krasnolud z wieloma urazami do świata',
    personality: 'zgorzkniały, honorowy, pamięta każdą krzywdę',
    background: 'Walczył w wojnach z goblinami, stracił wielu przyjaciół',
    quirks: ['prowadzi księgę uraz', 'opowiada o dawnych czasach', 'nie ufa ludziom']
  },

  // Halflings
  {
    name: 'Rosie Greenhill',
    race: 'halfling',
    career: 'Kucharka',
    mood: 'cheerful',
    description: 'Wesoła halfling, najlepsza kucharka w okolicy',
    personality: 'radosna, gościnny, lubi karmić ludzi',
    background: 'Przybyła z Mootland z rodzinnymi przepisami',
    quirks: ['zawsze ma coś do jedzenia', 'śpiewa podczas gotowania', 'zbiera przepisy']
  },
  {
    name: 'Bilbo Bracegirdle',
    race: 'halfling',
    career: 'Złodziej',
    mood: 'sneaky',
    description: 'Drobny halfling o zwinnych palcach i jeszcze zwinniejszym języku',
    personality: 'przebiegły, czarujący, nie do końca uczciwy',
    background: 'Uciekł z Altdorfu po nieudanej kradzieży',
    quirks: ['bawi się monetami', 'obserwuje kieszenie innych', 'opowiada zmyślone historie']
  },

  // Elfs
  {
    name: 'Aelindra Moonwhisper',
    race: 'elf',
    career: 'Uczony',
    mood: 'aloof',
    description: 'Tajemnicza elfka badająca starożytne runy',
    personality: 'chłodna, inteligentna, patrzy z góry na inne rasy',
    background: 'Studiuje w Hoeth, poszukuje zaginionych tekstów',
    quirks: ['mówi zagadkami', 'nie lubi głośnych dźwięków', 'czyta podczas jedzenia']
  },

  // Inne
  {
    name: 'Johann the Mad',
    race: 'human',
    career: 'Szaleniec',
    mood: 'erratic',
    description: 'Dziwny człowiek, który twierdzi że widzi przyszłość',
    personality: 'nieprzewidywalny, proroczy, czasem mądry',
    background: 'Nikt nie wie skąd przyszedł, mówi o nadchodzących czasach',
    quirks: ['mówi do niewidzialnych postaci', 'przepowiada przyszłość', 'rysuje dziwne symbole']
  },
  {
    name: 'Captain Erik Bloodaxe',
    race: 'human',
    career: 'Najemnik',
    mood: 'aggressive',
    description: 'Zahartowany w bojach najemnik z Nordland',
    personality: 'agresywny, lojalny wobec przyjaciół, nie lubi słabeuszy',
    background: 'Walczył w wielu wojnach, ma bliznę przez całą twarz',
    quirks: ['opowiada o bitwach', 'sprawdza wyjścia z pomieszczenia', 'nie zdejmuje broni']
  }
]

const addNPCToTavern = async () => {
  try {
    isLoading.value = true

    // Select random NPC from database that's not already active
    const availableNPCs = npcDatabase.filter(npc =>
      !activeNPCs.value.some(active => active.name === npc.name)
    )

    if (availableNPCs.length === 0) {
      console.log('All NPCs are already in the tavern!')
      return
    }

    const selectedNPC = availableNPCs[Math.floor(Math.random() * availableNPCs.length)]

    // Create NPC with unique ID and additional tavern-specific data
    const newNPC = {
      id: Date.now().toString(),
      ...selectedNPC,
      arrivalTime: Date.now(),
      currentActivity: getRandomActivity(),
      drinkPreference: getRandomDrink(),
      conversationTopics: generateConversationTopics(selectedNPC)
    }

    activeNPCs.value.push(newNPC)

    // Generate arrival message using AI
    await generateNPCArrivalEvent(newNPC)

    console.log(`${newNPC.name} joined the tavern`)
  } catch (error) {
    console.error('Failed to add NPC:', error)
  } finally {
    isLoading.value = false
  }
}

// Helper functions for NPC generation
const getRandomActivity = () => {
  const activities = [
    'pije piwo w samotności',
    'gra w kości',
    'czyta list',
    'nasłuchuje rozmów',
    'sprawdza swój ekwipunek',
    'rozmawia z karczmarzem',
    'patrzy w ogień',
    'liczy monety',
    'ostrzą broń',
    'studiuje mapę'
  ]
  return activities[Math.floor(Math.random() * activities.length)]
}

const getRandomDrink = () => {
  const drinks = [
    'piwo z Altdorfu',
    'wino z Bretonnii',
    'krasnoludzki ale',
    'miód pitny',
    'whisky z Kislev',
    'rum z Marienburg',
    'herbatę',
    'wodę',
    'mleko (halfling)',
    'elficki nektar'
  ]
  return drinks[Math.floor(Math.random() * drinks.length)]
}

const generateConversationTopics = (npc: any) => {
  const baseTopics = ['pogoda', 'podróże', 'handel', 'polityka', 'plotki']
  const careerTopics = {
    'Karczarz': ['lokalne wydarzenia', 'goście karczmy', 'przepisy na piwo'],
    'Kupiec': ['ceny towarów', 'drogi handlowe', 'zyski i straty'],
    'Kowal': ['jakość metali', 'zamówienia', 'techniki kowalskie'],
    'Kapłan Sigmara': ['religia', 'herezja', 'sprawiedliwość'],
    'Szlachcianka': ['moda', 'polityka', 'sztuka'],
    'Złodziej': ['bezpieczeństwo', 'łatwe cele', 'ucieczki'],
    'Uczony': ['książki', 'magia', 'historia'],
    'Najemnik': ['wojny', 'broń', 'taktyka']
  }

  return [...baseTopics, ...(careerTopics[npc.career] || [])]
}

// Enhanced AI prompt templates
const createNPCPrompt = (npc: any, context: string, playerAction?: string) => {
  const basePrompt = `Jesteś ${npc.name}, ${npc.race} o profesji ${npc.career} w karczmie w świecie Warhammer Fantasy.

TWOJA OSOBOWOŚĆ: ${npc.personality}
TWÓJ NASTRÓJ: ${npc.mood}
TWOJE TŁO: ${npc.background}
TWOJE DZIWACTWA: ${npc.quirks?.join(', ') || 'brak szczególnych'}
OBECNA AKTYWNOŚĆ: ${npc.currentActivity}
ULUBIONY NAPÓJ: ${npc.drinkPreference}

KONTEKST: ${context}
${playerAction ? `AKCJA GRACZA: ${playerAction}` : ''}

INSTRUKCJE:
- Odpowiadaj w pierwszej osobie jako ${npc.name}
- Uwzględnij swoją osobowość i nastrój
- Używaj języka polskiego
- Zachowuj klimat WFRP (mroczny, realistyczny)
- Odpowiedz maksymalnie 2-3 zdaniami
- Możesz dodać akcję fizyczną w *gwiazdkach*
- Nie używaj cudzysłowów w odpowiedzi`

  return basePrompt
}

const generateNPCArrivalEvent = async (npc: any) => {
  try {
    const prompt = createNPCPrompt(npc,
      `Właśnie wszedłeś do karczmy. Opisz swoją reakcję na atmosferę i innych gości. Jak się zachowujesz?`
    )

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      // Add arrival event to tavern events
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'arrival',
        description: `${npc.name} wchodzi do karczmy: "${response}"`,
        timestamp: Date.now(),
        npc: npc.name
      })
    }
  } catch (error) {
    console.error('Failed to generate arrival event:', error)
    // Fallback to simple message
    tavernEvents.value.unshift({
      id: Date.now().toString(),
      type: 'arrival',
      description: `${npc.name} wchodzi do karczmy i ${npc.currentActivity}.`,
      timestamp: Date.now(),
      npc: npc.name
    })
  }
}

// Enhanced interaction functions
const buyDrink = async (npc: any) => {
  try {
    isLoading.value = true

    const prompt = createNPCPrompt(npc,
      `Gracz właśnie postawił ci ${npc.drinkPreference}. To miły gest od obcego człowieka.`,
      `Postawi ci drinka`
    )

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'interaction',
        description: `Postawiłeś ${npc.drinkPreference} dla ${npc.name}: "${response}"`,
        timestamp: Date.now(),
        npc: npc.name
      })
    }
  } catch (error) {
    console.error('Failed to buy drink:', error)
  } finally {
    isLoading.value = false
  }
}

const askForGossip = async (npc: any) => {
  try {
    isLoading.value = true

    const prompt = createNPCPrompt(npc,
      `Gracz pyta cię o lokalne plotki i wydarzenia. Podziel się czymś interesującym, co słyszałeś lub widziałeś.`,
      `Pyta o plotki`
    )

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'interaction',
        description: `${npc.name} szepcze: "${response}"`,
        timestamp: Date.now(),
        npc: npc.name
      })
    }
  } catch (error) {
    console.error('Failed to get gossip:', error)
  } finally {
    isLoading.value = false
  }
}

const proposeTrade = async (npc: any) => {
  try {
    isLoading.value = true

    const prompt = createNPCPrompt(npc,
      `Gracz proponuje ci handel. Jako kupiec, zaproponuj mu jakiś interes lub towar.`,
      `Proponuje handel`
    )

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'interaction',
        description: `${npc.name} proponuje handel: "${response}"`,
        timestamp: Date.now(),
        npc: npc.name
      })
    }
  } catch (error) {
    console.error('Failed to propose trade:', error)
  } finally {
    isLoading.value = false
  }
}

const challengeToGame = async (npc: any) => {
  try {
    isLoading.value = true

    // Simulate dice game
    const playerRoll = Math.floor(Math.random() * 6) + 1
    const npcRoll = Math.floor(Math.random() * 6) + 1
    const winner = playerRoll > npcRoll ? 'Gracz' : npc.name
    const tie = playerRoll === npcRoll

    let result = ''
    if (tie) {
      result = `Remis! Obaj rzuciliście ${playerRoll}.`
    } else {
      result = `${winner} wygrywa! (Gracz: ${playerRoll}, ${npc.name}: ${npcRoll})`
    }

    const prompt = `${npc.name} (${npc.race} ${npc.career}) właśnie ${tie ? 'zremisował' : (winner === npc.name ? 'wygrał' : 'przegrał')} grę w kości z graczem.
    Osobowość: ${npc.personality}
    Nastrój: ${npc.mood}

    Napisz krótką reakcję NPC na wynik gry w stylu WFRP.
    Odpowiedz tylko reakcją, bez dodatkowych komentarzy.`

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'interaction',
        description: `Gra w kości: ${result} ${npc.name} reaguje: "${response}"`,
        timestamp: Date.now(),
        npc: npc.name
      })
    }
  } catch (error) {
    console.error('Failed to play game:', error)
  } finally {
    isLoading.value = false
  }
}

// Helper functions for group conversation prompts
const createGroupJoinPrompt = (conversation: any, npcNames: string) => {
  return `W karczmie trwa rozmowa grupowa na temat: "${conversation.topic}"

Uczestnicy rozmowy: ${npcNames}

Ostatnie wiadomości:
${conversation.messages.slice(-3).map((m: any) => `${m.speaker_name}: ${m.content}`).join('\n')}

Gracz właśnie dołączył do rozmowy. Napisz krótką scenę (1-2 zdania) opisującą, jak NPC reagują na przybycie gracza i zapraszają go do rozmowy.

Uwzględnij:
- Osobowości NPC
- Temat rozmowy
- Atmosferę karczmy WFRP

Odpowiedz tylko opisem sceny, bez dodatkowych komentarzy.`
}

const createGroupLeavePrompt = (conversation: any, npcNames: string) => {
  return `W karczmie trwa rozmowa grupowa na temat: "${conversation.topic}"

Pozostali uczestnicy: ${npcNames}

Gracz właśnie opuścił rozmowę. Napisz krótką scenę (1-2 zdania) opisującą, jak NPC reagują na odejście gracza i kontynuują rozmowę.

Uwzględnij:
- Osobowości NPC
- Temat rozmowy
- Naturalny przepływ rozmowy

Odpowiedz tylko opisem sceny, bez dodatkowych komentarzy.`
}

const createGroupInfluencePrompt = (conversation: any, npcNames: string, playerMessage: string) => {
  return `W karczmie trwa rozmowa grupowa na temat: "${conversation.topic}"

Uczestnicy: ${npcNames}

Historia rozmowy:
${conversation.messages.slice(-5).map((m: any) => `${m.speaker_name}: ${m.content}`).join('\n')}

Gracz właśnie powiedział: "${playerMessage}"

Wygeneruj naturalne odpowiedzi 1-2 NPC, które reagują na wypowiedź gracza i kontynuują rozmowę.

Odpowiedz w formacie JSON:
{
  "responses": [
    {
      "speaker": "nazwa_npc",
      "message": "treść_odpowiedzi",
      "emotion": "emocja",
      "action": "opcjonalna_akcja"
    }
  ]
}

Uwzględnij osobowości NPC i naturalny przepływ rozmowy w stylu WFRP.`
}

const joinConversation = async (conversationId: string) => {
  try {
    const conversation = activeConversations.value.find(conv => conv.id === conversationId)
    if (!conversation) {
      console.error('Conversation not found:', conversationId)
      return
    }

    // Check if player is already in conversation
    const playerAlreadyJoined = conversation.participants.some(p => p.type === 'player')
    if (playerAlreadyJoined) {
      console.log('Player already in conversation')
      return
    }

    // Add player to participants
    conversation.participants.push({
      id: 'player',
      name: 'Gracz',
      type: 'player'
    })

    // Generate AI announcement of player joining
    const npcNames = conversation.participants
      .filter(p => p.type === 'npc')
      .map(p => p.name)
      .join(', ')

    const prompt = createGroupJoinPrompt(conversation, npcNames)

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      // Add join announcement to conversation
      const joinMessage = {
        id: `${Date.now()}-join`,
        speaker_id: 'system',
        speaker_name: 'System',
        content: response,
        timestamp: Date.now(),
        emotion: 'neutral',
        type: 'join_announcement'
      }
      conversation.messages.push(joinMessage)

      // Add event to tavern events
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'conversation',
        description: `Dołączyłeś do rozmowy: "${conversation.topic}"`,
        timestamp: Date.now(),
        conversationId: conversationId
      })

      console.log(`Player joined conversation: ${conversation.topic}`)
    }
  } catch (error) {
    console.error('Failed to join conversation:', error)
  }
}

const leaveConversation = async (conversationId: string) => {
  try {
    const conversation = activeConversations.value.find(conv => conv.id === conversationId)
    if (!conversation) {
      console.error('Conversation not found:', conversationId)
      return
    }

    const playerInConversation = conversation.participants.some(p => p.type === 'player')

    if (playerInConversation) {
      // Remove player from participants
      conversation.participants = conversation.participants.filter(p => p.type !== 'player')

      // Generate AI announcement of player leaving (if not private)
      if (!conversation.is_private) {
        const npcNames = conversation.participants
          .filter(p => p.type === 'npc')
          .map(p => p.name)
          .join(', ')

        const prompt = createGroupLeavePrompt(conversation, npcNames)

        const response = await sendMessage({
          prompt: prompt,
          stream: false,
          domain: 'general'
        })

        if (response) {
          // Add leave announcement to conversation
          const leaveMessage = {
            id: `${Date.now()}-leave`,
            speaker_id: 'system',
            speaker_name: 'System',
            content: response,
            timestamp: Date.now(),
            emotion: 'neutral',
            type: 'leave_announcement'
          }
          conversation.messages.push(leaveMessage)
        }
      }

      // Add event to tavern events
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'conversation',
        description: `Opuściłeś rozmowę: "${conversation.topic}"`,
        timestamp: Date.now(),
        conversationId: conversationId
      })

      console.log(`Player left conversation: ${conversation.topic}`)
    } else {
      // If player not in conversation, remove entire conversation
      activeConversations.value = activeConversations.value.filter(conv => conv.id !== conversationId)
      console.log('Conversation ended:', conversationId)
    }
  } catch (error) {
    console.error('Failed to leave conversation:', error)
  }
}

// Send player message to conversation
const sendPlayerMessage = async (conversationId: string, message: string) => {
  try {
    const conversation = activeConversations.value.find(conv => conv.id === conversationId)
    if (!conversation) {
      console.error('Conversation not found:', conversationId)
      return
    }

    // Add player message to conversation
    const playerMessage = {
      id: `${Date.now()}-player`,
      speaker_id: 'player',
      speaker_name: 'Gracz',
      content: message,
      timestamp: Date.now(),
      emotion: 'neutral'
    }

    conversation.messages.push(playerMessage)

    // Scroll to bottom
    scrollToBottom(conversationId)

    // Determine API endpoint based on conversation type
    const isPrivate = conversation.is_private
    const action = isPrivate ? 'player_message_private' : 'player_message_group'

    // Prepare request data
    const requestData: any = {
      action,
      prompt: message,
      playerMessage: message,
      conversationHistory: conversation.messages,
      topic: conversation.topic,
      context: 'casual atmosfera w karczmie, wieczór',
      model: 'anthropic/claude-3.5-sonnet',
      temperature: 0.7,
      max_tokens: 800
    }

    if (isPrivate) {
      // Private conversation with single NPC
      const npc = activeNPCs.value.find(n =>
        conversation.participants.some(p => p.id === n.id && p.type === 'npc')
      )
      if (npc) {
        requestData.targetNPC = npc
      }
    } else {
      // Group conversation
      requestData.participants = activeNPCs.value.filter(npc =>
        conversation.participants.some(p => p.id === npc.id && p.type === 'npc')
      )
    }

    // Prepare AI prompt based on conversation type
    let aiPrompt = ''
    if (isPrivate) {
      const npc = activeNPCs.value.find(n =>
        conversation.participants.some(p => p.id === n.id && p.type === 'npc')
      )
      if (npc) {
        aiPrompt = `Jesteś ${npc.name}, ${npc.race} o profesji ${npc.career}. Twój nastrój to ${npc.mood}.

Historia rozmowy:
${conversation.messages.slice(-5).map(m => `${m.speaker_name}: ${m.content}`).join('\n')}

Gracz właśnie powiedział: "${message}"

Odpowiedz w sposób odpowiadający twojej osobowości. Kontekst: ${conversation.topic}, casual atmosfera w karczmie.

Odpowiedz w formacie JSON:
{
  "message": "twoja_odpowiedź",
  "emotion": "emocja",
  "action": "opcjonalna_akcja"
}`
      }
    } else {
      // Group conversation - use enhanced prompt
      const npcNames = activeNPCs.value
        .filter(npc => conversation.participants.some(p => p.id === npc.id && p.type === 'npc'))
        .map(npc => npc.name)
        .join(', ')

      aiPrompt = createGroupInfluencePrompt(conversation, npcNames, message)
    }

    // Call AI API using useAgno
    const aiResponse = await sendMessage({
      prompt: aiPrompt,
      model: 'anthropic/claude-3.5-sonnet',
      temperature: 0.7,
      max_tokens: 800,
      domain: 'npc_chat'
    })

    if (aiResponse) {
      try {
        const result = JSON.parse(aiResponse)
        if (isPrivate && result.message) {
          // Single NPC response
          const npc = activeNPCs.value.find(n =>
            conversation.participants.some(p => p.id === n.id && p.type === 'npc')
          )
          const npcResponse = {
            id: `${Date.now()}-npc`,
            speaker_id: npc?.id || 'npc',
            speaker_name: npc?.name || 'NPC',
            content: result.message,
            emotion: result.emotion || 'neutral',
            action: result.action,
            timestamp: Date.now()
          }
          conversation.messages.push(npcResponse)
        } else if (!isPrivate && result.responses && Array.isArray(result.responses)) {
          // Multiple NPC responses
          result.responses.forEach((response: any, index: number) => {
            const npcResponse = {
              id: `${Date.now()}-${index}`,
              speaker_id: activeNPCs.value.find(npc => npc.name === response.speaker)?.id || 'npc',
              speaker_name: response.speaker,
              content: response.message,
              emotion: response.emotion || 'neutral',
              action: response.action,
              timestamp: Date.now() + index * 500
            }
            conversation.messages.push(npcResponse)
          })
        }

        // Scroll to bottom after AI responses
        setTimeout(() => scrollToBottom(conversationId), 100)

        console.log('AI response received successfully')
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError)
      }
    } else {
      console.error('No AI response received')
    }
  } catch (error) {
    console.error('Failed to send player message:', error)
  }
}

// Scroll to bottom of conversation
const scrollToBottom = (conversationId: string) => {
  // No-op after migrating to ChatPanel (handles its own scrolling)
  return
}

const interactWithNPC = async (npcId: string) => {
  try {
    isLoading.value = true

    const npc = activeNPCs.value.find(n => n.id === npcId)
    if (!npc) {
      console.error('NPC not found:', npcId)
      return
    }

    // Call AI API for NPC interaction using useAgno
    const prompt = `Jesteś ${npc.name}, ${npc.race} o profesji ${npc.career} w karczmie. Twój nastrój to ${npc.mood}.

Gracz podchodzi do ciebie i chce rozpocząć rozmowę. Przywitaj się w sposób odpowiadający twojej osobowości i zapytaj, czym możesz pomóc.

Kontekst: Casual atmosfera w karczmie, wieczór.

Odpowiedz w formacie JSON:
{
  "message": "twoja_wypowiedź",
  "emotion": "emocja",
  "action": "opcjonalna_akcja_fizyczna"
}`

    const aiResponse = await sendMessage({
      prompt,
      model: 'anthropic/claude-3.5-sonnet',
      temperature: 0.7,
      max_tokens: 500,
      domain: 'npc_chat'
    })

    if (aiResponse) {
      try {
        const result = JSON.parse(aiResponse)
        if (result.message) {
          // Create a private conversation with the NPC
          const privateConversation = {
            id: `private-${Date.now()}`,
            topic: `Rozmowa z ${npc.name}`,
            participants: [
              {
                id: npc.id,
                name: npc.name,
                type: 'npc' as const
              },
              {
                id: 'player',
                name: 'Gracz',
                type: 'player' as const
              }
            ],
            messages: [{
              id: `${Date.now()}-0`,
              speaker_id: npc.id,
              speaker_name: npc.name,
              content: result.message,
              emotion: result.emotion || 'neutral',
              action: result.action,
              timestamp: Date.now()
            }],
            created_at: Date.now(),
            is_active: true,
            is_private: true
          }

          // Add to active conversations
          activeConversations.value.push(privateConversation)

          console.log(`Started conversation with ${npc.name}`)
        } else {
          console.error('Invalid AI response format:', result)
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError)
      }
    } else {
      console.error('No AI response received')
    }
  } catch (error) {
    console.error('Failed to interact with NPC:', error)
  } finally {
    isLoading.value = false
  }
}

const removeNPCFromTavern = async (npcId: string) => {
  try {
    isLoading.value = true
    activeNPCs.value = activeNPCs.value.filter(npc => npc.id !== npcId)
    console.log('NPC removed from tavern')
  } catch (error) {
    console.error('Failed to remove NPC:', error)
  } finally {
    isLoading.value = false
  }
}

const formatTime = (timestamp: number) => {
  return formatDistanceToNow(timestamp, { addSuffix: true })
}

// Adapter: map Tavern conversation to ChatPanel initial messages
const mapConversationToChatPanel = (conversation: any) => {
  // Convert existing messages to ChatPanel format
  const mapped = (conversation?.messages || []).map((m: any) => ({
    role: m.speaker_id === 'player' ? 'user' : 'assistant',
    content: m.content,
  }))
  // Seed with a small system primer if empty
  if (mapped.length === 0) {
    mapped.push({
      role: 'system',
      content: `Rozmowa: ${conversation?.topic || 'Karczma'} — NPC będą odpowiadać w klimacie WFRP.`,
    })
  }
  // Performance: keep only the last 30 messages per tile to render multiple chats smoothly
  return mapped.slice(-30)
}

// Random events system
const randomEvents = [
  {
    type: 'music',
    probability: 0.3,
    description: 'Wędrowny bard zaczyna grać na lutni',
    effect: 'atmosphere_boost'
  },
  {
    type: 'fight',
    probability: 0.1,
    description: 'Wybuchła bójka między dwoma pijakami',
    effect: 'chaos'
  },
  {
    type: 'merchant_arrival',
    probability: 0.2,
    description: 'Do karczmy wchodzi bogato ubrany kupiec',
    effect: 'trade_opportunity'
  },
  {
    type: 'weather',
    probability: 0.25,
    description: 'Za oknem zaczyna padać deszcz',
    effect: 'cozy_atmosphere'
  },
  {
    type: 'rumor',
    probability: 0.4,
    description: 'Ktoś szepcze o dziwnych wydarzeniach w okolicy',
    effect: 'intrigue'
  },
  {
    type: 'guard_patrol',
    probability: 0.15,
    description: 'Przez karczmę przechodzi patrol straży miejskiej',
    effect: 'tension'
  },
  {
    type: 'celebration',
    probability: 0.2,
    description: 'Grupa miejscowych świętuje udany interes',
    effect: 'joy'
  }
]

let eventInterval: ReturnType<typeof setInterval> | null = null

const triggerRandomEvent = async () => {
  if (!sessionActive.value || activeNPCs.value.length === 0) return

  // Select random event based on probability
  const availableEvents = randomEvents.filter(event => Math.random() < event.probability)
  if (availableEvents.length === 0) return

  const selectedEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)]

  try {
    // Generate detailed event description using AI
    const prompt = `W karczmie dzieje się następujące wydarzenie: "${selectedEvent.description}"

    Obecni NPC w karczmie: ${activeNPCs.value.map(npc => `${npc.name} (${npc.career})`).join(', ')}

    Napisz żywą, szczegółową scenę tego wydarzenia w stylu WFRP.
    Uwzględnij reakcje obecnych NPC i atmosferę karczmy.
    Maksymalnie 2-3 zdania. Odpowiedz tylko opisem sceny.`

    const response = await sendMessage({
      prompt: prompt,
      stream: false,
      domain: 'general'
    })

    if (response) {
      tavernEvents.value.unshift({
        id: Date.now().toString(),
        type: 'event',
        description: response,
        timestamp: Date.now(),
        eventType: selectedEvent.type,
        effect: selectedEvent.effect
      })

      // Apply event effects
      applyEventEffect(selectedEvent.effect)
    }
  } catch (error) {
    console.error('Failed to generate random event:', error)
    // Fallback to simple event
    tavernEvents.value.unshift({
      id: Date.now().toString(),
      type: 'event',
      description: selectedEvent.description,
      timestamp: Date.now(),
      eventType: selectedEvent.type,
      effect: selectedEvent.effect
    })
  }
}

const applyEventEffect = (effect: string) => {
  switch (effect) {
    case 'atmosphere_boost':
      // NPCs become more talkative
      activeNPCs.value.forEach(npc => {
        if (npc.mood !== 'cheerful') {
          npc.mood = 'friendly'
        }
      })
      break
    case 'chaos':
      // Some NPCs become agitated
      activeNPCs.value.forEach(npc => {
        if (Math.random() < 0.3) {
          npc.mood = 'agitated'
        }
      })
      break
    case 'trade_opportunity':
      // Merchants become more interested in trade
      activeNPCs.value.forEach(npc => {
        if (npc.career === 'Kupiec') {
          npc.mood = 'eager'
        }
      })
      break
    case 'tension':
      // NPCs become more cautious
      activeNPCs.value.forEach(npc => {
        if (['Złodziej', 'Szaleniec'].includes(npc.career)) {
          npc.mood = 'nervous'
        }
      })
      break
    case 'joy':
      // Everyone becomes happier
      activeNPCs.value.forEach(npc => {
        npc.mood = 'cheerful'
      })
      break
  }
}

const startEventSystem = () => {
  if (eventInterval) clearInterval(eventInterval)

  // Trigger random events and conversation continuations every 30-60 seconds
  eventInterval = setInterval(() => {
    // Randomly choose between triggering events or continuing conversations
    const action = Math.random()

    if (action < 0.4) {
      // 40% chance - trigger random event
      triggerRandomEvent()
    } else if (action < 0.7) {
      // 30% chance - continue group conversations
      continueGroupConversations()
    } else if (action < 0.9 && activeNPCs.value.length >= 2 && activeConversations.value.length < 3) {
      // 20% chance - start new conversation (if not too many active)
      triggerRandomConversation()
    }
    // 10% chance - do nothing (let things settle)
  }, Math.random() * 30000 + 30000) // 30-60 seconds
}

const stopEventSystem = () => {
  if (eventInterval) {
    clearInterval(eventInterval)
    eventInterval = null
  }
}

// Demo funkcja dla powiadomień
const demoNotifications = () => {
  // Przykładowe powiadomienia
  setTimeout(() => {
    notifications.notifyNewNPC('Hans Müller', 'Człowiek', 'Rolnik')
  }, 500)

  setTimeout(() => {
    notifications.notifyNewRumor('Słyszałem, że w starym zamku dzieje się coś dziwnego...', 'Greta Steinberg', 'local_news')
  }, 1500)

  setTimeout(() => {
    notifications.notifyEvent('Bójka w tawernie', 'Dwóch pijanych gości zaczęło się bić o pieniądze', 'brawl', true)
  }, 2500)

  setTimeout(() => {
    notifications.notifyGameChallenge('Gunther Ironbeard', 'dice', { type: 'coins', amount: 10 })
  }, 3500)

  setTimeout(() => {
    notifications.notifySuccess('Sesja tawerny została rozpoczęta!', 'Wszystkie systemy działają poprawnie')
  }, 4500)
}

// Initialize
onMounted(async () => {
  try {
    // The tavern engine will handle initialization
    console.log(t('console.tavernViewMounted'))

    // Setup keyboard shortcut event listeners
    document.addEventListener('tavern-tab-switch', handleTabSwitch)
    document.addEventListener('tavern-add-npc', handleAddNPC)
    document.addEventListener('tavern-random-event', handleRandomEvent)
    document.addEventListener('tavern-clear-chat', handleClearChat)

    // Simulate loading time
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Initialize tavern systems
    await startTavernSession()

  } catch (error) {
    console.error('Failed to initialize tavern:', error)
  } finally {
    isLoading.value = false
  }
})

onUnmounted(() => {
  // The tavern engine handles cleanup automatically
  stopEventSystem()

  // Cleanup keyboard shortcut event listeners
  document.removeEventListener('tavern-tab-switch', handleTabSwitch)
  document.removeEventListener('tavern-add-npc', handleAddNPC)
  document.removeEventListener('tavern-random-event', handleRandomEvent)
  document.removeEventListener('tavern-clear-chat', handleClearChat)

  console.log(t('console.tavernViewUnmounted'))
})
</script>

<style scoped>
/* Custom styles for tavern atmosphere */
.tavern-atmosphere {
  background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(160, 82, 45, 0.1) 100%);
}

/* Background styling */
.tavern-background {
  filter: sepia(20%) saturate(80%) hue-rotate(15deg);
  transition: opacity 0.5s ease;
}

.tavern-background:hover {
  opacity: 0.25;
}

/* Enhanced visual effects */
.animate-flicker {
  animation: flicker 2s ease-in-out infinite;
}

@keyframes flicker {
  0%, 100% {
    opacity: 1;
    filter: brightness(1) drop-shadow(0 0 5px rgba(255, 215, 0, 0.8));
  }
  25% {
    opacity: 0.8;
    filter: brightness(0.9) drop-shadow(0 0 3px rgba(255, 215, 0, 0.6));
  }
  50% {
    opacity: 0.9;
    filter: brightness(1.1) drop-shadow(0 0 7px rgba(255, 215, 0, 0.9));
  }
  75% {
    opacity: 0.85;
    filter: brightness(0.95) drop-shadow(0 0 4px rgba(255, 215, 0, 0.7));
  }
}

/* Glass morphism effects */
.backdrop-blur-sm {
  backdrop-filter: blur(8px);
}

/* Enhanced shadows and depth */
.drop-shadow-lg {
  filter: drop-shadow(0 10px 8px rgb(0 0 0 / 0.04)) drop-shadow(0 4px 3px rgb(0 0 0 / 0.1));
}

.drop-shadow {
  filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06));
}

/* Responsive background */
@media (max-width: 768px) {
  .tavern-background {
    opacity: 0.1;
  }
}
</style>
