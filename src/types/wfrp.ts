// WFRP-specific type definitions

export interface WfrpRace {
  id: string
  name: string
  description: string
  traits: string[]
  bonuses: {
    characteristics?: Record<string, number>
    skills?: string[]
    talents?: string[]
  }
}

export interface WfrpCareer {
  id: string
  name: string
  class: 'Academic' | 'Burgher' | 'Courtier' | 'Peasant' | 'Ranger' | 'Riverfolk' | 'Rogue' | 'Warrior'
  description: string
  characteristics: string[]
  skills: string[]
  talents: string[]
  trappings: string[]
  careerPath: string[]
}

export interface WfrpCharacteristics {
  weaponSkill: number
  ballisticSkill: number
  strength: number
  toughness: number
  initiative: number
  agility: number
  dexterity: number
  intelligence: number
  willpower: number
  fellowship: number
}

export interface WfrpNPC {
  id: string
  name: string
  race: string
  career: string
  description: string
  personality: string[]
  motivations: string[]
  characteristics: WfrpCharacteristics
  skills: Record<string, number>
  talents: string[]
  trappings: string[]
  notes: string
  faction?: string
  location?: string
}

export interface WfrpAdventure {
  id: string
  title: string
  description: string
  background: string
  objectives: string[]
  scenes: WfrpScene[]
  npcs: WfrpNPC[]
  locations: WfrpLocation[]
  rewards: string[]
  complications: string[]
  hooks: string[]
  difficulty: 'Easy' | 'Average' | 'Hard' | 'Very Hard'
  estimatedDuration: string
  playerCount: string
}

export interface WfrpScene {
  id: string
  title: string
  description: string
  type: 'Combat' | 'Social' | 'Exploration' | 'Investigation' | 'Roleplay'
  objectives: string[]
  challenges: string[]
  npcs: string[] // NPC IDs
  locations: string[] // Location IDs
  rewards?: string[]
  consequences?: string[]
}

export interface WfrpLocation {
  id: string
  name: string
  type: 'Settlement' | 'Building' | 'Wilderness' | 'Dungeon' | 'Other'
  description: string
  features: string[]
  inhabitants: string[]
  secrets?: string[]
  connections?: string[]
}

export interface WfrpItem {
  id: string
  name: string
  type: 'Weapon' | 'Armour' | 'Equipment' | 'Magic Item' | 'Trade Good' | 'Other'
  description: string
  properties?: string[]
  value: string
  availability: 'Common' | 'Scarce' | 'Rare' | 'Exotic'
  encumbrance?: number
  qualities?: string[]
  flaws?: string[]
}

export interface WfrpFaction {
  id: string
  name: string
  type: 'Political' | 'Religious' | 'Criminal' | 'Military' | 'Academic' | 'Other'
  description: string
  goals: string[]
  methods: string[]
  allies: string[]
  enemies: string[]
  influence: 'Local' | 'Regional' | 'Provincial' | 'Imperial' | 'International'
  resources: string[]
}

// Generation-related types
export interface GenerationPrompt {
  type: 'adventure' | 'npc' | 'item' | 'location' | 'faction'
  prompt: string
  parameters: {
    race?: string
    career?: string
    faction?: string
    location?: string
    difficulty?: string
    tone?: string
    theme?: string
    playerCount?: number
    duration?: string
  }
}

export interface GenerationResult {
  id: string
  type: GenerationPrompt['type']
  prompt: string
  content: WfrpAdventure | WfrpNPC | WfrpItem | WfrpLocation | WfrpFaction
  metadata: {
    aiModel: string
    tokens: number
    cost: number
    generationTime: number
    timestamp: number
  }
}

// Campaign-related types
export interface Campaign {
  id: string
  name: string
  description: string
  settings: {
    defaultRace?: string
    preferredFaction?: string
    campaignTone: string
    playerCount: number
    experienceLevel: string
  }
  tags: string[]
  isActive: boolean
  createdAt: number
  updatedAt: number
  generations: GenerationResult[]
}

// Chat-related types
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  metadata?: {
    emotion?: string
    action?: string
    context?: string
  }
}

export interface NPCConversation {
  id: string
  npcId: string
  npcName: string
  title: string
  messages: ChatMessage[]
  context: {
    location?: string
    situation?: string
    relationships: string[]
    previousEvents: string[]
  }
  isActive: boolean
  createdAt: number
  updatedAt: number
}

// UI-related types
export interface LoadingState {
  isLoading: boolean
  message?: string
  progress?: number
}

export interface ErrorState {
  hasError: boolean
  message?: string
  code?: string
  details?: any
}

// Constants
export const WFRP_RACES: WfrpRace[] = [
  {
    id: 'human',
    name: 'Człowiek',
    description: 'Najliczniejsza i najbardziej zróżnicowana rasa w Starym Świecie',
    traits: ['Wszechstronny', 'Ambitny', 'Adaptowalny'],
    bonuses: {
      characteristics: { fellowship: 5 },
      skills: ['Plotkowanie', 'Targowanie'],
    },
  },
  {
    id: 'dwarf',
    name: 'Krasnolud',
    description: 'Krzepki lud z gór, mistrzowie rzemiosła i wojny',
    traits: ['Krzepki', 'Sprytny', 'Pamiętliwy'],
    bonuses: {
      characteristics: { toughness: 10, willpower: 10 },
      skills: ['Picie Alkoholu', 'Opanowanie'],
    },
  },
  {
    id: 'elf',
    name: 'Elf',
    description: 'Starożytne i pełne gracji istoty z naturalną skłonnością do magii',
    traits: ['Pełen gracji', 'Magiczny', 'Wyniosły'],
    bonuses: {
      characteristics: { initiative: 10, dexterity: 5 },
      skills: ['Spostrzegawczość', 'Występy'],
    },
  },
  {
    id: 'halfling',
    name: 'Niziołek',
    description: 'Mali ludzie znani ze swojego szczęścia i miłości do wygody',
    traits: ['Szczęśliwy', 'Dzielny', 'Kochający wygodę'],
    bonuses: {
      characteristics: { agility: 10, fellowship: 5 },
      skills: ['Unik', 'Intuicja'],
    },
  },
]

export const WFRP_FACTIONS = [
  'Imperium',
  'Kulty Chaosu',
  'Rycerze Bretońscy',
  'Twierdze Krasnoludów',
  'Dwory Elfów',
  'Klany Skavenów',
  'Plemiona Zielonoskórych',
  'Hrabiowie Wampirów',
  'Łowcy Czarownic',
  'Kolegia Magii',
  'Gildie Kupieckie',
  'Organizacje Przestępcze',
  'Zakony Religijne',
  'Domy Szlacheckie',
]

export const WFRP_LOCATIONS = [
  'Altdorf',
  'Nuln',
  'Middenheim',
  'Talabheim',
  'Marienburg',
  'Kislev',
  'Praag',
  'Karaz-a-Karak',
  'Athel Loren',
  'Couronne',
  'Reikland',
  'Stirland',
  'Averland',
  'Wissenland',
  'Ostermark',
  'Ostland',
]
