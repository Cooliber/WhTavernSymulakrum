<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isVisible"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        @click="close"
      >
        <Transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-95 translate-y-4"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-4"
        >
          <div
            v-if="isVisible"
            @click.stop
            class="bg-gradient-to-br from-wfrp-dark to-gray-900 rounded-lg shadow-2xl border border-wfrp-gold/30 max-w-4xl w-full max-h-[80vh] overflow-hidden"
          >
            <!-- Header -->
            <div class="flex items-center justify-between p-6 border-b border-wfrp-gold/20">
              <div class="flex items-center space-x-3">
                <SigmarIcon icon="comet" size="lg" color="gold" :glowing="true" />
                <div>
                  <h2 class="text-2xl font-medieval font-bold text-wfrp-gold">
                    Skróty Klawiszowe
                  </h2>
                  <p class="text-gray-400 text-sm">
                    Przyspiesz swoją pracę z Asystentem Mistrza Gry
                  </p>
                </div>
              </div>
              <button
                @click="close"
                class="p-2 text-gray-400 hover:text-wfrp-gold transition-colors rounded-lg hover:bg-wfrp-gold/10"
              >
                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </button>
            </div>

            <!-- Content -->
            <div class="p-6 overflow-y-auto max-h-[60vh]">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div
                  v-for="(shortcuts, category) in shortcutsByCategory"
                  :key="category"
                  class="space-y-3"
                >
                  <!-- Category header -->
                  <div class="flex items-center space-x-2 mb-4">
                    <SigmarIcon 
                      :icon="getCategoryIcon(category)" 
                      size="sm" 
                      color="gold" 
                    />
                    <h3 class="text-lg font-medieval font-semibold text-wfrp-gold">
                      {{ category }}
                    </h3>
                  </div>

                  <!-- Shortcuts list -->
                  <div class="space-y-2">
                    <div
                      v-for="shortcut in shortcuts"
                      :key="shortcut.description"
                      class="flex items-center justify-between p-3 bg-wfrp-dark/30 rounded-lg border border-wfrp-gold/10 hover:border-wfrp-gold/30 transition-colors group"
                    >
                      <span class="text-gray-300 text-sm group-hover:text-white transition-colors">
                        {{ shortcut.description }}
                      </span>
                      <div class="flex items-center space-x-1">
                        <kbd
                          v-for="key in getShortcutKeys(shortcut)"
                          :key="key"
                          class="px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded border border-gray-600 font-mono"
                        >
                          {{ key }}
                        </kbd>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Tips section -->
              <div class="mt-8 p-4 bg-gradient-to-r from-wfrp-gold/10 to-wfrp-red/10 rounded-lg border border-wfrp-gold/20">
                <div class="flex items-start space-x-3">
                  <SigmarIcon icon="hammer" size="sm" color="gold" :glowing="true" />
                  <div>
                    <h4 class="font-medieval font-semibold text-wfrp-gold mb-2">
                      Wskazówki Sigmara
                    </h4>
                    <ul class="text-sm text-gray-300 space-y-1">
                      <li>• Skróty nie działają podczas pisania w polach tekstowych</li>
                      <li>• Naciśnij <kbd class="px-1 py-0.5 bg-gray-700 rounded text-xs">Esc</kbd> aby zamknąć modalne okna</li>
                      <li>• Użyj <kbd class="px-1 py-0.5 bg-gray-700 rounded text-xs">Ctrl + /</kbd> aby ponownie otworzyć tę pomoc</li>
                      <li>• Skróty są kontekstowe - niektóre działają tylko w określonych sekcjach</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="flex items-center justify-between p-6 border-t border-wfrp-gold/20 bg-wfrp-dark/20">
              <div class="flex items-center space-x-2 text-sm text-gray-400">
                <SigmarIcon icon="comet" size="xs" color="gold" />
                <span>"Wiedza jest mocą, skróty są mądrością"</span>
              </div>
              <button
                @click="close"
                class="px-4 py-2 bg-gradient-to-r from-wfrp-gold to-wfrp-red text-wfrp-dark font-semibold rounded-lg hover:shadow-lg transition-all duration-200"
              >
                Zamknij
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import SigmarIcon from './SigmarIcon.vue'

interface ShortcutAction {
  key: string
  ctrl?: boolean
  alt?: boolean
  shift?: boolean
  action: () => void
  description: string
  category: string
}

const isVisible = ref(false)
const shortcuts = ref<ShortcutAction[]>([])

const shortcutsByCategory = computed(() => {
  const categories: Record<string, ShortcutAction[]> = {}
  shortcuts.value.forEach(shortcut => {
    if (!categories[shortcut.category]) {
      categories[shortcut.category] = []
    }
    categories[shortcut.category].push(shortcut)
  })
  return categories
})

const getCategoryIcon = (category: string) => {
  const icons = {
    'Nawigacja': 'eagle',
    'Interfejs': 'comet',
    'Generator': 'hammer',
    'Kampanie': 'eagle',
    'Akcje': 'comet',
    'Pomoc': 'comet',
  }
  return icons[category] || 'comet'
}

const getShortcutKeys = (shortcut: ShortcutAction) => {
  const keys = []
  if (shortcut.ctrl) keys.push('Ctrl')
  if (shortcut.alt) keys.push('Alt')
  if (shortcut.shift) keys.push('Shift')
  keys.push(shortcut.key.toUpperCase())
  return keys
}

const show = (shortcutsList: ShortcutAction[]) => {
  shortcuts.value = shortcutsList
  isVisible.value = true
}

const close = () => {
  isVisible.value = false
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isVisible.value) {
    close()
  }
}

const handleShowShortcuts = (event: CustomEvent) => {
  show(event.detail.shortcuts)
}

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
  document.addEventListener('wfrp:show-shortcuts-help', handleShowShortcuts as EventListener)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
  document.removeEventListener('wfrp:show-shortcuts-help', handleShowShortcuts as EventListener)
})

defineExpose({
  show,
  close,
})
</script>
