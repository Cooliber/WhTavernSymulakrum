import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
  persistent?: boolean
  actions?: Array<{
    label: string
    action: () => void
    variant?: 'primary' | 'secondary'
  }>
}

export interface Modal {
  id: string
  component: any
  props?: Record<string, any>
  persistent?: boolean
}

export const useUIStore = defineStore('ui', () => {
  // State
  const theme = ref<'dark' | 'light'>('dark')
  const sidebarCollapsed = ref(false)
  const notifications = ref<Notification[]>([])
  const modals = ref<Modal[]>([])
  const loading = ref(false)
  const loadingMessage = ref('')

  // Computed
  const isDark = computed(() => theme.value === 'dark')
  const hasNotifications = computed(() => notifications.value.length > 0)
  const hasModals = computed(() => modals.value.length > 0)
  const activeModal = computed(() => modals.value[modals.value.length - 1])

  // Actions
  const setTheme = (newTheme: 'dark' | 'light') => {
    theme.value = newTheme
    localStorage.setItem('wfrp-theme', newTheme)
    
    // Update document class
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  const toggleTheme = () => {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  const setSidebarCollapsed = (collapsed: boolean) => {
    sidebarCollapsed.value = collapsed
  }

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  const setLoading = (isLoading: boolean, message = '') => {
    loading.value = isLoading
    loadingMessage.value = message
  }

  // Notification methods
  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newNotification: Notification = {
      id,
      duration: 5000,
      persistent: false,
      ...notification,
    }

    notifications.value.push(newNotification)

    // Auto-remove notification if not persistent
    if (!newNotification.persistent && newNotification.duration) {
      setTimeout(() => {
        removeNotification(id)
      }, newNotification.duration)
    }

    return id
  }

  const removeNotification = (id: string) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index > -1) {
      notifications.value.splice(index, 1)
    }
  }

  const clearNotifications = () => {
    notifications.value = []
  }

  // Convenience methods for different notification types
  const showSuccess = (title: string, message?: string, options?: Partial<Notification>) => {
    return addNotification({
      type: 'success',
      title,
      message,
      ...options,
    })
  }

  const showError = (title: string, message?: string, options?: Partial<Notification>) => {
    return addNotification({
      type: 'error',
      title,
      message,
      persistent: true, // Errors should be persistent by default
      ...options,
    })
  }

  const showWarning = (title: string, message?: string, options?: Partial<Notification>) => {
    return addNotification({
      type: 'warning',
      title,
      message,
      ...options,
    })
  }

  const showInfo = (title: string, message?: string, options?: Partial<Notification>) => {
    return addNotification({
      type: 'info',
      title,
      message,
      ...options,
    })
  }

  // Modal methods
  const openModal = (component: any, props?: Record<string, any>, options?: { persistent?: boolean }) => {
    const id = `modal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const modal: Modal = {
      id,
      component,
      props,
      persistent: options?.persistent || false,
    }

    modals.value.push(modal)
    return id
  }

  const closeModal = (id?: string) => {
    if (id) {
      const index = modals.value.findIndex(m => m.id === id)
      if (index > -1) {
        modals.value.splice(index, 1)
      }
    } else {
      // Close the topmost modal
      modals.value.pop()
    }
  }

  const closeAllModals = () => {
    modals.value = []
  }

  // Utility methods
  const confirm = (title: string, message?: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const modalId = openModal('ConfirmModal', {
        title,
        message,
        onConfirm: () => {
          closeModal(modalId)
          resolve(true)
        },
        onCancel: () => {
          closeModal(modalId)
          resolve(false)
        },
      })
    })
  }

  const prompt = (title: string, message?: string, defaultValue?: string): Promise<string | null> => {
    return new Promise((resolve) => {
      const modalId = openModal('PromptModal', {
        title,
        message,
        defaultValue,
        onConfirm: (value: string) => {
          closeModal(modalId)
          resolve(value)
        },
        onCancel: () => {
          closeModal(modalId)
          resolve(null)
        },
      })
    })
  }

  return {
    // State
    theme,
    sidebarCollapsed,
    notifications,
    modals,
    loading,
    loadingMessage,

    // Computed
    isDark,
    hasNotifications,
    hasModals,
    activeModal,

    // Actions
    setTheme,
    toggleTheme,
    setSidebarCollapsed,
    toggleSidebar,
    setLoading,

    // Notifications
    addNotification,
    removeNotification,
    clearNotifications,
    showSuccess,
    showError,
    showWarning,
    showInfo,

    // Modals
    openModal,
    closeModal,
    closeAllModals,

    // Utilities
    confirm,
    prompt,
  }
})
