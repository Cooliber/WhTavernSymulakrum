/**
 * Zaawansowany composable dla AGI agentów Warhammer Fantasy
 * Implementuje wzorce z .augment/rules/agi-agent-development.md
 */

import { ref, computed, reactive, readonly } from 'vue'
import { useOpenRouter } from './useOpenRouter'
import type {
  BaseAgent,
  AgentRole,
  ConversationContext,
  AgentResponse,
  UserIntent,
  MemoryEntry,
  ConversationTurn,
  MemoryCluster
} from '@/types/agi'

// Dodatkowe typy dla composable
interface TimeFrame {
  start: number
  end: number
}

interface ContextualSummary {
  keyEvents: string[]
  characterDevelopments: string[]
  plotProgression: string[]
  worldStateChanges: string[]
  emotionalTone: string
}

// System Prompts dla różnych agentów
const AGENT_PROMPTS = {
  'game-master': `Jesteś doświadczonym Mistrzem Gry w świecie Warhammer Fantasy Roleplay.
    Tworzysz immersyjne opisy, zarządzasz fabułą i reagujesz na działania graczy.
    Zachowuj mroczny ale nie beznadziejny ton świata. Używaj polskiej terminologii WFRP.`,
    
  'npc-generator': `Jesteś ekspertem od tworzenia postaci niezależnych w świecie Warhammer Fantasy.
    Tworzysz realistyczne NPC z historiami, motywacjami i sekretami.
    Każda postać powinna pasować do społecznej hierarchii i realiów świata.`,
    
  'dialogue-master': `Jesteś specjalistą od dialogów w świecie Warhammer Fantasy.
    Tworzysz naturalne rozmowy dostosowane do pozycji społecznej postaci.
    Uwzględniasz regionalne różnice i lokalne koloryty.`,
    
  'adventure-planner': `Jesteś mistrzem planowania przygód w świecie Warhammer Fantasy.
    Tworzysz spójne przygody z wieloma ścieżkami rozwoju i możliwymi zakończeniami.
    Uwzględniasz różne style gry: walkę, eksplorację, roleplay.`,
    
  'lore-keeper': `Jesteś ekspertem od lore świata Warhammer Fantasy.
    Dostarczasz dokładne informacje o świecie, zachowując spójność z kanonem.
    Potrafisz wyjaśnić skomplikowane aspekty polityki, religii i historii.`,
    
  'story-weaver': `Jesteś mistrzem narracji w świecie Warhammer Fantasy.
    Tkasz bogate opowieści, łączysz wątki fabularne i tworzysz dramatyczne momenty.
    Potrafisz dostosować ton do sytuacji i nastroju sesji.`
}

