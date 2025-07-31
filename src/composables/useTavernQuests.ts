// =====================================================
// SYSTEM QUESTÓW W TAWERNIE
// Warhammer Fantasy GM Assistant - Quest System
// =====================================================

import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { useI18n } from './useI18n'
import { useTavernNotifications } from './useTavernNotifications'

interface Quest {
  id: string
  title: string
  description: string
  questGiver: string
  questGiverType: 'npc' | 'notice_board' | 'rumor'
  type: 'delivery' | 'elimination' | 'investigation' | 'escort' | 'collection' | 'diplomatic'
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary'
  reward: {
    gold: number
    items?: string[]
    reputation?: number
    experience?: number
  }
  requirements?: {
    level?: number
    reputation?: number
    skills?: string[]
    items?: string[]
  }
  status: 'available' | 'accepted' | 'completed' | 'failed' | 'expired'
  timeLimit?: number // w godzinach
  location: string
  objectives: Array<{
    id: string
    description: string
    completed: boolean
    optional: boolean
  }>
  acceptedAt?: Date
  completedAt?: Date
}

interface QuestProgress {
  questId: string
  playerId: string
  sessionId: string
  currentObjective: number
  completedObjectives: string[]
  notes: string[]
  startedAt: Date
  lastUpdate: Date
}

