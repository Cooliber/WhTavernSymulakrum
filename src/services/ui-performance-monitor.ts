// UI Performance Monitor - Real-time Interface Performance Tracking
import { ref, reactive, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'

export interface ComponentPerformanceMetrics {
  component_name: string
  render_times: number[]
  memory_usage: number[]
  dom_nodes: number
  event_listeners: number
  update_frequency: number
  last_render_time: number
  average_render_time: number
  peak_memory_usage: number
  performance_score: number
  warnings: string[]
}

export interface UIPerformanceReport {
  overall_score: number
  total_components: number
  slow_components: number
  memory_intensive_components: number
  recommendations: string[]
  component_metrics: ComponentPerformanceMetrics[]
  system_metrics: {
    total_memory_usage: number
    total_dom_nodes: number
    total_event_listeners: number
    fps: number
    page_load_time: number
  }
}

export interface PerformanceThresholds {
  max_render_time: number
  max_memory_usage: number
  max_dom_nodes: number
  max_event_listeners: number
  min_fps: number
  warning_threshold: number
  critical_threshold: number
}

export class UIPerformanceMonitor {
  private t = useI18n().t
  private componentMetrics = new Map<string, ComponentPerformanceMetrics>()
  private performanceObserver: PerformanceObserver | null = null
  private memoryMonitorInterval: NodeJS.Timeout | null = null
  private fpsMonitorInterval: NodeJS.Timeout | null = null
  private isMonitoring = false

  // Performance thresholds
  private thresholds: PerformanceThresholds = {
    max_render_time: 16, // 60 FPS target
    max_memory_usage: 100, // MB
    max_dom_nodes: 5000,
    max_event_listeners: 1000,
    min_fps: 30,
    warning_threshold: 70,
    critical_threshold: 90
  }

  // Real-time metrics
  public readonly metrics = reactive({
    fps: 60,
    memory_usage: 0,
    dom_nodes: 0,
    event_listeners: 0,
    active_components: 0,
    performance_score: 100,
    warnings: [] as string[]
  })

  // FPS tracking
  private fpsHistory: number[] = []
  private lastFrameTime = 0
  private frameCount = 0

  constructor(customThresholds?: Partial<PerformanceThresholds>) {
    if (customThresholds) {
      this.thresholds = { ...this.thresholds, ...customThresholds }
    }
  }

  /**
   * Start performance monitoring
   */
  startMonitoring(): void {
    if (this.isMonitoring) return

    console.log(this.t('console.uiPerformanceMonitorStarted'))
    
    this.isMonitoring = true
    this.setupPerformanceObserver()
    this.startMemoryMonitoring()
    this.startFPSMonitoring()
    this.startDOMMonitoring()
  }

  /**
   * Stop performance monitoring
   */
  stopMonitoring(): void {
    if (!this.isMonitoring) return

    console.log(this.t('console.uiPerformanceMonitorStopped'))
    
    this.isMonitoring = false
    
    if (this.performanceObserver) {
      this.performanceObserver.disconnect()
      this.performanceObserver = null
    }
    
    if (this.memoryMonitorInterval) {
      clearInterval(this.memoryMonitorInterval)
      this.memoryMonitorInterval = null
    }
    
    if (this.fpsMonitorInterval) {
      clearInterval(this.fpsMonitorInterval)
      this.fpsMonitorInterval = null
    }
  }

  /**
   * Register a component for performance tracking
   */
  registerComponent(componentName: string): void {
    if (!this.componentMetrics.has(componentName)) {
      this.componentMetrics.set(componentName, {
        component_name: componentName,
        render_times: [],
        memory_usage: [],
        dom_nodes: 0,
        event_listeners: 0,
        update_frequency: 0,
        last_render_time: 0,
        average_render_time: 0,
        peak_memory_usage: 0,
        performance_score: 100,
        warnings: []
      })
      
      this.metrics.active_components = this.componentMetrics.size
      
      console.log(this.t('console.componentRegisteredForMonitoring', { componentName }))
    }
  }

  /**
   * Unregister a component from performance tracking
   */
  unregisterComponent(componentName: string): void {
    if (this.componentMetrics.has(componentName)) {
      this.componentMetrics.delete(componentName)
      this.metrics.active_components = this.componentMetrics.size
      
      console.log(this.t('console.componentUnregisteredFromMonitoring', { componentName }))
    }
  }

  /**
   * Record a render time for a component
   */
  recordRenderTime(componentName: string, renderTime: number): void {
    const metrics = this.componentMetrics.get(componentName)
    if (!metrics) return

    metrics.render_times.push(renderTime)
    metrics.last_render_time = renderTime
    
    // Keep only recent render times (last 50)
    if (metrics.render_times.length > 50) {
      metrics.render_times = metrics.render_times.slice(-50)
    }
    
    // Calculate average
    metrics.average_render_time = 
      metrics.render_times.reduce((sum, time) => sum + time, 0) / metrics.render_times.length
    
    // Update performance score
    this.updateComponentPerformanceScore(componentName)
    
    // Check for warnings
    this.checkRenderTimeWarnings(componentName, renderTime)
  }

  /**
   * Record memory usage for a component
   */
  recordMemoryUsage(componentName: string, memoryUsage: number): void {
    const metrics = this.componentMetrics.get(componentName)
    if (!metrics) return

    metrics.memory_usage.push(memoryUsage)
    
    // Keep only recent memory measurements (last 20)
    if (metrics.memory_usage.length > 20) {
      metrics.memory_usage = metrics.memory_usage.slice(-20)
    }
    
    // Update peak memory usage
    metrics.peak_memory_usage = Math.max(metrics.peak_memory_usage, memoryUsage)
    
    // Update performance score
    this.updateComponentPerformanceScore(componentName)
    
    // Check for warnings
    this.checkMemoryWarnings(componentName, memoryUsage)
  }

  /**
   * Update DOM node count for a component
   */
  updateDOMNodeCount(componentName: string, nodeCount: number): void {
    const metrics = this.componentMetrics.get(componentName)
    if (!metrics) return

    metrics.dom_nodes = nodeCount
    
    // Update global DOM node count
    this.metrics.dom_nodes = Array.from(this.componentMetrics.values())
      .reduce((sum, m) => sum + m.dom_nodes, 0)
    
    // Update performance score
    this.updateComponentPerformanceScore(componentName)
    
    // Check for warnings
    this.checkDOMWarnings(componentName, nodeCount)
  }

  /**
   * Update event listener count for a component
   */
  updateEventListenerCount(componentName: string, listenerCount: number): void {
    const metrics = this.componentMetrics.get(componentName)
    if (!metrics) return

    metrics.event_listeners = listenerCount
    
    // Update global event listener count
    this.metrics.event_listeners = Array.from(this.componentMetrics.values())
      .reduce((sum, m) => sum + m.event_listeners, 0)
    
    // Update performance score
    this.updateComponentPerformanceScore(componentName)
    
    // Check for warnings
    this.checkEventListenerWarnings(componentName, listenerCount)
  }

  /**
   * Get performance report for all components
   */
  getPerformanceReport(): UIPerformanceReport {
    const componentMetrics = Array.from(this.componentMetrics.values())
    
    const slowComponents = componentMetrics.filter(m => 
      m.average_render_time > this.thresholds.max_render_time).length
    
    const memoryIntensiveComponents = componentMetrics.filter(m => 
      m.peak_memory_usage > this.thresholds.max_memory_usage).length
    
    const overallScore = this.calculateOverallPerformanceScore()
    const recommendations = this.generateRecommendations()
    
    return {
      overall_score: overallScore,
      total_components: componentMetrics.length,
      slow_components: slowComponents,
      memory_intensive_components: memoryIntensiveComponents,
      recommendations,
      component_metrics: componentMetrics,
      system_metrics: {
        total_memory_usage: this.metrics.memory_usage,
        total_dom_nodes: this.metrics.dom_nodes,
        total_event_listeners: this.metrics.event_listeners,
        fps: this.metrics.fps,
        page_load_time: this.getPageLoadTime()
      }
    }
  }

  /**
   * Get performance metrics for a specific component
   */
  getComponentMetrics(componentName: string): ComponentPerformanceMetrics | null {
    return this.componentMetrics.get(componentName) || null
  }

  /**
   * Clear performance data for all components
   */
  clearPerformanceData(): void {
    for (const metrics of this.componentMetrics.values()) {
      metrics.render_times = []
      metrics.memory_usage = []
      metrics.warnings = []
    }
    
    this.fpsHistory = []
    this.metrics.warnings = []
    
    console.log(this.t('console.performanceDataCleared'))
  }

  // Private methods

  private setupPerformanceObserver(): void {
    if (!('PerformanceObserver' in window)) {
      console.warn('PerformanceObserver not supported')
      return
    }

    this.performanceObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      
      for (const entry of entries) {
        if (entry.entryType === 'measure') {
          // Handle custom performance measures
          this.handlePerformanceMeasure(entry)
        } else if (entry.entryType === 'navigation') {
          // Handle navigation timing
          this.handleNavigationTiming(entry as PerformanceNavigationTiming)
        }
      }
    })
    
    try {
      this.performanceObserver.observe({ entryTypes: ['measure', 'navigation'] })
    } catch (error) {
      console.warn('Failed to observe performance entries:', error)
    }
  }

  private startMemoryMonitoring(): void {
    this.memoryMonitorInterval = setInterval(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory
        this.metrics.memory_usage = Math.round(memory.usedJSHeapSize / 1024 / 1024) // MB
        
        // Check for memory warnings
        if (this.metrics.memory_usage > this.thresholds.max_memory_usage) {
          this.addWarning(`Wysokie użycie pamięci: ${this.metrics.memory_usage}MB`)
        }
      }
    }, 1000) // Check every second
  }

  private startFPSMonitoring(): void {
    let lastTime = performance.now()
    let frameCount = 0
    
    const measureFPS = (currentTime: number) => {
      frameCount++
      
      if (currentTime - lastTime >= 1000) {
        this.metrics.fps = Math.round((frameCount * 1000) / (currentTime - lastTime))
        this.fpsHistory.push(this.metrics.fps)
        
        // Keep only recent FPS measurements (last 60)
        if (this.fpsHistory.length > 60) {
          this.fpsHistory = this.fpsHistory.slice(-60)
        }
        
        // Check for FPS warnings
        if (this.metrics.fps < this.thresholds.min_fps) {
          this.addWarning(`Niska częstotliwość klatek: ${this.metrics.fps} FPS`)
        }
        
        frameCount = 0
        lastTime = currentTime
      }
      
      if (this.isMonitoring) {
        requestAnimationFrame(measureFPS)
      }
    }
    
    requestAnimationFrame(measureFPS)
  }

  private startDOMMonitoring(): void {
    // Monitor DOM changes
    const observer = new MutationObserver(() => {
      this.metrics.dom_nodes = document.querySelectorAll('*').length
    })
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    })
  }

  private handlePerformanceMeasure(entry: PerformanceEntry): void {
    // Handle custom performance measures
    if (entry.name.startsWith('component-render-')) {
      const componentName = entry.name.replace('component-render-', '')
      this.recordRenderTime(componentName, entry.duration)
    }
  }

  private handleNavigationTiming(entry: PerformanceNavigationTiming): void {
    // Handle navigation timing for page load performance
    const loadTime = entry.loadEventEnd - entry.navigationStart
    console.log(this.t('console.pageLoadTime', { loadTime }))
  }

  private updateComponentPerformanceScore(componentName: string): void {
    const metrics = this.componentMetrics.get(componentName)
    if (!metrics) return

    let score = 100
    
    // Render time penalty
    if (metrics.average_render_time > this.thresholds.max_render_time) {
      const penalty = Math.min(50, (metrics.average_render_time / this.thresholds.max_render_time - 1) * 100)
      score -= penalty
    }
    
    // Memory usage penalty
    if (metrics.peak_memory_usage > this.thresholds.max_memory_usage) {
      const penalty = Math.min(30, (metrics.peak_memory_usage / this.thresholds.max_memory_usage - 1) * 50)
      score -= penalty
    }
    
    // DOM nodes penalty
    if (metrics.dom_nodes > this.thresholds.max_dom_nodes) {
      const penalty = Math.min(20, (metrics.dom_nodes / this.thresholds.max_dom_nodes - 1) * 30)
      score -= penalty
    }
    
    metrics.performance_score = Math.max(0, Math.round(score))
    
    // Update overall performance score
    this.updateOverallPerformanceScore()
  }

  private updateOverallPerformanceScore(): void {
    const componentScores = Array.from(this.componentMetrics.values())
      .map(m => m.performance_score)
    
    if (componentScores.length > 0) {
      this.metrics.performance_score = Math.round(
        componentScores.reduce((sum, score) => sum + score, 0) / componentScores.length
      )
    }
  }

  private calculateOverallPerformanceScore(): number {
    return this.metrics.performance_score
  }

  private generateRecommendations(): string[] {
    const recommendations: string[] = []
    
    // FPS recommendations
    if (this.metrics.fps < this.thresholds.min_fps) {
      recommendations.push(`Optymalizuj renderowanie - FPS: ${this.metrics.fps}`)
    }
    
    // Memory recommendations
    if (this.metrics.memory_usage > this.thresholds.max_memory_usage) {
      recommendations.push(`Zmniejsz użycie pamięci - obecnie: ${this.metrics.memory_usage}MB`)
    }
    
    // DOM recommendations
    if (this.metrics.dom_nodes > this.thresholds.max_dom_nodes) {
      recommendations.push(`Zmniejsz liczbę węzłów DOM - obecnie: ${this.metrics.dom_nodes}`)
    }
    
    // Component-specific recommendations
    for (const metrics of this.componentMetrics.values()) {
      if (metrics.average_render_time > this.thresholds.max_render_time) {
        recommendations.push(`Optymalizuj komponent ${metrics.component_name} - czas renderowania: ${metrics.average_render_time.toFixed(2)}ms`)
      }
    }
    
    return recommendations
  }

  private checkRenderTimeWarnings(componentName: string, renderTime: number): void {
    if (renderTime > this.thresholds.max_render_time * 2) {
      this.addComponentWarning(componentName, `Bardzo wolne renderowanie: ${renderTime.toFixed(2)}ms`)
    } else if (renderTime > this.thresholds.max_render_time) {
      this.addComponentWarning(componentName, `Wolne renderowanie: ${renderTime.toFixed(2)}ms`)
    }
  }

  private checkMemoryWarnings(componentName: string, memoryUsage: number): void {
    if (memoryUsage > this.thresholds.max_memory_usage) {
      this.addComponentWarning(componentName, `Wysokie użycie pamięci: ${memoryUsage}MB`)
    }
  }

  private checkDOMWarnings(componentName: string, nodeCount: number): void {
    if (nodeCount > this.thresholds.max_dom_nodes / 10) { // Per component threshold
      this.addComponentWarning(componentName, `Dużo węzłów DOM: ${nodeCount}`)
    }
  }

  private checkEventListenerWarnings(componentName: string, listenerCount: number): void {
    if (listenerCount > this.thresholds.max_event_listeners / 10) { // Per component threshold
      this.addComponentWarning(componentName, `Dużo event listenerów: ${listenerCount}`)
    }
  }

  private addComponentWarning(componentName: string, warning: string): void {
    const metrics = this.componentMetrics.get(componentName)
    if (!metrics) return

    const warningWithTimestamp = `${new Date().toLocaleTimeString()}: ${warning}`
    metrics.warnings.push(warningWithTimestamp)
    
    // Keep only recent warnings (last 5)
    if (metrics.warnings.length > 5) {
      metrics.warnings = metrics.warnings.slice(-5)
    }
  }

  private addWarning(warning: string): void {
    const warningWithTimestamp = `${new Date().toLocaleTimeString()}: ${warning}`
    this.metrics.warnings.push(warningWithTimestamp)
    
    // Keep only recent warnings (last 10)
    if (this.metrics.warnings.length > 10) {
      this.metrics.warnings = this.metrics.warnings.slice(-10)
    }
  }

  private getPageLoadTime(): number {
    if ('navigation' in performance) {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      return navigation ? navigation.loadEventEnd - navigation.navigationStart : 0
    }
    return 0
  }
}
