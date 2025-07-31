// Advanced AI Agent System Types for Autonomous Tavern NPCs

export interface EmotionalState {
  // Base emotions (0-100 scale)
  joy: number
  anger: number
  fear: number
  sadness: number
  disgust: number
  surprise: number
  trust: number
}

export interface RelationshipState {
  friendship: number    // -100 to 100
  romance: number      // 0 to 100
  rivalry: number      // 0 to 100
  respect: number      // -100 to 100
  trust: number        // -100 to 100
}

export interface NPCEmotionalStateRecord {
  id: string
  npc_id: string
  emotional_data: EmotionalState
  mood_state: string
  mood_intensity: number
  mood_decay_rate: number
  personality_traits: Record<string, any>
  last_updated: string
  created_at: string
}

export interface NPCRelationshipRecord {
  id: string
  npc_a_id: string
  npc_b_id: string
  relationship_data: RelationshipState
  relationship_type: string
  strength: number
  history: InteractionHistory[]
  last_interaction?: string
  created_at: string
  updated_at: string
}

export interface InteractionHistory {
  timestamp: string
  event_type: string
  description: string
  emotional_impact: number
  witnesses?: string[]
}

export interface NPCMemoryEvent {
  id: string
  npc_id: string
  event_type: string
  event_data: Record<string, any>
  participants: string[]
  emotional_impact: number
  memory_strength: number
  memory_tags: string[]
  location?: string
  session_id?: string
  created_at: string
}

export interface AutonomousEvent {
  id: string
  session_id: string
  event_type: string
  event_category: string
  participants: string[]
  event_data: Record<string, any>
  trigger_conditions: Record<string, any>
  scheduled_time?: string
  executed_time?: string
  status: 'pending' | 'executing' | 'completed' | 'cancelled'
  priority: number
  created_at: string
}

export interface BehaviorPatterns {
  autonomy_level: number      // 0-100: How independently the NPC acts
  social_tendency: number     // 0-100: How likely to engage with others
  conflict_avoidance: number  // 0-100: How much they avoid confrontation
  curiosity: number          // 0-100: How interested in new things
  loyalty: number            // 0-100: How loyal to friends/allies
}

export interface DecisionWeights {
  emotion: number    // Weight of emotional factors in decisions
  logic: number      // Weight of logical reasoning
  social: number     // Weight of social considerations
  random: number     // Weight of random/unpredictable factors
}

export interface NPCAgentConfig {
  id: string
  npc_id: string
  agent_type: string
  behavior_patterns: BehaviorPatterns
  decision_weights: DecisionWeights
  memory_retention_days: number
  learning_rate: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface ConversationContext {
  id: string
  session_id: string
  conversation_id: string
  participants: string[]
  context_data: Record<string, any>
  emotional_tone: string
  topic_tags: string[]
  started_at: string
  last_message_at: string
  status: 'active' | 'paused' | 'ended'
}

// AI Agent Action Types
export interface EmotionalTrigger {
  type: 'social' | 'environmental' | 'memory' | 'conflict' | 'achievement'
  source: string
  target?: string
  intensity: number
  context: Record<string, any>
}

export interface EmotionalResponse {
  emotional_change: Partial<EmotionalState>
  mood_change?: {
    new_mood: string
    intensity: number
  }
  behavioral_response: {
    action_type: string
    action_data: Record<string, any>
    dialogue?: string
    animation?: string
  }
  memory_formation: {
    event_type: string
    importance: number
    tags: string[]
  }
}

export interface AgentDecision {
  decision_type: string
  confidence: number
  reasoning: string[]
  emotional_factors: Record<string, number>
  social_factors: Record<string, number>
  chosen_action: {
    type: string
    parameters: Record<string, any>
    expected_outcome: string
  }
  alternatives_considered: Array<{
    action: string
    score: number
    reason_rejected: string
  }>
}

// Autonomous Event Types
export type EventType = 
  | 'conversation_start'
  | 'conversation_escalation'
  | 'conflict_resolution'
  | 'relationship_change'
  | 'mood_shift'
  | 'opportunistic_action'
  | 'environmental_response'
  | 'memory_triggered_action'

export interface EventTriggerConditions {
  time_based?: {
    after_minutes?: number
    at_time?: string
    recurring?: boolean
  }
  emotional_based?: {
    npc_id: string
    emotion: keyof EmotionalState
    threshold: number
    comparison: 'greater' | 'less' | 'equal'
  }
  relationship_based?: {
    npc_a: string
    npc_b: string
    relationship_type: keyof RelationshipState
    threshold: number
  }
  environmental_based?: {
    player_present: boolean
    npc_count_min?: number
    npc_count_max?: number
    location?: string
  }
}

// Agent Memory Types
export interface MemoryQuery {
  npc_id: string
  query_type: 'recent' | 'emotional' | 'relationship' | 'topic' | 'similar'
  parameters: {
    limit?: number
    time_range?: {
      start: string
      end: string
    }
    emotional_threshold?: number
    tags?: string[]
    similarity_query?: string
  }
}

export interface MemoryResult {
  memories: NPCMemoryEvent[]
  relevance_scores: number[]
  emotional_context: EmotionalState
  relationship_context: Record<string, RelationshipState>
}

// Agent Learning Types
export interface LearningEvent {
  npc_id: string
  event_type: string
  outcome: 'positive' | 'negative' | 'neutral'
  feedback_score: number
  context: Record<string, any>
  learned_patterns: string[]
}

export interface PersonalityTrait {
  name: string
  value: number        // -100 to 100
  stability: number    // 0-100: How resistant to change
  influences: string[] // What can modify this trait
}

// Warhammer Fantasy specific types
export interface WFRPPersonality {
  race: string
  background: string
  motivations: string[]
  fears: string[]
  loyalties: string[]
  prejudices: string[]
  speech_patterns: string[]
  cultural_traits: string[]
}

export interface WFRPEmotionalContext {
  current_threat_level: number
  chaos_influence: number
  religious_devotion: number
  social_status_awareness: number
  survival_instinct: number
}
