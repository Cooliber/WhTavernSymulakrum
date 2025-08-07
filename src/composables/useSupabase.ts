import { ref, computed, onMounted, onUnmounted } from 'vue'
import { supabase, auth, tables, handleSupabaseError, type User, type Campaign, type Generation } from '@/lib/supabase'

// Authentication composable with enhanced monitoring
export const useAuth = () => {
  const user = ref<User | null>(null)
  const isLoading = ref(false)
  const connectionStatus = ref<'connected' | 'connecting' | 'disconnected'>('disconnected')
  const lastActivity = ref<Date>(new Date())

  // Computed property for authentication status
  const isAuthenticated = computed(() => !!user.value)

  // Initialize connection monitoring
  const initConnectionMonitoring = async () => {
    try {
      // Check initial session
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        connectionStatus.value = 'connected'
        // Try to get user profile data, but don't fail if table doesn't exist
        try {
          const { data: userData } = await tables.users().select('*').eq('id', session.user.id).single()
          user.value = userData
        } catch (profileError) {
          console.warn('Could not load user profile, using auth data:', profileError)
          // Create a basic user object from auth data
          user.value = {
            id: session.user.id,
            email: session.user.email || '',
            name: session.user.user_metadata?.name || 'User',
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
            created_at: session.user.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as User
        }
      }
    } catch (error) {
      console.warn('Supabase connection error:', error)
      connectionStatus.value = 'disconnected'
    }

    // Monitor connection health
    const checkConnection = async () => {
      try {
        connectionStatus.value = 'connecting'
        const { data: { session } } = await supabase.auth.getSession()
        connectionStatus.value = session ? 'connected' : 'disconnected'
        lastActivity.value = new Date()
      } catch (error) {
        connectionStatus.value = 'disconnected'
        console.warn('Supabase connection lost:', error)
      }
    }

    // Check connection every 30 seconds
    const connectionInterval = setInterval(checkConnection, 30000)

    // Cleanup on unmount
    onUnmounted(() => {
      clearInterval(connectionInterval)
    })
  }

  // Listen for auth changes
  const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' && session) {
      // Try to get user profile data
      try {
        const { data: userData } = await tables.users().select('*').eq('id', session.user.id).single()
        user.value = userData
      } catch (profileError) {
        console.warn('Could not load user profile on signin, using auth data:', profileError)
        // Create a basic user object from auth data
        user.value = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.name || 'User',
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
          created_at: session.user.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as User
      }
      connectionStatus.value = 'connected'
    } else if (event === 'SIGNED_OUT') {
      user.value = null
      connectionStatus.value = 'disconnected'
    }
    lastActivity.value = new Date()
  })

  // Initialize monitoring on mount
  onMounted(() => {
    initConnectionMonitoring()
  })

  // Cleanup auth listener on unmount
  onUnmounted(() => {
    authListener?.subscription?.unsubscribe()
  })

  const signIn = async (email: string, password: string) => {
    isLoading.value = true
    try {
      const result = await auth.signIn(email, password)
      if (result.user) {
        // Try to get user profile data, but don't fail if it doesn't exist
        try {
          const { data: userData } = await tables.users().select('*').eq('id', result.user.id).single()
          user.value = userData
        } catch (profileError) {
          console.warn('Could not load user profile on signin, using auth data:', profileError)
          // Create a basic user object from auth data
          user.value = {
            id: result.user.id,
            email: result.user.email || '',
            name: result.user.user_metadata?.name || 'User',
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
            created_at: result.user.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as User
        }
      }
      return result
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    } finally {
      isLoading.value = false
    }
  }

  const signUp = async (email: string, password: string, name: string) => {
    isLoading.value = true
    try {
      const result = await auth.signUp(email, password, name)
      // User profile will be created automatically by the trigger
      return result
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    } finally {
      isLoading.value = false
    }
  }

  const signOut = async () => {
    try {
      await auth.signOut()
      user.value = null
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const updateProfile = async (data: Partial<User>) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { data: updated } = await tables.users()
        .update(data)
        .eq('id', user.value.id)
        .select()
        .single()

      user.value = updated as User
      return updated
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const updateTokenUsage = async (tokensUsed: number) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const currentSubscription = user.value.subscription
      const newTokensUsed = currentSubscription.tokensUsed + tokensUsed

      const { data: updated } = await tables.users()
        .update({
          subscription: {
            ...currentSubscription,
            tokensUsed: newTokensUsed,
          }
        })
        .eq('id', user.value.id)
        .select()
        .single()

      user.value = updated as User
      return updated
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  return {
    user: computed(() => user.value),
    isAuthenticated,
    isLoading: computed(() => isLoading.value),
    connectionStatus: computed(() => connectionStatus.value),
    lastActivity: computed(() => lastActivity.value),
    signIn,
    signUp,
    signOut,
    updateProfile,
    updateTokenUsage,
  }
}

// Campaigns composable
export const useCampaigns = () => {
  const { user } = useAuth()

  const createCampaign = async (campaignData: Omit<Campaign, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { data, error } = await tables.campaigns()
        .insert({
          ...campaignData,
          user_id: user.value.id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const getCampaigns = async (options: { activeOnly?: boolean } = {}) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      let query = tables.campaigns()
        .select('*')
        .eq('user_id', user.value.id)
        .order('updated_at', { ascending: false })

      if (options.activeOnly) {
        query = query.eq('is_active', true)
      }

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const updateCampaign = async (id: string, updates: Partial<Campaign>) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { data, error } = await tables.campaigns()
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.value.id)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const deleteCampaign = async (id: string) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { error } = await tables.campaigns()
        .delete()
        .eq('id', id)
        .eq('user_id', user.value.id)

      if (error) throw error
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  return {
    createCampaign,
    getCampaigns,
    updateCampaign,
    deleteCampaign,
  }
}

// Generations composable
export const useGenerations = () => {
  const { user } = useAuth()

  const createGeneration = async (generationData: Omit<Generation, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { data, error } = await tables.generations()
        .insert({
          ...generationData,
          user_id: user.value.id,
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const getGenerations = async (campaignId: string, options: { limit?: number } = {}) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      let query = tables.generations()
        .select('*')
        .eq('campaign_id', campaignId)
        .eq('user_id', user.value.id)
        .order('created_at', { ascending: false })

      if (options.limit) {
        query = query.limit(options.limit)
      }

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const toggleFavorite = async (id: string) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      // First get current state
      const { data: current } = await tables.generations()
        .select('is_favorite')
        .eq('id', id)
        .eq('user_id', user.value.id)
        .single()

      if (!current) throw new Error('Generation not found')

      // Toggle favorite status
      const { data, error } = await tables.generations()
        .update({ is_favorite: !current.is_favorite })
        .eq('id', id)
        .eq('user_id', user.value.id)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const updateGeneration = async (id: string, updates: Partial<Generation>) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { data, error } = await tables.generations()
        .update(updates)
        .eq('id', id)
        .eq('user_id', user.value.id)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  const deleteGeneration = async (id: string) => {
    if (!user.value) throw new Error('Not authenticated')

    try {
      const { error } = await tables.generations()
        .delete()
        .eq('id', id)
        .eq('user_id', user.value.id)

      if (error) throw error
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  return {
    createGeneration,
    getGenerations,
    toggleFavorite,
    updateGeneration,
    deleteGeneration,
  }
}

// Real-time subscriptions composable
export const useRealtime = () => {
  const subscriptions = new Map<string, any>()

  const subscribe = (table: string, callback: (payload: any) => void) => {
    const channel = supabase
      .channel(`public:${table}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
      .subscribe()

    subscriptions.set(table, channel)
    return channel
  }

  const unsubscribe = (table: string) => {
    const channel = subscriptions.get(table)
    if (channel) {
      supabase.removeChannel(channel)
      subscriptions.delete(table)
    }
  }

  const unsubscribeAll = () => {
    subscriptions.forEach((channel) => supabase.removeChannel(channel))
    subscriptions.clear()
  }

  return {
    subscribe,
    unsubscribe,
    unsubscribeAll,
  }
}

// Main Supabase composable that combines all functionality
export const useSupabase = () => {
  const auth = useAuth()
  const campaigns = useCampaigns()
  const generations = useGenerations()
  const realtime = useRealtime()

  return {
    ...auth,
    ...campaigns,
    ...generations,
    ...realtime,
    supabase,  // ✅ DODANO BRAKUJĄCY EKSPORT
    tables,    // ✅ DODANO BRAKUJĄCY EKSPORT
  }
}
