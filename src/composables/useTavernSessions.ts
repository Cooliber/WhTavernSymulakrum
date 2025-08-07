// Tavern Session Management Composable
import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import type {
  TavernSession,
  TavernAtmosphere,
  TavernEvent,
  TavernConversation,
  ConversationParticipant,
  TavernMessage  // ✅ DODANO BRAKUJĄCY IMPORT
} from '@/types/tavern'

export const useTavernSessions = () => {
  const { tables, user } = useSupabase()
  
  // State
  const currentSession = ref<TavernSession | null>(null)
  const conversations = ref<Map<string, TavernConversation>>(new Map())
  const recentEvents = ref<TavernEvent[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const activeConversations = computed(() => 
    Array.from(conversations.value.values()).filter(conv => conv.is_active)
  )
  
  const sessionActive = computed(() => currentSession.value?.is_active || false)

  // Default atmosphere settings
  const getDefaultAtmosphere = (): TavernAtmosphere => ({
    mood: 'casual',
    crowdLevel: 'moderate',
    noiseLevel: 'normal',
    timeOfDay: getCurrentTimeOfDay(),
    weather: 'clear',
    temperature: 'comfortable',
    lighting: 'normal',
    music: false,
    specialEvents: []
  })

  const getCurrentTimeOfDay = (): TavernAtmosphere['timeOfDay'] => {
    const hour = new Date().getHours()
    if (hour >= 6 && hour < 12) return 'morning'
    if (hour >= 12 && hour < 18) return 'afternoon'
    if (hour >= 18 && hour < 22) return 'evening'
    if (hour >= 22 || hour < 2) return 'night'
    return 'late_night'
  }

  // Session Management
  const createSession = async (campaignId?: string, tavernName?: string): Promise<TavernSession | null> => {
    try {
      loading.value = true
      error.value = null

      if (!user.value) throw new Error('User not authenticated')

      const sessionData = {
        user_id: user.value.id,
        campaign_id: campaignId,
        tavern_name: tavernName || 'Karczma Czerwonego Księżyca',
        active_npcs: [],
        atmosphere: getDefaultAtmosphere(),
        current_events: [],
        is_active: true
      }

      const { data, error: dbError } = await tables.tavern_sessions()
        .insert(sessionData)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        currentSession.value = data
        return data
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create session'
      console.error('Failed to create session:', err)
    } finally {
      loading.value = false
    }
    return null
  }

  const loadActiveSession = async (): Promise<TavernSession | null> => {
    try {
      loading.value = true
      error.value = null

      if (!user.value) return null

      const { data, error: dbError } = await tables.tavern_sessions()
        .select('*')
        .eq('user_id', user.value.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (dbError && dbError.code !== 'PGRST116') throw dbError // PGRST116 = no rows returned

      if (data) {
        currentSession.value = data
        await loadSessionConversations(data.id)
        return data
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load session'
      console.error('Failed to load session:', err)
    } finally {
      loading.value = false
    }
    return null
  }

  const endSession = async (): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null

      if (!currentSession.value) return false

      // End all active conversations
      const conversationUpdates = Array.from(conversations.value.values())
        .filter(conv => conv.is_active)
        .map(conv => 
          tables.tavern_conversations()
            .update({ is_active: false, ended_at: new Date().toISOString() })
            .eq('id', conv.id)
        )

      await Promise.all(conversationUpdates)

      // End the session
      const { error: dbError } = await tables.tavern_sessions()
        .update({ is_active: false })
        .eq('id', currentSession.value.id)

      if (dbError) throw dbError

      currentSession.value = null
      conversations.value.clear()
      recentEvents.value = []
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to end session'
      console.error('Failed to end session:', err)
    } finally {
      loading.value = false
    }
    return false
  }

  const updateAtmosphere = async (atmosphere: Partial<TavernAtmosphere>): Promise<boolean> => {
    try {
      if (!currentSession.value) return false

      const updatedAtmosphere = { ...currentSession.value.atmosphere, ...atmosphere }

      const { data, error: dbError } = await tables.tavern_sessions()
        .update({ atmosphere: updatedAtmosphere })
        .eq('id', currentSession.value.id)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        currentSession.value = data
        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to update atmosphere'
      console.error('Failed to update atmosphere:', err)
    }
    return false
  }

  const addNPCToSession = async (npcId: string): Promise<boolean> => {
    try {
      if (!currentSession.value) return false

      const updatedNPCs = [...currentSession.value.active_npcs, npcId]

      const { data, error: dbError } = await tables.tavern_sessions()
        .update({ active_npcs: updatedNPCs })
        .eq('id', currentSession.value.id)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        currentSession.value = data
        
        // Add arrival event
        await addEvent({
          type: 'arrival',
          description: `Nowy gość wszedł do karczmy`,
          participants: [npcId],
          impact: 'minor'
        })
        
        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to add NPC to session'
      console.error('Failed to add NPC to session:', err)
    }
    return false
  }

  const removeNPCFromSession = async (npcId: string): Promise<boolean> => {
    try {
      if (!currentSession.value) return false

      const updatedNPCs = currentSession.value.active_npcs.filter(id => id !== npcId)

      const { data, error: dbError } = await tables.tavern_sessions()
        .update({ active_npcs: updatedNPCs })
        .eq('id', currentSession.value.id)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        currentSession.value = data
        
        // Add departure event
        await addEvent({
          type: 'departure',
          description: `Gość opuścił karczmę`,
          participants: [npcId],
          impact: 'minor'
        })
        
        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to remove NPC from session'
      console.error('Failed to remove NPC from session:', err)
    }
    return false
  }

  // Event Management
  const addEvent = async (eventData: Omit<TavernEvent, 'id' | 'timestamp'>): Promise<boolean> => {
    try {
      if (!currentSession.value) return false

      const event: TavernEvent = {
        id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
        ...eventData
      }

      const updatedEvents = [...currentSession.value.current_events, event].slice(-20) // Keep last 20 events

      const { data, error: dbError } = await tables.tavern_sessions()
        .update({ current_events: updatedEvents })
        .eq('id', currentSession.value.id)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        currentSession.value = data
        recentEvents.value = updatedEvents.slice(-10) // Show last 10 events in UI
        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to add event'
      console.error('Failed to add event:', err)
    }
    return false
  }

  // Conversation Management
  const loadSessionConversations = async (sessionId: string): Promise<void> => {
    try {
      const { data, error: dbError } = await tables.tavern_conversations()
        .select('*')
        .eq('session_id', sessionId)
        .order('started_at', { ascending: false })

      if (dbError) throw dbError

      if (data) {
        conversations.value.clear()
        data.forEach(conv => conversations.value.set(conv.id, conv))
      }
    } catch (err) {
      console.error('Failed to load conversations:', err)
    }
  }

  const createConversation = async (
    participants: ConversationParticipant[],
    topic?: string,
    mood: TavernConversation['mood'] = 'casual'
  ): Promise<TavernConversation | null> => {
    try {
      if (!currentSession.value) return null

      const conversationData = {
        session_id: currentSession.value.id,
        participants,
        messages: [],
        topic,
        mood,
        is_active: true
      }

      const { data, error: dbError } = await tables.tavern_conversations()
        .insert(conversationData)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        conversations.value.set(data.id, data)

        // Add conversation start event
        await addEvent({
          type: 'conversation_start',
          description: `Rozpoczęła się rozmowa${topic ? ` na temat: ${topic}` : ''}`,
          participants: participants.map(p => p.id),
          impact: 'minor'
        })

        return data
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create conversation'
      console.error('Failed to create conversation:', err)
    }
    return null
  }

  // Add message to conversation
  const addMessageToConversation = async (
    conversationId: string,
    message: Omit<TavernMessage, 'id'>
  ): Promise<boolean> => {
    try {
      const conversation = conversations.value.get(conversationId)
      if (!conversation) return false

      const newMessage: TavernMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        ...message
      }

      const updatedMessages = [...conversation.messages, newMessage]

      const { data, error: dbError } = await tables.tavern_conversations()
        .update({ messages: updatedMessages })
        .eq('id', conversationId)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        conversations.value.set(conversationId, data)
        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to add message'
      console.error('Failed to add message:', err)
    }
    return false
  }

  // End conversation
  const endConversation = async (conversationId: string): Promise<boolean> => {
    try {
      const { data, error: dbError } = await tables.tavern_conversations()
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .eq('id', conversationId)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        conversations.value.set(conversationId, data)

        // Add conversation end event
        await addEvent({
          type: 'conversation_end',
          description: 'Rozmowa się zakończyła',
          participants: data.participants.map((p: any) => p.id),
          impact: 'minor'
        })

        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to end conversation'
      console.error('Failed to end conversation:', err)
    }
    return false
  }

  return {
    // State
    currentSession,
    conversations: conversations.value,
    activeConversations,
    recentEvents,
    sessionActive,
    loading,
    error,

    // Session Methods
    createSession,
    loadActiveSession,
    endSession,
    updateAtmosphere,
    addNPCToSession,
    removeNPCFromSession,

    // Event Methods
    addEvent,

    // Conversation Methods
    loadSessionConversations,
    createConversation,
    addMessageToConversation,
    endConversation,

    // Helpers
    getDefaultAtmosphere,
    getCurrentTimeOfDay
  }
}
