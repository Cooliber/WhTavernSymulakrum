import { ref, reactive, computed } from 'vue'
import { useOpenRouter } from '@/composables/useOpenRouter'
import { useTavernCache } from '@/composables/useTavernCache'
import type { 
  AgentResponse, 
  ConversationContext, 
  MemoryEntry,
  UserIntent,
  AgentRole 
} from '@/types/agi'

interface OptimizedAGIConfig {
  maxMemoryEntries: number
  cacheTimeout: number
  maxTokens: number
  temperature: number
  enableBatching: boolean
}

const DEFAULT_CONFIG: OptimizedAGIConfig = {
  maxMemoryEntries: 10,
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
  maxTokens: 800,
  temperature: 0.8,
  enableBatching: true
}

export function useOptimizedWarhammerAGI(config: Partial<OptimizedAGIConfig> = {}) {
  const { generateResponse, loading, error } = useOpenRouter()
  const { 
    getCachedResponse, 
    setCachedResponse, 
    generateCacheKey,
    getOrSet 
  } = useTavernCache()
  
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  
  // Optimized state management
  const currentContext = reactive<ConversationContext>({
    sessionId: `session-${Date.now()}`,
    currentLocation: null,
    activeNPCs: [],
    sessionMood: 'neutral',
    timeOfDay: 'evening',
    weather: 'clear',
    ongoingEvents: [],
    recentPlayerActions: []
  })
  
  const shortTermMemory = ref<MemoryEntry[]>([])
  const isProcessing = ref(false)
  const requestQueue = ref<Array<{ id: string, promise: Promise<any> }>>([])
  
  // Optimized prompt templates
  const PROMPT_TEMPLATES = {
    npc_response: `Jesteś {npcName}, {npcRace} o profesji {npcCareer} w karczmie w świecie Warhammer Fantasy.

OSOBOWOŚĆ: {personality}
NASTRÓJ: {mood}
KONTEKST: {context}

Gracz mówi: "{userInput}"

Odpowiedz naturalnie w 1-2 zdaniach, uwzględniając swoją osobowość i nastrój. Używaj polskiego języka.`,

    group_conversation: `Wygeneruj naturalną rozmowę między NPC w karczmie WFRP:

UCZESTNICY:
{participants}

TEMAT: {topic}
ATMOSFERA: {atmosphere}

Zwróć 2-3 wypowiedzi w formacie JSON:
{
  "messages": [
    {"speaker": "nazwa", "content": "treść", "emotion": "emocja"}
  ]
}`,

    intent_analysis: `Przeanalizuj intencję gracza: "{input}"

Kontekst: {context}

Zwróć JSON:
{
  "intent": "generate-npc|create-adventure|ask-lore|continue-story|manage-dialogue",
  "confidence": 0.0-1.0,
  "entities": {"location": "", "character": "", "action": ""},
  "requires_multiple_agents": boolean
}`
  }
  
  // Optimized intent analysis with caching
  const analyzeIntent = async (input: string): Promise<UserIntent> => {
    const cacheKey = generateCacheKey('intent', input.substring(0, 50))
    
    return await getOrSet(cacheKey, async () => {
      const prompt = PROMPT_TEMPLATES.intent_analysis
        .replace('{input}', input)
        .replace('{context}', JSON.stringify(currentContext))
      
      const response = await generateResponse(
        prompt,
        'Jesteś ekspertem w analizie intencji graczy w grach RPG.',
        'anthropic/claude-3-haiku',
        { 
          temperature: 0.3, 
          maxTokens: 300 
        }
      )
      
      try {
        return JSON.parse(response || '{}')
      } catch {
        return {
          intent: 'continue-story',
          confidence: 0.5,
          entities: {},
          requires_multiple_agents: false
        }
      }
    }, finalConfig.cacheTimeout)
  }
  
  // Optimized NPC response generation
  const generateNPCResponse = async (
    npcData: any,
    userInput: string,
    conversationHistory: any[] = []
  ): Promise<string> => {
    const cacheKey = generateCacheKey(
      'npc-response',
      npcData.id,
      userInput.substring(0, 30),
      conversationHistory.length
    )
    
    const cachedResponse = getCachedResponse(cacheKey)
    if (cachedResponse) {
      return cachedResponse
    }
    
    const context = buildOptimizedContext(npcData, conversationHistory)
    const prompt = PROMPT_TEMPLATES.npc_response
      .replace('{npcName}', npcData.name)
      .replace('{npcRace}', npcData.race)
      .replace('{npcCareer}', npcData.profession || npcData.career)
      .replace('{personality}', JSON.stringify(npcData.personality))
      .replace('{mood}', npcData.current_mood || 'neutral')
      .replace('{context}', context)
      .replace('{userInput}', userInput)
    
    const response = await generateResponse(
      prompt,
      'Jesteś mistrzem gry w Warhammer Fantasy Roleplay. Wcielasz się w postacie niezależne.',
      'anthropic/claude-3-sonnet',
      {
        temperature: finalConfig.temperature,
        maxTokens: finalConfig.maxTokens
      }
    )
    
    if (response) {
      setCachedResponse(cacheKey, response, finalConfig.cacheTimeout)
    }
    
    return response || 'Nie mogę teraz odpowiedzieć.'
  }
  
  // Optimized group conversation generation
  const generateGroupConversation = async (
    participants: any[],
    topic: string,
    atmosphere: string = 'casual'
  ): Promise<any[]> => {
    const cacheKey = generateCacheKey(
      'group-conv',
      participants.map(p => p.id).join(','),
      topic,
      atmosphere
    )
    
    return await getOrSet(cacheKey, async () => {
      const participantsList = participants.map(p => 
        `- ${p.name} (${p.race}, ${p.profession}) - nastrój: ${p.current_mood}`
      ).join('\n')
      
      const prompt = PROMPT_TEMPLATES.group_conversation
        .replace('{participants}', participantsList)
        .replace('{topic}', topic)
        .replace('{atmosphere}', atmosphere)
      
      const response = await generateResponse(
        prompt,
        'Jesteś mistrzem gry w Warhammer Fantasy Roleplay. Tworzysz naturalne rozmowy między NPC.',
        'anthropic/claude-3-sonnet',
        {
          temperature: 0.9,
          maxTokens: 1000
        }
      )
      
      try {
        const parsed = JSON.parse(response || '{}')
        return parsed.messages || []
      } catch {
        return []
      }
    }, finalConfig.cacheTimeout)
  }
  
  // Optimized context building
  const buildOptimizedContext = (npcData: any, conversationHistory: any[]): string => {
    const recentHistory = conversationHistory.slice(-3)
    const relevantMemories = getRelevantMemories(npcData.id, 3)
    
    return JSON.stringify({
      location: currentContext.currentLocation,
      atmosphere: currentContext.sessionMood,
      timeOfDay: currentContext.timeOfDay,
      recentMessages: recentHistory.map(msg => ({
        speaker: msg.sender?.name,
        content: msg.content.substring(0, 100)
      })),
      memories: relevantMemories.map(mem => mem.content.substring(0, 50)),
      activeNPCs: currentContext.activeNPCs.length
    })
  }
  
  // Optimized memory management
  const addToMemory = (entry: MemoryEntry): void => {
    shortTermMemory.value.push(entry)
    
    // Keep only the most recent and important memories
    if (shortTermMemory.value.length > finalConfig.maxMemoryEntries) {
      shortTermMemory.value = shortTermMemory.value
        .sort((a, b) => b.importance - a.importance)
        .slice(0, finalConfig.maxMemoryEntries)
    }
  }
  
  const getRelevantMemories = (npcId: string, limit: number = 3): MemoryEntry[] => {
    return shortTermMemory.value
      .filter(memory => 
        memory.references.includes(npcId) || 
        memory.content.toLowerCase().includes(npcId.toLowerCase())
      )
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit)
  }
  
  // Batch processing for multiple requests
  const processBatch = async (requests: Array<() => Promise<any>>): Promise<any[]> => {
    if (!finalConfig.enableBatching) {
      return Promise.all(requests.map(req => req()))
    }
    
    // Process in smaller batches to avoid rate limits
    const batchSize = 3
    const results: any[] = []
    
    for (let i = 0; i < requests.length; i += batchSize) {
      const batch = requests.slice(i, i + batchSize)
      const batchResults = await Promise.all(batch.map(req => req()))
      results.push(...batchResults)
      
      // Small delay between batches
      if (i + batchSize < requests.length) {
        await new Promise(resolve => setTimeout(resolve, 500))
      }
    }
    
    return results
  }
  
  // Main processing function with optimization
  const processUserInput = async (
    input: string,
    context?: Partial<ConversationContext>
  ): Promise<AgentResponse> => {
    if (isProcessing.value) {
      // Queue the request if already processing
      return new Promise((resolve) => {
        setTimeout(() => resolve(processUserInput(input, context)), 100)
      })
    }
    
    isProcessing.value = true
    
    try {
      // Update context if provided
      if (context) {
        Object.assign(currentContext, context)
      }
      
      // Analyze intent with caching
      const intent = await analyzeIntent(input)
      
      // Generate response based on intent
      let response: string
      
      switch (intent.intent) {
        case 'manage-dialogue':
          response = await generateNPCResponse(
            { id: 'generic', name: 'NPC', race: 'human', profession: 'mieszkaniec' },
            input
          )
          break
          
        default:
          response = await generateResponse(
            input,
            'Jesteś pomocnym asystentem mistrza gry w Warhammer Fantasy Roleplay.',
            'anthropic/claude-3-haiku',
            { temperature: 0.7, maxTokens: 600 }
          ) || 'Nie mogę przetworzyć tego zapytania.'
      }
      
      // Add to memory
      addToMemory({
        id: `memory-${Date.now()}`,
        type: 'user-interaction',
        content: input,
        response,
        timestamp: Date.now(),
        importance: intent.confidence * 100,
        emotionalImpact: 0.5,
        references: []
      })
      
      return {
        content: response,
        agentId: 'optimized-agi',
        agentRole: 'game-master',
        confidence: intent.confidence,
        metadata: {
          intent: intent.intent,
          processingTime: Date.now(),
          cached: false
        }
      }
      
    } catch (err) {
      console.error('Optimized AGI processing failed:', err)
      return {
        content: 'Przepraszam, wystąpił błąd podczas przetwarzania.',
        agentId: 'error',
        agentRole: 'game-master',
        confidence: 0,
        metadata: { error: true }
      }
    } finally {
      isProcessing.value = false
    }
  }
  
  // Context management
  const updateContext = (updates: Partial<ConversationContext>): void => {
    Object.assign(currentContext, updates)
  }
  
  const resetContext = (): void => {
    currentContext.sessionId = `session-${Date.now()}`
    currentContext.activeNPCs = []
    currentContext.recentPlayerActions = []
    currentContext.ongoingEvents = []
    shortTermMemory.value = []
  }
  
  // Performance metrics
  const getPerformanceMetrics = () => {
    return {
      memorySize: shortTermMemory.value.length,
      isProcessing: isProcessing.value,
      queueSize: requestQueue.value.length,
      contextSize: JSON.stringify(currentContext).length
    }
  }
  
  return {
    // Core functions
    processUserInput,
    generateNPCResponse,
    generateGroupConversation,
    analyzeIntent,
    
    // Context management
    currentContext,
    updateContext,
    resetContext,
    
    // Memory management
    addToMemory,
    getRelevantMemories,
    shortTermMemory,
    
    // Batch processing
    processBatch,
    
    // State
    isProcessing,
    loading,
    error,
    
    // Performance
    getPerformanceMetrics,
    
    // Configuration
    config: finalConfig
  }
}
