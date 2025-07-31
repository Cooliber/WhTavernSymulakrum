// Unified System Types - Ensures consistency across all components
// This file defines the canonical data structures used throughout the application

import type { TavernNPC, TavernSession, TavernAtmosphere } from './tavern'
import type { EmotionalState, AutonomousEvent, NPCMemoryEvent } from './ai-agents'

// ============================================================================
// UNIFIED ENTITY IDENTIFIERS
// ============================================================================

export type EntityId = string
export type SessionId = string
export type NPCId = string
export type EventId = string
export type ConversationId = string

// ============================================================================
// UNIFIED NPC DATA STRUCTURE
// ============================================================================

export interface UnifiedNPC {
  // Core Identity
  id: NPCId
  session_id: SessionId
  name: string
  race: WFRPRace
  profession: string
  
  // Physical & Social
  appearance: NPCAppearance
  personality: UnifiedPersonality
  background: NPCBackground
  
  // Current State
  current_state: NPCCurrentState
  emotional_state: UnifiedEmotionalState
  relationships: Record<NPCId, UnifiedRelationship>
  
  // Behavioral
  behavior_patterns: UnifiedBehaviorPatterns
  speech_patterns: UnifiedSpeechPatterns
  goals: UnifiedGoal[]
  
  // System
  ai_agent_config: UnifiedAIConfig
  memory_events: NPCMemoryEvent[]
  
  // Metadata
  is_active: boolean
  is_template: boolean
  created_at: string
  updated_at: string
}

export interface NPCAppearance {
  age: number
  height: string
  build: 'thin' | 'average' | 'stocky' | 'muscular' | 'heavy'
  hair_color: string
  eye_color: string
  distinguishing_features: string[]
  clothing_style: string
  equipment: string[]
}

export interface NPCBackground {
  birthplace: string
  social_class: 'peasant' | 'merchant' | 'noble' | 'criminal' | 'clergy' | 'military'
  education_level: 'none' | 'basic' | 'apprentice' | 'journeyman' | 'master' | 'scholar'
  family_status: string
  notable_events: string[]
  secrets: string[]
  connections: string[]
}

export interface NPCCurrentState {
  location: string
  activity: NPCActivity
  mood: UnifiedMood
  health_status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
  intoxication_level: number // 0-100
  fatigue_level: number // 0-100
  stress_level: number // 0-100
  last_interaction: string
}

export type NPCActivity = 
  | 'drinking' | 'eating' | 'talking' | 'listening' | 'arguing' | 'laughing'
  | 'working' | 'gambling' | 'singing' | 'dancing' | 'sleeping' | 'reading'
  | 'waiting' | 'leaving' | 'arriving' | 'observing' | 'plotting'

// ============================================================================
// UNIFIED EMOTIONAL SYSTEM
// ============================================================================

export interface UnifiedEmotionalState {
  // Primary emotions (0-100)
  joy: number
  anger: number
  fear: number
  sadness: number
  disgust: number
  surprise: number
  trust: number
  
  // Complex emotions (0-100)
  contempt: number
  pride: number
  shame: number
  guilt: number
  envy: number
  love: number
  hate: number
  
  // Emotional metadata
  dominant_emotion: string
  emotional_intensity: number // 0-100
  emotional_stability: number // 0-100
  last_emotional_event: string
  emotional_memory_traces: EmotionalMemoryTrace[]
}

export interface EmotionalMemoryTrace {
  emotion: string
  intensity: number
  trigger_event: string
  timestamp: string
  decay_rate: number
  importance: number
}

export type UnifiedMood = 
  | 'ecstatic' | 'joyful' | 'content' | 'neutral' | 'melancholic' | 'sad' | 'depressed'
  | 'furious' | 'angry' | 'annoyed' | 'calm' | 'peaceful' | 'serene'
  | 'terrified' | 'afraid' | 'nervous' | 'confident' | 'bold' | 'reckless'
  | 'disgusted' | 'contemptuous' | 'indifferent' | 'curious' | 'fascinated'

// ============================================================================
// UNIFIED RELATIONSHIP SYSTEM
// ============================================================================

export interface UnifiedRelationship {
  target_npc_id: NPCId
  relationship_type: RelationshipType
  
  // Relationship dimensions (-100 to 100)
  affection: number      // Love/hate
  respect: number        // Respect/contempt
  trust: number         // Trust/distrust
  dominance: number     // Dominant/submissive
  
  // Relationship metadata
  strength: number      // 0-100 overall relationship strength
  stability: number     // 0-100 how stable the relationship is
  history: RelationshipEvent[]
  last_interaction: string
  interaction_frequency: number
  
  // Context
  public_knowledge: boolean
  secret_aspects: string[]
  mutual: boolean
}

