// Enhanced Event Processor for Autonomous Timeline System
import { useI18n } from '@/composables/useI18n'
import { supabase } from '@/lib/supabase'
import { EmotionalIntelligenceEngine } from './emotional-intelligence-engine'
import type {
  AutonomousEvent,
  EventType,
  EmotionalTrigger,
  NPCEmotionalStateRecord
} from '@/types/ai-agents'
import type { TavernNPC } from '@/types/tavern'

export type EnhancedEventType = EventType |
  // Social Events
  'social_gossip_spread' |
  'social_friendship_formation' |
  'social_group_discussion' |
  'social_reputation_change' |

  // Economic Events
  'economic_trading_negotiation' |
  'economic_gambling_game' |
  'economic_theft_attempt' |
  'economic_business_deal' |

  // Environmental Events
  'environmental_weather_change' |
  'environmental_time_transition' |
  'environmental_seasonal_event' |
  'environmental_crowd_dynamics' |

  // Narrative Events
  'narrative_rumor_spread' |
  'narrative_news_arrival' |
  'narrative_storytelling_session' |
  'narrative_mystery_element' |

  // Conflict Events
  'conflict_verbal_dispute' |
  'conflict_physical_confrontation' |
  'conflict_intervention' |
  'conflict_resolution_attempt'

export interface EventPriority {
  level: 'low' | 'normal' | 'high' | 'critical'
  interruptible: boolean
  cascading: boolean
}

export interface EventEffect {
  type: 'emotional' | 'relationship' | 'environmental' | 'narrative'
  target: string | string[]
  magnitude: number
  duration?: number // minutes
  conditions?: Record<string, any>
}

export interface EnhancedAutonomousEvent extends AutonomousEvent {
  event_type: EnhancedEventType
  priority: EventPriority
  effects: EventEffect[]
  prerequisites?: Record<string, any>
  cascading_events?: string[] // Event IDs that this event can trigger
  narrative_context?: {
    theme: string
    mood: string
    participants_roles: Record<string, string>
  }
}

export class EnhancedEventProcessor {
  private t = useI18n().t
  private emotionalEngine: EmotionalIntelligenceEngine
  private activeEvents = new Map<string, EnhancedAutonomousEvent>()
  private eventHistory: EnhancedAutonomousEvent[] = []
  private processingQueue: EnhancedAutonomousEvent[] = []

  constructor() {
    this.emotionalEngine = new EmotionalIntelligenceEngine()
  }

  /**
   * Process enhanced autonomous events with priority and cascading effects
   */
  async processEnhancedEvent(event: EnhancedAutonomousEvent): Promise<void> {
    console.log(`Processing enhanced event: ${event.event_type} (Priority: ${event.priority.level})`)

    // Check prerequisites
    if (event.prerequisites && !await this.checkPrerequisites(event.prerequisites)) {
      console.log(`Prerequisites not met for event ${event.id}`)
      return
    }

    // Handle event interruption
    if (event.priority.level === 'critical') {
      await this.handleEventInterruption(event)
    }

    // Mark event as active
    this.activeEvents.set(event.id, event)

    try {
      // Process based on event type
      await this.processEventByType(event)

      // Apply event effects
      await this.applyEventEffects(event)

      // Handle cascading events
      if (event.priority.cascading && event.cascading_events) {
        await this.triggerCascadingEvents(event)
      }

      // Update event status
      await this.updateEventStatus(event.id, 'completed')

      // Add to history
      this.eventHistory.push(event)

    } catch (error) {
      console.error(`Failed to process enhanced event ${event.id}:`, error)
      await this.updateEventStatus(event.id, 'cancelled')
    } finally {
      this.activeEvents.delete(event.id)
    }
  }

