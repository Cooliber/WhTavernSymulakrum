# AGI Agent Development Rules - Warhammer Fantasy GM Assistant

## Architektura Agentów Konwersacyjnych

### Hierarchia Agentów
```typescript
// types/agents.ts
export interface BaseAgent {
  id: string
  name: string
  role: AgentRole
  systemPrompt: string
  model: string
  temperature: number
  maxTokens: number
  capabilities: AgentCapability[]
}

export type AgentRole = 
  | 'game-master'      // Główny Mistrz Gry
  | 'npc-generator'    // Generator postaci
  | 'dialogue-master'  // Specjalista od dialogów
  | 'adventure-planner'// Planer przygód
  | 'lore-keeper'      // Strażnik wiedzy o świecie
  | 'combat-manager'   // Zarządca walki
  | 'story-weaver'     // Tkacz opowieści

export type AgentCapability =
  | 'generate-npc'
  | 'create-dialogue'
  | 'plan-adventure'
  | 'manage-combat'
  | 'provide-lore'
  | 'weave-narrative'
  | 'make-decisions'
```

### Agent Factory Pattern
```typescript
// services/agentFactory.ts
import { BaseAgent, AgentRole } from '@/types/agents'
import { 
  GAME_MASTER_PROMPT,
  NPC_GENERATOR_PROMPT,
  DIALOGUE_MASTER_PROMPT,
  ADVENTURE_PLANNER_PROMPT 
} from '@/prompts/agentPrompts'

export class AgentFactory {
  static createAgent(role: AgentRole, customConfig?: Partial<BaseAgent>): BaseAgent {
    const baseConfig = this.getBaseConfig(role)
    return { ...baseConfig, ...customConfig }
  }

  private static getBaseConfig(role: AgentRole): BaseAgent {
    const configs: Record<AgentRole, BaseAgent> = {
      'game-master': {
        id: 'gm-001',
        name: 'Mistrz Gry Sigmara',
        role: 'game-master',
        systemPrompt: GAME_MASTER_PROMPT,
        model: 'anthropic/claude-3-sonnet',
        temperature: 0.8,
        maxTokens: 2000,
        capabilities: ['make-decisions', 'weave-narrative', 'provide-lore']
      },
      'npc-generator': {
        id: 'npc-001',
        name: 'Kreator Postaci',
        role: 'npc-generator',
        systemPrompt: NPC_GENERATOR_PROMPT,
        model: 'anthropic/claude-3-haiku',
        temperature: 0.9,
        maxTokens: 1000,
        capabilities: ['generate-npc']
      },
      'dialogue-master': {
        id: 'dlg-001',
        name: 'Mistrz Dialogów',
        role: 'dialogue-master',
        systemPrompt: DIALOGUE_MASTER_PROMPT,
        model: 'anthropic/claude-3-haiku',
        temperature: 0.7,
        maxTokens: 500,
        capabilities: ['create-dialogue']
      },
      'adventure-planner': {
        id: 'adv-001',
        name: 'Architekt Przygód',
        role: 'adventure-planner',
        systemPrompt: ADVENTURE_PLANNER_PROMPT,
        model: 'anthropic/claude-3-opus',
        temperature: 0.8,
        maxTokens: 3000,
        capabilities: ['plan-adventure']
      },
      'lore-keeper': {
        id: 'lore-001',
        name: 'Strażnik Wiedzy',
        role: 'lore-keeper',
        systemPrompt: LORE_KEEPER_PROMPT,
        model: 'anthropic/claude-2',
        temperature: 0.3,
        maxTokens: 1500,
        capabilities: ['provide-lore']
      },
      'combat-manager': {
        id: 'combat-001',
        name: 'Zarządca Walki',
        role: 'combat-manager',
        systemPrompt: COMBAT_MANAGER_PROMPT,
        model: 'anthropic/claude-3-sonnet',
        temperature: 0.6,
        maxTokens: 1000,
        capabilities: ['manage-combat']
      },
      'story-weaver': {
        id: 'story-001',
        name: 'Tkacz Opowieści',
        role: 'story-weaver',
        systemPrompt: STORY_WEAVER_PROMPT,
        model: 'anthropic/claude-3-opus',
        temperature: 0.9,
        maxTokens: 2500,
        capabilities: ['weave-narrative']
      }
    }

    return configs[role]
  }
}
```

## Zaawansowane Wzorce Konwersacyjne

