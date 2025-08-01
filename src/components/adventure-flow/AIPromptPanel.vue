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

    <!-- Advanced AI Agent Selection -->
    <div class="p-4 border-b border-wfrp-gray-light">
      <h4 class="text-sm font-medium text-gray-400 mb-3">Wybierz Agenta AI:</h4>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="agent in availableAgents"
          :key="agent.id"
          @click="selectedAgent = agent"
          :class="[
            'p-3 rounded-lg border text-left transition-all duration-200',
            selectedAgent?.id === agent.id
              ? 'border-wfrp-gold bg-wfrp-gold bg-opacity-10 text-wfrp-gold'
              : 'border-wfrp-gray-light bg-wfrp-dark text-gray-300 hover:border-wfrp-gold hover:text-wfrp-gold'
          ]"
        >
          <div class="flex items-center space-x-2">
            <component :is="agent.icon" class="w-4 h-4" />
            <span class="text-xs font-medium">{{ agent.name }}</span>
          </div>
          <p class="text-xs text-gray-400 mt-1">{{ agent.description }}</p>
        </button>
      </div>
    </div>

    <!-- Dynamic Prompt Templates -->
    <div class="p-4 border-b border-wfrp-gray-light">
      <h4 class="text-sm font-medium text-gray-400 mb-3">Szablony Promptów:</h4>
      <div class="space-y-2">
        <div
          v-for="template in dynamicTemplates"
          :key="template.id"
          class="border border-wfrp-gray-light rounded-lg p-3 bg-wfrp-dark bg-opacity-50"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-medium text-wfrp-gold">{{ template.name }}</span>
            <button
              @click="applyTemplate(template)"
              class="text-xs text-gray-400 hover:text-wfrp-gold transition-colors"
            >
              Użyj
            </button>
          </div>
          <p class="text-xs text-gray-400">{{ template.description }}</p>
          <div class="flex flex-wrap gap-1 mt-2">
            <span
              v-for="tag in template.tags"
              :key="tag"
              class="px-2 py-1 text-xs bg-wfrp-gray-light text-gray-300 rounded"
            >
              {{ tag }}
            </span>
          </div>
        </div>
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
const selectedAgent = ref(null)

// Advanced AI Agents Configuration
const availableAgents = [
  {
    id: 'adventure-planner',
    name: 'Architekt Przygód',
    description: 'Specjalista od planowania kompleksowych przygód',
    icon: 'MapIcon',
    model: 'anthropic/claude-3-opus',
    temperature: 0.8,
    systemPrompt: `Jesteś mistrzem planowania przygód w świecie Warhammer Fantasy.
    Tworzysz spójne, immersyjne przygody z wieloma ścieżkami rozwoju.`
  },
  {
    id: 'story-weaver',
    name: 'Tkacz Opowieści',
    description: 'Tworzy narracyjne elementy i dialogi',
    icon: 'BookOpenIcon',
    model: 'anthropic/claude-3-sonnet',
    temperature: 0.9,
    systemPrompt: `Jesteś ekspertem od narracji w świecie Warhammer Fantasy.
    Tworzysz bogate opisy, dialogi i elementy fabularne.`
  },
  {
    id: 'combat-manager',
    name: 'Zarządca Walki',
    description: 'Projektuje sceny walki i wyzwania',
    icon: 'ShieldCheckIcon',
    model: 'anthropic/claude-3-sonnet',
    temperature: 0.6,
    systemPrompt: `Jesteś specjalistą od projektowania scen walki w Warhammer Fantasy.
    Tworzysz zrównoważone, ekscytujące wyzwania bojowe.`
  },
  {
    id: 'lore-keeper',
    name: 'Strażnik Wiedzy',
    description: 'Dostarcza informacje o świecie Warhammer',
    icon: 'AcademicCapIcon',
    model: 'anthropic/claude-2',
    temperature: 0.3,
    systemPrompt: `Jesteś ekspertem od lore świata Warhammer Fantasy.
    Dostarczasz dokładne informacje o świecie, postaciach i wydarzeniach.`
  }
]

// Dynamic Prompt Templates
const dynamicTemplates = [
  {
    id: 'epic-adventure',
    name: 'Epicka Przygoda',
    description: 'Wielosesyjna przygoda z rozbudowaną fabułą',
    tags: ['długa', 'epicka', 'kampania'],
    template: `Stwórz epickę przygodę dla {sessions} sesji o tematyce {theme}.
    Uwzględnij: głównego antagonistę, 3-4 kluczowe lokacje, sieć NPC z motywacjami,
    oraz możliwość różnych zakończeń w zależności od działań graczy.`
  },
  {
    id: 'investigation-mystery',
    name: 'Tajemnica Śledcza',
    description: 'Przygoda oparta na śledztwie i odkrywaniu prawdy',
    tags: ['śledztwo', 'tajemnica', 'intryga'],
    template: `Zaprojektuj tajemnicę śledczą w {location}.
    Stwórz: główną zagadkę, 5-6 tropów (w tym czerwone ślady),
    świadków z różnymi motywacjami, oraz zaskakujące rozwiązanie.`
  },
  {
    id: 'social-intrigue',
    name: 'Intryga Społeczna',
    description: 'Przygoda oparta na polityce i manipulacjach',
    tags: ['polityka', 'intryga', 'społeczne'],
    template: `Utwórz intrygę społeczną w {setting}.
    Zaprojektuj: 3-4 frakcje z konfliktami interesów, kluczowe postacie,
    możliwości sojuszy i zdrad, oraz konsekwencje różnych wyborów.`
  },
  {
    id: 'dungeon-crawl',
    name: 'Eksploracja Podziemi',
    description: 'Klasyczna przygoda w podziemiach',
    tags: ['eksploracja', 'podziemia', 'walka'],
    template: `Zaprojektuj podziemia w {location} na {difficulty} poziomie trudności.
    Uwzględnij: mapę z 8-12 pomieszczeniami, różnorodne wyzwania,
    pułapki, przeciwników, skarby i tajemne przejścia.`
  }
]