  /**
   * Process event based on its specific type
   */
  private async processEventByType(event: EnhancedAutonomousEvent): Promise<void> {
    switch (event.event_type) {
      // Social Events
      case 'social_gossip_spread':
        await this.processSocialGossipSpread(event)
        break
      case 'social_friendship_formation':
        await this.processSocialFriendshipFormation(event)
        break
      case 'social_group_discussion':
        await this.processSocialGroupDiscussion(event)
        break
      case 'social_reputation_change':
        await this.processSocialReputationChange(event)
        break

      // Economic Events
      case 'economic_trading_negotiation':
        await this.processEconomicTradingNegotiation(event)
        break
      case 'economic_gambling_game':
        await this.processEconomicGamblingGame(event)
        break
      case 'economic_theft_attempt':
        await this.processEconomicTheftAttempt(event)
        break
      case 'economic_business_deal':
        await this.processEconomicBusinessDeal(event)
        break

      // Environmental Events
      case 'environmental_weather_change':
        await this.processEnvironmentalWeatherChange(event)
        break
      case 'environmental_time_transition':
        await this.processEnvironmentalTimeTransition(event)
        break
      case 'environmental_seasonal_event':
        await this.processEnvironmentalSeasonalEvent(event)
        break
      case 'environmental_crowd_dynamics':
        await this.processEnvironmentalCrowdDynamics(event)
        break

      // Narrative Events
      case 'narrative_rumor_spread':
        await this.processNarrativeRumorSpread(event)
        break
      case 'narrative_news_arrival':
        await this.processNarrativeNewsArrival(event)
        break
      case 'narrative_storytelling_session':
        await this.processNarrativeStorytellingSession(event)
        break
      case 'narrative_mystery_element':
        await this.processNarrativeMysteryElement(event)
        break

      // Conflict Events
      case 'conflict_verbal_dispute':
        await this.processConflictVerbalDispute(event)
        break
      case 'conflict_physical_confrontation':
        await this.processConflictPhysicalConfrontation(event)
        break
      case 'conflict_intervention':
        await this.processConflictIntervention(event)
        break
      case 'conflict_resolution_attempt':
        await this.processConflictResolutionAttempt(event)
        break

      default:
        console.warn(`Unknown enhanced event type: ${event.event_type}`)
    }
  }

  // Social Event Processors
  private async processSocialGossipSpread(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants } = event
    const gossipContent = event.event_data?.gossip || 'Tajemnicze plotki krążą po karczmie...'

