// API and backend-related type definitions

import type { Id } from 'convex/_generated/dataModel'

// Convex document types
export interface User {
  _id: Id<'users'>
  email: string
  name: string
  avatar?: string
  preferences: {
    defaultAIModel: string
    theme: 'dark' | 'light'
    language: 'en' | 'pl'
    autoSave: boolean
    notifications: boolean
  }
  subscription: {
    tier: 'free' | 'premium' | 'pro'
    expiresAt?: number
    tokensUsed: number
    tokensLimit: number
  }
  createdAt: number
  lastActiveAt: number
}

export interface CampaignDoc {
  _id: Id<'campaigns'>
  userId: Id<'users'>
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
  isPublic: boolean
  createdAt: number
  updatedAt: number
}

export interface GenerationDoc {
  _id: Id<'generations'>
  campaignId: Id<'campaigns'>
  userId: Id<'users'>
  type: 'adventure' | 'npc' | 'item' | 'map' | 'event' | 'location' | 'organization'
  title: string
  prompt: string
  content: any // Flexible structure for different content types
  metadata: {
    aiModel: string
    tokens: number
    cost: number
    generationTime: number
    version: string
  }
  tags: string[]
  isFavorite: boolean
  isArchived: boolean
  parentId?: Id<'generations'>
  createdAt: number
  updatedAt: number
}

export interface ConversationDoc {
  _id: Id<'conversations'>
  campaignId: Id<'campaigns'>
  userId: Id<'users'>
  npcId: string
  npcName: string
  title: string
  messages: Array<{
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: number
    metadata?: {
      emotion?: string
      action?: string
      context?: string
    }
  }>
  context: {
    location?: string
    situation?: string
    relationships: string[]
    previousEvents: string[]
  }
  isActive: boolean
  isArchived: boolean
  createdAt: number
  updatedAt: number
}

// API request/response types
export interface CreateCampaignRequest {
  name: string
  description: string
  settings: {
    defaultRace?: string
    preferredFaction?: string
    campaignTone: string
    playerCount: number
    experienceLevel: string
  }
  tags?: string[]
}

export interface GenerateContentRequest {
  campaignId: Id<'campaigns'>
  type: 'adventure' | 'npc' | 'item' | 'map' | 'event' | 'location' | 'organization'
  prompt: string
  parameters?: {
    race?: string
    faction?: string
    difficulty?: string
    tone?: string
    theme?: string
  }
}

export interface GenerateContentResponse {
  generationId: Id<'generations'>
  content: any
  metadata: {
    aiModel: string
    tokens: number
    cost: number
    generationTime: number
  }
}

export interface SendMessageRequest {
  conversationId: Id<'conversations'>
  message: string
}

export interface SendMessageResponse {
  messageId: string
  response: string
  timestamp: number
}

// OpenRouter API types
export interface OpenRouterRequest {
  model: string
  messages: Array<{
    role: 'system' | 'user' | 'assistant'
    content: string
  }>
  max_tokens?: number
  temperature?: number
  top_p?: number
  frequency_penalty?: number
  presence_penalty?: number
  stop?: string[]
}

export interface OpenRouterResponse {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: {
      role: string
      content: string
    }
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export interface OpenRouterError {
  error: {
    message: string
    type: string
    code?: string
  }
}

// AI Model configuration
export interface AIModel {
  id: string
  name: string
  provider: 'openai' | 'anthropic' | 'meta' | 'google'
  type: 'text' | 'chat' | 'image'
  maxTokens: number
  costPer1kTokens: number
  description: string
  strengths: string[]
  bestFor: string[]
}

export const AI_MODELS: AIModel[] = [
  {
    id: 'openai/gpt-4',
    name: 'GPT-4',
    provider: 'openai',
    type: 'chat',
    maxTokens: 8192,
    costPer1kTokens: 0.03,
    description: 'Most capable model for complex reasoning and creative tasks',
    strengths: ['Reasoning', 'Creativity', 'Code generation'],
    bestFor: ['Adventure generation', 'Complex NPCs', 'Detailed worldbuilding'],
  },
  {
    id: 'openai/gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    type: 'chat',
    maxTokens: 4096,
    costPer1kTokens: 0.002,
    description: 'Fast and cost-effective for most tasks',
    strengths: ['Speed', 'Cost-effectiveness', 'General knowledge'],
    bestFor: ['Quick generations', 'Simple NPCs', 'Basic conversations'],
  },
  {
    id: 'anthropic/claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    provider: 'anthropic',
    type: 'chat',
    maxTokens: 200000,
    costPer1kTokens: 0.015,
    description: 'Excellent for long-form content and nuanced conversations',
    strengths: ['Long context', 'Nuanced responses', 'Safety'],
    bestFor: ['Long adventures', 'Character conversations', 'Detailed lore'],
  },
  {
    id: 'anthropic/claude-3-haiku',
    name: 'Claude 3 Haiku',
    provider: 'anthropic',
    type: 'chat',
    maxTokens: 200000,
    costPer1kTokens: 0.0025,
    description: 'Fast and affordable with good quality',
    strengths: ['Speed', 'Cost', 'Reliability'],
    bestFor: ['Quick responses', 'Simple tasks', 'High-volume usage'],
  },
]

// Error types
export interface APIError {
  code: string
  message: string
  details?: any
  timestamp: number
}

export interface ValidationError {
  field: string
  message: string
  value?: any
}

// Pagination types
export interface PaginationParams {
  limit?: number
  cursor?: string
  order?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  data: T[]
  nextCursor?: string
  hasMore: boolean
  total?: number
}

// Search and filter types
export interface SearchParams {
  query?: string
  type?: string[]
  tags?: string[]
  dateRange?: {
    start: number
    end: number
  }
  sortBy?: 'createdAt' | 'updatedAt' | 'name' | 'relevance'
  sortOrder?: 'asc' | 'desc'
}

// Analytics types
export interface AnalyticsEvent {
  event: string
  properties: Record<string, any>
  timestamp: number
  sessionId: string
  userId?: Id<'users'>
}

export interface UsageStats {
  totalGenerations: number
  totalTokens: number
  totalCost: number
  generationsByType: Record<string, number>
  modelUsage: Record<string, number>
  dailyUsage: Array<{
    date: string
    generations: number
    tokens: number
    cost: number
  }>
}