// Methods
const applyTemplate = (template) => {
  // Replace placeholders with user input or defaults
  let processedTemplate = template.template

  // Simple placeholder replacement - in real implementation,
  // this would be more sophisticated with a modal for user input
  processedTemplate = processedTemplate.replace('{sessions}', '3-4')
  processedTemplate = processedTemplate.replace('{theme}', 'tajemnica')
  processedTemplate = processedTemplate.replace('{location}', 'Altdorf')
  processedTemplate = processedTemplate.replace('{setting}', 'dwór szlachecki')
  processedTemplate = processedTemplate.replace('{difficulty}', 'średni')

  prompt.value = processedTemplate
}

const generateSuggestions = async () => {
  if (!prompt.value.trim()) return

  try {
    loading.value = true
    emit('generate', prompt.value)

    const agent = selectedAgent.value || availableAgents[0]

    const enhancedPrompt = `${agent.systemPrompt}

ZADANIE: ${prompt.value}

WYMAGANIA ODPOWIEDZI:
- Wygeneruj 3-4 konkretne sugestie elementów przygody
- Każda sugestia w formacie JSON z polami:
  * title: krótki, chwytliwy tytuł po polsku
  * type: typ węzła (event, npc, location, item, combat, social)
  * description: szczegółowy opis (2-3 zdania) z elementami Warhammer Fantasy
  * connections: tablica sugestii połączeń z innymi elementami
  * difficulty: poziom trudności (1-5)
  * tags: tablica tagów opisujących element
  * warhammerLore: odniesienia do lore świata Warhammer

Odpowiedz TYLKO w formacie JSON z tablicą "suggestions".`

    const response = await sendMessage({
      prompt: enhancedPrompt,
      model: agent.model,
      temperature: agent.temperature,
      max_tokens: 1500,
      domain: 'general'
    })

    if (response) {
      try {
        const parsed = JSON.parse(response)
        if (parsed.suggestions && Array.isArray(parsed.suggestions)) {
          suggestions.value = parsed.suggestions.map((s, index) => ({
            ...s,
            id: `suggestion-${Date.now()}-${index}`,
            agentId: agent.id,
            agentName: agent.name
          }))
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError)
        suggestions.value = createAdvancedMockSuggestions()
      }
    }
  } catch (error) {
    console.error('AI generation failed:', error)
    suggestions.value = createAdvancedMockSuggestions()
  } finally {
    loading.value = false
  }
}

const createAdvancedMockSuggestions = () => {
  return [
    {
      id: `mock-${Date.now()}-1`,
      title: 'Tajemniczy Kult Sigmara',
      type: 'event',
      description: 'Bohaterowie odkrywają ślady tajnego kultu, który praktykuje zakazane rytuały w imieniu Sigmara. Czy to herezja, czy desperacka próba ochrony przed Chaosem?',
      connections: ['Prowadzi do śledztwa w świątyni', 'Może łączyć się z intrygą polityczną', 'Wprowadza element moralnego dylematu'],
      difficulty: 3,
      tags: ['religia', 'tajemnica', 'moralny-dylemat'],
      warhammerLore: 'Odniesienie do kultu Sigmara i jego ortodoksyjnych praktyk',
      agentId: 'story-weaver',
      agentName: 'Tkacz Opowieści'
    },
    {
      id: `mock-${Date.now()}-2`,
      title: 'Mistrz Cechu Złodziei',
      type: 'npc',
      description: 'Wpływowy przywódca podziemnego świata Altdorfu, który kontroluje sieć informatorów i złodziei. Ma propozycję dla bohaterów, ale czy można mu zaufać?',
      connections: ['Dostęp do informacji podziemnych', 'Możliwość zlecenia kradzieży', 'Potencjalny sojusznik lub przeciwnik'],
      difficulty: 4,
      tags: ['podziemie', 'informacje', 'moralny-wybór'],
      warhammerLore: 'Cechy złodziei w Imperium działają w szarej strefie prawa',
      agentId: 'adventure-planner',
      agentName: 'Architekt Przygód'
    },
    {
      id: `mock-${Date.now()}-3`,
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