export type RelationshipType = 
  | 'family' | 'friend' | 'lover' | 'spouse' | 'enemy' | 'rival'
  | 'ally' | 'mentor' | 'student' | 'employer' | 'employee'
  | 'acquaintance' | 'stranger' | 'business' | 'political'

export interface RelationshipEvent {
  event_type: string
  description: string
  emotional_impact: number
  relationship_change: Partial<UnifiedRelationship>
  timestamp: string
  witnesses: NPCId[]
}

// ============================================================================
// UNIFIED PERSONALITY SYSTEM
// ============================================================================

export interface UnifiedPersonality {
  // Big Five traits (0-100)
  traits: {
    openness: number
    conscientiousness: number
    extraversion: number
    agreeableness: number
    neuroticism: number
  }
  
  // WFRP-specific traits
  wfrp_traits: {
    courage: number
    honor: number
    pragmatism: number
    superstition: number
    ambition: number
    loyalty: number
  }
  
  // Behavioral tendencies
  motivations: string[]
  fears: string[]
  values: string[]
  quirks: string[]
  prejudices: string[]
  
  // Cultural background
  cultural_traits: string[]
  religious_beliefs: string[]
  political_views: string[]
}

export interface UnifiedBehaviorPatterns {
  autonomy_level: number      // 0-100
  social_tendency: number     // 0-100
  conflict_avoidance: number  // 0-100
  curiosity: number          // 0-100
  risk_tolerance: number     // 0-100
  leadership_tendency: number // 0-100
  
  decision_weights: {
    emotion: number
    logic: number
    social: number
    tradition: number
    self_interest: number
  }
  
  interaction_preferences: {
    preferred_group_size: number
    conversation_style: 'direct' | 'diplomatic' | 'evasive' | 'aggressive'
    humor_appreciation: number
    formality_preference: number
  }
}

export interface UnifiedSpeechPatterns {
  formality: 'crude' | 'casual' | 'formal' | 'archaic'
  verbosity: 'terse' | 'normal' | 'verbose' | 'rambling'
  accent: string
  dialect: string
  vocabulary_level: 'simple' | 'average' | 'educated' | 'scholarly'
  emotional_expression: 'reserved' | 'normal' | 'expressive' | 'dramatic'
  humor_style: 'none' | 'dry' | 'sarcastic' | 'jovial' | 'dark'
  common_phrases: string[]
  speech_quirks: string[]
  topics_of_interest: string[]
}

// ============================================================================
// UNIFIED GOAL SYSTEM
// ============================================================================

export interface UnifiedGoal {
  id: string
  description: string
  type: GoalType
  priority: GoalPriority
  
  // Progress tracking
  progress: number // 0-100
  status: GoalStatus
  deadline?: string
  
  // Dependencies
  prerequisites: string[]
  related_npcs: NPCId[]
  required_resources: string[]
  
  // Motivation
  motivation_strength: number // 0-100
  personal_importance: number // 0-100
  public_knowledge: boolean
  
  // Context
  origin: string // How this goal came about
  obstacles: string[]
  opportunities: string[]
  
  created_at: string
  updated_at: string
}

export type GoalType = 
  | 'survival' | 'wealth' | 'power' | 'knowledge' | 'love' | 'revenge'
  | 'family' | 'honor' | 'freedom' | 'security' | 'adventure' | 'service'

export type GoalPriority = 'low' | 'medium' | 'high' | 'urgent' | 'obsession'
export type GoalStatus = 'active' | 'paused' | 'completed' | 'failed' | 'abandoned'

// ============================================================================
// UNIFIED AI CONFIGURATION
// ============================================================================

export interface UnifiedAIConfig {
  agent_type: 'basic' | 'advanced' | 'master'
  autonomy_level: number // 0-100
  learning_rate: number // 0-1
  memory_retention_days: number
  
  // AI behavior settings
  creativity: number // 0-100
  consistency: number // 0-100
  reactivity: number // 0-100
  proactivity: number // 0-100
  
  // Generation preferences
  dialogue_style: 'authentic' | 'dramatic' | 'humorous' | 'serious'
  action_tendency: 'passive' | 'reactive' | 'proactive' | 'aggressive'
  
  // System settings
  active: boolean
  debug_mode: boolean
  last_ai_update: string
}

// ============================================================================
// UNIFIED EVENT SYSTEM
// ============================================================================

export interface UnifiedEvent {
  id: EventId
  session_id: SessionId
  
  // Event classification
  type: UnifiedEventType
  category: EventCategory
  scope: EventScope
  
  // Event content
  title: string
  description: string
  participants: NPCId[]
  location: string
  
  // Event mechanics
  trigger_conditions: EventTriggerConditions
  consequences: EventConsequence[]
  requirements: EventRequirement[]
  
