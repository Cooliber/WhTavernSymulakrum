// Master AI Orchestrator - Central Coordinator for All AI Systems
import { useI18n } from '@/composables/useI18n'
import { TavernEnvironmentManager } from './tavern-environment-manager'
import { AdvancedEmotionalStateManager } from './advanced-emotional-state-manager'
import { EmotionalContagionSystem } from './emotional-contagion-system'
import { AutonomousTimelineEngine } from './autonomous-timeline-engine'
import { EnhancedEventProcessor } from './enhanced-event-processor'
import { ConflictEscalationManager } from './conflict-escalation-manager'
import { AutomaticNPCGenerator } from './automatic-npc-generator'
import type { TavernSession, TavernNPC } from '@/types/tavern'
import type { AutonomousEvent, EmotionalTrigger } from '@/types/ai-agents'

export interface AISystemStatus {
  name: string
  active: boolean
  performance: number // 0-100
  load: number // 0-100
  errors: number
  last_update: string
}

export interface OrchestratorConfig {
  max_concurrent_events: number
  performance_threshold: number // Below this, reduce load
  error_threshold: number // Above this, pause system
  resource_allocation: {
    emotional_processing: number // 0-100%
    timeline_events: number
    npc_generation: number
    environment_updates: number
  }
}

export interface SystemMetrics {
  total_npcs: number
  active_events: number
  emotional_triggers_per_minute: number
  contagion_events_per_minute: number
  environmental_changes_per_hour: number
  system_performance: number
  memory_usage: number
  cpu_usage: number
}

export class MasterAIOrchestrator {
  private t = useI18n().t
  private isActive = false
  private sessionId: string | null = null
  
  // AI System Instances
  private environmentManager: TavernEnvironmentManager
  private emotionalManager: AdvancedEmotionalStateManager
  private contagionSystem: EmotionalContagionSystem
  private timelineEngine: AutonomousTimelineEngine
  private eventProcessor: EnhancedEventProcessor
  private conflictManager: ConflictEscalationManager
  private npcGenerator: AutomaticNPCGenerator
  
  // System Management
  private systemStatuses = new Map<string, AISystemStatus>()
  private orchestrationInterval: NodeJS.Timeout | null = null
  private performanceMonitorInterval: NodeJS.Timeout | null = null
  private eventQueue: Array<{ priority: number; event: () => Promise<void> }> = []
  private isProcessingQueue = false
  
  private config: OrchestratorConfig = {
    max_concurrent_events: 10,
    performance_threshold: 60,
    error_threshold: 5,
    resource_allocation: {
      emotional_processing: 30,
      timeline_events: 25,
      npc_generation: 20,
      environment_updates: 25
    }
  }

  constructor() {
    // Initialize AI systems
    this.environmentManager = new TavernEnvironmentManager()
    this.emotionalManager = new AdvancedEmotionalStateManager()
    this.contagionSystem = new EmotionalContagionSystem(this.emotionalManager)
    this.timelineEngine = new AutonomousTimelineEngine()
    this.eventProcessor = new EnhancedEventProcessor()
    this.conflictManager = new ConflictEscalationManager()
    this.npcGenerator = new AutomaticNPCGenerator()
    
    this.initializeSystemStatuses()
  }

  /**
   * Initialize the orchestrator for a tavern session
   */
  async initializeOrchestrator(sessionId: string): Promise<void> {
    this.sessionId = sessionId
    
    try {
      // Initialize all AI systems
      await this.environmentManager.initializeEnvironment(sessionId)
      this.emotionalManager.startEmotionalProcessing()
      this.contagionSystem.startContagionProcessing()
      await this.timelineEngine.startTimeline(sessionId)
      
      // Start orchestration
      this.startOrchestration()
      
      this.isActive = true
      console.log(this.t('console.masterOrchestratorInitialized', { sessionId }))
      
    } catch (error) {
      console.error('Failed to initialize orchestrator:', error)
      throw error
    }
  }

