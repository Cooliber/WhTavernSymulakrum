/**
 * Composable dla integracji z OpenRouter API
 * Implementuje wzorce z .augment/rules/openrouter-integration.md
 */

import { ref, computed, readonly } from 'vue'
import axios from 'axios'

// Typy dla OpenRouter
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface CompletionOptions {
  temperature?: number
  maxTokens?: number
  stream?: boolean
  topP?: number
  frequencyPenalty?: number
  presencePenalty?: number
}

export interface ChatCompletion {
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

// Modele dostępne w OpenRouter
export const WARHAMMER_AI_MODELS = {
  // Szybkie odpowiedzi dla dialogów
  FAST: 'anthropic/claude-3-haiku',
  
  // Standardowe generowanie treści
  STANDARD: 'anthropic/claude-3-sonnet',
  
  // Kompleksowe planowanie przygód
  ADVANCED: 'anthropic/claude-3-opus',
  
  // Alternatywy (tańsze)
  BUDGET: 'meta-llama/llama-3-8b-instruct',
  
  // Specjalistyczne (dla długich tekstów)
  LONG_CONTEXT: 'anthropic/claude-2'
} as const

// Rate Limiter
class RateLimiter {
  private requests: number[] = []
  private maxRequests: number
  private timeWindow: number

  constructor(maxRequests: number = 10, timeWindowMs: number = 60000) {
    this.maxRequests = maxRequests
    this.timeWindow = timeWindowMs
  }

  canMakeRequest(): boolean {
    const now = Date.now()
    
    // Usuń stare requesty
    this.requests = this.requests.filter(
      timestamp => now - timestamp < this.timeWindow
    )
    
    return this.requests.length < this.maxRequests
  }

  recordRequest(): void {
    this.requests.push(Date.now())
  }

  getTimeUntilNextRequest(): number {
    if (this.canMakeRequest()) return 0
    
    const oldestRequest = Math.min(...this.requests)
    return this.timeWindow - (Date.now() - oldestRequest)
  }
}

// Cache dla odpowiedzi
interface CacheEntry {
  data: any
  timestamp: number
  expiresIn: number
}

class AICache {
  private cache = new Map<string, CacheEntry>()

  get(key: string): any | null {
    const entry = this.cache.get(key)
    if (!entry) return null
    
    if (Date.now() > entry.timestamp + entry.expiresIn) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data
  }

  set(key: string, data: any, expiresIn: number = 300000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresIn
    })
  }

  generateKey(prompt: string, model: string): string {
    return `${model}:${btoa(prompt).slice(0, 50)}`
  }

  clear(): void {
    this.cache.clear()
  }
}

// Error Handler
class OpenRouterErrorHandler {
  static handle(error: any): string {
    if (error.response?.status === 401) {
      return 'Błąd autoryzacji - sprawdź klucz API OpenRouter'
    }
    
    if (error.response?.status === 429) {
      return 'Przekroczono limit zapytań - spróbuj ponownie za chwilę'
    }
    
    if (error.response?.status === 500) {
      return 'Błąd serwera OpenRouter - spróbuj ponownie'
    }
    
    if (error.code === 'NETWORK_ERROR') {
      return 'Brak połączenia z internetem'
    }
    
    return 'Wystąpił nieoczekiwany błąd AI'
  }
}

// Fallback responses
const FALLBACK_RESPONSES = {
  npc: {
    imie: 'Hans',
    nazwisko: 'Müller',
    zawod: 'Karczmarz',
    pochodzenie: 'Imperium',
    nastroj: 'neutralny',
    opis: 'Typowy karczmarz z Imperium'
  },
  dialogue: 'Witaj, wędrowcze. Czym mogę służyć?',
  adventure: {
    tytul: 'Tajemnica Starej Karczmy',
    opis: 'Prosta przygoda śledcza w lokalnej karczmie'
  }
}