  // Timing
  scheduled_time?: string
  executed_time?: string
  duration_minutes: number
  
  // Status
  status: EventStatus
  priority: number // 0-100
  
  // Impact
  emotional_impact: Record<NPCId, number>
  relationship_impact: Record<string, number>
  environmental_impact: Record<string, number>
  
  // Metadata
  created_at: string
  updated_at: string
}

export type UnifiedEventType = 
  | 'conversation' | 'argument' | 'celebration' | 'arrival' | 'departure'
  | 'accident' | 'discovery' | 'conflict' | 'romance' | 'business'
  | 'mystery' | 'performance' | 'news' | 'rumor' | 'challenge'

export type EventCategory = 'social' | 'economic' | 'political' | 'personal' | 'environmental' | 'supernatural'
export type EventScope = 'individual' | 'pair' | 'group' | 'tavern' | 'community'
export type EventStatus = 'pending' | 'active' | 'completed' | 'cancelled' | 'failed'

export interface EventTriggerConditions {
  time_based?: {
    after_minutes?: number
    at_time?: string
    recurring?: boolean
  }
  emotional_based?: {
    npc_id: NPCId
    emotion: keyof UnifiedEmotionalState
    threshold: number
    comparison: 'greater' | 'less' | 'equal'
  }
  relationship_based?: {
    npc_a: NPCId
    npc_b: NPCId
    relationship_aspect: keyof UnifiedRelationship
    threshold: number
  }
  environmental_based?: {
    atmosphere_condition: keyof TavernAtmosphere
    required_value: any
  }
  goal_based?: {
    npc_id: NPCId
    goal_id: string
    progress_threshold: number
  }
}

export interface EventConsequence {
  type: 'emotional' | 'relationship' | 'goal' | 'environmental' | 'memory'
  target: string
  effect: Record<string, any>
  probability: number // 0-1
  delay_minutes?: number
}

export interface EventRequirement {
  type: 'npc_present' | 'npc_absent' | 'relationship' | 'emotion' | 'goal' | 'item'
  condition: Record<string, any>
  required: boolean
}

// ============================================================================
// UNIFIED ENVIRONMENT SYSTEM
// ============================================================================

export interface UnifiedEnvironmentalState {
  // Physical conditions (0-100 scales)
  lighting: number
  temperature: number // Celsius
  noise_level: number
  air_quality: number
  cleanliness: number
  
  // Social conditions (0-100 scales)
  occupancy: number
  energy_level: number
  social_cohesion: number
  tension_level: number
  
  // Economic conditions
  price_modifier: number // 0.5-2.0
  service_quality: number // 0-100
  availability: number // 0-100
  
  // Temporal conditions
  time_of_day: number // 0-23
  weather_condition: WeatherCondition
  season: Season
  special_event: string | null
  
  // Calculated effects
  mood_modifier: number
  social_modifier: number
  comfort_modifier: number
  
  last_updated: string
}

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'foggy'
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

// ============================================================================
// UNIFIED SYSTEM STATE
// ============================================================================

export interface UnifiedSystemState {
  session: TavernSession
  npcs: Map<NPCId, UnifiedNPC>
  events: Map<EventId, UnifiedEvent>
  environment: UnifiedEnvironmentalState
  
  // System status
  active_systems: string[]
  system_health: Record<string, number>
  performance_metrics: SystemPerformanceMetrics
  
  // Real-time state
  active_conversations: ConversationId[]
  pending_events: EventId[]
  recent_changes: SystemChange[]
  
  last_update: string
}

export interface SystemPerformanceMetrics {
  response_time: number
  memory_usage: number
  cpu_usage: number
  error_rate: number
  uptime: number
  active_connections: number
}

export interface SystemChange {
  type: 'npc' | 'event' | 'environment' | 'relationship' | 'emotion'
  entity_id: string
  change_type: 'create' | 'update' | 'delete'
  changes: Record<string, any>
  timestamp: string
}

// ============================================================================
// UNIFIED API INTERFACES
// ============================================================================

export interface UnifiedAPIResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: Record<string, any>
  }
  metadata?: {
    timestamp: string
    request_id: string
    processing_time: number
  }
}

export interface UnifiedAPIRequest {
  action: string
  entity_type: 'npc' | 'event' | 'environment' | 'relationship' | 'session'
  entity_id?: string
  data?: Record<string, any>
  options?: {
    include_related?: boolean
    validate?: boolean
    async?: boolean
  }
}

// ============================================================================
// RACE DEFINITIONS
// ============================================================================

export type WFRPRace = 
  | 'human' | 'dwarf' | 'elf' | 'halfling'
  | 'beastman' | 'mutant' | 'skaven' | 'orc' | 'goblin'
