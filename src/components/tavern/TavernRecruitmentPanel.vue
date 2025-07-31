<template>
  <div class="tavern-recruitment-panel bg-wfrp-dark border border-wfrp-gray-light rounded-lg">
    <!-- Header -->
    <div class="bg-wfrp-gray border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <UserGroupIcon class="w-6 h-6 text-wfrp-gold" />
          <div>
            <h3 class="text-lg font-medieval font-semibold text-wfrp-gold">
              {{ t('tavern.recruitment.title') }}
            </h3>
            <p class="text-sm text-gray-400">
              {{ isNegotiating ? `${t('tavern.recruitment.negotiatingWith')} ${currentRecruit?.name}` : t('tavern.recruitment.selectRecruit') }}
            </p>
          </div>
        </div>
        <div class="flex items-center space-x-4">
          <div class="text-right">
            <div class="text-sm text-gray-400">{{ t('tavern.recruitment.yourGold') }}</div>
            <div class="text-lg font-bold text-wfrp-gold">{{ playerGold }} 🪙</div>
          </div>
          <div class="text-right">
            <div class="text-sm text-gray-400">{{ t('tavern.recruitment.reputation') }}</div>
            <div class="text-lg font-bold text-green-400">{{ playerReputation }}/100</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Contracts -->
    <div v-if="activeContracts.length > 0" class="border-b border-wfrp-gray-light p-4">
      <h4 class="text-md font-semibold text-wfrp-gold mb-3">{{ t('tavern.recruitment.activeContracts') }}</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          v-for="contract in activeContracts"
          :key="contract.id"
          class="bg-wfrp-gray bg-opacity-30 border border-green-600/30 rounded-lg p-3"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center space-x-2">
              <div class="w-8 h-8 bg-green-600 bg-opacity-20 rounded-full flex items-center justify-center">
                <UserIcon class="w-4 h-4 text-green-400" />
              </div>
              <div>
                <h5 class="font-semibold text-white">{{ getRecruitName(contract.recruitId) }}</h5>
                <p class="text-xs text-gray-400">{{ contract.terms.dailyPay }} 🪙/dzień</p>
              </div>
            </div>
            <WfrpButton
              @click="terminateContract(contract.id)"
              variant="outline"
              size="sm"
              class="text-red-400 border-red-400 hover:bg-red-400/10"
            >
              {{ t('tavern.recruitment.terminate') }}
            </WfrpButton>
          </div>
          <div class="text-xs text-gray-400">
            {{ t('tavern.recruitment.daysRemaining') }}: {{ getRemainingDays(contract) }}
          </div>
        </div>
      </div>
    </div>

    <!-- Available Recruits -->
    <div class="p-4">
      <h4 class="text-md font-semibold text-wfrp-gold mb-3">{{ t('tavern.recruitment.availableRecruits') }}</h4>
      
      <div v-if="availableRecruits.filter(r => r.availability === 'available').length === 0" class="text-center py-8">
        <UserGroupIcon class="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <p class="text-gray-400">{{ t('tavern.recruitment.noRecruits') }}</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="recruit in availableRecruits.filter(r => r.availability === 'available')"
          :key="recruit.id"
          class="recruit-card bg-wfrp-gray bg-opacity-30 border border-wfrp-gray-light rounded-lg p-4"
          :class="{ 'border-red-400': !meetsRequirements(recruit) }"
        >
          <!-- Recruit Header -->
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center space-x-3">
              <div class="w-12 h-12 bg-wfrp-gold bg-opacity-20 rounded-full flex items-center justify-center">
                <UserIcon class="w-6 h-6 text-wfrp-gold" />
              </div>
              <div>
                <h5 class="font-semibold text-white">{{ recruit.name }}</h5>
                <p class="text-sm text-gray-400">{{ recruit.race }} {{ recruit.career }}</p>
                <div class="flex items-center space-x-2 mt-1">
                  <span class="text-xs px-2 py-1 bg-blue-600/20 text-blue-400 rounded">
                    {{ t('tavern.recruitment.level') }} {{ recruit.level }}
                  </span>
                </div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-lg font-bold text-wfrp-gold">{{ recruit.cost }} 🪙</div>
              <div class="text-xs text-gray-400">{{ recruit.upkeep }} 🪙/{{ t('tavern.recruitment.day') }}</div>
            </div>
          </div>

          <!-- Stats -->
          <div class="mb-3">
            <h6 class="text-sm font-semibold text-white mb-2">{{ t('tavern.recruitment.stats') }}</h6>
            <div class="grid grid-cols-5 gap-2 text-xs">
              <div class="text-center">
                <div class="text-red-400 font-bold">{{ recruit.stats.combat }}</div>
                <div class="text-gray-400">{{ t('tavern.recruitment.combat') }}</div>
              </div>
              <div class="text-center">
                <div class="text-purple-400 font-bold">{{ recruit.stats.stealth }}</div>
                <div class="text-gray-400">{{ t('tavern.recruitment.stealth') }}</div>
              </div>
              <div class="text-center">
                <div class="text-blue-400 font-bold">{{ recruit.stats.magic }}</div>
                <div class="text-gray-400">{{ t('tavern.recruitment.magic') }}</div>
              </div>
              <div class="text-center">
                <div class="text-green-400 font-bold">{{ recruit.stats.social }}</div>
                <div class="text-gray-400">{{ t('tavern.recruitment.social') }}</div>
              </div>
              <div class="text-center">
                <div class="text-yellow-400 font-bold">{{ recruit.stats.survival }}</div>
                <div class="text-gray-400">{{ t('tavern.recruitment.survival') }}</div>
              </div>
            </div>
          </div>

          <!-- Skills -->
          <div class="mb-3">
            <h6 class="text-sm font-semibold text-white mb-2">{{ t('tavern.recruitment.skills') }}</h6>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="skill in recruit.skills"
                :key="skill"
                class="px-2 py-1 bg-wfrp-gold bg-opacity-20 text-wfrp-gold text-xs rounded"
              >
                {{ skill }}
              </span>
            </div>
          </div>

          <!-- Background -->
          <div class="mb-3">
            <h6 class="text-sm font-semibold text-white mb-1">{{ t('tavern.recruitment.background') }}</h6>
            <p class="text-xs text-gray-300">{{ recruit.background }}</p>
            <p class="text-xs text-gray-400 mt-1">{{ recruit.personality }}</p>
          </div>

          <!-- Requirements -->
          <div v-if="recruit.requirements" class="mb-3 p-2 bg-yellow-900/20 border border-yellow-600/30 rounded text-sm">
            <div class="text-yellow-400 font-semibold mb-1">{{ t('tavern.recruitment.requirements') }}:</div>
            <div v-if="recruit.requirements.reputation" class="text-yellow-200">
              {{ t('tavern.recruitment.requiredReputation') }}: {{ recruit.requirements.reputation }}
            </div>
            <div v-if="recruit.requirements.playerLevel" class="text-yellow-200">
              {{ t('tavern.recruitment.requiredLevel') }}: {{ recruit.requirements.playerLevel }}
            </div>
          </div>

          <!-- Hire Button -->
          <WfrpButton
            @click="startNegotiation(recruit.id)"
            :disabled="!meetsRequirements(recruit) || playerGold < recruit.cost"
            variant="primary"
            size="sm"
            class="w-full"
          >
            <template v-if="!meetsRequirements(recruit)">
              {{ t('tavern.recruitment.requirementsNotMet') }}
            </template>
            <template v-else-if="playerGold < recruit.cost">
              {{ t('tavern.recruitment.insufficientFunds') }}
            </template>
            <template v-else>
              {{ t('tavern.recruitment.negotiate') }}
            </template>
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Negotiation Modal -->
    <div v-if="isNegotiating && currentRecruit" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-wfrp-dark border border-wfrp-gray-light rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-4">
          {{ t('tavern.recruitment.negotiateWith') }} {{ currentRecruit.name }}
        </h3>
        
        <div class="space-y-4">
          <!-- Daily Pay -->
          <div>
            <label class="block text-sm font-medium text-white mb-2">
              {{ t('tavern.recruitment.dailyPay') }} ({{ t('tavern.recruitment.recommended') }}: {{ currentRecruit.upkeep * 1.5 }} 🪙)
            </label>
            <input
              v-model.number="negotiationOffer.dailyPay"
              type="number"
              :min="1"
              :max="playerGold"
              class="w-full bg-wfrp-gray border border-wfrp-gray-light rounded px-3 py-2 text-white"
            />
          </div>

          <!-- Duration -->
          <div>
            <label class="block text-sm font-medium text-white mb-2">
              {{ t('tavern.recruitment.duration') }} ({{ t('tavern.recruitment.days') }})
            </label>
            <input
              v-model.number="negotiationOffer.duration"
              type="number"
              :min="1"
              :max="30"
              class="w-full bg-wfrp-gray border border-wfrp-gray-light rounded px-3 py-2 text-white"
            />
          </div>

          <!-- Total Cost -->
          <div class="bg-wfrp-gray bg-opacity-30 rounded p-3">
            <div class="text-sm text-gray-400">{{ t('tavern.recruitment.totalCost') }}:</div>
            <div class="text-lg font-bold text-wfrp-gold">
              {{ currentRecruit.cost + (negotiationOffer.dailyPay * negotiationOffer.duration) }} 🪙
            </div>
          </div>

          <!-- Buttons -->
          <div class="flex space-x-3">
            <WfrpButton
              @click="makeOffer"
              :disabled="!canAffordOffer"
              variant="primary"
              class="flex-1"
            >
              {{ t('tavern.recruitment.makeOffer') }}
            </WfrpButton>
            <WfrpButton
              @click="cancelNegotiation"
              variant="ghost"
              class="flex-1"
            >
              {{ t('tavern.recruitment.cancel') }}
            </WfrpButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernRecruitment } from '@/composables/useTavernRecruitment'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  UserGroupIcon,
  UserIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()