    console.log(`Gossip spreading: "${gossipContent}" among ${participants.length} NPCs`)

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'gossip_received',
        intensity: event.event_data?.juiciness || 15,
        context: { gossip: gossipContent, spreader: event.event_data?.spreader }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processSocialFriendshipFormation(event: EnhancedAutonomousEvent): Promise<void> {
    const [npcA, npcB] = event.participants
    
    console.log(`Friendship forming between NPCs: ${npcA} and ${npcB}`)

    await this.emotionalEngine.updateRelationship(
      npcA,
      npcB,
      'friendship_formation',
      25,
      {
        reason: event.event_data?.reason || 'shared_interests',
        location: 'tavern'
      }
    )

    // Both NPCs get positive emotional boost
    for (const npcId of [npcA, npcB]) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'friendship_formed',
        intensity: 20,
        context: { friend: npcId === npcA ? npcB : npcA }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processSocialGroupDiscussion(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants } = event
    const topic = event.event_data?.topic || 'current_events'
    
    console.log(`Group discussion on "${topic}" with ${participants.length} participants`)

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'group_discussion',
        intensity: 10,
        context: { topic, group_size: participants.length }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processSocialReputationChange(event: EnhancedAutonomousEvent): Promise<void> {
    const [targetNpc] = event.participants
    const change = event.event_data?.reputation_change || 0

    console.log(`Reputation change for ${targetNpc}: ${change > 0 ? '+' : ''}${change}`)

    const trigger: EmotionalTrigger = {
      type: change > 0 ? 'achievement' : 'social',
      source: 'reputation_change',
      intensity: Math.abs(change),
      context: { change, reason: event.event_data?.reason }
    }

    await this.emotionalEngine.processEmotionalTrigger(targetNpc, trigger, {
      session_id: event.session_id,
      location: 'tavern'
    })
  }

  // Economic Event Processors
  private async processEconomicTradingNegotiation(event: EnhancedAutonomousEvent): Promise<void> {
    const [buyer, seller] = event.participants
    const success = event.event_data?.success ?? Math.random() > 0.3

    console.log(`Trading negotiation between ${buyer} and ${seller}: ${success ? 'Success' : 'Failed'}`)

    const buyerTrigger: EmotionalTrigger = {
      type: success ? 'achievement' : 'social',
      source: 'trading_result',
      intensity: success ? 15 : -10,
      context: { role: 'buyer', success, item: event.event_data?.item }
    }

    const sellerTrigger: EmotionalTrigger = {
      type: success ? 'achievement' : 'social',
      source: 'trading_result',
      intensity: success ? 20 : -15,
      context: { role: 'seller', success, item: event.event_data?.item }
    }

    await Promise.all([
      this.emotionalEngine.processEmotionalTrigger(buyer, buyerTrigger, { session_id: event.session_id }),
      this.emotionalEngine.processEmotionalTrigger(seller, sellerTrigger, { session_id: event.session_id })
    ])
  }

  private async processEconomicGamblingGame(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants } = event
    const winner = event.event_data?.winner || participants[Math.floor(Math.random() * participants.length)]

    console.log(`Gambling game with ${participants.length} players. Winner: ${winner}`)

    for (const npcId of participants) {
      const isWinner = npcId === winner
      const trigger: EmotionalTrigger = {
        type: isWinner ? 'achievement' : 'social',
        source: 'gambling_result',
        intensity: isWinner ? 25 : -15,
        context: {
          result: isWinner ? 'won' : 'lost',
          game_type: event.event_data?.game_type || 'dice',
          stakes: event.event_data?.stakes || 'low'
        }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processEconomicTheftAttempt(event: EnhancedAutonomousEvent): Promise<void> {
    const [thief, victim] = event.participants
    const success = event.event_data?.success ?? Math.random() > 0.6
    const noticed = event.event_data?.noticed ?? Math.random() > 0.7
    
    console.log(`Theft attempt by ${thief} on ${victim}: Success=${success}, Noticed=${noticed}`)

    // Thief's emotional response
    const thiefTrigger: EmotionalTrigger = {
      type: success ? 'achievement' : 'social',
      source: 'theft_attempt',
      intensity: success ? 20 : -10,
      context: { role: 'thief', success, noticed }
    }

    await this.emotionalEngine.processEmotionalTrigger(thief, thiefTrigger, {
      session_id: event.session_id
    })

    // Victim's response if noticed
    if (noticed) {
      const victimTrigger: EmotionalTrigger = {
        type: 'conflict',
        source: 'theft_discovered',
        intensity: 40,
        context: { role: 'victim', thief, success }
      }

      await this.emotionalEngine.processEmotionalTrigger(victim, victimTrigger, {
        session_id: event.session_id
      })

      // Update relationship negatively
      await this.emotionalEngine.updateRelationship(
        thief,
        victim,
        'conflict',
        -30,
        { reason: 'theft_attempt', discovered: true }
      )
    }
  }

  private async processEconomicBusinessDeal(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const dealValue = event.event_data?.value || Math.random() * 100
    
    console.log(`Business deal concluded between ${participants.length} parties. Value: ${dealValue}`)

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'achievement',
        source: 'business_deal',
        intensity: Math.min(25, dealValue / 4),
        context: { deal_type: event.event_data?.type, value: dealValue }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  // Environmental Event Processors
  private async processEnvironmentalWeatherChange(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const weatherType = event.event_data?.weather_type || 'rain'
    const intensity = event.event_data?.intensity || 'moderate'
    
    console.log(`Weather change: ${weatherType} (${intensity}) affecting ${participants.length} NPCs`)

    const weatherEffects = {
      rain: { mood: 'contemplative', intensity: 10 },
      storm: { mood: 'anxious', intensity: 20 },
      sunshine: { mood: 'cheerful', intensity: 15 },
      snow: { mood: 'cozy', intensity: 12 },
      fog: { mood: 'mysterious', intensity: 8 }
    }

    const effect = weatherEffects[weatherType] || weatherEffects.rain

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'environmental',
        source: 'weather_change',
        intensity: effect.intensity,
        context: { weather: weatherType, mood: effect.mood }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processEnvironmentalTimeTransition(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const timeOfDay = event.event_data?.time_of_day || 'evening'
    
    console.log(`Time transition to ${timeOfDay} affecting ${participants.length} NPCs`)

    const timeEffects = {
      morning: { energy: 15, social: -5 },
      afternoon: { energy: 10, social: 10 },
      evening: { energy: 5, social: 20 },
      night: { energy: -10, social: -10 },
      late_night: { energy: -20, social: -15 }
    }

    const effect = timeEffects[timeOfDay] || timeEffects.evening

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'environmental',
        source: 'time_transition',
        intensity: Math.abs(effect.energy + effect.social) / 2,
        context: { time_of_day: timeOfDay, effects: effect }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processEnvironmentalSeasonalEvent(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const season = event.event_data?.season || 'autumn'
    const eventType = event.event_data?.seasonal_event || 'harvest_celebration'
    
    console.log(`Seasonal event: ${eventType} (${season}) with ${participants.length} participants`)

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'seasonal_event',
        intensity: 20,
        context: { season, event_type: eventType }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  private async processEnvironmentalCrowdDynamics(event: EnhancedAutonomousEvent): Promise<void> {
    const { participants, event_data } = event
    const crowdLevel = event.event_data?.crowd_level || 'moderate'
    
    console.log(`Crowd dynamics change: ${crowdLevel} affecting ${participants.length} NPCs`)

    const crowdEffects = {
      empty: { social: -20, comfort: 10 },
      sparse: { social: -10, comfort: 5 },
      moderate: { social: 0, comfort: 0 },
      busy: { social: 10, comfort: -5 },
      crowded: { social: 15, comfort: -15 },
      packed: { social: 5, comfort: -25 }
    }

    const effect = crowdEffects[crowdLevel] || crowdEffects.moderate

    for (const npcId of participants) {
      const trigger: EmotionalTrigger = {
        type: 'environmental',
        source: 'crowd_dynamics',
        intensity: Math.abs(effect.social + effect.comfort) / 2,
        context: { crowd_level: crowdLevel, effects: effect }
      }

      await this.emotionalEngine.processEmotionalTrigger(npcId, trigger, {
        session_id: event.session_id,
        location: 'tavern'
      })
    }
  }

  // Helper methods
  private async checkPrerequisites(prerequisites: Record<string, any>): Promise<boolean> {
    // Implementation would check various conditions
    // For now, return true
    return true
  }

  private async handleEventInterruption(event: EnhancedAutonomousEvent): Promise<void> {
    // Handle interrupting lower priority events
    for (const [activeId, activeEvent] of this.activeEvents) {
      if (activeEvent.priority.interruptible && 
          this.getPriorityValue(activeEvent.priority.level) < this.getPriorityValue(event.priority.level)) {
        console.log(`Interrupting event ${activeId} for higher priority event ${event.id}`)
        await this.updateEventStatus(activeId, 'interrupted')
        this.activeEvents.delete(activeId)
      }
    }
  }

  private getPriorityValue(level: string): number {
    const values = { low: 1, normal: 2, high: 3, critical: 4 }
    return values[level] || 2
  }

  private async applyEventEffects(event: EnhancedAutonomousEvent): Promise<void> {
    for (const effect of event.effects) {
      await this.applyEffect(effect, event)
    }
  }

  private async applyEffect(effect: EventEffect, event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation would apply various effects based on type
    console.log(`Applying ${effect.type} effect with magnitude ${effect.magnitude}`)
  }

  private async triggerCascadingEvents(event: EnhancedAutonomousEvent): Promise<void> {
    if (!event.cascading_events) return

    for (const cascadingEventId of event.cascading_events) {
      // Implementation would trigger follow-up events
      console.log(`Triggering cascading event: ${cascadingEventId}`)
    }
  }

  private async updateEventStatus(eventId: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('autonomous_events')
      .update({ status })
      .eq('id', eventId)

    if (error) {
      console.error('Failed to update event status:', error)
    }
  }

  // Public methods for monitoring and control
  getActiveEvents(): EnhancedAutonomousEvent[] {
    return Array.from(this.activeEvents.values())
  }

  getEventHistory(limit: number = 50): EnhancedAutonomousEvent[] {
    return this.eventHistory.slice(-limit)
  }

  getProcessingQueue(): EnhancedAutonomousEvent[] {
    return [...this.processingQueue]
  }

  // Missing method implementations
  private async processNarrativeRumorSpread(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for rumor spreading
    console.log('Processing narrative rumor spread:', event.id)
  }

  private async processNarrativeNewsArrival(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for news arrival
    console.log('Processing narrative news arrival:', event.id)
  }

  private async processNarrativeStorytellingSession(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for storytelling session
    console.log('Processing narrative storytelling session:', event.id)
  }

  private async processNarrativeMysteryElement(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for mystery element
    console.log('Processing narrative mystery element:', event.id)
  }

  private async processConflictVerbalDispute(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for verbal dispute
    console.log('Processing conflict verbal dispute:', event.id)
  }

  private async processConflictPhysicalConfrontation(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for physical confrontation
    console.log('Processing conflict physical confrontation:', event.id)
  }

  private async processConflictIntervention(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for conflict intervention
    console.log('Processing conflict intervention:', event.id)
  }

  private async processConflictResolutionAttempt(event: EnhancedAutonomousEvent): Promise<void> {
    // Implementation for conflict resolution attempt
    console.log('Processing conflict resolution attempt:', event.id)
  }
}
