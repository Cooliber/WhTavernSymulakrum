// Unified API Client - Consistent API Communication Layer
import { useI18n } from '@/composables/useI18n'
import type { 
  UnifiedAPIRequest, 
  UnifiedAPIResponse, 
  UnifiedNPC, 
  UnifiedEvent,
  UnifiedEnvironmentalState,
  NPCId,
  SessionId,
  EventId
} from '@/types/unified-system'

export interface APIClientConfig {
  base_url: string
  timeout: number
  retry_attempts: number
  retry_delay: number
  cache_enabled: boolean
  cache_duration: number
  debug_mode: boolean
}

export interface RequestOptions {
  timeout?: number
  retry?: boolean
  cache?: boolean
  headers?: Record<string, string>
  signal?: AbortSignal
}

export interface CacheEntry {
  data: any
  timestamp: number
  expires_at: number
}

export class UnifiedAPIClient {
  private t = useI18n().t
  private config: APIClientConfig
  private cache = new Map<string, CacheEntry>()
  private requestQueue: Array<{ request: UnifiedAPIRequest; resolve: Function; reject: Function }> = []
  private isProcessingQueue = false
  private requestCounter = 0

  constructor(config: Partial<APIClientConfig> = {}) {
    this.config = {
      base_url: '/api',
      timeout: 30000,
      retry_attempts: 3,
      retry_delay: 1000,
      cache_enabled: true,
      cache_duration: 300000, // 5 minutes
      debug_mode: false,
      ...config
    }
    
    // Start cache cleanup interval
    setInterval(() => this.cleanupCache(), 60000) // Every minute
  }

