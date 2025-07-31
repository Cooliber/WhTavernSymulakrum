// Conflict Escalation Manager for Advanced Conflict Progression
import { useI18n } from '@/composables/useI18n'
import { supabase } from '@/lib/supabase'
import { EmotionalIntelligenceEngine } from './emotional-intelligence-engine'
import type {
  EmotionalTrigger,
  NPCEmotionalStateRecord,
  NPCRelationshipRecord
} from '@/types/ai-agents'
import type { TavernNPC } from '@/types/tavern'

export interface ConflictState {
  id: string
  session_id: string
  participants: string[]
  escalation_level: number // 0-100
  conflict_type: 'verbal' | 'ideological' | 'personal' | 'economic' | 'territorial'
  root_cause: string
  current_phase: ConflictPhase
  witnesses: string[]
  interventions: ConflictIntervention[]
  resolution_attempts: ResolutionAttempt[]
  created_at: string
  last_escalation: string
  status: 'active' | 'resolved' | 'suspended' | 'escalated'
}

export interface ConflictPhase {
  name: 'tension' | 'disagreement' | 'argument' | 'confrontation' | 'violence' | 'aftermath'
  description: string
  escalation_threshold: number
  possible_actions: string[]
  intervention_difficulty: number // 1-10
}

export interface ConflictIntervention {
  intervener_id: string
  intervention_type: 'mediation' | 'distraction' | 'authority' | 'force' | 'support'
  success: boolean
  timestamp: string
  effect_on_escalation: number
}

export interface ResolutionAttempt {
  attempt_type: 'negotiation' | 'compromise' | 'submission' | 'withdrawal' | 'external_authority'
  initiated_by: string
  success_probability: number
  actual_outcome: 'success' | 'failure' | 'partial'
  timestamp: string
}

export class ConflictEscalationManager {
  private t = useI18n().t
  private emotionalEngine: EmotionalIntelligenceEngine
  private activeConflicts = new Map<string, ConflictState>()
  private conflictPhases: Record<string, ConflictPhase> = {
    tension: {
      name: 'tension',
      description: 'Napięcie w powietrzu, niepokojące spojrzenia',
      escalation_threshold: 20,
      possible_actions: ['ignore', 'confront', 'mediate', 'leave'],
      intervention_difficulty: 2
    },
    disagreement: {
      name: 'disagreement',
      description: 'Otwarta niezgoda, podniesione głosy',
      escalation_threshold: 40,
      possible_actions: ['argue', 'compromise', 'escalate', 'seek_support'],
      intervention_difficulty: 4
    },
    argument: {
      name: 'argument',
      description: 'Gorąca kłótnia, oskarżenia i inwektywy',
      escalation_threshold: 60,
      possible_actions: ['insult', 'threaten', 'back_down', 'call_for_help'],
      intervention_difficulty: 6
    },
    confrontation: {
      name: 'confrontation',
      description: 'Bezpośrednia konfrontacja, groźby przemocy',
      escalation_threshold: 80,
      possible_actions: ['push', 'challenge', 'intimidate', 'flee'],
      intervention_difficulty: 8
    },
    violence: {
      name: 'violence',
      description: 'Fizyczna przemoc, walka',
      escalation_threshold: 100,
      possible_actions: ['fight', 'defend', 'surrender', 'call_guards'],
      intervention_difficulty: 10
    },
    aftermath: {
      name: 'aftermath',
      description: 'Konsekwencje konfliktu, emocjonalne następstwa',
      escalation_threshold: 0,
      possible_actions: ['reconcile', 'hold_grudge', 'seek_revenge', 'avoid'],
      intervention_difficulty: 3
    }
  }

  constructor() {
    this.emotionalEngine = new EmotionalIntelligenceEngine()
  }

