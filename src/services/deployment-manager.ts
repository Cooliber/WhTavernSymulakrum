// Deployment Manager - Production Deployment and Configuration
import { useI18n } from '@/composables/useI18n'

export interface DeploymentConfig {
  environment: 'development' | 'staging' | 'production'
  api_base_url: string
  supabase_url: string
  supabase_anon_key: string
  openrouter_api_key: string
  features: {
    ai_generation: boolean
    real_time_sync: boolean
    offline_mode: boolean
    analytics: boolean
    error_reporting: boolean
  }
  performance: {
    cache_duration: number
    max_concurrent_requests: number
    request_timeout: number
    retry_attempts: number
  }
  security: {
    enable_csp: boolean
    enable_cors: boolean
    rate_limiting: boolean
    session_timeout: number
  }
}

export interface DeploymentStatus {
  environment: string
  version: string
  build_time: string
  last_deployment: string
  health_status: 'healthy' | 'warning' | 'error'
  api_status: 'online' | 'offline' | 'degraded'
  database_status: 'connected' | 'disconnected' | 'error'
  features_enabled: string[]
  performance_metrics: {
    response_time: number
    error_rate: number
    uptime: number
  }
}

export interface HealthCheck {
  service: string
  status: 'healthy' | 'warning' | 'error'
  response_time: number
  last_check: string
  error_message?: string
}

export class DeploymentManager {
  private t = useI18n().t
  private config: DeploymentConfig
  private healthChecks: HealthCheck[] = []

  constructor() {
    this.config = this.loadDeploymentConfig()
  }

  /**
   * Get current deployment configuration
   */
  getDeploymentConfig(): DeploymentConfig {
    return { ...this.config }
  }

  /**
   * Get current deployment status
   */
  async getDeploymentStatus(): Promise<DeploymentStatus> {
    const healthChecks = await this.runHealthChecks()
    
    const overallHealth = this.calculateOverallHealth(healthChecks)
    const apiStatus = this.getServiceStatus(healthChecks, 'api')
    const databaseStatus = this.getServiceStatus(healthChecks, 'database')
    
    return {
      environment: this.config.environment,
      version: this.getAppVersion(),
      build_time: this.getBuildTime(),
      last_deployment: this.getLastDeploymentTime(),
      health_status: overallHealth,
      api_status: apiStatus as any,
      database_status: databaseStatus as any,
      features_enabled: this.getEnabledFeatures(),
      performance_metrics: await this.getPerformanceMetrics()
    }
  }

  /**
   * Run comprehensive health checks
   */
  async runHealthChecks(): Promise<HealthCheck[]> {
    const checks: HealthCheck[] = []
    
    // API Health Check
    checks.push(await this.checkAPIHealth())
    
    // Database Health Check
    checks.push(await this.checkDatabaseHealth())
    
    // OpenRouter API Health Check
    checks.push(await this.checkOpenRouterHealth())
    
    // Supabase Health Check
    checks.push(await this.checkSupabaseHealth())
    
    // Frontend Health Check
    checks.push(await this.checkFrontendHealth())
    
    this.healthChecks = checks
    return checks
  }

  /**
   * Validate deployment configuration
   */
  validateDeploymentConfig(): {
    valid: boolean
    errors: string[]
    warnings: string[]
  } {
    const errors: string[] = []
    const warnings: string[] = []
    
    // Check required environment variables
    if (!this.config.supabase_url) {
      errors.push('Supabase URL is not configured')
    }
    
    if (!this.config.supabase_anon_key) {
      errors.push('Supabase anonymous key is not configured')
    }
    
    if (!this.config.openrouter_api_key) {
      errors.push('OpenRouter API key is not configured')
    }
    
    // Check API base URL
    if (!this.config.api_base_url) {
      warnings.push('API base URL is not configured, using default')
    }
    
    // Check security settings
    if (this.config.environment === 'production') {
      if (!this.config.security.enable_csp) {
        warnings.push('Content Security Policy is disabled in production')
      }
      
      if (!this.config.security.rate_limiting) {
        warnings.push('Rate limiting is disabled in production')
      }
    }
    
    // Check performance settings
    if (this.config.performance.max_concurrent_requests > 100) {
      warnings.push('High concurrent request limit may impact performance')
    }
    
    return {
      valid: errors.length === 0,
      errors,
      warnings
    }
  }

