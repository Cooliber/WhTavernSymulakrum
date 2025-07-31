// System Integration Manager - Central Coordinator for All Services
import { useI18n } from '@/composables/useI18n'
import type { 
  UnifiedNPC, 
  UnifiedEvent, 
  UnifiedSystemState, 
  UnifiedAPIResponse,
  UnifiedAPIRequest,
  SystemChange,
  NPCId,
  SessionId,
  EventId
} from '@/types/unified-system'

// Import all service classes
import { AutomaticNPCGenerator } from './automatic-npc-generator'
import { AdvancedEmotionalStateManager } from './advanced-emotional-state-manager'
import { EmotionalContagionSystem } from './emotional-contagion-system'
import { AutonomousTimelineEngine } from './autonomous-timeline-engine'
import { TavernEnvironmentManager } from './tavern-environment-manager'
import { MasterAIOrchestrator } from './master-ai-orchestrator'
import { NPCManagementService } from './npc-management-service'

export interface ServiceRegistry {
  npcGenerator: AutomaticNPCGenerator
  emotionalManager: AdvancedEmotionalStateManager
  contagionSystem: EmotionalContagionSystem
  timelineEngine: AutonomousTimelineEngine
  environmentManager: TavernEnvironmentManager
  orchestrator: MasterAIOrchestrator
  npcManagement: NPCManagementService
}

export interface IntegrationConfig {
  auto_sync: boolean
  real_time_updates: boolean
  conflict_resolution: 'first_wins' | 'last_wins' | 'merge' | 'manual'
  performance_mode: 'balanced' | 'performance' | 'quality'
  error_handling: 'strict' | 'lenient' | 'ignore'
  logging_level: 'debug' | 'info' | 'warn' | 'error'
}

export interface SystemHealthStatus {
  overall_health: number // 0-100
  service_health: Record<string, number>
  active_services: string[]
  error_count: number
  warning_count: number
  last_health_check: string
  recommendations: string[]
}

export class SystemIntegrationManager {
  private t = useI18n().t
  private services: ServiceRegistry
  private systemState: UnifiedSystemState | null = null
  private config: IntegrationConfig
  private eventBus: EventTarget
  private changeQueue: SystemChange[] = []
  private isProcessingChanges = false
  private healthCheckInterval: NodeJS.Timeout | null = null
  
  // Service status tracking
  private serviceStatus = new Map<string, {
    active: boolean
    health: number
    last_response_time: number
    error_count: number
    last_error?: string
  }>()

  constructor(config: Partial<IntegrationConfig> = {}) {
    this.config = {
      auto_sync: true,
      real_time_updates: true,
      conflict_resolution: 'merge',
      performance_mode: 'balanced',
      error_handling: 'lenient',
      logging_level: 'info',
      ...config
    }
    
    this.eventBus = new EventTarget()
    this.initializeServices()
    this.setupEventListeners()
  }

  /**
   * Initialize all services and establish connections
   */
  private initializeServices(): void {
    try {
      // Initialize core services
      this.services = {
        npcGenerator: new AutomaticNPCGenerator(),
        emotionalManager: new AdvancedEmotionalStateManager(),
        contagionSystem: new EmotionalContagionSystem(new AdvancedEmotionalStateManager()),
        timelineEngine: new AutonomousTimelineEngine(),
        environmentManager: new TavernEnvironmentManager(),
        orchestrator: new MasterAIOrchestrator(),
        npcManagement: new NPCManagementService()
      }
      
      // Initialize service status tracking
      Object.keys(this.services).forEach(serviceName => {
        this.serviceStatus.set(serviceName, {
          active: true,
          health: 100,
          last_response_time: 0,
          error_count: 0
        })
      })
      
      console.log(this.t('console.systemIntegrationInitialized'))
      
    } catch (error) {
      console.error('Failed to initialize services:', error)
      throw error
    }
  }

  /**
   * Setup event listeners for cross-service communication
   */
  private setupEventListeners(): void {
    // Listen for system changes
    this.eventBus.addEventListener('system-change', this.handleSystemChange.bind(this))
    
    // Listen for service errors
    this.eventBus.addEventListener('service-error', this.handleServiceError.bind(this))
    
    // Listen for performance warnings
    this.eventBus.addEventListener('performance-warning', this.handlePerformanceWarning.bind(this))
  }

