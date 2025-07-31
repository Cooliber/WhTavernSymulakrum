<template>
  <div class="p-6 space-y-6 animate-fade-in">
    <!-- Welcome header with Sigmar's blessing -->
    <div class="text-center py-8 relative">
      <!-- Sigmar's Comet background -->
      <div class="absolute top-4 left-1/2 transform -translate-x-1/2">
        <SigmarIcon icon="comet" size="2xl" color="gold" :glowing="true" :animated="true" class="opacity-20" />
      </div>

      <div class="relative z-10">
        <div class="flex items-center justify-center space-x-3 mb-2">
          <SigmarIcon icon="hammer" size="lg" color="gold" :glowing="true" />
          <h1 class="text-4xl font-medieval font-bold text-wfrp-gold">
            {{ t('dashboard.welcome') }}
          </h1>
          <SigmarIcon icon="eagle" size="lg" color="gold" :glowing="true" />
        </div>
        <p class="text-gray-400 text-lg">
          {{ t('dashboard.readyToCraft') }}
        </p>
        <p class="text-wfrp-gold text-sm mt-2 font-medieval">
          "Niech Sigmar błogosławi wasze przygody w Starym Świecie"
        </p>
      </div>
    </div>

    <!-- Quick actions -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <WfrpCard
        v-for="action in quickActions"
        :key="action.title"
        :title="action.title"
        hover
        clickable
        glow-on-hover
        class="cursor-pointer"
        @click="handleQuickAction(action.action)"
      >
        <div class="flex items-center space-x-4">
          <div :class="[
            'w-12 h-12 rounded-lg flex items-center justify-center relative overflow-hidden',
            action.bgColor
          ]">
            <!-- Background Sigmar icon -->
            <SigmarIcon
              icon="comet"
              size="lg"
              color="current"
              class="absolute inset-0 text-white/10"
            />
            <!-- Main action icon -->
            <component :is="action.icon" class="w-6 h-6 text-white relative z-10" />
          </div>
          <div>
            <p class="text-sm text-gray-400">{{ action.description }}</p>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Stats overview -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <WfrpCard title="Campaign Stats" variant="primary">
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <span class="text-gray-400">Active Campaigns</span>
            <span class="text-2xl font-bold text-wfrp-gold">{{ stats.activeCampaigns }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-gray-400">Total NPCs</span>
            <span class="text-2xl font-bold text-wfrp-gold">{{ stats.totalNPCs }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-gray-400">Adventures</span>
            <span class="text-2xl font-bold text-wfrp-gold">{{ stats.totalAdventures }}</span>
          </div>
        </div>
      </WfrpCard>

      <WfrpCard title="Recent Activity" variant="secondary">
        <div class="space-y-3">
          <div
            v-for="activity in recentActivity"
            :key="activity.id"
            class="flex items-center space-x-3 p-2 rounded-lg bg-wfrp-dark bg-opacity-50"
          >
            <component :is="activity.icon" class="w-4 h-4 text-wfrp-gold flex-shrink-0" />
            <div class="flex-1 min-w-0">
              <p class="text-sm text-white truncate">{{ activity.title }}</p>
              <p class="text-xs text-gray-400">{{ formatTime(activity.timestamp) }}</p>
            </div>
          </div>
        </div>
      </WfrpCard>

      <WfrpCard title="AI Usage" variant="default">
        <div class="space-y-4">
          <div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-gray-400">Tokens Used</span>
              <span class="text-wfrp-gold">{{ stats.tokensUsed }}/{{ stats.tokensLimit }}</span>
            </div>
            <div class="w-full bg-wfrp-dark rounded-full h-2">
              <div
                class="bg-gradient-to-r from-wfrp-gold to-wfrp-red h-2 rounded-full transition-all duration-300"
                :style="{ width: `${(stats.tokensUsed / stats.tokensLimit) * 100}%` }"
              ></div>
            </div>
          </div>
          <div class="text-center">
            <WfrpButton
              variant="outline"
              size="sm"
              @click="upgradeSubscription"
            >
              Upgrade Plan
            </WfrpButton>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Sigmar's Wisdom -->
    <div class="mb-8">
      <SigmarQuote />
    </div>

    <!-- Recent campaigns -->
    <WfrpCard title="Ostatnie Kampanie">
      <div v-if="recentCampaigns.length === 0" class="text-center py-8">
        <FolderIcon class="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h3 class="text-lg font-medium text-gray-400 mb-2">No campaigns yet</h3>
        <p class="text-gray-500 mb-4">Create your first campaign to get started</p>
        <WfrpButton
          variant="sigmar"
          @click="createCampaign"
          :sigmar-icon="'eagle'"
          :glow="true"
        >
          <PlusIcon class="w-4 h-4 mr-2" />
          Stwórz Kampanię
        </WfrpButton>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <WfrpCard
          v-for="campaign in recentCampaigns"
          :key="campaign.id"
          :title="campaign.name"
          hover
          clickable
          class="cursor-pointer"
          @click="openCampaign(campaign.id)"
        >
          <p class="text-sm text-gray-400 mb-3">{{ campaign.description }}</p>
          <div class="flex items-center justify-between text-xs text-gray-500">
            <span>{{ campaign.playerCount }} players</span>
            <span>{{ formatDate(campaign.updatedAt) }}</span>
          </div>
        </WfrpCard>
      </div>
    </WfrpCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { formatDistanceToNow, format } from 'date-fns'
import { useI18n } from '@/composables/useI18n'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import SigmarIcon from '@/components/ui/SigmarIcon.vue'
import SigmarQuote from '@/components/ui/SigmarQuote.vue'
import {
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  FolderIcon,
  UserGroupIcon,
  PlusIcon,
  DocumentTextIcon,
  ClockIcon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const { t } = useI18n()

// Mock data - TODO: Replace with real data from stores
const stats = ref({
  activeCampaigns: 3,
  totalNPCs: 24,
  totalAdventures: 8,
  tokensUsed: 3420,
  tokensLimit: 10000,
})

const quickActions = ref([
  {
    title: t('dashboard.generateAdventure'),
    description: t('generator.adventure'),
    icon: SparklesIcon,
    bgColor: 'bg-wfrp-red',
    action: 'generate-adventure',
  },
  {
    title: t('dashboard.createNPC'),
    description: t('generator.npc'),
    icon: UserGroupIcon,
    bgColor: 'bg-wfrp-gold',
    action: 'create-npc',
  },
  {
    title: t('dashboard.startChat'),
    description: t('chat.title'),
    icon: ChatBubbleLeftRightIcon,
    bgColor: 'bg-wfrp-chaos',
    action: 'start-chat',
  },
  {
    title: t('dashboard.newCampaign'),
    description: t('campaigns.newCampaign'),
    icon: FolderIcon,
    bgColor: 'bg-wfrp-empire',
    action: 'new-campaign',
  },
])

const recentActivity = ref([
  {
    id: 1,
    title: 'Generated "The Cursed Inn" adventure',
    icon: DocumentTextIcon,
    timestamp: Date.now() - 1000 * 60 * 30, // 30 minutes ago
  },
  {
    id: 2,
    title: 'Created NPC "Heinrich the Merchant"',
    icon: UserGroupIcon,
    timestamp: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
  },
  {
    id: 3,
    title: 'Started chat with "Captain Richter"',
    icon: ChatBubbleLeftRightIcon,
    timestamp: Date.now() - 1000 * 60 * 60 * 4, // 4 hours ago
  },
])

const recentCampaigns = ref([
  {
    id: '1',
    name: 'The Enemy Within',
    description: 'Classic WFRP campaign following the corruption in the Empire',
    playerCount: 4,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
  },
  {
    id: '2',
    name: 'Paths of the Damned',
    description: 'Adventures in the war-torn provinces',
    playerCount: 5,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24 * 3, // 3 days ago
  },
])

// Methods
const handleQuickAction = (action: string) => {
  switch (action) {
    case 'generate-adventure':
      router.push('/generator?type=adventure')
      break
    case 'create-npc':
      router.push('/generator?type=npc')
      break
    case 'start-chat':
      router.push('/chat')
      break
    case 'new-campaign':
      router.push('/campaigns?action=new')
      break
  }
}

const createCampaign = () => {
  router.push('/campaigns?action=new')
}

const openCampaign = (campaignId: string) => {
  router.push(`/campaigns/${campaignId}`)
}

const upgradeSubscription = () => {
  router.push('/profile?tab=subscription')
}

const formatTime = (timestamp: number) => {
  return formatDistanceToNow(timestamp, { addSuffix: true })
}

const formatDate = (timestamp: number) => {
  return format(timestamp, 'MMM d, yyyy')
}

// Load data on mount
onMounted(() => {
  // TODO: Load real data from stores
  console.log('Dashboard mounted - loading data...')
})
</script>

<style scoped>
/* Custom animations */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}

/* Gradient progress bar animation */
.bg-gradient-to-r {
  background-size: 200% 200%;
  animation: gradientShift 3s ease infinite;
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}
</style>
