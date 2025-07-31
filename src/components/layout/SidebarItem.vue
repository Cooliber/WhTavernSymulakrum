<template>
  <router-link
    :to="item.route"
    :class="linkClasses"
    :title="isCollapsed ? item.name : undefined"
  >
    <component
      :is="item.icon"
      class="w-5 h-5 flex-shrink-0"
    />
    
    <Transition
      enter-active-class="transition-all duration-200"
      enter-from-class="opacity-0 w-0"
      enter-to-class="opacity-100 w-auto"
      leave-active-class="transition-all duration-200"
      leave-from-class="opacity-100 w-auto"
      leave-to-class="opacity-0 w-0"
    >
      <div v-if="!isCollapsed" class="ml-3 overflow-hidden">
        <div class="font-medium">{{ item.name }}</div>
        <div v-if="item.description" class="text-xs text-gray-400 mt-0.5">
          {{ item.description }}
        </div>
      </div>
    </Transition>

    <!-- Active indicator -->
    <div
      v-if="isActive"
      class="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-wfrp-gold rounded-l-full"
    ></div>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { Component } from 'vue'

interface NavigationItem {
  name: string
  icon: Component
  route: string
  description?: string
}

interface Props {
  item: NavigationItem
  isCollapsed: boolean
}

const props = defineProps<Props>()

const route = useRoute()

const isActive = computed(() => {
  if (props.item.route === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(props.item.route)
})

const linkClasses = computed(() => [
  'relative flex items-center px-3 py-2 rounded-lg transition-all duration-200',
  'hover:bg-wfrp-gray-light hover:text-wfrp-gold',
  'focus:outline-none focus:ring-2 focus:ring-wfrp-gold focus:ring-opacity-50',
  isActive.value
    ? 'bg-wfrp-red bg-opacity-20 text-wfrp-gold border border-wfrp-red border-opacity-30'
    : 'text-gray-300 hover:text-white',
  props.isCollapsed ? 'justify-center' : '',
])
</script>

<style scoped>
/* Smooth hover effects */
.router-link-active {
  @apply text-wfrp-gold;
}

/* Glow effect for active items */
.router-link-active::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 0.5rem;
  background: linear-gradient(45deg, rgba(255, 215, 0, 0.1), rgba(139, 0, 0, 0.1));
  z-index: -1;
}
</style>
