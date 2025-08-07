import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUIStore } from '@/stores/ui'

interface ShortcutAction {
  key: string
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  action: () => void
  description: string
  category: string
}

export const useKeyboardShortcuts = () => {
  const router = useRouter()
  const uiStore = useUIStore()

  const shortcuts: ShortcutAction[] = [
    // Navigation shortcuts
    {
      key: 'h',
      ctrl: true,
      action: () => router.push('/'),
      description: 'Przejdź do panelu głównego',
      category: 'Nawigacja'
    },
    {
      key: 'g',
      ctrl: true,
      action: () => router.push('/generator'),
      description: 'Otwórz generator treści',
      category: 'Nawigacja'
    },
    {
      key: 'c',
      ctrl: true,
      shift: true,
      action: () => router.push('/chat'),
      description: 'Otwórz rozmowy z BN',
      category: 'Nawigacja'
    },
    {
      key: 'k',
      ctrl: true,
      action: () => router.push('/campaigns'),
      description: 'Zarządzaj kampaniami',
      category: 'Nawigacja'
    },
    {
      key: 'f',
      ctrl: true,
      action: () => router.push('/adventure-flow'),
      description: 'Otwórz planer przygód',
      category: 'Nawigacja'
    },
    {
      key: 'p',
      ctrl: true,
      action: () => router.push('/profile'),
      description: 'Otwórz profil',
      category: 'Nawigacja'
    },

    // UI shortcuts
    {
      key: 't',
      ctrl: true,
      action: () => uiStore.toggleTheme(),
      description: 'Przełącz motyw (jasny/ciemny)',
      category: 'Interfejs'
    },
    {
      key: 's',
      ctrl: true,
      action: () => uiStore.toggleSidebar(),
      description: 'Pokaż/ukryj sidebar',
      category: 'Interfejs'
    },
    {
      key: '/',
      ctrl: true,
      action: () => showShortcutsHelp(),
      description: 'Pokaż pomoc skrótów klawiszowych',
      category: 'Pomoc'
    },

    // Generator shortcuts
    {
      key: 'n',
      ctrl: true,
      action: () => {
        if (router.currentRoute.value.path === '/generator') {
          // Trigger new generation
          document.dispatchEvent(new CustomEvent('wfrp:new-generation'))
        } else {
          router.push('/generator')
        }
      },
      description: 'Nowa generacja (w generatorze)',
      category: 'Generator'
    },
    {
      key: 'r',
      ctrl: true,
      action: () => {
        if (router.currentRoute.value.path === '/generator') {
          // Trigger regeneration
          document.dispatchEvent(new CustomEvent('wfrp:regenerate'))
        }
      },
      description: 'Regeneruj ostatnią treść',
      category: 'Generator'
    },

    // Campaign shortcuts
    {
      key: 'n',
      ctrl: true,
      shift: true,
      action: () => {
        if (router.currentRoute.value.path === '/campaigns') {
          // Trigger new campaign
          document.dispatchEvent(new CustomEvent('wfrp:new-campaign'))
        } else {
          router.push('/campaigns')
        }
      },
      description: 'Nowa kampania',
      category: 'Kampanie'
    },

    // Quick actions
    {
      key: 'q',
      ctrl: true,
      action: () => showQuickActions(),
      description: 'Pokaż szybkie akcje',
      category: 'Akcje'
    },

    // Emergency
    {
      key: 'Escape',
      action: () => {
        // Close modals, overlays, etc.
        document.dispatchEvent(new CustomEvent('wfrp:escape'))
      },
      description: 'Zamknij modalne okna',
      category: 'Nawigacja'
    },

    // Enhanced Tavern shortcuts
    {
      key: '1',
      alt: true,
      action: () => {
        // Switch to tavern tab
        const event = new CustomEvent('tavern-tab-switch', { detail: 'tavern' })
        document.dispatchEvent(event)
      },
      description: 'Przełącz na zakładkę Karczma',
      category: 'Karczma'
    },
    {
      key: '2',
      alt: true,
      action: () => {
        // Switch to AGI chat tab
        const event = new CustomEvent('tavern-tab-switch', { detail: 'agi-chat' })
        document.dispatchEvent(event)
      },
      description: 'Przełącz na zakładkę AGI Chat',
      category: 'Karczma'
    },
    {
      key: '3',
      alt: true,
      action: () => {
        // Switch to trade tab
        const event = new CustomEvent('tavern-tab-switch', { detail: 'trade' })
        document.dispatchEvent(event)
      },
      description: 'Przełącz na zakładkę Handel',
      category: 'Karczma'
    },
    {
      key: '4',
      alt: true,
      action: () => {
        // Switch to recruitment tab
        const event = new CustomEvent('tavern-tab-switch', { detail: 'recruitment' })
        document.dispatchEvent(event)
      },
      description: 'Przełącz na zakładkę Rekrutacja',
      category: 'Karczma'
    }
  ]

  const handleKeyDown = (event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    if (event.target instanceof HTMLInputElement || 
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement ||
        (event.target as HTMLElement)?.contentEditable === 'true') {
      return
    }

    const matchingShortcut = shortcuts.find(shortcut => {
      return shortcut.key.toLowerCase() === event.key.toLowerCase() &&
             !!shortcut.ctrl === event.ctrlKey &&
             !!shortcut.alt === event.altKey &&
             !!shortcut.shift === event.shiftKey
    })

    if (matchingShortcut) {
      event.preventDefault()
      event.stopPropagation()
      matchingShortcut.action()
      
      // Show brief feedback
      showShortcutFeedback(matchingShortcut)
    }
  }

  const showShortcutFeedback = (shortcut: ShortcutAction) => {
    // Create temporary feedback element
    const feedback = document.createElement('div')
    feedback.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-wfrp-dark/90 text-wfrp-gold px-4 py-2 rounded-lg shadow-lg border border-wfrp-gold/30 text-sm font-medieval'
    feedback.textContent = shortcut.description
    
    document.body.appendChild(feedback)
    
    // Animate in
    feedback.style.opacity = '0'
    feedback.style.transform = 'translate(-50%, -20px) scale(0.9)'
    
    requestAnimationFrame(() => {
      feedback.style.transition = 'all 0.2s ease-out'
      feedback.style.opacity = '1'
      feedback.style.transform = 'translate(-50%, 0) scale(1)'
    })
    
    // Remove after delay
    setTimeout(() => {
      feedback.style.transition = 'all 0.2s ease-in'
      feedback.style.opacity = '0'
      feedback.style.transform = 'translate(-50%, -20px) scale(0.9)'
      
      setTimeout(() => {
        document.body.removeChild(feedback)
      }, 200)
    }, 2000)
  }

  const showShortcutsHelp = () => {
    // Dispatch event to show shortcuts modal
    document.dispatchEvent(new CustomEvent('wfrp:show-shortcuts-help', {
      detail: { shortcuts }
    }))
  }

  const showQuickActions = () => {
    // Dispatch event to show quick actions modal
    document.dispatchEvent(new CustomEvent('wfrp:show-quick-actions'))
  }

  const getShortcutString = (shortcut: ShortcutAction) => {
    const parts = []
    if (shortcut.ctrl) parts.push('Ctrl')
    if (shortcut.alt) parts.push('Alt')
    if (shortcut.shift) parts.push('Shift')
    parts.push(shortcut.key.toUpperCase())
    return parts.join(' + ')
  }

  const getShortcutsByCategory = () => {
    const categories: Record<string, ShortcutAction[]> = {}
    shortcuts.forEach(shortcut => {
      if (!categories[shortcut.category]) {
        categories[shortcut.category] = []
      }
      categories[shortcut.category].push(shortcut)
    })
    return categories
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeyDown)
  })

  return {
    shortcuts,
    getShortcutString,
    getShortcutsByCategory,
    showShortcutsHelp,
    showQuickActions,
  }
}