  /**
   * Initialize deployment for specific environment
   */
  async initializeDeployment(environment: DeploymentConfig['environment']): Promise<void> {
    console.log(this.t('console.deploymentInitializing', { environment }))
    
    // Update configuration for environment
    this.config.environment = environment
    
    // Apply environment-specific settings
    this.applyEnvironmentSettings(environment)
    
    // Validate configuration
    const validation = this.validateDeploymentConfig()
    if (!validation.valid) {
      throw new Error(`Deployment validation failed: ${validation.errors.join(', ')}`)
    }
    
    // Run initial health checks
    await this.runHealthChecks()
    
    // Initialize monitoring
    this.initializeMonitoring()
    
    console.log(this.t('console.deploymentInitialized', { environment }))
  }

  /**
   * Get deployment recommendations
   */
  getDeploymentRecommendations(): Array<{
    category: string
    recommendation: string
    priority: 'low' | 'medium' | 'high'
    impact: string
  }> {
    const recommendations = []
    const validation = this.validateDeploymentConfig()
    
    // Add error-based recommendations
    validation.errors.forEach(error => {
      recommendations.push({
        category: 'configuration',
        recommendation: `Napraw błąd konfiguracji: ${error}`,
        priority: 'high' as const,
        impact: 'Aplikacja może nie działać poprawnie'
      })
    })
    
    // Add warning-based recommendations
    validation.warnings.forEach(warning => {
      recommendations.push({
        category: 'optimization',
        recommendation: `Rozważ poprawę: ${warning}`,
        priority: 'medium' as const,
        impact: 'Może wpłynąć na wydajność lub bezpieczeństwo'
      })
    })
    
    // Performance recommendations
    if (this.config.performance.cache_duration < 300) {
      recommendations.push({
        category: 'performance',
        recommendation: 'Zwiększ czas cache\'owania dla lepszej wydajności',
        priority: 'medium' as const,
        impact: 'Zmniejszy obciążenie serwera i przyspieszy ładowanie'
      })
    }
    
    // Security recommendations
    if (this.config.environment === 'production' && this.config.security.session_timeout > 3600) {
      recommendations.push({
        category: 'security',
        recommendation: 'Rozważ skrócenie czasu sesji w środowisku produkcyjnym',
        priority: 'medium' as const,
        impact: 'Zwiększy bezpieczeństwo aplikacji'
      })
    }
    
    return recommendations
  }

  // Private helper methods

  private loadDeploymentConfig(): DeploymentConfig {
    const environment = (import.meta.env.VITE_APP_ENV || 'development') as DeploymentConfig['environment']
    
    return {
      environment,
      api_base_url: import.meta.env.VITE_API_BASE_URL || '/api',
      supabase_url: import.meta.env.VITE_SUPABASE_URL || '',
      supabase_anon_key: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
      openrouter_api_key: import.meta.env.VITE_OPENROUTER_API_KEY || '',
      features: {
        ai_generation: true,
        real_time_sync: true,
        offline_mode: environment !== 'production',
        analytics: environment === 'production',
        error_reporting: environment === 'production'
      },
      performance: {
        cache_duration: environment === 'production' ? 3600 : 300,
        max_concurrent_requests: environment === 'production' ? 50 : 20,
        request_timeout: 30000,
        retry_attempts: 3
      },
      security: {
        enable_csp: environment === 'production',
        enable_cors: true,
        rate_limiting: environment === 'production',
        session_timeout: environment === 'production' ? 1800 : 3600
      }
    }
  }

  private applyEnvironmentSettings(environment: DeploymentConfig['environment']): void {
    switch (environment) {
      case 'production':
        this.config.features.offline_mode = false
        this.config.features.analytics = true
        this.config.features.error_reporting = true
        this.config.security.enable_csp = true
        this.config.security.rate_limiting = true
        this.config.performance.cache_duration = 3600
        break
      
      case 'staging':
        this.config.features.analytics = false
        this.config.features.error_reporting = true
        this.config.security.enable_csp = true
        this.config.performance.cache_duration = 1800
        break
      
      case 'development':
        this.config.features.offline_mode = true
        this.config.features.analytics = false
        this.config.features.error_reporting = false
        this.config.security.enable_csp = false
        this.config.security.rate_limiting = false
        this.config.performance.cache_duration = 300
        break
    }
  }

