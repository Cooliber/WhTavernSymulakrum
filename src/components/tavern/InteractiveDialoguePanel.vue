<template>
  <div class="interactive-dialogue-panel bg-wfrp-dark border border-wfrp-gray-light rounded-lg">
    <!-- Header -->
    <div class="bg-wfrp-gray border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <ChatBubbleLeftRightIcon class="w-6 h-6 text-wfrp-gold" />
          <div>
            <h3 class="text-lg font-medieval font-semibold text-wfrp-gold">
              {{ t('tavern.dialogue.title') }}
            </h3>
            <p class="text-sm text-gray-400">
              {{ selectedNPC ? `${t('tavern.dialogue.talkingWith')} ${selectedNPC.name}` : t('tavern.dialogue.selectNPC') }}
            </p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <div v-if="playerReputation" class="text-sm">
            <span class="text-gray-400">{{ t('tavern.reputation') }}:</span>
            <span class="text-wfrp-gold ml-1">{{ playerReputation }}/100</span>
          </div>
        </div>
      </div>
    </div>

    <!-- NPC Selection -->
    <div v-if="!selectedNPC" class="p-4">
      <h4 class="text-md font-semibold text-wfrp-gold mb-3">{{ t('tavern.dialogue.availableNPCs') }}</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          v-for="npc in availableNPCs"
          :key="npc.id"
          @click="selectNPC(npc)"
          class="npc-card bg-wfrp-gray bg-opacity-50 border border-wfrp-gray-light rounded-lg p-3 cursor-pointer hover:bg-opacity-70 transition-all"
        >
          <div class="flex items-center space-x-3">
            <div class="w-12 h-12 bg-wfrp-gold bg-opacity-20 rounded-full flex items-center justify-center">
              <UserIcon class="w-6 h-6 text-wfrp-gold" />
            </div>
            <div class="flex-1">
              <h5 class="font-semibold text-white">{{ npc.name }}</h5>
              <p class="text-sm text-gray-400">{{ npc.race }} {{ npc.career }}</p>
              <div class="flex items-center space-x-2 mt-1">
                <span class="text-xs px-2 py-1 rounded-full" :class="getMoodClass(npc.current_mood)">
                  {{ t(`tavern.mood.${npc.current_mood}`) }}
                </span>
                <span class="text-xs text-gray-500">{{ npc.tavern_preferences?.favorite_drink || 'ale' }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Conversation -->
    <div v-else class="flex flex-col h-96">
      <!-- NPC Info Header -->
      <div class="bg-wfrp-gray bg-opacity-30 border-b border-wfrp-gray-light p-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-wfrp-gold bg-opacity-20 rounded-full flex items-center justify-center">
              <UserIcon class="w-5 h-5 text-wfrp-gold" />
            </div>
            <div>
              <h4 class="font-semibold text-white">{{ selectedNPC.name }}</h4>
              <p class="text-sm text-gray-400">{{ selectedNPC.race }} {{ selectedNPC.career }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <span class="text-xs px-2 py-1 rounded-full" :class="getMoodClass(selectedNPC.current_mood)">
              {{ t(`tavern.mood.${selectedNPC.current_mood}`) }}
            </span>
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="endConversation"
            >
              <XMarkIcon class="w-4 h-4" />
            </WfrpButton>
          </div>
        </div>
      </div>

      <!-- Conversation History -->
      <div class="flex-1 overflow-y-auto p-4 space-y-3">
        <div
          v-for="(message, index) in conversationMessages"
          :key="index"
          class="message"
          :class="message.sender === 'player' ? 'message-player' : 'message-npc'"
        >
          <div class="flex items-start space-x-3">
            <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                 :class="message.sender === 'player' ? 'bg-blue-600' : 'bg-wfrp-gold bg-opacity-20'">
              <UserIcon v-if="message.sender === 'player'" class="w-4 h-4 text-white" />
              <ChatBubbleLeftIcon v-else class="w-4 h-4 text-wfrp-gold" />
            </div>
            <div class="flex-1">
              <div class="bg-wfrp-gray bg-opacity-50 rounded-lg p-3">
                <p class="text-sm text-white">{{ message.content }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ formatTime(message.timestamp) }}</p>
              </div>
              
              <!-- Action Options -->
              <div v-if="message.action_options && message.sender !== 'player'" class="mt-2 space-y-1">
                <WfrpButton
                  v-for="option in message.action_options"
                  :key="option"
                  variant="outline"
                  size="sm"
                  @click="handleActionOption(option)"
                  class="mr-2 mb-1"
                >
                  {{ option }}
                </WfrpButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading indicator -->
        <div v-if="isProcessing" class="flex items-center space-x-2 text-gray-400">
          <ArrowPathIcon class="w-4 h-4 animate-spin" />
          <span class="text-sm">{{ selectedNPC.name }} {{ t('tavern.dialogue.thinking') }}...</span>
        </div>
      </div>

      <!-- Message Input -->
      <div class="border-t border-wfrp-gray-light p-4">
        <div class="flex space-x-2">
          <input
            v-model="currentMessage"
            @keyup.enter="sendMessage"
            :placeholder="t('tavern.dialogue.typeMessage')"
            :disabled="isProcessing"
            class="flex-1 bg-wfrp-gray border border-wfrp-gray-light rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-wfrp-gold"
          />
          <WfrpButton
            @click="sendMessage"
            :disabled="!currentMessage.trim() || isProcessing"
            variant="primary"
          >
            <PaperAirplaneIcon class="w-4 h-4" />
          </WfrpButton>
        </div>
        
        <!-- Quick Actions -->
        <div class="flex flex-wrap gap-2 mt-2">
          <WfrpButton
            v-for="quickAction in quickActions"
            :key="quickAction"
            variant="ghost"
            size="sm"
            @click="useQuickAction(quickAction)"
            :disabled="isProcessing"
          >
            {{ t(`tavern.dialogue.quickActions.${quickAction}`) }}
          </WfrpButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useInteractiveTavernDialogue } from '@/composables/useInteractiveTavernDialogue'