### Multi-Agent Conversation Flow
```typescript
// services/conversationOrchestrator.ts
export class ConversationOrchestrator {
  private agents: Map<AgentRole, BaseAgent> = new Map()
  private conversationHistory: ConversationTurn[] = []
  private currentContext: ConversationContext

  constructor() {
    this.initializeAgents()
  }

  async processUserInput(input: string, context: ConversationContext): Promise<AgentResponse> {
    // 1. Analizuj intencję użytkownika
    const intent = await this.analyzeIntent(input, context)
    
    // 2. Wybierz odpowiedniego agenta
    const primaryAgent = this.selectPrimaryAgent(intent)
    
    // 3. Sprawdź czy potrzebne są dodatkowe agenci
    const supportingAgents = this.selectSupportingAgents(intent, context)
    
    // 4. Orkiestruj konwersację między agentami
    const response = await this.orchestrateResponse(
      primaryAgent,
      supportingAgents,
      input,
      context
    )
    
    // 5. Zapisz w historii
    this.recordConversationTurn(input, response, context)
    
    return response
  }

  private async analyzeIntent(input: string, context: ConversationContext): Promise<UserIntent> {
    const intentAnalyzer = this.agents.get('game-master')!
    
    const prompt = `
Przeanalizuj intencję użytkownika na podstawie jego wypowiedzi:
"${input}"

Kontekst: ${JSON.stringify(context)}

Zwróć odpowiedź w formacie JSON:
{
  "intent": "generate-npc" | "create-adventure" | "ask-lore" | "continue-story" | "manage-combat",
  "confidence": 0.0-1.0,
  "entities": {
    "location": "string",
    "character": "string",
    "action": "string"
  },
  "requires_multiple_agents": boolean
}
    `

    const response = await this.callAgent(intentAnalyzer, prompt)
    return JSON.parse(response)
  }

  private selectPrimaryAgent(intent: UserIntent): BaseAgent {
    const agentMapping: Record<string, AgentRole> = {
      'generate-npc': 'npc-generator',
      'create-adventure': 'adventure-planner',
      'ask-lore': 'lore-keeper',
      'continue-story': 'story-weaver',
      'manage-combat': 'combat-manager',
      'dialogue': 'dialogue-master'
    }

    const role = agentMapping[intent.intent] || 'game-master'
    return this.agents.get(role)!
  }

  private async orchestrateResponse(
    primaryAgent: BaseAgent,
    supportingAgents: BaseAgent[],
    input: string,
    context: ConversationContext
  ): Promise<AgentResponse> {
    // Główna odpowiedź od primary agent
    const primaryResponse = await this.callAgent(primaryAgent, input, context)
    
    // Jeśli potrzebne są dodatkowe agenci
    if (supportingAgents.length > 0) {
      const supportingResponses = await Promise.all(
        supportingAgents.map(agent => 
          this.callAgent(agent, input, context, primaryResponse)
        )
      )
      
      // Połącz odpowiedzi w spójną całość
      return this.synthesizeResponses(primaryResponse, supportingResponses)
    }
    
    return primaryResponse
  }
}
```

### Dynamic Prompt Engineering
```typescript
// services/promptEngineer.ts
export class DynamicPromptEngineer {
  static buildContextualPrompt(
    basePrompt: string,
    context: ConversationContext,
    userInput: string,
    agentRole: AgentRole
  ): string {
    const contextualElements = this.extractContextualElements(context)
    const roleSpecificInstructions = this.getRoleSpecificInstructions(agentRole)
    const adaptiveInstructions = this.generateAdaptiveInstructions(context, userInput)

    return `
${basePrompt}

AKTUALNY KONTEKST SESJI:
${this.formatContext(contextualElements)}

INSTRUKCJE SPECYFICZNE DLA ROLI:
${roleSpecificInstructions}

ADAPTACYJNE WYTYCZNE:
${adaptiveInstructions}

ZAPYTANIE UŻYTKOWNIKA:
${userInput}

