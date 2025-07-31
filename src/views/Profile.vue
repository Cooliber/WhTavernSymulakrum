<template>
  <div class="p-6 max-w-4xl mx-auto space-y-6">
    <!-- Header -->
    <div class="text-center">
      <h1 class="text-3xl font-medieval font-bold text-wfrp-gold mb-2">
        Profile & Settings
      </h1>
      <p class="text-gray-400">
        Manage your account and preferences
      </p>
    </div>

    <!-- Tabs -->
    <div class="border-b border-wfrp-gray-light">
      <nav class="flex space-x-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="[
            'py-2 px-1 border-b-2 font-medium text-sm transition-colors',
            activeTab === tab.id
              ? 'border-wfrp-gold text-wfrp-gold'
              : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
          ]"
          @click="activeTab = tab.id"
        >
          {{ tab.name }}
        </button>
      </nav>
    </div>

    <!-- Profile Tab -->
    <div v-if="activeTab === 'profile'" class="space-y-6">
      <WfrpCard title="Profile Information" padding="lg">
        <form @submit.prevent="updateUserProfile" class="space-y-6">
          <div class="flex items-center space-x-6">
            <div class="w-20 h-20 bg-wfrp-gold rounded-full flex items-center justify-center">
              <span class="text-wfrp-dark text-2xl font-bold">
                {{ userInitials }}
              </span>
            </div>
            <div>
              <WfrpButton variant="outline" size="sm">
                Change Avatar
              </WfrpButton>
              <p class="text-xs text-gray-400 mt-1">
                JPG, PNG up to 2MB
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                Full Name
              </label>
              <input
                v-model="profile.name"
                type="text"
                class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <input
                v-model="profile.email"
                type="email"
                class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
                required
              />
            </div>
          </div>

          <div class="flex justify-end">
            <WfrpButton
              type="submit"
              variant="primary"
              :loading="isSaving"
            >
              Save Changes
            </WfrpButton>
          </div>
        </form>
      </WfrpCard>
    </div>

    <!-- Preferences Tab -->
    <div v-if="activeTab === 'preferences'" class="space-y-6">
      <WfrpCard title="AI Preferences" padding="lg">
        <div class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Default AI Model
            </label>
            <select
              v-model="preferences.defaultAIModel"
              class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="openai/gpt-3.5-turbo">GPT-3.5 Turbo (Fast & Affordable)</option>
              <option value="openai/gpt-4">GPT-4 (Best Quality)</option>
              <option value="anthropic/claude-3-haiku">Claude 3 Haiku (Fast)</option>
              <option value="anthropic/claude-3-sonnet">Claude 3 Sonnet (Balanced)</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Language
            </label>
            <select
              v-model="preferences.language"
              class="w-full px-3 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="en">English</option>
              <option value="pl">Polski</option>
            </select>
          </div>

          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h4 class="text-sm font-medium text-white">Auto-save generations</h4>
                <p class="text-xs text-gray-400">Automatically save generated content to campaigns</p>
              </div>
              <button
                @click="preferences.autoSave = !preferences.autoSave"
                :class="[
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  preferences.autoSave ? 'bg-wfrp-gold' : 'bg-gray-600'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    preferences.autoSave ? 'translate-x-6' : 'translate-x-1'
                  ]"
                />
              </button>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <h4 class="text-sm font-medium text-white">Notifications</h4>
                <p class="text-xs text-gray-400">Receive notifications about generation completion</p>
              </div>
              <button
                @click="preferences.notifications = !preferences.notifications"
                :class="[
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  preferences.notifications ? 'bg-wfrp-gold' : 'bg-gray-600'
                ]"
              >
                <span
                  :class="[
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    preferences.notifications ? 'translate-x-6' : 'translate-x-1'
                  ]"
                />
              </button>
            </div>
          </div>

          <div class="flex justify-end">
            <WfrpButton
              variant="primary"
              @click="savePreferences"
              :loading="isSaving"
            >
              Save Preferences
            </WfrpButton>
          </div>
        </div>
      </WfrpCard>

      <WfrpCard title="Theme" padding="lg">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <button
              @click="setTheme('dark')"
              :class="[
                'p-4 rounded-lg border-2 transition-all',
                preferences.theme === 'dark'
                  ? 'border-wfrp-gold bg-wfrp-gold bg-opacity-10'
                  : 'border-wfrp-gray-light hover:border-wfrp-gold'
              ]"
            >
              <div class="w-full h-16 bg-wfrp-dark rounded mb-2"></div>
              <p class="text-sm font-medium">Dark Theme</p>
            </button>

            <button
              @click="setTheme('light')"
              :class="[
                'p-4 rounded-lg border-2 transition-all',
                preferences.theme === 'light'
                  ? 'border-wfrp-gold bg-wfrp-gold bg-opacity-10'
                  : 'border-wfrp-gray-light hover:border-wfrp-gold'
              ]"
            >
              <div class="w-full h-16 bg-gray-100 rounded mb-2"></div>
              <p class="text-sm font-medium">Light Theme</p>
            </button>
          </div>
        </div>
      </WfrpCard>
    </div>

    <!-- Subscription Tab -->
    <div v-if="activeTab === 'subscription'" class="space-y-6">
      <WfrpCard title="Current Plan" padding="lg">
        <div class="space-y-6">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-lg font-semibold text-wfrp-gold">
                {{ subscription.tier === 'free' ? 'Free Plan' : subscription.tier === 'premium' ? 'Premium Plan' : 'Pro Plan' }}
              </h3>
              <p class="text-gray-400">
                {{ subscription.tier === 'free' ? 'Basic features with limited usage' : 
                   subscription.tier === 'premium' ? 'Enhanced features and higher limits' : 
                   'Full access to all features' }}
              </p>
            </div>
            <div v-if="subscription.tier !== 'free'" class="text-right">
              <p class="text-2xl font-bold text-wfrp-gold">
                ${{ subscription.tier === 'premium' ? '9.99' : '19.99' }}
              </p>
              <p class="text-sm text-gray-400">per month</p>
            </div>
          </div>

          <!-- Usage Stats -->
          <div class="space-y-4">
            <div>
              <div class="flex justify-between text-sm mb-2">
                <span class="text-gray-400">Tokens Used</span>
                <span class="text-wfrp-gold">
                  {{ subscription.tokensUsed.toLocaleString() }} / {{ subscription.tokensLimit.toLocaleString() }}
                </span>
              </div>
              <div class="w-full bg-wfrp-dark rounded-full h-2">
                <div
                  class="bg-gradient-to-r from-wfrp-gold to-wfrp-red h-2 rounded-full transition-all duration-300"
                  :style="{ width: `${Math.min((subscription.tokensUsed / subscription.tokensLimit) * 100, 100)}%` }"
                ></div>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-4 text-center">
              <div>
                <div class="text-lg font-bold text-wfrp-gold">{{ stats.totalGenerations }}</div>
                <div class="text-xs text-gray-400">Total Generations</div>
              </div>
              <div>
                <div class="text-lg font-bold text-wfrp-gold">{{ stats.totalCampaigns }}</div>
                <div class="text-xs text-gray-400">Campaigns</div>
              </div>
              <div>
                <div class="text-lg font-bold text-wfrp-gold">${{ stats.totalSpent.toFixed(2) }}</div>
                <div class="text-xs text-gray-400">Total Spent</div>
              </div>
            </div>
          </div>

          <div v-if="subscription.tier === 'free'" class="text-center">
            <WfrpButton variant="primary" size="lg" glow>
              Upgrade to Premium
            </WfrpButton>
          </div>
        </div>
      </WfrpCard>

      <!-- Plan Comparison -->
      <WfrpCard title="Available Plans" padding="lg">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="plan in plans"
            :key="plan.id"
            :class="[
              'p-6 rounded-lg border-2 transition-all',
              plan.id === subscription.tier
                ? 'border-wfrp-gold bg-wfrp-gold bg-opacity-10'
                : 'border-wfrp-gray-light hover:border-wfrp-gold'
            ]"
          >
            <div class="text-center">
              <h3 class="text-lg font-semibold text-white mb-2">{{ plan.name }}</h3>
              <div class="text-3xl font-bold text-wfrp-gold mb-4">
                {{ plan.price === 0 ? 'Free' : `$${plan.price}` }}
                <span v-if="plan.price > 0" class="text-sm text-gray-400">/month</span>
              </div>
              <ul class="space-y-2 text-sm text-gray-300 mb-6">
                <li v-for="feature in plan.features" :key="feature">
                  {{ feature }}
                </li>
              </ul>
              <WfrpButton
                v-if="plan.id !== subscription.tier"
                variant="outline"
                size="sm"
                full-width
                @click="changePlan(plan.id)"
              >
                {{ plan.price === 0 ? 'Downgrade' : 'Upgrade' }}
              </WfrpButton>
              <div v-else class="text-wfrp-gold text-sm font-medium">
                Current Plan
              </div>
            </div>
          </div>
        </div>
      </WfrpCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuth } from '@/composables/useSupabase'
