<template>
  <div class="relative inline-block" @mouseenter="showTooltip" @mouseleave="hideTooltip">
    <!-- Trigger element -->
    <slot />
    
    <!-- Tooltip -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 scale-95 translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 scale-100 translate-y-0"
      leave-to-class="opacity-0 scale-95 translate-y-1"
    >
      <div
        v-if="isVisible"
        :class="[
          'absolute z-50 px-3 py-2 text-sm rounded-lg shadow-lg border max-w-xs',
          'bg-gradient-to-br from-wfrp-dark to-gray-900',
          'border-wfrp-gold/30 text-white',
          positionClasses
        ]"
        role="tooltip"
      >
        <!-- Arrow -->
        <div :class="arrowClasses"></div>
        
        <!-- Header with icon -->
        <div v-if="title || wfrpType" class="flex items-center space-x-2 mb-2">
          <SigmarIcon 
            v-if="wfrpType" 
            :icon="getWfrpIcon(wfrpType)" 
            size="xs" 
            color="gold" 
            :glowing="true"
          />
          <span class="font-medieval font-semibold text-wfrp-gold">
            {{ title || getWfrpTitle(wfrpType) }}
          </span>
        </div>
        
        <!-- Content -->
        <div class="text-gray-300">
          <p v-if="content">{{ content }}</p>
          <div v-else-if="wfrpType" v-html="getWfrpContent(wfrpType)"></div>
          <slot name="content" />
        </div>
        
        <!-- Footer with lore -->
        <div v-if="showLore && wfrpType" class="mt-2 pt-2 border-t border-wfrp-gold/20">
          <p class="text-xs text-wfrp-gold/70 italic">
            {{ getWfrpLore(wfrpType) }}
          </p>
        </div>
        
        <!-- Keyboard shortcut -->
        <div v-if="shortcut" class="mt-2 pt-2 border-t border-wfrp-gold/20">
          <div class="flex items-center space-x-1">
            <span class="text-xs text-gray-400">Skrót:</span>
            <kbd class="px-1 py-0.5 text-xs bg-gray-700 rounded border border-gray-600">
              {{ shortcut }}
            </kbd>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface Props {
  content?: string
  title?: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  wfrpType?: 'sigmar' | 'chaos' | 'empire' | 'dwarf' | 'elf' | 'magic' | 'combat' | 'campaign'
  showLore?: boolean
  shortcut?: string
  delay?: number
}

const props = withDefaults(defineProps<Props>(), {
  position: 'top',
  showLore: true,
  delay: 500,
})

const isVisible = ref(false)
let showTimeout: NodeJS.Timeout
let hideTimeout: NodeJS.Timeout

const showTooltip = () => {
  if (hideTimeout) clearTimeout(hideTimeout)
  showTimeout = setTimeout(() => {
    isVisible.value = true
  }, props.delay)
}

const hideTooltip = () => {
  if (showTimeout) clearTimeout(showTimeout)
  hideTimeout = setTimeout(() => {
    isVisible.value = false
  }, 100)
}

const positionClasses = computed(() => {
  const positions = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
  }
  return positions[props.position]
})

const arrowClasses = computed(() => {
  const arrows = {
    top: 'absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-wfrp-dark',
    bottom: 'absolute bottom-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-b-wfrp-dark',
    left: 'absolute left-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-l-wfrp-dark',
    right: 'absolute right-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-wfrp-dark',
  }
  return arrows[props.position]
})

const getWfrpIcon = (type: string) => {
  const icons = {
    sigmar: 'comet',
    chaos: 'comet',
    empire: 'eagle',
    dwarf: 'hammer',
    elf: 'comet',
    magic: 'comet',
    combat: 'hammer',
    campaign: 'eagle',
  }
  return icons[type] || 'comet'
}

const getWfrpTitle = (type: string) => {
  const titles = {
    sigmar: 'Sigmar Heldenhammer',
    chaos: 'Siły Chaosu',
    empire: 'Imperium',
    dwarf: 'Krasnoludy',
    elf: 'Elfy',
    magic: 'Magia',
    combat: 'Walka',
    campaign: 'Kampania',
  }
  return titles[type] || 'Warhammer Fantasy'
}

const getWfrpContent = (type: string) => {
  const content = {
    sigmar: 'Patron bóg Imperium, założyciel państwa ludzi w Starym Świecie. Jego symbol to <strong>Dwuogoniasta Kometa</strong>.',
    chaos: 'Korumpująca siła z Krainy Chaosu. Czterej bogowie: <strong>Khorne, Tzeentch, Nurgle, Slaanesh</strong>.',
    empire: 'Największe państwo ludzi w Starym Świecie, rządzone przez <strong>Cesarza Karla Franza</strong>.',
    dwarf: 'Starożytny lud górski, mistrzowie rzemiosła i inżynierii. Mieszkają w <strong>Karaz Ankor</strong>.',
    elf: 'Długowieczne istoty o naturalnej skłonności do magii. Dzielą się na <strong>Wysokich</strong> i <strong>Mrocznych Elfów</strong>.',
    magic: 'Niebezpieczna siła pochodząca z <strong>Krain Chaosu</strong>. Regulowana przez <strong>Kolegia Magii</strong>.',
    combat: 'System walki oparty na testach cech i umiejętności. Używa <strong>k100</strong> i <strong>k10</strong>.',
    campaign: 'Seria połączonych przygód w świecie Warhammer Fantasy. Może trwać <strong>miesiące lub lata</strong>.',
  }
  return content[type] || 'Informacje o świecie Warhammer Fantasy Roleplay.'
}

const getWfrpLore = (type: string) => {
  const lore = {
    sigmar: '"Jedność jest siłą, podziały to słabość"',
    chaos: '"Chaos szepcze kłamstwa, ale oferuje moc"',
    empire: '"Imperium stoi silne, gdy jego synowie stoją razem"',
    dwarf: '"Księga Urazów pamięta każdą krzywdę"',
    elf: '"Czas płynie inaczej dla nieśmiertelnych"',
    magic: '"Magia jest narzędziem, ale wiara jest bronią"',
    combat: '"W walce liczy się nie tylko siła, ale i spryt"',
    campaign: '"Każda przygoda to nowy rozdział w historii"',
  }
  return lore[type] || '"Stary Świat jest pełen niebezpieczeństw i cudów"'
}
</script>
