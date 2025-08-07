<template>
  <Teleport to="body">
    <div class="notification-system">
      <TransitionGroup
        name="notification"
        tag="div"
        class="notification-container"
        :class="positionClasses"
      >
        <div
          v-for="notification in notifications"
          :key="notification.id"
          class="notification"
          :class="[
            getNotificationClasses(notification),
            { 'notification-dismissible': notification.dismissible }
          ]"
          :role="notification.type === 'error' ? 'alert' : 'status'"
          :aria-live="notification.type === 'error' ? 'assertive' : 'polite'"
        >
          <!-- Progress Bar -->
          <div
            v-if="notification.duration && notification.duration > 0"
            class="notification-progress"
            :style="{ animationDuration: `${notification.duration}ms` }"
          ></div>

          <!-- Icon -->
          <div class="notification-icon">
            <component
              :is="getNotificationIcon(notification.type)"
              class="w-5 h-5"
            />
          </div>

          <!-- Content -->
          <div class="notification-content">
            <!-- Title -->
            <div v-if="notification.title" class="notification-title">
              {{ notification.title }}
            </div>

            <!-- Message -->
            <div class="notification-message">
              {{ notification.message }}
            </div>

            <!-- Actions -->
            <div v-if="notification.actions && notification.actions.length > 0" class="notification-actions">
              <button
                v-for="action in notification.actions"
                :key="action.id"
                @click="handleAction(notification, action)"
                class="notification-action"
                :class="action.variant || 'primary'"
              >
                {{ action.label }}
              </button>
            </div>
          </div>

          <!-- Dismiss Button -->
          <button
            v-if="notification.dismissible"
            @click="dismiss(notification.id)"
            class="notification-dismiss"
            :aria-label="t('notifications.dismiss')"
          >
            <XMarkIcon class="w-4 h-4" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
  SparklesIcon
} from '@heroicons/vue/24/outline'

// Types
interface NotificationAction {
  id: string
  label: string
  variant?: 'primary' | 'secondary' | 'danger'
  handler: () => void
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info' | 'warhammer'
  title?: string
  message: string
  duration?: number
  dismissible?: boolean
  actions?: NotificationAction[]
  persistent?: boolean
}

// Props
interface Props {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center'
  maxNotifications?: number
}

const props = withDefaults(defineProps<Props>(), {
  position: 'top-right',
  maxNotifications: 5
})

// Composables
const { t } = useI18n()

// State
const notifications = ref<Notification[]>([])
const timeouts = ref<Map<string, number>>(new Map())

// Computed
const positionClasses = computed(() => {
  const positions = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  }
  return positions[props.position]
})

// Methods
const show = (notification: Omit<Notification, 'id'>) => {
  const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  
  const newNotification: Notification = {
    id,
    dismissible: true,
    duration: 5000,
    ...notification
  }

  // Remove oldest notification if at max capacity
  if (notifications.value.length >= props.maxNotifications) {
    const oldest = notifications.value[0]
    dismiss(oldest.id)
  }

  notifications.value.push(newNotification)

  // Auto-dismiss if duration is set
  if (newNotification.duration && newNotification.duration > 0 && !newNotification.persistent) {
    const timeoutId = setTimeout(() => {
      dismiss(id)
    }, newNotification.duration)
    
    timeouts.value.set(id, timeoutId)
  }

  return id
}

const dismiss = (id: string) => {
  const index = notifications.value.findIndex(n => n.id === id)
  if (index > -1) {
    notifications.value.splice(index, 1)
    
    // Clear timeout
    const timeoutId = timeouts.value.get(id)
    if (timeoutId) {
      clearTimeout(timeoutId)
      timeouts.value.delete(id)
    }
  }
}

const dismissAll = () => {
  notifications.value.forEach(notification => {
    dismiss(notification.id)
  })
}

const handleAction = (notification: Notification, action: NotificationAction) => {
  action.handler()
  
  // Dismiss notification after action unless it's persistent
  if (!notification.persistent) {
    dismiss(notification.id)
  }
}

const getNotificationIcon = (type: Notification['type']) => {
  const icons = {
    success: CheckCircleIcon,
    error: XCircleIcon,
    warning: ExclamationTriangleIcon,
    info: InformationCircleIcon,
    warhammer: SparklesIcon
  }
  return icons[type]
}

const getNotificationClasses = (notification: Notification) => {
  const baseClasses = [
    'notification-base',
    `notification-${notification.type}`
  ]
  
  if (notification.actions && notification.actions.length > 0) {
    baseClasses.push('notification-with-actions')
  }
  
  return baseClasses
}

// Predefined notification methods
const success = (message: string, options?: Partial<Notification>) => {
  return show({
    type: 'success',
    message,
    title: t('notifications.success'),
    ...options
  })
}

const error = (message: string, options?: Partial<Notification>) => {
  return show({
    type: 'error',
    message,
    title: t('notifications.error'),
    duration: 8000, // Longer duration for errors
    ...options
  })
}

const warning = (message: string, options?: Partial<Notification>) => {
  return show({
    type: 'warning',
    message,
    title: t('notifications.warning'),
    ...options
  })
}

const info = (message: string, options?: Partial<Notification>) => {
  return show({
    type: 'info',
    message,
    title: t('notifications.info'),
    ...options
  })
}

const warhammer = (message: string, options?: Partial<Notification>) => {
  return show({
    type: 'warhammer',
    message,
    title: 'Sigmar błogosławi!',
    ...options
  })
}