WYMAGANIA ODPOWIEDZI:
- Odpowiadaj ZAWSZE po polsku
- Uwzględnij wszystkie elementy kontekstu
- Zachowaj spójność z poprzednimi interakcjami
- Dostosuj ton do sytuacji w grze
- Jeśli generujesz dane strukturalne, użyj formatu JSON
    `
  }

  private static extractContextualElements(context: ConversationContext): ContextualElements {
    return {
      currentLocation: context.currentLocation,
      activeNPCs: context.activeNPCs,
      ongoingEvents: context.ongoingEvents,
      playerActions: context.recentPlayerActions,
      sessionMood: context.sessionMood,
      timeOfDay: context.timeOfDay,
      weather: context.weather
    }
  }

  private static generateAdaptiveInstructions(
    context: ConversationContext,
    userInput: string
  ): string {
    const instructions: string[] = []

    // Adaptacja do nastroju sesji
    if (context.sessionMood === 'tense') {
      instructions.push('Podkreśl napięcie i niepewność w odpowiedzi')
    } else if (context.sessionMood === 'lighthearted') {
      instructions.push('Dodaj elementy humoru i lekkości')
    }

    // Adaptacja do lokacji
    if (context.currentLocation?.type === 'tavern') {
      instructions.push('Uwzględnij atmosferę karczmy i obecnych gości')
    } else if (context.currentLocation?.type === 'wilderness') {
      instructions.push('Podkreśl niebezpieczeństwa dzikiej przyrody')
    }

    // Adaptacja do czasu dnia
    if (context.timeOfDay === 'night') {
      instructions.push('Zwiększ element tajemniczości i potencjalnego zagrożenia')
    }

    return instructions.join('\n')
  }
}
```

## Zaawansowane Wzorce Generowania Treści

### Procedural Content Generation
```typescript
// services/proceduralGenerator.ts
export class ProceduralContentGenerator {
  private agents: Map<AgentRole, BaseAgent>
  private templates: ContentTemplates
  private randomSeed: number

  async generateDynamicAdventure(
    theme: AdventureTheme,
    difficulty: number,
    playerPreferences: PlayerPreferences
  ): Promise<DynamicAdventure> {
    // 1. Generuj podstawową strukturę
    const structure = await this.generateAdventureStructure(theme, difficulty)
    
    // 2. Wypełnij szczegóły każdej sceny
    const detailedScenes = await Promise.all(
      structure.scenes.map(scene => this.generateSceneDetails(scene, playerPreferences))
    )
    
    // 3. Stwórz powiązanych NPC
    const npcs = await this.generateConnectedNPCs(structure, detailedScenes)
    
    // 4. Dodaj elementy interaktywne
    const interactiveElements = await this.generateInteractiveElements(
      detailedScenes,
      npcs,
      playerPreferences
    )
    
    return {
      ...structure,
      scenes: detailedScenes,
      npcs,
      interactiveElements,
      adaptiveHooks: this.generateAdaptiveHooks(structure, playerPreferences)
    }
  }

  private async generateAdaptiveHooks(
    structure: AdventureStructure,
    preferences: PlayerPreferences
  ): Promise<AdaptiveHook[]> {
    const hooks: AdaptiveHook[] = []

    // Haki oparte na preferencjach graczy
    if (preferences.enjoysRoleplay) {
      hooks.push({
        type: 'roleplay-opportunity',
        trigger: 'player-interaction-with-npc',
        content: await this.generateRoleplayHook(structure)
      })
    }

    if (preferences.enjoysCombat) {
      hooks.push({
        type: 'combat-escalation',
        trigger: 'tension-threshold-reached',
        content: await this.generateCombatHook(structure)
      })
    }

    return hooks
  }
}
```

### Contextual Memory System
```typescript
// services/contextualMemory.ts
export class ContextualMemorySystem {
  private shortTermMemory: MemoryEntry[] = []
  private longTermMemory: Map<string, MemoryCluster> = new Map()
  private semanticMemory: SemanticGraph = new SemanticGraph()

  addMemory(entry: MemoryEntry): void {
    // Dodaj do pamięci krótkotrwałej
    this.shortTermMemory.push(entry)
    
    // Sprawdź czy należy przenieść do pamięci długotrwałej
    if (this.shouldPromoteToLongTerm(entry)) {
      this.promoteToLongTerm(entry)
    }
    
    // Aktualizuj graf semantyczny
    this.updateSemanticGraph(entry)
    
    // Czyść starą pamięć krótkotrwałą
    this.cleanupShortTermMemory()
  }

  retrieveRelevantMemories(query: string, context: ConversationContext): MemoryEntry[] {
    const relevantMemories: MemoryEntry[] = []
    
    // Przeszukaj pamięć krótkotrwałą
    relevantMemories.push(...this.searchShortTermMemory(query))
    
    // Przeszukaj pamięć długotrwałą
    relevantMemories.push(...this.searchLongTermMemory(query, context))
    
    // Użyj grafu semantycznego dla dodatkowych powiązań
    relevantMemories.push(...this.searchSemanticGraph(query))
    
    // Sortuj według relevancji
    return this.rankByRelevance(relevantMemories, query, context)
  }

  private shouldPromoteToLongTerm(entry: MemoryEntry): boolean {
    // Kryteria promocji do pamięci długotrwałej
    return (
      entry.importance > 0.7 ||
      entry.emotionalImpact > 0.8 ||
      entry.references.length > 3 ||
      entry.type === 'character-development' ||
      entry.type === 'plot-critical'
    )
  }

  generateContextualSummary(timeframe: TimeFrame): ContextualSummary {
    const relevantMemories = this.getMemoriesInTimeframe(timeframe)
    
    return {
      keyEvents: this.extractKeyEvents(relevantMemories),
      characterDevelopments: this.extractCharacterDevelopments(relevantMemories),
      plotProgression: this.extractPlotProgression(relevantMemories),
      worldStateChanges: this.extractWorldStateChanges(relevantMemories),
      emotionalTone: this.calculateEmotionalTone(relevantMemories)
    }
  }
}
```