  /**
   * Initialize a new conflict between NPCs
   */
  async initiateConflict(
    sessionId: string,
    participants: string[],
    conflictType: ConflictState['conflict_type'],
    rootCause: string,
    witnesses: string[] = []
  ): Promise<ConflictState> {
    const conflictId = `conflict_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const conflict: ConflictState = {
      id: conflictId,
      session_id: sessionId,
      participants,
      escalation_level: 10,
      conflict_type: conflictType,
      root_cause: rootCause,
      current_phase: this.conflictPhases.tension,
      witnesses,
      interventions: [],
      resolution_attempts: [],
      created_at: new Date().toISOString(),
      last_escalation: new Date().toISOString(),
      status: 'active'
    }

    // Store in database
    await this.storeConflict(conflict)

    // Add to active conflicts
    this.activeConflicts.set(conflictId, conflict)

    // Apply initial emotional effects
    await this.applyConflictEmotionalEffects(conflict)

    console.log(this.t('console.conflictInitiated', { 
      participants: participants.length,
      type: conflictType,
      cause: rootCause
    }))

    return conflict
  }

  /**
   * Escalate an existing conflict
   */
  async escalateConflict(
    conflictId: string,
    escalationTrigger: string,
    intensity: number = 10
  ): Promise<ConflictState | null> {
    const conflict = this.activeConflicts.get(conflictId)
    if (!conflict || conflict.status !== 'active') return null

    // Increase escalation level
    conflict.escalation_level = Math.min(100, conflict.escalation_level + intensity)
    conflict.last_escalation = new Date().toISOString()

    // Check for phase transition
    const newPhase = this.determineConflictPhase(conflict.escalation_level)
    if (newPhase.name !== conflict.current_phase.name) {
      console.log(this.t('console.conflictPhaseTransition', {
        from: conflict.current_phase.name,
        to: newPhase.name,
        level: conflict.escalation_level
      }))
      
      conflict.current_phase = newPhase
      await this.handlePhaseTransition(conflict, escalationTrigger)
    }

    // Apply escalation effects
    await this.applyEscalationEffects(conflict, escalationTrigger, intensity)

    // Update in database
    await this.updateConflict(conflict)

    // Check for automatic resolution or intervention
    await this.checkForAutomaticEvents(conflict)

    return conflict
  }

  /**
   * Attempt to resolve a conflict
   */
  async attemptResolution(
    conflictId: string,
    resolutionType: ResolutionAttempt['attempt_type'],
    initiatorId: string
  ): Promise<{ success: boolean; outcome: string }> {
    const conflict = this.activeConflicts.get(conflictId)
    if (!conflict || conflict.status !== 'active') {
      return { success: false, outcome: 'Konflikt nie jest aktywny' }
    }

    const successProbability = this.calculateResolutionProbability(conflict, resolutionType, initiatorId)
    const success = Math.random() < successProbability

    const resolutionAttempt: ResolutionAttempt = {
      attempt_type: resolutionType,
      initiated_by: initiatorId,
      success_probability: successProbability,
      actual_outcome: success ? 'success' : 'failure',
      timestamp: new Date().toISOString()
    }

    conflict.resolution_attempts.push(resolutionAttempt)

    let outcome: string

    if (success) {
      outcome = await this.resolveConflict(conflict, resolutionType, initiatorId)
    } else {
      outcome = await this.handleFailedResolution(conflict, resolutionType, initiatorId)
    }

    await this.updateConflict(conflict)

    return { success, outcome }
  }

  /**
   * Add an intervention to a conflict
   */
  async addIntervention(
    conflictId: string,
    intervenerId: string,
    interventionType: ConflictIntervention['intervention_type']
  ): Promise<boolean> {
    const conflict = this.activeConflicts.get(conflictId)
    if (!conflict || conflict.status !== 'active') return false

    const interventionSuccess = this.calculateInterventionSuccess(conflict, interventionType, intervenerId)
    const effectOnEscalation = interventionSuccess ? 
      this.getInterventionEffect(interventionType) : 
      Math.random() * 5 // Failed interventions might make things worse

    const intervention: ConflictIntervention = {
      intervener_id: intervenerId,
      intervention_type: interventionType,
      success: interventionSuccess,
      timestamp: new Date().toISOString(),
      effect_on_escalation: interventionSuccess ? -effectOnEscalation : effectOnEscalation
    }

    conflict.interventions.push(intervention)

    // Apply intervention effects
    if (interventionSuccess) {
      conflict.escalation_level = Math.max(0, conflict.escalation_level - effectOnEscalation)
      console.log(this.t('console.interventionSuccessful', {
        intervener: intervenerId,
        type: interventionType,
        reduction: effectOnEscalation
      }))
    } else {
      conflict.escalation_level = Math.min(100, conflict.escalation_level + effectOnEscalation)
      console.log(this.t('console.interventionFailed', {
        intervener: intervenerId,
        type: interventionType
      }))
    }

    // Apply emotional effects to intervener
    const trigger: EmotionalTrigger = {
      type: interventionSuccess ? 'achievement' : 'social',
      source: 'conflict_intervention',
      intensity: interventionSuccess ? 15 : -10,
      context: { 
        intervention_type: interventionType,
        success: interventionSuccess,
        conflict_id: conflictId
      }
    }

    await this.emotionalEngine.processEmotionalTrigger(intervenerId, trigger, {
      session_id: conflict.session_id,
      location: 'tavern'
    })

    await this.updateConflict(conflict)
    return interventionSuccess
  }

  /**
   * Get all active conflicts
   */
  getActiveConflicts(): ConflictState[] {
    return Array.from(this.activeConflicts.values())
  }

  /**
   * Get conflict by ID
   */
  getConflict(conflictId: string): ConflictState | null {
    return this.activeConflicts.get(conflictId) || null
  }

  // Private helper methods

  private determineConflictPhase(escalationLevel: number): ConflictPhase {
    if (escalationLevel >= 80) return this.conflictPhases.violence
    if (escalationLevel >= 60) return this.conflictPhases.confrontation
    if (escalationLevel >= 40) return this.conflictPhases.argument
    if (escalationLevel >= 20) return this.conflictPhases.disagreement
    return this.conflictPhases.tension
  }

  private async handlePhaseTransition(conflict: ConflictState, trigger: string): Promise<void> {
    // Apply phase-specific effects
    for (const participantId of conflict.participants) {
      const emotionalTrigger: EmotionalTrigger = {
        type: 'conflict',
        source: 'phase_transition',
        intensity: conflict.escalation_level / 5,
        context: {
          phase: conflict.current_phase.name,
          trigger,
          conflict_id: conflict.id
        }
      }

      await this.emotionalEngine.processEmotionalTrigger(participantId, emotionalTrigger, {
        session_id: conflict.session_id,
        location: 'tavern'
      })
    }

    // Notify witnesses
    for (const witnessId of conflict.witnesses) {
      const witnessTrigger: EmotionalTrigger = {
        type: 'environmental',
        source: 'conflict_witnessed',
        intensity: Math.min(30, conflict.escalation_level / 3),
        context: {
          phase: conflict.current_phase.name,
          participants: conflict.participants.length
        }
      }

      await this.emotionalEngine.processEmotionalTrigger(witnessId, witnessTrigger, {
        session_id: conflict.session_id,
        location: 'tavern'
      })
    }
  }

  private async applyConflictEmotionalEffects(conflict: ConflictState): Promise<void> {
    for (const participantId of conflict.participants) {
      const trigger: EmotionalTrigger = {
        type: 'conflict',
        source: 'conflict_initiated',
        intensity: conflict.escalation_level,
        context: {
          conflict_type: conflict.conflict_type,
          root_cause: conflict.root_cause,
          opponents: conflict.participants.filter(id => id !== participantId)
        }
      }

      await this.emotionalEngine.processEmotionalTrigger(participantId, trigger, {
        session_id: conflict.session_id,
        location: 'tavern'
      })
    }
  }

  private async applyEscalationEffects(
    conflict: ConflictState,
    trigger: string,
    intensity: number
  ): Promise<void> {
    for (const participantId of conflict.participants) {
      const emotionalTrigger: EmotionalTrigger = {
        type: 'conflict',
        source: 'conflict_escalation',
        intensity,
        context: {
          escalation_trigger: trigger,
          current_level: conflict.escalation_level,
          phase: conflict.current_phase.name
        }
      }

      await this.emotionalEngine.processEmotionalTrigger(participantId, emotionalTrigger, {
        session_id: conflict.session_id,
        location: 'tavern'
      })
    }
  }

  private calculateResolutionProbability(
    conflict: ConflictState,
    resolutionType: ResolutionAttempt['attempt_type'],
    initiatorId: string
  ): number {
    let baseProbability = 0.3

    // Adjust based on escalation level
    baseProbability *= (100 - conflict.escalation_level) / 100

    // Adjust based on resolution type
    const resolutionModifiers = {
      negotiation: 1.2,
      compromise: 1.0,
      submission: 0.8,
      withdrawal: 0.9,
      external_authority: 1.5
    }

    baseProbability *= resolutionModifiers[resolutionType] || 1.0

    // Adjust based on previous attempts
    const failedAttempts = conflict.resolution_attempts.filter(a => a.actual_outcome === 'failure').length
    baseProbability *= Math.pow(0.8, failedAttempts)

    return Math.max(0.05, Math.min(0.95, baseProbability))
  }

  private calculateInterventionSuccess(
    conflict: ConflictState,
    interventionType: ConflictIntervention['intervention_type'],
    intervenerId: string
  ): boolean {
    let successChance = 0.5

    // Adjust based on intervention difficulty
    successChance *= (11 - conflict.current_phase.intervention_difficulty) / 10

    // Adjust based on intervention type
    const interventionModifiers = {
      mediation: 1.2,
      distraction: 0.8,
      authority: 1.5,
      force: 0.6,
      support: 0.9
    }

    successChance *= interventionModifiers[interventionType] || 1.0

    return Math.random() < successChance
  }

  private getInterventionEffect(interventionType: ConflictIntervention['intervention_type']): number {
    const effects = {
      mediation: 25,
      distraction: 15,
      authority: 35,
      force: 20,
      support: 10
    }

    return effects[interventionType] || 15
  }

  private async resolveConflict(
    conflict: ConflictState,
    resolutionType: ResolutionAttempt['attempt_type'],
    initiatorId: string
  ): Promise<string> {
    conflict.status = 'resolved'
    conflict.current_phase = this.conflictPhases.aftermath

    // Apply resolution effects
    for (const participantId of conflict.participants) {
      const trigger: EmotionalTrigger = {
        type: 'social',
        source: 'conflict_resolved',
        intensity: -conflict.escalation_level / 2,
        context: {
          resolution_type: resolutionType,
          initiator: initiatorId,
          was_participant: true
        }
      }

      await this.emotionalEngine.processEmotionalTrigger(participantId, trigger, {
        session_id: conflict.session_id,
        location: 'tavern'
      })
    }

    this.activeConflicts.delete(conflict.id)

    return this.t('conflict.resolved', { type: resolutionType })
  }

  private async handleFailedResolution(
    conflict: ConflictState,
    resolutionType: ResolutionAttempt['attempt_type'],
    initiatorId: string
  ): Promise<string> {
    // Failed resolution might escalate the conflict
    const escalationIncrease = Math.random() * 15 + 5
    await this.escalateConflict(conflict.id, `failed_${resolutionType}`, escalationIncrease)

    return this.t('conflict.resolutionFailed', { type: resolutionType })
  }

  private async checkForAutomaticEvents(conflict: ConflictState): Promise<void> {
    // Check if conflict should automatically resolve or escalate
    if (conflict.escalation_level >= 90 && Math.random() < 0.3) {
      // High chance of external intervention at very high escalation
      await this.addIntervention(conflict.id, 'tavern_keeper', 'authority')
    }

    if (conflict.escalation_level <= 10 && Math.random() < 0.4) {
      // Low escalation might naturally resolve
      await this.attemptResolution(conflict.id, 'compromise', conflict.participants[0])
    }
  }

  private async storeConflict(conflict: ConflictState): Promise<void> {
    const { error } = await supabase
      .from('conflict_states')
      .insert({
        id: conflict.id,
        session_id: conflict.session_id,
        participants: conflict.participants,
        escalation_level: conflict.escalation_level,
        conflict_type: conflict.conflict_type,
        root_cause: conflict.root_cause,
        current_phase: conflict.current_phase.name,
        witnesses: conflict.witnesses,
        status: conflict.status
      })

    if (error) {
      console.error('Failed to store conflict:', error)
    }
  }

  private async updateConflict(conflict: ConflictState): Promise<void> {
    const { error } = await supabase
      .from('conflict_states')
      .update({
        escalation_level: conflict.escalation_level,
        current_phase: conflict.current_phase.name,
        last_escalation: conflict.last_escalation,
        status: conflict.status
      })
      .eq('id', conflict.id)

    if (error) {
      console.error('Failed to update conflict:', error)
    }
  }
}