  /**
   * Shutdown the orchestrator and all AI systems
   */
  async shutdownOrchestrator(): Promise<void> {
    this.isActive = false
    
    // Stop orchestration
    this.stopOrchestration()
    
    // Shutdown all AI systems
    this.environmentManager.stopEnvironmentalProcessing()
    this.emotionalManager.stopEmotionalProcessing()
    this.contagionSystem.stopContagionProcessing()
    this.timelineEngine.stopTimeline()
    this.npcGenerator.stop()
    
    console.log(this.t('console.masterOrchestratorShutdown'))
  }

  /**
   * Get current system status
   */
  getSystemStatus(): {
    active: boolean
    systems: AISystemStatus[]
    metrics: SystemMetrics
    config: OrchestratorConfig
  } {
    return {
      active: this.isActive,
      systems: Array.from(this.systemStatuses.values()),
      metrics: this.calculateSystemMetrics(),
      config: this.config
    }
  }

  /**
   * Update orchestrator configuration
   */
  updateConfiguration(newConfig: Partial<OrchestratorConfig>): void {
    this.config = { ...this.config, ...newConfig }
    console.log(this.t('console.orchestratorConfigUpdated'))
  }

  /**
   * Queue a high-priority AI event
   */
  async queuePriorityEvent(
    priority: number,
    eventFunction: () => Promise<void>,
    description?: string
  ): Promise<void> {
    this.eventQueue.push({ priority, event: eventFunction })
    this.eventQueue.sort((a, b) => b.priority - a.priority) // Sort by priority (highest first)
    
    if (description) {
      console.log(this.t('console.priorityEventQueued', { priority, description }))
    }
    
    // Process queue if not already processing
    if (!this.isProcessingQueue) {
      await this.processEventQueue()
    }
  }

  /**
   * Trigger coordinated response to player action
   */
  async handlePlayerAction(
    action: string,
    context: Record<string, any>,
    affectedNPCs: string[] = []
  ): Promise<void> {
    console.log(this.t('console.playerActionDetected', { action, npcs: affectedNPCs.length }))
    
    // Queue coordinated responses
    await this.queuePriorityEvent(80, async () => {
      // Environmental response
      await this.processPlayerEnvironmentalImpact(action, context)
    }, 'Environmental response to player action')
    
    await this.queuePriorityEvent(75, async () => {
      // Emotional responses from affected NPCs
      await this.processPlayerEmotionalImpact(action, context, affectedNPCs)
    }, 'Emotional responses to player action')
    
    await this.queuePriorityEvent(70, async () => {
      // Timeline event generation
      await this.processPlayerTimelineImpact(action, context)
    }, 'Timeline events from player action')
  }

  /**
   * Coordinate response to major tavern event
   */
  async handleMajorEvent(
    eventType: string,
    eventData: Record<string, any>,
    participants: string[]
  ): Promise<void> {
    console.log(this.t('console.majorEventDetected', { type: eventType, participants: participants.length }))
    
    // Coordinate all systems to respond appropriately
    await this.queuePriorityEvent(90, async () => {
      // Update environmental state
      await this.coordinateEnvironmentalResponse(eventType, eventData)
    }, 'Environmental response to major event')
    
    await this.queuePriorityEvent(85, async () => {
      // Trigger emotional contagion
      await this.coordinateEmotionalResponse(eventType, eventData, participants)
    }, 'Emotional response to major event')
    
    await this.queuePriorityEvent(80, async () => {
      // Generate follow-up events
      await this.coordinateTimelineResponse(eventType, eventData, participants)
    }, 'Timeline response to major event')
  }

