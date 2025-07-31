<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      <TransitionGroup
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-x-full scale-95"
        enter-to-class="opacity-100 translate-x-0 scale-100"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-x-0 scale-100"
        leave-to-class="opacity-0 translate-x-full scale-95"
        move-class="transition-transform duration-200"
      >
        <div
          v-for="notification in notifications"
          :key="notification.id"
          :class="[
            'relative overflow-hidden rounded-lg shadow-lg border backdrop-blur-sm',
            'p-4 cursor-pointer group',
            getNotificationClasses(notification.type)
          ]"
          @click="removeNotification(notification.id)"
        >
          <!-- Background pattern -->
          <div class="absolute inset-0 opacity-5">
            <SigmarIcon 
              icon="comet" 
              size="2xl" 
              color="current" 
              class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            />
          </div>
          
          <!-- Progress bar -->
          <div 
            v-if="notification.duration"
            class="absolute bottom-0 left-0 h-1 bg-current opacity-30 transition-all ease-linear"
            :style="{ 
              width: `${getProgress(notification)}%`,
              animationDuration: `${notification.duration}ms`
            }"
          ></div>
          
          <!-- Content -->
          <div class="relative z-10 flex items-start space-x-3">
            <!-- Icon -->
            <div class="flex-shrink-0 mt-0.5">
              <SigmarIcon 
                :icon="getNotificationIcon(notification.type)"
                size="sm"
                :color="getIconColor(notification.type)"
                :glowing="notification.type === 'success'"
                :spinning="notification.type === 'loading'"
              />
            </div>
            
            <!-- Text content -->
            <div class="flex-1 min-w-0">
              <h4 class="font-medieval font-semibold text-sm mb-1">
                {{ notification.title }}
              </h4>
              <p v-if="notification.message" class="text-sm opacity-90">
                {{ notification.message }}
              </p>
              
              <!-- Action buttons -->
              <div v-if="notification.actions" class="mt-3 flex space-x-2">
                <button
                  v-for="action in notification.actions"
                  :key="action.label"
                  @click.stop="handleAction(action, notification.id)"
                  class="px-3 py-1 text-xs rounded border border-current/30 hover:bg-current/10 transition-colors"
                >
                  {{ action.label }}
                </button>
              </div>
            </div>
            
            <!-- Close button -->
            <button
              @click.stop="removeNotification(notification.id)"
              class="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-current/10 rounded"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface NotificationAction {
  label: string
  action: () => void
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info' | 'loading'
  title: string
  message?: string
  duration?: number
  actions?: NotificationAction[]
  createdAt: number
}

const notifications = ref<Notification[]>([])

const getNotificationClasses = (type: string) => {
  const classes = {
    success: 'bg-green-900/90 border-green-500/50 text-green-100',
    error: 'bg-red-900/90 border-red-500/50 text-red-100',
    warning: 'bg-yellow-900/90 border-yellow-500/50 text-yellow-100',
    info: 'bg-blue-900/90 border-blue-500/50 text-blue-100',
    loading: 'bg-wfrp-dark/90 border-wfrp-gold/50 text-wfrp-gold',
  }
  return classes[type] || classes.info
}

const getNotificationIcon = (type: string) => {
  const icons = {
    success: 'comet',
    error: 'hammer',
    warning: 'eagle',
    info: 'comet',
    loading: 'comet',
  }
  return icons[type] || 'comet'
}

const getIconColor = (type: string) => {
  const colors = {
    success: 'gold',
    error: 'red',
    warning: 'gold',
    info: 'blue',
    loading: 'gold',
  }
  return colors[type] || 'current'
}

const getProgress = (notification: Notification) => {
  if (!notification.duration) return 0
  const elapsed = Date.now() - notification.createdAt
  return Math.max(0, 100 - (elapsed / notification.duration) * 100)
}

const addNotification = (notification: Omit<Notification, 'id' | 'createdAt'>) => {
  const id = Math.random().toString(36).substr(2, 9)
  const newNotification: Notification = {
    ...notification,
    id,
    createdAt: Date.now(),
  }
  
  notifications.value.unshift(newNotification)
  
  // Auto remove after duration
  if (notification.duration) {
    setTimeout(() => {
      removeNotification(id)
    }, notification.duration)
  }
  
  return id
}

const removeNotification = (id: string) => {
  const index = notifications.value.findIndex(n => n.id === id)
  if (index > -1) {
    notifications.value.splice(index, 1)
  }
}

const handleAction = (action: NotificationAction, notificationId: string) => {
  action.action()
  removeNotification(notificationId)
}

// Cleanup on unmount
onUnmounted(() => {
  notifications.value = []
})

// Expose methods for external use
defineExpose({
  addNotification,
  removeNotification,
  success: (title: string, message?: string, duration = 5000) => 
    addNotification({ type: 'success', title, message, duration }),
  error: (title: string, message?: string, duration = 8000) => 
    addNotification({ type: 'error', title, message, duration }),
  warning: (title: string, message?: string, duration = 6000) => 
    addNotification({ type: 'warning', title, message, duration }),
  info: (title: string, message?: string, duration = 5000) => 
    addNotification({ type: 'info', title, message, duration }),
  loading: (title: string, message?: string) => 
    addNotification({ type: 'loading', title, message }),
})
</script>

<style scoped>
@keyframes progress {
  from { width: 100%; }
  to { width: 0%; }
}
</style>
