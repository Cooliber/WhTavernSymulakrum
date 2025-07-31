// Emotional Contagion System for Realistic Emotion Spreading
import { useI18n } from '@/composables/useI18n'
import { supabase } from '@/lib/supabase'
import { AdvancedEmotionalStateManager, type AdvancedEmotionalState } from './advanced-emotional-state-manager'
import type {
  NPCEmotionalStateRecord,
  NPCRelationshipRecord
} from '@/types/ai-agents'
import type { TavernNPC } from '@/types/tavern'

export interface ContagionEvent {
  id: string
  source_npc_id: string
  target_npc_id: string
  emotion_type: keyof AdvancedEmotionalState
  intensity: number
  contagion_strength: number
  transmission_factors: {
    proximity: number
    relationship_strength: number
    personality_compatibility: number
    emotional_expressiveness: number
    susceptibility: number
  }
  timestamp: string
  context: Record<string, any>
}

export interface ContagionNetwork {
  nodes: Array<{
    npc_id: string
    emotional_state: AdvancedEmotionalState
    position: { x: number; y: number }
    influence_radius: number
  }>
  connections: Array<{
    source: string
    target: string
    strength: number
    emotion_flow: Record<string, number>
  }>
}

export interface GroupEmotionalDynamics {
  group_id: string
  participants: string[]
  dominant_emotions: Record<keyof AdvancedEmotionalState, number>
  emotional_momentum: number
  cohesion_level: number
  volatility: number
  leadership_influence: Record<string, number>
}

export class EmotionalContagionSystem {
  private t = useI18n().t
  private emotionalManager: AdvancedEmotionalStateManager
  private contagionEvents: ContagionEvent[] = []
  private groupDynamics = new Map<string, GroupEmotionalDynamics>()
  private processingInterval: NodeJS.Timeout | null = null

  constructor(emotionalManager: AdvancedEmotionalStateManager) {
    this.emotionalManager = emotionalManager
  }