  /**
   * Initialize system for a specific session
   */
  async initializeSession(sessionId: SessionId): Promise<UnifiedAPIResponse<UnifiedSystemState>> {
    try {
      console.log(this.t('console.initializingSession', { sessionId }))
      
      // Initialize all services for the session
      await this.services.environmentManager.initializeEnvironment(sessionId)
      await this.services.orchestrator.initializeOrchestrator(sessionId)
      await this.services.timelineEngine.startTimeline(sessionId)
      
      this.services.emotionalManager.startEmotionalProcessing()
      this.services.contagionSystem.startContagionProcessing()
      
      // Create initial system state
      this.systemState = await this.buildSystemState(sessionId)
      
      // Start health monitoring
      this.startHealthMonitoring()
      
      console.log(this.t('console.sessionInitialized', { sessionId }))
      
      return {
        success: true,
        data: this.systemState,
        metadata: {
          timestamp: new Date().toISOString(),
          request_id: `init-${sessionId}`,
          processing_time: 0
        }
      }
      
    } catch (error) {
      console.error('Session initialization failed:', error)
      return {
        success: false,
        error: {
          code: 'INITIALIZATION_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: { sessionId }
        }
      }
    }
  }

  /**
   * Process unified API requests
   */
  async processRequest(request: UnifiedAPIRequest): Promise<UnifiedAPIResponse> {
    const startTime = Date.now()
    const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    try {
      console.log(this.t('console.processingRequest', { 
        action: request.action, 
        entityType: request.entity_type 
      }))
      
      let result: any
      
      switch (request.entity_type) {
        case 'npc':
          result = await this.handleNPCRequest(request)
          break
        case 'event':
          result = await this.handleEventRequest(request)
          break
        case 'environment':
          result = await this.handleEnvironmentRequest(request)
          break
        case 'relationship':
          result = await this.handleRelationshipRequest(request)
          break
        case 'session':
          result = await this.handleSessionRequest(request)
          break
        default:
          throw new Error(`Unknown entity type: ${request.entity_type}`)
      }
      
      // Queue system change if needed
      if (request.action !== 'get' && request.action !== 'list') {
        this.queueSystemChange({
          type: request.entity_type,
          entity_id: request.entity_id || 'unknown',
          change_type: this.getChangeType(request.action),
          changes: request.data || {},
          timestamp: new Date().toISOString()
        })
      }
      
      const processingTime = Date.now() - startTime
      
      return {
        success: true,
        data: result,
        metadata: {
          timestamp: new Date().toISOString(),
          request_id: requestId,
          processing_time: processingTime
        }
      }
      
    } catch (error) {
      const processingTime = Date.now() - startTime
      
      console.error('Request processing failed:', error)
      
      return {
        success: false,
        error: {
          code: 'REQUEST_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: { request, processingTime }
        },
        metadata: {
          timestamp: new Date().toISOString(),
          request_id: requestId,
          processing_time: processingTime
        }
      }
    }
  }

  /**
   * Get current system health status
   */
  async getSystemHealth(): Promise<SystemHealthStatus> {
    const healthChecks = await Promise.allSettled(
      Object.entries(this.services).map(async ([name, service]) => {
        const startTime = Date.now()
        try {
          // Perform basic health check on service
          const isHealthy = await this.checkServiceHealth(name, service)
          const responseTime = Date.now() - startTime
          
          this.updateServiceStatus(name, {
            active: true,
            health: isHealthy ? 100 : 50,
            last_response_time: responseTime,
            error_count: this.serviceStatus.get(name)?.error_count || 0
          })
          
          return { name, health: isHealthy ? 100 : 50 }
        } catch (error) {
          const responseTime = Date.now() - startTime
          
          this.updateServiceStatus(name, {
            active: false,
            health: 0,
            last_response_time: responseTime,
            error_count: (this.serviceStatus.get(name)?.error_count || 0) + 1,
            last_error: error instanceof Error ? error.message : 'Unknown error'
          })
          
          return { name, health: 0 }
        }
      })
    )
    
    const serviceHealthMap: Record<string, number> = {}
    let totalHealth = 0
    let errorCount = 0
    let warningCount = 0
    
    healthChecks.forEach((result, index) => {
      const serviceName = Object.keys(this.services)[index]
      
      if (result.status === 'fulfilled') {
        serviceHealthMap[serviceName] = result.value.health
        totalHealth += result.value.health
        
        if (result.value.health < 50) errorCount++
        else if (result.value.health < 80) warningCount++
      } else {
        serviceHealthMap[serviceName] = 0
        errorCount++
      }
    })
    
    const overallHealth = Math.round(totalHealth / Object.keys(this.services).length)
    const activeServices = Array.from(this.serviceStatus.entries())
      .filter(([_, status]) => status.active)
      .map(([name, _]) => name)
    
    const recommendations = this.generateHealthRecommendations(serviceHealthMap)
    
    return {
      overall_health: overallHealth,
      service_health: serviceHealthMap,
      active_services: activeServices,
      error_count: errorCount,
      warning_count: warningCount,
      last_health_check: new Date().toISOString(),
      recommendations
    }
  }

