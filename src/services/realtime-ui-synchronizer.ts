// Real-time UI Synchronization System
import { ref, reactive, watch, nextTick } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { SystemIntegrationManager } from './system-integration-manager'
import type { 
  UnifiedSystemState, 
  SystemChange, 
  NPCId, 
  SessionId,
  EventId 
} from '@/types/unified-system'

export interface UIUpdateEvent {
  id: string
  type: 'npc' | 'event' | 'environment' | 'relationship' | 'emotion'
  action: 'create' | 'update' | 'delete'
  entity_id: string
  data: any
  timestamp: string
  source_component?: string
  affected_components: string[]
}

export interface SynchronizationState {
  connected: boolean
  last_sync: string
  pending_updates: number
  sync_errors: string[]
  performance_metrics: {
    average_sync_time: number
    updates_per_second: number
    error_rate: number
  }
}

export interface ComponentSubscription {
  component_id: string
  component_name: string
  subscribed_events: string[]
  update_callback: (event: UIUpdateEvent) => void
  error_callback?: (error: Error) => void
  last_update: string
}

export class RealTimeUISynchronizer {
  private t = useI18n().t
  private integrationManager: SystemIntegrationManager
  private subscriptions = new Map<string, ComponentSubscription>()
  private updateQueue: UIUpdateEvent[] = []
  private isProcessingUpdates = false
  private syncInterval: NodeJS.Timeout | null = null
  private performanceMetrics = reactive({
    sync_times: [] as number[],
    updates_count: 0,
    errors_count: 0,
    start_time: Date.now()
  })

  // Reactive state
  public readonly state = reactive<SynchronizationState>({
    connected: false,
    last_sync: '',
    pending_updates: 0,
    sync_errors: [],
    performance_metrics: {
      average_sync_time: 0,
      updates_per_second: 0,
      error_rate: 0
    }
  })

  // System state cache
  private systemStateCache = ref<UnifiedSystemState | null>(null)
  private lastSystemStateUpdate = ref('')

  constructor(integrationManager: SystemIntegrationManager) {
    this.integrationManager = integrationManager
    this.setupPerformanceTracking()
  }

  /**
   * Initialize real-time synchronization
   */
  async initialize(): Promise<void> {
    try {
      console.log(this.t('console.realtimeUISyncInitializing'))
      
      // Start synchronization
      await this.startSynchronization()
      
      // Set up periodic sync
      this.startPeriodicSync()
      
      // Set up system state monitoring
      this.setupSystemStateMonitoring()
      
      this.state.connected = true
      console.log(this.t('console.realtimeUISyncInitialized'))
      
    } catch (error) {
      console.error('Failed to initialize real-time UI synchronization:', error)
      this.handleSyncError(error instanceof Error ? error : new Error('Unknown error'))
      throw error
    }
  }

  /**
   * Subscribe a component to real-time updates
   */
  subscribeComponent(subscription: ComponentSubscription): void {
    this.subscriptions.set(subscription.component_id, subscription)
    
    console.log(this.t('console.componentSubscribed', {
      componentId: subscription.component_id,
      componentName: subscription.component_name,
      events: subscription.subscribed_events.join(', ')
    }))
    
    // Send initial state to component
    this.sendInitialStateToComponent(subscription)
  }

  /**
   * Unsubscribe a component from updates
   */
  unsubscribeComponent(componentId: string): void {
    const subscription = this.subscriptions.get(componentId)
    if (subscription) {
      this.subscriptions.delete(componentId)
      console.log(this.t('console.componentUnsubscribed', {
        componentId,
        componentName: subscription.component_name
      }))
    }
  }

  /**
   * Broadcast an update to all relevant components
   */
  async broadcastUpdate(update: Omit<UIUpdateEvent, 'id' | 'timestamp' | 'affected_components'>): Promise<void> {
    const uiUpdate: UIUpdateEvent = {
      ...update,
      id: this.generateUpdateId(),
      timestamp: new Date().toISOString(),
      affected_components: this.determineAffectedComponents(update.type, update.action)
    }
    
    // Add to queue
    this.updateQueue.push(uiUpdate)
    this.state.pending_updates = this.updateQueue.length
    
    // Process immediately if not already processing
    if (!this.isProcessingUpdates) {
      await this.processUpdateQueue()
    }
  }

  /**
   * Force synchronization with system state
   */
  async forceSynchronization(): Promise<void> {
    try {
      console.log(this.t('console.forcingSynchronization'))
      
      const startTime = Date.now()
      
      // Get current system state
      const systemState = await this.integrationManager.getSystemHealth()
      
      // Update cache
      this.systemStateCache.value = systemState as any
      this.lastSystemStateUpdate.value = new Date().toISOString()
      
      // Broadcast system state update
      await this.broadcastUpdate({
        type: 'environment',
        action: 'update',
        entity_id: 'system_state',
        data: systemState,
        source_component: 'system_synchronizer'
      })
      
      const syncTime = Date.now() - startTime
      this.recordSyncTime(syncTime)
      
      this.state.last_sync = new Date().toISOString()
      
      console.log(this.t('console.synchronizationCompleted', { syncTime }))
      
    } catch (error) {
      console.error('Force synchronization failed:', error)
      this.handleSyncError(error instanceof Error ? error : new Error('Unknown error'))
      throw error
    }
  }