export function useOpenRouter() {
  // Stan
  const loading = ref(false)
  const error = ref<string | null>(null)
  const requestCount = ref(0)
  
  // Instancje pomocnicze
  const rateLimiter = new RateLimiter(15, 60000) // 15 requestów na minutę
  const cache = new AICache()
  
  // Konfiguracja
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  const baseURL = import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'
  const appName = import.meta.env.VITE_OPENROUTER_APP_NAME || 'Warhammer-GM-Assistant'
  const appURL = import.meta.env.VITE_OPENROUTER_APP_URL || 'https://localhost:5173'
  
  // Sprawdzenie konfiguracji
  const isConfigured = computed(() => !!apiKey)
  
  // Headers dla requestów
  const getHeaders = () => ({
    'Authorization': `Bearer ${apiKey}`,
    'HTTP-Referer': appURL,
    'X-Title': appName,
    'Content-Type': 'application/json'
  })
  
  // Główna funkcja generowania odpowiedzi (przez Netlify Function)
  const generateResponse = async (
    prompt: string,
    systemPrompt: string,
    model: string = WARHAMMER_AI_MODELS.STANDARD,
    options: CompletionOptions = {},
    userId?: string,
    sessionId?: string,
    agentId: string = 'default'
  ): Promise<string | null> => {
    // Sprawdź rate limiting
    if (!rateLimiter.canMakeRequest()) {
      const waitTime = rateLimiter.getTimeUntilNextRequest()
      error.value = `Rate limit przekroczony. Spróbuj ponownie za ${Math.ceil(waitTime / 1000)} sekund`
      return null
    }

    // Sprawdź cache
    const cacheKey = cache.generateKey(prompt + systemPrompt, model)
    const cachedResponse = cache.get(cacheKey)
    if (cachedResponse) {
      return cachedResponse
    }

    loading.value = true
    error.value = null

    try {
      rateLimiter.recordRequest()
      requestCount.value++

      // Użyj Netlify Function dla bezpieczeństwa
      const response = await axios.post('/.netlify/functions/warhammer-agi', {
        prompt,
        systemPrompt,
        model,
        temperature: options.temperature || 0.7,
        maxTokens: options.maxTokens || 1000,
        userId: userId || 'anonymous',
        sessionId,
        agentId
      }, {
        timeout: 45000 // 45 sekund timeout dla funkcji
      })

      const content = response.data.content || ''

      // Zapisz w cache
      if (content) {
        cache.set(cacheKey, content, 300000) // 5 minut cache
      }

      return content

    } catch (err: any) {
      // Fallback do bezpośredniego API jeśli funkcja Netlify nie działa
      if (err.response?.status === 404 && isConfigured.value) {
        console.warn('Netlify function not available, falling back to direct API')
        return await generateResponseDirect(prompt, systemPrompt, model, options)
      }

      const errorMessage = OpenRouterErrorHandler.handle(err)
      error.value = errorMessage
      console.error('AGI API error:', err)
      return null
    } finally {
      loading.value = false
    }
  }

  // Fallback do bezpośredniego API (tylko dla developmentu)
  const generateResponseDirect = async (
    prompt: string,
    systemPrompt: string,
    model: string,
    options: CompletionOptions
  ): Promise<string | null> => {
    if (!isConfigured.value) {
      error.value = 'OpenRouter nie jest skonfigurowany - brak klucza API'
      return null
    }

    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ]

      const response = await axios.post(
        `${baseURL}/chat/completions`,
        {
          model,
          messages,
          max_tokens: options.maxTokens || 1000,
          temperature: options.temperature || 0.7,
          stream: options.stream || false,
          top_p: options.topP,
          frequency_penalty: options.frequencyPenalty,
          presence_penalty: options.presencePenalty
        },
        {
          headers: getHeaders(),
          timeout: 30000
        }
      )

      return response.data.choices[0]?.message?.content || ''

    } catch (err: any) {
      const errorMessage = OpenRouterErrorHandler.handle(err)
      error.value = errorMessage
      console.error('Direct OpenRouter API error:', err)
      return null
    }
  }
  
  // Streaming response (dla długich odpowiedzi)
  const generateStreamResponse = async (
    prompt: string,
    systemPrompt: string,
    onChunk: (chunk: string) => void,
    model: string = WARHAMMER_AI_MODELS.STANDARD,
    options: CompletionOptions = {}
  ): Promise<void> => {
    if (!isConfigured.value) {
      error.value = 'OpenRouter nie jest skonfigurowany'
      return
    }
    
    if (!rateLimiter.canMakeRequest()) {
      const waitTime = rateLimiter.getTimeUntilNextRequest()
      error.value = `Rate limit przekroczony. Spróbuj ponownie za ${Math.ceil(waitTime / 1000)} sekund`
      return
    }
    
    loading.value = true
    error.value = null
    
    try {
      rateLimiter.recordRequest()
      requestCount.value++
      
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ]
      
      const response = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          model,
          messages,
          max_tokens: options.maxTokens || 1000,
          temperature: options.temperature || 0.7,
          stream: true,
          ...options
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      
      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('No response body')
      }
      
      const decoder = new TextDecoder()
      let buffer = ''
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue
            
            try {
              const parsed = JSON.parse(data)
              const content = parsed.choices[0]?.delta?.content
              if (content) {
                onChunk(content)
              }
            } catch (e) {
              // Ignoruj błędy parsowania
            }
          }
        }
      }
      
    } catch (err: any) {
      const errorMessage = OpenRouterErrorHandler.handle(err)
      error.value = errorMessage
      console.error('OpenRouter streaming error:', err)
    } finally {
      loading.value = false
    }
  }
  
  // Wybór modelu na podstawie zadania
  const selectModelForTask = (task: 'npc' | 'adventure' | 'dialogue' | 'lore'): string => {
    switch (task) {
      case 'dialogue':
        return WARHAMMER_AI_MODELS.FAST
      case 'npc':
        return WARHAMMER_AI_MODELS.STANDARD
      case 'adventure':
        return WARHAMMER_AI_MODELS.ADVANCED
      case 'lore':
        return WARHAMMER_AI_MODELS.LONG_CONTEXT
      default:
        return WARHAMMER_AI_MODELS.STANDARD
    }
  }
  
  // Funkcje pomocnicze
  const clearCache = () => cache.clear()
  const getRemainingRequests = () => rateLimiter.canMakeRequest() ? 1 : 0
  const getTimeUntilNextRequest = () => rateLimiter.getTimeUntilNextRequest()
  
  // Fallback responses
  const getFallbackResponse = (type: keyof typeof FALLBACK_RESPONSES) => {
    return FALLBACK_RESPONSES[type]
  }
  
  return {
    // Stan
    loading: readonly(loading),
    error: readonly(error),
    requestCount: readonly(requestCount),
    isConfigured,
    
    // Główne funkcje
    generateResponse,
    generateStreamResponse,
    
    // Pomocnicze
    selectModelForTask,
    clearCache,
    getRemainingRequests,
    getTimeUntilNextRequest,
    getFallbackResponse,
    
    // Modele
    models: WARHAMMER_AI_MODELS
  }
}
