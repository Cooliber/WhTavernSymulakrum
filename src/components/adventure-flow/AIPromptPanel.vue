<template>
  <div class="ai-prompt-panel h-full flex flex-col">
    <!-- Header -->
    <div class="p-4 border-b border-wfrp-gray-light">
      <h3 class="text-lg font-medieval font-semibold text-wfrp-gold flex items-center">
        <SparklesIcon class="w-5 h-5 mr-2" />
        {{ t('adventureFlow.aiPanel.title') }}
      </h3>
    </div>

    <!-- Prompt Input -->
    <div class="p-4 border-b border-wfrp-gray-light">
      <div class="space-y-3">
        <textarea
          v-model="prompt"
          :placeholder="t('adventureFlow.aiPanel.prompt')"
          class="w-full h-24 bg-wfrp-dark border border-wfrp-gray-light rounded-lg p-3 text-gray-300 placeholder-gray-500 resize-none focus:outline-none focus:border-wfrp-gold"
          :disabled="loading"
        />
        
        <div class="flex space-x-2">
          <WfrpButton
            variant="primary"
            size="sm"
            @click="generateSuggestions"
            :disabled="loading || !prompt.trim()"
            class="flex-1"
          >
            <SparklesIcon v-if="!loading" class="w-4 h-4 mr-2" />
            <ArrowPathIcon v-else class="w-4 h-4 mr-2 animate-spin" />
            {{ loading ? t('adventureFlow.aiPanel.generating') : t('adventureFlow.aiPanel.generate') }}
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Quick Prompts -->
    <div class="p-4 border-b border-wfrp-gray-light">
      <h4 class="text-sm font-medium text-gray-400 mb-2">Szybkie prompty:</h4>
      <div class="space-y-1">
        <button
          v-for="quickPrompt in quickPrompts"
          :key="quickPrompt.id"
          @click="prompt = quickPrompt.text"
          class="w-full text-left text-xs text-gray-400 hover:text-wfrp-gold p-2 rounded hover:bg-wfrp-dark hover:bg-opacity-50 transition-colors"
        >
          {{ quickPrompt.label }}
        </button>
      </div>
    </div>

    <!-- Suggestions -->
    <div class="flex-1 overflow-y-auto">
      <div class="p-4">
        <h4 class="text-sm font-medium text-gray-400 mb-3">
          {{ t('adventureFlow.aiPanel.suggestions') }}
        </h4>
        
        <!-- Loading State -->
        <div v-if="loading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="animate-pulse">
            <div class="bg-wfrp-gray bg-opacity-50 rounded-lg p-3">
              <div class="h-4 bg-wfrp-gray rounded mb-2"></div>
              <div class="h-3 bg-wfrp-gray rounded w-3/4"></div>
            </div>
          </div>
        </div>

        <!-- No Suggestions -->
        <div v-else-if="suggestions.length === 0" class="text-center py-8">
          <SparklesIcon class="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p class="text-gray-500 text-sm">{{ t('adventureFlow.aiPanel.noSuggestions') }}</p>
        </div>

        <!-- Suggestions List -->
        <div v-else class="space-y-3">
          <div
            v-for="suggestion in suggestions"
            :key="suggestion.id"
            class="bg-wfrp-gray bg-opacity-50 rounded-lg p-3 border border-wfrp-gray-light hover:border-wfrp-gold transition-colors"
          >
            <div class="flex items-start justify-between mb-2">
              <h5 class="font-medium text-wfrp-gold text-sm">{{ suggestion.title }}</h5>
              <span class="text-xs text-gray-500 bg-wfrp-dark px-2 py-1 rounded">
                {{ t(`adventureFlow.nodeTypes.${suggestion.type}`) }}
              </span>
            </div>
            
            <p class="text-gray-300 text-sm mb-3 leading-relaxed">{{ suggestion.description }}</p>
            
            <div class="flex space-x-2">
              <WfrpButton
                variant="outline"
                size="xs"
                @click="addToFlow(suggestion)"
                class="flex-1"
              >
                <PlusIcon class="w-3 h-3 mr-1" />
                {{ t('adventureFlow.aiPanel.addToFlow') }}
              </WfrpButton>
              
              <WfrpButton
                variant="ghost"
                size="xs"
                @click="editSuggestion(suggestion)"
              >
                <PencilIcon class="w-3 h-3" />
              </WfrpButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Context Info -->
    <div class="p-4 border-t border-wfrp-gray-light bg-wfrp-dark bg-opacity-30">
      <div class="text-xs text-gray-500 space-y-1">
        <div class="flex justify-between">
          <span>Węzły w diagramie:</span>
          <span class="text-wfrp-gold">{{ nodeCount }}</span>
        </div>
        <div class="flex justify-between">
          <span>Połączenia:</span>
          <span class="text-wfrp-gold">{{ edgeCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useAgno } from '@/composables/useAgno'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  SparklesIcon,
  ArrowPathIcon,
  PlusIcon,
  PencilIcon,
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  loading?: boolean
  nodeCount?: number
  edgeCount?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  nodeCount: 0,
  edgeCount: 0,
})

