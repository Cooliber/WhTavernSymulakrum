<template>
  <div 
    class="npc-mood-indicator w-3 h-3 rounded-full transition-all duration-300"
    :class="moodClasses"
    :title="moodTitle"
  >
    <div 
      v-if="isAnimated"
      class="w-full h-full rounded-full animate-pulse"
      :class="pulseClasses"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'

interface Props {
  mood: string
  animated?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  animated: false,
  size: 'md'
})

const { t } = useI18n()

const moodConfig = {
  friendly: {
    color: 'bg-green-500',
    pulse: 'bg-green-300',
    title: 'tavern.mood.friendly'
  },
  neutral: {
    color: 'bg-gray-500',
    pulse: 'bg-gray-300',
    title: 'tavern.mood.neutral'
  },
  suspicious: {
    color: 'bg-yellow-500',
    pulse: 'bg-yellow-300',
    title: 'tavern.mood.suspicious'
  },
  hostile: {
    color: 'bg-red-500',
    pulse: 'bg-red-300',
    title: 'tavern.mood.hostile'
  },
  drunk: {
    color: 'bg-purple-500',
    pulse: 'bg-purple-300',
    title: 'tavern.mood.drunk'
  },
  melancholic: {
    color: 'bg-blue-500',
    pulse: 'bg-blue-300',
    title: 'tavern.mood.melancholic'
  },
  excited: {
    color: 'bg-orange-500',
    pulse: 'bg-orange-300',
    title: 'tavern.mood.excited'
  }
}

const currentMoodConfig = computed(() => {
  return moodConfig[props.mood as keyof typeof moodConfig] || moodConfig.neutral
})

const moodClasses = computed(() => {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  }

  return [
    sizeClasses[props.size],
    currentMoodConfig.value.color
  ]
})

const pulseClasses = computed(() => {
  return currentMoodConfig.value.pulse
})

const moodTitle = computed(() => {
  return t(currentMoodConfig.value.title)
})

const isAnimated = computed(() => {
  return props.animated && ['excited', 'hostile', 'drunk'].includes(props.mood)
})
</script>

<style scoped>
.npc-mood-indicator {
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1);
}

.npc-mood-indicator:hover {
  transform: scale(1.2);
}
</style>
