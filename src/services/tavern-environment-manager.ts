// Tavern Environment Manager - Central Environmental State Controller
import { useI18n } from '@/composables/useI18n'
import { supabase } from '@/lib/supabase'
import type { TavernSession } from '@/types/tavern'

export interface TavernEnvironmentalState {
  // Physical Environment
  lighting: number // 0-100 (dark to bright)
  temperature: number // -20 to 40 Celsius
  noise_level: number // 0-100 (silent to deafening)
  air_quality: number // 0-100 (smoky/stuffy to fresh)
  cleanliness: number // 0-100 (filthy to pristine)
  
  // Crowd Dynamics
  occupancy: number // 0-100 (empty to packed)
  energy_level: number // 0-100 (lethargic to frenzied)
  social_cohesion: number // 0-100 (isolated to unified)
  tension_level: number // 0-100 (peaceful to explosive)
  
  // Economic Factors
  price_modifier: number // 0.5-2.0 (half price to double price)
  service_quality: number // 0-100 (terrible to excellent)
  availability: number // 0-100 (nothing available to fully stocked)
  
  // Temporal Factors
  time_of_day: number // 0-23 hours
  weather_condition: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'snowy' | 'foggy'
  season: 'spring' | 'summer' | 'autumn' | 'winter'
  special_event: string | null // Current special event if any
}

export interface EnvironmentalEvent {
  id: string
  type: 'weather_change' | 'time_transition' | 'crowd_shift' | 'economic_change' | 'special_event'
  description: string
  environmental_impact: Partial<TavernEnvironmentalState>
  duration_minutes: number
  start_time: string
  end_time?: string
  triggered_by?: string // What caused this event
}

export interface TavernCapacityConfig {
  max_occupancy: number
  comfort_threshold: number // Occupancy % where comfort starts declining
  overcrowding_threshold: number // Occupancy % where problems start
  optimal_range: [number, number] // Optimal occupancy range for best atmosphere
}

export interface WeatherEffects {
  [key: string]: {
    occupancy_modifier: number
    mood_modifier: number
    price_modifier: number
    energy_modifier: number
    description: string
  }
}

export class TavernEnvironmentManager {
  private t = useI18n().t
  private currentState: TavernEnvironmentalState
  private environmentalEvents: EnvironmentalEvent[] = []
  private updateInterval: NodeJS.Timeout | null = null
  private sessionId: string | null = null

  private capacityConfig: TavernCapacityConfig = {
    max_occupancy: 50, // Maximum number of NPCs
    comfort_threshold: 60, // 60% occupancy
    overcrowding_threshold: 85, // 85% occupancy
    optimal_range: [30, 70] // 30-70% occupancy is optimal
  }

  private weatherEffects: WeatherEffects = {
    sunny: {
      occupancy_modifier: 0.8, // People prefer to be outside
      mood_modifier: 1.2,
      price_modifier: 1.0,
      energy_modifier: 1.1,
      description: 'Słoneczna pogoda zachęca do przebywania na zewnątrz'
    },
    cloudy: {
      occupancy_modifier: 1.0,
      mood_modifier: 1.0,
      price_modifier: 1.0,
      energy_modifier: 1.0,
      description: 'Pochmurna pogoda, normalna atmosfera'
    },
    rainy: {
      occupancy_modifier: 1.3, // People seek shelter
      mood_modifier: 0.9,
      price_modifier: 1.1,
      energy_modifier: 0.9,
      description: 'Deszcz zmusza ludzi do szukania schronienia'
    },
    stormy: {
      occupancy_modifier: 1.5, // Strong weather drives people inside
      mood_modifier: 0.8,
      price_modifier: 1.2,
      energy_modifier: 0.8,
      description: 'Burza zmusza wszystkich do pozostania w środku'
    },
    snowy: {
      occupancy_modifier: 1.2,
      mood_modifier: 1.1, // Cozy feeling
      price_modifier: 1.15,
      energy_modifier: 0.95,
      description: 'Śnieg tworzy przytulną atmosferę'
    },
    foggy: {
      occupancy_modifier: 1.1,
      mood_modifier: 0.95,
      price_modifier: 1.05,
      energy_modifier: 0.9,
      description: 'Mgła tworzy tajemniczą atmosferę'
    }
  }

  constructor() {
    this.currentState = this.generateInitialState()
  }