// Emits
const emit = defineEmits<{
  generate: [prompt: string]
  'add-to-flow': [suggestion: any]
}>()

// Composables
const { t } = useI18n()
const { sendMessage } = useAgno('json')

// State
const prompt = ref('')
const suggestions = ref([])
const loading = ref(false)

// Quick prompts for common scenarios
const quickPrompts = [
  {
    id: 'tavern-encounter',
    label: 'Spotkanie w karczmie',
    text: 'Stwórz spotkanie w karczmie z tajemniczym nieznajomym, który ma zlecenie dla bohaterów'
  },
  {
    id: 'forest-ambush',
    label: 'Zasadzka w lesie',
    text: 'Zaprojektuj zasadzkę bandytów w lesie z możliwością negocjacji lub walki'
  },
  {
    id: 'noble-intrigue',
    label: 'Intryga szlachecka',
    text: 'Utwórz scenę intrygi na dworze szlacheckim z kilkoma frakcjami'
  },
  {
    id: 'dungeon-exploration',
    label: 'Eksploracja podziemi',
    text: 'Zaprojektuj sekwencję eksploracji starożytnych ruin z pułapkami i skarbami'
  },
  {
    id: 'investigation',
    label: 'Śledztwo',
    text: 'Stwórz scenę śledztwa z tropami, świadkami i czerwonymi śladem'
  },
]

// Methods
const generateSuggestions = async () => {
  if (!prompt.value.trim()) return
  
  try {
    loading.value = true
    emit('generate', prompt.value)
    
    const response = await sendMessage({
      prompt: `Jako ekspert od RPG Warhammer Fantasy, wygeneruj 3-4 sugestie elementów przygody na podstawie tego opisu: "${prompt.value}". 
      
      Każda sugestia powinna zawierać:
      - title: krótki, chwytliwy tytuł
      - type: typ węzła (event, npc, location, item)
      - description: szczegółowy opis (2-3 zdania)
      - connections: sugestie jak może się łączyć z innymi elementami
      
      Odpowiedz w formacie JSON z tablicą suggestions.`,
      model: 'anthropic/claude-3.5-sonnet',
      temperature: 0.8,
      max_tokens: 1000,
      domain: 'general'
    })
    
    if (response) {
      try {
        const parsed = JSON.parse(response)
        if (parsed.suggestions && Array.isArray(parsed.suggestions)) {
          suggestions.value = parsed.suggestions.map((s, index) => ({
            ...s,
            id: `suggestion-${Date.now()}-${index}`
          }))
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError)
        // Fallback: create mock suggestions
        suggestions.value = createMockSuggestions()
      }
    }
  } catch (error) {
    console.error('AI generation failed:', error)
    // Fallback: create mock suggestions
    suggestions.value = createMockSuggestions()
  } finally {
    loading.value = false
  }
}

const createMockSuggestions = () => {
  return [
    {
      id: `mock-${Date.now()}-1`,
      title: 'Tajemniczy Nieznajomy',
      type: 'npc',
      description: 'Zamaskowana postać w karczmie, która obserwuje bohaterów i ma dla nich ważne informacje.',
      connections: ['Może prowadzić do głównej intrygi', 'Połączenie z lokacją - karczma']
    },
    {
      id: `mock-${Date.now()}-2`,
      title: 'Stara Mapa Skarbów',
      type: 'item',
      description: 'Zniszczona mapa prowadząca do starożytnych ruin, gdzie ukryty jest potężny artefakt.',
      connections: ['Prowadzi do lokacji - ruiny', 'Może wywołać wydarzenie - poszukiwanie skarbu']
    }
  ]
}

const addToFlow = (suggestion: any) => {
  emit('add-to-flow', suggestion)
}

const editSuggestion = (suggestion: any) => {
  // TODO: Implement suggestion editing
  console.log('Edit suggestion:', suggestion)
}
</script>

<style scoped>
.ai-prompt-panel {
  @apply bg-wfrp-gray bg-opacity-30;
}

/* Custom scrollbar */
.ai-prompt-panel ::-webkit-scrollbar {
  width: 6px;
}

.ai-prompt-panel ::-webkit-scrollbar-track {
  @apply bg-wfrp-dark bg-opacity-50;
}

.ai-prompt-panel ::-webkit-scrollbar-thumb {
  @apply bg-wfrp-gold bg-opacity-50 rounded;
}

.ai-prompt-panel ::-webkit-scrollbar-thumb:hover {
  @apply bg-wfrp-gold bg-opacity-70;
}
</style>
