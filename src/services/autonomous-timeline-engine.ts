// Autonomous Timeline Engine for Tavern Events
import { supabase } from '@/lib/supabase'
import { useI18n } from '@/composables/useI18n'
import { EmotionalIntelligenceEngine } from './emotional-intelligence-engine'
import type {
  AutonomousEvent,
  EventType,
  EventTriggerConditions,
  EmotionalTrigger,
  NPCEmotionalStateRecord
} from '@/types/ai-agents'
import type { TavernNPC, TavernSession } from '@/types/tavern'

export class AutonomousTimelineEngine {
  private t = useI18n().t
  private emotionalEngine: EmotionalIntelligenceEngine
  private eventProcessingInterval: NodeJS.Timeout | null = null
  private isProcessing = false

  constructor() {
    this.emotionalEngine = new EmotionalIntelligenceEngine()
  }

  /**
   * Start the autonomous timeline processing
   */
  async startTimeline(sessionId: string): Promise<void> {
    console.log(this.t('console.startingAutonomousTimeline'))
    
    // Stop any existing timeline
    this.stopTimeline()

    // Initialize base events for the session
    await this.initializeSessionEvents(sessionId)

    // Start processing events every 30 seconds
    this.eventProcessingInterval = setInterval(async () => {
      if (!this.isProcessing) {
        await this.processScheduledEvents(sessionId)
      }
    }, 30000)

    console.log(this.t('console.autonomousTimelineStarted'))
  }

  /**
   * Stop the autonomous timeline processing
   */
  stopTimeline(): void {
    if (this.eventProcessingInterval) {
      clearInterval(this.eventProcessingInterval)
      this.eventProcessingInterval = null
    }
    console.log(this.t('console.autonomousTimelineStopped'))
  }

  /**
   * Schedule a new autonomous event
   */
  async scheduleEvent(
    sessionId: string,
    eventType: EventType,
    participants: string[],
    eventData: Record<string, any>,
    triggerConditions: EventTriggerConditions,
    priority: number = 50
  ): Promise<AutonomousEvent> {
    const scheduledTime = this.calculateScheduledTime(triggerConditions)

    const eventRecord = {
      session_id: sessionId,
      event_type: eventType,
      event_category: this.categorizeEvent(eventType),
      participants,
      event_data: eventData,
      trigger_conditions: triggerConditions,
      scheduled_time: scheduledTime,
      status: 'pending' as const,
      priority
    }

    const { data, error } = await supabase
      .from('autonomous_events')
      .insert(eventRecord)
      .select()
      .single()

    if (error) {
      console.error('Failed to schedule autonomous event:', error)
      throw error
    }

    console.log(`Scheduled ${eventType} event for ${scheduledTime}`)
    return data
  }

  /**
   * Process all scheduled events that are ready to execute
   */
  async processScheduledEvents(sessionId: string): Promise<void> {
    if (this.isProcessing) return

    this.isProcessing = true
    
    try {
      // Get pending events that are ready to execute
      const { data: events, error } = await supabase
        .from('autonomous_events')
        .select('*')
        .eq('session_id', sessionId)
        .eq('status', 'pending')
        .lte('scheduled_time', new Date().toISOString())
        .order('priority', { ascending: false })
        .order('scheduled_time', { ascending: true })

      if (error) {
        console.error('Failed to fetch scheduled events:', error)
        return
      }

      if (!events || events.length === 0) return

      console.log(`Processing ${events.length} scheduled events`)

      // Process each event
      for (const event of events) {
        await this.executeEvent(event)
      }

      // Generate new events based on current state
      await this.generateEmergentEvents(sessionId)

    } finally {
      this.isProcessing = false
    }
  }

  /**
   * Execute a specific autonomous event
   */
  async executeEvent(event: AutonomousEvent): Promise<void> {
    console.log(`Executing ${event.event_type} event with participants:`, event.participants)

    // Mark event as executing
    await this.updateEventStatus(event.id, 'executing')

    try {
      switch (event.event_type) {
        case 'conversation_start':
          await this.executeConversationStart(event)
          break
        case 'conversation_escalation':
          await this.executeConversationEscalation(event)
          break
        case 'conflict_resolution':
          await this.executeConflictResolution(event)
          break
        case 'relationship_change':
          await this.executeRelationshipChange(event)
          break
        case 'mood_shift':
          await this.executeMoodShift(event)
          break
        case 'opportunistic_action':
          await this.executeOpportunisticAction(event)
          break
        case 'environmental_response':
          await this.executeEnvironmentalResponse(event)
          break
        case 'memory_triggered_action':
          await this.executeMemoryTriggeredAction(event)
          break
        default:
          console.warn(`Unknown event type: ${event.event_type}`)
      }

      // Mark event as completed
      await this.updateEventStatus(event.id, 'completed', new Date().toISOString())

      // Schedule follow-up events if needed
      await this.scheduleFollowUpEvents(event)

    } catch (error) {
      console.error(`Failed to execute event ${event.id}:`, error)
      await this.updateEventStatus(event.id, 'cancelled')
    }
  }