  /**
   * Initialize the environment manager for a tavern session
   */
  async initializeEnvironment(sessionId: string): Promise<void> {
    this.sessionId = sessionId
    
    // Load existing environmental state or create new one
    const existingState = await this.loadEnvironmentalState(sessionId)
    if (existingState) {
      this.currentState = existingState
    } else {
      this.currentState = this.generateInitialState()
      await this.saveEnvironmentalState()
    }

    // Start environmental processing
    this.startEnvironmentalProcessing()

    console.log(this.t('console.tavernEnvironmentInitialized', { sessionId }))
  }

  /**
   * Start continuous environmental processing
   */
  startEnvironmentalProcessing(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
    }

    // Update environment every 30 seconds
    this.updateInterval = setInterval(async () => {
      await this.processEnvironmentalUpdate()
    }, 30000)

    console.log(this.t('console.environmentalProcessingStarted'))
  }

  /**
   * Stop environmental processing
   */
  stopEnvironmentalProcessing(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval)
      this.updateInterval = null
    }
    console.log(this.t('console.environmentalProcessingStopped'))
  }

  /**
   * Get current environmental state
   */
  getCurrentState(): TavernEnvironmentalState {
    return { ...this.currentState }
  }

  /**
   * Update environmental state
   */
  async updateEnvironmentalState(changes: Partial<TavernEnvironmentalState>): Promise<void> {
    const oldState = { ...this.currentState }
    
    // Apply changes
    Object.assign(this.currentState, changes)
    
    // Ensure values are within valid ranges
    this.validateAndClampState()
    
    // Save to database
    await this.saveEnvironmentalState()
    
    // Trigger environmental event if significant change
    await this.checkForEnvironmentalEvents(oldState, this.currentState)
    
    console.log(this.t('console.environmentalStateUpdated'))
  }

  /**
   * Trigger a specific environmental event
   */
  async triggerEnvironmentalEvent(
    type: EnvironmentalEvent['type'],
    description: string,
    impact: Partial<TavernEnvironmentalState>,
    durationMinutes: number = 60
  ): Promise<EnvironmentalEvent> {
    const event: EnvironmentalEvent = {
      id: `env_event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      description,
      environmental_impact: impact,
      duration_minutes: durationMinutes,
      start_time: new Date().toISOString(),
      end_time: new Date(Date.now() + durationMinutes * 60000).toISOString()
    }

    // Apply environmental impact
    await this.updateEnvironmentalState(impact)
    
    // Store event
    this.environmentalEvents.push(event)
    await this.saveEnvironmentalEvent(event)
    
    console.log(this.t('console.environmentalEventTriggered', { 
      type, 
      description,
      duration: durationMinutes 
    }))

    return event
  }

  /**
   * Get active environmental events
   */
  getActiveEvents(): EnvironmentalEvent[] {
    const now = new Date()
    return this.environmentalEvents.filter(event => {
      const endTime = event.end_time ? new Date(event.end_time) : null
      return !endTime || endTime > now
    })
  }

  /**
   * Calculate environmental effects on NPCs
   */
  calculateEnvironmentalEffects(): {
    mood_modifier: number
    energy_modifier: number
    social_modifier: number
    comfort_modifier: number
  } {
    const state = this.currentState
    
    // Base modifiers
    let mood_modifier = 1.0
    let energy_modifier = 1.0
    let social_modifier = 1.0
    let comfort_modifier = 1.0

    // Weather effects
    const weatherEffect = this.weatherEffects[state.weather_condition]
    if (weatherEffect) {
      mood_modifier *= weatherEffect.mood_modifier
      energy_modifier *= weatherEffect.energy_modifier
    }

    // Lighting effects
    if (state.lighting < 30) {
      mood_modifier *= 0.9 // Dim lighting reduces mood
      social_modifier *= 0.8 // Harder to socialize
    } else if (state.lighting > 80) {
      energy_modifier *= 1.1 // Bright lighting increases energy
    }

    // Temperature effects
    if (state.temperature < 10 || state.temperature > 30) {
      comfort_modifier *= 0.8 // Uncomfortable temperature
      mood_modifier *= 0.9
    }

    // Noise level effects
    if (state.noise_level > 70) {
      social_modifier *= 0.7 // Hard to talk over noise
      comfort_modifier *= 0.8
    } else if (state.noise_level < 20) {
      social_modifier *= 0.9 // Too quiet feels awkward
    }

    // Crowding effects
    const occupancyPercent = state.occupancy
    if (occupancyPercent > this.capacityConfig.overcrowding_threshold) {
      comfort_modifier *= 0.6 // Overcrowded
      mood_modifier *= 0.8
      social_modifier *= 0.7
    } else if (occupancyPercent < this.capacityConfig.optimal_range[0]) {
      social_modifier *= 0.8 // Too empty, less social
      energy_modifier *= 0.9
    } else if (occupancyPercent >= this.capacityConfig.optimal_range[0] && 
               occupancyPercent <= this.capacityConfig.optimal_range[1]) {
      // Optimal range - bonus to all factors
      mood_modifier *= 1.1
      social_modifier *= 1.2
      energy_modifier *= 1.1
    }

    // Air quality effects
    if (state.air_quality < 40) {
      comfort_modifier *= 0.7
      mood_modifier *= 0.9
    }

    // Cleanliness effects
    if (state.cleanliness < 30) {
      comfort_modifier *= 0.6
      mood_modifier *= 0.8
    } else if (state.cleanliness > 80) {
      comfort_modifier *= 1.1
      mood_modifier *= 1.05
    }

    return {
      mood_modifier: Math.max(0.3, Math.min(2.0, mood_modifier)),
      energy_modifier: Math.max(0.3, Math.min(2.0, energy_modifier)),
      social_modifier: Math.max(0.3, Math.min(2.0, social_modifier)),
      comfort_modifier: Math.max(0.3, Math.min(2.0, comfort_modifier))
    }
  }

  /**
   * Get environmental recommendations for optimal tavern operation
   */
  getEnvironmentalRecommendations(): Array<{
    category: string
    issue: string
    recommendation: string
    priority: 'low' | 'medium' | 'high'
  }> {
    const recommendations = []
    const state = this.currentState

    // Lighting recommendations
    if (state.lighting < 40) {
      recommendations.push({
        category: 'lighting',
        issue: 'Zbyt ciemno w karczmie',
        recommendation: 'Zapal więcej świec lub lamp',
        priority: 'medium' as const
      })
    } else if (state.lighting > 85) {
      recommendations.push({
        category: 'lighting',
        issue: 'Zbyt jasno w karczmie',
        recommendation: 'Przygaś niektóre światła dla lepszej atmosfery',
        priority: 'low' as const
      })
    }

    // Temperature recommendations
    if (state.temperature < 15) {
      recommendations.push({
        category: 'temperature',
        issue: 'Za zimno w karczmie',
        recommendation: 'Rozpal kominek lub dodaj więcej opału',
        priority: 'high' as const
      })
    } else if (state.temperature > 25) {
      recommendations.push({
        category: 'temperature',
        issue: 'Za gorąco w karczmie',
        recommendation: 'Otwórz okna lub drzwi dla lepszej wentylacji',
        priority: 'medium' as const
      })
    }

    // Occupancy recommendations
    const occupancyPercent = state.occupancy
    if (occupancyPercent > this.capacityConfig.overcrowding_threshold) {
      recommendations.push({
        category: 'occupancy',
        issue: 'Karczma jest przepełniona',
        recommendation: 'Rozważ ograniczenie wejść lub rozszerzenie przestrzeni',
        priority: 'high' as const
      })
    } else if (occupancyPercent < 20) {
      recommendations.push({
        category: 'occupancy',
        issue: 'Karczma jest zbyt pusta',
        recommendation: 'Zorganizuj wydarzenie lub obniż ceny aby przyciągnąć gości',
        priority: 'medium' as const
      })
    }

    // Cleanliness recommendations
    if (state.cleanliness < 40) {
      recommendations.push({
        category: 'cleanliness',
        issue: 'Karczma wymaga sprzątania',
        recommendation: 'Posprzątaj stoły, podłogi i opróżnij popielniczki',
        priority: 'high' as const
      })
    }

    // Air quality recommendations
    if (state.air_quality < 50) {
      recommendations.push({
        category: 'air_quality',
        issue: 'Powietrze jest zadymione lub zatęchłe',
        recommendation: 'Popraw wentylację lub ogranicz palenie',
        priority: 'medium' as const
      })
    }

    return recommendations
  }

  // Private helper methods

  private generateInitialState(): TavernEnvironmentalState {
    const now = new Date()
    const hour = now.getHours()
    
    return {
      // Physical environment - reasonable defaults
      lighting: this.getTimeBasedLighting(hour),
      temperature: 18 + Math.random() * 8, // 18-26°C
      noise_level: this.getTimeBasedNoise(hour),
      air_quality: 60 + Math.random() * 30, // 60-90
      cleanliness: 70 + Math.random() * 20, // 70-90
      
      // Crowd dynamics - start moderate
      occupancy: this.getTimeBasedOccupancy(hour),
      energy_level: this.getTimeBasedEnergy(hour),
      social_cohesion: 50 + Math.random() * 30, // 50-80
      tension_level: 10 + Math.random() * 20, // 10-30
      
      // Economic factors - standard rates
      price_modifier: 1.0,
      service_quality: 70 + Math.random() * 20, // 70-90
      availability: 80 + Math.random() * 15, // 80-95
      
      // Temporal factors
      time_of_day: hour,
      weather_condition: this.getRandomWeather(),
      season: this.getCurrentSeason(),
      special_event: null
    }
  }

  private getTimeBasedLighting(hour: number): number {
    if (hour >= 6 && hour < 18) {
      return 60 + Math.random() * 20 // Daytime: 60-80
    } else {
      return 40 + Math.random() * 30 // Evening/Night: 40-70
    }
  }

  private getTimeBasedNoise(hour: number): number {
    if (hour >= 18 && hour < 23) {
      return 50 + Math.random() * 30 // Peak hours: 50-80
    } else if (hour >= 6 && hour < 18) {
      return 30 + Math.random() * 20 // Daytime: 30-50
    } else {
      return 20 + Math.random() * 15 // Night: 20-35
    }
  }

  private getTimeBasedOccupancy(hour: number): number {
    if (hour >= 18 && hour < 22) {
      return 60 + Math.random() * 25 // Peak hours: 60-85%
    } else if (hour >= 12 && hour < 18) {
      return 40 + Math.random() * 20 // Afternoon: 40-60%
    } else if (hour >= 22 || hour < 6) {
      return 20 + Math.random() * 15 // Late night: 20-35%
    } else {
      return 25 + Math.random() * 15 // Morning: 25-40%
    }
  }

  private getTimeBasedEnergy(hour: number): number {
    if (hour >= 19 && hour < 22) {
      return 70 + Math.random() * 20 // Peak energy: 70-90
    } else if (hour >= 12 && hour < 19) {
      return 50 + Math.random() * 20 // Moderate: 50-70
    } else {
      return 30 + Math.random() * 20 // Low energy: 30-50
    }
  }

  private getRandomWeather(): TavernEnvironmentalState['weather_condition'] {
    const conditions: TavernEnvironmentalState['weather_condition'][] = [
      'sunny', 'cloudy', 'rainy', 'stormy', 'snowy', 'foggy'
    ]
    const weights = [0.3, 0.25, 0.2, 0.1, 0.1, 0.05] // Weighted towards common weather
    
    const random = Math.random()
    let cumulative = 0
    
    for (let i = 0; i < conditions.length; i++) {
      cumulative += weights[i]
      if (random < cumulative) {
        return conditions[i]
      }
    }
    
    return 'cloudy'
  }

  private getCurrentSeason(): TavernEnvironmentalState['season'] {
    const month = new Date().getMonth()
    if (month >= 2 && month <= 4) return 'spring'
    if (month >= 5 && month <= 7) return 'summer'
    if (month >= 8 && month <= 10) return 'autumn'
    return 'winter'
  }

  private validateAndClampState(): void {
    const state = this.currentState
    
    // Clamp all values to valid ranges
    state.lighting = Math.max(0, Math.min(100, state.lighting))
    state.temperature = Math.max(-20, Math.min(40, state.temperature))
    state.noise_level = Math.max(0, Math.min(100, state.noise_level))
    state.air_quality = Math.max(0, Math.min(100, state.air_quality))
    state.cleanliness = Math.max(0, Math.min(100, state.cleanliness))
    state.occupancy = Math.max(0, Math.min(100, state.occupancy))
    state.energy_level = Math.max(0, Math.min(100, state.energy_level))
    state.social_cohesion = Math.max(0, Math.min(100, state.social_cohesion))
    state.tension_level = Math.max(0, Math.min(100, state.tension_level))
    state.price_modifier = Math.max(0.1, Math.min(5.0, state.price_modifier))
    state.service_quality = Math.max(0, Math.min(100, state.service_quality))
    state.availability = Math.max(0, Math.min(100, state.availability))
    state.time_of_day = Math.max(0, Math.min(23, Math.floor(state.time_of_day)))
  }

  private async processEnvironmentalUpdate(): Promise<void> {
    const now = new Date()
    const currentHour = now.getHours()
    
    // Update time of day
    if (this.currentState.time_of_day !== currentHour) {
      await this.handleTimeTransition(currentHour)
    }
    
    // Process natural environmental changes
    await this.processNaturalChanges()
    
    // Check for expired events
    await this.processExpiredEvents()
    
    // Save updated state
    await this.saveEnvironmentalState()
  }

  private async handleTimeTransition(newHour: number): Promise<void> {
    const oldHour = this.currentState.time_of_day
    this.currentState.time_of_day = newHour
    
    // Trigger time-based environmental changes
    const changes: Partial<TavernEnvironmentalState> = {
      lighting: this.getTimeBasedLighting(newHour),
      noise_level: this.getTimeBasedNoise(newHour),
      occupancy: this.getTimeBasedOccupancy(newHour),
      energy_level: this.getTimeBasedEnergy(newHour)
    }
    
    await this.updateEnvironmentalState(changes)
    
    console.log(this.t('console.timeTransition', { from: oldHour, to: newHour }))
  }

  private async processNaturalChanges(): Promise<void> {
    // Small random fluctuations in environmental conditions
    const changes: Partial<TavernEnvironmentalState> = {}
    
    // Noise level can fluctuate based on crowd energy
    if (Math.random() < 0.3) {
      const energyInfluence = (this.currentState.energy_level - 50) * 0.1
      changes.noise_level = this.currentState.noise_level + energyInfluence + (Math.random() - 0.5) * 5
    }
    
    // Air quality degrades over time, improves with ventilation
    if (Math.random() < 0.2) {
      const degradation = this.currentState.occupancy * 0.05
      changes.air_quality = this.currentState.air_quality - degradation + (Math.random() - 0.5) * 3
    }
    
    // Cleanliness degrades over time
    if (Math.random() < 0.1) {
      changes.cleanliness = this.currentState.cleanliness - Math.random() * 2
    }
    
    if (Object.keys(changes).length > 0) {
      await this.updateEnvironmentalState(changes)
    }
  }

  private async processExpiredEvents(): Promise<void> {
    const now = new Date()
    const expiredEvents = this.environmentalEvents.filter(event => {
      const endTime = event.end_time ? new Date(event.end_time) : null
      return endTime && endTime <= now
    })
    
    for (const event of expiredEvents) {
      // Remove expired event
      const index = this.environmentalEvents.indexOf(event)
      if (index > -1) {
        this.environmentalEvents.splice(index, 1)
      }
      
      console.log(this.t('console.environmentalEventExpired', { 
        type: event.type,
        description: event.description 
      }))
    }
  }

  private async checkForEnvironmentalEvents(
    oldState: TavernEnvironmentalState,
    newState: TavernEnvironmentalState
  ): Promise<void> {
    // Check for significant changes that should trigger events
    const occupancyChange = Math.abs(newState.occupancy - oldState.occupancy)
    const tensionChange = Math.abs(newState.tension_level - oldState.tension_level)
    
    if (occupancyChange > 20) {
      const eventType = newState.occupancy > oldState.occupancy ? 'crowd_surge' : 'crowd_exodus'
      await this.triggerEnvironmentalEvent(
        'crowd_shift',
        this.t(`environment.events.${eventType}`),
        { social_cohesion: newState.occupancy > oldState.occupancy ? 10 : -10 },
        30
      )
    }
    
    if (tensionChange > 15) {
      await this.triggerEnvironmentalEvent(
        'crowd_shift',
        this.t('environment.events.tension_change'),
        { energy_level: newState.tension_level > oldState.tension_level ? 15 : -10 },
        45
      )
    }
  }

  private async loadEnvironmentalState(sessionId: string): Promise<TavernEnvironmentalState | null> {
    const { data, error } = await supabase
      .from('tavern_environmental_states')
      .select('*')
      .eq('session_id', sessionId)
      .single()

    if (error || !data) return null
    return data.environmental_data as TavernEnvironmentalState
  }

  private async saveEnvironmentalState(): Promise<void> {
    if (!this.sessionId) return

    const { error } = await supabase
      .from('tavern_environmental_states')
      .upsert({
        session_id: this.sessionId,
        environmental_data: this.currentState,
        last_updated: new Date().toISOString()
      })

    if (error) {
      console.error('Failed to save environmental state:', error)
    }
  }

  private async saveEnvironmentalEvent(event: EnvironmentalEvent): Promise<void> {
    if (!this.sessionId) return

    const { error } = await supabase
      .from('environmental_events')
      .insert({
        session_id: this.sessionId,
        event_id: event.id,
        event_type: event.type,
        description: event.description,
        environmental_impact: event.environmental_impact,
        duration_minutes: event.duration_minutes,
        start_time: event.start_time,
        end_time: event.end_time,
        triggered_by: event.triggered_by
      })

    if (error) {
      console.error('Failed to save environmental event:', error)
    }
  }
}