  /**
   * Get performance recommendations
   */
  getPerformanceRecommendations(): Array<{
    system: string
    issue: string
    recommendation: string
    priority: 'low' | 'medium' | 'high'
  }> {
    const recommendations = []
    
    for (const [systemName, status] of this.systemStatuses) {
      if (status.performance < this.config.performance_threshold) {
        recommendations.push({
          system: systemName,
          issue: `Wydajność systemu poniżej progu (${status.performance}%)`,
          recommendation: 'Zmniejsz obciążenie lub zrestartuj system',
          priority: status.performance < 40 ? 'high' as const : 'medium' as const
        })
      }
      
      if (status.errors > this.config.error_threshold) {
        recommendations.push({
          system: systemName,
          issue: `Zbyt wiele błędów (${status.errors})`,
          recommendation: 'Sprawdź logi i rozważ restart systemu',
          priority: 'high' as const
        })
      }
      
      if (status.load > 90) {
        recommendations.push({
          system: systemName,
          issue: `Bardzo wysokie obciążenie (${status.load}%)`,
          recommendation: 'Zmniejsz częstotliwość przetwarzania lub zwiększ zasoby',
          priority: 'high' as const
        })
      }
    }
    
    return recommendations
  }

  // Private helper methods

  private initializeSystemStatuses(): void {
    const systems = [
      'environment_manager',
      'emotional_manager', 
      'contagion_system',
      'timeline_engine',
      'event_processor',
      'conflict_manager',
      'npc_generator'
    ]
    
    for (const system of systems) {
      this.systemStatuses.set(system, {
        name: system,
        active: false,
        performance: 100,
        load: 0,
        errors: 0,
        last_update: new Date().toISOString()
      })
    }
  }

  private startOrchestration(): void {
    // Main orchestration loop - coordinates all systems
    this.orchestrationInterval = setInterval(async () => {
      await this.performOrchestrationCycle()
    }, 5000) // Every 5 seconds
    
    // Performance monitoring loop
    this.performanceMonitorInterval = setInterval(() => {
      this.updateSystemPerformanceMetrics()
    }, 10000) // Every 10 seconds
    
    console.log(this.t('console.orchestrationStarted'))
  }

  private stopOrchestration(): void {
    if (this.orchestrationInterval) {
      clearInterval(this.orchestrationInterval)
      this.orchestrationInterval = null
    }
    
    if (this.performanceMonitorInterval) {
      clearInterval(this.performanceMonitorInterval)
      this.performanceMonitorInterval = null
    }
    
    console.log(this.t('console.orchestrationStopped'))
  }

  private async performOrchestrationCycle(): Promise<void> {
    if (!this.isActive) return
    
    try {
      // Check system health
      await this.checkSystemHealth()
      
      // Process event queue
      await this.processEventQueue()
      
      // Coordinate cross-system interactions
      await this.coordinateCrossSystemInteractions()
      
      // Optimize resource allocation
      await this.optimizeResourceAllocation()
      
    } catch (error) {
      console.error('Orchestration cycle failed:', error)
    }
  }

  private async checkSystemHealth(): Promise<void> {
    // Update system statuses based on actual performance
    for (const [systemName, status] of this.systemStatuses) {
      // Simulate performance metrics (in real implementation, would get actual metrics)
      status.performance = Math.max(0, status.performance + (Math.random() - 0.5) * 10)
      status.load = Math.max(0, Math.min(100, status.load + (Math.random() - 0.5) * 20))
      status.last_update = new Date().toISOString()
      
      // Check for system issues
      if (status.performance < this.config.performance_threshold) {
        console.warn(this.t('console.systemPerformanceWarning', { 
          system: systemName, 
          performance: status.performance 
        }))
      }
    }
  }

  private async processEventQueue(): Promise<void> {
    if (this.isProcessingQueue || this.eventQueue.length === 0) return
    
    this.isProcessingQueue = true
    
    try {
      // Process events up to max concurrent limit
      const eventsToProcess = this.eventQueue.splice(0, this.config.max_concurrent_events)
      
      await Promise.all(eventsToProcess.map(async ({ event }) => {
        try {
          await event()
        } catch (error) {
          console.error('Event processing failed:', error)
        }
      }))
      
    } finally {
      this.isProcessingQueue = false
    }
  }

