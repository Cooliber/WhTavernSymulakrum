<template>
  <div class="interactive-quest-board bg-wfrp-dark/95 border border-wfrp-gray-light rounded-lg overflow-hidden">
    <!-- Board Header -->
    <div class="bg-wfrp-gray/80 border-b border-wfrp-gray-light p-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medieval font-semibold text-wfrp-gold flex items-center gap-2">
          <ClipboardDocumentListIcon class="w-5 h-5" />
          {{ t('tavern.questBoard.title') }}
        </h3>
        <div class="flex items-center gap-2">
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="generateQuest"
            :disabled="isGenerating"
            title="Generuj nowe zadanie"
          >
            <SparklesIcon class="w-4 h-4" :class="{ 'animate-spin': isGenerating }" />
          </WfrpButton>
          <WfrpButton
            variant="ghost"
            size="sm"
            @click="refreshBoard"
            title="Odśwież tablicę"
          >
            <ArrowPathIcon class="w-4 h-4" />
          </WfrpButton>
        </div>
      </div>
    </div>

    <!-- Quest Board Content -->
    <div class="quest-board-content p-4 min-h-96 relative">
      <!-- Board Background -->
      <div class="absolute inset-0 opacity-10">
        <svg class="w-full h-full" viewBox="0 0 400 300">
          <!-- Wood grain pattern -->
          <defs>
            <pattern id="woodGrain" patternUnits="userSpaceOnUse" width="40" height="40">
              <rect width="40" height="40" fill="#8B4513"/>
              <path d="M0,10 Q20,5 40,10 T80,10" stroke="#654321" stroke-width="1" fill="none"/>
              <path d="M0,20 Q20,25 40,20 T80,20" stroke="#654321" stroke-width="1" fill="none"/>
              <path d="M0,30 Q20,35 40,30 T80,30" stroke="#654321" stroke-width="1" fill="none"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#woodGrain)"/>
        </svg>
      </div>

      <!-- Quest Notices -->
      <div class="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div v-if="quests.length === 0" 
             class="col-span-full text-center py-8">
          <ClipboardDocumentListIcon class="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h4 class="text-lg font-semibold text-gray-400 mb-2">
            {{ t('tavern.questBoard.empty') }}
          </h4>
          <p class="text-gray-500 mb-4">
            {{ t('tavern.questBoard.emptyDescription') }}
          </p>
          <WfrpButton
            variant="outline"
            @click="generateQuest"
            :disabled="isGenerating"
          >
            <PlusIcon class="w-4 h-4 mr-2" />
            {{ t('tavern.questBoard.generateFirst') }}
          </WfrpButton>
        </div>

        <!-- Quest Notice Cards -->
        <div v-for="quest in quests" 
             :key="quest.id"
             class="quest-notice relative transform transition-all duration-300 hover:scale-105 hover:z-20"
             :class="getQuestCardClass(quest)"
             @click="selectQuest(quest)">
          
          <!-- Parchment Background -->
          <div class="absolute inset-0 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-lg shadow-lg transform rotate-1"></div>
          <div class="absolute inset-0 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg shadow-md"></div>
          
          <!-- Quest Content -->
          <div class="relative p-4 cursor-pointer">
            <!-- Quest Header -->
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-2">
                <component :is="getQuestIcon(quest.type)" 
                           class="w-5 h-5 text-amber-800" />
                <span class="text-xs font-semibold text-amber-900 uppercase tracking-wide">
                  {{ t(`tavern.questBoard.types.${quest.type}`) }}
                </span>
              </div>
              
              <div class="flex items-center gap-1">
                <span class="text-xs px-2 py-1 rounded-full font-semibold"
                      :class="getDifficultyClass(quest.difficulty)">
                  {{ t(`tavern.questBoard.difficulty.${quest.difficulty}`) }}
                </span>
              </div>
            </div>

            <!-- Quest Title -->
            <h4 class="text-lg font-medieval font-bold text-amber-900 mb-2 leading-tight">
              {{ quest.title }}
            </h4>

            <!-- Quest Description -->
            <p class="text-sm text-amber-800 mb-3 leading-relaxed">
              {{ quest.description }}
            </p>

            <!-- Quest Details -->
            <div class="space-y-2 mb-3">
              <div v-if="quest.location" class="flex items-center gap-2 text-xs text-amber-700">
                <MapPinIcon class="w-3 h-3" />
                <span>{{ quest.location }}</span>
              </div>
              
              <div v-if="quest.timeLimit" class="flex items-center gap-2 text-xs text-amber-700">
                <ClockIcon class="w-3 h-3" />
                <span>{{ quest.timeLimit }}</span>
              </div>
              
              <div v-if="quest.requirements" class="flex items-center gap-2 text-xs text-amber-700">
                <UserGroupIcon class="w-3 h-3" />
                <span>{{ quest.requirements }}</span>
              </div>
            </div>

            <!-- Quest Reward -->
            <div class="border-t border-amber-300 pt-2">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-amber-900">
                  {{ t('tavern.questBoard.reward') }}:
                </span>
                <span class="text-sm font-bold text-amber-900">
                  {{ quest.reward }}
                </span>
              </div>
            </div>

            <!-- Quest Status -->
            <div class="absolute top-2 right-2">
              <div v-if="quest.isNew" 
                   class="w-3 h-3 bg-red-500 rounded-full animate-pulse"
                   title="Nowe zadanie"></div>
              <div v-else-if="quest.isUrgent" 
                   class="w-3 h-3 bg-orange-500 rounded-full animate-pulse"
                   title="Pilne zadanie"></div>
            </div>

            <!-- Pin/Nail Effect -->
            <div class="absolute -top-1 left-1/2 transform -translate-x-1/2">
              <div class="w-2 h-2 bg-gray-600 rounded-full shadow-md"></div>
              <div class="w-1 h-1 bg-gray-800 rounded-full mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quest Detail Modal -->
    <WfrpModal
      v-model="showQuestDetail"
      :title="selectedQuest?.title || ''"
      size="lg"
    >
      <div v-if="selectedQuest" class="space-y-4">
        <!-- Quest Header -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <component :is="getQuestIcon(selectedQuest.type)" 
                       class="w-6 h-6 text-wfrp-gold" />
            <div>
              <h3 class="text-xl font-medieval font-bold text-wfrp-gold">
                {{ selectedQuest.title }}
              </h3>
              <p class="text-sm text-gray-400">
                {{ t(`tavern.questBoard.types.${selectedQuest.type}`) }} • 
                {{ t(`tavern.questBoard.difficulty.${selectedQuest.difficulty}`) }}
              </p>
            </div>
          </div>
          
          <span class="text-lg font-bold text-wfrp-gold">
            {{ selectedQuest.reward }}
          </span>
        </div>

        <!-- Quest Description -->
        <div class="bg-wfrp-gray/30 rounded-lg p-4">
          <h4 class="font-semibold text-wfrp-gold mb-2">
            {{ t('tavern.questBoard.description') }}
          </h4>
          <p class="text-gray-300 leading-relaxed">
            {{ selectedQuest.fullDescription || selectedQuest.description }}
          </p>
        </div>

        <!-- Quest Details Grid -->
        <div class="grid grid-cols-2 gap-4">
          <div v-if="selectedQuest.location">
            <h5 class="font-semibold text-wfrp-gold mb-1">
              {{ t('tavern.questBoard.location') }}
            </h5>
            <p class="text-gray-300">{{ selectedQuest.location }}</p>
          </div>
          
          <div v-if="selectedQuest.timeLimit">
            <h5 class="font-semibold text-wfrp-gold mb-1">
              {{ t('tavern.questBoard.timeLimit') }}
            </h5>
            <p class="text-gray-300">{{ selectedQuest.timeLimit }}</p>
          </div>
          
          <div v-if="selectedQuest.requirements">
            <h5 class="font-semibold text-wfrp-gold mb-1">
              {{ t('tavern.questBoard.requirements') }}
            </h5>
            <p class="text-gray-300">{{ selectedQuest.requirements }}</p>
          </div>
          
          <div v-if="selectedQuest.contact">
            <h5 class="font-semibold text-wfrp-gold mb-1">
              {{ t('tavern.questBoard.contact') }}
            </h5>
            <p class="text-gray-300">{{ selectedQuest.contact }}</p>
          </div>
        </div>

        <!-- Quest Notes -->
        <div v-if="selectedQuest.notes" class="bg-wfrp-dark/50 rounded-lg p-4">
          <h4 class="font-semibold text-wfrp-gold mb-2">
            {{ t('tavern.questBoard.notes') }}
          </h4>
          <p class="text-gray-400 text-sm italic">
            {{ selectedQuest.notes }}
          </p>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-between">
          <WfrpButton
            variant="ghost"
            @click="showQuestDetail = false"
          >
            {{ t('common.close') }}
          </WfrpButton>
          
          <div class="flex gap-2">
            <WfrpButton
              variant="outline"
              @click="useQuestForSession"
              v-if="selectedQuest"
            >
              <PlayIcon class="w-4 h-4 mr-2" />
              {{ t('tavern.questBoard.useForSession') }}
            </WfrpButton>
            
            <WfrpButton
              variant="primary"
              @click="exportQuest"
              v-if="selectedQuest"
            >
              <DocumentArrowDownIcon class="w-4 h-4 mr-2" />
              {{ t('tavern.questBoard.export') }}
            </WfrpButton>
          </div>
        </div>
      </template>
    </WfrpModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from '@/composables/useI18n'