// Error handling helpers
const handleApiError = (error: any, context?: string) => {
  let message = t('notifications.errors.unknown')
  
  if (error.response) {
    // HTTP error
    const status = error.response.status
    switch (status) {
      case 400:
        message = t('notifications.errors.badRequest')
        break
      case 401:
        message = t('notifications.errors.unauthorized')
        break
      case 403:
        message = t('notifications.errors.forbidden')
        break
      case 404:
        message = t('notifications.errors.notFound')
        break
      case 429:
        message = t('notifications.errors.rateLimited')
        break
      case 500:
        message = t('notifications.errors.serverError')
        break
      default:
        message = t('notifications.errors.httpError', { status })
    }
  } else if (error.code) {
    // Network or other coded errors
    switch (error.code) {
      case 'NETWORK_ERROR':
        message = t('notifications.errors.network')
        break
      case 'TIMEOUT':
        message = t('notifications.errors.timeout')
        break
      case 'PARSE_ERROR':
        message = t('notifications.errors.parseError')
        break
    }
  } else if (error.message) {
    message = error.message
  }
  
  if (context) {
    message = `${context}: ${message}`
  }
  
  return error(message, {
    actions: [
      {
        id: 'retry',
        label: t('notifications.actions.retry'),
        variant: 'primary',
        handler: () => {
          // Emit retry event or callback
          console.log('Retry action triggered')
        }
      },
      {
        id: 'report',
        label: t('notifications.actions.report'),
        variant: 'secondary',
        handler: () => {
          // Open bug report or feedback form
          console.log('Report action triggered')
        }
      }
    ]
  })
}

// Expose methods
defineExpose({
  show,
  dismiss,
  dismissAll,
  success,
  error,
  warning,
  info,
  warhammer,
  handleApiError
})

// Cleanup on unmount
onUnmounted(() => {
  timeouts.value.forEach(timeoutId => clearTimeout(timeoutId))
  timeouts.value.clear()
})
</script>

<style scoped>
.notification-system {
  @apply fixed z-50 pointer-events-none;
}

.notification-container {
  @apply fixed flex flex-col space-y-2 max-w-sm w-full;
}

.notification {
  @apply relative bg-wfrp-dark border rounded-lg shadow-lg pointer-events-auto;
  @apply flex items-start space-x-3 p-4;
  @apply backdrop-blur-sm;
  max-width: 400px;
}

/* Notification Types */
.notification-success {
  @apply border-green-500/50 bg-green-500/10;
}

.notification-error {
  @apply border-red-500/50 bg-red-500/10;
}

.notification-warning {
  @apply border-yellow-500/50 bg-yellow-500/10;
}

.notification-info {
  @apply border-blue-500/50 bg-blue-500/10;
}

.notification-warhammer {
  @apply border-wfrp-gold/50 bg-wfrp-gold/10;
}

/* Progress Bar */
.notification-progress {
  @apply absolute top-0 left-0 h-1 bg-current opacity-30 rounded-t-lg;
  animation: progress-shrink linear forwards;
}

@keyframes progress-shrink {
  from { width: 100%; }
  to { width: 0%; }
}

/* Icon */
.notification-icon {
  @apply flex-shrink-0 mt-0.5;
}

.notification-success .notification-icon {
  @apply text-green-400;
}

.notification-error .notification-icon {
  @apply text-red-400;
}

.notification-warning .notification-icon {
  @apply text-yellow-400;
}

.notification-info .notification-icon {
  @apply text-blue-400;
}

.notification-warhammer .notification-icon {
  @apply text-wfrp-gold;
}

/* Content */
.notification-content {
  @apply flex-1 min-w-0;
}

.notification-title {
  @apply text-sm font-semibold text-gray-100 mb-1;
}

.notification-message {
  @apply text-sm text-gray-300 leading-relaxed;
}

.notification-actions {
  @apply flex space-x-2 mt-3;
}

.notification-action {
  @apply px-3 py-1 text-xs font-medium rounded transition-colors duration-200;
}

.notification-action.primary {
  @apply bg-wfrp-gold text-wfrp-dark hover:bg-wfrp-gold/90;
}

.notification-action.secondary {
  @apply bg-wfrp-gray text-gray-300 hover:bg-wfrp-gray/80;
}

.notification-action.danger {
  @apply bg-red-500 text-white hover:bg-red-600;
}

/* Dismiss Button */
.notification-dismiss {
  @apply flex-shrink-0 p-1 text-gray-400 hover:text-gray-300 transition-colors duration-200;
  @apply rounded hover:bg-wfrp-gray/20;
}

/* Transitions */
.notification-enter-active {
  transition: all 0.3s ease-out;
}

.notification-leave-active {
  transition: all 0.3s ease-in;
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(100%) scale(0.95);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(100%) scale(0.95);
}

.notification-move {
  transition: transform 0.3s ease;
}

/* Responsive */
@media (max-width: 640px) {
  .notification-container {
    @apply max-w-full mx-4;
  }
  
  .notification {
    @apply p-3;
  }
  
  .notification-title {
    @apply text-xs;
  }
  
  .notification-message {
    @apply text-xs;
  }
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .notification-enter-active,
  .notification-leave-active,
  .notification-move {
    transition: none;
  }
  
  .notification-progress {
    animation: none;
  }
}
</style>