  private async coordinateCrossSystemInteractions(): Promise<void> {
    // Get current environmental state
    const envState = this.environmentManager.getCurrentState()
    const envEffects = this.environmentManager.calculateEnvironmentalEffects()
    
    // Apply environmental effects to emotional system
    if (envEffects.mood_modifier !== 1.0) {
      // Environmental changes affect NPC emotions
      await this.queuePriorityEvent(50, async () => {
        // This would trigger environmental emotional effects
        console.log(this.t('console.environmentalEmotionalEffect', { 
          modifier: envEffects.mood_modifier 
        }))
      }, 'Environmental emotional effects')
    }
    
    // Check for conflicts that need environmental response
    const activeConflicts = this.conflictManager.getActiveConflicts()
    if (activeConflicts.length > 0) {
      await this.queuePriorityEvent(60, async () => {
        // Conflicts increase tension and noise
        await this.environmentManager.updateEnvironmentalState({
          tension_level: Math.min(100, envState.tension_level + activeConflicts.length * 5),
          noise_level: Math.min(100, envState.noise_level + activeConflicts.length * 10)
        })
      }, 'Conflict environmental impact')
    }
  }

  private async optimizeResourceAllocation(): Promise<void> {
    const metrics = this.calculateSystemMetrics()
    
    // Adjust processing frequencies based on load
    if (metrics.system_performance < this.config.performance_threshold) {
      console.log(this.t('console.optimizingResources', { performance: metrics.system_performance }))
      
      // Reduce processing frequency for non-critical systems
      // This would be implemented to actually adjust system parameters
    }
  }

  private calculateSystemMetrics(): SystemMetrics {
    // Calculate aggregate metrics from all systems
    const totalPerformance = Array.from(this.systemStatuses.values())
      .reduce((sum, status) => sum + status.performance, 0) / this.systemStatuses.size
    
    return {
      total_npcs: 0, // Would get from NPC system
      active_events: this.eventProcessor.getActiveEvents().length,
      emotional_triggers_per_minute: 0, // Would calculate from emotional system
      contagion_events_per_minute: 0, // Would calculate from contagion system
      environmental_changes_per_hour: 0, // Would calculate from environment system
      system_performance: totalPerformance,
      memory_usage: Math.random() * 100, // Simulated
      cpu_usage: Math.random() * 100 // Simulated
    }
  }

  private updateSystemPerformanceMetrics(): void {
    // Update performance metrics for all systems
    for (const [systemName, status] of this.systemStatuses) {
      // Simulate performance updates (in real implementation, would get actual metrics)
      status.performance = Math.max(20, Math.min(100, status.performance + (Math.random() - 0.4) * 5))
      status.load = Math.max(0, Math.min(100, status.load + (Math.random() - 0.5) * 10))
      
      // Simulate occasional errors
      if (Math.random() < 0.05) {
        status.errors++
      }
    }
  }

  private async processPlayerEnvironmentalImpact(
    action: string,
    context: Record<string, any>
  ): Promise<void> {
    // Determine environmental impact of player action
    const environmentalChanges: Record<string, number> = {}
    
    switch (action) {
      case 'start_fight':
        environmentalChanges.tension_level = 20
        environmentalChanges.noise_level = 30
        break
      case 'buy_drinks':
        environmentalChanges.energy_level = 10
        environmentalChanges.social_cohesion = 5
        break
      case 'tell_story':
        environmentalChanges.energy_level = 15
        environmentalChanges.social_cohesion = 10
        break
      case 'cause_disturbance':
        environmentalChanges.tension_level = 15
        environmentalChanges.noise_level = 20
        environmentalChanges.social_cohesion = -10
        break
    }
    
    if (Object.keys(environmentalChanges).length > 0) {
      await this.environmentManager.updateEnvironmentalState(environmentalChanges)
    }
  }

