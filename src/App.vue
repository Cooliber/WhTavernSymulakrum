<template>
  <div id="app" class="min-h-screen bg-wfrp-dark text-white">
    <!-- Background pattern -->
    <div class="fixed inset-0 bg-parchment opacity-5 pointer-events-none"></div>
    
    <!-- Main layout -->
    <div class="relative z-10 flex min-h-screen">
      <!-- Sidebar -->
      <AppSidebar
        v-if="showSidebar"
        :is-collapsed="sidebarCollapsed"
        @toggle="toggleSidebar"
      />
      
      <!-- Main content area -->
      <div class="flex-1 flex flex-col">
        <!-- Header -->
        <AppHeader
          v-if="showHeader"
          @toggle-sidebar="toggleSidebar"
          :sidebar-collapsed="sidebarCollapsed"
        />
        
        <!-- Page content -->
        <main class="flex-1 overflow-hidden">
          <RouterView />
        </main>
        
        <!-- Footer -->
        <AppFooter v-if="showFooter" />
      </div>
    </div>

    <!-- Global modals and notifications -->
    <WfrpNotification ref="notificationSystem" />
    <ShortcutsHelpModal ref="shortcutsModal" />

    <div id="modal-root"></div>
    <div id="notification-root"></div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import { useKeyboardShortcuts } from '@/composables/useKeyboardShortcuts'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import WfrpNotification from '@/components/ui/WfrpNotification.vue'
import ShortcutsHelpModal from '@/components/ui/ShortcutsHelpModal.vue'
import PageTransition from '@/components/ui/PageTransition.vue'

const route = useRoute()
const uiStore = useUIStore()

// Initialize keyboard shortcuts
useKeyboardShortcuts()

// Sidebar state
const sidebarCollapsed = ref(false)

// Computed properties for layout visibility
const showSidebar = computed(() => {
  return route.name !== 'Auth'
})

const showHeader = computed(() => {
  return route.name !== 'Auth'
})

const showFooter = computed(() => {
  return route.name !== 'Auth'
})

// Methods
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const getTransitionName = (route: any) => {
  // Different transitions for different route types
  if (route.name === 'Auth') {
    return 'fade'
  }
  return 'slide-fade'
}

// Initialize app
onMounted(() => {
  // Set initial theme
  const savedTheme = localStorage.getItem('wfrp-theme') || 'dark'
  uiStore.setTheme(savedTheme as 'dark' | 'light')

  // Set document language to Polish
  document.documentElement.lang = 'pl'

  // Handle responsive sidebar
  const handleResize = () => {
    if (window.innerWidth < 768) {
      sidebarCollapsed.value = true
    }
  }

  window.addEventListener('resize', handleResize)
  handleResize() // Initial check
})
</script>

<style scoped>
/* Page transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s ease-in;
}

.slide-fade-enter-from {
  transform: translateX(20px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateX(-20px);
  opacity: 0;
}

/* Background pattern */
.bg-parchment {
  background-image: 
    radial-gradient(circle at 25% 25%, rgba(255, 215, 0, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 75% 75%, rgba(139, 0, 0, 0.1) 0%, transparent 50%),
    linear-gradient(45deg, transparent 49%, rgba(255, 255, 255, 0.02) 50%, transparent 51%);
  background-size: 100px 100px, 80px 80px, 20px 20px;
}

/* Scrollbar styling */
:deep(::-webkit-scrollbar) {
  width: 8px;
}

:deep(::-webkit-scrollbar-track) {
  background: var(--wfrp-surface);
}

:deep(::-webkit-scrollbar-thumb) {
  background: var(--wfrp-primary);
  border-radius: 4px;
}

:deep(::-webkit-scrollbar-thumb:hover) {
  background: #a52a2a;
}
</style>
