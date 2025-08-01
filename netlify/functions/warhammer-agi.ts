/**
 * Netlify Function dla Warhammer AGI
 * Bezpieczna obsługa OpenRouter API po stronie serwera
 */

import { Handler } from '@netlify/functions'
import { createClient } from '@supabase/supabase-js'

// Konfiguracja
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'
const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

// Inicjalizacja Supabase z service role key
const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_KEY!)

// Typy
interface AGIRequest {
  prompt: string
  systemPrompt: string
  model?: string
  temperature?: number
  maxTokens?: number
  userId: string
  sessionId?: string
  agentId: string
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

// Modele Warhammer AI
const WARHAMMER_MODELS = {
  FAST: 'anthropic/claude-3-haiku',
  STANDARD: 'anthropic/claude-3-sonnet',
  ADVANCED: 'anthropic/claude-3-opus',
  BUDGET: 'meta-llama/llama-3-8b-instruct',
  LONG_CONTEXT: 'anthropic/claude-2'
}

// Rate limiting w pamięci (w produkcji użyj Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

const checkRateLimit = (userId: string): boolean => {
  const now = Date.now()
  const userLimit = rateLimitMap.get(userId)
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + 60000 }) // 1 minuta
    return true
  }
  
  if (userLimit.count >= 15) { // 15 requestów na minutę
    return false
  }
  
  userLimit.count++
  return true
}

const handler: Handler = async (event, context) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  }

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    }
  }

  try {
    // Sprawdź konfigurację
    if (!OPENROUTER_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Server configuration error' })
      }
    }

    // Parse request
    const requestData: AGIRequest = JSON.parse(event.body || '{}')
    const { 
      prompt, 
      systemPrompt, 
      model = WARHAMMER_MODELS.STANDARD,
      temperature = 0.7,
      maxTokens = 1000,
      userId,
      sessionId,
      agentId
    } = requestData

    // Walidacja
    if (!prompt || !systemPrompt || !userId || !agentId) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields' })
      }
    }

    // Rate limiting
    if (!checkRateLimit(userId)) {
      return {
        statusCode: 429,
        headers,
        body: JSON.stringify({ error: 'Rate limit exceeded' })
      }
    }

    // Weryfikacja użytkownika przez Supabase
    const { data: user, error: userError } = await supabase.auth.admin.getUserById(userId)
    if (userError || !user) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: 'Unauthorized' })
      }
    }

    // Przygotuj wiadomości
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ]

    // Wywołaj OpenRouter API
    const openRouterResponse = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://warhammer-gm-assistant.netlify.app',
        'X-Title': 'Warhammer GM Assistant'
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
        stream: false
      })
    })

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text()
      console.error('OpenRouter API error:', errorText)
      return {
        statusCode: openRouterResponse.status,
        headers,
        body: JSON.stringify({ error: 'AI service error' })
      }
    }

    const aiResponse = await openRouterResponse.json()
    const content = aiResponse.choices[0]?.message?.content || ''

    // Zapisz interakcję w bazie danych
    if (sessionId) {
      try {
        await supabase.from('agi_memory').insert({
          session_id: sessionId,
          memory_type: 'user-interaction',
          content: prompt,
          response: content,
          importance: 0.7,
          emotional_impact: 0.5,
          agent_id: agentId,
          tags: [agentId, 'api-interaction']
        })

        // Aktualizuj ostatnią aktywność sesji
        await supabase
          .from('agi_sessions')
          .update({ last_activity: new Date().toISOString() })
          .eq('id', sessionId)
          .eq('user_id', userId)
      } catch (dbError) {
        console.error('Database error:', dbError)
        // Nie blokuj odpowiedzi z powodu błędu bazy danych
      }
    }

    // Zwróć odpowiedź
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        content,
        agentId,
        model,
        usage: aiResponse.usage,
        timestamp: new Date().toISOString()
      })
    }

  } catch (error) {
    console.error('Function error:', error)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' })
    }
  }
}

export { handler }
