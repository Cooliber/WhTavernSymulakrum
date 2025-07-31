<template>
  <aside
    :class="sidebarClasses"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- Sidebar header -->
    <div class="p-4 border-b border-wfrp-gray-light">
      <div class="flex items-center space-x-3">
        <div class="w-8 h-8 bg-wfrp-red rounded-lg flex items-center justify-center flex-shrink-0">
          <span class="text-white font-bold text-sm">W</span>
        </div>
        <Transition
          enter-active-class="transition-all duration-200"
          enter-from-class="opacity-0 w-0"
          enter-to-class="opacity-100 w-auto"
          leave-active-class="transition-all duration-200"
          leave-from-class="opacity-100 w-auto"
          leave-to-class="opacity-0 w-0"
        >
          <div v-if="!isCollapsed" class="overflow-hidden">
            <h2 class="font-medieval font-semibold text-wfrp-gold text-sm">
              GM Assistant
            </h2>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-4 space-y-2">
      <SidebarItem
        v-for="item in navigationItems"
        :key="item.name"
        :item="item"
        :is-collapsed="isCollapsed"
      />
    </nav>

    <!-- Quick actions -->
    <div class="p-4 border-t border-wfrp-gray-light">
      <div class="space-y-2">
        <WfrpButton
          variant="primary"
          size="sm"
          :full-width="!isCollapsed"
          @click="quickGenerate"
          :title="isCollapsed ? 'Quick Generate' : undefined"
        >
          <SparklesIcon class="w-4 h-4" />
          <span v-if="!isCollapsed" class="ml-2">Quick Generate</span>
        </WfrpButton>
        
        <WfrpButton
          variant="secondary"
          size="sm"
          :full-width="!isCollapsed"
          @click="newCampaign"
          :title="isCollapsed ? 'New Campaign' : undefined"
        >
          <PlusIcon class="w-4 h-4" />
          <span v-if="!isCollapsed" class="ml-2">New Campaign</span>
        </WfrpButton>
      </div>
    </div>

    <!-- Collapse toggle -->
    <div class="p-4 border-t border-wfrp-gray-light">
      <WfrpButton
        variant="ghost"
        size="sm"
        :full-width="!isCollapsed"
        @click="$emit('toggle')"
        :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <ChevronLeftIcon
          :class="[
            'w-4 h-4 transition-transform duration-200',
            isCollapsed ? 'rotate-180' : ''
          ]"
        />
        <span v-if="!isCollapsed" class="ml-2">Collapse</span>
      </WfrpButton>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import SidebarItem from './SidebarItem.vue'
import {
  HomeIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  BuildingStorefrontIcon,
  FolderIcon,
  UserIcon,
  CogIcon,
  PlusIcon,
  ChevronLeftIcon,
  MapIcon,
} from '@heroicons/vue/24/outline'

interface Props {
  isCollapsed: boolean
}

const props = defineProps<Props>()

defineEmits<{
  toggle: []
}>()

const router = useRouter()
const { t } = useI18n()
const isHovered = ref(false)

// Navigation items
const navigationItems = computed(() => [
  {
    name: t('nav.dashboard'),
    icon: HomeIcon,
    route: '/',
    description: t('nav.dashboardDesc'),
  },
  {
    name: t('nav.generator'),
    icon: SparklesIcon,
    route: '/generator',
    description: t('nav.generatorDesc'),
  },
  {
    name: t('nav.chat'),
    icon: ChatBubbleLeftRightIcon,
    route: '/chat',
    description: t('nav.chatDesc'),
  },
  {
    name: t('nav.tavern'),
    icon: BuildingStorefrontIcon,
    route: '/tavern',
    description: t('nav.tavernDesc'),
  },
  {
    name: t('nav.adventureFlow'),
    icon: MapIcon,
    route: '/adventure-flow',
    description: t('nav.adventureFlowDesc'),
  },
  {
    name: t('nav.campaigns'),
    icon: FolderIcon,
    route: '/campaigns',
    description: t('nav.campaignsDesc'),
  },
  {
    name: t('nav.profile'),
    icon: UserIcon,
    route: '/profile',
    description: t('nav.profileDesc'),
  },
])

const sidebarClasses = computed(() => [
  'fixed md:relative z-40 h-full bg-wfrp-gray border-r border-wfrp-gray-light',
  'flex flex-col transition-all duration-300 ease-in-out',
  'shadow-lg md:shadow-none',
  props.isCollapsed ? 'w-16' : 'w-64',
])

// Methods
const handleMouseEnter = () => {
  isHovered.value = true
}

const handleMouseLeave = () => {
  isHovered.value = false
}

const quickGenerate = () => {
  router.push('/generator?quick=true')
}

const newCampaign = () => {
  router.push('/campaigns?action=new')
}
</script>

<style scoped>
/* Ensure smooth transitions */
.transition-all {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