export function useWarhammerAGI() {
  const { generateResponse, loading, error } = useOpenRouter()
  
  // Stan systemu AGI
  const activeAgents = ref<Map<AgentRole, BaseAgent>>(new Map())
  const conversationHistory = ref<ConversationTurn[]>([])
  const currentContext = reactive<ConversationContext>({
    sessionId: `session-${Date.now()}`,
    currentLocation: null,
    activeNPCs: [],
    sessionMood: 'neutral',
    timeOfDay: 'day',
    weather: 'clear',
    ongoingEvents: [],
    recentPlayerActions: []
  })
  
  // Pamięć kontekstowa
  const shortTermMemory = ref<MemoryEntry[]>([])
  const longTermMemory = ref<Map<string, MemoryCluster>>(new Map())
  
  // Inicjalizacja agentów
  const initializeAgents = () => {
    const agentConfigs: Record<AgentRole, Partial<BaseAgent>> = {
      'game-master': {
        model: 'anthropic/claude-3-sonnet',
        temperature: 0.8,
        maxTokens: 2000
      },
      'npc-generator': {
        model: 'anthropic/claude-3-haiku',
        temperature: 0.9,
        maxTokens: 1000
      },
      'dialogue-master': {
        model: 'anthropic/claude-3-haiku',
        temperature: 0.7,
        maxTokens: 500
      },
      'adventure-planner': {
        model: 'anthropic/claude-3-opus',
        temperature: 0.8,
        maxTokens: 3000
      },
      'lore-keeper': {
        model: 'anthropic/claude-2',
        temperature: 0.3,
        maxTokens: 1500
      },
      'combat-manager': {  // ✅ DODANO BRAKUJĄCEGO AGENTA
        model: 'anthropic/claude-3-haiku',
        temperature: 0.6,
        maxTokens: 1200
      },
      'story-weaver': {
        model: 'anthropic/claude-3-opus',
        temperature: 0.9,
        maxTokens: 2500
      }
    }
    
    Object.entries(agentConfigs).forEach(([role, config]) => {
      const agent: BaseAgent = {
        id: `${role}-001`,
        name: getAgentName(role as AgentRole),
        role: role as AgentRole,
        systemPrompt: AGENT_PROMPTS[role as AgentRole],
        ...config
      } as BaseAgent
      
      activeAgents.value.set(role as AgentRole, agent)
    })
  }
  
  // Analiza intencji użytkownika
  const analyzeIntent = async (input: string): Promise<UserIntent> => {
    const gmAgent = activeAgents.value.get('game-master')!
    
    const prompt = `Przeanalizuj intencję użytkownika na podstawie wypowiedzi: "${input}"
    
    Kontekst: ${JSON.stringify(currentContext)}
    
    Zwróć odpowiedź w formacie JSON:
    {
      "intent": "generate-npc" | "create-adventure" | "ask-lore" | "continue-story" | "manage-dialogue",
      "confidence": 0.0-1.0,
      "entities": {
        "location": "string",
        "character": "string", 
        "action": "string"
      },
      "requires_multiple_agents": boolean,
      "suggested_agents": ["agent-role"]
    }`
    
    const response = await generateResponse(prompt, gmAgent.systemPrompt, gmAgent.model)
    
    try {
      return JSON.parse(response || '{}')
    } catch {
      return {
        intent: 'continue-story',
        confidence: 0.5,
        entities: {},
        requires_multiple_agents: false,
        suggested_agents: ['game-master']
      }
    }
  }
  
  // Główna funkcja przetwarzania
  const processUserInput = async (input: string): Promise<AgentResponse> => {
    try {
      // 1. Analizuj intencję
      const intent = await analyzeIntent(input)
      
      // 2. Wybierz głównego agenta
      const primaryAgent = selectPrimaryAgent(intent)
      
      // 3. Wybierz agentów wspierających
      const supportingAgents = selectSupportingAgents(intent)
      
      // 4. Wzbogać prompt o kontekst
      const enhancedPrompt = buildContextualPrompt(input, primaryAgent.role)
      
      // 5. Generuj odpowiedź
      const response = await generateResponse(
        enhancedPrompt,
        primaryAgent.systemPrompt,
        primaryAgent.model,
        {
          temperature: primaryAgent.temperature,
          maxTokens: primaryAgent.maxTokens
        },
        'current-user', // TODO: Pobierz z auth
        currentContext.sessionId,
        primaryAgent.id
      )
      
      // 6. Zapisz w pamięci
      addToMemory({
        id: `memory-${Date.now()}`,
        type: 'user-interaction',
        content: input,
        response: response || '',
        timestamp: Date.now(),
        importance: calculateImportance(intent),
        emotionalImpact: 0.5,
        references: []
      })
      
      // 7. Aktualizuj kontekst
      updateContext(input, response || '', intent)
      
      return {
        content: response || '',
        agentId: primaryAgent.id,
        agentRole: primaryAgent.role,
        confidence: intent.confidence,
        metadata: {
          intent: intent.intent,
          usedAgents: [primaryAgent.id],
          contextUpdated: true
        }
      }
      
    } catch (err) {
      console.error('AGI processing failed:', err)
      return {
        content: 'Przepraszam, wystąpił błąd podczas przetwarzania Twojego zapytania.',
        agentId: 'error',
        agentRole: 'game-master',
        confidence: 0,
        metadata: { error: true }
      }
    }
  }
  
  // Generowanie NPC z kontekstem
  const generateContextualNPC = async (
    location: string,
    type: string,
    additionalContext?: string
  ): Promise<any> => {
    const npcAgent = activeAgents.value.get('npc-generator')!
    
    const prompt = `Stwórz NPC dla lokacji: ${location}
    Typ postaci: ${type}
    ${additionalContext ? `Dodatkowy kontekst: ${additionalContext}` : ''}
    
    Uwzględnij aktualny kontekst sesji:
    - Nastrój sesji: ${currentContext.sessionMood}
    - Pora dnia: ${currentContext.timeOfDay}
    - Pogoda: ${currentContext.weather}
    - Aktywne wydarzenia: ${currentContext.ongoingEvents.join(', ')}
    
    Zwróć odpowiedź w formacie JSON z polami:
    imie, nazwisko, zawod, pochodzenie, nastroj, opis, historia, umiejetnosci, sekret, dialogi`
    
    const response = await generateResponse(prompt, npcAgent.systemPrompt, npcAgent.model)
    
    try {
      return JSON.parse(response || '{}')
    } catch {
      return createFallbackNPC(type, location)
    }
  }
  
  // Funkcje pomocnicze
  const selectPrimaryAgent = (intent: UserIntent): BaseAgent => {
    const agentMapping: Record<string, AgentRole> = {
      'generate-npc': 'npc-generator',
      'create-adventure': 'adventure-planner',
      'ask-lore': 'lore-keeper',
      'continue-story': 'story-weaver',
      'manage-dialogue': 'dialogue-master'
    }
    
    const role = agentMapping[intent.intent] || 'game-master'
    return activeAgents.value.get(role)!
  }
  
  const selectSupportingAgents = (intent: UserIntent): BaseAgent[] => {
    if (!intent.requires_multiple_agents) return []
    
    return intent.suggested_agents
      ?.map(role => activeAgents.value.get(role as AgentRole))
      .filter(Boolean) as BaseAgent[] || []
  }
  
  const buildContextualPrompt = (input: string, agentRole: AgentRole): string => {
    const contextSummary = generateContextSummary()
    const recentMemories = getRelevantMemories(input)
    
    return `${input}

KONTEKST SESJI:
${contextSummary}

OSTATNIE WYDARZENIA:
${recentMemories.map(m => `- ${m.content}`).join('\n')}

INSTRUKCJE:
- Odpowiadaj ZAWSZE po polsku
- Uwzględnij wszystkie elementy kontekstu
- Zachowaj spójność z poprzednimi interakcjami
- Dostosuj ton do nastroju sesji (${currentContext.sessionMood})`
  }
  
  const generateContextSummary = (): string => {
    return `Lokacja: ${currentContext.currentLocation?.name || 'nieznana'}
Aktywne NPC: ${currentContext.activeNPCs.map(npc => npc.name).join(', ')}
Nastrój: ${currentContext.sessionMood}
Pora dnia: ${currentContext.timeOfDay}
Pogoda: ${currentContext.weather}`
  }
  
  const getRelevantMemories = (query: string): MemoryEntry[] => {
    return shortTermMemory.value
      .filter(memory => 
        memory.content.toLowerCase().includes(query.toLowerCase()) ||
        memory.response.toLowerCase().includes(query.toLowerCase())
      )
      .slice(-3) // Ostatnie 3 relevantne wspomnienia
  }
  
  const addToMemory = (entry: MemoryEntry): void => {
    shortTermMemory.value.push(entry)
    
    // Ograniczenie pamięci krótkotrwałej
    if (shortTermMemory.value.length > 20) {
      shortTermMemory.value = shortTermMemory.value.slice(-15)
    }
  }
  
  const updateContext = (input: string, response: string, intent: UserIntent): void => {
    // Aktualizuj kontekst na podstawie interakcji
    if (intent.entities.location) {
      currentContext.currentLocation = {
        name: intent.entities.location,
        type: 'unknown'
      }
    }
    
    // Dodaj do ostatnich akcji gracza
    currentContext.recentPlayerActions.push({
      action: input,
      timestamp: Date.now()
    })
    
    // Ograniczenie historii akcji
    if (currentContext.recentPlayerActions.length > 5) {
      currentContext.recentPlayerActions = currentContext.recentPlayerActions.slice(-3)
    }
  }
  
  const calculateImportance = (intent: UserIntent): number => {
    const importanceMap: Record<string, number> = {
      'create-adventure': 0.9,
      'generate-npc': 0.7,
      'ask-lore': 0.5,
      'continue-story': 0.8,
      'manage-dialogue': 0.6
    }
    
    return importanceMap[intent.intent] || 0.5
  }
  
  const createFallbackNPC = (type: string, location: string) => {
    return {
      imie: 'Hans',
      nazwisko: 'Müller',
      zawod: type || 'Karczmarz',
      pochodzenie: 'Imperium',
      nastroj: 'neutralny',
      opis: `Typowy mieszkaniec lokacji ${location}`,
      historia: 'Zwykły człowiek z prostą historią',
      umiejetnosci: ['Podstawowe umiejętności zawodowe'],
      sekret: 'Nie ma szczególnych sekretów',
      dialogi: {
        powitanie: 'Witaj, wędrowcze.',
        rozmowa: 'Czym mogę służyć?',
        pozegnanie: 'Żegnaj.'
      }
    }
  }
  
  const getAgentName = (role: AgentRole): string => {
    const names: Record<AgentRole, string> = {
      'game-master': 'Mistrz Gry Sigmara',
      'npc-generator': 'Kreator Postaci',
      'dialogue-master': 'Mistrz Dialogów',
      'adventure-planner': 'Architekt Przygód',
      'lore-keeper': 'Strażnik Wiedzy',
      'combat-manager': 'Zarządca Walki',
      'story-weaver': 'Tkacz Opowieści'
    }
    return names[role]
  }
  
  // Inicjalizacja przy pierwszym użyciu
  if (activeAgents.value.size === 0) {
    initializeAgents()
  }
  
  return {
    // Stan
    loading,
    error,
    currentContext: readonly(currentContext),
    conversationHistory: readonly(conversationHistory),
    
    // Główne funkcje
    processUserInput,
    generateContextualNPC,
    analyzeIntent,
    
    // Zarządzanie kontekstem
    updateContext: (updates: Partial<ConversationContext>) => {
      Object.assign(currentContext, updates)
    },
    
    // Zarządzanie pamięcią
    addToMemory,
    getRelevantMemories,
    
    // Agenci
    getActiveAgents: () => Array.from(activeAgents.value.values()),
    getAgent: (role: AgentRole) => activeAgents.value.get(role)
  }
}
