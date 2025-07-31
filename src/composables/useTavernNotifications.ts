// =====================================================
// SYSTEM POWIADOMIEŃ TAWERNY
// Warhammer Fantasy GM Assistant - Notifications & Alerts
// =====================================================

import { ref, computed } from 'vue'
import { useI18n } from './useI18n'
import { useTavernPerformance } from '@/utils/tavernPerformanceOptimizer'

interface TavernNotification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error' | 'event' | 'rumor' | 'dialogue'
  title: string
  message: string
  icon?: string
  duration?: number // w milisekundach, 0 = nie znika automatycznie
  timestamp: Date
  isRead: boolean
  actions?: Array<{
    label: string
    action: () => void
    variant?: 'primary' | 'secondary' | 'danger'
  }>
  metadata?: any
}

interface NotificationSound {
  id: string
  url: string
  volume: number
}

export const useTavernNotifications = () => {
  const { t } = useI18n()
  const { throttle, createVirtualScroller } = useTavernPerformance()

  // Stan powiadomień
  const notifications = ref<TavernNotification[]>([])
  const soundEnabled = ref(true)
  const maxNotifications = ref(10)
  const defaultDuration = ref(5000) // 5 sekund

  // Dźwięki powiadomień
  const notificationSounds: Record<string, NotificationSound> = {
    info: { id: 'info', url: '/sounds/notification-info.mp3', volume: 0.3 },
    success: { id: 'success', url: '/sounds/notification-success.mp3', volume: 0.4 },
    warning: { id: 'warning', url: '/sounds/notification-warning.mp3', volume: 0.5 },
    error: { id: 'error', url: '/sounds/notification-error.mp3', volume: 0.6 },
    event: { id: 'event', url: '/sounds/tavern-bell.mp3', volume: 0.4 },
    rumor: { id: 'rumor', url: '/sounds/whisper.mp3', volume: 0.3 },
    dialogue: { id: 'dialogue', url: '/sounds/conversation.mp3', volume: 0.2 }
  }

  // Computed properties
  const unreadCount = computed(() => 
    notifications.value.filter(n => !n.isRead).length
  )

  const recentNotifications = computed(() => 
    notifications.value
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 5)
  )

  const hasUnread = computed(() => unreadCount.value > 0)

  // Generowanie unikalnego ID
  const generateId = (): string => {
    return `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  // Odtwarzanie dźwięku powiadomienia (z throttle)
  const playNotificationSound = throttle(async (type: string) => {
    if (!soundEnabled.value) return

    const sound = notificationSounds[type]
    if (!sound) return

    try {
      // Symulacja odtwarzania dźwięku
      console.log(`🔊 Powiadomienie: ${sound.id} (${sound.volume})`)

      // W prawdziwej aplikacji:
      // const audio = new Audio(sound.url)
      // audio.volume = sound.volume
      // await audio.play()
    } catch (error) {
      console.warn('Nie można odtworzyć dźwięku powiadomienia:', error)
    }
  }, 500) // Throttle na 500ms

  // Dodawanie nowego powiadomienia
  const addNotification = (notification: Omit<TavernNotification, 'id' | 'timestamp' | 'isRead'>): string => {
    const id = generateId()
    
    const newNotification: TavernNotification = {
      id,
      timestamp: new Date(),
      isRead: false,
      duration: notification.duration ?? defaultDuration.value,
      ...notification
    }

    // Dodaj na początek listy
    notifications.value.unshift(newNotification)

    // Ogranicz liczbę powiadomień
    if (notifications.value.length > maxNotifications.value) {
      notifications.value = notifications.value.slice(0, maxNotifications.value)
    }

    // Odtwórz dźwięk
    playNotificationSound(notification.type)

    // Automatyczne usunięcie po określonym czasie
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id)
      }, newNotification.duration)
    }

    console.log(`📢 Nowe powiadomienie: ${notification.title}`)
    return id
  }

  // Usuwanie powiadomienia
  const removeNotification = (id: string) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index !== -1) {
      notifications.value.splice(index, 1)
    }
  }

  // Oznaczanie jako przeczytane
  const markAsRead = (id: string) => {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.isRead = true
    }
  }

  // Oznaczanie wszystkich jako przeczytane
  const markAllAsRead = () => {
    notifications.value.forEach(n => n.isRead = true)
  }

  // Czyszczenie wszystkich powiadomień
  const clearAll = () => {
    notifications.value = []
  }

  // Czyszczenie przeczytanych powiadomień
  const clearRead = () => {
    notifications.value = notifications.value.filter(n => !n.isRead)
  }

  // SPECJALNE POWIADOMIENIA DLA TAWERNY

  // Powiadomienie o nowym NPC
  const notifyNewNPC = (npcName: string, npcRace: string, npcCareer: string) => {
    return addNotification({
      type: 'info',
      title: t('tavern.notifications.newNPC.title'),
      message: t('tavern.notifications.newNPC.message', { name: npcName, race: npcRace, career: npcCareer }),
      icon: '👤',
      actions: [
        {
          label: t('tavern.notifications.newNPC.talkAction'),
          action: () => {
            // Logika rozpoczęcia rozmowy z NPC
            console.log(`Rozpoczynanie rozmowy z ${npcName}`)
          },
          variant: 'primary'
        }
      ],
      metadata: { npcName, npcRace, npcCareer }
    })
  }

  // Powiadomienie o nowej plotce
  const notifyNewRumor = (rumorContent: string, sourceNpc?: string, category?: string) => {
    return addNotification({
      type: 'rumor',
      title: t('tavern.notifications.newRumor.title'),
      message: rumorContent.length > 100 ? rumorContent.substring(0, 100) + '...' : rumorContent,
      icon: '🗣️',
      duration: 8000, // Dłużej dla plotek
      actions: [
        {
          label: t('tavern.notifications.newRumor.investigateAction'),
          action: () => {
            console.log('Badanie plotki:', rumorContent)
          },
          variant: 'secondary'
        }
      ],
      metadata: { rumorContent, sourceNpc, category }
    })
  }

  // Powiadomienie o wydarzeniu
  const notifyEvent = (eventTitle: string, eventDescription: string, eventType: string, requiresAction: boolean = false) => {
    return addNotification({
      type: 'event',
      title: eventTitle,
      message: eventDescription,
      icon: getEventIcon(eventType),
      duration: requiresAction ? 0 : 6000, // Nie znika jeśli wymaga akcji
      actions: requiresAction ? [
        {
          label: t('tavern.notifications.event.respondAction'),
          action: () => {
            console.log('Reagowanie na wydarzenie:', eventTitle)
          },
          variant: 'primary'
        },
        {
          label: t('tavern.notifications.event.ignoreAction'),
          action: () => {
            console.log('Ignorowanie wydarzenia:', eventTitle)
          },
          variant: 'secondary'
        }
      ] : undefined,
      metadata: { eventType, requiresAction }
    })
  }

  // Powiadomienie o wyzwaniu do mini-gry
  const notifyGameChallenge = (npcName: string, gameType: string, stakes: any) => {
    return addNotification({
      type: 'info',
      title: t('tavern.notifications.gameChallenge.title'),
      message: t('tavern.notifications.gameChallenge.message', { npc: npcName, game: gameType }),
      icon: getGameIcon(gameType),
      duration: 0, // Nie znika automatycznie
      actions: [
        {
          label: t('tavern.notifications.gameChallenge.acceptAction'),
          action: () => {
            console.log(`Akceptowanie wyzwania ${gameType} od ${npcName}`)
          },
          variant: 'primary'
        },
        {
          label: t('tavern.notifications.gameChallenge.declineAction'),
          action: () => {
            console.log(`Odrzucanie wyzwania od ${npcName}`)
          },
          variant: 'secondary'
        }
      ],
      metadata: { npcName, gameType, stakes }
    })
  }

  // Powiadomienie o zmianie atmosfery
  const notifyAtmosphereChange = (oldAtmosphere: any, newAtmosphere: any) => {
    return addNotification({
      type: 'info',
      title: t('tavern.notifications.atmosphereChange.title'),
      message: t('tavern.notifications.atmosphereChange.message', { 
        mood: newAtmosphere.mood,
        crowd: newAtmosphere.crowdLevel 
      }),
      icon: '🌟',
      duration: 4000,
      metadata: { oldAtmosphere, newAtmosphere }
    })
  }

  // Powiadomienie o błędzie systemu
  const notifySystemError = (errorMessage: string, context?: string) => {
    return addNotification({
      type: 'error',
      title: t('tavern.notifications.systemError.title'),
      message: errorMessage,
      icon: '⚠️',
      duration: 0, // Nie znika automatycznie
      actions: [
        {
          label: t('tavern.notifications.systemError.retryAction'),
          action: () => {
            console.log('Ponowna próba po błędzie:', context)
          },
          variant: 'primary'
        }
      ],
      metadata: { context }
    })
  }

  // Powiadomienie o sukcesie
  const notifySuccess = (message: string, details?: string) => {
    return addNotification({
      type: 'success',
      title: t('tavern.notifications.success.title'),
      message,
      icon: '✅',
      duration: 3000,
      metadata: { details }
    })
  }

  // Pomocnicze funkcje dla ikon
  const getEventIcon = (eventType: string): string => {
    const icons: Record<string, string> = {
      brawl: '👊',
      music_performance: '🎵',
      storytelling: '📖',
      merchant_arrival: '🛒',
      news_announcement: '📢',
      celebration: '🎉',
      argument: '💬',
      theft: '🕵️'
    }
    return icons[eventType] || '📅'
  }

  const getGameIcon = (gameType: string): string => {
    const icons: Record<string, string> = {
      dice: '🎲',
      cards: '🃏',
      drinking_contest: '🍺',
      arm_wrestling: '💪',
      storytelling: '📚',
      riddles: '🧩'
    }
    return icons[gameType] || '🎮'
  }

  // Przełączanie dźwięków
  const toggleSound = () => {
    soundEnabled.value = !soundEnabled.value
  }

  // Ustawienia powiadomień
  const updateSettings = (settings: {
    soundEnabled?: boolean
    maxNotifications?: number
    defaultDuration?: number
  }) => {
    if (settings.soundEnabled !== undefined) {
      soundEnabled.value = settings.soundEnabled
    }
    if (settings.maxNotifications !== undefined) {
      maxNotifications.value = settings.maxNotifications
    }
    if (settings.defaultDuration !== undefined) {
      defaultDuration.value = settings.defaultDuration
    }
  }

  return {
    // Stan
    notifications: computed(() => notifications.value),
    unreadCount,
    recentNotifications,
    hasUnread,
    soundEnabled: computed(() => soundEnabled.value),

    // Metody podstawowe
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    clearRead,

    // Metody specjalne dla tawerny
    notifyNewNPC,
    notifyNewRumor,
    notifyEvent,
    notifyGameChallenge,
    notifyAtmosphereChange,
    notifySystemError,
    notifySuccess,

    // Ustawienia
    toggleSound,
    updateSettings,
    playNotificationSound
  }
}
