<template>
  <Transition
    :name="transitionName"
    mode="out-in"
    @before-enter="onBeforeEnter"
    @enter="onEnter"
    @after-enter="onAfterEnter"
    @before-leave="onBeforeLeave"
    @leave="onLeave"
    @after-leave="onAfterLeave"
  >
    <slot />
  </Transition>
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { useRoute } from 'vue-router'

interface Props {
  name?: string
  duration?: number
  easing?: string
}

const props = withDefaults(defineProps<Props>(), {
  name: 'auto',
  duration: 300,
  easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
})

const route = useRoute()

const transitionName = computed(() => {
  if (props.name !== 'auto') return props.name
  
  // Auto-detect transition based on route
  const routeName = route.name as string
  
  if (routeName === 'Auth') return 'fade'
  if (routeName === 'Dashboard') return 'slide-up'
  if (routeName === 'Generator') return 'slide-right'
  if (routeName === 'Chat') return 'slide-left'
  if (routeName === 'Campaigns') return 'scale'
  if (routeName === 'Profile') return 'slide-down'
  
  return 'slide-fade'
})

// Animation event handlers
const onBeforeEnter = (el: Element) => {
  // Add Sigmar's blessing effect
  const blessing = document.createElement('div')
  blessing.className = 'fixed inset-0 pointer-events-none z-40'
  blessing.innerHTML = `
    <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-20">
      <svg width="100" height="100" viewBox="0 0 100 100" class="text-wfrp-gold animate-spin-slow">
        <!-- Simplified comet SVG -->
        <circle cx="25" cy="25" r="8" fill="currentColor" opacity="0.8"/>
        <path d="M 33 22 Q 50 15 75 8" stroke="currentColor" stroke-width="3" fill="none" opacity="0.6"/>
        <path d="M 33 28 Q 55 35 80 45" stroke="currentColor" stroke-width="3" fill="none" opacity="0.6"/>
      </svg>
    </div>
  `
  
  document.body.appendChild(blessing)
  
  // Remove after animation
  setTimeout(() => {
    if (document.body.contains(blessing)) {
      document.body.removeChild(blessing)
    }
  }, props.duration + 100)
}

const onEnter = (el: Element, done: () => void) => {
  // Trigger any enter animations
  nextTick(() => {
    done()
  })
}

const onAfterEnter = (el: Element) => {
  // Cleanup after enter
  el.classList.remove('page-transition-enter')
}

const onBeforeLeave = (el: Element) => {
  // Prepare for leave
  el.classList.add('page-transition-leave')
}

const onLeave = (el: Element, done: () => void) => {
  // Trigger leave animations
  nextTick(() => {
    done()
  })
}

const onAfterLeave = (el: Element) => {
  // Cleanup after leave
  el.classList.remove('page-transition-leave')
}
</script>

<style scoped>
/* Fade transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity v-bind(props.duration + 'ms') v-bind(props.easing);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Slide up transition */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all v-bind(props.duration + 'ms') v-bind(props.easing);
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.98);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(-30px) scale(0.98);
}

/* Slide right transition */
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all v-bind(props.duration + 'ms') v-bind(props.easing);
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-30px) scale(0.98);
}

.slide-right-leave-to {
  opacity: 0;
  transform: translateX(30px) scale(0.98);
}

/* Slide left transition */
.slide-left-enter-active,
.slide-left-leave-active {
  transition: all v-bind(props.duration + 'ms') v-bind(props.easing);
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.98);
}

.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-30px) scale(0.98);
}

/* Slide down transition */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all v-bind(props.duration + 'ms') v-bind(props.easing);
}

.slide-down-enter-from {
  opacity: 0;
  transform: translateY(-30px) scale(0.98);
}

.slide-down-leave-to {
  opacity: 0;
  transform: translateY(30px) scale(0.98);
}

/* Scale transition */
.scale-enter-active,
.scale-leave-active {
  transition: all v-bind(props.duration + 'ms') v-bind(props.easing);
}

.scale-enter-from {
  opacity: 0;
  transform: scale(0.9) rotate(-1deg);
}

.scale-leave-to {
  opacity: 0;
  transform: scale(1.1) rotate(1deg);
}

/* Slide fade transition (default) */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all v-bind(props.duration + 'ms') v-bind(props.easing);
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-20px) scale(0.95);
}

/* Slow spin animation for blessing effect */
@keyframes spin-slow {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin-slow {
  animation: spin-slow 3s linear infinite;
}
</style>
