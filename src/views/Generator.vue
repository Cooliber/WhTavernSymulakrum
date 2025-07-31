<template>
  <div class="p-6 max-w-7xl mx-auto space-y-6">
    <!-- Header -->
    <div class="text-center">
      <h1 class="text-3xl font-medieval font-bold text-wfrp-gold mb-2">
        {{ t('generator.title') }}
      </h1>
      <p class="text-gray-400">
        {{ t('generator.subtitle') }}
      </p>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Generation Form -->
      <div class="lg:col-span-2">
        <WfrpCard :title="t('generator.generatedContent')" padding="lg">
          <form @submit.prevent="handleGenerate" class="space-y-6">
            <!-- Content Type Selection -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-3">
                {{ t('generator.contentType') }}
              </label>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button
                  v-for="type in contentTypes"
                  :key="type.id"
                  type="button"
                  :class="[
                    'p-3 rounded-lg border-2 transition-all duration-200 text-center',
                    selectedType === type.id
                      ? 'border-wfrp-gold bg-wfrp-gold bg-opacity-10 text-wfrp-gold'
                      : 'border-wfrp-gray-light hover:border-wfrp-gold hover:bg-wfrp-gold hover:bg-opacity-5'
                  ]"
                  @click="selectedType = type.id"
                >
                  <component :is="type.icon" class="w-6 h-6 mx-auto mb-2" />
                  <div class="text-sm font-medium">{{ type.name }}</div>
                </button>
              </div>
            </div>

            <!-- Campaign Selection -->
            <div>
              <label for="campaign" class="block text-sm font-medium text-gray-300 mb-2">
                {{ t('generator.campaign') }}
              </label>
              <select
                id="campaign"
                v-model="selectedCampaign"
                class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                required
              >
                <option value="">Select a campaign</option>
                <option
                  v-for="campaign in campaigns"
                  :key="campaign.id"
                  :value="campaign.id"
                >
                  {{ campaign.name }}
                </option>
              </select>
            </div>

            <!-- Main Prompt -->
            <div>
              <label for="prompt" class="block text-sm font-medium text-gray-300 mb-2">
                Describe what you want to generate
              </label>
              <textarea
                id="prompt"
                v-model="prompt"
                rows="4"
                class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent resize-none"
                :placeholder="getPromptPlaceholder()"
                required
              ></textarea>
            </div>

            <!-- Parameters -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-if="showRaceParameter">
                <label class="block text-sm font-medium text-gray-300 mb-2">
                  Race
                </label>
                <select
                  v-model="parameters.race"
                  class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                >
                  <option value="">Any Race</option>
                  <option v-for="race in wfrpRaces" :key="race.id" :value="race.name">
                    {{ race.name }}
                  </option>
                </select>
              </div>

              <div v-if="showFactionParameter">
                <label class="block text-sm font-medium text-gray-300 mb-2">
                  Faction
                </label>
                <select
                  v-model="parameters.faction"
                  class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                >
                  <option value="">Any Faction</option>
                  <option v-for="faction in wfrpFactions" :key="faction" :value="faction">
                    {{ faction }}
                  </option>
                </select>
              </div>

              <div v-if="showLocationParameter">
                <label class="block text-sm font-medium text-gray-300 mb-2">
                  Location
                </label>
                <select
                  v-model="parameters.location"
                  class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                >
                  <option value="">Any Location</option>
                  <option v-for="location in wfrpLocations" :key="location" :value="location">
                    {{ location }}
                  </option>
                </select>
              </div>

              <div v-if="showDifficultyParameter">
                <label class="block text-sm font-medium text-gray-300 mb-2">
                  Difficulty
                </label>
                <select
                  v-model="parameters.difficulty"
                  class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                >
                  <option value="">Any Difficulty</option>
                  <option value="Easy">Easy</option>
                  <option value="Average">Average</option>
                  <option value="Hard">Hard</option>
                  <option value="Very Hard">Very Hard</option>
                </select>
              </div>
            </div>

            <!-- Advanced Options -->
            <details class="group">
              <summary class="cursor-pointer text-sm font-medium text-wfrp-gold hover:text-wfrp-gold-dark transition-colors">
                Advanced Options
              </summary>
              <div class="mt-4 space-y-4 pl-4 border-l-2 border-wfrp-gold border-opacity-30">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-2">
                      Tone
                    </label>
                    <select
                      v-model="parameters.tone"
                      class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                    >
                      <option value="">Default</option>
                      <option value="Dark and Gritty">Dark and Gritty</option>
                      <option value="Heroic">Heroic</option>
                      <option value="Comedic">Comedic</option>
                      <option value="Horror">Horror</option>
                      <option value="Political Intrigue">Political Intrigue</option>
                    </select>
                  </div>

                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-2">
                      Theme
                    </label>
                    <input
                      v-model="parameters.theme"
                      type="text"
                      class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                      placeholder="e.g., Corruption, Redemption, Mystery"
                    />
                  </div>
                </div>
              </div>
            </details>

            <!-- Generate Button -->
            <div class="flex justify-end">
              <WfrpButton
                type="submit"
                variant="sigmar"
                size="lg"
                :loading="isGenerating"
                :disabled="!canGenerate"
                :glow="true"
                :sigmar-icon="'comet'"
              >
                <SparklesIcon class="w-5 h-5 mr-2" />
                {{ t('generator.generate') }} {{ selectedType ? contentTypes.value.find(t => t.id === selectedType)?.name : t('generator.generatedContent') }}
              </WfrpButton>
            </div>
          </form>
        </WfrpCard>
      </div>

      <!-- Sidebar -->
      <div class="space-y-6">
        <!-- Quick Actions -->
        <WfrpCard title="Quick Generate" padding="md">
          <div class="space-y-3">
            <WfrpButton
              v-for="quick in quickActions"
              :key="quick.type"
              variant="outline"
              size="sm"
              full-width
              @click="quickGenerate(quick.type, quick.prompt)"
              :disabled="!selectedCampaign"
            >
              <component :is="quick.icon" class="w-4 h-4 mr-2" />
              {{ quick.name }}
            </WfrpButton>
          </div>
        </WfrpCard>

        <!-- Recent Generations -->
        <WfrpCard title="Recent Generations" padding="md">
          <div v-if="recentGenerations.length === 0" class="text-center py-4">
            <p class="text-gray-400 text-sm">No generations yet</p>
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="generation in recentGenerations"
              :key="generation.id"
              class="p-2 rounded-lg bg-wfrp-dark bg-opacity-50 hover:bg-opacity-70 transition-colors cursor-pointer"
              @click="viewGeneration(generation.id)"
            >
              <div class="flex items-center space-x-2">
                <component
                  :is="getTypeIcon(generation.type)"
                  class="w-4 h-4 text-wfrp-gold flex-shrink-0"
                />
                <div class="flex-1 min-w-0">
                  <p class="text-sm text-white truncate">{{ generation.title }}</p>
                  <p class="text-xs text-gray-400">{{ formatTime(generation.createdAt) }}</p>
                </div>
              </div>
            </div>
          </div>
        </WfrpCard>

        <!-- Tips -->
        <WfrpCard title="Tips" padding="md">
          <div class="space-y-2 text-sm text-gray-400">
            <p>• Be specific in your descriptions for better results</p>
            <p>• Use WFRP terminology and lore references</p>
            <p>• Try different tones and themes for variety</p>
            <p>• Save favorites for easy access later</p>
          </div>
        </WfrpCard>
      </div>
    </div>

    <!-- Generation Result Modal -->
    <WfrpModal
      v-model="showResultModal"
      title="Generated Content"
      size="xl"
    >
      <div v-if="generationResult" class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-medieval font-semibold text-wfrp-gold">
            {{ generationResult.title }}
          </h3>
          <div class="flex items-center space-x-2">
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="copyToClipboard"
              title="Copy to clipboard"
            >
              <DocumentDuplicateIcon class="w-4 h-4" />
            </WfrpButton>
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="toggleFavoriteGeneration"
              :title="generationResult.isFavorite ? 'Remove from favorites' : 'Add to favorites'"
            >
              <HeartIcon
                :class="[
                  'w-4 h-4',
                  generationResult.isFavorite ? 'text-red-500 fill-current' : ''
                ]"
              />
            </WfrpButton>
          </div>
        </div>
        
        <div class="prose prose-invert max-w-none">
          <div v-html="formatGeneratedContent(generationResult.content)"></div>
        </div>

        <div class="flex items-center justify-between text-xs text-gray-400 pt-4 border-t border-wfrp-gray-light">
          <span>Model: {{ generationResult.metadata.aiModel }}</span>
          <span>Tokens: {{ generationResult.metadata.tokens }}</span>
          <span>Cost: ${{ generationResult.metadata.cost.toFixed(4) }}</span>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end space-x-3">
          <WfrpButton variant="ghost" @click="showResultModal = false">
            Close
          </WfrpButton>
          <WfrpButton variant="primary" @click="saveGeneration">
            Save to Campaign
          </WfrpButton>
        </div>
      </template>
    </WfrpModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { formatDistanceToNow } from 'date-fns'
