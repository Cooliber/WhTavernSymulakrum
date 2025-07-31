// =====================================================
// OPTYMALIZATOR WYDAJNOŚCI TAWERNY
// Warhammer Fantasy GM Assistant - Performance Optimizer
// =====================================================

import { ref, computed, watch, nextTick } from 'vue'

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number // Time to live w milisekundach
}

interface PerformanceMetrics {
  renderTime: number
  apiCalls: number
  cacheHits: number
  cacheMisses: number
  memoryUsage: number
  lastUpdate: number
}

export class TavernPerformanceOptimizer {
  private cache = new Map<string, CacheEntry<any>>()
  private metrics = ref<PerformanceMetrics>({
    renderTime: 0,
    apiCalls: 0,
    cacheHits: 0,
    cacheMisses: 0,
    memoryUsage: 0,
    lastUpdate: Date.now()
  })

  // Domyślne TTL dla różnych typów danych (w milisekundach)
  private defaultTTL = {
    npc: 5 * 60 * 1000,      // 5 minut
    rumors: 2 * 60 * 1000,   // 2 minuty
    events: 1 * 60 * 1000,   // 1 minuta
    atmosphere: 30 * 1000,   // 30 sekund
    dialogue: 10 * 60 * 1000 // 10 minut
  }

  // Cache z TTL
  setCache<T>(key: string, data: T, ttl?: number): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.defaultTTL.npc
    }
    
    this.cache.set(key, entry)
    this.updateMemoryUsage()
  }

  getCache<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      this.metrics.value.cacheMisses++
      return null
    }

    // Sprawdź czy cache nie wygasł
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key)
      this.metrics.value.cacheMisses++
      return null
    }

    this.metrics.value.cacheHits++
    return entry.data as T
  }

  // Czyszczenie wygasłych wpisów cache
  cleanExpiredCache(): void {
    const now = Date.now()
    const keysToDelete: string[] = []

    this.cache.forEach((entry, key) => {
      if (now - entry.timestamp > entry.ttl) {
        keysToDelete.push(key)
      }
    })

    keysToDelete.forEach(key => this.cache.delete(key))
    this.updateMemoryUsage()
  }

  // Aktualizacja użycia pamięci
  private updateMemoryUsage(): void {
    // Przybliżone obliczenie rozmiaru cache
    let size = 0
    this.cache.forEach((entry) => {
      size += JSON.stringify(entry).length
    })
    this.metrics.value.memoryUsage = size
  }

  // Debounce dla funkcji
  debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: NodeJS.Timeout
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func(...args), delay)
    }
  }

  // Throttle dla funkcji
  throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let lastCall = 0
    
    return (...args: Parameters<T>) => {
      const now = Date.now()
      if (now - lastCall >= delay) {
        lastCall = now
        func(...args)
      }
    }
  }

  // Lazy loading dla komponentów
  createLazyLoader<T>(
    loader: () => Promise<T>,
    fallback?: T
  ): {
    data: any
    loading: any
    error: any
    load: () => Promise<void>
  } {
    const data = ref<T | undefined>(fallback)
    const loading = ref(false)
    const error = ref<Error | null>(null)

    const load = async () => {
      if (loading.value) return

      loading.value = true
      error.value = null

      try {
        data.value = await loader()
      } catch (err) {
        error.value = err instanceof Error ? err : new Error('Unknown error')
      } finally {
        loading.value = false
      }
    }

    return {
      data: computed(() => data.value),
      loading: computed(() => loading.value),
      error: computed(() => error.value),
      load
    }
  }

  // Batching API calls
  private batchQueue = new Map<string, {
    requests: Array<{ resolve: Function, reject: Function, params: any }>
    timer: NodeJS.Timeout
  }>()

  batchApiCall<T>(
    key: string,
    apiCall: (params: any[]) => Promise<T[]>,
    params: any,
    delay: number = 100
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!this.batchQueue.has(key)) {
        this.batchQueue.set(key, {
          requests: [],
          timer: setTimeout(() => this.executeBatch(key, apiCall), delay)
        })
      }

      const batch = this.batchQueue.get(key)!
      batch.requests.push({ resolve, reject, params })
    })
  }

  private async executeBatch<T>(
    key: string,
    apiCall: (params: any[]) => Promise<T[]>
  ): Promise<void> {
    const batch = this.batchQueue.get(key)
    if (!batch) return

    this.batchQueue.delete(key)

    try {
      const allParams = batch.requests.map(req => req.params)
      const results = await apiCall(allParams)
      
      batch.requests.forEach((req, index) => {
        req.resolve(results[index])
      })

      this.metrics.value.apiCalls++
    } catch (error) {
      batch.requests.forEach(req => req.reject(error))
    }
  }

  // Virtual scrolling helper
  createVirtualScroller<T>(
    items: T[],
    itemHeight: number,
    containerHeight: number
  ) {
    const scrollTop = ref(0)
    
    const visibleRange = computed(() => {
      const start = Math.floor(scrollTop.value / itemHeight)
      const visibleCount = Math.ceil(containerHeight / itemHeight)
      const end = Math.min(start + visibleCount + 2, items.length) // +2 dla bufora
      
      return { start, end }
    })

    const visibleItems = computed(() => {
      const { start, end } = visibleRange.value
      return items.slice(start, end).map((item, index) => ({
        item,
        index: start + index,
        top: (start + index) * itemHeight
      }))
    })

    const totalHeight = computed(() => items.length * itemHeight)

    const updateScrollTop = (newScrollTop: number) => {
      scrollTop.value = newScrollTop
    }

    return {
      visibleItems,
      totalHeight,
      updateScrollTop,
      visibleRange
    }
  }

  // Preloading zasobów
  preloadResources(urls: string[]): Promise<void[]> {
    const promises = urls.map(url => {
      return new Promise<void>((resolve, reject) => {
        if (url.endsWith('.mp3') || url.endsWith('.wav')) {
          // Preload audio
          const audio = new Audio(url)
          audio.addEventListener('canplaythrough', () => resolve())
          audio.addEventListener('error', reject)
          audio.load()
        } else if (url.endsWith('.jpg') || url.endsWith('.png') || url.endsWith('.webp')) {
          // Preload image
          const img = new Image()
          img.onload = () => resolve()
          img.onerror = reject
          img.src = url
        } else {
          // Preload other resources
          fetch(url)
            .then(() => resolve())
            .catch(reject)
        }
      })
    })

    return Promise.all(promises)
  }

  // Monitoring wydajności
  measureRenderTime<T>(operation: () => T): T {
    const start = performance.now()
    const result = operation()
    const end = performance.now()
    
    this.metrics.value.renderTime = end - start
    this.metrics.value.lastUpdate = Date.now()
    
    return result
  }

  // Async measurement
  async measureAsyncRenderTime<T>(operation: () => Promise<T>): Promise<T> {
    const start = performance.now()
    const result = await operation()
    const end = performance.now()
    
    this.metrics.value.renderTime = end - start
    this.metrics.value.lastUpdate = Date.now()
    
    return result
  }

  // Memory cleanup
  cleanup(): void {
    this.cache.clear()
    this.batchQueue.forEach(batch => clearTimeout(batch.timer))
    this.batchQueue.clear()
    this.updateMemoryUsage()
  }

  // Automatyczne czyszczenie co 5 minut
  startAutoCleanup(): void {
    setInterval(() => {
      this.cleanExpiredCache()
    }, 5 * 60 * 1000)
  }

  // Gettery dla metryk
  getMetrics() {
    return computed(() => this.metrics.value)
  }

  getCacheStats() {
    return computed(() => ({
      size: this.cache.size,
      memoryUsage: this.metrics.value.memoryUsage,
      hitRate: this.metrics.value.cacheHits / (this.metrics.value.cacheHits + this.metrics.value.cacheMisses) * 100 || 0
    }))
  }

  // Reset metryk
  resetMetrics(): void {
    this.metrics.value = {
      renderTime: 0,
      apiCalls: 0,
      cacheHits: 0,
      cacheMisses: 0,
      memoryUsage: this.metrics.value.memoryUsage,
      lastUpdate: Date.now()
    }
  }
}

