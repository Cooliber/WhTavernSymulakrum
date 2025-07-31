// Warhammer Fantasy Roleplay Lore Data Types

// Core career system
export interface WFRPCareer {
  id: string
  name: string
  skills: string[]
  talents: string[]
  trappings: string[]
  description: string
  class?: CareerClass
  careergroup?: CareerGroup
  advancement?: CareerAdvancement[]
}

export type CareerClass = 'Academic' | 'Burgher' | 'Courtier' | 'Peasant' | 'Ranger' | 'Riverfolk' | 'Rogue' | 'Warrior'

export type CareerGroup = 
  | 'Academics' | 'Burghers' | 'Courtiers' | 'Peasants' | 'Rangers' 
  | 'Riverfolk' | 'Rogues' | 'Warriors' | 'Priests' | 'Wizards'

export interface CareerAdvancement {
  level: number
  advances: {
    characteristics: Record<string, number>
    skills: string[]
    talents: string[]
  }
}

// Bestiary system
export interface WFRPCreature {
  id: string
  name: string
  characteristics: CreatureCharacteristics
  traits: string[]
  skills: string[]
  talents: string[]
  description: string
  habitat: string[]
  rarity: CreatureRarity
  size?: CreatureSize
  movement?: number
  armour?: CreatureArmour
  weapons?: CreatureWeapon[]
}

export interface CreatureCharacteristics {
  ws: number    // Weapon Skill
  bs: number    // Ballistic Skill
  s: number     // Strength
  t: number     // Toughness
  i: number     // Initiative
  ag: number    // Agility
  dex: number   // Dexterity
  int: number   // Intelligence
  wp: number    // Willpower
  fel: number   // Fellowship
  w: number     // Wounds
}

export type CreatureRarity = 'Common' | 'Uncommon' | 'Rare' | 'Very Rare' | 'Extinct'
export type CreatureSize = 'Tiny' | 'Little' | 'Small' | 'Average' | 'Large' | 'Enormous' | 'Monstrous'

export interface CreatureArmour {
  head: number
  body: number
  arms: number
  legs: number
}

export interface CreatureWeapon {
  name: string
  damage: string
  qualities: string[]
  range?: string
}

// Magic system
export interface WFRPSpell {
  id: string
  name: string
  cn: number           // Casting Number
  range: string
  target: string
  duration: string
  effect: string
  lore: MagicLore
  ingredients?: string[]
  overcast?: OvercastEffect[]
}

export type MagicLore = 
  | 'Petty' | 'Arcane' | 'Bright' | 'Celestial' | 'Gold' | 'Grey' | 'Jade' 
  | 'Light' | 'Amber' | 'Amethyst' | 'Divine' | 'Necromancy' | 'Chaos' | 'Daemonology'

export interface OvercastEffect {
  value: number
  effect: string
}

// Skills system
export interface WFRPSkill {
  id: string
  name: string
  characteristic: SkillCharacteristic
  type: SkillType
  description: string
  specializations?: string[]
  grouped?: boolean
}

export type SkillCharacteristic = 'WS' | 'BS' | 'S' | 'T' | 'I' | 'Ag' | 'Dex' | 'Int' | 'WP' | 'Fel'
export type SkillType = 'Basic' | 'Advanced'

// Talents system
export interface WFRPTalent {
  id: string
  name: string
  description: string
  tests: string
  maxRank: number
  prerequisites?: string[]
  type: TalentType
}

export type TalentType = 'Basic' | 'Advanced' | 'Blessing' | 'Miracle' | 'Mutation'

// Traits system
export interface WFRPTrait {
  id: string
  name: string
  description: string
  type: TraitType
  rating?: number
}

export type TraitType = 
  | 'Physical' | 'Mental' | 'Social' | 'Corruption' | 'Creature' 
  | 'Special' | 'Weapon' | 'Armour' | 'Ammunition'

// Equipment system
export interface WFRPTrapping {
  id: string
  name: string
  description: string
  type: TrappingType
  availability: Availability
  price?: Price
  encumbrance?: number
  qualities?: string[]
  flaws?: string[]
}

export type TrappingType = 
  | 'Weapon' | 'Armour' | 'Ammunition' | 'Container' | 'Clothing' 
  | 'Food & Drink' | 'Tools & Kits' | 'Books & Documents' | 'Trade Tools'
  | 'Religious Items' | 'Miscellaneous'

export interface Price {
  gc: number  // Gold Crowns
  ss: number  // Silver Shillings
  bp: number  // Brass Pennies
}

export type Availability = 'Common' | 'Scarce' | 'Rare' | 'Exotic'

// Diseases and conditions
export interface WFRPDisease {
  id: string
  name: string
  description: string
  contraction: string
  incubation: string
  duration: string
  symptoms: DiseaseSymptom[]
  treatment?: string
}

export interface DiseaseSymptom {
  stage: number
  effect: string
  test?: string
}

// Mutations
export interface WFRPMutation {
  id: string
  name: string
  description: string
  type: MutationType
  severity: MutationSeverity
  effects: string[]
}

export type MutationType = 'Physical' | 'Mental' | 'Cosmetic' | 'Beneficial'
export type MutationSeverity = 'Minor' | 'Major' | 'Catastrophic'

// Random tables
export interface WFRPTable {
  id: string
  name: string
  description: string
  type: TableType
  entries: TableEntry[]
}

export type TableType = 
  | 'Random Encounter' | 'Weather' | 'Tavern Events' | 'NPC Generator' 
  | 'Treasure' | 'Complications' | 'Rumors' | 'Names'

export interface TableEntry {
  roll: string | number
  result: string
  description?: string
}

// Journal entries and lore
export interface WFRPJournalEntry {
  id: string
  name: string
  content: string
  type: JournalType
  tags: string[]
  references?: string[]
}

export type JournalType = 
  | 'Location' | 'History' | 'Religion' | 'Culture' | 'Politics' 
  | 'Geography' | 'Organizations' | 'Events' | 'Legends'

// Prayers and divine magic
export interface WFRPPrayer {
  id: string
  name: string
  range: string
  target: string
  duration: string
  effect: string
  deity: string
  type: PrayerType
}

export type PrayerType = 'Blessing' | 'Miracle'

// Psychology and mental traits
export interface WFRPPsychology {
  id: string
  name: string
  description: string
  effects: string[]
  triggers?: string[]
}

// Critical hits and injuries
export interface WFRPCritical {
  id: string
  name: string
  location: HitLocation
  severity: CriticalSeverity
  effect: string
  duration?: string
}

export type HitLocation = 'Head' | 'Body' | 'Arm' | 'Leg'
export type CriticalSeverity = 'Light' | 'Moderate' | 'Serious' | 'Grievous' | 'Fatal'

export interface WFRPInjury {
  id: string
  name: string
  description: string
  location: HitLocation
  effects: string[]
  treatment?: string
  healingTime?: string
}

// Compendium data structure (matches the JSON files)
export interface WFRPCompendium<T> {
  label: string
  mapping: Record<string, any>
  entries: T[]
}

// Search and filtering
export interface LoreSearchFilter {
  type?: string[]
  rarity?: string[]
  lore?: string[]
  characteristic?: string[]
  tags?: string[]
  query?: string
}

export interface LoreSearchResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  filters: LoreSearchFilter
}