import { useAuth, useCampaigns } from '@/composables/useSupabase'
import { useAI, useGenerations } from '@/composables/useAI'
import { useUIStore } from '@/stores/ui'
import { useI18n } from '@/composables/useI18n'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import SigmarLoader from '@/components/ui/SigmarLoader.vue'
import WfrpProgressBar from '@/components/ui/WfrpProgressBar.vue'
import WfrpTooltip from '@/components/ui/WfrpTooltip.vue'
import { WFRP_RACES, WFRP_FACTIONS, WFRP_LOCATIONS } from '@/types/wfrp'
import {
  SparklesIcon,
  DocumentTextIcon,
  UserGroupIcon,
  CubeIcon,
  MapIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  DocumentDuplicateIcon,
  HeartIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const { user } = useAuth()
const { getCampaigns } = useCampaigns()
const { generateContent, isGenerating } = useAI()
const { getGenerations, toggleFavorite } = useGenerations()
const uiStore = useUIStore()
const { t } = useI18n()

// State
const selectedType = ref('adventure')
const selectedCampaign = ref('')
const prompt = ref('')
const parameters = ref({
  race: '',
  faction: '',
  location: '',
  difficulty: '',
  tone: '',
  theme: '',
})
const showResultModal = ref(false)
const generationResult = ref<any>(null)

// Data
const campaigns = ref<any[]>([])
const recentGenerations = ref<any[]>([])

// Content types
const contentTypes = computed(() => [
  { id: 'adventure', name: t('generator.adventure'), icon: DocumentTextIcon },
  { id: 'npc', name: t('generator.npc'), icon: UserGroupIcon },
  { id: 'item', name: t('generator.item'), icon: CubeIcon },
  { id: 'location', name: t('generator.locationContent'), icon: MapIcon },
  { id: 'organization', name: t('generator.organization'), icon: BuildingOfficeIcon },
  { id: 'event', name: t('generator.event'), icon: CalendarDaysIcon },
])

// Quick actions
const quickActions = [
  { type: 'npc', name: 'Random NPC', prompt: 'A random NPC for my campaign', icon: UserGroupIcon },
  { type: 'item', name: 'Magic Item', prompt: 'A magical item with interesting properties', icon: CubeIcon },
  { type: 'event', name: 'Random Event', prompt: 'A random event or encounter', icon: CalendarDaysIcon },
]

// WFRP data
const wfrpRaces = WFRP_RACES
const wfrpFactions = WFRP_FACTIONS
const wfrpLocations = WFRP_LOCATIONS

// Computed
const canGenerate = computed(() => {
  return selectedType.value && selectedCampaign.value && prompt.value.trim()
})

const showRaceParameter = computed(() => {
  return ['npc', 'adventure'].includes(selectedType.value)
})

const showFactionParameter = computed(() => {
  return ['npc', 'adventure', 'organization'].includes(selectedType.value)
})

const showLocationParameter = computed(() => {
  return ['adventure', 'npc', 'location', 'event'].includes(selectedType.value)
})

const showDifficultyParameter = computed(() => {
  return selectedType.value === 'adventure'
})

// Methods
const getPromptPlaceholder = () => {
  const placeholders = {
    adventure: 'Describe the adventure you want to create (e.g., "A mystery in Altdorf involving missing merchants")',
    npc: 'Describe the NPC you want to create (e.g., "A corrupt noble with ties to Chaos")',
    item: 'Describe the item you want to create (e.g., "A cursed sword from the Border Princes")',
    location: 'Describe the location you want to create (e.g., "A haunted tavern on the road to Nuln")',
    organization: 'Describe the organization you want to create (e.g., "A secret cult of Tzeentch")',
    event: 'Describe the event you want to create (e.g., "A festival that goes horribly wrong")',
  }
  return placeholders[selectedType.value as keyof typeof placeholders] || 'Describe what you want to generate...'
}

const handleGenerate = async () => {
  if (!canGenerate.value) return

  try {
    const result = await generateContent({
      campaignId: selectedCampaign.value,
      type: selectedType.value as any,
      prompt: prompt.value,
      title: `${t('generator.generate')} ${contentTypes.value.find(t => t.id === selectedType.value)?.name}`,
      parameters: parameters.value,
    })

    generationResult.value = {
      id: result.generationId,
      title: `${t('generator.generate')} ${contentTypes.value.find(t => t.id === selectedType.value)?.name}`,
      content: result.content,
      metadata: result.metadata,
      isFavorite: false,
    }

    showResultModal.value = true

    // Refresh recent generations
    await loadRecentGenerations()

    uiStore.showSuccess('Content Generated!', 'Your WFRP content has been generated successfully.')
  } catch (error) {
    console.error('Generation failed:', error)
    uiStore.showError('Generation Failed', error instanceof Error ? error.message : 'An unexpected error occurred')
  }
}

const quickGenerate = (type: string, quickPrompt: string) => {
  selectedType.value = type
  prompt.value = quickPrompt
  handleGenerate()
}

const getTypeIcon = (type: string) => {
  return contentTypes.value.find(t => t.id === type)?.icon || DocumentTextIcon
}

const formatTime = (timestamp: number) => {
  return formatDistanceToNow(timestamp, { addSuffix: true })
}

const viewGeneration = (id: string) => {
  // TODO: Load and display generation
  console.log('View generation:', id)
}

const formatGeneratedContent = (content: any) => {
  // TODO: Format content based on type
  return typeof content === 'string' ? content.replace(/\n/g, '<br>') : JSON.stringify(content, null, 2)
}

const copyToClipboard = async () => {
  if (generationResult.value) {
    await navigator.clipboard.writeText(generationResult.value.content)
    // TODO: Show success notification
  }
}

const toggleFavoriteGeneration = async () => {
  if (generationResult.value) {
    try {
      const newFavoriteState = !generationResult.value.isFavorite
      await toggleFavorite(generationResult.value.id, newFavoriteState)
      generationResult.value.isFavorite = newFavoriteState

      uiStore.showSuccess(
        newFavoriteState ? 'Added to Favorites' : 'Removed from Favorites',
        'Generation updated successfully.'
      )
    } catch (error) {
      uiStore.showError('Update Failed', 'Failed to update favorite status.')
    }
  }
}

const saveGeneration = () => {
  // Generation is already saved automatically
  showResultModal.value = false
  uiStore.showSuccess('Saved!', 'Generation has been saved to your campaign.')
}

// Load data functions
const loadCampaigns = async () => {
  try {
    campaigns.value = await getCampaigns({ activeOnly: true })

    // Auto-select first campaign if available
    if (campaigns.value.length > 0 && !selectedCampaign.value) {
      selectedCampaign.value = campaigns.value[0].id
    }
  } catch (error) {
    console.error('Failed to load campaigns:', error)
  }
}

const loadRecentGenerations = async () => {
  if (!selectedCampaign.value) return

  try {
    const generations = await getGenerations(selectedCampaign.value, { limit: 5 })
    recentGenerations.value = generations.map(gen => ({
      id: gen.id,
      title: gen.title,
      type: gen.type,
      createdAt: new Date(gen.created).getTime(),
    }))
  } catch (error) {
    console.error('Failed to load recent generations:', error)
  }
}

// Initialize from route params
onMounted(async () => {
  if (route.query.type) {
    selectedType.value = route.query.type as string
  }

  await loadCampaigns()

  if (selectedCampaign.value) {
    await loadRecentGenerations()
  }

  if (route.query.quick) {
    // Handle quick generation if needed
  }
})
</script>