import { useSupabase } from '@/composables/useSupabase'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  ChatBubbleLeftRightIcon,
  ChatBubbleLeftIcon,
  UserIcon,
  XMarkIcon,
  ArrowPathIcon,
  PaperAirplaneIcon
} from '@heroicons/vue/24/outline'

interface Props {
  sessionId: string
  availableNPCs: any[]
}

const props = defineProps<Props>()
const { t } = useI18n()
const { supabase } = useSupabase()
const dialogue = useInteractiveTavernDialogue()

// Stan komponentu
const selectedNPC = ref<any>(null)
const currentMessage = ref('')
const conversationMessages = ref<any[]>([])
const playerReputation = ref<number>(50)

// Szybkie akcje
const quickActions = ['greet', 'askAboutRumors', 'buyDrink', 'challengeToGame', 'askAboutWeather']

// Computed
const isProcessing = computed(() => dialogue.isProcessing.value)

// Metody
const selectNPC = (npc: any) => {
  selectedNPC.value = npc
  loadConversationHistory()
}

const endConversation = () => {
  selectedNPC.value = null
  conversationMessages.value = []
  currentMessage.value = ''
}

const sendMessage = async () => {
  if (!currentMessage.value.trim() || !selectedNPC.value) return

  const message = currentMessage.value.trim()
  currentMessage.value = ''

  // Dodaj wiadomość gracza do historii
  conversationMessages.value.push({
    sender: 'player',
    content: message,
    timestamp: new Date().toISOString()
  })

  // Wyślij do AI i otrzymaj odpowiedź
  const response = await dialogue.talkToNPC(selectedNPC.value.id, message, props.sessionId)

  if (response) {
    // Dodaj odpowiedź NPC
    conversationMessages.value.push({
      sender: selectedNPC.value.id,
      content: response.message,
      timestamp: new Date().toISOString(),
      action_options: response.action_options
    })

    // Aktualizuj nastrój NPC jeśli się zmienił
    if (response.mood_change) {
      selectedNPC.value.current_mood = response.mood_change
    }
  }
}

const useQuickAction = (action: string) => {
  const quickMessages = {
    greet: `Witaj, ${selectedNPC.value?.name}! Jak się masz?`,
    askAboutRumors: 'Słyszałeś może jakieś ciekawe plotki ostatnio?',
    buyDrink: 'Może napijesz się ze mną?',
    challengeToGame: 'Masz ochotę na grę w kości?',
    askAboutWeather: 'Co sądzisz o tej pogodzie?'
  }
  
  currentMessage.value = quickMessages[action as keyof typeof quickMessages] || ''
}

const handleActionOption = (option: string) => {
  currentMessage.value = option
  sendMessage()
}

const loadConversationHistory = async () => {
  if (!selectedNPC.value) return

  const { data } = await supabase
    .from('tavern_conversations')
    .select('messages')
    .eq('session_id', props.sessionId)
    .contains('participants', [selectedNPC.value.id, 'player'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (data?.messages) {
    conversationMessages.value = data.messages
  }
}

const loadPlayerReputation = async () => {
  const { data } = await supabase
    .from('tavern_player_reputation')
    .select('overall_reputation')
    .eq('tavern_session_id', props.sessionId)
    .single()

  if (data) {
    playerReputation.value = data.overall_reputation
  }
}

const getMoodClass = (mood: string) => {
  const moodClasses = {
    happy: 'bg-green-600 text-white',
    sad: 'bg-blue-600 text-white',
    angry: 'bg-red-600 text-white',
    neutral: 'bg-gray-600 text-white',
    excited: 'bg-yellow-600 text-black',
    worried: 'bg-orange-600 text-white',
    drunk: 'bg-purple-600 text-white'
  }
  return moodClasses[mood as keyof typeof moodClasses] || 'bg-gray-600 text-white'
}

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleTimeString('pl-PL', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

// Lifecycle
onMounted(() => {
  loadPlayerReputation()
})

// Watchers
watch(() => props.sessionId, () => {
  loadPlayerReputation()
  if (selectedNPC.value) {
    loadConversationHistory()
  }
})
</script>

<style scoped>
.npc-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.message-player {
  margin-left: 2rem;
}

.message-npc {
  margin-right: 2rem;
}
</style>