  /**
   * Start the emotional contagion processing system
   */
  startContagionProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval)
    }

    // Process contagion every 15 seconds
    this.processingInterval = setInterval(async () => {
      await this.processContagionCycle()
    }, 15000)

    console.log(this.t('console.emotionalContagionStarted'))
  }

  /**
   * Stop the emotional contagion processing system
   */
  stopContagionProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval)
      this.processingInterval = null
    }
    console.log(this.t('console.emotionalContagionStopped'))
  }

  /**
   * Process a complete contagion cycle
   */
  async processContagionCycle(): Promise<void> {
    try {
      // Get all active NPCs and their emotional states
      const npcStates = await this.getActiveNPCEmotionalStates()
      
      if (npcStates.length < 2) return

      // Build contagion network
      const network = await this.buildContagionNetwork(npcStates)

      // Process proximity-based contagion
      await this.processProximityContagion(network)

      // Process relationship-based contagion
      await this.processRelationshipContagion(network)

      // Process group dynamics
      await this.processGroupDynamics(npcStates)

      // Apply crowd effects
      await this.processCrowdEffects(npcStates)

    } catch (error) {
      console.error('Contagion cycle failed:', error)
    }
  }

  /**
   * Trigger immediate emotional contagion from a specific event
   */
  async triggerEmotionalContagion(
    sourceNPCId: string,
    emotionType: keyof AdvancedEmotionalState,
    intensity: number,
    context: Record<string, any> = {}
  ): Promise<ContagionEvent[]> {
    const contagionEvents: ContagionEvent[] = []
    
    // Get source NPC's emotional state
    const sourceState = await this.emotionalManager.getCurrentAdvancedEmotionalState(sourceNPCId)
    if (!sourceState) return []

    // Get nearby NPCs (simplified - in real implementation would use actual positioning)
    const nearbyNPCs = await this.getNearbyNPCs(sourceNPCId, context)

    for (const targetNPCId of nearbyNPCs) {
      const targetState = await this.emotionalManager.getCurrentAdvancedEmotionalState(targetNPCId)
      if (!targetState) continue

      // Calculate contagion strength
      const contagionStrength = await this.calculateContagionStrength(
        sourceNPCId,
        targetNPCId,
        emotionType,
        intensity,
        context
      )

      if (contagionStrength > 20) { // Minimum threshold for contagion
        const contagionEvent = await this.executeContagion(
          sourceNPCId,
          targetNPCId,
          emotionType,
          intensity,
          contagionStrength,
          context
        )
        
        if (contagionEvent) {
          contagionEvents.push(contagionEvent)
        }
      }
    }

    console.log(this.t('console.emotionalContagionTriggered', {
      sourceNPC: sourceNPCId,
      emotion: emotionType,
      affected: contagionEvents.length
    }))

    return contagionEvents
  }

  /**
   * Get the current contagion network for visualization
   */
  async getContagionNetwork(): Promise<ContagionNetwork> {
    const npcStates = await this.getActiveNPCEmotionalStates()
    return await this.buildContagionNetwork(npcStates)
  }

  /**
   * Get group emotional dynamics
   */
  getGroupDynamics(): GroupEmotionalDynamics[] {
    return Array.from(this.groupDynamics.values())
  }

  /**
   * Get recent contagion events for analysis
   */
  getRecentContagionEvents(limit: number = 50): ContagionEvent[] {
    return this.contagionEvents.slice(-limit)
  }

  // Private helper methods

  private async getActiveNPCEmotionalStates(): Promise<NPCEmotionalStateRecord[]> {
    const { data, error } = await supabase
      .from('npc_emotional_states')
      .select('*')
      .not('emotional_data', 'is', null)

    if (error) {
      console.error('Failed to get NPC emotional states:', error)
      return []
    }

    return data || []
  }

  private async buildContagionNetwork(npcStates: NPCEmotionalStateRecord[]): Promise<ContagionNetwork> {
    const nodes = npcStates.map((state, index) => ({
      npc_id: state.npc_id,
      emotional_state: state.emotional_data as AdvancedEmotionalState,
      position: { 
        x: Math.random() * 100, 
        y: Math.random() * 100 
      }, // Simplified positioning
      influence_radius: this.calculateInfluenceRadius(state.emotional_data as AdvancedEmotionalState)
    }))

    const connections: ContagionNetwork['connections'] = []

    // Build connections based on relationships and proximity
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const connectionStrength = await this.calculateConnectionStrength(
          nodes[i].npc_id,
          nodes[j].npc_id
        )

        if (connectionStrength > 10) {
          const emotionFlow = this.calculateEmotionFlow(
            nodes[i].emotional_state,
            nodes[j].emotional_state,
            connectionStrength
          )

          connections.push({
            source: nodes[i].npc_id,
            target: nodes[j].npc_id,
            strength: connectionStrength,
            emotion_flow: emotionFlow
          })
        }
      }
    }

    return { nodes, connections }
  }

  private calculateInfluenceRadius(emotionalState: AdvancedEmotionalState): number {
    // Calculate how far this NPC's emotions can influence others
    const expressiveness = emotionalState.expression_strength || 50
    const intensity = this.calculateEmotionalIntensity(emotionalState)
    
    return Math.min(100, (expressiveness + intensity) / 2)
  }

  private calculateEmotionalIntensity(state: AdvancedEmotionalState): number {
    const emotions = [
      state.joy, state.anger, state.fear, state.sadness,
      state.trust, state.surprise, state.disgust
    ]
    
    return emotions.reduce((sum, emotion) => sum + emotion, 0) / emotions.length
  }

  private async calculateConnectionStrength(npc1Id: string, npc2Id: string): Promise<number> {
    let strength = 20 // Base connection strength

    // Check for existing relationship
    const { data: relationship } = await supabase
      .from('npc_relationships')
      .select('*')
      .or(`and(npc_a_id.eq.${npc1Id},npc_b_id.eq.${npc2Id}),and(npc_a_id.eq.${npc2Id},npc_b_id.eq.${npc1Id})`)
      .single()

    if (relationship) {
      strength += relationship.strength * 0.5
    }

    // Add proximity factor (simplified)
    const proximity = Math.random() * 50 + 25 // 25-75% proximity
    strength += proximity * 0.3

    return Math.min(100, strength)
  }

  private calculateEmotionFlow(
    state1: AdvancedEmotionalState,
    state2: AdvancedEmotionalState,
    connectionStrength: number
  ): Record<string, number> {
    const flow: Record<string, number> = {}
    const flowRate = connectionStrength / 100 * 0.1 // Max 10% flow

    const emotions: (keyof AdvancedEmotionalState)[] = [
      'joy', 'anger', 'fear', 'sadness', 'trust', 'surprise', 'disgust',
      'contempt', 'pride', 'shame', 'guilt', 'envy', 'love', 'hate'
    ]

    emotions.forEach(emotion => {
      const diff = state1[emotion] - state2[emotion]
      if (Math.abs(diff) > 5) { // Only flow if significant difference
        flow[emotion] = diff * flowRate
      }
    })

    return flow
  }

  private async processProximityContagion(network: ContagionNetwork): Promise<void> {
    for (const connection of network.connections) {
      if (connection.strength > 30) { // Proximity threshold
        await this.applyEmotionFlow(connection.source, connection.target, connection.emotion_flow)
      }
    }
  }

  private async processRelationshipContagion(network: ContagionNetwork): Promise<void> {
    // Get all relationships
    const { data: relationships } = await supabase
      .from('npc_relationships')
      .select('*')

    if (!relationships) return

    for (const relationship of relationships) {
      const connection = network.connections.find(conn =>
        (conn.source === relationship.npc_a_id && conn.target === relationship.npc_b_id) ||
        (conn.source === relationship.npc_b_id && conn.target === relationship.npc_a_id)
      )

      if (connection && relationship.strength > 50) {
        // Strong relationships have enhanced emotional flow
        const enhancedFlow = Object.fromEntries(
          Object.entries(connection.emotion_flow).map(([emotion, flow]) => [
            emotion,
            flow * (relationship.strength / 100) * 1.5
          ])
        )

        await this.applyEmotionFlow(connection.source, connection.target, enhancedFlow)
      }
    }
  }

  private async processGroupDynamics(npcStates: NPCEmotionalStateRecord[]): Promise<void> {
    // Identify groups (simplified - could be enhanced with actual group detection)
    const groups = this.identifyEmotionalGroups(npcStates)

    for (const group of groups) {
      const dynamics = this.calculateGroupDynamics(group)
      this.groupDynamics.set(dynamics.group_id, dynamics)

      // Apply group effects
      await this.applyGroupEmotionalEffects(dynamics)
    }
  }

  private identifyEmotionalGroups(npcStates: NPCEmotionalStateRecord[]): string[][] {
    // Simple grouping - in real implementation would use clustering algorithms
    const groups: string[][] = []
    const ungrouped = [...npcStates.map(state => state.npc_id)]

    while (ungrouped.length > 0) {
      const groupSize = Math.min(ungrouped.length, Math.floor(Math.random() * 4) + 2)
      const group = ungrouped.splice(0, groupSize)
      if (group.length >= 2) {
        groups.push(group)
      }
    }

    return groups
  }

  private calculateGroupDynamics(groupNPCs: string[]): GroupEmotionalDynamics {
    const groupId = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // Simplified group dynamics calculation
    const dominantEmotions: Record<keyof AdvancedEmotionalState, number> = {
      joy: Math.random() * 100,
      anger: Math.random() * 50,
      fear: Math.random() * 30,
      sadness: Math.random() * 40,
      disgust: Math.random() * 20,
      surprise: Math.random() * 60,
      trust: Math.random() * 80,
      contempt: Math.random() * 30,
      pride: Math.random() * 50,
      shame: Math.random() * 20,
      guilt: Math.random() * 25,
      envy: Math.random() * 35,
      love: Math.random() * 40,
      hate: Math.random() * 15
    }

    return {
      group_id: groupId,
      participants: groupNPCs,
      dominant_emotions: dominantEmotions,
      emotional_momentum: Math.random() * 100,
      cohesion_level: Math.random() * 100,
      volatility: Math.random() * 100,
      leadership_influence: Object.fromEntries(
        groupNPCs.map(npcId => [npcId, Math.random() * 100])
      )
    }
  }

  private async applyGroupEmotionalEffects(dynamics: GroupEmotionalDynamics): Promise<void> {
    const groupEffect = dynamics.cohesion_level / 100 * 0.15 // Max 15% group influence

    for (const npcId of dynamics.participants) {
      const currentState = await this.emotionalManager.getCurrentAdvancedEmotionalState(npcId)
      if (!currentState) continue

      const groupInfluence: Partial<AdvancedEmotionalState> = {}

      // Apply dominant group emotions
      Object.entries(dynamics.dominant_emotions).forEach(([emotion, value]) => {
        const key = emotion as keyof AdvancedEmotionalState
        const influence = (value - currentState[key]) * groupEffect
        if (Math.abs(influence) > 1) {
          groupInfluence[key] = influence
        }
      })

      // Apply the group influence
      if (Object.keys(groupInfluence).length > 0) {
        const newState = this.applyEmotionalChange(currentState, groupInfluence)
        await this.updateEmotionalState(npcId, newState)
      }
    }
  }

  private async processCrowdEffects(npcStates: NPCEmotionalStateRecord[]): Promise<void> {
    const crowdSize = npcStates.length
    
    if (crowdSize < 5) return // No crowd effects for small groups

    // Calculate crowd emotional amplification
    const crowdAmplification = Math.min(2.0, 1 + (crowdSize - 5) * 0.1)
    
    // Identify dominant crowd emotion
    const aggregateEmotions = this.calculateAggregateEmotions(npcStates)
    const dominantEmotion = Object.entries(aggregateEmotions).reduce((a, b) => 
      aggregateEmotions[a[0] as keyof AdvancedEmotionalState] > 
      aggregateEmotions[b[0] as keyof AdvancedEmotionalState] ? a : b
    )

    // Apply crowd amplification to dominant emotion
    if (aggregateEmotions[dominantEmotion[0] as keyof AdvancedEmotionalState] > 60) {
      for (const state of npcStates) {
        const currentState = state.emotional_data as AdvancedEmotionalState
        const amplification = (crowdAmplification - 1) * 10 // Convert to emotion points
        
        const crowdEffect: Partial<AdvancedEmotionalState> = {
          [dominantEmotion[0] as keyof AdvancedEmotionalState]: amplification
        }

        const newState = this.applyEmotionalChange(currentState, crowdEffect)
        await this.updateEmotionalState(state.npc_id, newState)
      }

      console.log(this.t('console.crowdEmotionalEffect', {
        emotion: dominantEmotion[0],
        crowdSize,
        amplification: crowdAmplification
      }))
    }
  }

  private calculateAggregateEmotions(npcStates: NPCEmotionalStateRecord[]): AdvancedEmotionalState {
    const aggregate: AdvancedEmotionalState = {
      joy: 0, anger: 0, fear: 0, sadness: 0, disgust: 0, surprise: 0, trust: 0,
      contempt: 0, pride: 0, shame: 0, guilt: 0, envy: 0, love: 0, hate: 0,
      intensity_multiplier: 1, stability: 50, recovery_rate: 50,
      contagion_susceptibility: 50, expression_strength: 50
    }

    npcStates.forEach(state => {
      const emotionalData = state.emotional_data as AdvancedEmotionalState
      Object.keys(aggregate).forEach(key => {
        const k = key as keyof AdvancedEmotionalState
        if (typeof aggregate[k] === 'number' && typeof emotionalData[k] === 'number') {
          (aggregate[k] as number) += (emotionalData[k] as number)
        }
      })
    })

    // Average the emotions
    Object.keys(aggregate).forEach(key => {
      const k = key as keyof AdvancedEmotionalState
      if (typeof aggregate[k] === 'number') {
        (aggregate[k] as number) = (aggregate[k] as number) / npcStates.length
      }
    })

    return aggregate
  }

  private async getNearbyNPCs(sourceNPCId: string, context: Record<string, any>): Promise<string[]> {
    // Simplified proximity detection - in real implementation would use actual positioning
    const { data: allNPCs } = await supabase
      .from('npc_emotional_states')
      .select('npc_id')
      .neq('npc_id', sourceNPCId)

    if (!allNPCs) return []

    // Return random subset as "nearby" NPCs
    const nearbyCount = Math.min(allNPCs.length, Math.floor(Math.random() * 5) + 2)
    return allNPCs
      .sort(() => Math.random() - 0.5)
      .slice(0, nearbyCount)
      .map(npc => npc.npc_id)
  }

  private async calculateContagionStrength(
    sourceNPCId: string,
    targetNPCId: string,
    emotionType: keyof AdvancedEmotionalState,
    intensity: number,
    context: Record<string, any>
  ): Promise<number> {
    let strength = intensity * 0.3 // Base contagion strength

    // Get emotional states
    const [sourceState, targetState] = await Promise.all([
      this.emotionalManager.getCurrentAdvancedEmotionalState(sourceNPCId),
      this.emotionalManager.getCurrentAdvancedEmotionalState(targetNPCId)
    ])

    if (!sourceState || !targetState) return 0

    // Factor in expression strength and susceptibility
    strength *= (sourceState.expression_strength / 100)
    strength *= (targetState.contagion_susceptibility / 100)

    // Factor in relationship
    const { data: relationship } = await supabase
      .from('npc_relationships')
      .select('strength')
      .or(`and(npc_a_id.eq.${sourceNPCId},npc_b_id.eq.${targetNPCId}),and(npc_a_id.eq.${targetNPCId},npc_b_id.eq.${sourceNPCId})`)
      .single()

    if (relationship) {
      strength *= (1 + relationship.strength / 200) // 0.5x to 1.5x multiplier
    }

    // Context factors
    if (context.public_event) {
      strength *= 1.3 // Public events have stronger contagion
    }

    if (context.witnesses && context.witnesses.length > 3) {
      strength *= 1.2 // More witnesses = stronger contagion
    }

    return Math.min(100, strength)
  }

  private async executeContagion(
    sourceNPCId: string,
    targetNPCId: string,
    emotionType: keyof AdvancedEmotionalState,
    intensity: number,
    contagionStrength: number,
    context: Record<string, any>
  ): Promise<ContagionEvent | null> {
    const targetState = await this.emotionalManager.getCurrentAdvancedEmotionalState(targetNPCId)
    if (!targetState) return null

    // Calculate emotional change
    const emotionalChange = (intensity * contagionStrength / 100) * 0.3 // Max 30% of original intensity
    const change: Partial<AdvancedEmotionalState> = {
      [emotionType]: emotionalChange
    }

    // Apply the change
    const newState = this.applyEmotionalChange(targetState, change)
    await this.updateEmotionalState(targetNPCId, newState)

    // Create contagion event record
    const contagionEvent: ContagionEvent = {
      id: `contagion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      source_npc_id: sourceNPCId,
      target_npc_id: targetNPCId,
      emotion_type: emotionType,
      intensity: emotionalChange,
      contagion_strength: contagionStrength,
      transmission_factors: {
        proximity: context.proximity || 50,
        relationship_strength: context.relationship_strength || 0,
        personality_compatibility: context.personality_compatibility || 50,
        emotional_expressiveness: targetState.expression_strength,
        susceptibility: targetState.contagion_susceptibility
      },
      timestamp: new Date().toISOString(),
      context
    }

    this.contagionEvents.push(contagionEvent)

    // Keep only recent events
    if (this.contagionEvents.length > 1000) {
      this.contagionEvents = this.contagionEvents.slice(-500)
    }

    return contagionEvent
  }

  private async applyEmotionFlow(
    sourceNPCId: string,
    targetNPCId: string,
    emotionFlow: Record<string, number>
  ): Promise<void> {
    const targetState = await this.emotionalManager.getCurrentAdvancedEmotionalState(targetNPCId)
    if (!targetState) return

    const change: Partial<AdvancedEmotionalState> = {}
    
    Object.entries(emotionFlow).forEach(([emotion, flow]) => {
      if (Math.abs(flow) > 0.5) { // Only apply significant flows
        change[emotion as keyof AdvancedEmotionalState] = flow
      }
    })

    if (Object.keys(change).length > 0) {
      const newState = this.applyEmotionalChange(targetState, change)
      await this.updateEmotionalState(targetNPCId, newState)
    }
  }

  private applyEmotionalChange(
    currentState: AdvancedEmotionalState,
    change: Partial<AdvancedEmotionalState>
  ): AdvancedEmotionalState {
    const newState = { ...currentState }

    Object.entries(change).forEach(([emotion, value]) => {
      const key = emotion as keyof AdvancedEmotionalState
      if (typeof newState[key] === 'number' && typeof value === 'number') {
        newState[key] = Math.max(0, Math.min(100, (newState[key] as number) + value))
      }
    })

    return newState
  }

  private async updateEmotionalState(npcId: string, state: AdvancedEmotionalState): Promise<void> {
    const { error } = await supabase
      .from('npc_emotional_states')
      .update({
        emotional_data: state,
        last_updated: new Date().toISOString()
      })
      .eq('npc_id', npcId)

    if (error) {
      console.error('Failed to update emotional state:', error)
    }
  }
}
