<template>
  <div class="tavern-trade-panel bg-wfrp-dark border border-wfrp-gray-light rounded-lg">
    <!-- Header -->
    <div class="bg-wfrp-gray border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <ShoppingBagIcon class="w-6 h-6 text-wfrp-gold" />
          <div>
            <h3 class="text-lg font-medieval font-semibold text-wfrp-gold">
              {{ t('tavern.trade.title') }}
            </h3>
            <p class="text-sm text-gray-400">
              {{ currentMerchant ? `${t('tavern.trade.tradingWith')} ${currentMerchant.name}` : t('tavern.trade.selectMerchant') }}
            </p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <div class="text-right">
            <div class="text-sm text-gray-400">{{ t('tavern.trade.yourGold') }}</div>
            <div class="text-lg font-bold text-wfrp-gold">{{ playerGold }} 🪙</div>
          </div>
          <WfrpButton
            v-if="isTrading"
            @click="endTrading"
            variant="outline"
            size="sm"
          >
            {{ t('tavern.trade.endTrading') }}
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Merchant Selection -->
    <div v-if="!isTrading" class="p-4">
      <h4 class="text-md font-semibold text-wfrp-gold mb-3">{{ t('tavern.trade.availableMerchants') }}</h4>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="merchant in activeMerchants"
          :key="merchant.id"
          @click="startTrading(merchant.id)"
          class="merchant-card bg-wfrp-gray bg-opacity-50 border border-wfrp-gray-light rounded-lg p-4 cursor-pointer hover:bg-opacity-70 transition-all"
        >
          <div class="flex items-center space-x-3 mb-3">
            <div class="w-12 h-12 bg-wfrp-gold bg-opacity-20 rounded-full flex items-center justify-center">
              <UserIcon class="w-6 h-6 text-wfrp-gold" />
            </div>
            <div class="flex-1">
              <h5 class="font-semibold text-white">{{ merchant.name }}</h5>
              <p class="text-sm text-gray-400">{{ merchant.race }} {{ t('tavern.trade.merchant') }}</p>
            </div>
          </div>
          
          <div class="space-y-2">
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-400">{{ t('tavern.trade.reputation') }}:</span>
              <span class="text-green-400">{{ merchant.reputation }}/100</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-400">{{ t('tavern.trade.specialization') }}:</span>
              <span class="text-wfrp-gold">{{ merchant.specialization.join(', ') }}</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-400">{{ t('tavern.trade.priceLevel') }}:</span>
              <span :class="getPriceLevelClass(merchant.priceModifier)">
                {{ getPriceLevelText(merchant.priceModifier) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Trading Interface -->
    <div v-else class="flex flex-col h-96">
      <!-- Merchant Info -->
      <div class="bg-wfrp-gray bg-opacity-30 border-b border-wfrp-gray-light p-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-wfrp-gold bg-opacity-20 rounded-full flex items-center justify-center">
              <UserIcon class="w-5 h-5 text-wfrp-gold" />
            </div>
            <div>
              <h4 class="font-semibold text-white">{{ currentMerchant.name }}</h4>
              <p class="text-sm text-gray-400">{{ currentMerchant.specialization.join(', ') }}</p>
            </div>
          </div>
          <div class="text-right">
            <div class="text-xs text-gray-400">{{ t('tavern.trade.negotiationSkill') }}</div>
            <div class="text-sm text-wfrp-gold">{{ currentMerchant.negotiationSkill }}/10</div>
          </div>
        </div>
      </div>

      <!-- Items Grid -->
      <div class="flex-1 overflow-y-auto p-4">
        <div v-if="currentMerchant.inventory.length === 0" class="text-center py-8">
          <ShoppingBagIcon class="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p class="text-gray-400">{{ t('tavern.trade.noItems') }}</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="item in currentMerchant.inventory"
            :key="item.id"
            class="trade-item bg-wfrp-gray bg-opacity-30 border border-wfrp-gray-light rounded-lg p-4"
          >
            <!-- Item Header -->
            <div class="flex items-start justify-between mb-3">
              <div class="flex-1">
                <h5 class="font-semibold text-white flex items-center">
                  {{ item.name }}
                  <span v-if="item.enchanted" class="ml-2 text-purple-400">✨</span>
                </h5>
                <p class="text-sm text-gray-400">{{ item.description }}</p>
              </div>
              <div class="text-right ml-3">
                <div class="text-lg font-bold text-wfrp-gold">
                  {{ calculatePrice(item, currentMerchant) }} 🪙
                </div>
                <div class="text-xs text-gray-400">
                  {{ t(`tavern.trade.rarity.${item.rarity}`) }}
                </div>
              </div>
            </div>

            <!-- Item Details -->
            <div class="space-y-2 mb-4">
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-400">{{ t('tavern.trade.condition') }}:</span>
                <span :class="getConditionClass(item.condition)">
                  {{ t(`tavern.trade.condition.${item.condition}`) }}
                </span>
              </div>
              <div class="flex items-center justify-between text-sm">
                <span class="text-gray-400">{{ t('tavern.trade.category') }}:</span>
                <span class="text-white">{{ t(`tavern.trade.category.${item.category}`) }}</span>
              </div>
              <div v-if="item.properties.length > 0" class="text-sm">
                <span class="text-gray-400">{{ t('tavern.trade.properties') }}:</span>
                <div class="flex flex-wrap gap-1 mt-1">
                  <span
                    v-for="property in item.properties"
                    :key="property"
                    class="px-2 py-1 bg-wfrp-gold bg-opacity-20 text-wfrp-gold text-xs rounded"
                  >
                    {{ property }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Requirements -->
            <div v-if="item.requirements" class="mb-4 p-2 bg-yellow-900/20 border border-yellow-600/30 rounded text-sm">
              <div class="text-yellow-400 font-semibold mb-1">{{ t('tavern.trade.requirements') }}:</div>
              <div v-if="item.requirements.race" class="text-yellow-200">
                {{ t('tavern.trade.requiredRace') }}: {{ item.requirements.race.join(', ') }}
              </div>
              <div v-if="item.requirements.career" class="text-yellow-200">
                {{ t('tavern.trade.requiredCareer') }}: {{ item.requirements.career.join(', ') }}
              </div>
              <div v-if="item.requirements.reputation" class="text-yellow-200">
                {{ t('tavern.trade.requiredReputation') }}: {{ item.requirements.reputation }}
              </div>
            </div>

            <!-- Purchase Section -->
            <div class="space-y-3">
              <div class="flex items-center space-x-2">
                <input
                  v-model.number="offerPrices[item.id]"
                  type="number"
                  :min="1"
                  :max="playerGold"
                  :placeholder="calculatePrice(item, currentMerchant).toString()"
                  class="flex-1 bg-wfrp-gray border border-wfrp-gray-light rounded px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-wfrp-gold"
                />
                <span class="text-wfrp-gold">🪙</span>
              </div>
              
              <div class="flex space-x-2">
                <WfrpButton
                  @click="makeOffer(item.id, offerPrices[item.id] || calculatePrice(item, currentMerchant))"
                  :disabled="!canAfford(offerPrices[item.id] || calculatePrice(item, currentMerchant))"
                  variant="primary"
                  size="sm"
                  class="flex-1"
                >
                  {{ t('tavern.trade.makeOffer') }}
                </WfrpButton>
                <WfrpButton
                  @click="offerPrices[item.id] = calculatePrice(item, currentMerchant)"
                  variant="ghost"
                  size="sm"
                >
                  {{ t('tavern.trade.fullPrice') }}
                </WfrpButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernTrade } from '@/composables/useTavernTrade'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  ShoppingBagIcon,
  UserIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()
const trade = useTavernTrade()

// Stan komponentu
const offerPrices = ref<Record<string, number>>({})

// Computed properties
const activeMerchants = computed(() => trade.activeMerchants.value)
const currentMerchant = computed(() => trade.currentMerchant.value)
const isTrading = computed(() => trade.isTrading.value)
const playerGold = computed(() => trade.playerGold.value)

// Metody
const startTrading = (merchantId: string) => {
  trade.startTrading(merchantId)
}

const endTrading = () => {
  trade.endTrading()
  offerPrices.value = {}
}

const makeOffer = (itemId: string, price: number) => {
  if (!price || price <= 0) return
  trade.makeOffer(itemId, price)
}

const calculatePrice = (item: any, merchant: any) => {
  return trade.calculatePrice(item, merchant)
}

const canAfford = (price: number) => {
  return playerGold.value >= price
}

// Styling helpers
const getPriceLevelClass = (modifier: number) => {
  if (modifier < 1) return 'text-green-400'
  if (modifier > 1.1) return 'text-red-400'
  return 'text-yellow-400'
}

const getPriceLevelText = (modifier: number) => {
  if (modifier < 0.9) return t('tavern.trade.cheap')
  if (modifier > 1.1) return t('tavern.trade.expensive')
  return t('tavern.trade.fair')
}

const getConditionClass = (condition: string) => {
  const classes = {
    poor: 'text-red-400',
    fair: 'text-yellow-400',
    good: 'text-green-400',
    excellent: 'text-blue-400',
    masterwork: 'text-purple-400'
  }
  return classes[condition as keyof typeof classes] || 'text-gray-400'
}

// Lifecycle
onMounted(() => {
  trade.initializeTradeSystem()
})
</script>

<style scoped>
.merchant-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.trade-item {
  transition: all 0.3s ease;
}

.trade-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* Scrollbar styling */
.overflow-y-auto::-webkit-scrollbar {
  width: 4px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: rgba(255, 215, 0, 0.3);
  border-radius: 2px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 215, 0, 0.5);
}
</style>