  /**
   * Get current synchronization statistics
   */
  getSynchronizationStats(): {
    active_subscriptions: number
    pending_updates: number
    average_sync_time: number
    updates_per_second: number
    error_rate: number
    uptime_seconds: number
  } {
    const uptime = (Date.now() - this.performanceMetrics.start_time) / 1000
    
    return {
      active_subscriptions: this.subscriptions.size,
      pending_updates: this.updateQueue.length,
      average_sync_time: this.state.performance_metrics.average_sync_time,
      updates_per_second: this.state.performance_metrics.updates_per_second,
      error_rate: this.state.performance_metrics.error_rate,
      uptime_seconds: uptime
    }
  }

  /**
   * Shutdown synchronization
   */
  async shutdown(): Promise<void> {
    try {
      console.log(this.t('console.shuttingDownRealtimeSync'))
      
      // Stop periodic sync
      if (this.syncInterval) {
        clearInterval(this.syncInterval)
        this.syncInterval = null
      }
      
      // Process remaining updates
      await this.processUpdateQueue()
      
      // Clear subscriptions
      this.subscriptions.clear()
      
      // Update state
      this.state.connected = false
      
      console.log(this.t('console.realtimeSyncShutdown'))
      
    } catch (error) {
      console.error('Failed to shutdown real-time synchronization:', error)
    }
  }

  // Private methods

  private async startSynchronization(): Promise<void> {
    // Initialize system state cache
    const systemHealth = await this.integrationManager.getSystemHealth()
    this.systemStateCache.value = systemHealth as any
    this.lastSystemStateUpdate.value = new Date().toISOString()
  }

  private startPeriodicSync(): void {
    this.syncInterval = setInterval(async () => {
      try {
        await this.performPeriodicSync()
      } catch (error) {
        console.error('Periodic sync failed:', error)
        this.handleSyncError(error instanceof Error ? error : new Error('Unknown error'))
      }
    }, 5000) // Sync every 5 seconds
  }

  private async performPeriodicSync(): Promise<void> {
    const startTime = Date.now()
    
    try {
      // Check for system changes
      const currentSystemHealth = await this.integrationManager.getSystemHealth()
      
      // Compare with cached state
      if (this.hasSystemStateChanged(currentSystemHealth as any)) {
        // Update cache
        this.systemStateCache.value = currentSystemHealth as any
        this.lastSystemStateUpdate.value = new Date().toISOString()
        
        // Broadcast changes
        await this.broadcastUpdate({
          type: 'environment',
          action: 'update',
          entity_id: 'system_health',
          data: currentSystemHealth,
          source_component: 'periodic_sync'
        })
      }
      
      const syncTime = Date.now() - startTime
      this.recordSyncTime(syncTime)
      
      this.state.last_sync = new Date().toISOString()
      
    } catch (error) {
      this.handleSyncError(error instanceof Error ? error : new Error('Unknown error'))
    }
  }

  private setupSystemStateMonitoring(): void {
    // Watch for system state changes
    watch(this.systemStateCache, (newState, oldState) => {
      if (newState && oldState && this.hasSystemStateChanged(newState, oldState)) {
        console.log(this.t('console.systemStateChanged'))
        
        // Notify all subscribed components
        this.notifySystemStateChange(newState, oldState)
      }
    }, { deep: true })
  }

  private async processUpdateQueue(): Promise<void> {
    if (this.isProcessingUpdates || this.updateQueue.length === 0) return
    
    this.isProcessingUpdates = true
    
    try {
      const updates = this.updateQueue.splice(0) // Process all pending updates
      this.state.pending_updates = 0
      
      // Group updates by component
      const componentUpdates = new Map<string, UIUpdateEvent[]>()
      
      for (const update of updates) {
        for (const componentName of update.affected_components) {
          if (!componentUpdates.has(componentName)) {
            componentUpdates.set(componentName, [])
          }
          componentUpdates.get(componentName)!.push(update)
        }
      }
      
      // Send updates to components
      for (const [componentName, updates] of componentUpdates) {
        await this.sendUpdatesToComponent(componentName, updates)
      }
      
      // Update metrics
      this.performanceMetrics.updates_count += updates.length
      
    } finally {
      this.isProcessingUpdates = false
    }
  }

  private async sendUpdatesToComponent(componentName: string, updates: UIUpdateEvent[]): Promise<void> {
    // Find subscriptions for this component type
    const relevantSubscriptions = Array.from(this.subscriptions.values())
      .filter(sub => 
        sub.component_name === componentName ||
        updates.some(update => sub.subscribed_events.includes(update.type))
      )
    
    for (const subscription of relevantSubscriptions) {
      try {
        for (const update of updates) {
          // Check if component is subscribed to this event type
          if (subscription.subscribed_events.includes(update.type)) {
            await nextTick() // Ensure DOM is updated
            subscription.update_callback(update)
            subscription.last_update = new Date().toISOString()
          }
        }
      } catch (error) {
        console.error(`Failed to send update to component ${subscription.component_name}:`, error)
        
        if (subscription.error_callback) {
          subscription.error_callback(error instanceof Error ? error : new Error('Unknown error'))
        }
        
        this.handleSyncError(error instanceof Error ? error : new Error('Unknown error'))
      }
    }
  }

