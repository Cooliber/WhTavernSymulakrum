<template>
  <div class="tavern-notification-center">
    <!-- Notification Bell/Icon -->
    <div class="relative">
      <button
        @click="togglePanel"
        class="notification-trigger relative p-2 rounded-lg bg-wfrp-gray/50 hover:bg-wfrp-gray/70 transition-colors"
        :class="{ 'animate-pulse': hasUnread }"
      >
        <BellIcon class="w-6 h-6 text-wfrp-gold" />
        
        <!-- Unread Badge -->
        <div
          v-if="hasUnread"
          class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold animate-bounce"
        >
          {{ unreadCount > 9 ? '9+' : unreadCount }}
        </div>
      </button>

      <!-- Notification Panel -->
      <Transition
        enter-active-class="transition ease-out duration-200"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition ease-in duration-150"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="showPanel"
          class="notification-panel absolute right-0 top-12 w-96 max-h-96 bg-wfrp-dark border border-wfrp-gray-light rounded-lg shadow-2xl z-50 overflow-hidden"
        >
          <!-- Header -->
          <div class="bg-wfrp-gray border-b border-wfrp-gray-light p-4">
            <div class="flex items-center justify-between">
              <h3 class="font-semibold text-wfrp-gold">
                {{ t('tavern.notifications.title') }}
              </h3>
              <div class="flex items-center space-x-2">
                <button
                  @click="toggleSound"
                  class="p-1 rounded hover:bg-wfrp-gray-light/20 transition-colors"
                  :title="soundEnabled ? t('tavern.notifications.muteSound') : t('tavern.notifications.enableSound')"
                >
                  <SpeakerWaveIcon v-if="soundEnabled" class="w-4 h-4 text-gray-400" />
                  <SpeakerXMarkIcon v-else class="w-4 h-4 text-red-400" />
                </button>
                <button
                  v-if="hasUnread"
                  @click="markAllAsRead"
                  class="text-xs text-wfrp-gold hover:text-yellow-300 transition-colors"
                >
                  {{ t('tavern.notifications.markAllRead') }}
                </button>
                <button
                  @click="clearAll"
                  class="text-xs text-gray-400 hover:text-red-400 transition-colors"
                >
                  {{ t('tavern.notifications.clearAll') }}
                </button>
              </div>
            </div>
          </div>

          <!-- Notifications List -->
          <div class="notifications-list max-h-80 overflow-y-auto">
            <div v-if="notifications.length === 0" class="p-6 text-center text-gray-400">
              <BellSlashIcon class="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>{{ t('tavern.notifications.noNotifications') }}</p>
            </div>

            <div
              v-for="notification in notifications"
              :key="notification.id"
              class="notification-item border-b border-wfrp-gray-light/30 p-4 hover:bg-wfrp-gray/20 transition-colors"
              :class="{
                'bg-wfrp-gray/10': !notification.isRead,
                'opacity-70': notification.isRead
              }"
            >
              <div class="flex items-start space-x-3">
                <!-- Icon -->
                <div class="flex-shrink-0">
                  <div
                    class="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                    :class="getNotificationIconClass(notification.type)"
                  >
                    <span v-if="notification.icon">{{ notification.icon }}</span>
                    <component
                      v-else
                      :is="getNotificationIcon(notification.type)"
                      class="w-4 h-4"
                    />
                  </div>
                </div>

                <!-- Content -->
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between">
                    <h4 class="text-sm font-medium text-white truncate">
                      {{ notification.title }}
                    </h4>
                    <div class="flex items-center space-x-1 ml-2">
                      <span class="text-xs text-gray-400">
                        {{ formatTime(notification.timestamp) }}
                      </span>
                      <button
                        @click="removeNotification(notification.id)"
                        class="text-gray-400 hover:text-red-400 transition-colors"
                      >
                        <XMarkIcon class="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <p class="text-sm text-gray-300 mt-1 line-clamp-2">
                    {{ notification.message }}
                  </p>

                  <!-- Actions -->
                  <div v-if="notification.actions && notification.actions.length > 0" class="mt-3 flex flex-wrap gap-2">
                    <button
                      v-for="action in notification.actions"
                      :key="action.label"
                      @click="handleAction(action, notification)"
                      class="text-xs px-2 py-1 rounded transition-colors"
                      :class="getActionButtonClass(action.variant)"
                    >
                      {{ action.label }}
                    </button>
                  </div>

                  <!-- Mark as read button -->
                  <button
                    v-if="!notification.isRead"
                    @click="markAsRead(notification.id)"
                    class="text-xs text-wfrp-gold hover:text-yellow-300 mt-2 transition-colors"
                  >
                    {{ t('tavern.notifications.markRead') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Toast Notifications (for new notifications) -->
    <Teleport to="body">
      <div class="toast-container fixed top-4 right-4 z-50 space-y-2">
        <TransitionGroup
          enter-active-class="transition ease-out duration-300"
          enter-from-class="opacity-0 translate-x-full"
          enter-to-class="opacity-100 translate-x-0"
          leave-active-class="transition ease-in duration-200"
          leave-from-class="opacity-100 translate-x-0"
          leave-to-class="opacity-0 translate-x-full"
        >
          <div
            v-for="toast in toastNotifications"
            :key="toast.id"
            class="toast-notification bg-wfrp-dark border border-wfrp-gray-light rounded-lg shadow-lg p-4 max-w-sm"
            :class="getToastClass(toast.type)"
          >
            <div class="flex items-start space-x-3">
              <div
                class="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs"
                :class="getNotificationIconClass(toast.type)"
              >
                <span v-if="toast.icon">{{ toast.icon }}</span>
                <component
                  v-else
                  :is="getNotificationIcon(toast.type)"
                  class="w-3 h-3"
                />
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="text-sm font-medium text-white">{{ toast.title }}</h4>
                <p class="text-sm text-gray-300 mt-1">{{ toast.message }}</p>
              </div>
              <button
                @click="removeToast(toast.id)"
                class="text-gray-400 hover:text-white transition-colors"
              >
                <XMarkIcon class="w-4 h-4" />
              </button>
            </div>
          </div>
        </TransitionGroup>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useTavernNotifications } from '@/composables/useTavernNotifications'
import {
  BellIcon,
  BellSlashIcon,
  XMarkIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ExclamationCircleIcon,
  CalendarIcon,
  ChatBubbleLeftIcon
} from '@heroicons/vue/24/outline'

const { t } = useI18n()
const notifications = useTavernNotifications()

// Stan komponentu
const showPanel = ref(false)
const toastNotifications = ref<any[]>([])

// Computed properties
const hasUnread = computed(() => notifications.hasUnread.value)
const unreadCount = computed(() => notifications.unreadCount.value)
const soundEnabled = computed(() => notifications.soundEnabled.value)

// Metody
const togglePanel = () => {
  showPanel.value = !showPanel.value
}

const toggleSound = () => {
  notifications.toggleSound()
}

const markAsRead = (id: string) => {
  notifications.markAsRead(id)
}

const markAllAsRead = () => {
  notifications.markAllAsRead()
}

const removeNotification = (id: string) => {
  notifications.removeNotification(id)
}

const clearAll = () => {
  notifications.clearAll()
  showPanel.value = false
}

const handleAction = (action: any, notification: any) => {
  action.action()
  markAsRead(notification.id)
}

const removeToast = (id: string) => {
  const index = toastNotifications.value.findIndex(t => t.id === id)
  if (index !== -1) {
    toastNotifications.value.splice(index, 1)
  }
}

// Styling helpers
const getNotificationIconClass = (type: string) => {
  const classes = {
    info: 'bg-blue-500/20 text-blue-400',
    success: 'bg-green-500/20 text-green-400',
    warning: 'bg-yellow-500/20 text-yellow-400',
    error: 'bg-red-500/20 text-red-400',
    event: 'bg-purple-500/20 text-purple-400',
    rumor: 'bg-orange-500/20 text-orange-400',
    dialogue: 'bg-cyan-500/20 text-cyan-400'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const getNotificationIcon = (type: string) => {
  const icons = {
    info: InformationCircleIcon,
    success: CheckCircleIcon,
    warning: ExclamationTriangleIcon,
    error: ExclamationCircleIcon,
    event: CalendarIcon,
    rumor: ChatBubbleLeftIcon,
    dialogue: ChatBubbleLeftIcon
  }
  return icons[type as keyof typeof icons] || InformationCircleIcon
}

const getActionButtonClass = (variant?: string) => {
  const classes = {
    primary: 'bg-wfrp-gold text-wfrp-dark hover:bg-yellow-300',
    secondary: 'bg-wfrp-gray text-white hover:bg-wfrp-gray-light',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  }
  return classes[variant as keyof typeof classes] || classes.secondary
}

const getToastClass = (type: string) => {
  const classes = {
    info: 'border-blue-500/50',
    success: 'border-green-500/50',
    warning: 'border-yellow-500/50',
    error: 'border-red-500/50',
    event: 'border-purple-500/50',
    rumor: 'border-orange-500/50',
    dialogue: 'border-cyan-500/50'
  }
  return classes[type as keyof typeof classes] || classes.info
}

const formatTime = (timestamp: Date) => {
  const now = new Date()
  const diff = now.getTime() - timestamp.getTime()
  const minutes = Math.floor(diff / 60000)
  
  if (minutes < 1) return t('tavern.notifications.justNow')
  if (minutes < 60) return t('tavern.notifications.minutesAgo', { minutes })
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t('tavern.notifications.hoursAgo', { hours })
  
  return timestamp.toLocaleDateString('pl-PL', { 
    day: '2-digit', 
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Obserwowanie nowych powiadomień dla toast
watch(() => notifications.notifications.value, (newNotifications, oldNotifications) => {
  if (oldNotifications && newNotifications.length > oldNotifications.length) {
    // Nowe powiadomienie zostało dodane
    const newNotification = newNotifications[0] // Najnowsze jest pierwsze
    
    // Dodaj do toast tylko jeśli panel nie jest otwarty
    if (!showPanel.value) {
      toastNotifications.value.unshift(newNotification)
      
      // Automatyczne usunięcie toast po czasie
      if (newNotification.duration && newNotification.duration > 0) {
        setTimeout(() => {
          removeToast(newNotification.id)
        }, newNotification.duration)
      }
    }
  }
}, { deep: true })

// Zamknij panel przy kliknięciu poza nim
onMounted(() => {
  document.addEventListener('click', (event) => {
    const target = event.target as Element
    if (!target.closest('.tavern-notification-center')) {
      showPanel.value = false
    }
  })
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.notification-panel {
  backdrop-filter: blur(8px);
}

.toast-notification {
  backdrop-filter: blur(8px);
}

.notifications-list::-webkit-scrollbar {
  width: 4px;
}

.notifications-list::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.1);
}

.notifications-list::-webkit-scrollbar-thumb {
  background: rgba(255, 215, 0, 0.3);
  border-radius: 2px;
}

.notifications-list::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 215, 0, 0.5);
}
</style>