import { useUIStore } from '@/stores/ui'
import WfrpCard from '@/components/ui/WfrpCard.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'

const { user, updateProfile } = useAuth()
const uiStore = useUIStore()

// State
const activeTab = ref('profile')
const isSaving = ref(false)

const tabs = [
  { id: 'profile', name: 'Profile' },
  { id: 'preferences', name: 'Preferences' },
  { id: 'subscription', name: 'Subscription' },
]

// Reactive data from user
const profile = computed(() => ({
  name: user.value?.name || '',
  email: user.value?.email || '',
}))

const preferences = computed(() => user.value?.preferences || {
  defaultAIModel: 'openai/gpt-3.5-turbo',
  theme: 'dark',
  language: 'en',
  autoSave: true,
  notifications: true,
})

const subscription = computed(() => user.value?.subscription || {
  tier: 'free',
  tokensUsed: 0,
  tokensLimit: 10000,
  expiresAt: null,
})

const stats = ref({
  totalGenerations: 47,
  totalCampaigns: 3,
  totalSpent: 12.45,
})

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    features: [
      '10,000 tokens/month',
      'Basic AI models',
      '3 campaigns',
      'Community support',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 9.99,
    features: [
      '100,000 tokens/month',
      'Advanced AI models',
      'Unlimited campaigns',
      'Priority support',
      'Export features',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19.99,
    features: [
      '500,000 tokens/month',
      'All AI models',
      'Unlimited everything',
      'Priority support',
      'API access',
      'Custom integrations',
    ],
  },
]