  /**
   * Generate emergent events based on current tavern state
   */
  async generateEmergentEvents(sessionId: string): Promise<void> {
    // Get current NPCs and their emotional states
    const npcs = await this.getSessionNPCs(sessionId)
    const emotionalStates = await this.getNPCEmotionalStates(npcs.map(npc => npc.id))

    // Analyze for potential conflicts
    await this.analyzeForConflicts(sessionId, npcs, emotionalStates)

    // Check for opportunistic events
    await this.checkForOpportunisticEvents(sessionId, npcs, emotionalStates)

    // Generate relationship evolution events
    await this.generateRelationshipEvents(sessionId, npcs)

    // Create environmental events
    await this.generateEnvironmentalEvents(sessionId, npcs)
  }

  // Private event execution methods

  private async executeConversationStart(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    
    // Create conversation context
    const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    await supabase.from('npc_conversation_contexts').insert({
      session_id: event.session_id,
      conversation_id: conversationId,
      participants,
      context_data: event_data,
      emotional_tone: event_data.tone || 'neutral',
      topic_tags: event_data.topics || [],
      status: 'active'
    })

    // Trigger emotional responses for participants
    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'conversation_start',
        intensity: event_data.intensity || 20,
        context: { conversation_id: conversationId, ...event_data }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        participants,
        location: 'tavern'
      })
    }

    console.log(`Started conversation ${conversationId} between NPCs:`, participants)
  }

  private async executeConversationEscalation(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    
    // Escalate emotional intensity for participants
    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'conflict',
        source: 'escalation',
        intensity: event_data.escalation_level || 40,
        context: event_data
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        participants,
        location: 'tavern'
      })
    }

    // Schedule potential conflict resolution
    await this.scheduleEvent(
      event.session_id,
      'conflict_resolution',
      participants,
      { ...event_data, escalated: true },
      { time_based: { after_minutes: 10 } },
      70
    )

    console.log(`Escalated conversation between NPCs:`, participants)
  }

  private async executeConflictResolution(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    
    // Determine resolution type based on NPC personalities and relationships
    const resolutionType = await this.determineConflictResolution(participants, event_data)
    
    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: resolutionType === 'peaceful' ? 'social' : 'conflict',
        source: 'conflict_resolution',
        intensity: resolutionType === 'peaceful' ? -20 : 30,
        context: { resolution_type: resolutionType, ...event_data }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        participants,
        location: 'tavern'
      })
    }

    // Update relationships between participants
    for (let i = 0; i < participants.length; i++) {
      for (let j = i + 1; j < participants.length; j++) {
        await this.emotionalEngine.updateRelationship(
          participants[i],
          participants[j],
          resolutionType === 'peaceful' ? 'cooperation' : 'conflict',
          resolutionType === 'peaceful' ? 15 : -25,
          { resolution_type: resolutionType, witnesses: [] }
        )
      }
    }

    console.log(`Resolved conflict between NPCs with ${resolutionType} resolution:`, participants)
  }

  private async executeMoodShift(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    
    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'environmental',
        source: 'mood_shift',
        intensity: event_data.intensity || 15,
        context: event_data
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }

    console.log(`Applied mood shift to NPCs:`, participants)
  }

  private async executeOpportunisticAction(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const [actor, target] = participants

    // Execute the opportunistic action (e.g., pickpocketing)
    const trigger: EmotionalTrigger = {
      type: 'achievement',
      source: 'opportunistic_action',
      intensity: event_data.success ? 25 : -15,
      context: { action: event_data.action, target, success: event_data.success }
    }

    await this.emotionalEngine.processEmotionalTrigger(actor, trigger, {
      session_id: event.session_id,
      participants,
      location: 'tavern'
    })

    // If target notices, create conflict
    if (event_data.noticed && target) {
      const targetTrigger: EmotionalTrigger = {
        type: 'conflict',
        source: 'theft_discovered',
        intensity: 50,
        context: { thief: actor, action: event_data.action }
      }

      await this.emotionalEngine.processEmotionalTrigger(target, targetTrigger, {
        session_id: event.session_id,
        participants,
        location: 'tavern'
      })

      // Update relationship negatively
      await this.emotionalEngine.updateRelationship(
        actor,
        target,
        'conflict',
        -40,
        { action: 'theft', discovered: true }
      )
    }

    console.log(`Executed opportunistic action: ${event_data.action} by ${actor} on ${target}`)
  }

  private async executeEnvironmentalResponse(event: AutonomousEvent): Promise<void> {
    // Handle environmental changes (weather, time of day, etc.)
    const { participants, event_data } = event
    
    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'environmental',
        source: event_data.environmental_factor,
        intensity: event_data.intensity || 10,
        context: event_data
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }

    console.log(`Applied environmental response to NPCs:`, participants)
  }

  private async executeMemoryTriggeredAction(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const [npcId] = participants

    // Trigger action based on memory
    const trigger: EmotionalTrigger = {
      type: 'memory',
      source: 'memory_recall',
      intensity: event_data.memory_strength || 20,
      context: { memory: event_data.memory, ...event_data }
    }

    await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
      session_id: event.session_id,
      location: 'tavern'
    })

    console.log(`Executed memory-triggered action for NPC: ${npcId}`)
  }

  private async executeRelationshipChange(event: AutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const [npcA, npcB] = participants

    await this.emotionalEngine.updateRelationship(
      npcA,
      npcB,
      event_data.interaction_type || 'social',
      event_data.impact || 10,
      event_data
    )

    console.log(`Updated relationship between ${npcA} and ${npcB}`)
  }

  // Helper methods

  private calculateScheduledTime(conditions: EventTriggerConditions): string {
    if (conditions.time_based?.after_minutes) {
      const scheduledTime = new Date()
      scheduledTime.setMinutes(scheduledTime.getMinutes() + conditions.time_based.after_minutes)
      return scheduledTime.toISOString()
    }

    if (conditions.time_based?.at_time) {
      return conditions.time_based.at_time
    }

    // Default to immediate execution
    return new Date().toISOString()
  }

  private categorizeEvent(eventType: EventType): string {
    const categoryMap: Record<EventType, string> = {
      conversation_start: 'social',
      conversation_escalation: 'social',
      conflict_resolution: 'social',
      relationship_change: 'social',
      mood_shift: 'emotional',
      opportunistic_action: 'behavioral',
      environmental_response: 'environmental',
      memory_triggered_action: 'cognitive'
    }

    return categoryMap[eventType] || 'general'
  }

  private async updateEventStatus(
    eventId: string,
    status: AutonomousEvent['status'],
    executedTime?: string
  ): Promise<void> {
    const updateData: any = { status }
    if (executedTime) {
      updateData.executed_time = executedTime
    }

    const { error } = await supabase
      .from('autonomous_events')
      .update(updateData)
      .eq('id', eventId)

    if (error) {
      console.error('Failed to update event status:', error)
    }
  }

  private async initializeSessionEvents(sessionId: string): Promise<void> {
    // Schedule initial ambient events
    await this.scheduleEvent(
      sessionId,
      'conversation_start',
      [], // Will be populated with random NPCs
      { topic: 'weather', intensity: 15 },
      { time_based: { after_minutes: 2 } },
      30
    )

    await this.scheduleEvent(
      sessionId,
      'mood_shift',
      [], // Will be populated with all NPCs
      { factor: 'tavern_atmosphere', intensity: 10 },
      { time_based: { after_minutes: 5 } },
      20
    )
  }

  private async scheduleFollowUpEvents(event: AutonomousEvent): Promise<void> {
    // Schedule follow-up events based on the executed event
    switch (event.event_type) {
      case 'conversation_start':
        // 30% chance of escalation
        if (Math.random() < 0.3) {
          await this.scheduleEvent(
            event.session_id,
            'conversation_escalation',
            event.participants,
            { ...event.event_data, escalation_level: 30 },
            { time_based: { after_minutes: 3 } },
            60
          )
        }
        break
      
      case 'conflict_resolution':
        // Schedule relationship change
        await this.scheduleEvent(
          event.session_id,
          'relationship_change',
          event.participants,
          { interaction_type: 'post_conflict', impact: 5 },
          { time_based: { after_minutes: 15 } },
          40
        )
        break
    }
  }

  private async getSessionNPCs(sessionId: string): Promise<TavernNPC[]> {
    const { data, error } = await supabase
      .from('tavern_npcs')
      .select('*')
      .eq('session_id', sessionId)
      .eq('active', true)

    if (error) {
      console.error('Failed to get session NPCs:', error)
      return []
    }

    return data || []
  }

  private async getNPCEmotionalStates(npcIds: string[]): Promise<NPCEmotionalStateRecord[]> {
    if (npcIds.length === 0) return []

    const { data, error } = await supabase
      .from('npc_emotional_states')
      .select('*')
      .in('npc_id', npcIds)

    if (error) {
      console.error('Failed to get NPC emotional states:', error)
      return []
    }

    return data || []
  }

  private async analyzeForConflicts(
    sessionId: string,
    npcs: TavernNPC[],
    emotionalStates: NPCEmotionalStateRecord[]
  ): Promise<void> {
    // Find NPCs with high anger or rivalry
    const angryNPCs = emotionalStates.filter(state => state.emotional_data.anger > 40)
    
    if (angryNPCs.length >= 2) {
      // Schedule potential conflict
      await this.scheduleEvent(
        sessionId,
        'conversation_escalation',
        angryNPCs.slice(0, 2).map(state => state.npc_id),
        { escalation_level: 50, cause: 'high_anger' },
        { time_based: { after_minutes: 1 } },
        80
      )
    }
  }

  private async checkForOpportunisticEvents(
    sessionId: string,
    npcs: TavernNPC[],
    emotionalStates: NPCEmotionalStateRecord[]
  ): Promise<void> {
    // Find drunk or distracted NPCs as potential targets
    const vulnerableNPCs = emotionalStates.filter(state => 
      state.mood_state === 'drunk' || state.emotional_data.joy > 70
    )

    if (vulnerableNPCs.length > 0 && npcs.length > vulnerableNPCs.length) {
      const target = vulnerableNPCs[0]
      const potentialThieves = npcs.filter(npc => npc.id !== target.npc_id)
      
      if (potentialThieves.length > 0) {
        const thief = potentialThieves[Math.floor(Math.random() * potentialThieves.length)]
        
        await this.scheduleEvent(
          sessionId,
          'opportunistic_action',
          [thief.id, target.npc_id],
          { 
            action: 'pickpocket',
            success: Math.random() > 0.3,
            noticed: Math.random() > 0.7
          },
          { time_based: { after_minutes: 5 } },
          60
        )
      }
    }
  }

  private async generateRelationshipEvents(sessionId: string, npcs: TavernNPC[]): Promise<void> {
    // Generate events based on existing relationships
    // This would query the relationships table and create appropriate events
    // For now, just schedule a generic relationship evolution event
    if (npcs.length >= 2) {
      const randomPair = [
        npcs[Math.floor(Math.random() * npcs.length)],
        npcs[Math.floor(Math.random() * npcs.length)]
      ].filter((npc, index, arr) => arr.findIndex(n => n.id === npc.id) === index)

      if (randomPair.length === 2) {
        await this.scheduleEvent(
          sessionId,
          'relationship_change',
          randomPair.map(npc => npc.id),
          { interaction_type: 'casual_interaction', impact: Math.random() * 10 - 5 },
          { time_based: { after_minutes: 10 } },
          30
        )
      }
    }
  }

  private async generateEnvironmentalEvents(sessionId: string, npcs: TavernNPC[]): Promise<void> {
    // Generate environmental events (weather changes, time of day effects, etc.)
    const environmentalFactors = ['weather_change', 'crowd_noise', 'temperature_change', 'lighting_change']
    const factor = environmentalFactors[Math.floor(Math.random() * environmentalFactors.length)]

    await this.scheduleEvent(
      sessionId,
      'environmental_response',
      npcs.map(npc => npc.id),
      { environmental_factor: factor, intensity: Math.random() * 20 },
      { time_based: { after_minutes: 15 } },
      25
    )
  }

  private async determineConflictResolution(
    participants: string[],
    eventData: Record<string, any>
  ): Promise<'peaceful' | 'violent' | 'intervention'> {
    // This would analyze NPC personalities and relationships to determine resolution
    // For now, return random with weighted probabilities
    const rand = Math.random()
    if (rand < 0.6) return 'peaceful'
    if (rand < 0.8) return 'intervention'
    return 'violent'
  }
}