## Adaptive Conversation Flows

### Conversation State Machine
```typescript
// services/conversationStateMachine.ts
export class ConversationStateMachine {
  private currentState: ConversationState
  private stateHistory: ConversationState[] = []
  private transitions: Map<string, StateTransition[]> = new Map()

  constructor() {
    this.initializeStates()
    this.currentState = 'idle'
  }

  async processInput(
    input: string,
    context: ConversationContext
  ): Promise<ConversationResponse> {
    // Analizuj możliwe przejścia stanu
    const possibleTransitions = this.getPossibleTransitions(this.currentState, input, context)
    
    // Wybierz najlepsze przejście
    const selectedTransition = await this.selectBestTransition(possibleTransitions, input, context)
    
    // Wykonaj przejście
    const newState = await this.executeTransition(selectedTransition, input, context)
    
    // Aktualizuj stan
    this.updateState(newState)
    
    // Generuj odpowiedź
    return this.generateStateResponse(newState, input, context)
  }

  private initializeStates(): void {
    // Definiuj możliwe stany konwersacji
    const states: ConversationState[] = [
      'idle',                    // Oczekiwanie na input
      'generating-npc',          // Tworzenie postaci
      'planning-adventure',      // Planowanie przygody
      'managing-dialogue',       // Prowadzenie dialogu
      'resolving-action',        // Rozwiązywanie akcji
      'providing-lore',          // Udzielanie informacji o świecie
      'managing-combat',         // Zarządzanie walką
      'weaving-narrative'        // Tkanie narracji
    ]

    // Definiuj przejścia między stanami
    this.defineTransitions()
  }

  private defineTransitions(): void {
    // Przykładowe przejścia
    this.addTransition('idle', 'generating-npc', {
      trigger: (input) => this.containsNPCRequest(input),
      condition: (context) => context.canGenerateNPC,
      action: 'initiate-npc-generation'
    })

    this.addTransition('generating-npc', 'managing-dialogue', {
      trigger: (input) => this.containsDialogueRequest(input),
      condition: (context) => context.hasActiveNPC,
      action: 'start-dialogue-with-npc'
    })

    // ... więcej przejść
  }
}
```

### Intelligent Response Synthesis
```typescript
// services/responseSynthesizer.ts
export class IntelligentResponseSynthesizer {
  async synthesizeResponse(
    agentResponses: AgentResponse[],
    context: ConversationContext,
    userIntent: UserIntent
  ): Promise<SynthesizedResponse> {
    // 1. Analizuj spójność odpowiedzi
    const consistencyAnalysis = await this.analyzeConsistency(agentResponses)
    
    // 2. Rozwiąż konflikty
    const resolvedResponses = await this.resolveConflicts(agentResponses, consistencyAnalysis)
    
    // 3. Stwórz spójną narrację
    const unifiedNarrative = await this.createUnifiedNarrative(resolvedResponses, context)
    
    // 4. Dodaj elementy interaktywne
    const interactiveElements = await this.addInteractiveElements(unifiedNarrative, userIntent)
    
    // 5. Optymalizuj dla doświadczenia użytkownika
    const optimizedResponse = await this.optimizeForUX(unifiedNarrative, interactiveElements)
    
    return {
      content: optimizedResponse,
      metadata: {
        sourceAgents: agentResponses.map(r => r.agentId),
        confidence: this.calculateConfidence(resolvedResponses),
        suggestedActions: this.generateSuggestedActions(optimizedResponse, context)
      }
    }
  }

  private async createUnifiedNarrative(
    responses: AgentResponse[],
    context: ConversationContext
  ): Promise<string> {
    const narrativeWeaver = new NarrativeWeaver()
    
    return narrativeWeaver.weave({
      responses,
      context,
      style: 'warhammer-fantasy',
      tone: context.sessionMood || 'neutral',
      perspective: 'game-master'
    })
  }
}
```