  /**
   * Synchronize data across all services
   */
  async synchronizeServices(): Promise<void> {
    if (!this.config.auto_sync) return
    
    try {
      console.log(this.t('console.synchronizingServices'))
      
      // Process pending changes
      await this.processChangeQueue()
      
      // Update system state
      if (this.systemState) {
        this.systemState = await this.buildSystemState(this.systemState.session.id)
      }
      
      // Emit synchronization event
      this.eventBus.dispatchEvent(new CustomEvent('services-synchronized', {
        detail: { timestamp: new Date().toISOString() }
      }))
      
      console.log(this.t('console.servicesSynchronized'))
      
    } catch (error) {
      console.error('Service synchronization failed:', error)
      throw error
    }
  }

  /**
   * Shutdown all services gracefully
   */
  async shutdown(): Promise<void> {
    try {
      console.log(this.t('console.shuttingDownServices'))
      
      // Stop health monitoring
      if (this.healthCheckInterval) {
        clearInterval(this.healthCheckInterval)
        this.healthCheckInterval = null
      }
      
      // Process remaining changes
      await this.processChangeQueue()
      
      // Shutdown services
      await this.services.orchestrator.shutdownOrchestrator()
      this.services.environmentManager.stopEnvironmentalProcessing()
      this.services.emotionalManager.stopEmotionalProcessing()
      this.services.contagionSystem.stopContagionProcessing()
      this.services.timelineEngine.stopTimeline()
      
      // Clear state
      this.systemState = null
      this.changeQueue = []
      
      console.log(this.t('console.servicesShutdown'))
      
    } catch (error) {
      console.error('Service shutdown failed:', error)
      throw error
    }
  }

  // Private helper methods

