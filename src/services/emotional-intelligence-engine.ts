// Emotional Intelligence Engine for Autonomous Tavern NPCs
import { supabase } from '@/lib/supabase'
import { useI18n } from '@/composables/useI18n'
import type {
  EmotionalState,
  EmotionalTrigger,
  EmotionalResponse,
  NPCEmotionalStateRecord,
  NPCRelationshipRecord,
  RelationshipState,
  InteractionHistory,
  WFRPPersonality,
  PersonalityTrait
} from '@/types/ai-agents'
import type { TavernNPC } from '@/types/tavern'

export class EmotionalIntelligenceEngine {
  private t = useI18n().t

  // Base emotional state for new NPCs
  private readonly DEFAULT_EMOTIONAL_STATE: EmotionalState = {
    joy: 50,
    anger: 0,
    fear: 10,
    sadness: 0,
    disgust: 0,
    surprise: 0,
    trust: 40
  }

  // Emotional decay rates (how quickly emotions fade)
  private readonly EMOTION_DECAY_RATES = {
    joy: 0.95,
    anger: 0.90,
    fear: 0.92,
    sadness: 0.93,
    disgust: 0.94,
    surprise: 0.85,
    trust: 0.98
  }

  /**
   * Initialize emotional state for a new NPC
   */
  async initializeNPCEmotionalState(
    npc: TavernNPC,
    personality?: WFRPPersonality
  ): Promise<NPCEmotionalStateRecord> {
    const baseState = { ...this.DEFAULT_EMOTIONAL_STATE }
    
    // Adjust base emotions based on WFRP personality
    if (personality) {
      baseState.fear = this.adjustEmotionByPersonality(baseState.fear, personality, 'fear')
      baseState.trust = this.adjustEmotionByPersonality(baseState.trust, personality, 'trust')
      baseState.anger = this.adjustEmotionByPersonality(baseState.anger, personality, 'anger')
    }

    const emotionalRecord = {
      npc_id: npc.id,
      emotional_data: baseState,
      mood_state: this.calculateMoodFromEmotions(baseState),
      mood_intensity: this.calculateMoodIntensity(baseState),
      mood_decay_rate: 0.95,
      personality_traits: this.generatePersonalityTraits(personality),
      last_updated: new Date().toISOString(),
      created_at: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('npc_emotional_states')
      .insert(emotionalRecord)
      .select()
      .single()

    if (error) {
      console.error('Failed to initialize NPC emotional state:', error)
      throw error
    }

    return data
  }

  /**
   * Process an emotional trigger and generate appropriate response
   */
  async processEmotionalTrigger(
    npcId: string,
    trigger: EmotionalTrigger,
    context: Record<string, any> = {}
  ): Promise<EmotionalResponse> {
    // Get current emotional state
    const currentState = await this.getCurrentEmotionalState(npcId)
    if (!currentState) {
      throw new Error(`No emotional state found for NPC ${npcId}`)
    }

    // Calculate emotional impact
    const emotionalImpact = this.calculateEmotionalImpact(trigger, currentState.emotional_data)
    
    // Generate new emotional state
    const newEmotionalState = this.applyEmotionalChange(
      currentState.emotional_data,
      emotionalImpact
    )

    // Calculate mood changes
    const newMood = this.calculateMoodFromEmotions(newEmotionalState)
    const moodIntensity = this.calculateMoodIntensity(newEmotionalState)

    // Generate behavioral response
    const behavioralResponse = await this.generateBehavioralResponse(
      npcId,
      trigger,
      currentState.emotional_data,
      newEmotionalState,
      context
    )

    // Update emotional state in database
    await this.updateEmotionalState(npcId, newEmotionalState, newMood, moodIntensity)

    // Create memory of this event
    await this.createEmotionalMemory(npcId, trigger, emotionalImpact, context)

    return {
      emotional_change: emotionalImpact,
      mood_change: {
        new_mood: newMood,
        intensity: moodIntensity
      },
      behavioral_response: behavioralResponse,
      memory_formation: {
        event_type: trigger.type,
        importance: Math.abs(Object.values(emotionalImpact).reduce((sum, val) => sum + (val || 0), 0)),
        tags: this.generateMemoryTags(trigger, emotionalImpact)
      }
    }
  }

  /**
   * Get current emotional state for an NPC
   */
  async getCurrentEmotionalState(npcId: string): Promise<NPCEmotionalStateRecord | null> {
    const { data, error } = await supabase
      .from('npc_emotional_states')
      .select('*')
      .eq('npc_id', npcId)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Failed to get emotional state:', error)
      return null
    }

    return data
  }

