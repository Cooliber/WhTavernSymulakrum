// =====================================================
// SYSTEM HANDLU W TAWERNIE
// Warhammer Fantasy GM Assistant - Trading System
// =====================================================

import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { useI18n } from './useI18n'
import { useTavernNotifications } from './useTavernNotifications'
import { useTavernPerformance } from '@/utils/tavernPerformanceOptimizer'

interface TradeItem {
  id: string
  name: string
  description: string
  category: 'weapon' | 'armor' | 'tool' | 'consumable' | 'misc' | 'information'
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary'
  basePrice: number
  currentPrice: number
  quantity: number
  sellerId: string // NPC ID
  condition: 'poor' | 'fair' | 'good' | 'excellent' | 'masterwork'
  enchanted: boolean
  properties: string[]
  requirements?: {
    race?: string[]
    career?: string[]
    reputation?: number
  }
}

interface TradeOffer {
  id: string
  buyerId: string // 'player' lub NPC ID
  sellerId: string
  itemId: string
  offeredPrice: number
  status: 'pending' | 'accepted' | 'rejected' | 'expired'
  expiresAt: Date
  negotiationHistory: Array<{
    from: string
    price: number
    timestamp: Date
    message?: string
  }>
}

interface Merchant {
  id: string
  name: string
  race: string
  specialization: string[]
  reputation: number
  inventory: TradeItem[]
  priceModifier: number // 0.8 = 20% taniej, 1.2 = 20% drożej
  negotiationSkill: number // 1-10
  preferredCustomers: string[] // rasy lub zawody
  blacklistedCustomers: string[]
}