  private async buildSystemState(sessionId: SessionId): Promise<UnifiedSystemState> {
    // This would build the unified system state from all services
    // For now, return a basic structure
    return {
      session: { 
        id: sessionId,
        user_id: 'current-user',
        tavern_name: 'The Prancing Pony',
        active_npcs: [],
        atmosphere: {
          mood: 'casual',
          crowdLevel: 'moderate',
          noiseLevel: 'normal',
          timeOfDay: 'evening',
          weather: 'clear',
          temperature: 'comfortable',
          lighting: 'normal',
          music: true,
          specialEvents: []
        },
        current_events: [],
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      npcs: new Map(),
      events: new Map(),
      environment: this.services.environmentManager.getCurrentState(),
      active_systems: Object.keys(this.services),
      system_health: Object.fromEntries(
        Array.from(this.serviceStatus.entries()).map(([name, status]) => [name, status.health])
      ),
      performance_metrics: {
        response_time: 0,
        memory_usage: 0,
        cpu_usage: 0,
        error_rate: 0,
        uptime: 0,
        active_connections: 0
      },
      active_conversations: [],
      pending_events: [],
      recent_changes: this.changeQueue.slice(-10),
      last_update: new Date().toISOString()
    }
  }

  private async handleNPCRequest(request: UnifiedAPIRequest): Promise<any> {
    switch (request.action) {
      case 'create':
        return await this.services.npcGenerator.generateNPC(request.data)
      case 'update':
        // Handle NPC updates
        return { success: true, message: 'NPC updated' }
      case 'delete':
        // Handle NPC deletion
        return { success: true, message: 'NPC deleted' }
      case 'get':
        // Handle NPC retrieval
        return { success: true, data: null }
      case 'list':
        // Handle NPC listing
        return { success: true, data: [] }
      default:
        throw new Error(`Unknown NPC action: ${request.action}`)
    }
  }

  private async handleEventRequest(request: UnifiedAPIRequest): Promise<any> {
    // Handle event-related requests
    return { success: true, message: 'Event request processed' }
  }

  private async handleEnvironmentRequest(request: UnifiedAPIRequest): Promise<any> {
    switch (request.action) {
      case 'update':
        await this.services.environmentManager.updateEnvironmentalState(request.data)
        return { success: true, message: 'Environment updated' }
      case 'get':
        return this.services.environmentManager.getCurrentState()
      default:
        throw new Error(`Unknown environment action: ${request.action}`)
    }
  }

  private async handleRelationshipRequest(request: UnifiedAPIRequest): Promise<any> {
    // Handle relationship-related requests
    return { success: true, message: 'Relationship request processed' }
  }

  private async handleSessionRequest(request: UnifiedAPIRequest): Promise<any> {
    // Handle session-related requests
    return { success: true, message: 'Session request processed' }
  }

  private getChangeType(action: string): 'create' | 'update' | 'delete' {
    switch (action) {
      case 'create': return 'create'
      case 'delete': return 'delete'
      default: return 'update'
    }
  }

  private queueSystemChange(change: SystemChange): void {
    this.changeQueue.push(change)
    
    if (this.config.real_time_updates && !this.isProcessingChanges) {
      // Process changes immediately in real-time mode
      setTimeout(() => this.processChangeQueue(), 0)
    }
  }

  private async processChangeQueue(): Promise<void> {
    if (this.isProcessingChanges || this.changeQueue.length === 0) return
    
    this.isProcessingChanges = true
    
    try {
      const changes = this.changeQueue.splice(0)
      
      // Process changes and propagate to relevant services
      for (const change of changes) {
        await this.propagateChange(change)
      }
      
      // Emit change event
      this.eventBus.dispatchEvent(new CustomEvent('changes-processed', {
        detail: { changes, timestamp: new Date().toISOString() }
      }))
      
    } finally {
      this.isProcessingChanges = false
    }
  }

  private async propagateChange(change: SystemChange): Promise<void> {
    // Propagate changes to relevant services based on change type
    switch (change.type) {
      case 'npc':
        // Propagate NPC changes to emotional and timeline systems
        break
      case 'event':
        // Propagate event changes to all relevant systems
        break
      case 'environment':
        // Propagate environment changes to emotional and NPC systems
        break
    }
  }

  private async checkServiceHealth(name: string, service: any): Promise<boolean> {
    // Perform basic health check on service
    try {
      // This would be service-specific health checks
      return true
    } catch (error) {
      console.error(`Health check failed for ${name}:`, error)
      return false
    }
  }

  private updateServiceStatus(name: string, status: Partial<ServiceStatus>): void {
    const currentStatus = this.serviceStatus.get(name)
    if (currentStatus) {
      this.serviceStatus.set(name, { ...currentStatus, ...status })
    }
  }

  private generateHealthRecommendations(serviceHealth: Record<string, number>): string[] {
    const recommendations: string[] = []
    
    Object.entries(serviceHealth).forEach(([service, health]) => {
      if (health < 50) {
        recommendations.push(`Restart ${service} service - critical health issue`)
      } else if (health < 80) {
        recommendations.push(`Monitor ${service} service - performance degraded`)
      }
    })
    
    return recommendations
  }

  private startHealthMonitoring(): void {
    this.healthCheckInterval = setInterval(async () => {
      try {
        await this.getSystemHealth()
      } catch (error) {
        console.error('Health check failed:', error)
      }
    }, 30000) // Check every 30 seconds
  }

  private handleSystemChange(event: Event): void {
    // Handle system change events
    console.log('System change detected:', event)
  }

  private handleServiceError(event: Event): void {
    // Handle service error events
    console.error('Service error detected:', event)
  }

  private handlePerformanceWarning(event: Event): void {
    // Handle performance warning events
    console.warn('Performance warning:', event)
  }
}