  /**
   * Update relationship between two NPCs based on interaction
   */
  async updateRelationship(
    npcAId: string,
    npcBId: string,
    interactionType: string,
    emotionalImpact: number,
    context: Record<string, any> = {}
  ): Promise<void> {
    // Get existing relationship or create new one
    let relationship = await this.getRelationship(npcAId, npcBId)
    
    if (!relationship) {
      relationship = await this.createRelationship(npcAId, npcBId)
    }

    // Calculate relationship changes
    const relationshipChanges = this.calculateRelationshipImpact(
      interactionType,
      emotionalImpact,
      relationship.relationship_data
    )

    // Apply changes
    const newRelationshipData = this.applyRelationshipChanges(
      relationship.relationship_data,
      relationshipChanges
    )

    // Create interaction history entry
    const historyEntry: InteractionHistory = {
      timestamp: new Date().toISOString(),
      event_type: interactionType,
      description: context.description || `${interactionType} interaction`,
      emotional_impact: emotionalImpact,
      witnesses: context.witnesses || []
    }

    // Update relationship in database
    const { error } = await supabase
      .from('npc_relationships')
      .update({
        relationship_data: newRelationshipData,
        relationship_type: this.determineRelationshipType(newRelationshipData),
        strength: this.calculateRelationshipStrength(newRelationshipData),
        history: [...relationship.history, historyEntry],
        last_interaction: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', relationship.id)

    if (error) {
      console.error('Failed to update relationship:', error)
      throw error
    }
  }

  /**
   * Apply emotional decay over time
   */
  async applyEmotionalDecay(npcId: string): Promise<void> {
    const currentState = await this.getCurrentEmotionalState(npcId)
    if (!currentState) return

    const decayedEmotions: EmotionalState = {
      joy: Math.max(0, currentState.emotional_data.joy * this.EMOTION_DECAY_RATES.joy),
      anger: Math.max(0, currentState.emotional_data.anger * this.EMOTION_DECAY_RATES.anger),
      fear: Math.max(0, currentState.emotional_data.fear * this.EMOTION_DECAY_RATES.fear),
      sadness: Math.max(0, currentState.emotional_data.sadness * this.EMOTION_DECAY_RATES.sadness),
      disgust: Math.max(0, currentState.emotional_data.disgust * this.EMOTION_DECAY_RATES.disgust),
      surprise: Math.max(0, currentState.emotional_data.surprise * this.EMOTION_DECAY_RATES.surprise),
      trust: Math.max(0, currentState.emotional_data.trust * this.EMOTION_DECAY_RATES.trust)
    }

    const newMood = this.calculateMoodFromEmotions(decayedEmotions)
    const moodIntensity = this.calculateMoodIntensity(decayedEmotions)

    await this.updateEmotionalState(npcId, decayedEmotions, newMood, moodIntensity)
  }

  // Private helper methods

  private adjustEmotionByPersonality(
    baseEmotion: number,
    personality: WFRPPersonality,
    emotionType: string
  ): number {
    // Adjust emotions based on WFRP race and background
    let adjustment = 0

    switch (personality.race.toLowerCase()) {
      case 'dwarf':
        if (emotionType === 'anger') adjustment += 10
        if (emotionType === 'trust') adjustment -= 5
        break
      case 'elf':
        if (emotionType === 'fear') adjustment -= 5
        if (emotionType === 'trust') adjustment -= 10
        break
      case 'halfling':
        if (emotionType === 'joy') adjustment += 15
        if (emotionType === 'fear') adjustment -= 10
        break
    }

    return Math.max(0, Math.min(100, baseEmotion + adjustment))
  }

  private calculateMoodFromEmotions(emotions: EmotionalState): string {
    const dominantEmotion = Object.entries(emotions)
      .reduce((max, [emotion, value]) => value > max.value ? { emotion, value } : max, 
              { emotion: 'neutral', value: 0 })

    if (dominantEmotion.value < 20) return 'neutral'
    
    const moodMap: Record<string, string> = {
      joy: 'happy',
      anger: 'angry',
      fear: 'fearful',
      sadness: 'sad',
      disgust: 'disgusted',
      surprise: 'surprised',
      trust: 'trusting'
    }

    return moodMap[dominantEmotion.emotion] || 'neutral'
  }

  private calculateMoodIntensity(emotions: EmotionalState): number {
    const totalEmotionalEnergy = Object.values(emotions).reduce((sum, val) => sum + val, 0)
    return Math.min(100, Math.max(0, totalEmotionalEnergy / 7))
  }

  private generatePersonalityTraits(personality?: WFRPPersonality): Record<string, PersonalityTrait> {
    const traits: Record<string, PersonalityTrait> = {
      openness: { name: 'openness', value: 50, stability: 80, influences: ['social', 'learning'] },
      conscientiousness: { name: 'conscientiousness', value: 50, stability: 85, influences: ['duty', 'order'] },
      extraversion: { name: 'extraversion', value: 50, stability: 70, influences: ['social', 'energy'] },
      agreeableness: { name: 'agreeableness', value: 50, stability: 75, influences: ['conflict', 'cooperation'] },
      neuroticism: { name: 'neuroticism', value: 50, stability: 60, influences: ['stress', 'fear'] }
    }

    // Adjust based on WFRP personality if provided
    if (personality) {
      if (personality.race === 'dwarf') {
        traits.conscientiousness.value += 20
        traits.agreeableness.value -= 10
      }
      if (personality.race === 'elf') {
        traits.openness.value += 15
        traits.neuroticism.value -= 10
      }
      if (personality.race === 'halfling') {
        traits.agreeableness.value += 20
        traits.extraversion.value += 15
      }
    }

    return traits
  }

  private calculateEmotionalImpact(
    trigger: EmotionalTrigger,
    currentState: EmotionalState
  ): Partial<EmotionalState> {
    const impact: Partial<EmotionalState> = {}
    const intensity = trigger.intensity

    switch (trigger.type) {
      case 'social':
        impact.joy = intensity > 0 ? intensity * 0.8 : 0
        impact.anger = intensity < 0 ? Math.abs(intensity) * 0.6 : 0
        impact.trust = intensity * 0.4
        break
      case 'conflict':
        impact.anger = intensity * 0.9
        impact.fear = intensity * 0.5
        impact.trust = -intensity * 0.3
        break
      case 'achievement':
        impact.joy = intensity * 1.2
        impact.trust = intensity * 0.2
        break
      case 'environmental':
        impact.fear = intensity > 50 ? intensity * 0.7 : 0
        impact.surprise = intensity * 0.5
        break
    }

    return impact
  }

  private applyEmotionalChange(
    currentState: EmotionalState,
    changes: Partial<EmotionalState>
  ): EmotionalState {
    const newState = { ...currentState }

    Object.entries(changes).forEach(([emotion, change]) => {
      if (change !== undefined) {
        const key = emotion as keyof EmotionalState
        newState[key] = Math.max(0, Math.min(100, newState[key] + change))
      }
    })

    return newState
  }

  private async generateBehavioralResponse(
    npcId: string,
    trigger: EmotionalTrigger,
    oldState: EmotionalState,
    newState: EmotionalState,
    context: Record<string, any>
  ): Promise<any> {
    // This would integrate with the dialogue system and WFRP lore
    // For now, return a basic structure
    return {
      action_type: 'dialogue',
      action_data: {
        emotional_tone: this.calculateMoodFromEmotions(newState),
        intensity: this.calculateMoodIntensity(newState)
      },
      dialogue: await this.generateContextualDialogue(npcId, trigger, newState, context),
      animation: this.determineAnimation(newState)
    }
  }

  private async generateContextualDialogue(
    npcId: string,
    trigger: EmotionalTrigger,
    emotionalState: EmotionalState,
    context: Record<string, any>
  ): Promise<string> {
    // This would integrate with OpenRouter API and WFRP lore data
    // For now, return placeholder
    const mood = this.calculateMoodFromEmotions(emotionalState)
    return `[${mood.toUpperCase()}] Contextual dialogue based on ${trigger.type} trigger`
  }

  private determineAnimation(emotionalState: EmotionalState): string {
    const dominantEmotion = Object.entries(emotionalState)
      .reduce((max, [emotion, value]) => value > max.value ? { emotion, value } : max, 
              { emotion: 'neutral', value: 0 })

    const animationMap: Record<string, string> = {
      joy: 'smile',
      anger: 'frown',
      fear: 'cower',
      sadness: 'slump',
      disgust: 'grimace',
      surprise: 'gasp',
      trust: 'nod'
    }

    return animationMap[dominantEmotion.emotion] || 'idle'
  }

  private async updateEmotionalState(
    npcId: string,
    emotions: EmotionalState,
    mood: string,
    intensity: number
  ): Promise<void> {
    const { error } = await supabase
      .from('npc_emotional_states')
      .update({
        emotional_data: emotions,
        mood_state: mood,
        mood_intensity: intensity,
        last_updated: new Date().toISOString()
      })
      .eq('npc_id', npcId)

    if (error) {
      console.error('Failed to update emotional state:', error)
      throw error
    }
  }

  private async createEmotionalMemory(
    npcId: string,
    trigger: EmotionalTrigger,
    impact: Partial<EmotionalState>,
    context: Record<string, any>
  ): Promise<void> {
    const memoryEvent = {
      npc_id: npcId,
      event_type: trigger.type,
      event_data: {
        trigger,
        emotional_impact: impact,
        context
      },
      participants: context.participants || [],
      emotional_impact: Object.values(impact).reduce((sum, val) => sum + (val || 0), 0),
      memory_strength: Math.min(100, Math.abs(Object.values(impact).reduce((sum, val) => sum + Math.abs(val || 0), 0))),
      memory_tags: this.generateMemoryTags(trigger, impact),
      location: context.location,
      session_id: context.session_id
    }

    const { error } = await supabase
      .from('npc_memory_events')
      .insert(memoryEvent)

    if (error) {
      console.error('Failed to create emotional memory:', error)
    }
  }

  private generateMemoryTags(trigger: EmotionalTrigger, impact: Partial<EmotionalState>): string[] {
    const tags = [trigger.type]
    
    Object.entries(impact).forEach(([emotion, value]) => {
      if (value && Math.abs(value) > 10) {
        tags.push(emotion)
        tags.push(value > 0 ? 'positive' : 'negative')
      }
    })

    return tags
  }

  private async getRelationship(npcAId: string, npcBId: string): Promise<NPCRelationshipRecord | null> {
    const { data, error } = await supabase
      .from('npc_relationships')
      .select('*')
      .or(`and(npc_a_id.eq.${npcAId},npc_b_id.eq.${npcBId}),and(npc_a_id.eq.${npcBId},npc_b_id.eq.${npcAId})`)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('Failed to get relationship:', error)
      return null
    }

    return data
  }

  private async createRelationship(npcAId: string, npcBId: string): Promise<NPCRelationshipRecord> {
    const relationshipData = {
      npc_a_id: npcAId,
      npc_b_id: npcBId,
      relationship_data: {
        friendship: 0,
        romance: 0,
        rivalry: 0,
        respect: 0,
        trust: 0
      },
      relationship_type: 'neutral',
      strength: 0,
      history: []
    }

    const { data, error } = await supabase
      .from('npc_relationships')
      .insert(relationshipData)
      .select()
      .single()

    if (error) {
      console.error('Failed to create relationship:', error)
      throw error
    }

    return data
  }

  private calculateRelationshipImpact(
    interactionType: string,
    emotionalImpact: number,
    currentRelationship: RelationshipState
  ): Partial<RelationshipState> {
    const impact: Partial<RelationshipState> = {}

    switch (interactionType) {
      case 'friendly_conversation':
        impact.friendship = emotionalImpact * 0.3
        impact.trust = emotionalImpact * 0.2
        break
      case 'conflict':
        impact.rivalry = Math.abs(emotionalImpact) * 0.4
        impact.trust = -Math.abs(emotionalImpact) * 0.3
        impact.respect = emotionalImpact > 0 ? emotionalImpact * 0.1 : 0
        break
      case 'cooperation':
        impact.friendship = emotionalImpact * 0.2
        impact.trust = emotionalImpact * 0.4
        impact.respect = emotionalImpact * 0.2
        break
    }

    return impact
  }

  private applyRelationshipChanges(
    currentState: RelationshipState,
    changes: Partial<RelationshipState>
  ): RelationshipState {
    const newState = { ...currentState }

    Object.entries(changes).forEach(([relationship, change]) => {
      if (change !== undefined) {
        const key = relationship as keyof RelationshipState
        if (key === 'romance') {
          newState[key] = Math.max(0, Math.min(100, newState[key] + change))
        } else {
          newState[key] = Math.max(-100, Math.min(100, newState[key] + change))
        }
      }
    })

    return newState
  }

  private determineRelationshipType(relationshipData: RelationshipState): string {
    const { friendship, romance, rivalry, respect, trust } = relationshipData

    if (romance > 50) return 'romantic'
    if (rivalry > 30) return 'rival'
    if (friendship > 40) return 'friend'
    if (respect > 30) return 'respected'
    if (trust < -30) return 'distrusted'
    if (friendship < -30) return 'enemy'

    return 'neutral'
  }

  private calculateRelationshipStrength(relationshipData: RelationshipState): number {
    const values = Object.values(relationshipData)
    const totalStrength = values.reduce((sum, val) => sum + Math.abs(val), 0)
    return Math.min(100, totalStrength / values.length)
  }
}
