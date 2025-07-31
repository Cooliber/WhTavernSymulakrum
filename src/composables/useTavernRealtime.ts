// Real-time Tavern Updates with Supabase
import { ref, onMounted, onUnmounted } from 'vue'
import { useSupabase } from './useSupabase'
import type { 
  TavernSession, 
  TavernConversation, 
  TavernMessage,
  TavernEvent_Update 
} from '@/types/tavern'

export const useTavernRealtime = () => {
  const { supabase, user } = useSupabase()
  
  // State
  const isConnected = ref(false)
  const subscriptions = ref<any[]>([])
  const eventHandlers = ref<Map<string, Function[]>>(new Map())

  // Event handling
  const on = (event: string, handler: Function) => {
    if (!eventHandlers.value.has(event)) {
      eventHandlers.value.set(event, [])
    }
    eventHandlers.value.get(event)!.push(handler)
  }

  const off = (event: string, handler?: Function) => {
    if (!eventHandlers.value.has(event)) return
    
    if (handler) {
      const handlers = eventHandlers.value.get(event)!
      const index = handlers.indexOf(handler)
      if (index > -1) {
        handlers.splice(index, 1)
      }
    } else {
      eventHandlers.value.set(event, [])
    }
  }

  const emit = (event: string, data: any) => {
    const handlers = eventHandlers.value.get(event) || []
    handlers.forEach(handler => handler(data))
  }

  // Subscription management
  const subscribeToTavernSessions = async () => {
    if (!user.value) return

    const subscription = supabase
      .channel('tavern_sessions')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tavern_sessions',
          filter: `user_id=eq.${user.value.id}`
        },
        (payload) => {
          console.log('Tavern session change:', payload)
          
          const eventData: TavernEvent_Update = {
            type: payload.eventType === 'INSERT' ? 'session_created' : 
                  payload.eventType === 'UPDATE' ? 'session_updated' : 'session_deleted',
            data: payload.new || payload.old,
            timestamp: Date.now()
          }
          
          emit('session_change', eventData)
        }
      )
      .subscribe()

    subscriptions.value.push(subscription)
  }

  const subscribeToTavernConversations = async (sessionId: string) => {
    const subscription = supabase
      .channel(`tavern_conversations_${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tavern_conversations',
          filter: `session_id=eq.${sessionId}`
        },
        (payload) => {
          console.log('Tavern conversation change:', payload)
          
          const eventData: TavernEvent_Update = {
            type: payload.eventType === 'INSERT' ? 'conversation_start' : 
                  payload.eventType === 'UPDATE' ? 'message_sent' : 'conversation_end',
            data: payload.new || payload.old,
            timestamp: Date.now()
          }
          
          emit('conversation_change', eventData)
        }
      )
      .subscribe()

    subscriptions.value.push(subscription)
  }

  const subscribeToTavernNPCs = async () => {
    const subscription = supabase
      .channel('tavern_npcs')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tavern_npcs'
        },
        (payload) => {
          console.log('Tavern NPC change:', payload)
          
          const eventData: TavernEvent_Update = {
            type: payload.eventType === 'INSERT' ? 'npc_created' : 
                  payload.eventType === 'UPDATE' ? 'npc_updated' : 'npc_deleted',
            data: payload.new || payload.old,
            timestamp: Date.now()
          }
          
          emit('npc_change', eventData)
        }
      )
      .subscribe()

    subscriptions.value.push(subscription)
  }

  // Message broadcasting for real-time conversation updates
  const broadcastMessage = async (conversationId: string, message: TavernMessage) => {
    try {
      await supabase
        .channel(`conversation_${conversationId}`)
        .send({
          type: 'broadcast',
          event: 'new_message',
          payload: message
        })
    } catch (error) {
      console.error('Failed to broadcast message:', error)
    }
  }

  const subscribeToConversationMessages = async (conversationId: string) => {
    const subscription = supabase
      .channel(`conversation_${conversationId}`)
      .on('broadcast', { event: 'new_message' }, (payload) => {
        console.log('New message received:', payload)
        emit('new_message', payload.payload)
      })
      .subscribe()

    subscriptions.value.push(subscription)
  }

  // Presence tracking for active users in tavern
  const joinTavernPresence = async (sessionId: string, userName: string) => {
    try {
      const subscription = supabase
        .channel(`tavern_presence_${sessionId}`)
        .on('presence', { event: 'sync' }, () => {
          const state = subscription.presenceState()
          console.log('Tavern presence sync:', state)
          emit('presence_sync', state)
        })
        .on('presence', { event: 'join' }, ({ key, newPresences }) => {
          console.log('User joined tavern:', key, newPresences)
          emit('user_joined', { key, presences: newPresences })
        })
        .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
          console.log('User left tavern:', key, leftPresences)
          emit('user_left', { key, presences: leftPresences })
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await subscription.track({
              user_name: userName,
              online_at: new Date().toISOString(),
            })
          }
        })

      subscriptions.value.push(subscription)
    } catch (error) {
      console.error('Failed to join tavern presence:', error)
    }
  }

  const leaveTavernPresence = async (sessionId: string) => {
    const presenceChannel = subscriptions.value.find(
      sub => sub.topic === `tavern_presence_${sessionId}`
    )
    
    if (presenceChannel) {
      await presenceChannel.untrack()
    }
  }

  // Connection management
  const connect = async (sessionId?: string) => {
    try {
      if (!user.value) {
        console.warn('Cannot connect to realtime: user not authenticated')
        return false
      }

      // Subscribe to tavern sessions
      await subscribeToTavernSessions()
      
      // Subscribe to NPCs
      await subscribeToTavernNPCs()
      
      // Subscribe to specific session if provided
      if (sessionId) {
        await subscribeToTavernConversations(sessionId)
        await joinTavernPresence(sessionId, user.value.email || 'Anonymous')
      }

      isConnected.value = true
      console.log('Connected to tavern realtime')
      return true
    } catch (error) {
      console.error('Failed to connect to tavern realtime:', error)
      return false
    }
  }

  const disconnect = async () => {
    try {
      // Unsubscribe from all channels
      for (const subscription of subscriptions.value) {
        await supabase.removeChannel(subscription)
      }
      
      subscriptions.value = []
      eventHandlers.value.clear()
      isConnected.value = false
      
      console.log('Disconnected from tavern realtime')
    } catch (error) {
      console.error('Failed to disconnect from tavern realtime:', error)
    }
  }

  // Lifecycle
  onUnmounted(() => {
    disconnect()
  })

  return {
    // State
    isConnected,
    
    // Event handling
    on,
    off,
    emit,
    
    // Connection management
    connect,
    disconnect,
    
    // Specific subscriptions
    subscribeToTavernConversations,
    subscribeToConversationMessages,
    joinTavernPresence,
    leaveTavernPresence,
    
    // Broadcasting
    broadcastMessage
  }
}