export const useTavernQuests = () => {
  const { t } = useI18n()
  const { supabase } = useSupabase()
  const notifications = useTavernNotifications()

  // Stan systemu questów
  const availableQuests = ref<Quest[]>([])
  const acceptedQuests = ref<Quest[]>([])
  const completedQuests = ref<Quest[]>([])
  const questProgress = ref<Map<string, QuestProgress>>(new Map())
  const playerLevel = ref(1)
  const playerReputation = ref(50)

  // Generowanie questów
  const generateQuests = (): Quest[] => {
    const questTemplates = [
      {
        title: 'Dostawa Listu',
        description: 'Dostarczenie ważnego listu do kupca w sąsiednim mieście',
        questGiver: 'Burmistrz Wilhelm',
        questGiverType: 'npc' as const,
        type: 'delivery' as const,
        difficulty: 'easy' as const,
        location: 'Altdorf',
        objectives: [
          { id: 'obj1', description: 'Odbierz list od burmistrza', completed: false, optional: false },
          { id: 'obj2', description: 'Dotrzyj do Altdorfu', completed: false, optional: false },
          { id: 'obj3', description: 'Znajdź kupca Heinricha', completed: false, optional: false },
          { id: 'obj4', description: 'Dostarcz list', completed: false, optional: false }
        ],
        reward: { gold: 25, reputation: 5 },
        timeLimit: 48
      },
      {
        title: 'Polowanie na Wilki',
        description: 'Wyeliminowanie watah wilków atakujących podróżnych',
        questGiver: 'Kapitan Straży',
        questGiverType: 'npc' as const,
        type: 'elimination' as const,
        difficulty: 'medium' as const,
        location: 'Las Reikwaldzki',
        objectives: [
          { id: 'obj1', description: 'Znajdź ślady wilków', completed: false, optional: false },
          { id: 'obj2', description: 'Wyeliminuj 5 wilków', completed: false, optional: false },
          { id: 'obj3', description: 'Znajdź i zabij alfę watah', completed: false, optional: false },
          { id: 'obj4', description: 'Przynieś dowód (kły alfa)', completed: false, optional: true }
        ],
        reward: { gold: 50, reputation: 10, experience: 100 },
        requirements: { level: 2 },
        timeLimit: 72
      },
      {
        title: 'Zagadka Znikających Towarów',
        description: 'Zbadanie tajemniczych kradzieży w magazynach kupieckich',
        questGiver: 'Gilda Kupiecka',
        questGiverType: 'npc' as const,
        type: 'investigation' as const,
        difficulty: 'medium' as const,
        location: 'Dzielnica Kupiecka',
        objectives: [
          { id: 'obj1', description: 'Przesłuchaj świadków', completed: false, optional: false },
          { id: 'obj2', description: 'Zbadaj miejsca kradzieży', completed: false, optional: false },
          { id: 'obj3', description: 'Znajdź ukrytą kryjówkę', completed: false, optional: false },
          { id: 'obj4', description: 'Schwytaj złodziei', completed: false, optional: false },
          { id: 'obj5', description: 'Odzyskaj skradzione towary', completed: false, optional: true }
        ],
        reward: { gold: 75, items: ['Pierścień Kupca'], reputation: 15 },
        requirements: { skills: ['Śledztwo', 'Przekonywanie'] }
      },
      {
        title: 'Eskorta Karawany',
        description: 'Ochrona karawany handlowej podczas podróży',
        questGiver: 'Mistrz Karawany',
        questGiverType: 'npc' as const,
        type: 'escort' as const,
        difficulty: 'hard' as const,
        location: 'Szlak Handlowy',
        objectives: [
          { id: 'obj1', description: 'Spotkaj się z karawaną', completed: false, optional: false },
          { id: 'obj2', description: 'Eskortuj przez las', completed: false, optional: false },
          { id: 'obj3', description: 'Odpierz atak bandytów', completed: false, optional: false },
          { id: 'obj4', description: 'Dostarcz karawanę do celu', completed: false, optional: false }
        ],
        reward: { gold: 100, reputation: 20, experience: 200 },
        requirements: { level: 3, reputation: 25 },
        timeLimit: 96
      },
      {
        title: 'Zbiórka Ziół Leczniczych',
        description: 'Zebranie rzadkich ziół dla miejscowego uzdrowiciela',
        questGiver: 'Uzdrowiciel Greta',
        questGiverType: 'npc' as const,
        type: 'collection' as const,
        difficulty: 'easy' as const,
        location: 'Łąki i Lasy',
        objectives: [
          { id: 'obj1', description: 'Zbierz 5 korzeni mandragory', completed: false, optional: false },
          { id: 'obj2', description: 'Znajdź 3 kwiaty księżycowe', completed: false, optional: false },
          { id: 'obj3', description: 'Zdobądź 2 grzyby świetliste', completed: false, optional: true }
        ],
        reward: { gold: 30, items: ['Mikstura Lecznicza'], reputation: 5 }
      },
      {
        title: 'Negocjacje Pokojowe',
        description: 'Mediacja w sporze między dwoma rodami szlacheckimi',
        questGiver: 'Hrabia von Raukov',
        questGiverType: 'npc' as const,
        type: 'diplomatic' as const,
        difficulty: 'hard' as const,
        location: 'Dwór Szlachecki',
        objectives: [
          { id: 'obj1', description: 'Wysłuchaj obu stron konfliktu', completed: false, optional: false },
          { id: 'obj2', description: 'Znajdź kompromisowe rozwiązanie', completed: false, optional: false },
          { id: 'obj3', description: 'Przekonaj obie strony do ugody', completed: false, optional: false }
        ],
        reward: { gold: 150, reputation: 30, items: ['Pieczęć Szlachecka'] },
        requirements: { reputation: 40, skills: ['Dyplomacja', 'Przekonywanie'] }
      }
    ]

    return questTemplates.map((template, index) => ({
      id: `quest-${index + 1}`,
      status: 'available' as const,
      ...template
    }))
  }

  // Sprawdzanie wymagań questa
  const meetsQuestRequirements = (quest: Quest): boolean => {
    if (!quest.requirements) return true

    if (quest.requirements.level && playerLevel.value < quest.requirements.level) {
      return false
    }

    if (quest.requirements.reputation && playerReputation.value < quest.requirements.reputation) {
      return false
    }

    // Uproszczone sprawdzanie umiejętności i przedmiotów
    return true
  }

  // Akceptowanie questa
  const acceptQuest = (questId: string): boolean => {
    const questIndex = availableQuests.value.findIndex(q => q.id === questId)
    if (questIndex === -1) return false

    const quest = availableQuests.value[questIndex]
    
    if (!meetsQuestRequirements(quest)) {
      notifications.notifyEvent(
        t('tavern.quests.requirementsNotMet'),
        t('tavern.quests.cannotAccept', { title: quest.title }),
        'warning',
        true
      )
      return false
    }

    // Przenieś quest do zaakceptowanych
    quest.status = 'accepted'
    quest.acceptedAt = new Date()
    acceptedQuests.value.push(quest)
    availableQuests.value.splice(questIndex, 1)

    // Stwórz progress questa
    const progress: QuestProgress = {
      questId: quest.id,
      playerId: 'player',
      sessionId: 'current-session',
      currentObjective: 0,
      completedObjectives: [],
      notes: [],
      startedAt: new Date(),
      lastUpdate: new Date()
    }
    questProgress.value.set(quest.id, progress)

    notifications.notifySuccess(
      t('tavern.quests.questAccepted'),
      t('tavern.quests.acceptedQuest', { title: quest.title })
    )

    return true
  }

  // Ukończenie celu questa
  const completeObjective = (questId: string, objectiveId: string): boolean => {
    const quest = acceptedQuests.value.find(q => q.id === questId)
    const progress = questProgress.value.get(questId)
    
    if (!quest || !progress) return false

    const objective = quest.objectives.find(obj => obj.id === objectiveId)
    if (!objective || objective.completed) return false

    objective.completed = true
    progress.completedObjectives.push(objectiveId)
    progress.lastUpdate = new Date()

    notifications.notifySuccess(
      t('tavern.quests.objectiveCompleted'),
      objective.description
    )

    // Sprawdź czy quest jest ukończony
    const requiredObjectives = quest.objectives.filter(obj => !obj.optional)
    const completedRequired = requiredObjectives.filter(obj => obj.completed)
    
    if (completedRequired.length === requiredObjectives.length) {
      completeQuest(questId)
    }

    return true
  }

  // Ukończenie questa
  const completeQuest = (questId: string): boolean => {
    const questIndex = acceptedQuests.value.findIndex(q => q.id === questId)
    if (questIndex === -1) return false

    const quest = acceptedQuests.value[questIndex]
    quest.status = 'completed'
    quest.completedAt = new Date()

    // Przenieś do ukończonych
    completedQuests.value.push(quest)
    acceptedQuests.value.splice(questIndex, 1)

    // Przyznaj nagrody
    if (quest.reward.reputation) {
      playerReputation.value += quest.reward.reputation
    }

    notifications.notifySuccess(
      t('tavern.quests.questCompleted'),
      t('tavern.quests.completedQuest', { 
        title: quest.title,
        gold: quest.reward.gold,
        reputation: quest.reward.reputation || 0
      })
    )

    return true
  }

  // Porzucenie questa
  const abandonQuest = (questId: string): boolean => {
    const questIndex = acceptedQuests.value.findIndex(q => q.id === questId)
    if (questIndex === -1) return false

    const quest = acceptedQuests.value[questIndex]
    quest.status = 'available'
    quest.acceptedAt = undefined

    // Przenieś z powrotem do dostępnych
    availableQuests.value.push(quest)
    acceptedQuests.value.splice(questIndex, 1)
    questProgress.value.delete(questId)

    notifications.notifyEvent(
      t('tavern.quests.questAbandoned'),
      t('tavern.quests.abandonedQuest', { title: quest.title }),
      'departure',
      true
    )

    return true
  }

  // Inicjalizacja systemu questów
  const initializeQuestSystem = () => {
    availableQuests.value = generateQuests()
    
    notifications.notifyEvent(
      t('tavern.quests.systemReady'),
      t('tavern.quests.questsAvailable', { count: availableQuests.value.length }),
      'quest_available',
      false
    )
  }

  return {
    // Stan
    availableQuests: computed(() => availableQuests.value),
    acceptedQuests: computed(() => acceptedQuests.value),
    completedQuests: computed(() => completedQuests.value),
    playerLevel: computed(() => playerLevel.value),
    playerReputation: computed(() => playerReputation.value),

    // Metody
    acceptQuest,
    completeObjective,
    completeQuest,
    abandonQuest,
    meetsQuestRequirements,
    initializeQuestSystem
  }
}
