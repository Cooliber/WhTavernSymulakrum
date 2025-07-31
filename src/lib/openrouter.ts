// OpenRouter API client for AI model integration

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface OpenRouterRequest {
  model: string
  messages: OpenRouterMessage[]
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

export class OpenRouterClient {
  private apiKey: string
  private baseUrl = 'https://openrouter.ai/api/v1'

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async generateCompletion(request: OpenRouterRequest): Promise<OpenRouterResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Warhammer GM Assistant',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const errorData = await response.json() as OpenRouterError
      throw new Error(`OpenRouter API error: ${errorData.error.message}`)
    }

    return await response.json() as OpenRouterResponse
  }

  // Helper method to get optimal model based on task type and user tier
  static getOptimalModel(taskType: string, userTier: string): string {
    const models = {
      conversation: {
        free: 'openrouter/horizon-alpha',
        premium: 'anthropic/claude-3-sonnet',
        pro: 'anthropic/claude-3-opus',
      },
      generation: {
        free: 'openrouter/horizon-alpha',
        premium: 'openai/gpt-4',
        pro: 'openai/gpt-4-turbo',
      },
      creative: {
        free: 'openrouter/horizon-alpha',
        premium: 'openai/gpt-4',
        pro: 'anthropic/claude-3-opus',
      },
    }

    const taskModels = models[taskType as keyof typeof models]
    if (!taskModels) {
      return models.generation.free
    }

    return taskModels[userTier as keyof typeof taskModels] || taskModels.free
  }

  // Calculate cost based on tokens and model
  static calculateCost(tokens: number, model: string): number {
    const pricing: Record<string, number> = {
      'openrouter/horizon-alpha': 0.001,
      'openai/gpt-4': 0.03,
      'openai/gpt-4-turbo': 0.01,
      'openai/gpt-3.5-turbo': 0.002,
      'anthropic/claude-3-opus': 0.015,
      'anthropic/claude-3-sonnet': 0.003,
      'anthropic/claude-3-haiku': 0.00025,
    }

    const costPer1kTokens = pricing[model] || 0.002
    return (tokens / 1000) * costPer1kTokens
  }

  // Get max tokens for different content types
  static getMaxTokensForType(contentType: string): number {
    const maxTokens = {
      adventure: 2000,
      npc: 800,
      item: 400,
      location: 600,
      conversation: 500,
      quick: 300,
    }

    return maxTokens[contentType as keyof typeof maxTokens] || 1000
  }
}

// Create a singleton instance
let openRouterClient: OpenRouterClient | null = null

export const getOpenRouterClient = (): OpenRouterClient => {
  if (!openRouterClient) {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
    if (!apiKey) {
      throw new Error('OpenRouter API key not configured')
    }
    openRouterClient = new OpenRouterClient(apiKey)
  }
  return openRouterClient
}
