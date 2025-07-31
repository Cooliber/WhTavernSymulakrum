// WFRP NPC Agent - Advanced AI Agent for Autonomous Tavern NPCs
import { supabase } from '@/lib/supabase'
import { useI18n } from '@/composables/useI18n'
import { EmotionalIntelligenceEngine } from './emotional-intelligence-engine'
import { AutonomousTimelineEngine } from './autonomous-timeline-engine'
import type {
  NPCAgentConfig,
  BehaviorPatterns,
  DecisionWeights,
  AgentDecision,
  EmotionalTrigger,
  MemoryQuery,
  MemoryResult,
  WFRPPersonality
} from '@/types/ai-agents'
import type { TavernNPC } from '@/types/tavern'

export class WFRPNPCAgent {
  private t = useI18n().t
  private emotionalEngine: EmotionalIntelligenceEngine
  private timelineEngine: AutonomousTimelineEngine
  private npc: TavernNPC
  private config: NPCAgentConfig | null = null
  private isActive = false

  constructor(npc: TavernNPC) {
    this.npc = npc
    this.emotionalEngine = new EmotionalIntelligenceEngine()
    this.timelineEngine = new AutonomousTimelineEngine()
  }

  /**
   * Initialize the NPC agent with configuration and emotional state
   */
  async initialize(personality?: WFRPPersonality): Promise<void> {
    console.log(`Initializing WFRP NPC Agent for: ${this.npc.name}`)

    // Initialize emotional state
    await this.emotionalEngine.initializeNPCEmotionalState(this.npc, personality)

    // Create or load agent configuration
    this.config = await this.loadOrCreateAgentConfig(personality)

    // Mark as active
    this.isActive = true

    console.log(`WFRP NPC Agent initialized for: ${this.npc.name}`)
  }

  /**
   * Process a decision request and return the agent's choice
   */
  async makeDecision(
    situation: string,
    options: Array<{ action: string; parameters: Record<string, any> }>,
    context: Record<string, any> = {}
  ): Promise<AgentDecision> {
    if (!this.isActive || !this.config) {
      throw new Error(`Agent for ${this.npc.name} is not initialized`)
    }

    console.log(`${this.npc.name} is making a decision about: ${situation}`)

    // Get current emotional state
    const emotionalState = await this.emotionalEngine.getCurrentEmotionalState(this.npc.id)
    if (!emotionalState) {
      throw new Error(`No emotional state found for NPC ${this.npc.id}`)
    }

    // Retrieve relevant memories
    const memories = await this.retrieveRelevantMemories(situation, context)

    // Analyze each option
    const optionAnalyses = await Promise.all(
      options.map(option => this.analyzeOption(option, emotionalState, memories, context))
    )

    // Apply decision weights
    const weightedScores = optionAnalyses.map(analysis => ({
      ...analysis,
      finalScore: this.calculateWeightedScore(analysis, this.config!.decision_weights)
    }))

    // Select best option
    const bestOption = weightedScores.reduce((best, current) => 
      current.finalScore > best.finalScore ? current : best
    )

    // Create decision object
    const decision: AgentDecision = {
      decision_type: situation,
      confidence: bestOption.confidence,
      reasoning: bestOption.reasoning,
      emotional_factors: bestOption.emotionalFactors,
      social_factors: bestOption.socialFactors,
      chosen_action: {
        type: bestOption.action,
        parameters: bestOption.parameters,
        expected_outcome: bestOption.expectedOutcome
      },
      alternatives_considered: weightedScores
        .filter(opt => opt !== bestOption)
        .map(opt => ({
          action: opt.action,
          score: opt.finalScore,
          reason_rejected: opt.reasoning[0] || 'Lower score'
        }))
    }

    // Store decision in memory
    await this.storeDecisionMemory(decision, context)

    console.log(`${this.npc.name} decided on: ${decision.chosen_action.type}`)
    return decision
  }

  /**
   * Process an emotional trigger and update agent state
   */
  async processEmotionalTrigger(
    trigger: EmotionalTrigger,
    context: Record<string, any> = {}
  ): Promise<void> {
    if (!this.isActive) return

    console.log(this.t('console.processingEmotionalTrigger', { npcId: this.npc.name }))

    const response = await this.emotionalEngine.processEmotionalTrigger(
      this.npc.id,
      trigger,
      context
    )

    // If the emotional response suggests an autonomous action, schedule it
    if (response.behavioral_response.action_type !== 'dialogue') {
      await this.scheduleAutonomousAction(response, context)
    }

    console.log(this.t('console.emotionalStateUpdated', { npcId: this.npc.name }))
  }

