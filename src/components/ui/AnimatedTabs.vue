<template>
  <div class="animated-tabs">
    <!-- Tab Navigation -->
    <nav class="relative flex space-x-1 bg-wfrp-dark/50 backdrop-blur-sm rounded-lg p-1 border border-wfrp-gray-light">
      <!-- Active Tab Indicator -->
      <div
        class="absolute top-1 bottom-1 bg-wfrp-gold/20 border border-wfrp-gold/40 rounded-md transition-all duration-300 ease-out"
        :style="indicatorStyle"
      ></div>
      
      <!-- Tab Buttons -->
      <button
        v-for="(tab, index) in tabs"
        :key="tab.id"
        ref="tabButtons"
        class="relative z-10 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ease-out flex items-center space-x-2"
        :class="[
          activeTab === tab.id 
            ? 'text-wfrp-gold shadow-sm' 
            : 'text-gray-300 hover:text-wfrp-gold/80 hover:bg-wfrp-gray/20',
          tab.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        ]"
        :disabled="tab.disabled"
        :aria-label="tab.ariaLabel || tab.label"
        :title="tab.tooltip"
        @click="!tab.disabled && selectTab(tab.id, index)"
        @keydown.enter="!tab.disabled && selectTab(tab.id, index)"
        @keydown.space.prevent="!tab.disabled && selectTab(tab.id, index)"
      >
        <!-- Tab Icon -->
        <component
          v-if="tab.icon"
          :is="tab.icon"
          class="w-4 h-4 transition-transform duration-200"
          :class="{ 'scale-110': activeTab === tab.id }"
        />
        
        <!-- Tab Label -->
        <span>{{ tab.label }}</span>
        
        <!-- Badge/Counter -->
        <span
          v-if="tab.badge"
          class="ml-1 px-1.5 py-0.5 text-xs bg-wfrp-gold text-wfrp-dark rounded-full font-bold"
        >
          {{ tab.badge }}
        </span>
        
        <!-- Loading Indicator -->
        <div
          v-if="tab.loading"
          class="ml-1 w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"
        ></div>
      </button>
    </nav>
    
    <!-- Tab Content -->
    <div class="tab-content mt-4 relative overflow-hidden">
      <Transition
        :name="transitionName"
        mode="out-in"
        @before-enter="onBeforeEnter"
        @enter="onEnter"
        @leave="onLeave"
      >
        <div
          :key="activeTab"
          class="tab-panel"
          :aria-labelledby="`tab-${activeTab}`"
          role="tabpanel"
        >
          <slot :name="activeTab" :tab="currentTab">
            <div class="p-4 text-center text-gray-400">
              <component
                v-if="currentTab?.emptyIcon"
                :is="currentTab.emptyIcon"
                class="w-12 h-12 mx-auto mb-2 opacity-50"
              />
              <p>{{ currentTab?.emptyMessage || 'Brak zawartości' }}</p>
            </div>
          </slot>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, watch } from 'vue'

// Types
interface Tab {
  id: string
  label: string
  icon?: any
  badge?: string | number
  loading?: boolean
  disabled?: boolean
  tooltip?: string
  ariaLabel?: string
  emptyIcon?: any
  emptyMessage?: string
}

interface Props {
  tabs: Tab[]
  modelValue: string
  transitionDirection?: 'horizontal' | 'vertical' | 'fade'
  animationDuration?: number
}

interface Emits {
  (e: 'update:modelValue', value: string): void
  (e: 'tab-change', tabId: string, previousTabId: string): void
}

// Props & Emits
const props = withDefaults(defineProps<Props>(), {
  transitionDirection: 'horizontal',
  animationDuration: 300
})

const emit = defineEmits<Emits>()

// State
const tabButtons = ref<HTMLElement[]>([])
const indicatorStyle = ref({})
const previousTab = ref(props.modelValue)

// Computed
const activeTab = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

const currentTab = computed(() => 
  props.tabs.find(tab => tab.id === activeTab.value)
)

const transitionName = computed(() => {
  switch (props.transitionDirection) {
    case 'vertical':
      return 'tab-slide-vertical'
    case 'fade':
      return 'tab-fade'
    default:
      return 'tab-slide-horizontal'
  }
})

// Methods
const selectTab = (tabId: string, index: number) => {
  if (tabId === activeTab.value) return
  
  previousTab.value = activeTab.value
  activeTab.value = tabId
  
  emit('tab-change', tabId, previousTab.value)
  updateIndicator(index)
}

const updateIndicator = (activeIndex: number) => {
  nextTick(() => {
    const activeButton = tabButtons.value[activeIndex]
    if (activeButton) {
      const { offsetLeft, offsetWidth } = activeButton
      indicatorStyle.value = {
        left: `${offsetLeft}px`,
        width: `${offsetWidth}px`
      }
    }
  })
}

const findActiveIndex = () => {
  return props.tabs.findIndex(tab => tab.id === activeTab.value)
}

// Transition Handlers
const onBeforeEnter = (el: Element) => {
  const htmlEl = el as HTMLElement
  htmlEl.style.opacity = '0'
  
  if (props.transitionDirection === 'horizontal') {
    htmlEl.style.transform = 'translateX(20px)'
  } else if (props.transitionDirection === 'vertical') {
    htmlEl.style.transform = 'translateY(20px)'
  }
}

const onEnter = (el: Element) => {
  const htmlEl = el as HTMLElement
  htmlEl.style.transition = `all ${props.animationDuration}ms ease-out`
  
  nextTick(() => {
    htmlEl.style.opacity = '1'
    htmlEl.style.transform = 'translate(0)'
  })
}

const onLeave = (el: Element) => {
  const htmlEl = el as HTMLElement
  htmlEl.style.transition = `all ${props.animationDuration}ms ease-out`
  htmlEl.style.opacity = '0'
  
  if (props.transitionDirection === 'horizontal') {
    htmlEl.style.transform = 'translateX(-20px)'
  } else if (props.transitionDirection === 'vertical') {
    htmlEl.style.transform = 'translateY(-20px)'
  }
}

// Watchers
watch(() => props.tabs, () => {
  nextTick(() => {
    const activeIndex = findActiveIndex()
    if (activeIndex !== -1) {
      updateIndicator(activeIndex)
    }
  })
}, { deep: true })

// Lifecycle
onMounted(() => {
  const activeIndex = findActiveIndex()
  if (activeIndex !== -1) {
    updateIndicator(activeIndex)
  }
})
</script>

<style scoped>
.animated-tabs {
  @apply w-full;
}

.tab-content {
  min-height: 200px;
}

.tab-panel {
  @apply w-full;
}

/* Horizontal Slide Transitions */
.tab-slide-horizontal-enter-active,
.tab-slide-horizontal-leave-active {
  transition: all 0.3s ease-out;
}

.tab-slide-horizontal-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.tab-slide-horizontal-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

/* Vertical Slide Transitions */
.tab-slide-vertical-enter-active,
.tab-slide-vertical-leave-active {
  transition: all 0.3s ease-out;
}

.tab-slide-vertical-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.tab-slide-vertical-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* Fade Transitions */
.tab-fade-enter-active,
.tab-fade-leave-active {
  transition: opacity 0.3s ease-out;
}

.tab-fade-enter-from,
.tab-fade-leave-to {
  opacity: 0;
}

/* Hover Effects */
button:hover .w-4 {
  @apply transform scale-105;
}

button:focus {
  @apply outline-none ring-2 ring-wfrp-gold/50 ring-offset-2 ring-offset-wfrp-dark;
}

/* Loading Animation */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}
</style>
