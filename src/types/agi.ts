/**
 * Typy TypeScript dla systemu AGI Warhammer Fantasy
 * Zgodne z regułami z .augment/rules/agi-agent-development.md
 */

// Podstawowe typy agentów
export type AgentRole = 
  | 'game-master'      // Główny Mistrz Gry
  | 'npc-generator'    // Generator postaci
  | 'dialogue-master'  // Specjalista od dialogów
  | 'adventure-planner'// Planer przygód
  | 'lore-keeper'      // Strażnik wiedzy o świecie
  | 'combat-manager'   // Zarządca walki
  | 'story-weaver'     // Tkacz opowieści

export type AgentCapability =
  | 'generate-npc'
  | 'create-dialogue'
  | 'plan-adventure'
  | 'manage-combat'
  | 'provide-lore'
  | 'weave-narrative'
  | 'make-decisions'

export interface BaseAgent {
  id: string
  name: string
  role: AgentRole
  systemPrompt: string
  model: string
  temperature: number
  maxTokens: number
  capabilities: AgentCapability[]
}

// Kontekst konwersacji
export interface ConversationContext {
  sessionId?: string
  currentLocation: Location | null
  activeNPCs: NPC[]
  sessionMood: SessionMood
  timeOfDay: TimeOfDay
  weather: Weather
  ongoingEvents: GameEvent[]
  recentPlayerActions: PlayerAction[]
}

export type SessionMood = 
  | 'neutral'
  | 'tense'
  | 'lighthearted'
  | 'mysterious'
  | 'dramatic'
  | 'comedic'

export type TimeOfDay = 
  | 'dawn'
  | 'morning'
  | 'day'
  | 'afternoon'
  | 'evening'
  | 'night'
  | 'midnight'

export type Weather = 
  | 'clear'
  | 'cloudy'
  | 'rainy'
  | 'stormy'
  | 'foggy'
  | 'snowy'

export interface Location {
  name: string
  type: LocationType
  description?: string
  atmosphere?: string
}

export type LocationType =
  | 'tavern'
  | 'city'
  | 'village'
  | 'wilderness'
  | 'dungeon'
  | 'castle'
  | 'temple'
  | 'market'

export interface NPC {
  id: string
  name: string
  race: string
  career: string
  mood: NPCMood
  description?: string
  goals?: string[]
  relationships?: Record<string, string>
}

export type NPCMood =
  | 'friendly'
  | 'neutral'
  | 'suspicious'
  | 'hostile'
  | 'drunk'
  | 'melancholic'
  | 'excited'

export interface GameEvent {
  id: string
  name: string
  description: string
  type: EventType
  isActive: boolean
  startTime: number
  endTime?: number
}

export type EventType =
  | 'festival'
  | 'market-day'
  | 'religious-ceremony'
  | 'political-event'
  | 'natural-disaster'
  | 'conflict'

export interface PlayerAction {
  action: string
  timestamp: number
  location?: string
  targetNPC?: string
}

// Intencje użytkownika
export interface UserIntent {
  intent: IntentType
  confidence: number
  entities: IntentEntities
  requires_multiple_agents: boolean
  suggested_agents: AgentRole[]
}

export type IntentType =
  | 'generate-npc'
  | 'create-adventure'
  | 'ask-lore'
  | 'continue-story'
  | 'manage-dialogue'
  | 'manage-combat'
  | 'explore-location'

export interface IntentEntities {
  location?: string
  character?: string
  action?: string
  theme?: string
  difficulty?: number
}

// Odpowiedzi agentów
export interface AgentResponse {
  content: string
  agentId: string
  agentRole: AgentRole
  confidence: number
  metadata?: ResponseMetadata
}

export interface ResponseMetadata {
  intent?: IntentType
  usedAgents?: string[]
  contextUpdated?: boolean
  error?: boolean
  processingTime?: number
  tokens?: number
}

// System pamięci
export interface MemoryEntry {
  id: string
  type: MemoryType
  content: string
  response: string
  timestamp: number
  importance: number
  emotionalImpact: number
  references: string[]
  tags?: string[]
}

export type MemoryType =
  | 'user-interaction'
  | 'npc-creation'
  | 'story-development'
  | 'combat-event'
  | 'lore-query'
  | 'character-development'
  | 'plot-critical'

export interface MemoryCluster {
  id: string
  theme: string
  entries: MemoryEntry[]
  importance: number
  lastAccessed: number
}

// Konwersacja
export interface ConversationTurn {
  id: string
  userInput: string
  agentResponse: AgentResponse
  context: ConversationContext
  timestamp: number
  intent: UserIntent
}

