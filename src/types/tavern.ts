// Tavern System Types for Warhammer GM Assistant

export interface TavernSession {
  id: string
  user_id: string
  campaign_id?: string
  tavern_name: string
  active_npcs: string[] // Array of NPC IDs
  atmosphere: TavernAtmosphere
  current_events: TavernEvent[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TavernAtmosphere {
  mood: 'jovial' | 'tense' | 'mysterious' | 'casual' | 'festive' | 'somber'
  crowdLevel: 'empty' | 'sparse' | 'moderate' | 'busy' | 'packed'
  noiseLevel: 'quiet' | 'normal' | 'loud' | 'raucous'
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night' | 'late_night'
  weather: 'clear' | 'rainy' | 'stormy' | 'foggy' | 'snowy'
  temperature: 'cold' | 'cool' | 'comfortable' | 'warm' | 'hot'
  lighting: 'dim' | 'normal' | 'bright' | 'flickering'
  music: boolean
  specialEvents: string[]
}

export interface TavernEvent {
  id: string
  type: 'arrival' | 'departure' | 'argument' | 'celebration' | 'news' | 'accident' | 'performance' | 'atmosphere_change' | 'mood_change' | 'conversation_start' | 'conversation_end'
  description: string
  participants: string[] // NPC IDs or 'player'
  timestamp: number
  impact: 'minor' | 'moderate' | 'major'
}

export interface TavernNPC {
  id: string
  name: string
  surname?: string
  race: WFRPRace
  career: string
  profession: string // Alias for career for compatibility
  personality: NPCPersonality
  relationships: Record<string, NPCRelationship>
  current_mood: NPCMood
  goals: NPCGoal[]
  backstory?: string
  background_story?: string // Alias for backstory
  speech_patterns: SpeechPatterns
  personality_traits?: Record<string, any>
  is_template: boolean
  is_public?: boolean
  created_at: string
  created_by?: string
  updated_at?: string
  // Enhanced properties for conversation system
  interaction_count?: number
  last_interaction?: string
}

export interface NPCPersonality {
  traits: {
    openness: number      // 1-10 (reserved to outgoing)
    agreeableness: number // 1-10 (hostile to friendly)
    conscientiousness: number // 1-10 (careless to dutiful)
    neuroticism: number   // 1-10 (calm to anxious)
    extraversion: number  // 1-10 (introverted to extraverted)
  }
  motivations: string[]
  fears: string[]
  values: string[]
  quirks: string[]
  secrets: string[]
}

export interface NPCRelationship {
  npc_id: string
  type: 'friend' | 'enemy' | 'rival' | 'lover' | 'family' | 'acquaintance' | 'business' | 'unknown'
  strength: number // 1-10 (weak to strong)
  history: string
  current_status: 'good' | 'neutral' | 'bad' | 'complicated'
}

export type NPCMood =
  | 'happy' | 'sad' | 'angry' | 'excited' | 'nervous' | 'calm'
  | 'suspicious' | 'friendly' | 'hostile' | 'neutral' | 'drunk'
  | 'tired' | 'energetic' | 'melancholic' | 'boastful' | 'secretive'
  | 'fearful' | 'bored' | 'mysterious'

export interface NPCGoal {
  id: string
  description: string
  type: 'short_term' | 'long_term' | 'immediate'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  progress: number // 0-100
  deadline?: number // timestamp
  related_npcs: string[]
}

export interface SpeechPatterns {
  formality: 'casual' | 'formal' | 'archaic' | 'crude'
  verbosity: 'terse' | 'normal' | 'verbose' | 'rambling'
  accent: string
  common_phrases: string[]
  vocabulary_level: 'simple' | 'average' | 'educated' | 'scholarly'
  emotional_expression: 'reserved' | 'normal' | 'expressive' | 'dramatic'
  humor_style?: 'dry' | 'sarcastic' | 'jovial' | 'dark' | 'none'
}

export interface TavernConversation {
  id: string
  session_id: string
  participants: ConversationParticipant[]
  messages: TavernMessage[]
  topic?: string
  mood: ConversationMood
  is_active: boolean
  started_at: string
  ended_at?: string
}

export interface ConversationParticipant {
  id: string // 'player' or NPC ID
  type: 'player' | 'npc'
  name: string
  role: 'initiator' | 'participant' | 'observer'
  engagement_level: number // 1-10
}

export interface TavernMessage {
  id: string
  speaker_id: string // 'player' or NPC ID
  speaker_name: string
  content: string
  type: 'dialogue' | 'action' | 'thought' | 'narration'
  emotion?: string
  timestamp: number
  reactions?: TavernMessageReaction[]
}

export interface TavernMessageReaction {
  npc_id: string
  reaction_type: 'laugh' | 'frown' | 'nod' | 'shake_head' | 'surprise' | 'anger' | 'interest' | 'boredom'
  intensity: number // 1-10
}

export type ConversationMood = 
  | 'casual' | 'serious' | 'heated' | 'jovial' | 'tense' 
  | 'mysterious' | 'romantic' | 'business' | 'gossip' | 'philosophical'

export type WFRPRace = 
  | 'Człowiek' | 'Elf' | 'Krasnolud' | 'Niziołek' 
  | 'Ork' | 'Goblin' | 'Skaven' | 'Beastman' | 'Mutant'

// Conversation Context for AI Generation
export interface ConversationContext {
  participants: TavernNPC[]
  current_topic?: string
  mood: ConversationMood
  atmosphere: TavernAtmosphere
  recent_events: TavernEvent[]
  relationships: Record<string, NPCRelationship>
  conversation_history: TavernMessage[]
  player_present: boolean
}

// AI Generation Request
export interface TavernAIRequest {
  context: ConversationContext
  speaking_npc: TavernNPC
  prompt_type: 'initiate' | 'respond' | 'react' | 'interrupt'
  target_length: 'short' | 'medium' | 'long'
  include_actions: boolean
}

// Tavern Engine State
export interface TavernEngineState {
  session: TavernSession
  npcs: Map<string, TavernNPC>
  active_conversations: Map<string, TavernConversation>
  conversation_queue: ConversationTrigger[]
  last_activity: number
  auto_mode: boolean
  player_focus?: string // conversation ID player is focused on
}

export interface ConversationTrigger {
  id: string
  trigger_time: number
  participants: string[]
  topic: string
  priority: number
  conditions: TriggerCondition[]
}

export interface TriggerCondition {
  type: 'time' | 'event' | 'mood' | 'relationship' | 'goal'
  condition: string
  value: any
}

// Events for real-time updates
export interface TavernEvent_Update {
  type: 'npc_join' | 'npc_leave' | 'conversation_start' | 'conversation_end'
       | 'message_sent' | 'atmosphere_change' | 'event_occurred'
       | 'session_created' | 'session_updated' | 'session_deleted'  // ✅ DODANO
       | 'npc_created' | 'npc_updated' | 'npc_deleted'              // ✅ DODANO
  data: any
  timestamp: number
}

// Configuration
export interface TavernConfig {
  max_npcs: number
  conversation_timeout: number // minutes
  auto_conversation_interval: number // minutes
  ai_model_preference: string
  language: 'pl' | 'en'
  atmosphere_update_interval: number // minutes
  enable_background_conversations: boolean
  player_interaction_mode: 'observer' | 'participant' | 'moderator'
}

// Enhanced Conversation System Types
export interface ConversationMessage {
  id: string
  type: 'player' | 'npc' | 'system' | 'event'
  content: string
  timestamp: number
  sender: MessageSender
  metadata?: MessageMetadata
  reactions?: MessageReaction[]
  replyTo?: ConversationMessage
}

export interface MessageSender {
  id: string
  name: string
  type: 'player' | 'npc' | 'system'
  mood?: string
  profession?: string
}

export interface MessageMetadata {
  agentId?: string
  confidence?: number
  processingTime?: number
  tokens?: number
}

export interface MessageReaction {
  emoji: string
  count: number
  users: string[]
}

export interface EnhancedConversationContext extends ConversationContext {
  sessionId?: string
  conversationMode?: 'single' | 'multi-npc' | 'group'
  activeConversations?: string[]
  conversationHistory?: ConversationMessage[]
}

// Additional types for enhanced chat system
export type SessionMood =
  | 'neutral'
  | 'tense'
  | 'lighthearted'
  | 'mysterious'
  | 'dramatic'
  | 'festive'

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
  | 'brawl'
  | 'celebration'
  | 'rumor'
  | 'merchant-arrival'
  | 'weather-change'
  | 'mysterious-stranger'
  | 'festival'
  | 'political-event'

export interface PlayerAction {
  action: string
  timestamp: number
  location?: string
  targetNPC?: string
}