const recruitment = useTavernRecruitment()

// Stan komponentu
const negotiationOffer = ref({
  dailyPay: 0,
  duration: 7
})

// Computed properties
const availableRecruits = computed(() => recruitment.availableRecruits.value)
const activeContracts = computed(() => recruitment.activeContracts.value)
const playerGold = computed(() => recruitment.playerGold.value)
const playerReputation = computed(() => recruitment.playerReputation.value)
const isNegotiating = computed(() => recruitment.isNegotiating.value)
const currentRecruit = computed(() => recruitment.currentRecruit.value)

const canAffordOffer = computed(() => {
  if (!currentRecruit.value) return false
  const totalCost = currentRecruit.value.cost + (negotiationOffer.value.dailyPay * negotiationOffer.value.duration)
  return playerGold.value >= totalCost
})

// Metody
const startNegotiation = (recruitId: string) => {
  const success = recruitment.startNegotiation(recruitId)
  if (success && currentRecruit.value) {
    negotiationOffer.value.dailyPay = Math.round(currentRecruit.value.upkeep * 1.5)
  }
}

const makeOffer = () => {
  if (!currentRecruit.value) return
  
  recruitment.makeRecruitmentOffer(
    currentRecruit.value.id,
    negotiationOffer.value.dailyPay,
    negotiationOffer.value.duration
  )
}

const cancelNegotiation = () => {
  recruitment.isNegotiating.value = false
  recruitment.currentRecruit.value = null
}

const terminateContract = (contractId: string) => {
  recruitment.terminateContract(contractId)
}

const meetsRequirements = (recruit: any) => {
  return recruitment.meetsRequirements(recruit)
}

const getRecruitName = (recruitId: string) => {
  const recruit = availableRecruits.value.find(r => r.id === recruitId)
  return recruit?.name || 'Nieznany'
}

const getRemainingDays = (contract: any) => {
  const startDate = new Date(contract.startDate)
  const endDate = new Date(startDate.getTime() + contract.duration * 24 * 60 * 60 * 1000)
  const now = new Date()
  const remaining = Math.ceil((endDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
  return Math.max(0, remaining)
}

// Lifecycle
onMounted(() => {
  recruitment.initializeRecruitmentSystem()
})
</script>

<style scoped>
.recruit-card {
  transition: all 0.3s ease;
}

.recruit-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Modal backdrop */
.fixed {
  backdrop-filter: blur(4px);
}
</style>