  /**
   * Generate contextual dialogue based on current state and situation
   */
  async generateDialogue(
    situation: string,
    targetNPC?: string,
    context: Record<string, any> = {}
  ): Promise<string> {
    if (!this.isActive) {
      return "..."
    }

    // Get current emotional state
    const emotionalState = await this.emotionalEngine.getCurrentEmotionalState(this.npc.id)
    if (!emotionalState) {
      return "..."
    }

    // Get relevant memories
    const memories = await this.retrieveRelevantMemories(situation, context)

    // Get relationship context if target NPC specified
    let relationshipContext = null
    if (targetNPC) {
      relationshipContext = await this.getRelationshipContext(targetNPC)
    }

    // Generate dialogue using WFRP lore and emotional context
    const dialogue = await this.generateWFRPDialogue(
      situation,
      emotionalState,
      memories,
      relationshipContext,
      context
    )

    // Store dialogue in memory
    await this.storeDialogueMemory(situation, dialogue, targetNPC, context)

    return dialogue
  }

  /**
   * Update agent behavior patterns based on learning
   */
  async updateBehaviorPatterns(
    learningEvent: {
      situation: string
      action: string
      outcome: 'positive' | 'negative' | 'neutral'
      feedback: number
    }
  ): Promise<void> {
    if (!this.config) return

    const learningRate = this.config.learning_rate
    const patterns = { ...this.config.behavior_patterns }

    // Adjust behavior patterns based on outcome
    switch (learningEvent.outcome) {
      case 'positive':
        if (learningEvent.action.includes('social')) {
          patterns.social_tendency = Math.min(100, patterns.social_tendency + learningRate * 10)
        }
        if (learningEvent.action.includes('conflict')) {
          patterns.conflict_avoidance = Math.max(0, patterns.conflict_avoidance - learningRate * 5)
        }
        break
      
      case 'negative':
        if (learningEvent.action.includes('social')) {
          patterns.social_tendency = Math.max(0, patterns.social_tendency - learningRate * 5)
        }
        if (learningEvent.action.includes('conflict')) {
          patterns.conflict_avoidance = Math.min(100, patterns.conflict_avoidance + learningRate * 10)
        }
        break
    }

    // Update configuration in database
    await this.updateAgentConfig({ behavior_patterns: patterns })

    console.log(`Updated behavior patterns for ${this.npc.name} based on ${learningEvent.outcome} outcome`)
  }

  /**
   * Get agent's current status and state
   */
  async getAgentStatus(): Promise<{
    isActive: boolean
    emotionalState: any
    behaviorPatterns: BehaviorPatterns
    recentMemories: number
    relationships: number
  }> {
    const emotionalState = await this.emotionalEngine.getCurrentEmotionalState(this.npc.id)
    
    const { data: memoryCount } = await supabase
      .from('npc_memory_events')
      .select('id', { count: 'exact' })
      .eq('npc_id', this.npc.id)
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())

    const { data: relationshipCount } = await supabase
      .from('npc_relationships')
      .select('id', { count: 'exact' })
      .or(`npc_a_id.eq.${this.npc.id},npc_b_id.eq.${this.npc.id}`)

