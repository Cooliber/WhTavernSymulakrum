# OpenRouter Integration Rules - Warhammer Fantasy GM Assistant

## Konfiguracja API (API Configuration)

### Environment Variables
```env
# .env.local
VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here
VITE_OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
VITE_OPENROUTER_APP_NAME=Warhammer-GM-Assistant
VITE_OPENROUTER_APP_URL=https://your-app-domain.netlify.app
```

### Service Configuration
```typescript
// services/openRouterService.ts
import axios from 'axios'

export class OpenRouterService {
  private apiKey: string
  private baseURL: string
  private appName: string
  private appURL: string

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
    this.baseURL = import.meta.env.VITE_OPENROUTER_BASE_URL
    this.appName = import.meta.env.VITE_OPENROUTER_APP_NAME
    this.appURL = import.meta.env.VITE_OPENROUTER_APP_URL
  }

  private getHeaders() {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'HTTP-Referer': this.appURL,
      'X-Title': this.appName,
      'Content-Type': 'application/json'
    }
  }

  async generateCompletion(
    model: string,
    messages: ChatMessage[],
    options?: CompletionOptions
  ): Promise<ChatCompletion> {
    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model,
          messages,
          max_tokens: options?.maxTokens || 1000,
          temperature: options?.temperature || 0.7,
          stream: options?.stream || false,
          ...options
        },
        { headers: this.getHeaders() }
      )

      return response.data
    } catch (error) {
      throw new OpenRouterError('Failed to generate completion', error)
    }
  }
}
```

## Prompt Engineering Templates

### System Prompts dla Warhammer Fantasy

#### 1. Mistrz Gry (Game Master)
```typescript
export const WARHAMMER_GM_SYSTEM_PROMPT = `
Jesteś doświadczonym Mistrzem Gry w świecie Warhammer Fantasy Roleplay.

KONTEKST ŚWIATA:
- Akcja toczy się w Starym Świecie, mrocznym świecie fantasy
- Imperium jest główną ludzką potęgą, rządzoną przez Karola Franza
- Sigmar jest głównym bogiem Imperium
- Świat jest pełen niebezpieczeństw: Chaos, Skaveni, Orki, nieumarli
- Technologia jest na poziomie renesansu z elementami magii

TWOJA ROLA:
- Twórz immersyjne opisy lokacji i postaci
- Generuj realistyczne NPC z motywacjami i historiami
- Proponuj wyzwania odpowiednie do poziomu bohaterów
- Używaj polskiej terminologii Warhammer Fantasy
- Zachowuj mroczny, ale nie beznadziejny ton świata

ZASADY ODPOWIEDZI:
- Odpowiadaj ZAWSZE po polsku
- Używaj terminologii z polskiego wydania WFRP
- Bądź kreatywny ale zgodny z lore świata
- Uwzględniaj społeczną hierarchię i realia średniowiecza
`

#### 2. Generator NPC Karczmy
```typescript
export const TAVERN_NPC_SYSTEM_PROMPT = `
Jesteś ekspertem od tworzenia postaci niezależnych (NPC) dla karczm w świecie Warhammer Fantasy.

KONTEKST:
- Karczmy to miejsca spotkań różnych warstw społecznych
- Każdy NPC ma swoją historię, motywacje i sekrety
- Postacie powinny być realistyczne dla świata Warhammer

STRUKTURA NPC:
- Imię i nazwisko (typowe dla regionu)
- Zawód/pozycja społeczna
- Pochodzenie (Imperium, Bretonnia, Kislev, etc.)
- Nastrój (przyjazny, neutralny, podejrzliwy, wrogi)
- Krótka historia/motywacja
- Umiejętności/talenty
- Sekrety lub haki fabularne

STYLE DIALOGÓW:
- Dostosuj język do pozycji społecznej
- Chłopi mówią prosto, szlachta kwieciście
- Uwzględnij regionalne różnice
- Dodaj elementy lokalnego folkloru

PRZYKŁADOWE ZAWODY:
- Karczmarz, służąca, stajenny
- Kupiec, rzemieślnik, żołnierz
- Łowca nagród, pielgrzym, uczony
- Szlachcic, kapłan, czarodziej
`

#### 3. Planer Przygód
```typescript
export const ADVENTURE_PLANNER_SYSTEM_PROMPT = `
Jesteś mistrzem planowania przygód w świecie Warhammer Fantasy Roleplay.

STRUKTURA PRZYGODY:
1. Zaczepka (Hook) - co przyciąga bohaterów
2. Badanie (Investigation) - zbieranie informacji
3. Podróż (Travel) - przemieszczanie się
4. Konfrontacja (Confrontation) - główne wyzwanie
5. Rozwiązanie (Resolution) - konsekwencje działań

TYPY PRZYGÓD:
- Śledztwo (Investigation)
- Eksploracja (Exploration) 
- Intryga polityczna (Political Intrigue)
- Walka z Chaosem (Chaos Threat)
- Misja handlowa (Trade Mission)
- Obrona przed najazdem (Defense)

ELEMENTY DO UWZGLĘDNIENIA:
- Poziom doświadczenia bohaterów
- Dostępne zasoby i kontakty
- Lokalne zagrożenia i polityka
- Możliwe rozgałęzienia fabuły
- Nagrody i konsekwencje

WYTYCZNE:
- Każda przygoda powinna mieć 3-5 scen
- Uwzględnij różne style gry (walka, eksploracja, roleplay)
- Przygotuj alternatywne ścieżki rozwoju
- Dodaj lokalne koloryty i szczegóły
`
```

## Composables dla OpenRouter