// Computed
const userInitials = computed(() => {
  if (!profile.value.name) return 'GM'
  return profile.value.name
    .split(' ')
    .map(n => n.charAt(0))
    .join('')
    .toUpperCase()
})

// Methods
const updateUserProfile = async () => {
  if (!user.value) return

  isSaving.value = true
  try {
    await updateProfile({
      name: profile.value.name,
      email: profile.value.email,
    })

    uiStore.showSuccess('Profile Updated', 'Your profile has been updated successfully.')
  } catch (error) {
    console.error('Failed to update profile:', error)
    uiStore.showError('Update Failed', error instanceof Error ? error.message : 'Failed to update profile')
  } finally {
    isSaving.value = false
  }
}

const savePreferences = async () => {
  if (!user.value) return

  isSaving.value = true
  try {
    await updateProfile({
      preferences: preferences.value,
    })

    uiStore.showSuccess('Preferences Saved', 'Your preferences have been updated successfully.')
  } catch (error) {
    console.error('Failed to save preferences:', error)
    uiStore.showError('Save Failed', error instanceof Error ? error.message : 'Failed to save preferences')
  } finally {
    isSaving.value = false
  }
}

const setTheme = async (theme: 'dark' | 'light') => {
  if (!user.value) return

  try {
    const updatedPreferences = { ...preferences.value, theme }
    await updateProfile({ preferences: updatedPreferences })
    uiStore.setTheme(theme)

    uiStore.showSuccess('Theme Updated', `Switched to ${theme} theme.`)
  } catch (error) {
    uiStore.showError('Theme Update Failed', 'Failed to update theme preference.')
  }
}

const changePlan = (planId: string) => {
  // TODO: Implement plan change
  console.log('Change to plan:', planId)
}

// Initialize
onMounted(() => {
  // TODO: Load user data from stores
  console.log('Profile view mounted')
})
</script>