    return {
      isActive: this.isActive,
      emotionalState: emotionalState?.emotional_data || null,
      behaviorPatterns: this.config?.behavior_patterns || {} as BehaviorPatterns,
      recentMemories: memoryCount?.length || 0,
      relationships: relationshipCount?.length || 0
    }
  }

  /**
   * Deactivate the agent
   */
  async deactivate(): Promise<void> {
    this.isActive = false
    
    if (this.config) {
      await this.updateAgentConfig({ active: false })
    }

    console.log(`Deactivated WFRP NPC Agent for: ${this.npc.name}`)
  }

  // Private helper methods

  private async loadOrCreateAgentConfig(personality?: WFRPPersonality): Promise<NPCAgentConfig> {
    // Try to load existing configuration
    const { data: existingConfig } = await supabase
      .from('npc_agent_configs')
      .select('*')
      .eq('npc_id', this.npc.id)
      .single()

    if (existingConfig) {
      return existingConfig
    }

    // Create new configuration
    const behaviorPatterns = this.generateBehaviorPatterns(personality)
    const decisionWeights = this.generateDecisionWeights(personality)

    const configData = {
      npc_id: this.npc.id,
      agent_type: 'wfrp_tavern_npc',
      behavior_patterns: behaviorPatterns,
      decision_weights: decisionWeights,
      memory_retention_days: 30,
      learning_rate: 0.1,
      active: true
    }

    const { data, error } = await supabase
      .from('npc_agent_configs')
      .insert(configData)
      .select()
      .single()

    if (error) {
      console.error('Failed to create agent config:', error)
      throw error
    }

    return data
  }

  private generateBehaviorPatterns(personality?: WFRPPersonality): BehaviorPatterns {
    const base: BehaviorPatterns = {
      autonomy_level: 70,
      social_tendency: 50,
      conflict_avoidance: 50,
      curiosity: 50,
      loyalty: 50
    }

    if (personality) {
      // Adjust based on WFRP race and background
      switch (personality.race.toLowerCase()) {
        case 'dwarf':
          base.loyalty += 20
          base.conflict_avoidance -= 15
          base.social_tendency -= 10
          break
        case 'elf':
          base.curiosity += 15
          base.autonomy_level += 10
          base.social_tendency -= 5
          break
        case 'halfling':
          base.social_tendency += 20
          base.conflict_avoidance += 15
          base.curiosity += 10
          break
      }
    }

    // Ensure values stay within bounds
    Object.keys(base).forEach(key => {
      const k = key as keyof BehaviorPatterns
      base[k] = Math.max(0, Math.min(100, base[k]))
    })

    return base
  }

  private generateDecisionWeights(personality?: WFRPPersonality): DecisionWeights {
    const base: DecisionWeights = {
      emotion: 0.4,
      logic: 0.3,
      social: 0.2,
      random: 0.1
    }

    if (personality) {
      // Adjust based on personality
      if (personality.motivations.includes('honor')) {
        base.logic += 0.1
        base.emotion -= 0.05
        base.random -= 0.05
      }
      if (personality.motivations.includes('wealth')) {
        base.logic += 0.15
        base.emotion -= 0.1
        base.random -= 0.05
      }
    }

    return base
  }

  private async analyzeOption(
    option: { action: string; parameters: Record<string, any> },
    emotionalState: any,
    memories: MemoryResult,
    context: Record<string, any>
  ): Promise<any> {
    // Analyze option based on emotional state, memories, and context
    const emotionalFactors = this.calculateEmotionalFactors(option, emotionalState.emotional_data)
    const socialFactors = this.calculateSocialFactors(option, context)
    const logicalFactors = this.calculateLogicalFactors(option, memories, context)

    const confidence = (emotionalFactors.alignment + socialFactors.alignment + logicalFactors.alignment) / 3
    
    return {
      action: option.action,
      parameters: option.parameters,
      confidence: Math.max(0, Math.min(100, confidence)),
      emotionalFactors,
      socialFactors,
      logicalFactors: logicalFactors,
      reasoning: [
        `Emotional alignment: ${emotionalFactors.alignment.toFixed(1)}`,
        `Social alignment: ${socialFactors.alignment.toFixed(1)}`,
        `Logical alignment: ${logicalFactors.alignment.toFixed(1)}`
      ],
      expectedOutcome: this.predictOutcome(option, context)
    }
  }

  private calculateWeightedScore(analysis: any, weights: DecisionWeights): number {
    return (
      analysis.emotionalFactors.alignment * weights.emotion +
      analysis.socialFactors.alignment * weights.social +
      analysis.logicalFactors.alignment * weights.logic +
      Math.random() * 100 * weights.random
    )
  }

  private calculateEmotionalFactors(option: any, emotionalState: any): any {
    // Calculate how well this option aligns with current emotional state
    let alignment = 50 // neutral baseline

    if (option.action.includes('aggressive') && emotionalState.anger > 50) {
      alignment += 30
    }
    if (option.action.includes('social') && emotionalState.joy > 50) {
      alignment += 20
    }
    if (option.action.includes('avoid') && emotionalState.fear > 50) {
      alignment += 25
    }

    return { alignment, factors: { anger: emotionalState.anger, joy: emotionalState.joy, fear: emotionalState.fear } }
  }

  private calculateSocialFactors(option: any, context: Record<string, any>): any {
    // Calculate social implications of the option
    let alignment = 50

    if (context.witnesses && context.witnesses.length > 0) {
      if (option.action.includes('antisocial')) {
        alignment -= 20
      }
      if (option.action.includes('helpful')) {
        alignment += 15
      }
    }

    return { alignment, factors: { witnesses: context.witnesses?.length || 0 } }
  }

  private calculateLogicalFactors(option: any, memories: MemoryResult, context: Record<string, any>): any {
    // Calculate logical reasoning for the option
    let alignment = 50

    // Check if similar actions had positive outcomes in memory
    const similarMemories = memories.memories.filter(memory => 
      memory.event_type === option.action || memory.memory_tags.includes(option.action)
    )

    if (similarMemories.length > 0) {
      const avgOutcome = similarMemories.reduce((sum, mem) => sum + mem.emotional_impact, 0) / similarMemories.length
      alignment += avgOutcome > 0 ? 20 : -20
    }

    return { alignment, factors: { similar_experiences: similarMemories.length } }
  }

  private predictOutcome(option: any, context: Record<string, any>): string {
    // Predict likely outcome of the action
    const outcomes = [
      'Positive social interaction',
      'Neutral outcome',
      'Minor conflict',
      'Relationship improvement',
      'Emotional satisfaction'
    ]

    return outcomes[Math.floor(Math.random() * outcomes.length)]
  }

  private async retrieveRelevantMemories(situation: string, context: Record<string, any>): Promise<MemoryResult> {
    const query: MemoryQuery = {
      npc_id: this.npc.id,
      query_type: 'similar',
      parameters: {
        limit: 10,
        similarity_query: situation,
        time_range: {
          start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        }
      }
    }

    // This would implement semantic search in a real system
    // For now, return basic structure
    return {
      memories: [],
      relevance_scores: [],
      emotional_context: { joy: 50, anger: 0, fear: 0, sadness: 0, disgust: 0, surprise: 0, trust: 50 },
      relationship_context: {}
    }
  }

  private async getRelationshipContext(targetNPCId: string): Promise<any> {
    const { data } = await supabase
      .from('npc_relationships')
      .select('*')
      .or(`and(npc_a_id.eq.${this.npc.id},npc_b_id.eq.${targetNPCId}),and(npc_a_id.eq.${targetNPCId},npc_b_id.eq.${this.npc.id})`)
      .single()

    return data
  }

  private async generateWFRPDialogue(
    situation: string,
    emotionalState: any,
    memories: MemoryResult,
    relationshipContext: any,
    context: Record<string, any>
  ): Promise<string> {
    // This would integrate with OpenRouter API and WFRP lore
    // For now, return contextual placeholder
    const mood = emotionalState.mood_state
    const race = this.npc.race || 'human'
    
    return `[${mood.toUpperCase()}] ${race} dialogue for situation: ${situation}`
  }

  private async scheduleAutonomousAction(response: any, context: Record<string, any>): Promise<void> {
    // Schedule autonomous action based on emotional response
    // This would integrate with the timeline engine
    console.log(`Scheduling autonomous action for ${this.npc.name}: ${response.behavioral_response.action_type}`)
  }

  private async storeDecisionMemory(decision: AgentDecision, context: Record<string, any>): Promise<void> {
    const memoryEvent = {
      npc_id: this.npc.id,
      event_type: 'decision',
      event_data: { decision, context },
      participants: context.participants || [],
      emotional_impact: decision.confidence > 70 ? 10 : 0,
      memory_strength: Math.min(100, decision.confidence),
      memory_tags: ['decision', decision.decision_type, decision.chosen_action.type],
      session_id: context.session_id
    }

    await supabase.from('npc_memory_events').insert(memoryEvent)
  }

  private async storeDialogueMemory(
    situation: string,
    dialogue: string,
    targetNPC: string | undefined,
    context: Record<string, any>
  ): Promise<void> {
    const memoryEvent = {
      npc_id: this.npc.id,
      event_type: 'dialogue',
      event_data: { situation, dialogue, target: targetNPC, context },
      participants: targetNPC ? [targetNPC] : [],
      emotional_impact: 5,
      memory_strength: 80,
      memory_tags: ['dialogue', situation],
      session_id: context.session_id
    }

    await supabase.from('npc_memory_events').insert(memoryEvent)
  }

  private async updateAgentConfig(updates: Partial<NPCAgentConfig>): Promise<void> {
    if (!this.config) return

    const { error } = await supabase
      .from('npc_agent_configs')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', this.config.id)

    if (error) {
      console.error('Failed to update agent config:', error)
    } else {
      this.config = { ...this.config, ...updates }
    }
  }
}