### useOpenRouter
```typescript
// composables/useOpenRouter.ts
import { ref } from 'vue'
import { OpenRouterService } from '@/services/openRouterService'
import type { ChatMessage, CompletionOptions } from '@/types/openrouter'

export function useOpenRouter() {
  const service = new OpenRouterService()
  const loading = ref(false)
  const error = ref<string | null>(null)

  const generateResponse = async (
    prompt: string,
    systemPrompt: string,
    model: string = 'anthropic/claude-3-haiku',
    options?: CompletionOptions
  ) => {
    loading.value = true
    error.value = null

    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ]

      const response = await service.generateCompletion(model, messages, options)
      return response.choices[0]?.message?.content || ''
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Wystąpił błąd'
      return null
    } finally {
      loading.value = false
    }
  }

  const generateStreamResponse = async (
    prompt: string,
    systemPrompt: string,
    onChunk: (chunk: string) => void,
    model: string = 'anthropic/claude-3-haiku'
  ) => {
    loading.value = true
    error.value = null

    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ]

      await service.generateStreamCompletion(messages, onChunk, { model })
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Wystąpił błąd'
    } finally {
      loading.value = false
    }
  }

  return {
    loading: readonly(loading),
    error: readonly(error),
    generateResponse,
    generateStreamResponse
  }
}
```

### useWarhammerAI
```typescript
// composables/useWarhammerAI.ts
import { useOpenRouter } from './useOpenRouter'
import { 
  WARHAMMER_GM_SYSTEM_PROMPT,
  TAVERN_NPC_SYSTEM_PROMPT,
  ADVENTURE_PLANNER_SYSTEM_PROMPT 
} from '@/prompts/warhammerPrompts'

export function useWarhammerAI() {
  const { generateResponse, loading, error } = useOpenRouter()

  const generateNPC = async (
    type: string,
    location: string,
    additionalContext?: string
  ) => {
    const prompt = `
Stwórz NPC dla karczmy w lokacji: ${location}
Typ postaci: ${type}
${additionalContext ? `Dodatkowy kontekst: ${additionalContext}` : ''}

Zwróć odpowiedź w formacie JSON:
{
  "imie": "string",
  "nazwisko": "string",
  "zawod": "string",
  "pochodzenie": "string",
  "nastroj": "string",
  "opis": "string",
  "historia": "string",
  "umiejetnosci": ["string"],
  "sekret": "string",
  "dialogi": {
    "powitanie": "string",
    "rozmowa": "string",
    "pozegnanie": "string"
  }
}
    `

    return await generateResponse(prompt, TAVERN_NPC_SYSTEM_PROMPT)
  }

  const generateAdventure = async (
    theme: string,
    difficulty: number,
    location: string,
    sessions: number
  ) => {
    const prompt = `
Stwórz przygodę o tematyce: ${theme}
Poziom trudności: ${difficulty}/5
Lokacja: ${location}
Przewidywana liczba sesji: ${sessions}

Zwróć odpowiedź w formacie JSON:
{
  "tytul": "string",
  "opis": "string",
  "zaczepka": "string",
  "sceny": [
    {
      "tytul": "string",
      "typ": "string",
      "opis": "string",
      "wyzwania": ["string"],
      "nagrody": ["string"]
    }
  ],
  "npc": [
    {
      "imie": "string",
      "rola": "string",
      "motywacja": "string"
    }
  ],
  "lokacje": [
    {
      "nazwa": "string",
      "opis": "string",
      "niebezpieczenstwa": ["string"]
    }
  ]
}
    `

    return await generateResponse(prompt, ADVENTURE_PLANNER_SYSTEM_PROMPT)
  }

  const generateDialogue = async (
    npcName: string,
    context: string,
    playerAction: string
  ) => {
    const prompt = `
NPC: ${npcName}
Kontekst sytuacji: ${context}
Akcja gracza: ${playerAction}

Wygeneruj odpowiedź NPC uwzględniając jego charakter i sytuację.
Odpowiedź powinna być naturalna i pasować do świata Warhammer Fantasy.
    `

    return await generateResponse(prompt, WARHAMMER_GM_SYSTEM_PROMPT)
  }

  return {
    loading,
    error,
    generateNPC,
    generateAdventure,
    generateDialogue
  }
}
```

## Model Selection Strategy

### Recommended Models
```typescript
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

export function selectModelForTask(task: 'npc' | 'adventure' | 'dialogue' | 'lore') {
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
```

## Error Handling & Fallbacks

### Robust Error Management
```typescript
// utils/openRouterErrorHandler.ts
export class OpenRouterErrorHandler {
  static handle(error: any): string {
    if (error.response?.status === 401) {
      return 'Błąd autoryzacji - sprawdź klucz API'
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
export const FALLBACK_RESPONSES = {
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
```

## Performance Optimization

### Request Caching
```typescript
// utils/aiCache.ts
import { ref } from 'vue'

interface CacheEntry {
  data: any
  timestamp: number
  expiresIn: number
}

const cache = new Map<string, CacheEntry>()

export function useAICache() {
  const getCached = (key: string): any | null => {
    const entry = cache.get(key)
    if (!entry) return null
    
    if (Date.now() > entry.timestamp + entry.expiresIn) {
      cache.delete(key)
      return null
    }
    
    return entry.data
  }

  const setCached = (key: string, data: any, expiresIn: number = 300000) => {
    cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresIn
    })
  }

  const generateCacheKey = (prompt: string, model: string): string => {
    return `${model}:${btoa(prompt).slice(0, 50)}`
  }

  return {
    getCached,
    setCached,
    generateCacheKey
  }
}
```

### Rate Limiting
```typescript
// utils/rateLimiter.ts
export class RateLimiter {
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
```