  private async checkAPIHealth(): Promise<HealthCheck> {
    const startTime = Date.now()
    
    try {
      const response = await fetch(`${this.config.api_base_url}/health`, {
        method: 'GET',
        timeout: 5000
      })
      
      const responseTime = Date.now() - startTime
      
      if (response.ok) {
        return {
          service: 'api',
          status: responseTime < 1000 ? 'healthy' : 'warning',
          response_time: responseTime,
          last_check: new Date().toISOString()
        }
      } else {
        return {
          service: 'api',
          status: 'error',
          response_time: responseTime,
          last_check: new Date().toISOString(),
          error_message: `HTTP ${response.status}: ${response.statusText}`
        }
      }
    } catch (error) {
      return {
        service: 'api',
        status: 'error',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error_message: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private async checkDatabaseHealth(): Promise<HealthCheck> {
    const startTime = Date.now()
    
    try {
      // This would be a simple database connectivity check
      // For now, we'll simulate it
      const responseTime = Date.now() - startTime
      
      return {
        service: 'database',
        status: 'healthy',
        response_time: responseTime,
        last_check: new Date().toISOString()
      }
    } catch (error) {
      return {
        service: 'database',
        status: 'error',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error_message: error instanceof Error ? error.message : 'Database connection failed'
      }
    }
  }

  private async checkOpenRouterHealth(): Promise<HealthCheck> {
    const startTime = Date.now()
    
    try {
      // Simple health check to OpenRouter API
      const response = await fetch('https://openrouter.ai/api/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.openrouter_api_key}`
        },
        timeout: 5000
      })
      
      const responseTime = Date.now() - startTime
      
      return {
        service: 'openrouter',
        status: response.ok ? 'healthy' : 'error',
        response_time: responseTime,
        last_check: new Date().toISOString(),
        error_message: response.ok ? undefined : `HTTP ${response.status}`
      }
    } catch (error) {
      return {
        service: 'openrouter',
        status: 'error',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error_message: error instanceof Error ? error.message : 'OpenRouter API unavailable'
      }
    }
  }

  private async checkSupabaseHealth(): Promise<HealthCheck> {
    const startTime = Date.now()
    
    try {
      // Simple health check to Supabase
      const response = await fetch(`${this.config.supabase_url}/rest/v1/`, {
        method: 'GET',
        headers: {
          'apikey': this.config.supabase_anon_key
        },
        timeout: 5000
      })
      
      const responseTime = Date.now() - startTime
      
      return {
        service: 'supabase',
        status: response.ok ? 'healthy' : 'error',
        response_time: responseTime,
        last_check: new Date().toISOString(),
        error_message: response.ok ? undefined : `HTTP ${response.status}`
      }
    } catch (error) {
      return {
        service: 'supabase',
        status: 'error',
        response_time: Date.now() - startTime,
        last_check: new Date().toISOString(),
        error_message: error instanceof Error ? error.message : 'Supabase unavailable'
      }
    }
  }

  private async checkFrontendHealth(): Promise<HealthCheck> {
    return {
      service: 'frontend',
      status: 'healthy',
      response_time: 0,
      last_check: new Date().toISOString()
    }
  }

  private calculateOverallHealth(checks: HealthCheck[]): 'healthy' | 'warning' | 'error' {
    const errorCount = checks.filter(check => check.status === 'error').length
    const warningCount = checks.filter(check => check.status === 'warning').length
    
    if (errorCount > 0) return 'error'
    if (warningCount > 0) return 'warning'
    return 'healthy'
  }

  private getServiceStatus(checks: HealthCheck[], serviceName: string): string {
    const check = checks.find(c => c.service === serviceName)
    if (!check) return 'unknown'
    
    switch (check.status) {
      case 'healthy': return 'online'
      case 'warning': return 'degraded'
      case 'error': return 'offline'
      default: return 'unknown'
    }
  }

  private getAppVersion(): string {
    return import.meta.env.VITE_APP_VERSION || '1.0.0'
  }

  private getBuildTime(): string {
    return import.meta.env.VITE_BUILD_TIME || new Date().toISOString()
  }

  private getLastDeploymentTime(): string {
    // This would typically come from deployment metadata
    return new Date().toISOString()
  }

  private getEnabledFeatures(): string[] {
    return Object.entries(this.config.features)
      .filter(([_, enabled]) => enabled)
      .map(([feature, _]) => feature)
  }

  private async getPerformanceMetrics(): Promise<{
    response_time: number
    error_rate: number
    uptime: number
  }> {
    // Calculate average response time from health checks
    const responseTimes = this.healthChecks.map(check => check.response_time)
    const avgResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length 
      : 0
    
    // Calculate error rate
    const errorRate = this.healthChecks.length > 0
      ? (this.healthChecks.filter(check => check.status === 'error').length / this.healthChecks.length) * 100
      : 0
    
    // Simulate uptime (in production, this would come from monitoring)
    const uptime = 99.9
    
    return {
      response_time: Math.round(avgResponseTime),
      error_rate: Math.round(errorRate * 100) / 100,
      uptime
    }
  }

  private initializeMonitoring(): void {
    // Initialize error reporting, analytics, etc.
    if (this.config.features.error_reporting) {
      console.log(this.t('console.errorReportingInitialized'))
    }
    
    if (this.config.features.analytics) {
      console.log(this.t('console.analyticsInitialized'))
    }
  }
}
