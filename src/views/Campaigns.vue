<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-medieval font-bold text-wfrp-gold mb-2">
          {{ t('campaigns.title') }}
        </h1>
        <p class="text-gray-400">
          {{ t('campaigns.subtitle') }}
        </p>
      </div>
      
      <WfrpButton
        variant="primary"
        @click="showCreateModal = true"
        glow
      >
        <PlusIcon class="w-4 h-4 mr-2" />
        {{ t('campaigns.newCampaign') }}
      </WfrpButton>
    </div>

    <!-- Campaigns Grid -->
    <div v-if="campaigns.length === 0" class="text-center py-12">
      <FolderIcon class="w-16 h-16 text-gray-600 mx-auto mb-4" />
      <h3 class="text-lg font-medium text-gray-400 mb-2">No campaigns yet</h3>
      <p class="text-gray-500 mb-6">Create your first campaign to start generating content</p>
      <WfrpButton variant="primary" @click="showCreateModal = true">
        <PlusIcon class="w-4 h-4 mr-2" />
        Create Your First Campaign
      </WfrpButton>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <WfrpCard
        v-for="campaign in campaigns"
        :key="campaign.id"
        hover
        clickable
        class="cursor-pointer"
        @click="openCampaign(campaign.id)"
      >
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-medieval font-semibold text-wfrp-gold truncate">
              {{ campaign.name }}
            </h3>
            <div class="flex items-center space-x-1">
              <button
                @click.stop="toggleFavorite(campaign.id)"
                class="p-1 hover:bg-wfrp-gray-light rounded transition-colors"
              >
                <HeartIcon
                  :class="[
                    'w-4 h-4',
                    campaign.isFavorite ? 'text-red-500 fill-current' : 'text-gray-400'
                  ]"
                />
              </button>
              <button
                @click.stop="showCampaignMenu(campaign.id)"
                class="p-1 hover:bg-wfrp-gray-light rounded transition-colors"
              >
                <EllipsisVerticalIcon class="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </template>

        <div class="space-y-4">
          <p class="text-gray-300 text-sm line-clamp-2">
            {{ campaign.description }}
          </p>

          <!-- Campaign Stats -->
          <div class="grid grid-cols-3 gap-4 text-center">
            <div>
              <div class="text-lg font-bold text-wfrp-gold">{{ campaign.stats.adventures }}</div>
              <div class="text-xs text-gray-400">Adventures</div>
            </div>
            <div>
              <div class="text-lg font-bold text-wfrp-gold">{{ campaign.stats.npcs }}</div>
              <div class="text-xs text-gray-400">NPCs</div>
            </div>
            <div>
              <div class="text-lg font-bold text-wfrp-gold">{{ campaign.stats.sessions }}</div>
              <div class="text-xs text-gray-400">Sessions</div>
            </div>
          </div>

          <!-- Tags -->
          <div v-if="campaign.tags.length > 0" class="flex flex-wrap gap-1">
            <span
              v-for="tag in campaign.tags.slice(0, 3)"
              :key="tag"
              class="px-2 py-1 bg-wfrp-red bg-opacity-20 text-wfrp-gold text-xs rounded-full"
            >
              {{ tag }}
            </span>
            <span
              v-if="campaign.tags.length > 3"
              class="px-2 py-1 bg-wfrp-gray-light text-gray-400 text-xs rounded-full"
            >
              +{{ campaign.tags.length - 3 }}
            </span>
          </div>

          <!-- Status and Last Updated -->
          <div class="flex items-center justify-between text-xs text-gray-400">
            <div class="flex items-center space-x-1">
              <div
                :class="[
                  'w-2 h-2 rounded-full',
                  campaign.isActive ? 'bg-green-500' : 'bg-gray-500'
                ]"
              ></div>
              <span>{{ campaign.isActive ? 'Active' : 'Inactive' }}</span>
            </div>
            <span>{{ formatDate(campaign.updatedAt) }}</span>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Create Campaign Modal -->
    <WfrpModal
      v-model="showCreateModal"
      title="Create New Campaign"
      size="lg"
    >
      <form @submit.prevent="createCampaign" class="space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-300 mb-2">
            Campaign Name
          </label>
          <input
            id="name"
            v-model="newCampaign.name"
            type="text"
            class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            placeholder="e.g., The Enemy Within"
            required
          />
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-gray-300 mb-2">
            Description
          </label>
          <textarea
            id="description"
            v-model="newCampaign.description"
            rows="3"
            class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent resize-none"
            placeholder="Describe your campaign..."
            required
          ></textarea>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Player Count
            </label>
            <select
              v-model="newCampaign.playerCount"
              class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="2">2 Players</option>
              <option value="3">3 Players</option>
              <option value="4">4 Players</option>
              <option value="5">5 Players</option>
              <option value="6">6+ Players</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Experience Level
            </label>
            <select
              v-model="newCampaign.experienceLevel"
              class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            Campaign Tone
          </label>
          <select
            v-model="newCampaign.tone"
            class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
          >
            <option value="dark">Dark and Gritty</option>
            <option value="heroic">Heroic</option>
            <option value="balanced">Balanced</option>
            <option value="comedic">Comedic</option>
            <option value="horror">Horror</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">
            Tags (optional)
          </label>
          <input
            v-model="newCampaign.tagsInput"
            type="text"
            class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            placeholder="e.g., Empire, Chaos, Investigation (comma-separated)"
          />
        </div>
      </form>

      <template #footer>
        <div class="flex justify-end space-x-3">
          <WfrpButton variant="ghost" @click="showCreateModal = false">
            Cancel
          </WfrpButton>
          <WfrpButton
            variant="primary"
            @click="createCampaignHandler"
            :loading="isLoading"
            :disabled="!canCreate"
          >
            Create Campaign
          </WfrpButton>
        </div>
      </template>
    </WfrpModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { format } from 'date-fns'
