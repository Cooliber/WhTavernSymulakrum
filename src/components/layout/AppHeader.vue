<template>
  <header class="bg-wfrp-gray border-b border-wfrp-gray-light shadow-lg">
    <div class="px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Left section -->
        <div class="flex items-center space-x-4">
          <!-- Sidebar toggle (mobile) -->
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="$emit('toggleSidebar')"
            class="md:hidden"
          >
            <Bars3Icon class="w-5 h-5" />
          </WfrpButton>

          <!-- Logo and title -->
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gradient-to-br from-wfrp-gold to-wfrp-red rounded-lg flex items-center justify-center shadow-lg border border-wfrp-gold/30">
              <SigmarIcon icon="comet" size="sm" color="current" :glowing="true" class="text-wfrp-dark" />
            </div>
            <div class="hidden sm:block">
              <h1 class="text-lg font-medieval font-semibold text-wfrp-gold">
                {{ t('app.title') }}
              </h1>
              <p class="text-xs text-gray-400">
                {{ t('app.subtitle') }}
              </p>
            </div>
          </div>
        </div>

        <!-- Center section - Search -->
        <div class="flex-1 max-w-lg mx-8 hidden md:block">
          <div class="relative">
            <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('header.searchPlaceholder')"
              class="w-full pl-10 pr-4 py-2 bg-wfrp-dark border border-wfrp-gray-light rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
              @keyup.enter="handleSearch"
            />
          </div>
        </div>

        <!-- Right section -->
        <div class="flex items-center space-x-3">
          <!-- Connection status -->
          <div class="hidden md:flex items-center space-x-2 text-xs">
            <div
              :class="[
                'w-2 h-2 rounded-full',
                connectionStatus === 'connected' ? 'bg-green-400' :
                connectionStatus === 'connecting' ? 'bg-yellow-400 animate-pulse' :
                'bg-red-400'
              ]"
            ></div>
            <span class="text-gray-400">
              {{ connectionStatus === 'connected' ? t('footer.connected') :
                 connectionStatus === 'connecting' ? t('footer.connecting') :
                 t('footer.disconnected') }}
            </span>
          </div>

          <!-- Notifications -->
          <div class="relative">
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="toggleNotifications"
              class="relative"
            >
              <BellIcon class="w-5 h-5" />
              <span
                v-if="notificationCount > 0"
                class="absolute -top-1 -right-1 w-4 h-4 bg-wfrp-red text-white text-xs rounded-full flex items-center justify-center"
              >
                {{ notificationCount > 9 ? '9+' : notificationCount }}
              </span>
            </WfrpButton>
          </div>

          <!-- Theme toggle -->
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="toggleTheme"
            :title="isDark ? t('header.switchToLightMode') : t('header.switchToDarkMode')"
          >
            <SunIcon v-if="isDark" class="w-5 h-5" />
            <MoonIcon v-else class="w-5 h-5" />
          </WfrpButton>

          <!-- User menu -->
          <div class="relative" ref="userMenuRef">
            <WfrpButton
              variant="ghost"
              size="sm"
              @click="toggleUserMenu"
              class="flex items-center space-x-2"
            >
              <div class="w-6 h-6 bg-wfrp-gold rounded-full flex items-center justify-center">
                <span class="text-wfrp-dark text-xs font-semibold">
                  {{ userInitials }}
                </span>
              </div>
              <ChevronDownIcon class="w-4 h-4" />
            </WfrpButton>

            <!-- User dropdown menu -->
            <Transition
              enter-active-class="transition ease-out duration-200"
              enter-from-class="transform opacity-0 scale-95"
              enter-to-class="transform opacity-100 scale-100"
              leave-active-class="transition ease-in duration-75"
              leave-from-class="transform opacity-100 scale-100"
              leave-to-class="transform opacity-0 scale-95"
            >
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-48 bg-wfrp-gray border border-wfrp-gray-light rounded-lg shadow-lg z-50"
              >
                <div class="py-1">
                  <router-link
                    to="/profile"
                    class="block px-4 py-2 text-sm text-white hover:bg-wfrp-gray-light transition-colors"
                    @click="showUserMenu = false"
                  >
                    <UserIcon class="w-4 h-4 inline mr-2" />
                    {{ t('header.profile') }}
                  </router-link>
                  <router-link
                    to="/settings"
                    class="block px-4 py-2 text-sm text-white hover:bg-wfrp-gray-light transition-colors"
                    @click="showUserMenu = false"
                  >
                    <CogIcon class="w-4 h-4 inline mr-2" />
                    {{ t('header.settings') }}
                  </router-link>
                  <hr class="my-1 border-wfrp-gray-light" />
                  <button
                    @click="handleLogout"
                    class="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-wfrp-gray-light transition-colors"
                  >
                    <ArrowRightOnRectangleIcon class="w-4 h-4 inline mr-2" />
                    {{ t('header.signOut') }}
                  </button>
                </div>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUIStore } from '@/stores/ui'
import { useI18n } from '@/composables/useI18n'
import { useAuth } from '@/composables/useSupabase'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import SigmarIcon from '@/components/ui/SigmarIcon.vue'
import {
  Bars3Icon,
  MagnifyingGlassIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
  ChevronDownIcon,
  UserIcon,
  CogIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline'

defineEmits<{
  toggleSidebar: []
}>()

const router = useRouter()
const uiStore = useUIStore()
const { t } = useI18n()
const { connectionStatus } = useAuth()

// State
const searchQuery = ref('')
const showUserMenu = ref(false)
const showNotifications = ref(false)
const userMenuRef = ref<HTMLElement>()

// Computed
const isDark = computed(() => uiStore.isDark)
const notificationCount = computed(() => uiStore.notifications.length)
const userInitials = computed(() => {
  // TODO: Get from auth store
  return 'GM'
})

// Methods
const toggleTheme = () => {
  uiStore.toggleTheme()
}

const toggleUserMenu = () => {
  showUserMenu.value = !showUserMenu.value
  showNotifications.value = false
}

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value
  showUserMenu.value = false
}

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    // TODO: Implement search functionality
    console.log(t('console.searchingFor'), searchQuery.value)
  }
}

const handleLogout = () => {
  // TODO: Implement logout
  showUserMenu.value = false
  router.push('/auth')
}

// Click outside handler
const handleClickOutside = (event: MouseEvent) => {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target as Node)) {
    showUserMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
