// Advanced Emotional State Manager for Enhanced NPC Emotional Processing
import { useI18n } from '@/composables/useI18n'
import { supabase } from '@/lib/supabase'
import type {
  EmotionalTrigger,
  NPCEmotionalStateRecord,
  NPCRelationshipRecord,
  WFRPPersonality
} from '@/types/ai-agents'
import type { TavernNPC } from '@/types/tavern'

export interface AdvancedEmotionalState {
  // Base emotions (0-100)
  joy: number
  anger: number
  fear: number
  sadness: number
  disgust: number
  surprise: number
  trust: number
  
  // Complex emotions (0-100)
  contempt: number
  pride: number
  shame: number
  guilt: number
  envy: number
  love: number
  hate: number
  
  // Emotional metadata
  intensity_multiplier: number // Overall emotional intensity (0.5-2.0)
  stability: number // Emotional stability (0-100, higher = more stable)
  recovery_rate: number // How quickly emotions return to baseline (0-100)
  contagion_susceptibility: number // How easily influenced by others (0-100)
  expression_strength: number // How strongly emotions are expressed (0-100)
}

export interface EmotionalMemoryTrace {
  id: string
  npc_id: string
  trigger_type: string
  trigger_source: string
  emotional_impact: AdvancedEmotionalState
  context: Record<string, any>
  timestamp: string
  decay_rate: number
  importance: number // 0-100, affects how long the memory lasts
}

export interface EmotionalDecayConfig {
  base_decay_rate: number // Base rate per hour (0-1)
  emotion_specific_rates: Partial<Record<keyof AdvancedEmotionalState, number>>
  personality_modifiers: Record<string, number>
  relationship_modifiers: Record<string, number>
}

export interface EmotionalContagionConfig {
  base_contagion_rate: number
  proximity_factor: number
  relationship_multiplier: number
  personality_compatibility_factor: number
  resistance_threshold: number
}

export class AdvancedEmotionalStateManager {
  private t = useI18n().t
  private emotionalMemories = new Map<string, EmotionalMemoryTrace[]>()
  private decayConfig: EmotionalDecayConfig
  private contagionConfig: EmotionalContagionConfig
  private processingInterval: NodeJS.Timeout | null = null

  constructor() {
    this.decayConfig = {
      base_decay_rate: 0.1, // 10% decay per hour
      emotion_specific_rates: {
        anger: 0.15, // Anger fades faster
        fear: 0.12, // Fear fades moderately fast
        joy: 0.08, // Joy lasts longer
        sadness: 0.05, // Sadness lingers
        love: 0.02, // Love is persistent
        hate: 0.03, // Hate is also persistent
        trust: 0.04, // Trust builds and fades slowly
        shame: 0.06, // Shame lingers but fades
        guilt: 0.07, // Guilt fades slowly
        pride: 0.09, // Pride fades moderately
        envy: 0.11, // Envy fades faster
        contempt: 0.08, // Contempt is persistent
        disgust: 0.13, // Disgust fades quickly
        surprise: 0.25 // Surprise fades very quickly
      },
      personality_modifiers: {
        high_neuroticism: 0.8, // More neurotic = slower emotional recovery
        high_stability: 1.3, // More stable = faster recovery
        high_extraversion: 1.1, // Extraverts process emotions faster
        high_introversion: 0.9 // Introverts hold emotions longer
      },
      relationship_modifiers: {
        close_friend: 0.7, // Emotions about close friends last longer
        enemy: 0.8, // Emotions about enemies last longer
        stranger: 1.2, // Emotions about strangers fade faster
        family: 0.6 // Family emotions are most persistent
      }
    }

    this.contagionConfig = {
      base_contagion_rate: 0.15,
      proximity_factor: 2.0,
      relationship_multiplier: 1.5,
      personality_compatibility_factor: 1.3,
      resistance_threshold: 30
    }
  }