import WfrpButton from '@/components/ui/WfrpButton.vue'
import WfrpModal from '@/components/ui/WfrpModal.vue'
import {
  ClipboardDocumentListIcon,
  SparklesIcon,
  ArrowPathIcon,
  PlusIcon,
  MapPinIcon,
  ClockIcon,
  UserGroupIcon,
  PlayIcon,
  DocumentArrowDownIcon,
  BoltIcon,
  MagnifyingGlassIcon,
  TruckIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline'

// Props
interface Props {
  conversations?: any[]
  npcs?: any[]
  events?: any[]
}

const props = withDefaults(defineProps<Props>(), {
  conversations: () => [],
  npcs: () => [],
  events: () => []
})

// Emits
interface Emits {
  (e: 'quest-selected', quest: any): void
  (e: 'quest-generated', quest: any): void
  (e: 'quest-used', quest: any): void
}

const emit = defineEmits<Emits>()

// Composables
const { t } = useI18n()

// Reactive state
const quests = ref<any[]>([])
const selectedQuest = ref<any>(null)
const showQuestDetail = ref(false)
const isGenerating = ref(false)

// Quest templates
const questTemplates = [
  {
    type: 'combat',
    titles: [
      'Wyeliminuj Bandytów',
      'Oczyść Goblińskie Gniazdo',
      'Pokonaj Bestię z Lasu',
      'Rozpraw się z Mutantami',
      'Usuń Zagrożenie Orkowe',
      'Pokonaj Kultystów Chaosu',
      'Wyeliminuj Szkodniki',
      'Oczyść Ruiny z Nieumarłych'
    ],
    descriptions: [
      'Grupa bandytów terroryzuje kupców na szlaku handlowym. Potrzebni odważni wojownicy.',
      'Gobliny zaatakowały farmę. Hrabia oferuje nagrodę za oczyszczenie ich gniazda.',
      'Dziwna bestia pożera bydło w okolicy. Miejscowi proszą o pomoc.',
      'Mutanci z Chaosem zagrażają wiosce. Potrzebna natychmiastowa interwencja.'
    ],
    rewards: ['50 złotych monet', '75 złotych monet', '100 złotych monet', '150 złotych monet'],
    difficulties: ['easy', 'medium', 'hard', 'extreme']
  },
  {
    type: 'investigation',
    titles: [
      'Znajdź Zaginioną Osobę',
      'Rozwiąż Tajemnicę Zamku',
      'Odkryj Prawdę o Kulcie',
      'Zbadaj Dziwne Zjawiska'
    ],
    descriptions: [
      'Córka kupca zaginęła w drodze do miasta. Ostatnio widziana przy starym moście.',
      'W opuszczonym zamku dzieją się dziwne rzeczy. Ktoś musi to zbadać.',
      'Podejrzenia o działalność kultu w mieście. Potrzebne dyskretne śledztwo.',
      'Mieszkańcy wioski zgłaszają nadprzyrodzone zjawiska. Wymaga to zbadania.'
    ],
    rewards: ['40 złotych monet', '60 złotych monet', '80 złotych monet', '120 złotych monet'],
    difficulties: ['medium', 'medium', 'hard', 'hard']
  },
  {
    type: 'escort',
    titles: [
      'Eskortuj Kupca',
      'Chroń Dyplomatę',
      'Przeprowadź Karawanę',
      'Zabezpiecz Transport'
    ],
    descriptions: [
      'Kupiec potrzebuje ochrony w podróży do sąsiedniego miasta.',
      'Ważny dyplomata musi bezpiecznie dotrzeć na dwór hrabiego.',
      'Karawana z cennymi towarami wymaga eskortowania przez niebezpieczne tereny.',
      'Transport broni dla garnizonu musi dotrzeć na miejsce bez przeszkód.'
    ],
    rewards: ['30 złotych monet', '45 złotych monet', '65 złotych monet', '90 złotych monet'],
    difficulties: ['easy', 'medium', 'medium', 'hard']
  },
  {
    type: 'rescue',
    titles: [
      'Uratuj Zakładników',
      'Odbij Więźniów',
      'Ewakuuj Mieszkańców',
      'Pomóż Rannym'
    ],
    descriptions: [
      'Bandyci wzięli zakładników. Rodziny błagają o pomoc w ich uwolnieniu.',
      'Niewinni ludzie zostali uwięzieni przez skorumpowanego strażnika.',
      'Pożar zagraża wiosce. Potrzebna pomoc w ewakuacji mieszkańców.',
      'Po ataku potworów wielu jest rannych. Potrzebna pomoc medyczna i ochrona.'
    ],
    rewards: ['35 złotych monet', '55 złotych monet', '70 złotych monet', '95 złotych monet'],
    difficulties: ['medium', 'hard', 'easy', 'medium']
  },
  {
    type: 'mystery',
    titles: [
      'Rozwiąż Zagadkę Znikających Ludzi',
      'Odkryj Tajemnicę Nawiedzonych Ruin',
      'Zbadaj Dziwne Zjawiska w Lesie',
      'Rozwikłaj Sprawę Przeklętego Artefaktu',
      'Znajdź Źródło Dziwnych Snów',
      'Odkryj Prawdę o Starożytnej Przepowiedni'
    ],
    descriptions: [
      'Mieszkańcy wioski znikają bez śladu. Ostatnio widziano ich przy starym cmentarzu.',
      'W ruinach zamku słychać dziwne dźwięki i widać światła. Nikt nie odważy się zbadać.',
      'Las wydaje dziwne dźwięki, a zwierzęta uciekają. Coś tam nie gra.',
      'Starożytny artefakt przynosi pecha wszystkim, którzy go dotykają.',
      'Całe miasto ma te same koszmary. Musi być jakiś powód.',
      'Stara przepowiednia zaczyna się spełniać. Trzeba dowiedzieć się więcej.'
    ],
    rewards: ['60 złotych monet', '80 złotych monet', '100 złotych monet', '120 złotych monet', '90 złotych monet', '110 złotych monet'],
    difficulties: ['medium', 'hard', 'hard', 'extreme', 'medium', 'hard']
  }
]

const locations = [
  'Stary Fort na Przełęczy',
  'Mroczny Las',
  'Opuszczona Kopalnia',
  'Ruiny Zamku Drachenfels',
  'Wioska Grünwald',
  'Szlak Handlowy do Altdorfu',
  'Bagna Mglistej Doliny',
  'Klasztor na Wzgórzu'
]

const contacts = [
  'Burmistrz Wilhelm',
  'Kapitan Straży Marcus',
  'Kupiec Johann',
  'Ksiądz Sigmar',
  'Hrabia von Kessel',
  'Stara Wiedźma Agatha',
  'Karczmarz Hans',
  'Wędrowny Bard'
]

// Methods
const generateQuest = async () => {
  isGenerating.value = true

  try {
    // Simulate AI generation delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    const template = questTemplates[Math.floor(Math.random() * questTemplates.length)]
    const titleIndex = Math.floor(Math.random() * template.titles.length)

    const quest = {
      id: `quest-${Date.now()}`,
      type: template.type,
      title: template.titles[titleIndex],
      description: template.descriptions[titleIndex],
      fullDescription: generateFullDescription(template.type, template.descriptions[titleIndex]),
      reward: template.rewards[titleIndex],
      difficulty: template.difficulties[titleIndex],
      location: locations[Math.floor(Math.random() * locations.length)],
      contact: contacts[Math.floor(Math.random() * contacts.length)],
      timeLimit: generateTimeLimit(),
      requirements: generateRequirements(template.type),
      notes: generateNotes(),
      isNew: true,
      isUrgent: Math.random() > 0.7,
      createdAt: Date.now()
    }

    quests.value.unshift(quest)

    // Mark as not new after 10 seconds
    setTimeout(() => {
      quest.isNew = false
    }, 10000)

    emit('quest-generated', quest)

  } catch (error) {
    console.error('Failed to generate quest:', error)
  } finally {
    isGenerating.value = false
  }
}

const generateFullDescription = (type: string, baseDescription: string) => {
  const extensions = {
    combat: [
      'Wrogowie są dobrze uzbrojeni i znają teren.',
      'Miejscowi oferują dodatkowe informacje o przeciwnikach.',
      'Możliwa jest negocjacja, ale mało prawdopodobna.'
    ],
    investigation: [
      'Świadkowie mogą być niechętni do mówienia.',
      'Niektóre ślady mogą prowadzić na manowce.',
      'Prawda może być bardziej skomplikowana niż się wydaje.'
    ],
    escort: [
      'Trasa prowadzi przez niebezpieczne tereny.',
      'Możliwe są zasadzki na określonych odcinkach.',
      'Klient może ukrywać prawdziwy powód podróży.'
    ],
    rescue: [
      'Czas jest kluczowy - każda zwłoka może kosztować życie.',
      'Sytuacja może być bardziej skomplikowana niż początkowo sądzono.',
      'Potrzebne może być specjalne wyposażenie.'
    ]
  }

  const extension = extensions[type as keyof typeof extensions]
  const randomExtension = extension[Math.floor(Math.random() * extension.length)]

  return `${baseDescription} ${randomExtension}`
}

const generateTimeLimit = () => {
  const limits = [
    'Do końca tygodnia',
    'Jak najszybciej',
    'W ciągu 3 dni',
    'Do następnego pełni księżyca',
    'Przed zimą',
    'Natychmiast'
  ]
  return limits[Math.floor(Math.random() * limits.length)]
}

const generateRequirements = (type: string) => {
  const requirements = {
    combat: ['2-4 wojowników', 'Doświadczeni w walce', 'Własne uzbrojenie'],
    investigation: ['Dyskretni śledczy', '1-2 osoby', 'Umiejętności społeczne'],
    escort: ['3-5 strażników', 'Znajomość szlaków', 'Własne konie'],
    rescue: ['Szybka grupa', 'Umiejętności medyczne mile widziane', '2-6 osób']
  }

  const typeRequirements = requirements[type as keyof typeof requirements]
  return typeRequirements[Math.floor(Math.random() * typeRequirements.length)]
}

const generateNotes = () => {
  const notes = [
    'Płatność po wykonaniu zadania.',
    'Dodatkowa nagroda za szybkie wykonanie.',
    'Możliwość stałej współpracy.',
    'Dyskrecja jest kluczowa.',
    'Kontakt tylko w określonych godzinach.',
    'Zadanie może być niebezpieczniejsze niż się wydaje.'
  ]

  if (Math.random() > 0.5) {
    return notes[Math.floor(Math.random() * notes.length)]
  }
  return undefined
}

const selectQuest = (quest: any) => {
  selectedQuest.value = quest
  showQuestDetail.value = true
  emit('quest-selected', quest)
}

const refreshBoard = () => {
  // Simulate refreshing - in real app this would fetch from API
  quests.value = quests.value.map(quest => ({
    ...quest,
    isNew: false
  }))
}

const useQuestForSession = () => {
  if (selectedQuest.value) {
    emit('quest-used', selectedQuest.value)
    showQuestDetail.value = false
  }
}

const exportQuest = () => {
  if (selectedQuest.value) {
    const questData = {
      ...selectedQuest.value,
      exportedAt: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(questData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `quest-${selectedQuest.value.title.replace(/\s+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
}

// Utility methods
const getQuestIcon = (type: string) => {
  const icons = {
    combat: BoltIcon,
    investigation: MagnifyingGlassIcon,
    escort: TruckIcon,
    rescue: ShieldCheckIcon,
    mystery: SparklesIcon
  }
  return icons[type as keyof typeof icons] || ExclamationTriangleIcon
}

const getQuestCardClass = (quest: any) => {
  const classes = ['quest-notice']

  if (quest.isNew) classes.push('ring-2 ring-red-400')
  if (quest.isUrgent) classes.push('ring-2 ring-orange-400')

  return classes.join(' ')
}

const getDifficultyClass = (difficulty: string) => {
  const classes = {
    easy: 'bg-green-200 text-green-800',
    medium: 'bg-yellow-200 text-yellow-800',
    hard: 'bg-orange-200 text-orange-800',
    extreme: 'bg-red-200 text-red-800'
  }
  return classes[difficulty as keyof typeof classes] || classes.medium
}

// Auto-generate initial quests
onMounted(() => {
  // Generate 2-3 initial quests
  const initialCount = 2 + Math.floor(Math.random() * 2)
  for (let i = 0; i < initialCount; i++) {
    setTimeout(() => generateQuest(), i * 500)
  }
})
</script>