// Zaawansowane wzorce generowania
export interface DynamicAdventure {
  id: string
  title: string
  description: string
  theme: AdventureTheme
  difficulty: number
  estimatedSessions: number
  scenes: AdventureScene[]
  npcs: AdventureNPC[]
  locations: AdventureLocation[]
  interactiveElements: InteractiveElement[]
  adaptiveHooks: AdaptiveHook[]
}

export type AdventureTheme =
  | 'investigation'
  | 'exploration'
  | 'political-intrigue'
  | 'chaos-threat'
  | 'trade-mission'
  | 'defense'
  | 'rescue'
  | 'heist'

export interface AdventureScene {
  id: string
  title: string
  description: string
  type: SceneType
  orderIndex: number
  requirements?: string[]
  outcomes?: string[]
  challenges?: Challenge[]
}

export type SceneType =
  | 'combat'
  | 'social'
  | 'exploration'
  | 'investigation'
  | 'puzzle'
  | 'stealth'

export interface Challenge {
  type: ChallengeType
  difficulty: number
  description: string
  successOutcome: string
  failureOutcome: string
}

export type ChallengeType =
  | 'skill-test'
  | 'combat-encounter'
  | 'social-challenge'
  | 'environmental-hazard'
  | 'puzzle'

export interface AdventureNPC {
  id: string
  name: string
  role: NPCRole
  motivation: string
  secrets?: string[]
  relationships?: NPCRelationship[]
}

export type NPCRole =
  | 'ally'
  | 'enemy'
  | 'neutral'
  | 'informant'
  | 'quest-giver'
  | 'merchant'
  | 'authority'

export interface NPCRelationship {
  targetNPCId: string
  type: RelationshipType
  strength: number
  description?: string
}

export type RelationshipType =
  | 'friend'
  | 'enemy'
  | 'rival'
  | 'lover'
  | 'family'
  | 'business'
  | 'political'

export interface AdventureLocation {
  id: string
  name: string
  type: LocationType
  description: string
  atmosphere: string
  dangers?: string[]
  secrets?: string[]
  connections?: string[]
}

export interface InteractiveElement {
  id: string
  type: InteractiveType
  name: string
  description: string
  trigger: string
  effect: string
}

export type InteractiveType =
  | 'dialogue-option'
  | 'environmental-interaction'
  | 'item-discovery'
  | 'secret-passage'
  | 'trap'
  | 'puzzle-element'

export interface AdaptiveHook {
  type: HookType
  trigger: string
  content: string
  conditions?: string[]
}

export type HookType =
  | 'roleplay-opportunity'
  | 'combat-escalation'
  | 'plot-twist'
  | 'character-moment'
  | 'environmental-change'

// Preferencje graczy
export interface PlayerPreferences {
  enjoysRoleplay: boolean
  enjoysCombat: boolean
  enjoysExploration: boolean
  enjoysInvestigation: boolean
  preferredDifficulty: number
  preferredSessionLength: number
  favoriteThemes: AdventureTheme[]
}

// Konfiguracja systemu
export interface AGISystemConfig {
  maxShortTermMemory: number
  maxLongTermMemory: number
  memoryPromotionThreshold: number
  contextWindowSize: number
  defaultTemperature: number
  maxTokensPerResponse: number
  enableMemoryConsolidation: boolean
  enableAdaptiveHooks: boolean
}

// Metryki wydajności
export interface AGIMetrics {
  totalInteractions: number
  averageResponseTime: number
  averageConfidence: number
  memoryUtilization: number
  agentUsageStats: Record<AgentRole, number>
  errorRate: number
  userSatisfaction?: number
}

// Eksport wszystkich typów
export type {
  // Podstawowe
  BaseAgent,
  AgentRole,
  AgentCapability,
  
  // Kontekst
  ConversationContext,
  SessionMood,
  TimeOfDay,
  Weather,
  Location,
  LocationType,
  
  // NPC i wydarzenia
  NPC,
  NPCMood,
  GameEvent,
  EventType,
  PlayerAction,
  
  // Intencje i odpowiedzi
  UserIntent,
  IntentType,
  IntentEntities,
  AgentResponse,
  ResponseMetadata,
  
  // Pamięć
  MemoryEntry,
  MemoryType,
  MemoryCluster,
  ConversationTurn,
  
  // Przygody
  DynamicAdventure,
  AdventureTheme,
  AdventureScene,
  SceneType,
  Challenge,
  ChallengeType,
  
  // Konfiguracja
  PlayerPreferences,
  AGISystemConfig,
  AGIMetrics
}