  private async processPlayerEmotionalImpact(
    action: string,
    context: Record<string, any>,
    affectedNPCs: string[]
  ): Promise<void> {
    // Generate emotional triggers for affected NPCs
    for (const npcId of affectedNPCs) {
      const trigger: EmotionalTrigger = {
        type: this.getEmotionalTriggerType(action),
        source: 'player_action',
        intensity: this.getActionIntensity(action),
        context: { action, ...context }
      }
      
      await this.emotionalManager.processAdvancedEmotionalTrigger(
        npcId,
        trigger,
        context
      )
    }
  }

  private async processPlayerTimelineImpact(
    action: string,
    context: Record<string, any>
  ): Promise<void> {
    // Generate timeline events based on player action
    // This would create follow-up events that respond to the player's action
    console.log(this.t('console.generatingTimelineEvents', { action }))
  }

  private async coordinateEnvironmentalResponse(
    eventType: string,
    eventData: Record<string, any>
  ): Promise<void> {
    // Coordinate environmental response to major events
    const environmentalImpact = this.calculateEventEnvironmentalImpact(eventType, eventData)
    await this.environmentManager.updateEnvironmentalState(environmentalImpact)
  }

  private async coordinateEmotionalResponse(
    eventType: string,
    eventData: Record<string, any>,
    participants: string[]
  ): Promise<void> {
    // Coordinate emotional response to major events
    const emotionType = this.getEventEmotionType(eventType)
    const intensity = this.getEventIntensity(eventType)
    
    // Trigger emotional contagion
    if (participants.length > 0) {
      await this.contagionSystem.triggerEmotionalContagion(
        participants[0],
        emotionType,
        intensity,
        { event_type: eventType, ...eventData }
      )
    }
  }

  private async coordinateTimelineResponse(
    eventType: string,
    eventData: Record<string, any>,
    participants: string[]
  ): Promise<void> {
    // Generate follow-up timeline events
    console.log(this.t('console.coordinatingTimelineResponse', { 
      eventType, 
      participants: participants.length 
    }))
  }

  private getEmotionalTriggerType(action: string): EmotionalTrigger['type'] {
    const triggerMap: Record<string, EmotionalTrigger['type']> = {
      start_fight: 'conflict',
      buy_drinks: 'social',
      tell_story: 'social',
      cause_disturbance: 'conflict',
      help_npc: 'achievement',
      insult_npc: 'social'
    }
    
    return triggerMap[action] || 'social'
  }

  private getActionIntensity(action: string): number {
    const intensityMap: Record<string, number> = {
      start_fight: 60,
      buy_drinks: 20,
      tell_story: 30,
      cause_disturbance: 40,
      help_npc: 35,
      insult_npc: 45
    }
    
    return intensityMap[action] || 25
  }

  private calculateEventEnvironmentalImpact(
    eventType: string,
    eventData: Record<string, any>
  ): Record<string, number> {
    // Calculate environmental impact based on event type
    const impactMap: Record<string, Record<string, number>> = {
      tavern_brawl: {
        tension_level: 40,
        noise_level: 60,
        cleanliness: -20,
        social_cohesion: -30
      },
      celebration: {
        energy_level: 30,
        noise_level: 40,
        social_cohesion: 25,
        price_modifier: 0.1
      },
      mysterious_arrival: {
        tension_level: 15,
        energy_level: 20,
        social_cohesion: -10
      }
    }
    
    return impactMap[eventType] || {}
  }

  private getEventEmotionType(eventType: string): keyof any {
    const emotionMap: Record<string, string> = {
      tavern_brawl: 'anger',
      celebration: 'joy',
      mysterious_arrival: 'surprise',
      tragic_news: 'sadness',
      victory_celebration: 'joy'
    }
    
    return emotionMap[eventType] || 'surprise'
  }

  private getEventIntensity(eventType: string): number {
    const intensityMap: Record<string, number> = {
      tavern_brawl: 70,
      celebration: 60,
      mysterious_arrival: 40,
      tragic_news: 65,
      victory_celebration: 80
    }
    
    return intensityMap[eventType] || 50
  }
}