// Singleton instance
export const tavernOptimizer = new TavernPerformanceOptimizer()

// Composable dla łatwego użycia
export const useTavernPerformance = () => {
  return {
    // Cache methods
    setCache: tavernOptimizer.setCache.bind(tavernOptimizer),
    getCache: tavernOptimizer.getCache.bind(tavernOptimizer),
    
    // Utility methods
    debounce: tavernOptimizer.debounce.bind(tavernOptimizer),
    throttle: tavernOptimizer.throttle.bind(tavernOptimizer),
    
    // Lazy loading
    createLazyLoader: tavernOptimizer.createLazyLoader.bind(tavernOptimizer),
    
    // Batching
    batchApiCall: tavernOptimizer.batchApiCall.bind(tavernOptimizer),
    
    // Virtual scrolling
    createVirtualScroller: tavernOptimizer.createVirtualScroller.bind(tavernOptimizer),
    
    // Preloading
    preloadResources: tavernOptimizer.preloadResources.bind(tavernOptimizer),
    
    // Performance measurement
    measureRenderTime: tavernOptimizer.measureRenderTime.bind(tavernOptimizer),
    measureAsyncRenderTime: tavernOptimizer.measureAsyncRenderTime.bind(tavernOptimizer),
    
    // Metrics
    metrics: tavernOptimizer.getMetrics(),
    cacheStats: tavernOptimizer.getCacheStats(),
    
    // Cleanup
    cleanup: tavernOptimizer.cleanup.bind(tavernOptimizer),
    resetMetrics: tavernOptimizer.resetMetrics.bind(tavernOptimizer)
  }
}
