import { ref, reactive } from 'vue'

interface CacheEntry {
  data: any
  timestamp: number
  ttl: number // Time to live in milliseconds
}

interface CacheStats {
  hits: number
  misses: number
  size: number
  maxSize: number
}

class TavernCache {
  private cache = new Map<string, CacheEntry>()
  private stats = reactive<CacheStats>({
    hits: 0,
    misses: 0,
    size: 0,
    maxSize: 1000
  })
  
  private defaultTTL = 5 * 60 * 1000 // 5 minutes
  private cleanupInterval: number | null = null

  constructor() {
    // Start cleanup interval
    this.startCleanup()
  }

  set(key: string, data: any, ttl?: number): void {
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL
    }

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.stats.maxSize) {
      this.evictOldest()
    }

    this.cache.set(key, entry)
    this.stats.size = this.cache.size
  }

  get(key: string): any | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      this.stats.misses++
      return null
    }

    // Check if entry has expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.stats.size = this.cache.size
      this.stats.misses++
      return null
    }

    this.stats.hits++
    return entry.data
  }

  has(key: string): boolean {
    const entry = this.cache.get(key)
    if (!entry) return false
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.stats.size = this.cache.size
      return false
    }
    
    return true
  }

  delete(key: string): boolean {
    const deleted = this.cache.delete(key)
    this.stats.size = this.cache.size
    return deleted
  }

  clear(): void {
    this.cache.clear()
    this.stats.size = 0
    this.stats.hits = 0
    this.stats.misses = 0
  }

  getStats(): CacheStats {
    return { ...this.stats }
  }

  getHitRate(): number {
    const total = this.stats.hits + this.stats.misses
    return total > 0 ? this.stats.hits / total : 0
  }

  private evictOldest(): void {
    let oldestKey: string | null = null
    let oldestTime = Date.now()

    for (const [key, entry] of this.cache.entries()) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
    }
  }

  private startCleanup(): void {
    // Clean up expired entries every 2 minutes
    this.cleanupInterval = window.setInterval(() => {
      this.cleanup()
    }, 2 * 60 * 1000)
  }

  private cleanup(): void {
    const now = Date.now()
    const keysToDelete: string[] = []

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        keysToDelete.push(key)
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key))
    this.stats.size = this.cache.size
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
    this.clear()
  }
}

// Global cache instance
const tavernCache = new TavernCache()

export function useTavernCache() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // NPC Response caching
  const getCachedResponse = (key: string): string | null => {
    try {
      return tavernCache.get(`npc-response:${key}`)
    } catch (err) {
      console.error('Cache get error:', err)
      return null
    }
  }

  const setCachedResponse = (key: string, response: string, ttl?: number): void => {
    try {
      tavernCache.set(`npc-response:${key}`, response, ttl)
    } catch (err) {
      console.error('Cache set error:', err)
    }
  }

  // NPC Data caching
  const getCachedNPC = (npcId: string): any | null => {
    return tavernCache.get(`npc-data:${npcId}`)
  }

  const setCachedNPC = (npcId: string, npcData: any, ttl?: number): void => {
    tavernCache.set(`npc-data:${npcId}`, npcData, ttl)
  }

  // Conversation Context caching
  const getCachedContext = (sessionId: string): any | null => {
    return tavernCache.get(`context:${sessionId}`)
  }

  const setCachedContext = (sessionId: string, context: any, ttl?: number): void => {
    tavernCache.set(`context:${sessionId}`, context, ttl)
  }

  // Memory caching for NPC interactions
  const getCachedMemory = (npcId: string, type: string): any[] | null => {
    return tavernCache.get(`memory:${npcId}:${type}`)
  }

  const setCachedMemory = (npcId: string, type: string, memories: any[], ttl?: number): void => {
    tavernCache.set(`memory:${npcId}:${type}`, memories, ttl)
  }

  // Batch operations
  const preloadNPCData = async (npcIds: string[]): Promise<void> => {
    isLoading.value = true
    error.value = null

    try {
      // This would typically fetch from Supabase
      // For now, we'll just mark as loaded
      npcIds.forEach(id => {
        if (!tavernCache.has(`npc-data:${id}`)) {
          // Placeholder for actual NPC data loading
          setCachedNPC(id, { id, loaded: true })
        }
      })
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to preload NPC data'
    } finally {
      isLoading.value = false
    }
  }

  // Cache management
  const clearCache = (): void => {
    tavernCache.clear()
  }

  const clearNPCCache = (npcId?: string): void => {
    if (npcId) {
      tavernCache.delete(`npc-data:${npcId}`)
      tavernCache.delete(`npc-response:${npcId}`)
      // Clear all memory entries for this NPC
      const keys = Array.from(tavernCache['cache'].keys())
      keys.forEach(key => {
        if (key.startsWith(`memory:${npcId}:`)) {
          tavernCache.delete(key)
        }
      })
    } else {
      // Clear all NPC-related cache
      const keys = Array.from(tavernCache['cache'].keys())
      keys.forEach(key => {
        if (key.startsWith('npc-') || key.startsWith('memory:')) {
          tavernCache.delete(key)
        }
      })
    }
  }

  const getCacheStats = () => {
    return tavernCache.getStats()
  }

  const getCacheHitRate = () => {
    return tavernCache.getHitRate()
  }

  // Optimized key generation
  const generateCacheKey = (prefix: string, ...parts: (string | number)[]): string => {
    return `${prefix}:${parts.join(':')}`
  }

  // Smart caching with fallback
  const getOrSet = async <T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl?: number
  ): Promise<T> => {
    const cached = tavernCache.get(key)
    if (cached !== null) {
      return cached
    }

    isLoading.value = true
    try {
      const data = await fetcher()
      tavernCache.set(key, data, ttl)
      return data
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch data'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    // Response caching
    getCachedResponse,
    setCachedResponse,
    
    // NPC data caching
    getCachedNPC,
    setCachedNPC,
    
    // Context caching
    getCachedContext,
    setCachedContext,
    
    // Memory caching
    getCachedMemory,
    setCachedMemory,
    
    // Batch operations
    preloadNPCData,
    
    // Cache management
    clearCache,
    clearNPCCache,
    getCacheStats,
    getCacheHitRate,
    
    // Utilities
    generateCacheKey,
    getOrSet,
    
    // State
    isLoading,
    error
  }
}

// Cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    tavernCache.destroy()
  })
}