export const useTavernTrade = () => {
  const { t } = useI18n()
  const { supabase } = useSupabase()
  const notifications = useTavernNotifications()
  const { setCache, getCache, debounce } = useTavernPerformance()

  // Stan systemu handlu
  const availableItems = ref<TradeItem[]>([])
  const activeMerchants = ref<Merchant[]>([])
  const activeOffers = ref<TradeOffer[]>([])
  const playerGold = ref(100) // Startowe złoto gracza
  const playerInventory = ref<TradeItem[]>([])
  const isTrading = ref(false)
  const currentMerchant = ref<Merchant | null>(null)

  // Generowanie przedmiotów handlowych
  const generateTradeItems = (): TradeItem[] => {
    const items: Partial<TradeItem>[] = [
      // Broń
      {
        name: 'Miecz Żelazny',
        description: 'Solidny miecz z dobrej jakości żelaza',
        category: 'weapon',
        rarity: 'common',
        basePrice: 25,
        condition: 'good',
        properties: ['Jednoręczny', 'Metalowy']
      },
      {
        name: 'Łuk Długi Elficki',
        description: 'Elegancki łuk wykonany przez elfickich rzemieślników',
        category: 'weapon',
        rarity: 'uncommon',
        basePrice: 80,
        condition: 'excellent',
        properties: ['Dwuręczny', 'Drewniany', 'Precyzyjny'],
        requirements: { race: ['elf', 'human'] }
      },
      {
        name: 'Topór Krasnoludzki',
        description: 'Ciężki topór bojowy z krasnoludzkich kuźni',
        category: 'weapon',
        rarity: 'rare',
        basePrice: 150,
        condition: 'masterwork',
        properties: ['Jednoręczny', 'Krasnoludzki', 'Pancerz-łamacz'],
        requirements: { race: ['dwarf', 'human'] }
      },

      // Zbroja
      {
        name: 'Skórzana Zbroja',
        description: 'Podstawowa ochrona ze skóry',
        category: 'armor',
        rarity: 'common',
        basePrice: 15,
        condition: 'fair',
        properties: ['Lekka', 'Skórzana']
      },
      {
        name: 'Kolczuga',
        description: 'Metalowa zbroja z połączonych ogniw',
        category: 'armor',
        rarity: 'uncommon',
        basePrice: 60,
        condition: 'good',
        properties: ['Średnia', 'Metalowa', 'Elastyczna']
      },

      // Narzędzia
      {
        name: 'Zestaw Złodziejski',
        description: 'Narzędzia do otwierania zamków i kieszonkowych kradzieży',
        category: 'tool',
        rarity: 'uncommon',
        basePrice: 40,
        condition: 'good',
        properties: ['Ukryty', 'Precyzyjny'],
        requirements: { career: ['Thief', 'Spy', 'Assassin'] }
      },
      {
        name: 'Księga Zaklęć',
        description: 'Stara księga zawierająca podstawowe zaklęcia',
        category: 'tool',
        rarity: 'rare',
        basePrice: 200,
        condition: 'excellent',
        enchanted: true,
        properties: ['Magiczny', 'Wiedza'],
        requirements: { career: ['Wizard', 'Scholar'] }
      },

      // Konsumpcyjne
      {
        name: 'Mikstura Lecznicza',
        description: 'Przywraca zdrowie i siły',
        category: 'consumable',
        rarity: 'common',
        basePrice: 10,
        condition: 'good',
        properties: ['Leczenie', 'Jednorazowe']
      },
      {
        name: 'Eliksir Odwagi',
        description: 'Zwiększa odwagę i zmniejsza strach',
        category: 'consumable',
        rarity: 'uncommon',
        basePrice: 25,
        condition: 'excellent',
        properties: ['Wzmocnienie', 'Czasowe']
      },

      // Informacje
      {
        name: 'Mapa Starożytnych Ruin',
        description: 'Prowadzi do zaginionych skarbów',
        category: 'information',
        rarity: 'rare',
        basePrice: 100,
        condition: 'fair',
        properties: ['Unikalne', 'Quest']
      },
      {
        name: 'Plotka o Bandytach',
        description: 'Informacje o ukrywających się bandytach',
        category: 'information',
        rarity: 'common',
        basePrice: 5,
        condition: 'good',
        properties: ['Aktualne', 'Lokalne']
      }
    ]

    return items.map((item, index) => ({
      id: `item-${index + 1}`,
      sellerId: `merchant-${Math.floor(Math.random() * 3) + 1}`,
      quantity: Math.floor(Math.random() * 5) + 1,
      currentPrice: item.basePrice! * (0.8 + Math.random() * 0.4), // ±20% od ceny bazowej
      enchanted: false,
      properties: [],
      ...item
    } as TradeItem))
  }

  // Generowanie kupców
  const generateMerchants = (): Merchant[] => {
    return [
      {
        id: 'merchant-1',
        name: 'Gunther Eisenhut',
        race: 'dwarf',
        specialization: ['weapon', 'armor'],
        reputation: 85,
        inventory: [],
        priceModifier: 1.1,
        negotiationSkill: 7,
        preferredCustomers: ['dwarf', 'warrior'],
        blacklistedCustomers: []
      },
      {
        id: 'merchant-2',
        name: 'Elara Moonweaver',
        race: 'elf',
        specialization: ['tool', 'information'],
        reputation: 92,
        inventory: [],
        priceModifier: 1.2,
        negotiationSkill: 9,
        preferredCustomers: ['elf', 'wizard'],
        blacklistedCustomers: ['beastman']
      },
      {
        id: 'merchant-3',
        name: 'Marcus Goldhand',
        race: 'human',
        specialization: ['consumable', 'misc'],
        reputation: 70,
        inventory: [],
        priceModifier: 0.9,
        negotiationSkill: 5,
        preferredCustomers: [],
        blacklistedCustomers: []
      }
    ]
  }

  // Obliczanie ceny z modyfikatorami
  const calculatePrice = (item: TradeItem, merchant: Merchant, isPlayerSelling: boolean = false): number => {
    let price = item.basePrice

    // Modyfikator kupca
    price *= merchant.priceModifier

    // Modyfikator stanu przedmiotu
    const conditionModifiers = {
      poor: 0.5,
      fair: 0.7,
      good: 1.0,
      excellent: 1.3,
      masterwork: 1.8
    }
    price *= conditionModifiers[item.condition]

    // Modyfikator rzadkości
    const rarityModifiers = {
      common: 1.0,
      uncommon: 1.5,
      rare: 2.5,
      legendary: 5.0
    }
    price *= rarityModifiers[item.rarity]

    // Modyfikator za enchantment
    if (item.enchanted) {
      price *= 2.0
    }

    // Jeśli gracz sprzedaje, cena jest niższa
    if (isPlayerSelling) {
      price *= 0.6
    }

    return Math.round(price)
  }

  // Rozpoczęcie handlu z kupcem
  const startTrading = async (merchantId: string) => {
    const merchant = activeMerchants.value.find(m => m.id === merchantId)
    if (!merchant) return false

    currentMerchant.value = merchant
    isTrading.value = true

    // Załaduj inwentarz kupca
    await loadMerchantInventory(merchantId)

    notifications.notifySuccess(
      t('tavern.trade.tradingStarted'),
      t('tavern.trade.tradingWith', { merchant: merchant.name })
    )

    return true
  }

  // Ładowanie inwentarza kupca
  const loadMerchantInventory = async (merchantId: string) => {
    const cacheKey = `merchant-inventory-${merchantId}`
    let inventory = getCache<TradeItem[]>(cacheKey)

    if (!inventory) {
      // Generuj inwentarz dla kupca
      const allItems = generateTradeItems()
      const merchant = activeMerchants.value.find(m => m.id === merchantId)
      
      if (merchant) {
        inventory = allItems.filter(item => 
          merchant.specialization.includes(item.category) &&
          item.sellerId === merchantId
        )
        
        setCache(cacheKey, inventory, 10 * 60 * 1000) // Cache na 10 minut
      }
    }

    if (inventory && currentMerchant.value) {
      currentMerchant.value.inventory = inventory
    }
  }

  // Składanie oferty
  const makeOffer = async (itemId: string, offeredPrice: number): Promise<boolean> => {
    if (!currentMerchant.value) return false

    const item = currentMerchant.value.inventory.find(i => i.id === itemId)
    if (!item) return false

    const merchant = currentMerchant.value
    const fairPrice = calculatePrice(item, merchant)
    const priceRatio = offeredPrice / fairPrice

    // Sprawdź czy kupiec zaakceptuje ofertę
    const acceptanceChance = calculateAcceptanceChance(priceRatio, merchant.negotiationSkill)
    const accepted = Math.random() < acceptanceChance

    const offer: TradeOffer = {
      id: `offer-${Date.now()}`,
      buyerId: 'player',
      sellerId: merchant.id,
      itemId,
      offeredPrice,
      status: accepted ? 'accepted' : 'rejected',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minut
      negotiationHistory: [{
        from: 'player',
        price: offeredPrice,
        timestamp: new Date()
      }]
    }

    activeOffers.value.push(offer)

    if (accepted) {
      await completeTrade(offer)
      notifications.notifySuccess(
        t('tavern.trade.offerAccepted'),
        t('tavern.trade.purchasedItem', { item: item.name, price: offeredPrice })
      )
    } else {
      // Kupiec może złożyć kontrofertę
      const counterOffer = Math.round(fairPrice * (0.9 + Math.random() * 0.1))
      
      offer.negotiationHistory.push({
        from: merchant.id,
        price: counterOffer,
        timestamp: new Date(),
        message: generateNegotiationMessage(merchant, priceRatio)
      })

      notifications.notifyEvent(
        t('tavern.trade.counterOffer'),
        t('tavern.trade.merchantCounters', { 
          merchant: merchant.name, 
          price: counterOffer,
          item: item.name 
        }),
        'merchant_arrival',
        true
      )
    }

    return accepted
  }

  // Obliczanie szansy akceptacji oferty
  const calculateAcceptanceChance = (priceRatio: number, negotiationSkill: number): number => {
    // Bazowa szansa na podstawie stosunku ceny
    let chance = 0
    
    if (priceRatio >= 1.0) {
      chance = 0.9 // Bardzo wysoka szansa przy pełnej cenie lub wyższej
    } else if (priceRatio >= 0.8) {
      chance = 0.6 + (priceRatio - 0.8) * 1.5 // 60-90% przy 80-100% ceny
    } else if (priceRatio >= 0.6) {
      chance = 0.2 + (priceRatio - 0.6) * 2.0 // 20-60% przy 60-80% ceny
    } else {
      chance = priceRatio * 0.33 // 0-20% przy mniej niż 60% ceny
    }

    // Modyfikator umiejętności negocjacji kupca (wyższe = trudniej)
    chance *= (11 - negotiationSkill) / 10

    return Math.max(0, Math.min(1, chance))
  }

  // Generowanie wiadomości negocjacyjnej
  const generateNegotiationMessage = (merchant: Merchant, priceRatio: number): string => {
    const messages = {
      veryLow: [
        'To obraźliwie niska cena!',
        'Czy żartujesz sobie ze mnie?',
        'Za takie pieniądze to nawet nie warto rozmawiać.'
      ],
      low: [
        'Moja cena jest uczciwa, twoja nie.',
        'Musisz zapłacić więcej za taką jakość.',
        'To dobry towar, zasługuje na lepszą cenę.'
      ],
      fair: [
        'Mogę zejść trochę z ceny, ale nie za bardzo.',
        'To moja ostateczna oferta.',
        'Spotykamy się w połowie?'
      ]
    }

    let category: keyof typeof messages
    if (priceRatio < 0.6) category = 'veryLow'
    else if (priceRatio < 0.8) category = 'low'
    else category = 'fair'

    const categoryMessages = messages[category]
    return categoryMessages[Math.floor(Math.random() * categoryMessages.length)]
  }

  // Finalizacja handlu
  const completeTrade = async (offer: TradeOffer) => {
    if (!currentMerchant.value) return

    const item = currentMerchant.value.inventory.find(i => i.id === offer.itemId)
    if (!item || playerGold.value < offer.offeredPrice) return

    // Odejmij złoto
    playerGold.value -= offer.offeredPrice

    // Dodaj przedmiot do inwentarza gracza
    playerInventory.value.push({ ...item, sellerId: 'player' })

    // Usuń przedmiot z inwentarza kupca
    const itemIndex = currentMerchant.value.inventory.findIndex(i => i.id === offer.itemId)
    if (itemIndex !== -1) {
      currentMerchant.value.inventory.splice(itemIndex, 1)
    }

    // Zaktualizuj status oferty
    offer.status = 'accepted'
  }

  // Zakończenie handlu
  const endTrading = () => {
    currentMerchant.value = null
    isTrading.value = false
    
    notifications.notifySuccess(
      t('tavern.trade.tradingEnded'),
      t('tavern.trade.thankYou')
    )
  }

  // Inicjalizacja systemu handlu
  const initializeTradeSystem = () => {
    activeMerchants.value = generateMerchants()
    availableItems.value = generateTradeItems()
    
    // Przypisz przedmioty do kupców
    activeMerchants.value.forEach(merchant => {
      merchant.inventory = availableItems.value.filter(item => 
        merchant.specialization.includes(item.category) &&
        item.sellerId === merchant.id
      )
    })
  }

  return {
    // Stan
    availableItems: computed(() => availableItems.value),
    activeMerchants: computed(() => activeMerchants.value),
    activeOffers: computed(() => activeOffers.value),
    playerGold: computed(() => playerGold.value),
    playerInventory: computed(() => playerInventory.value),
    isTrading: computed(() => isTrading.value),
    currentMerchant: computed(() => currentMerchant.value),

    // Metody
    startTrading,
    endTrading,
    makeOffer,
    calculatePrice,
    initializeTradeSystem,
    loadMerchantInventory,
    completeTrade
  }
}
