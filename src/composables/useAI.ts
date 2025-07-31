import { ref, computed } from 'vue'
import { getOpenRouterClient, OpenRouterClient } from '@/lib/openrouter'
import { WFRPPrompts, type PromptParameters } from '@/lib/wfrp-prompts'
import { useAuth } from './useSupabase'
import { tables } from '@/lib/supabase'

export const useAI = () => {
  const { user, updateTokenUsage } = useAuth()
  const isGenerating = ref(false)
  const error = ref<string | null>(null)

  // Generate content using AI
  const generateContent = async (params: {
    campaignId: string
    type: 'adventure' | 'npc' | 'item' | 'location' | 'organization' | 'event'
    prompt: string
    title?: string
    parameters?: PromptParameters
  }) => {
    if (!user.value) {
      throw new Error('Not authenticated')
    }

    // Check token limits
    if (user.value.subscription.tokensUsed >= user.value.subscription.tokensLimit) {
      throw new Error('Token limit exceeded. Please upgrade your subscription.')
    }

    isGenerating.value = true
    error.value = null

    try {
      // Build enhanced prompt
      const enhancedPrompt = WFRPPrompts.enhancePrompt(
        params.prompt,
        params.type,
        params.parameters || {}
      )

      // Get optimal AI model
      const aiModel = OpenRouterClient.getOptimalModel(
        params.type === 'adventure' ? 'creative' : 'generation',
        user.value.subscription.tier
      )

      // Generate content
      const openRouter = getOpenRouterClient()
      const startTime = Date.now()

      const response = await openRouter.generateCompletion({
        model: aiModel,
        messages: [
          {
            role: 'user',
            content: enhancedPrompt,
          },
        ],
        max_tokens: OpenRouterClient.getMaxTokensForType(params.type),
        temperature: 0.8,
      })

      const generationTime = Date.now() - startTime
      const cost = OpenRouterClient.calculateCost(response.usage.total_tokens, aiModel)

      // Parse content
      let parsedContent
      try {
        parsedContent = JSON.parse(response.choices[0].message.content)
      } catch {
        parsedContent = {
          content: response.choices[0].message.content,
          type: params.type,
        }
      }

      // Save generation to database
      const { data: generation, error: dbError } = await tables.generations().insert({
        campaign_id: params.campaignId,
        user_id: user.value.id,
        type: params.type,
        title: params.title || `Generated ${params.type}`,
        prompt: params.prompt,
        content: parsedContent,
        metadata: {
          aiModel,
          tokens: response.usage.total_tokens,
          cost,
          generationTime,
          version: '1.0',
        },
        tags: [],
        is_favorite: false,
        is_archived: false,
      }).select().single()

      if (dbError) throw dbError

      // Update user token usage
      await updateTokenUsage(response.usage.total_tokens)

      return {
        generationId: generation.id,
        content: parsedContent,
        metadata: {
          aiModel,
          tokens: response.usage.total_tokens,
          cost,
          generationTime,
        },
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      error.value = errorMessage
      throw new Error(`Failed to generate content: ${errorMessage}`)
    } finally {
      isGenerating.value = false
    }
  }

  // Generate NPC conversation response
  const generateConversationResponse = async (params: {
    conversationId: string
    npcName: string
    npcDescription: string
    context: string
    messageHistory: Array<{ role: string; content: string }>
    userMessage: string
  }) => {
    if (!user.value) {
      throw new Error('Not authenticated')
    }

    isGenerating.value = true
    error.value = null

    try {
      // Add user message to history
      const updatedHistory = [
        ...params.messageHistory,
        { role: 'user', content: params.userMessage }
      ]

      // Build conversation prompt
      const prompt = WFRPPrompts.buildConversationPrompt(
        params.npcName,
        params.npcDescription,
        params.context,
        updatedHistory
      )

      // Get optimal model for conversation
      const aiModel = OpenRouterClient.getOptimalModel('conversation', user.value.subscription.tier)

      // Generate response
      const openRouter = getOpenRouterClient()
      const response = await openRouter.generateCompletion({
        model: aiModel,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: OpenRouterClient.getMaxTokensForType('conversation'),
        temperature: 0.9, // Higher temperature for more varied responses
      })

      const npcResponse = response.choices[0].message.content

      // Update conversation in database
      const { data: conversation } = await tables.conversations().select('*').eq('id', params.conversationId).single()
      if (!conversation) throw new Error('Conversation not found')

      const updatedMessages = [
        ...conversation.messages,
        {
          id: Date.now().toString(),
          role: 'user' as const,
          content: params.userMessage,
          timestamp: Date.now(),
        },
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant' as const,
          content: npcResponse,
          timestamp: Date.now(),
        },
      ]

      await tables.conversations().update({
        messages: updatedMessages,
        updated_at: new Date().toISOString(),
      }).eq('id', params.conversationId)

      // Update token usage
      await updateTokenUsage(response.usage.total_tokens)

      return npcResponse
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
      error.value = errorMessage
      throw new Error(`Failed to generate response: ${errorMessage}`)
    } finally {
      isGenerating.value = false
    }
  }

  return {
    isGenerating: computed(() => isGenerating.value),
    error: computed(() => error.value),
    generateContent,
    generateConversationResponse,
  }
}

// Generations management composable
export const useGenerations = () => {
  const { user } = useAuth()
  const isLoading = ref(false)

  const getGenerations = async (campaignId: string, options?: { type?: string; limit?: number }) => {
    if (!user.value) throw new Error('Not authenticated')

    isLoading.value = true
    try {
      let query = tables.generations()
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false })

      if (options?.type) {
        query = query.eq('type', options.type)
      }

      if (options?.limit) {
        query = query.limit(options.limit)
      } else {
        query = query.limit(50)
      }

      const { data: generations, error } = await query
      if (error) throw error
      return generations || []
    } catch (error) {
      throw new Error(`Failed to load generations: ${error}`)
    } finally {
      isLoading.value = false
    }
  }

  const getGeneration = async (id: string) => {
    try {
      const { data, error } = await tables.generations().select('*').eq('id', id).single()
      if (error) throw error
      return data
    } catch (error) {
      throw new Error(`Failed to load generation: ${error}`)
    }
  }

  const updateGeneration = async (id: string, data: any) => {
    try {
      const { data: updated, error } = await tables.generations().update(data).eq('id', id).select().single()
      if (error) throw error
      return updated
    } catch (error) {
      throw new Error(`Failed to update generation: ${error}`)
    }
  }

  const deleteGeneration = async (id: string) => {
    try {
      const { error } = await tables.generations().delete().eq('id', id)
      if (error) throw error
      return true
    } catch (error) {
      throw new Error(`Failed to delete generation: ${error}`)
    }
  }

  const toggleFavorite = async (id: string, isFavorite: boolean) => {
    return await updateGeneration(id, { isFavorite })
  }

  return {
    isLoading: computed(() => isLoading.value),
    getGenerations,
    getGeneration,
    updateGeneration,
    deleteGeneration,
    toggleFavorite,
  }
}
