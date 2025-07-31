// =====================================================
// SYSTEM REKRUTACJI W TAWERNIE
// Warhammer Fantasy GM Assistant - Recruitment System
// =====================================================

import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { useI18n } from './useI18n'
import { useTavernNotifications } from './useTavernNotifications'
import { useTavernPerformance } from '@/utils/tavernPerformanceOptimizer'

interface Recruit {
  id: string
  name: string
  race: 'human' | 'dwarf' | 'elf' | 'halfling'
  career: string
  level: number
  skills: string[]
  equipment: string[]
  background: string
  personality: string
  cost: number // Koszt rekrutacji w złocie
  upkeep: number // Koszt utrzymania dziennie
  availability: 'available' | 'hired' | 'unavailable'
  requirements?: {
    reputation?: number
    completedQuests?: string[]
    playerLevel?: number
  }
  stats: {
    combat: number // 1-10
    stealth: number
    magic: number
    social: number
    survival: number
  }
}

interface RecruitmentContract {
  id: string
  recruitId: string
  playerId: string
  sessionId: string
  startDate: Date
  duration: number // w dniach
  status: 'active' | 'completed' | 'terminated'
  terms: {
    dailyPay: number
    bonuses: Array<{
      condition: string
      amount: number
    }>
    restrictions: string[]
  }
}

