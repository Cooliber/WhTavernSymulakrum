<template>
  <WfrpModal
    :show="true"
    :title="getEventTitle(event)"
    size="lg"
    @close="$emit('close')"
  >
    <div class="space-y-6">
      <!-- Event Overview -->
      <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('eventDetail.overview') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.type') }}:</span>
                <span class="text-white">{{ t(`timeline.eventTypes.${event.event_type}`) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.category') }}:</span>
                <span class="text-white">{{ t(`timeline.categories.${event.event_category}`) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.priority') }}:</span>
                <span :class="getPriorityColor(event.priority)">{{ event.priority }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.status') }}:</span>
                <span :class="getStatusColor(event.status)">{{ t(`eventDetail.statuses.${event.status}`) }}</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('eventDetail.timing') }}</h3>
            <div class="space-y-2">
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.scheduled') }}:</span>
                <span class="text-white">{{ formatDateTime(event.scheduled_time) }}</span>
              </div>
              <div v-if="event.executed_time" class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.executed') }}:</span>
                <span class="text-white">{{ formatDateTime(event.executed_time) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-400">{{ t('eventDetail.timeUntil') }}:</span>
                <span class="text-white">{{ getTimeUntilEvent() }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Participants -->
      <div v-if="event.participants.length > 0">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">
          {{ t('eventDetail.participants') }} ({{ event.participants.length }})
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            v-for="participantId in event.participants"
            :key="participantId"
            class="bg-wfrp-gray bg-opacity-50 rounded-lg p-3 flex items-center space-x-3"
          >
            <div class="w-8 h-8 bg-wfrp-gold rounded-full flex items-center justify-center">
              <span class="text-wfrp-dark font-bold text-sm">
                {{ getParticipantInitial(participantId) }}
              </span>
            </div>
            <div>
              <div class="font-medium text-white">{{ getParticipantName(participantId) }}</div>
              <div class="text-xs text-gray-400">{{ getParticipantRole(participantId) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Event Description -->
      <div>
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('eventDetail.description') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <p class="text-white">{{ getEventDescription() }}</p>
          
          <!-- Event Data -->
          <div v-if="event.event_data && Object.keys(event.event_data).length > 0" class="mt-4">
            <h4 class="font-semibold text-wfrp-gold mb-2">{{ t('eventDetail.eventData') }}</h4>
            <div class="space-y-1">
              <div
                v-for="[key, value] in Object.entries(event.event_data)"
                :key="key"
                class="flex justify-between text-sm"
              >
                <span class="text-gray-400">{{ key }}:</span>
                <span class="text-white">{{ formatValue(value) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Trigger Conditions -->
      <div v-if="event.trigger_conditions">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('eventDetail.triggerConditions') }}</h3>
        <div class="bg-wfrp-dark bg-opacity-50 rounded-lg p-4">
          <div class="space-y-2">
            <div v-if="event.trigger_conditions.time_based" class="text-sm">
              <span class="text-gray-400">{{ t('eventDetail.timeBased') }}:</span>
              <span class="text-white ml-2">{{ formatTriggerConditions(event.trigger_conditions.time_based) }}</span>
            </div>
            <div v-if="event.trigger_conditions.emotional_based" class="text-sm">
              <span class="text-gray-400">{{ t('eventDetail.emotionalBased') }}:</span>
              <span class="text-white ml-2">{{ formatTriggerConditions(event.trigger_conditions.emotional_based) }}</span>
            </div>
            <div v-if="event.trigger_conditions.relationship_based" class="text-sm">
              <span class="text-gray-400">{{ t('eventDetail.relationshipBased') }}:</span>
              <span class="text-white ml-2">{{ formatTriggerConditions(event.trigger_conditions.relationship_based) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Intervention Options -->
      <div v-if="event.status === 'pending' || event.status === 'executing'">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('eventDetail.interventionOptions') }}</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <WfrpButton
            v-for="intervention in availableInterventions"
            :key="intervention.type"
            variant="outline"
            size="sm"
            @click="handleIntervention(intervention.type)"
            :title="intervention.description"
          >
            <component :is="intervention.icon" class="w-4 h-4 mr-2" />
            {{ t(`eventDetail.interventions.${intervention.type}`) }}
          </WfrpButton>
        </div>
      </div>

      <!-- Event Modification -->
      <div v-if="event.status === 'pending'" class="border-t border-wfrp-gray-light pt-4">
        <h3 class="text-lg font-semibold text-wfrp-gold mb-3">{{ t('eventDetail.modifyEvent') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('eventDetail.newScheduledTime') }}
            </label>
            <input
              v-model="modificationData.scheduled_time"
              type="datetime-local"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              {{ t('eventDetail.newPriority') }}
            </label>
            <select
              v-model="modificationData.priority"
              class="w-full px-3 py-2 bg-wfrp-gray border border-wfrp-gray-light rounded-md text-white focus:ring-2 focus:ring-wfrp-gold focus:border-transparent"
            >
              <option value="10">{{ t('eventDetail.priorities.low') }}</option>
              <option value="50">{{ t('eventDetail.priorities.normal') }}</option>
              <option value="80">{{ t('eventDetail.priorities.high') }}</option>
              <option value="100">{{ t('eventDetail.priorities.critical') }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end space-x-3 pt-4 border-t border-wfrp-gray-light">
        <WfrpButton
          variant="ghost"
          @click="$emit('close')"
        >
          {{ t('common.close') }}
        </WfrpButton>
        
        <WfrpButton
          v-if="event.status === 'pending'"
          variant="outline"
          @click="handleModification"
          :disabled="!hasModifications"
        >
          <PencilIcon class="w-4 h-4 mr-2" />
          {{ t('eventDetail.applyModifications') }}
        </WfrpButton>
        
        <WfrpButton
          v-if="event.status === 'pending' || event.status === 'executing'"
          variant="outline"
          @click="handleCancellation"
          class="text-red-400 hover:text-red-300"
        >
          <XMarkIcon class="w-4 h-4 mr-2" />
          {{ t('eventDetail.cancelEvent') }}
        </WfrpButton>
      </div>
    </div>
  </WfrpModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import {
  PencilIcon,
  XMarkIcon,
  HandRaisedIcon,
  ChatBubbleLeftIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline'
import type { AutonomousEvent } from '@/types/ai-agents'

const props = defineProps<{
  event: AutonomousEvent
}>()

const emit = defineEmits<{
  close: []
  intervene: [event: AutonomousEvent, interventionType: string]
  modify: [event: AutonomousEvent, modifications: any]
  cancel: [event: AutonomousEvent]
}>()

const { t } = useI18n()

// State
const modificationData = ref({
  scheduled_time: props.event.scheduled_time,
  priority: props.event.priority
})

// Available interventions based on event type
const availableInterventions = computed(() => {
  const baseInterventions = [
    {
      type: 'mediate',
      icon: ChatBubbleLeftIcon,
      description: 'Spróbuj mediacji między stronami'
    },
    {
      type: 'distract',
      icon: HandRaisedIcon,
      description: 'Odwróć uwagę uczestników'
    },
    {
      type: 'authority',
      icon: ShieldCheckIcon,
      description: 'Użyj autorytetu do zatrzymania zdarzenia'
    },
    {
      type: 'postpone',
      icon: ExclamationTriangleIcon,
      description: 'Opóźnij wykonanie zdarzenia'
    }
  ]

  // Add event-specific interventions
  if (props.event.event_category === 'conflict') {
    baseInterventions.push({
      type: 'separate',
      icon: HandRaisedIcon,
      description: 'Rozdziel uczestników konfliktu'
    })
  }

  return baseInterventions
})

// Computed
const hasModifications = computed(() => {
  return modificationData.value.scheduled_time !== props.event.scheduled_time ||
         modificationData.value.priority !== props.event.priority
})

// Methods
const getEventTitle = (event: AutonomousEvent): string => {
  return t(`timeline.eventTypes.${event.event_type}`) || event.event_type
}

const getEventDescription = (): string => {
  return props.event.event_data?.description || 
         t(`timeline.eventDescriptions.${props.event.event_type}`) ||
         t('eventDetail.noDescription')
}

const getPriorityColor = (priority: number): string => {
  if (priority >= 80) return 'text-red-400'
  if (priority >= 50) return 'text-yellow-400'
  if (priority >= 20) return 'text-blue-400'
  return 'text-gray-400'
}

const getStatusColor = (status: string): string => {
  const colors = {
    pending: 'text-yellow-400',
    executing: 'text-blue-400',
    completed: 'text-green-400',
    cancelled: 'text-red-400',
    interrupted: 'text-orange-400'
  }
  return colors[status] || 'text-gray-400'
}

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getTimeUntilEvent = (): string => {
  const eventTime = new Date(props.event.scheduled_time).getTime()
  const now = new Date().getTime()
  const diff = eventTime - now

  if (diff < 0) return t('eventDetail.overdue')
  
  const minutes = Math.floor(diff / (1000 * 60))
  if (minutes < 60) return t('eventDetail.inMinutes', { minutes })
  
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t('eventDetail.inHours', { hours })
  
  const days = Math.floor(hours / 24)
  return t('eventDetail.inDays', { days })
}

const getParticipantInitial = (participantId: string): string => {
  // In real implementation, get from NPC data
  return participantId.charAt(0).toUpperCase()
}

const getParticipantName = (participantId: string): string => {
  // In real implementation, get from NPC data
  return `NPC ${participantId.slice(0, 8)}...`
}

const getParticipantRole = (participantId: string): string => {
  // In real implementation, get from event context
  return props.event.event_data?.participant_roles?.[participantId] || t('eventDetail.participant')
}

const formatValue = (value: any): string => {
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}

const formatTriggerConditions = (conditions: any): string => {
  if (typeof conditions === 'object') {
    return Object.entries(conditions)
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ')
  }
  return String(conditions)
}

const handleIntervention = (interventionType: string) => {
  emit('intervene', props.event, interventionType)
}

const handleModification = () => {
  if (hasModifications.value) {
    emit('modify', props.event, modificationData.value)
  }
}

const handleCancellation = () => {
  if (confirm(t('eventDetail.confirmCancel'))) {
    emit('cancel', props.event)
  }
}
</script>