  private sendInitialStateToComponent(subscription: ComponentSubscription): void {
    if (this.systemStateCache.value) {
      const initialUpdate: UIUpdateEvent = {
        id: this.generateUpdateId(),
        type: 'environment',
        action: 'update',
        entity_id: 'initial_state',
        data: this.systemStateCache.value,
        timestamp: new Date().toISOString(),
        source_component: 'initial_sync',
        affected_components: [subscription.component_name]
      }
      
      try {
        subscription.update_callback(initialUpdate)
        subscription.last_update = new Date().toISOString()
      } catch (error) {
        console.error(`Failed to send initial state to ${subscription.component_name}:`, error)
        
        if (subscription.error_callback) {
          subscription.error_callback(error instanceof Error ? error : new Error('Unknown error'))
        }
      }
    }
  }

  private determineAffectedComponents(eventType: string, action: string): string[] {
    const componentMap: Record<string, string[]> = {
      npc: ['NPCManagementPanel', 'EmotionalStateVisualization', 'TimelineDisplay'],
      event: ['TimelineDisplay', 'NPCManagementPanel', 'TavernEnvironmentControls'],
      environment: ['TavernEnvironmentControls', 'EmotionalStateVisualization', 'NPCManagementPanel'],
      relationship: ['NPCManagementPanel', 'EmotionalStateVisualization'],
      emotion: ['EmotionalStateVisualization', 'NPCManagementPanel']
    }
    
    return componentMap[eventType] || []
  }

  private hasSystemStateChanged(newState: UnifiedSystemState, oldState?: UnifiedSystemState): boolean {
    if (!oldState) return true
    
    // Simple comparison - in production, would use deep comparison
    return JSON.stringify(newState) !== JSON.stringify(oldState)
  }

  private notifySystemStateChange(newState: UnifiedSystemState, oldState: UnifiedSystemState): void {
    // Determine what changed and notify relevant components
    const changes = this.detectSystemChanges(newState, oldState)
    
    for (const change of changes) {
      this.broadcastUpdate({
        type: change.type as any,
        action: 'update',
        entity_id: change.entity_id,
        data: change.data,
        source_component: 'system_monitor'
      })
    }
  }

  private detectSystemChanges(newState: UnifiedSystemState, oldState: UnifiedSystemState): Array<{
    type: string
    entity_id: string
    data: any
  }> {
    const changes: Array<{ type: string; entity_id: string; data: any }> = []
    
    // Detect environment changes
    if (JSON.stringify(newState.environment) !== JSON.stringify(oldState.environment)) {
      changes.push({
        type: 'environment',
        entity_id: 'tavern_environment',
        data: newState.environment
      })
    }
    
    // Detect NPC changes
    if (newState.npcs.size !== oldState.npcs.size) {
      changes.push({
        type: 'npc',
        entity_id: 'npc_collection',
        data: { count: newState.npcs.size }
      })
    }
    
    // Detect event changes
    if (newState.events.size !== oldState.events.size) {
      changes.push({
        type: 'event',
        entity_id: 'event_collection',
        data: { count: newState.events.size }
      })
    }
    
    return changes
  }

  private setupPerformanceTracking(): void {
    // Update performance metrics every 10 seconds
    setInterval(() => {
      this.updatePerformanceMetrics()
    }, 10000)
  }

  private updatePerformanceMetrics(): void {
    const uptime = (Date.now() - this.performanceMetrics.start_time) / 1000
    
    // Calculate average sync time
    if (this.performanceMetrics.sync_times.length > 0) {
      this.state.performance_metrics.average_sync_time = 
        this.performanceMetrics.sync_times.reduce((sum, time) => sum + time, 0) / 
        this.performanceMetrics.sync_times.length
    }
    
    // Calculate updates per second
    this.state.performance_metrics.updates_per_second = 
      this.performanceMetrics.updates_count / uptime
    
    // Calculate error rate
    this.state.performance_metrics.error_rate = 
      (this.performanceMetrics.errors_count / Math.max(1, this.performanceMetrics.updates_count)) * 100
    
    // Keep only recent sync times (last 100)
    if (this.performanceMetrics.sync_times.length > 100) {
      this.performanceMetrics.sync_times = this.performanceMetrics.sync_times.slice(-100)
    }
  }

  private recordSyncTime(syncTime: number): void {
    this.performanceMetrics.sync_times.push(syncTime)
  }

  private handleSyncError(error: Error): void {
    this.performanceMetrics.errors_count++
    this.state.sync_errors.push(`${new Date().toISOString()}: ${error.message}`)
    
    // Keep only recent errors (last 10)
    if (this.state.sync_errors.length > 10) {
      this.state.sync_errors = this.state.sync_errors.slice(-10)
    }
  }

  private generateUpdateId(): string {
    return `update-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}