import { useCampaigns } from '@/composables/useSupabase'
import { useUIStore } from '@/stores/ui'
import { useI18n } from '@/composables/useI18n'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import {
  PlusIcon,
  FolderIcon,
  HeartIcon,
  EllipsisVerticalIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const { createCampaign, getCampaigns, updateCampaign, isLoading } = useCampaigns()
const uiStore = useUIStore()
const { t } = useI18n()

// State
const showCreateModal = ref(false)
const newCampaign = ref({
  name: '',
  description: '',
  playerCount: 4,
  experienceLevel: 'intermediate',
  tone: 'dark',
  tagsInput: '',
})

// Data
const campaigns = ref<any[]>([])

// Computed
const canCreate = computed(() => {
  return newCampaign.value.name.trim() && newCampaign.value.description.trim()
})

// Methods
const openCampaign = (campaignId: string) => {
  router.push(`/campaigns/${campaignId}`)
}

const createCampaignHandler = async () => {
  if (!canCreate.value) return

  try {
    // Parse tags
    const tags = newCampaign.value.tagsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0)

    const campaign = await createCampaign({
      name: newCampaign.value.name,
      description: newCampaign.value.description,
      settings: {
        campaignTone: newCampaign.value.tone,
        playerCount: newCampaign.value.playerCount,
        experienceLevel: newCampaign.value.experienceLevel,
      },
      tags,
    })

    // Reset form
    newCampaign.value = {
      name: '',
      description: '',
      playerCount: 4,
      experienceLevel: 'intermediate',
      tone: 'dark',
      tagsInput: '',
    }

    showCreateModal.value = false

    // Refresh campaigns list
    await loadCampaigns()

    uiStore.showSuccess('Campaign Created!', 'Your new campaign has been created successfully.')

    // Navigate to new campaign
    router.push(`/campaigns/${campaign.id}`)
  } catch (error) {
    console.error('Failed to create campaign:', error)
    uiStore.showError('Creation Failed', error instanceof Error ? error.message : 'Failed to create campaign')
  }
}

const toggleFavorite = async (campaignId: string) => {
  const campaign = campaigns.value.find(c => c.id === campaignId)
  if (campaign) {
    try {
      const newFavoriteState = !campaign.isFavorite
      await updateCampaign(campaignId, { isFavorite: newFavoriteState })
      campaign.isFavorite = newFavoriteState

      uiStore.showSuccess(
        newFavoriteState ? 'Added to Favorites' : 'Removed from Favorites',
        'Campaign updated successfully.'
      )
    } catch (error) {
      uiStore.showError('Update Failed', 'Failed to update favorite status.')
    }
  }
}

const showCampaignMenu = (campaignId: string) => {
  // TODO: Show context menu with edit/delete options
  console.log('Show menu for campaign:', campaignId)
}

const formatDate = (timestamp: string | number) => {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp)
  return format(date, 'MMM d, yyyy')
}

// Load campaigns
const loadCampaigns = async () => {
  try {
    const campaignList = await getCampaigns()
    campaigns.value = campaignList.map(campaign => ({
      ...campaign,
      // Add mock stats for now - TODO: Get real stats
      stats: {
        adventures: 0,
        npcs: 0,
        sessions: 0,
      },
      updatedAt: campaign.updated,
      isFavorite: false, // TODO: Add favorite field to schema
    }))
  } catch (error) {
    console.error('Failed to load campaigns:', error)
    uiStore.showError('Load Failed', 'Failed to load campaigns.')
  }
}

// Initialize
onMounted(async () => {
  await loadCampaigns()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
