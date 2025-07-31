import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://owfelwsgdrmpxutpgngl.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im93ZmVsd3NnZHJtcHh1dHBnbmdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NjU1NzEsImV4cCI6MjA2OTU0MTU3MX0.HS-U-jv1wFwCmsgE2Ozou93zT7pniUiTdj1w4IDkdDs'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Types for Supabase tables (matching PocketBase collections)
export interface User {
  id: string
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
    expiresAt?: string
    tokensUsed: number
    tokensLimit: number
  }
  created_at: string
  updated_at: string
}

export interface Campaign {
  id: string
  user_id: string // User ID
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
  is_active: boolean
  is_public: boolean
  created_at: string
  updated_at: string
}

export interface Generation {
  id: string
  campaign_id: string // Campaign ID
  user_id: string // User ID
  type: 'adventure' | 'npc' | 'item' | 'map' | 'event' | 'location' | 'organization'
  title: string
  prompt: string
  content: any // JSON content
  metadata: {
    aiModel: string
    tokens: number
    cost: number
    generationTime: number
    version: string
  }
  tags: string[]
  is_favorite: boolean
  is_archived: boolean
  parent_id?: string // Parent generation ID
  created_at: string
  updated_at: string
}

export interface Conversation {
  id: string
  campaign_id: string // Campaign ID
  user_id: string // User ID
  npc_id: string
  npc_name: string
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
  is_active: boolean
  is_archived: boolean
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  campaign_id: string // Campaign ID
  user_id: string // User ID
  title: string
  description: string
  date: string
  duration: number // in minutes
  players: string[]
  events: Array<{
    timestamp: number
    type: string
    description: string
    participants: string[]
  }>
  generations_used: string[] // Generation IDs
  conversations_used: string[] // Conversation IDs
  notes: string
  is_completed: boolean
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  user_id: string // User ID
  type: 'adventure' | 'npc' | 'item' | 'prompt'
  name: string
  description: string
  content: any
  tags: string[]
  is_public: boolean
  usage_count: number
  rating: number
  rating_count: number
  created_at: string
  updated_at: string
}

export interface Feedback {
  id: string
  user_id: string // User ID
  target_type: 'generation' | 'template' | 'conversation'
  target_id: string
  rating: number // 1-5 stars
  comment?: string
  tags: string[] // "helpful", "accurate", "creative", etc.
  created_at: string
}

export interface Analytics {
  id: string
  user_id?: string // User ID (optional for anonymous events)
  event: string
  properties: any // JSON properties
  timestamp: number
  session_id: string
  created_at: string
}

// Authentication helper functions
export const auth = {
  // Sign in with email and password
  async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('Supabase signin error:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Auth signin error:', error)
      throw error
    }
  },

  // Sign up with email and password
  async signUp(email: string, password: string, name: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: undefined, // Disable email confirmation for now
          data: {
            name,
            preferences: {
              defaultAIModel: 'openai/gpt-3.5-turbo',
              theme: 'dark',
              language: 'pl',
              autoSave: true,
              notifications: true,
            },
            subscription: {
              tier: 'free',
              tokensUsed: 0,
              tokensLimit: 10000,
            },
          }
        }
      })

      if (error) {
        console.error('Supabase signup error:', error)
        throw error
      }

      return data
    } catch (error) {
      console.error('Auth signup error:', error)
      throw error
    }
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  // Get current user
  getCurrentUser() {
    return supabase.auth.getUser()
  },

  // Check if user is authenticated
  async isAuthenticated() {
    const { data: { session } } = await supabase.auth.getSession()
    return !!session
  },

  // Refresh authentication
  async refresh() {
    const { data, error } = await supabase.auth.refreshSession()
    if (error) throw error
    return data
  },

  // Get current session
  async getSession() {
    const { data: { session } } = await supabase.auth.getSession()
    return session
  },

  // Listen to auth changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }
}

// Database tables helper
export const tables = {
  users: () => supabase.from('users'),
  campaigns: () => supabase.from('campaigns'),
  generations: () => supabase.from('generations'),
  conversations: () => supabase.from('conversations'),
  sessions: () => supabase.from('sessions'),
  templates: () => supabase.from('templates'),
  feedback: () => supabase.from('feedback'),
  analytics: () => supabase.from('analytics'),
  // Tavern tables
  tavern_sessions: () => supabase.from('tavern_sessions'),
  tavern_npcs: () => supabase.from('tavern_npcs'),
  tavern_conversations: () => supabase.from('tavern_conversations'),
  // WFRP Lore tables
  wfrp_careers: () => supabase.from('wfrp_careers'),
  wfrp_creatures: () => supabase.from('wfrp_creatures'),
  wfrp_spells: () => supabase.from('wfrp_spells'),
  wfrp_skills: () => supabase.from('wfrp_skills'),
  wfrp_talents: () => supabase.from('wfrp_talents'),
}

// Real-time subscriptions helper
export const realtime = {
  // Subscribe to table changes
  subscribe(table: string, callback: (payload: any) => void) {
    return supabase
      .channel(`public:${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
      .subscribe()
  },

  // Unsubscribe from table changes
  unsubscribe(channel: any) {
    return supabase.removeChannel(channel)
  },
}

// Error handling helper
export const handleSupabaseError = (error: any) => {
  console.error('Supabase error:', error)

  if (error?.message) {
    // Handle specific Supabase error messages
    if (error.message.includes('Email address') && error.message.includes('invalid')) {
      return 'Proszę podać prawidłowy adres email'
    }
    if (error.message.includes('Password')) {
      return 'Hasło musi mieć co najmniej 6 znaków'
    }
    if (error.message.includes('User already registered')) {
      return 'Użytkownik z tym adresem email już istnieje'
    }
    if (error.message.includes('Invalid login credentials')) {
      return 'Nieprawidłowy email lub hasło'
    }
    if (error.message.includes('Email not confirmed')) {
      return 'Email nie został potwierdzony. Sprawdź swoją skrzynkę pocztową lub skontaktuj się z administratorem.'
    }
    return error.message
  }

  if (error?.details) {
    return error.details
  }

  if (error?.error_description) {
    return error.error_description
  }

  return 'Wystąpił nieoczekiwany błąd'
}

// Export the Supabase client as default
export default supabase