export const useTavernRecruitment = () => {
  const { t } = useI18n()
  const { supabase } = useSupabase()
  const notifications = useTavernNotifications()
  const { setCache, getCache, debounce } = useTavernPerformance()

  // Stan systemu rekrutacji
  const availableRecruits = ref<Recruit[]>([])
  const activeContracts = ref<RecruitmentContract[]>([])
  const playerGold = ref(100)
  const playerReputation = ref(50)
  const isNegotiating = ref(false)
  const currentRecruit = ref<Recruit | null>(null)

  // Generowanie rekrutów
  const generateRecruits = (): Recruit[] => {
    const careers = [
      { name: 'Wojownik', combat: 8, stealth: 3, magic: 1, social: 4, survival: 6 },
      { name: 'Łotrzyk', combat: 5, stealth: 9, magic: 2, social: 6, survival: 5 },
      { name: 'Mag', combat: 2, stealth: 4, magic: 9, social: 5, survival: 3 },
      { name: 'Kapłan', combat: 4, stealth: 3, magic: 7, social: 8, survival: 5 },
      { name: 'Zwiadowca', combat: 6, stealth: 7, magic: 2, social: 4, survival: 9 },
      { name: 'Bard', combat: 3, stealth: 5, magic: 4, social: 9, survival: 4 },
      { name: 'Rzemieślnik', combat: 4, stealth: 4, magic: 3, social: 6, survival: 6 },
      { name: 'Najemnik', combat: 7, stealth: 4, magic: 1, social: 3, survival: 7 }
    ]

    const names = {
      human: ['Marcus', 'Anna', 'Wilhelm', 'Greta', 'Hans', 'Brunhilde'],
      dwarf: ['Thorin', 'Daina', 'Balin', 'Nori', 'Gimli', 'Dwalin'],
      elf: ['Legolas', 'Arwen', 'Elrond', 'Galadriel', 'Thranduil', 'Tauriel'],
      halfling: ['Bilbo', 'Rosie', 'Samwise', 'Peregrin', 'Meriadoc', 'Lobelia']
    }

    const backgrounds = [
      'Były żołnierz szukający nowego celu',
      'Młody poszukiwacz przygód',
      'Doświadczony weteran wielu bitew',
      'Uciekinier z dalekiej krainy',
      'Lokalny mieszkaniec znający okolicę',
      'Tajemniczy nieznajomy z mroczną przeszłością',
      'Były kupiec szukający ochrony',
      'Upadły szlachcic potrzebujący pieniędzy'
    ]

    const personalities = [
      'Odważny i lojalny',
      'Ostrożny i przemyślny',
      'Wesoły i towarzyski',
      'Ponury i milczący',
      'Ambitny i pewny siebie',
      'Skromny i pracowity',
      'Cyniczny ale niezawodny',
      'Impulsywny ale skuteczny'
    ]

    return Array.from({ length: 8 }, (_, index) => {
      const race = ['human', 'dwarf', 'elf', 'halfling'][Math.floor(Math.random() * 4)] as Recruit['race']
      const career = careers[Math.floor(Math.random() * careers.length)]
      const level = Math.floor(Math.random() * 5) + 1
      const raceNames = names[race]
      
      return {
        id: `recruit-${index + 1}`,
        name: raceNames[Math.floor(Math.random() * raceNames.length)],
        race,
        career: career.name,
        level,
        skills: generateSkills(career.name, level),
        equipment: generateEquipment(career.name, level),
        background: backgrounds[Math.floor(Math.random() * backgrounds.length)],
        personality: personalities[Math.floor(Math.random() * personalities.length)],
        cost: (level * 20) + Math.floor(Math.random() * 30) + 10,
        upkeep: level * 2 + Math.floor(Math.random() * 5) + 1,
        availability: 'available',
        requirements: generateRequirements(level),
        stats: {
          combat: Math.min(10, career.combat + Math.floor(Math.random() * 3) - 1),
          stealth: Math.min(10, career.stealth + Math.floor(Math.random() * 3) - 1),
          magic: Math.min(10, career.magic + Math.floor(Math.random() * 3) - 1),
          social: Math.min(10, career.social + Math.floor(Math.random() * 3) - 1),
          survival: Math.min(10, career.survival + Math.floor(Math.random() * 3) - 1)
        }
      }
    })
  }

  // Generowanie umiejętności
  const generateSkills = (career: string, level: number): string[] => {
    const skillSets = {
      'Wojownik': ['Walka wręcz', 'Używanie broni', 'Taktyka', 'Przywództwo'],
      'Łotrzyk': ['Skradanie', 'Otwieranie zamków', 'Kieszonkowe kradzieże', 'Akrobatyka'],
      'Mag': ['Magia', 'Wiedza tajemna', 'Czytanie i pisanie', 'Alchemia'],
      'Kapłan': ['Leczenie', 'Błogosławieństwa', 'Wiedza religijna', 'Dyplomacja'],
      'Zwiadowca': ['Tropienie', 'Łucznictwo', 'Znajomość terenu', 'Przetrwanie'],
      'Bard': ['Występy', 'Przekonywanie', 'Plotki', 'Znajomość języków'],
      'Rzemieślnik': ['Rzemiosło', 'Handel', 'Ocena wartości', 'Naprawa'],
      'Najemnik': ['Walka', 'Zastraszanie', 'Znajomość broni', 'Wytrzymałość']
    }

    const baseSkills = skillSets[career] || ['Podstawowe umiejętności']
    return baseSkills.slice(0, Math.min(level + 1, baseSkills.length))
  }

  // Generowanie wyposażenia
  const generateEquipment = (career: string, level: number): string[] => {
    const equipmentSets = {
      'Wojownik': ['Miecz', 'Tarcza', 'Zbroja skórzana', 'Hełm'],
      'Łotrzyk': ['Sztylet', 'Zestaw złodziejski', 'Ciemny płaszcz', 'Lina'],
      'Mag': ['Różdżka', 'Księga zaklęć', 'Składniki magiczne', 'Szaty'],
      'Kapłan': ['Symbol święty', 'Berło', 'Szaty kapłańskie', 'Mikstura lecznicza'],
      'Zwiadowca': ['Łuk', 'Kołczan ze strzałami', 'Skórzana zbroja', 'Plecak'],
      'Bard': ['Luta', 'Eleganckie ubranie', 'Zwój z pieśniami', 'Nóż'],
      'Rzemieślnik': ['Narzędzia', 'Fartuch', 'Materiały', 'Torba na narzędzia'],
      'Najemnik': ['Broń najemnika', 'Zbroja kolcza', 'Tarcza', 'Prowiant']
    }

    const baseEquipment = equipmentSets[career] || ['Podstawowe wyposażenie']
    return baseEquipment.slice(0, Math.min(level + 2, baseEquipment.length))
  }

  // Generowanie wymagań
  const generateRequirements = (level: number) => {
    if (level <= 2) return undefined
    
    return {
      reputation: level * 10,
      playerLevel: level - 1,
      ...(level >= 4 && { completedQuests: [`quest-${level}`] })
    }
  }

  // Sprawdzanie czy gracz spełnia wymagania
  const meetsRequirements = (recruit: Recruit): boolean => {
    if (!recruit.requirements) return true

    if (recruit.requirements.reputation && playerReputation.value < recruit.requirements.reputation) {
      return false
    }

    if (recruit.requirements.playerLevel && 1 < recruit.requirements.playerLevel) {
      return false // Zakładamy poziom gracza = 1 dla uproszczenia
    }

    return true
  }

  // Rozpoczęcie negocjacji
  const startNegotiation = (recruitId: string) => {
    const recruit = availableRecruits.value.find(r => r.id === recruitId)
    if (!recruit || recruit.availability !== 'available') return false

    if (!meetsRequirements(recruit)) {
      notifications.notifyEvent(
        t('tavern.recruitment.requirementsNotMet'),
        t('tavern.recruitment.cannotHire', { name: recruit.name }),
        'warning',
        true
      )
      return false
    }

    currentRecruit.value = recruit
    isNegotiating.value = true

    notifications.notifyEvent(
      t('tavern.recruitment.negotiationStarted'),
      t('tavern.recruitment.negotiatingWith', { name: recruit.name }),
      'merchant_arrival',
      true
    )

    return true
  }

  // Składanie oferty rekrutacji
  const makeRecruitmentOffer = async (
    recruitId: string,
    dailyPay: number,
    duration: number,
    bonuses: Array<{ condition: string, amount: number }> = []
  ): Promise<boolean> => {
    const recruit = availableRecruits.value.find(r => r.id === recruitId)
    if (!recruit) return false

    const totalCost = recruit.cost + (dailyPay * duration)
    
    if (playerGold.value < totalCost) {
      notifications.notifyEvent(
        t('tavern.recruitment.insufficientFunds'),
        t('tavern.recruitment.needMoreGold', { amount: totalCost }),
        'warning',
        true
      )
      return false
    }

    // Oblicz szansę akceptacji na podstawie oferty
    const fairDailyPay = recruit.upkeep * 1.5
    const payRatio = dailyPay / fairDailyPay
    const acceptanceChance = calculateAcceptanceChance(payRatio, recruit.level)

    const accepted = Math.random() < acceptanceChance

    if (accepted) {
      await completeRecruitment(recruit, dailyPay, duration, bonuses)
      notifications.notifySuccess(
        t('tavern.recruitment.offerAccepted'),
        t('tavern.recruitment.recruitHired', { name: recruit.name })
      )
    } else {
      const counterOffer = Math.round(fairDailyPay * (1.1 + Math.random() * 0.2))
      notifications.notifyEvent(
        t('tavern.recruitment.counterOffer'),
        t('tavern.recruitment.recruitCounters', { 
          name: recruit.name, 
          amount: counterOffer 
        }),
        'merchant_arrival',
        true
      )
    }

    return accepted
  }

  // Obliczanie szansy akceptacji
  const calculateAcceptanceChance = (payRatio: number, recruitLevel: number): number => {
    let chance = 0
    
    if (payRatio >= 1.5) {
      chance = 0.9 // Bardzo wysoka szansa przy dobrej płacy
    } else if (payRatio >= 1.2) {
      chance = 0.7 // Dobra szansa przy uczciwej płacy
    } else if (payRatio >= 1.0) {
      chance = 0.4 // Średnia szansa przy minimalnej płacy
    } else {
      chance = payRatio * 0.3 // Niska szansa przy słabej płacy
    }

    // Wyższy poziom = większe wymagania
    chance *= (6 - recruitLevel) / 5

    return Math.max(0, Math.min(1, chance))
  }

  // Finalizacja rekrutacji
  const completeRecruitment = async (
    recruit: Recruit,
    dailyPay: number,
    duration: number,
    bonuses: Array<{ condition: string, amount: number }>
  ) => {
    // Odejmij koszt rekrutacji
    const totalCost = recruit.cost + (dailyPay * duration)
    playerGold.value -= totalCost

    // Stwórz kontrakt
    const contract: RecruitmentContract = {
      id: `contract-${Date.now()}`,
      recruitId: recruit.id,
      playerId: 'player',
      sessionId: 'current-session',
      startDate: new Date(),
      duration,
      status: 'active',
      terms: {
        dailyPay,
        bonuses,
        restrictions: []
      }
    }

    activeContracts.value.push(contract)

    // Oznacz rekruta jako zatrudnionego
    recruit.availability = 'hired'

    // Zakończ negocjacje
    isNegotiating.value = false
    currentRecruit.value = null
  }

  // Zakończenie kontraktu
  const terminateContract = (contractId: string) => {
    const contractIndex = activeContracts.value.findIndex(c => c.id === contractId)
    if (contractIndex === -1) return

    const contract = activeContracts.value[contractIndex]
    const recruit = availableRecruits.value.find(r => r.id === contract.recruitId)

    if (recruit) {
      recruit.availability = 'available'
    }

    contract.status = 'terminated'
    activeContracts.value.splice(contractIndex, 1)

    notifications.notifyEvent(
      t('tavern.recruitment.contractTerminated'),
      t('tavern.recruitment.recruitLeft', { name: recruit?.name || 'Rekrut' }),
      'departure',
      true
    )
  }

  // Inicjalizacja systemu rekrutacji
  const initializeRecruitmentSystem = () => {
    availableRecruits.value = generateRecruits()
    
    notifications.notifyEvent(
      t('tavern.recruitment.systemReady'),
      t('tavern.recruitment.recruitsAvailable', { count: availableRecruits.value.length }),
      'merchant_arrival',
      false
    )
  }

  return {
    // Stan
    availableRecruits: computed(() => availableRecruits.value),
    activeContracts: computed(() => activeContracts.value),
    playerGold: computed(() => playerGold.value),
    playerReputation: computed(() => playerReputation.value),
    isNegotiating: computed(() => isNegotiating.value),
    currentRecruit: computed(() => currentRecruit.value),

    // Metody
    startNegotiation,
    makeRecruitmentOffer,
    terminateContract,
    meetsRequirements,
    initializeRecruitmentSystem,
    calculateAcceptanceChance
  }
}