  /**
   * Make a unified API request
   */
  async request<T = any>(
    request: UnifiedAPIRequest, 
    options: RequestOptions = {}
  ): Promise<UnifiedAPIResponse<T>> {
    const requestId = `req-${++this.requestCounter}-${Date.now()}`
    const startTime = Date.now()
    
    try {
      if (this.config.debug_mode) {
        console.log(this.t('console.apiRequestStarted', { 
          requestId, 
          action: request.action, 
          entityType: request.entity_type 
        }))
      }
      
      // Check cache first for GET requests
      if (request.action === 'get' || request.action === 'list') {
        const cached = this.getCachedResponse(request)
        if (cached) {
          if (this.config.debug_mode) {
            console.log(this.t('console.apiRequestCacheHit', { requestId }))
          }
          return cached
        }
      }
      
      // Make the actual request
      const response = await this.makeRequest(request, options)
      
      // Cache successful GET responses
      if (response.success && (request.action === 'get' || request.action === 'list')) {
        this.setCachedResponse(request, response)
      }
      
      const processingTime = Date.now() - startTime
      
      if (this.config.debug_mode) {
        console.log(this.t('console.apiRequestCompleted', { 
          requestId, 
          success: response.success, 
          processingTime 
        }))
      }
      
      return {
        ...response,
        metadata: {
          ...response.metadata,
          request_id: requestId,
          processing_time: processingTime
        }
      }
      
    } catch (error) {
      const processingTime = Date.now() - startTime
      
      console.error(this.t('console.apiRequestFailed', { 
        requestId, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }))
      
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
   * NPC-specific API methods
   */
  async createNPC(npcData: Partial<UnifiedNPC>, sessionId: SessionId): Promise<UnifiedAPIResponse<UnifiedNPC>> {
    return this.request<UnifiedNPC>({
      action: 'create',
      entity_type: 'npc',
      data: { ...npcData, session_id: sessionId }
    })
  }

  async getNPC(npcId: NPCId): Promise<UnifiedAPIResponse<UnifiedNPC>> {
    return this.request<UnifiedNPC>({
      action: 'get',
      entity_type: 'npc',
      entity_id: npcId
    })
  }

  async updateNPC(npcId: NPCId, updates: Partial<UnifiedNPC>): Promise<UnifiedAPIResponse<UnifiedNPC>> {
    return this.request<UnifiedNPC>({
      action: 'update',
      entity_type: 'npc',
      entity_id: npcId,
      data: updates
    })
  }

  async deleteNPC(npcId: NPCId): Promise<UnifiedAPIResponse<void>> {
    return this.request<void>({
      action: 'delete',
      entity_type: 'npc',
      entity_id: npcId
    })
  }

  async listNPCs(sessionId: SessionId, filters?: Record<string, any>): Promise<UnifiedAPIResponse<UnifiedNPC[]>> {
    return this.request<UnifiedNPC[]>({
      action: 'list',
      entity_type: 'npc',
      data: { session_id: sessionId, filters }
    })
  }

  /**
   * Event-specific API methods
   */
  async createEvent(eventData: Partial<UnifiedEvent>): Promise<UnifiedAPIResponse<UnifiedEvent>> {
    return this.request<UnifiedEvent>({
      action: 'create',
      entity_type: 'event',
      data: eventData
    })
  }

  async getEvent(eventId: EventId): Promise<UnifiedAPIResponse<UnifiedEvent>> {
    return this.request<UnifiedEvent>({
      action: 'get',
      entity_type: 'event',
      entity_id: eventId
    })
  }

  async updateEvent(eventId: EventId, updates: Partial<UnifiedEvent>): Promise<UnifiedAPIResponse<UnifiedEvent>> {
    return this.request<UnifiedEvent>({
      action: 'update',
      entity_type: 'event',
      entity_id: eventId,
      data: updates
    })
  }

  async deleteEvent(eventId: EventId): Promise<UnifiedAPIResponse<void>> {
    return this.request<void>({
      action: 'delete',
      entity_type: 'event',
      entity_id: eventId
    })
  }

  async listEvents(sessionId: SessionId, filters?: Record<string, any>): Promise<UnifiedAPIResponse<UnifiedEvent[]>> {
    return this.request<UnifiedEvent[]>({
      action: 'list',
      entity_type: 'event',
      data: { session_id: sessionId, filters }
    })
  }

  /**
   * Environment-specific API methods
   */
  async getEnvironment(sessionId: SessionId): Promise<UnifiedAPIResponse<UnifiedEnvironmentalState>> {
    return this.request<UnifiedEnvironmentalState>({
      action: 'get',
      entity_type: 'environment',
      data: { session_id: sessionId }
    })
  }

  async updateEnvironment(
    sessionId: SessionId, 
    updates: Partial<UnifiedEnvironmentalState>
  ): Promise<UnifiedAPIResponse<UnifiedEnvironmentalState>> {
    return this.request<UnifiedEnvironmentalState>({
      action: 'update',
      entity_type: 'environment',
      data: { session_id: sessionId, ...updates }
    })
  }

  /**
   * Relationship-specific API methods
   */
  async updateRelationship(
    npcAId: NPCId, 
    npcBId: NPCId, 
    relationshipData: Record<string, any>
  ): Promise<UnifiedAPIResponse<void>> {
    return this.request<void>({
      action: 'update',
      entity_type: 'relationship',
      data: { npc_a_id: npcAId, npc_b_id: npcBId, ...relationshipData }
    })
  }

  async createRelationship(
    npcAId: NPCId,
    npcBId: NPCId,
    relationshipData: Record<string, any>
  ): Promise<UnifiedAPIResponse<void>> {
    return this.request<void>({
      action: 'create',
      entity_type: 'relationship',
      data: { npc_a_id: npcAId, npc_b_id: npcBId, ...relationshipData }
    })
  }

  async getRelationship(npcAId: NPCId, npcBId: NPCId): Promise<UnifiedAPIResponse<Record<string, any>>> {
    return this.request<Record<string, any>>({
      action: 'get',
      entity_type: 'relationship',
      data: { npc_a_id: npcAId, npc_b_id: npcBId }
    })
  }

  async deleteRelationship(npcAId: NPCId, npcBId: NPCId): Promise<UnifiedAPIResponse<void>> {
    return this.request<void>({
      action: 'delete',
      entity_type: 'relationship',
      data: { npc_a_id: npcAId, npc_b_id: npcBId }
    })
  }

  async getRelationships(npcId: NPCId): Promise<UnifiedAPIResponse<Record<string, any>[]>> {
    return this.request<Record<string, any>[]>({
      action: 'list',
      entity_type: 'relationship',
      data: { npc_id: npcId }
    })
  }

  /**
   * Batch operations
   */
  async batchRequest(requests: UnifiedAPIRequest[]): Promise<UnifiedAPIResponse[]> {
    const results = await Promise.allSettled(
      requests.map(request => this.request(request))
    )
    
    return results.map(result => 
      result.status === 'fulfilled' 
        ? result.value 
        : {
            success: false,
            error: {
              code: 'BATCH_REQUEST_FAILED',
              message: result.reason instanceof Error ? result.reason.message : 'Unknown error'
            }
          }
    )
  }

  /**
   * Queue requests for batch processing
   */
  async queueRequest<T = any>(request: UnifiedAPIRequest): Promise<UnifiedAPIResponse<T>> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({ request, resolve, reject })
      
      if (!this.isProcessingQueue) {
        setTimeout(() => this.processRequestQueue(), 0)
      }
    })
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear()
    console.log(this.t('console.apiCacheCleared'))
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    size: number
    hit_rate: number
    entries: Array<{ key: string; size: number; expires_in: number }>
  } {
    const now = Date.now()
    const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
      key,
      size: JSON.stringify(entry.data).length,
      expires_in: Math.max(0, entry.expires_at - now)
    }))
    
    return {
      size: this.cache.size,
      hit_rate: 0, // Would track this in a real implementation
      entries
    }
  }

  // Private helper methods

  private async makeRequest<T = any>(
    request: UnifiedAPIRequest, 
    options: RequestOptions = {}
  ): Promise<UnifiedAPIResponse<T>> {
    const url = this.buildURL(request)
    const fetchOptions = this.buildFetchOptions(request, options)
    
    let lastError: Error | null = null
    
    for (let attempt = 1; attempt <= this.config.retry_attempts; attempt++) {
      try {
        const response = await fetch(url, fetchOptions)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const data = await response.json()
        return data
        
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error')
        
        if (attempt < this.config.retry_attempts && options.retry !== false) {
          await this.delay(this.config.retry_delay * attempt)
          continue
        }
        
        break
      }
    }
    
    throw lastError
  }

  private buildURL(request: UnifiedAPIRequest): string {
    const { entity_type, entity_id, action } = request
    
    let path = `${this.config.base_url}/${entity_type}`
    
    if (entity_id && (action === 'get' || action === 'update' || action === 'delete')) {
      path += `/${entity_id}`
    }
    
    if (action !== 'get' && action !== 'list') {
      path += `/${action}`
    }
    
    return path
  }

  private buildFetchOptions(request: UnifiedAPIRequest, options: RequestOptions): RequestInit {
    const method = this.getHTTPMethod(request.action)
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers
    }
    
    const fetchOptions: RequestInit = {
      method,
      headers,
      signal: options.signal
    }
    
    if (method !== 'GET' && request.data) {
      fetchOptions.body = JSON.stringify(request.data)
    }
    
    return fetchOptions
  }

  private getHTTPMethod(action: string): string {
    switch (action) {
      case 'create': return 'POST'
      case 'update': return 'PUT'
      case 'delete': return 'DELETE'
      case 'get':
      case 'list':
      default: return 'GET'
    }
  }

  private getCacheKey(request: UnifiedAPIRequest): string {
    return `${request.entity_type}:${request.action}:${request.entity_id || 'all'}:${JSON.stringify(request.data || {})}`
  }

  private getCachedResponse(request: UnifiedAPIRequest): UnifiedAPIResponse | null {
    if (!this.config.cache_enabled) return null
    
    const key = this.getCacheKey(request)
    const entry = this.cache.get(key)
    
    if (!entry) return null
    
    if (Date.now() > entry.expires_at) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data
  }

  private setCachedResponse(request: UnifiedAPIRequest, response: UnifiedAPIResponse): void {
    if (!this.config.cache_enabled || !response.success) return
    
    const key = this.getCacheKey(request)
    const entry: CacheEntry = {
      data: response,
      timestamp: Date.now(),
      expires_at: Date.now() + this.config.cache_duration
    }
    
    this.cache.set(key, entry)
  }

  private cleanupCache(): void {
    const now = Date.now()
    const expiredKeys: string[] = []
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expires_at) {
        expiredKeys.push(key)
      }
    }
    
    expiredKeys.forEach(key => this.cache.delete(key))
    
    if (expiredKeys.length > 0 && this.config.debug_mode) {
      console.log(this.t('console.apiCacheCleanup', { expired: expiredKeys.length }))
    }
  }

  private async processRequestQueue(): Promise<void> {
    if (this.isProcessingQueue || this.requestQueue.length === 0) return
    
    this.isProcessingQueue = true
    
    try {
      const batch = this.requestQueue.splice(0, 10) // Process up to 10 requests at once
      
      const results = await Promise.allSettled(
        batch.map(({ request }) => this.makeRequest(request))
      )
      
      results.forEach((result, index) => {
        const { resolve, reject } = batch[index]
        
        if (result.status === 'fulfilled') {
          resolve(result.value)
        } else {
          reject(result.reason)
        }
      })
      
    } finally {
      this.isProcessingQueue = false
      
      // Process remaining requests if any
      if (this.requestQueue.length > 0) {
        setTimeout(() => this.processRequestQueue(), 100)
      }
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
