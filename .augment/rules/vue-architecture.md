# Vue.js Architecture Rules - Warhammer Fantasy GM Assistant

## Struktura Komponentów (Component Architecture)

### Konwencje Nazewnictwa
- **Komponenty**: PascalCase (np. `TavernManager`, `AdventurePlanner`)
- **Pliki komponentów**: kebab-case (np. `tavern-manager.vue`, `adventure-planner.vue`)
- **Composables**: camelCase z prefiksem `use` (np. `useWarhammer`, `useTavern`)
- **Stores**: camelCase z sufiksem `Store` (np. `adventureStore`, `tavernStore`)

### Struktura Plików
```
src/
├── components/
│   ├── common/           # Komponenty wielokrotnego użytku
│   ├── tavern/          # Komponenty systemu karczmy
│   ├── adventure/       # Komponenty planera przygód
│   ├── character/       # Komponenty postaci
│   └── ui/              # Podstawowe komponenty UI
├── composables/         # Logika biznesowa
├── stores/              # Zarządzanie stanem (Pinia)
├── services/            # Integracje API
└── types/               # Definicje TypeScript
```

## Composition API Best Practices

### 1. Używaj `<script setup>` jako domyślnego
```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useWarhammer } from '@/composables/useWarhammer'

// Reactive state
const isLoading = ref(false)
const data = ref<WarhammerData[]>([])

// Composables
const { generateNPC, rollDice } = useWarhammer()

// Computed properties
const filteredData = computed(() => 
  data.value.filter(item => item.isActive)
)

// Lifecycle hooks
onMounted(async () => {
  await loadData()
})
</script>
```

### 2. Organizacja Logiki w Composables
```typescript
// composables/useWarhammer.ts
import { ref, computed } from 'vue'
import type { NPC, DiceRoll } from '@/types/warhammer'

export function useWarhammer() {
  const npcs = ref<NPC[]>([])
  
  const generateNPC = async (type: string): Promise<NPC> => {
    // Logika generowania NPC
  }
  
  const rollDice = (sides: number, count: number = 1): DiceRoll => {
    // Logika rzutu kostką
  }
  
  return {
    npcs: readonly(npcs),
    generateNPC,
    rollDice
  }
}
```

### 3. Props i Emits z TypeScript
```vue
<script setup lang="ts">
interface Props {
  title: string
  items: WarhammerItem[]
  isVisible?: boolean
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'item-selected', item: WarhammerItem): void
}

const props = withDefaults(defineProps<Props>(), {
  isVisible: true
})

const emit = defineEmits<Emits>()
</script>
```

## Zarządzanie Stanem (Pinia)

### Struktura Store
```typescript
// stores/adventureStore.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Adventure, Campaign } from '@/types/adventure'

export const useAdventureStore = defineStore('adventure', () => {
  // State
  const adventures = ref<Adventure[]>([])
  const currentCampaign = ref<Campaign | null>(null)
  
  // Getters
  const activeAdventures = computed(() => 
    adventures.value.filter(a => a.status === 'active')
  )
  
  // Actions
  const createAdventure = async (data: Partial<Adventure>) => {
    // Logika tworzenia przygody
  }
  
  const updateAdventure = async (id: string, data: Partial<Adventure>) => {
    // Logika aktualizacji przygody
  }
  
  return {
    adventures,
    currentCampaign,
    activeAdventures,
    createAdventure,
    updateAdventure
  }
})
```

## Lokalizacja (Polish Language)

### Struktura i18n
```typescript
// i18n/pl.ts
export default {
  tavern: {
    title: 'Karczma',
    npc: {
      generate: 'Generuj NPC',
      name: 'Imię',
      profession: 'Zawód',
      mood: 'Nastrój'
    },
    dialogue: {
      greeting: 'Witaj w karczmie!',
      farewell: 'Żegnaj, wędrowcze!'
    }
  },
  adventure: {
    title: 'Planer Przygód',
    create: 'Stwórz Przygodę',
    edit: 'Edytuj Przygodę',
    delete: 'Usuń Przygodę'
  }
}
```

### Użycie w komponentach
```vue
<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <h1>{{ t('tavern.title') }}</h1>
  <button @click="generateNPC">
    {{ t('tavern.npc.generate') }}
  </button>
</template>
```

## Warhammer Fantasy Terminology

### Słownik Terminów
- **Mistrz Gry (GM)** - Game Master
- **Bohater Niezależny (BN)** - Non-Player Character (NPC)
- **Karczma** - Tavern
- **Przygoda** - Adventure
- **Kampania** - Campaign
- **Rzut kostką** - Dice roll
- **Stary Świat** - The Old World
- **Imperium** - The Empire
- **Sigmar** - Sigmar (deity)

### Konwencje Nazewnictwa dla Warhammer
```typescript
// types/warhammer.ts
export interface WarhammerNPC {
  imie: string           // Imię
  nazwisko?: string      // Nazwisko
  zawod: string         // Zawód
  pochodzenie: string   // Pochodzenie
  nastroj: NPCMood      // Nastrój
  umiejetnosci: string[] // Umiejętności
}

export type NPCMood = 
  | 'przyjazny'    // Friendly
  | 'neutralny'    // Neutral
  | 'podejrzliwy'  // Suspicious
  | 'wrogi'        // Hostile
```

## Performance Guidelines

### 1. Lazy Loading Komponentów
```typescript
// router/index.ts
const routes = [
  {
    path: '/tavern',
    component: () => import('@/views/TavernView.vue')
  },
  {
    path: '/adventure',
    component: () => import('@/views/AdventureView.vue')
  }
]
```

### 2. Optymalizacja Reaktywności
```vue
<script setup lang="ts">
import { shallowRef, markRaw } from 'vue'

// Dla dużych obiektów bez głębokiej reaktywności
const largeDataset = shallowRef([])

// Dla obiektów, które nie powinny być reaktywne
const staticConfig = markRaw({
  apiEndpoints: { /* ... */ }
})
</script>
```

### 3. Memoizacja Computed Properties
```vue
<script setup lang="ts">
import { computed, ref } from 'vue'

const expensiveData = ref([])

const processedData = computed(() => {
  // Ciężkie obliczenia tylko gdy dane się zmienią
  return expensiveData.value.map(item => ({
    ...item,
    processed: heavyCalculation(item)
  }))
})
</script>
```

## Testing Guidelines

### Unit Tests dla Composables
```typescript
// tests/composables/useWarhammer.test.ts
import { describe, it, expect } from 'vitest'
import { useWarhammer } from '@/composables/useWarhammer'

describe('useWarhammer', () => {
  it('should generate valid NPC', () => {
    const { generateNPC } = useWarhammer()
    const npc = generateNPC('innkeeper')
    
    expect(npc).toHaveProperty('imie')
    expect(npc).toHaveProperty('zawod')
    expect(npc.zawod).toBe('karczmarz')
  })
})
```

### Component Tests
```typescript
// tests/components/TavernManager.test.ts
import { mount } from '@vue/test-utils'
import TavernManager from '@/components/tavern/TavernManager.vue'

describe('TavernManager', () => {
  it('renders tavern title', () => {
    const wrapper = mount(TavernManager)
    expect(wrapper.text()).toContain('Karczma')
  })
})
```