  /**
   * Start the emotional processing system
   */
  startEmotionalProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval)
    }

    // Process emotional decay and contagion every 30 seconds
    this.processingInterval = setInterval(async () => {
      await this.processEmotionalDecay()
      await this.processEmotionalContagion()
    }, 30000)

    console.log(this.t('console.emotionalProcessingStarted'))
  }

  /**
   * Stop the emotional processing system
   */
  stopEmotionalProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval)
      this.processingInterval = null
    }
    console.log(this.t('console.emotionalProcessingStopped'))
  }

  /**
   * Process an advanced emotional trigger with enhanced context awareness
   */
  async processAdvancedEmotionalTrigger(
    npcId: string,
    trigger: EmotionalTrigger,
    context: Record<string, any>,
    npcPersonality?: WFRPPersonality
  ): Promise<AdvancedEmotionalState> {
    // Get current emotional state
    const currentState = await this.getCurrentAdvancedEmotionalState(npcId)
    if (!currentState) {
      throw new Error(`No emotional state found for NPC ${npcId}`)
    }

    // Calculate emotional response based on trigger, personality, and context
    const emotionalResponse = await this.calculateEmotionalResponse(
      trigger,
      currentState,
      context,
      npcPersonality
    )

    // Apply memory influence
    const memoryInfluence = await this.calculateMemoryInfluence(npcId, trigger, context)
    const modifiedResponse = this.applyMemoryInfluence(emotionalResponse, memoryInfluence)

    // Apply the emotional change
    const newState = this.applyEmotionalChange(currentState, modifiedResponse)

    // Store emotional memory trace
    await this.storeEmotionalMemory(npcId, trigger, modifiedResponse, context)

    // Update the emotional state in database
    await this.updateAdvancedEmotionalState(npcId, newState)

    console.log(this.t('console.advancedEmotionalTriggerProcessed', { 
      npcId, 
      triggerType: trigger.type,
      intensity: trigger.intensity 
    }))

    return newState
  }

  /**
   * Process emotional contagion between NPCs
   */
  async processEmotionalContagion(): Promise<void> {
    // Get all active NPCs and their emotional states
    const { data: emotionalStates, error } = await supabase
      .from('npc_emotional_states')
      .select('*')

    if (error || !emotionalStates) return

    // Process contagion between each pair of NPCs
    for (let i = 0; i < emotionalStates.length; i++) {
      for (let j = i + 1; j < emotionalStates.length; j++) {
        await this.processContagionBetweenNPCs(emotionalStates[i], emotionalStates[j])
      }
    }
  }

  /**
   * Process emotional decay over time
   */
  async processEmotionalDecay(): Promise<void> {
    const { data: emotionalStates, error } = await supabase
      .from('npc_emotional_states')
      .select('*')

    if (error || !emotionalStates) return

    for (const state of emotionalStates) {
      const decayedState = await this.applyEmotionalDecay(state)
      await this.updateAdvancedEmotionalState(state.npc_id, decayedState.emotional_data)
    }
  }

  /**
   * Get current advanced emotional state for an NPC
   */
  async getCurrentAdvancedEmotionalState(npcId: string): Promise<AdvancedEmotionalState | null> {
    const { data, error } = await supabase
      .from('npc_emotional_states')
      .select('*')
      .eq('npc_id', npcId)
      .single()

    if (error || !data) return null

    return data.emotional_data as AdvancedEmotionalState
  }

  /**
   * Initialize advanced emotional state for an NPC
   */
  async initializeAdvancedEmotionalState(
    npc: TavernNPC,
    personality?: WFRPPersonality
  ): Promise<AdvancedEmotionalState> {
    const baseState = this.generateBaseEmotionalState(npc, personality)
    
    const stateRecord = {
      npc_id: npc.id,
      emotional_data: baseState,
      mood_state: this.calculateMoodFromEmotions(baseState),
      mood_intensity: this.calculateOverallIntensity(baseState),
      last_updated: new Date().toISOString()
    }

    const { error } = await supabase
      .from('npc_emotional_states')
      .upsert(stateRecord)

    if (error) {
      console.error('Failed to initialize emotional state:', error)
      throw error
    }

    console.log(this.t('console.advancedEmotionalStateInitialized', { npcId: npc.id }))
    return baseState
  }

  // Private helper methods

  private generateBaseEmotionalState(
    npc: TavernNPC,
    personality?: WFRPPersonality
  ): AdvancedEmotionalState {
    let baseState: AdvancedEmotionalState = {
      // Base emotions - start near neutral with slight variations
      joy: 45 + Math.random() * 10,
      anger: 5 + Math.random() * 10,
      fear: 10 + Math.random() * 10,
      sadness: 15 + Math.random() * 10,
      disgust: 5 + Math.random() * 5,
      surprise: 20 + Math.random() * 10,
      trust: 40 + Math.random() * 20,
      
      // Complex emotions - start low
      contempt: Math.random() * 10,
      pride: 20 + Math.random() * 20,
      shame: Math.random() * 15,
      guilt: Math.random() * 10,
      envy: Math.random() * 15,
      love: Math.random() * 20,
      hate: Math.random() * 5,
      
      // Emotional metadata based on personality
      intensity_multiplier: 1.0,
      stability: 50,
      recovery_rate: 50,
      contagion_susceptibility: 50,
      expression_strength: 50
    }

    // Adjust based on personality traits
    if (npc.personality) {
      const traits = npc.personality.traits

      // Extraversion affects expression and contagion
      if (traits.extraversion > 7) {
        baseState.expression_strength += 20
        baseState.contagion_susceptibility += 15
        baseState.joy += 10
      } else if (traits.extraversion < 4) {
        baseState.expression_strength -= 15
        baseState.contagion_susceptibility -= 10
        baseState.trust -= 10
      }

      // Neuroticism affects stability and intensity
      if (traits.neuroticism > 7) {
        baseState.stability -= 20
        baseState.intensity_multiplier += 0.3
        baseState.fear += 15
        baseState.anger += 10
      } else if (traits.neuroticism < 4) {
        baseState.stability += 15
        baseState.intensity_multiplier -= 0.2
      }

      // Agreeableness affects trust and anger
      if (traits.agreeableness > 7) {
        baseState.trust += 15
        baseState.anger -= 10
        baseState.contempt -= 5
      } else if (traits.agreeableness < 4) {
        baseState.anger += 15
        baseState.contempt += 10
        baseState.trust -= 15
      }

      // Conscientiousness affects guilt and pride
      if (traits.conscientiousness > 7) {
        baseState.pride += 10
        baseState.guilt += 5
      } else if (traits.conscientiousness < 4) {
        baseState.shame += 10
      }

      // Openness affects surprise and curiosity-related emotions
      if (traits.openness > 7) {
        baseState.surprise += 10
        baseState.joy += 5
      }
    }

    // Adjust based on WFRP race if available
    if (personality?.race) {
      baseState = this.applyRacialEmotionalTraits(baseState, personality.race)
    }

    // Ensure all values are within bounds
    return this.normalizeEmotionalState(baseState)
  }

  private applyRacialEmotionalTraits(
    state: AdvancedEmotionalState,
    race: string
  ): AdvancedEmotionalState {
    switch (race.toLowerCase()) {
      case 'krasnolud':
        state.anger += 5 // Dwarfs are more prone to anger
        state.fear -= 10 // But less prone to fear
        state.pride += 15 // Very proud
        state.trust += 10 // Loyal
        state.stability += 10 // Emotionally stable
        break
        
      case 'elf':
        state.pride += 20 // Very proud
        state.contempt += 10 // Look down on others
        state.joy += 5 // Appreciate beauty
        state.sadness += 5 // Melancholic
        state.contagion_susceptibility -= 15 // Less influenced by others
        break
        
      case 'niziołek':
        state.joy += 15 // Generally cheerful
        state.fear -= 5 // Brave for their size
        state.trust += 10 // Trusting
        state.anger -= 10 // Less aggressive
        state.contagion_susceptibility += 10 // More social
        break
        
      case 'człowiek':
        // Humans are the baseline, no major adjustments
        state.intensity_multiplier += 0.1 // Slightly more emotional
        break
    }

    return state
  }

  private async calculateEmotionalResponse(
    trigger: EmotionalTrigger,
    currentState: AdvancedEmotionalState,
    context: Record<string, any>,
    personality?: WFRPPersonality
  ): Promise<Partial<AdvancedEmotionalState>> {
    const response: Partial<AdvancedEmotionalState> = {}
    const intensity = trigger.intensity * currentState.intensity_multiplier

    // Base emotional responses by trigger type
    switch (trigger.type) {
      case 'social':
        response.joy = intensity * 0.6
        response.trust = intensity * 0.4
        response.surprise = intensity * 0.3
        break
        
      case 'conflict':
        response.anger = intensity * 0.8
        response.fear = intensity * 0.4
        response.contempt = intensity * 0.3
        response.hate = intensity * 0.2
        break
        
      case 'achievement':
        response.joy = intensity * 0.9
        response.pride = intensity * 0.7
        response.trust = intensity * 0.2
        break
        
      case 'loss':
        response.sadness = intensity * 0.8
        response.anger = intensity * 0.3
        response.shame = intensity * 0.2
        break
        
      case 'betrayal':
        response.anger = intensity * 0.9
        response.hate = intensity * 0.6
        response.sadness = intensity * 0.4
        response.trust = -intensity * 0.8
        break
        
      case 'fear':
        response.fear = intensity * 0.9
        response.trust = -intensity * 0.3
        break
        
      case 'environmental':
        response.surprise = intensity * 0.4
        response.fear = intensity * 0.2
        break
    }

    // Apply context modifiers
    if (context.witnesses && context.witnesses.length > 0) {
      // Public events have stronger emotional impact
      Object.keys(response).forEach(key => {
        if (response[key]) {
          response[key] *= 1.2
        }
      })
      
      // Add shame for negative public events
      if (response.anger || response.fear) {
        response.shame = (response.shame || 0) + intensity * 0.2
      }
    }

    return response
  }

  private async calculateMemoryInfluence(
    npcId: string,
    trigger: EmotionalTrigger,
    context: Record<string, any>
  ): Promise<Partial<AdvancedEmotionalState>> {
    const memories = this.emotionalMemories.get(npcId) || []
    const relevantMemories = memories.filter(memory => 
      memory.trigger_type === trigger.type ||
      memory.trigger_source === trigger.source ||
      this.isContextSimilar(memory.context, context)
    )

    if (relevantMemories.length === 0) {
      return {}
    }

    // Calculate weighted influence based on memory importance and recency
    const influence: Partial<AdvancedEmotionalState> = {}
    let totalWeight = 0

    for (const memory of relevantMemories) {
      const age = Date.now() - new Date(memory.timestamp).getTime()
      const ageHours = age / (1000 * 60 * 60)
      const recencyWeight = Math.exp(-ageHours / 24) // Exponential decay over 24 hours
      const weight = memory.importance * recencyWeight

      totalWeight += weight

      // Add weighted emotional influence
      Object.keys(memory.emotional_impact).forEach(emotion => {
        const key = emotion as keyof AdvancedEmotionalState
        if (typeof memory.emotional_impact[key] === 'number') {
          influence[key] = (influence[key] || 0) + memory.emotional_impact[key] * weight * 0.3
        }
      })
    }

    // Normalize by total weight
    if (totalWeight > 0) {
      Object.keys(influence).forEach(key => {
        const k = key as keyof AdvancedEmotionalState
        if (influence[k]) {
          influence[k] = influence[k]! / totalWeight
        }
      })
    }

    return influence
  }

  private applyMemoryInfluence(
    response: Partial<AdvancedEmotionalState>,
    memoryInfluence: Partial<AdvancedEmotionalState>
  ): Partial<AdvancedEmotionalState> {
    const modifiedResponse = { ...response }

    Object.keys(memoryInfluence).forEach(key => {
      const k = key as keyof AdvancedEmotionalState
      if (memoryInfluence[k] && typeof memoryInfluence[k] === 'number') {
        modifiedResponse[k] = (modifiedResponse[k] || 0) + memoryInfluence[k]!
      }
    })

    return modifiedResponse
  }

  private applyEmotionalChange(
    currentState: AdvancedEmotionalState,
    change: Partial<AdvancedEmotionalState>
  ): AdvancedEmotionalState {
    const newState = { ...currentState }

    Object.keys(change).forEach(key => {
      const k = key as keyof AdvancedEmotionalState
      if (change[k] && typeof change[k] === 'number') {
        newState[k] = Math.max(0, Math.min(100, newState[k] + change[k]!))
      }
    })

    return newState
  }

  private normalizeEmotionalState(state: AdvancedEmotionalState): AdvancedEmotionalState {
    const normalized = { ...state }

    // Ensure all emotion values are within 0-100 bounds
    Object.keys(normalized).forEach(key => {
      const k = key as keyof AdvancedEmotionalState
      if (typeof normalized[k] === 'number') {
        normalized[k] = Math.max(0, Math.min(100, normalized[k] as number))
      }
    })

    // Ensure multipliers are within reasonable bounds
    normalized.intensity_multiplier = Math.max(0.1, Math.min(3.0, normalized.intensity_multiplier))

    return normalized
  }

  private calculateMoodFromEmotions(state: AdvancedEmotionalState): string {
    // Determine dominant mood based on emotional state
    const emotions = {
      joy: state.joy,
      anger: state.anger,
      fear: state.fear,
      sadness: state.sadness,
      trust: state.trust
    }

    const dominant = Object.entries(emotions).reduce((a, b) => 
      emotions[a[0] as keyof typeof emotions] > emotions[b[0] as keyof typeof emotions] ? a : b
    )

    const moodMap: Record<string, string> = {
      joy: 'happy',
      anger: 'angry',
      fear: 'fearful',
      sadness: 'sad',
      trust: 'friendly'
    }

    return moodMap[dominant[0]] || 'neutral'
  }

  private calculateOverallIntensity(state: AdvancedEmotionalState): number {
    const emotionValues = [
      state.joy, state.anger, state.fear, state.sadness,
      state.disgust, state.surprise, state.trust
    ]

    const average = emotionValues.reduce((sum, val) => sum + val, 0) / emotionValues.length
    return Math.round(average)
  }

  private async updateAdvancedEmotionalState(
    npcId: string,
    state: AdvancedEmotionalState
  ): Promise<void> {
    const { error } = await supabase
      .from('npc_emotional_states')
      .update({
        emotional_data: state,
        mood_state: this.calculateMoodFromEmotions(state),
        mood_intensity: this.calculateOverallIntensity(state),
        last_updated: new Date().toISOString()
      })
      .eq('npc_id', npcId)

    if (error) {
      console.error('Failed to update emotional state:', error)
    }
  }

  private async storeEmotionalMemory(
    npcId: string,
    trigger: EmotionalTrigger,
    emotionalResponse: Partial<AdvancedEmotionalState>,
    context: Record<string, any>
  ): Promise<void> {
    const memory: EmotionalMemoryTrace = {
      id: `memory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      npc_id: npcId,
      trigger_type: trigger.type,
      trigger_source: trigger.source,
      emotional_impact: emotionalResponse as AdvancedEmotionalState,
      context,
      timestamp: new Date().toISOString(),
      decay_rate: 0.1,
      importance: Math.min(100, trigger.intensity)
    }

    // Store in memory map
    if (!this.emotionalMemories.has(npcId)) {
      this.emotionalMemories.set(npcId, [])
    }
    this.emotionalMemories.get(npcId)!.push(memory)

    // Store in database
    const { error } = await supabase
      .from('npc_memory_events')
      .insert({
        npc_id: npcId,
        event_type: 'emotional_memory',
        event_data: memory,
        emotional_impact: trigger.intensity,
        memory_strength: memory.importance,
        memory_tags: [trigger.type, trigger.source]
      })

    if (error) {
      console.error('Failed to store emotional memory:', error)
    }
  }

  private isContextSimilar(context1: Record<string, any>, context2: Record<string, any>): boolean {
    // Simple similarity check - could be enhanced with more sophisticated algorithms
    const keys1 = Object.keys(context1)
    const keys2 = Object.keys(context2)
    const commonKeys = keys1.filter(key => keys2.includes(key))
    
    if (commonKeys.length === 0) return false
    
    const similarity = commonKeys.length / Math.max(keys1.length, keys2.length)
    return similarity > 0.3
  }

  private async processContagionBetweenNPCs(
    npc1State: NPCEmotionalStateRecord,
    npc2State: NPCEmotionalStateRecord
  ): Promise<void> {
    // Calculate contagion strength based on proximity, relationship, and personality
    const contagionStrength = await this.calculateContagionStrength(npc1State.npc_id, npc2State.npc_id)
    
    if (contagionStrength < this.contagionConfig.resistance_threshold) return

    // Apply emotional contagion
    const state1 = npc1State.emotional_data as AdvancedEmotionalState
    const state2 = npc2State.emotional_data as AdvancedEmotionalState

    const contagionEffect1 = this.calculateContagionEffect(state2, state1, contagionStrength)
    const contagionEffect2 = this.calculateContagionEffect(state1, state2, contagionStrength)

    const newState1 = this.applyEmotionalChange(state1, contagionEffect1)
    const newState2 = this.applyEmotionalChange(state2, contagionEffect2)

    await Promise.all([
      this.updateAdvancedEmotionalState(npc1State.npc_id, newState1),
      this.updateAdvancedEmotionalState(npc2State.npc_id, newState2)
    ])
  }

  private async calculateContagionStrength(npc1Id: string, npc2Id: string): Promise<number> {
    // Base contagion strength
    let strength = this.contagionConfig.base_contagion_rate

    // Check relationship strength
    const { data: relationship } = await supabase
      .from('npc_relationships')
      .select('*')
      .or(`and(npc_a_id.eq.${npc1Id},npc_b_id.eq.${npc2Id}),and(npc_a_id.eq.${npc2Id},npc_b_id.eq.${npc1Id})`)
      .single()

    if (relationship) {
      strength *= this.contagionConfig.relationship_multiplier * (relationship.strength / 100)
    }

    // Proximity factor (simplified - in real implementation would check actual proximity)
    const proximity = Math.random() * 100 // Placeholder
    strength *= 1 + (proximity / 100) * this.contagionConfig.proximity_factor

    return Math.min(100, strength * 100)
  }

  private calculateContagionEffect(
    sourceState: AdvancedEmotionalState,
    targetState: AdvancedEmotionalState,
    strength: number
  ): Partial<AdvancedEmotionalState> {
    const effect: Partial<AdvancedEmotionalState> = {}
    const contagionRate = strength / 100 * 0.1 // Max 10% influence

    // Positive emotions spread more easily
    const positiveEmotions = ['joy', 'trust', 'pride', 'love']
    const negativeEmotions = ['anger', 'fear', 'sadness', 'hate', 'contempt']

    positiveEmotions.forEach(emotion => {
      const key = emotion as keyof AdvancedEmotionalState
      if (sourceState[key] > targetState[key]) {
        effect[key] = (sourceState[key] - targetState[key]) * contagionRate * 1.2
      }
    })

    negativeEmotions.forEach(emotion => {
      const key = emotion as keyof AdvancedEmotionalState
      if (sourceState[key] > targetState[key]) {
        effect[key] = (sourceState[key] - targetState[key]) * contagionRate * 0.8
      }
    })

    return effect
  }

  private async applyEmotionalDecay(state: NPCEmotionalStateRecord): Promise<NPCEmotionalStateRecord> {
    const emotionalData = state.emotional_data as AdvancedEmotionalState
    const decayedData = { ...emotionalData }

    // Apply decay to each emotion
    Object.keys(decayedData).forEach(key => {
      const k = key as keyof AdvancedEmotionalState
      if (typeof decayedData[k] === 'number') {
        const decayRate = this.decayConfig.emotion_specific_rates[k] || this.decayConfig.base_decay_rate
        const currentValue = decayedData[k] as number
        
        // Decay towards neutral (50 for most emotions, 0 for negative ones)
        const neutralPoint = ['anger', 'fear', 'sadness', 'disgust', 'contempt', 'shame', 'guilt', 'envy', 'hate'].includes(k) ? 0 : 50
        const decayAmount = (currentValue - neutralPoint) * decayRate
        
        decayedData[k] = Math.max(0, Math.min(100, currentValue - decayAmount))
      }
    })

    return {
      ...state,
      emotional_data: decayedData,
      mood_state: this.calculateMoodFromEmotions(decayedData),
      mood_intensity: this.calculateOverallIntensity(decayedData)
    }
  }
}
