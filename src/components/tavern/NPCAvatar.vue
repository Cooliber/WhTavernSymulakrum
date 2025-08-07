<template>
  <div 
    class="npc-avatar flex items-center justify-center rounded-full border font-bold"
    :class="avatarClasses"
    :title="npc.name"
  >
    {{ initials }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { TavernNPC } from '@/types/tavern'

interface Props {
  npc: TavernNPC
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md'
})

const initials = computed(() => {
  const names = props.npc.name.split(' ')
  if (names.length >= 2) {
    return `${names[0][0]}${names[1][0]}`.toUpperCase()
  }
  return props.npc.name.substring(0, 2).toUpperCase()
})

const avatarClasses = computed(() => {
  const sizeClasses = {
    xs: 'w-4 h-4 text-xs',
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
    xl: 'w-12 h-12 text-lg'
  }

  const raceClasses = {
    human: 'bg-blue-600 border-blue-500 text-white',
    dwarf: 'bg-orange-600 border-orange-500 text-white',
    elf: 'bg-green-600 border-green-500 text-white',
    halfling: 'bg-yellow-600 border-yellow-500 text-white',
    ogre: 'bg-red-600 border-red-500 text-white',
    beastman: 'bg-purple-600 border-purple-500 text-white'
  }

  const moodClasses = {
    friendly: 'ring-2 ring-green-400/50',
    neutral: '',
    suspicious: 'ring-2 ring-yellow-400/50',
    hostile: 'ring-2 ring-red-400/50',
    drunk: 'ring-2 ring-purple-400/50',
    melancholic: 'ring-2 ring-blue-400/50',
    excited: 'ring-2 ring-orange-400/50'
  }

  return [
    sizeClasses[props.size],
    raceClasses[props.npc.race as keyof typeof raceClasses] || raceClasses.human,
    moodClasses[props.npc.current_mood as keyof typeof moodClasses] || ''
  ]
})
</script>

<style scoped>
.npc-avatar {
  transition: all 0.2s ease-in-out;
}

.npc-avatar:hover {
  transform: scale(1.05);
}
</style>
