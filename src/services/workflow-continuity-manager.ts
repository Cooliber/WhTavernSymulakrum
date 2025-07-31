// Workflow Continuity Manager - Session Persistence and Recovery
import { ref, reactive, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import type { SessionId, NPCId, EventId } from '@/types/unified-system'

export interface WorkflowState {
  session_id: SessionId
  current_step: string
  completed_steps: string[]
  workflow_data: Record<string, any>
  created_entities: {
    npcs: NPCId[]
    events: EventId[]
  }
  user_preferences: Record<string, any>
  last_activity: string
  auto_save_enabled: boolean
}

export interface WorkflowStep {
  id: string
  name: string
  description: string
  required_data: string[]
  optional_data: string[]
  validation_rules: Array<{
    field: string
    rule: string
    message: string
  }>
  next_steps: string[]
  can_skip: boolean
  auto_save: boolean
}

export interface WorkflowTemplate {
  id: string
  name: string
  description: string
  steps: WorkflowStep[]
  estimated_duration: number
  difficulty_level: 'beginner' | 'intermediate' | 'advanced'
}

export interface RecoveryPoint {
  id: string
  timestamp: string
  workflow_state: WorkflowState
  description: string
  automatic: boolean
}

export class WorkflowContinuityManager {
  private t = useI18n().t
  private currentWorkflow = ref<WorkflowState | null>(null)
  private recoveryPoints: RecoveryPoint[] = []
  private autoSaveInterval: NodeJS.Timeout | null = null
  private storageKey = 'wfrp-workflow-state'
  private recoveryPointsKey = 'wfrp-recovery-points'

  // Workflow templates
  private workflowTemplates: WorkflowTemplate[] = [
    {
      id: 'complete_session_setup',
      name: 'Kompletna Konfiguracja Sesji',
      description: 'Pełny proces tworzenia sesji z BN, środowiskiem i zdarzeniami',
      estimated_duration: 15, // minutes
      difficulty_level: 'beginner',
      steps: [
        {
          id: 'create_session',
          name: 'Utwórz Sesję',
          description: 'Stwórz nową sesję karczmy',
          required_data: ['tavern_name', 'session_name'],
          optional_data: ['description', 'max_npcs'],
          validation_rules: [
            { field: 'tavern_name', rule: 'required', message: 'Nazwa karczmy jest wymagana' },
            { field: 'session_name', rule: 'required', message: 'Nazwa sesji jest wymagana' }
          ],
          next_steps: ['setup_environment'],
          can_skip: false,
          auto_save: true
        },
        {
          id: 'setup_environment',
          name: 'Skonfiguruj Środowisko',
          description: 'Ustaw atmosferę i warunki w karczmie',
          required_data: ['lighting', 'noise_level', 'temperature'],
          optional_data: ['weather', 'special_events'],
          validation_rules: [
            { field: 'lighting', rule: 'range:0-100', message: 'Oświetlenie musi być między 0-100' }
          ],
          next_steps: ['generate_npcs'],
          can_skip: true,
          auto_save: true
        },
        {
          id: 'generate_npcs',
          name: 'Wygeneruj BN',
          description: 'Stwórz postacie niezależne dla karczmy',
          required_data: ['npc_count'],
          optional_data: ['npc_types', 'relationship_density'],
          validation_rules: [
            { field: 'npc_count', rule: 'range:1-20', message: 'Liczba BN musi być między 1-20' }
          ],
          next_steps: ['create_initial_events'],
          can_skip: false,
          auto_save: true
        },
        {
          id: 'create_initial_events',
          name: 'Utwórz Początkowe Zdarzenia',
          description: 'Dodaj pierwsze zdarzenia do osi czasu',
          required_data: ['event_count'],
          optional_data: ['event_types', 'complexity_level'],
          validation_rules: [
            { field: 'event_count', rule: 'range:1-10', message: 'Liczba zdarzeń musi być między 1-10' }
          ],
          next_steps: ['finalize_session'],
          can_skip: true,
          auto_save: true
        },
        {
          id: 'finalize_session',
          name: 'Finalizuj Sesję',
          description: 'Przejrzyj i aktywuj sesję',
          required_data: ['confirmation'],
          optional_data: ['notes'],
          validation_rules: [
            { field: 'confirmation', rule: 'required', message: 'Potwierdzenie jest wymagane' }
          ],
          next_steps: [],
          can_skip: false,
          auto_save: true
        }
      ]
    }
  ]

  // Reactive state
  public readonly state = reactive({
    has_active_workflow: false,
    current_step: '',
    progress_percentage: 0,
    can_continue: false,
    can_skip_current: false,
    recovery_points_available: 0,
    auto_save_enabled: true,
    last_save: ''
  })

  constructor() {
    this.loadWorkflowState()
    this.loadRecoveryPoints()
    this.setupAutoSave()
    this.setupBeforeUnloadHandler()
  }

  /**
   * Start a new workflow
   */
  async startWorkflow(templateId: string, initialData?: Record<string, any>): Promise<void> {
    const template = this.workflowTemplates.find(t => t.id === templateId)
    if (!template) {
      throw new Error(`Workflow template not found: ${templateId}`)
    }

    console.log(this.t('console.workflowStarted', { templateName: template.name }))

    const sessionId = this.generateSessionId()
    
    this.currentWorkflow.value = {
      session_id: sessionId,
      current_step: template.steps[0].id,
      completed_steps: [],
      workflow_data: initialData || {},
      created_entities: {
        npcs: [],
        events: []
      },
      user_preferences: {},
      last_activity: new Date().toISOString(),
      auto_save_enabled: true
    }

    this.updateState()
    this.saveWorkflowState()
    this.createRecoveryPoint('Rozpoczęcie workflow', false)
  }

  /**
   * Continue existing workflow
   */
  async continueWorkflow(): Promise<void> {
    if (!this.currentWorkflow.value) {
      throw new Error('No active workflow to continue')
    }

    console.log(this.t('console.workflowContinued', { 
      sessionId: this.currentWorkflow.value.session_id 
    }))

    this.currentWorkflow.value.last_activity = new Date().toISOString()
    this.updateState()
    this.saveWorkflowState()
  }

  /**
   * Complete current step and move to next
   */
  async completeStep(stepData: Record<string, any>): Promise<void> {
    if (!this.currentWorkflow.value) {
      throw new Error('No active workflow')
    }

    const currentStep = this.getCurrentStep()
    if (!currentStep) {
      throw new Error('Current step not found')
    }

    // Validate step data
    const validation = this.validateStepData(currentStep, stepData)
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
    }

    // Update workflow data
    this.currentWorkflow.value.workflow_data = {
      ...this.currentWorkflow.value.workflow_data,
      ...stepData
    }

    // Mark step as completed
    this.currentWorkflow.value.completed_steps.push(currentStep.id)

    // Move to next step
    const nextStep = this.getNextStep(currentStep)
    if (nextStep) {
      this.currentWorkflow.value.current_step = nextStep.id
    }

    this.currentWorkflow.value.last_activity = new Date().toISOString()
    
    console.log(this.t('console.workflowStepCompleted', { 
      stepName: currentStep.name,
      nextStep: nextStep?.name || 'Brak'
    }))

    this.updateState()
    this.saveWorkflowState()

    // Create recovery point if step requires it
    if (currentStep.auto_save) {
      this.createRecoveryPoint(`Ukończono: ${currentStep.name}`, true)
    }
  }

  /**
   * Skip current step (if allowed)
   */
  async skipStep(): Promise<void> {
    if (!this.currentWorkflow.value) {
      throw new Error('No active workflow')
    }

    const currentStep = this.getCurrentStep()
    if (!currentStep || !currentStep.can_skip) {
      throw new Error('Current step cannot be skipped')
    }

    // Move to next step without completing current
    const nextStep = this.getNextStep(currentStep)
    if (nextStep) {
      this.currentWorkflow.value.current_step = nextStep.id
    }

    this.currentWorkflow.value.last_activity = new Date().toISOString()
    
    console.log(this.t('console.workflowStepSkipped', { stepName: currentStep.name }))

    this.updateState()
    this.saveWorkflowState()
  }

  /**
   * Go back to previous step
   */
  async goToPreviousStep(): Promise<void> {
    if (!this.currentWorkflow.value || this.currentWorkflow.value.completed_steps.length === 0) {
      throw new Error('Cannot go to previous step')
    }

    // Remove last completed step
    const previousStepId = this.currentWorkflow.value.completed_steps.pop()!
    this.currentWorkflow.value.current_step = previousStepId

    this.currentWorkflow.value.last_activity = new Date().toISOString()
    
    console.log(this.t('console.workflowStepReverted', { stepId: previousStepId }))

    this.updateState()
    this.saveWorkflowState()
  }

  /**
   * Save current workflow state
   */
  async saveWorkflowState(): Promise<void> {
    if (!this.currentWorkflow.value) return

    try {
      const stateData = JSON.stringify(this.currentWorkflow.value)
      localStorage.setItem(this.storageKey, stateData)
      
      this.state.last_save = new Date().toLocaleTimeString('pl-PL')
      
      console.log(this.t('console.workflowStateSaved'))
      
    } catch (error) {
      console.error('Failed to save workflow state:', error)
      throw error
    }
  }

  /**
   * Load workflow state from storage
   */
  loadWorkflowState(): void {
    try {
      const stateData = localStorage.getItem(this.storageKey)
      if (stateData) {
        this.currentWorkflow.value = JSON.parse(stateData)
        this.updateState()
        
        console.log(this.t('console.workflowStateLoaded', { 
          sessionId: this.currentWorkflow.value?.session_id 
        }))
      }
    } catch (error) {
      console.error('Failed to load workflow state:', error)
      this.clearWorkflowState()
    }
  }

  /**
   * Clear current workflow state
   */
  clearWorkflowState(): void {
    this.currentWorkflow.value = null
    localStorage.removeItem(this.storageKey)
    this.updateState()
    
    console.log(this.t('console.workflowStateCleared'))
  }

  /**
   * Create a recovery point
   */
  createRecoveryPoint(description: string, automatic: boolean = true): void {
    if (!this.currentWorkflow.value) return

    const recoveryPoint: RecoveryPoint = {
      id: this.generateRecoveryPointId(),
      timestamp: new Date().toISOString(),
      workflow_state: JSON.parse(JSON.stringify(this.currentWorkflow.value)),
      description,
      automatic
    }

    this.recoveryPoints.push(recoveryPoint)

    // Keep only recent recovery points (last 10)
    if (this.recoveryPoints.length > 10) {
      this.recoveryPoints = this.recoveryPoints.slice(-10)
    }

    this.saveRecoveryPoints()
    this.state.recovery_points_available = this.recoveryPoints.length

    console.log(this.t('console.recoveryPointCreated', { description }))
  }

  /**
   * Restore from recovery point
   */
  async restoreFromRecoveryPoint(recoveryPointId: string): Promise<void> {
    const recoveryPoint = this.recoveryPoints.find(rp => rp.id === recoveryPointId)
    if (!recoveryPoint) {
      throw new Error('Recovery point not found')
    }

    this.currentWorkflow.value = JSON.parse(JSON.stringify(recoveryPoint.workflow_state))
    this.updateState()
    this.saveWorkflowState()

    console.log(this.t('console.workflowRestoredFromRecoveryPoint', { 
      description: recoveryPoint.description 
    }))
  }

  /**
   * Get available recovery points
   */
  getRecoveryPoints(): RecoveryPoint[] {
    return [...this.recoveryPoints].reverse() // Most recent first
  }

  /**
   * Get current workflow progress
   */
  getWorkflowProgress(): {
    current_step: WorkflowStep | null
    completed_steps: WorkflowStep[]
    remaining_steps: WorkflowStep[]
    progress_percentage: number
    estimated_time_remaining: number
  } {
    if (!this.currentWorkflow.value) {
      return {
        current_step: null,
        completed_steps: [],
        remaining_steps: [],
        progress_percentage: 0,
        estimated_time_remaining: 0
      }
    }

    const template = this.getCurrentTemplate()
    if (!template) {
      return {
        current_step: null,
        completed_steps: [],
        remaining_steps: [],
        progress_percentage: 0,
        estimated_time_remaining: 0
      }
    }

    const currentStep = this.getCurrentStep()
    const completedSteps = template.steps.filter(step => 
      this.currentWorkflow.value!.completed_steps.includes(step.id))
    const remainingSteps = template.steps.filter(step => 
      !this.currentWorkflow.value!.completed_steps.includes(step.id) && 
      step.id !== this.currentWorkflow.value!.current_step)

    const progressPercentage = (completedSteps.length / template.steps.length) * 100
    const estimatedTimeRemaining = (remainingSteps.length + 1) * (template.estimated_duration / template.steps.length)

    return {
      current_step: currentStep,
      completed_steps: completedSteps,
      remaining_steps: remainingSteps,
      progress_percentage: Math.round(progressPercentage),
      estimated_time_remaining: Math.round(estimatedTimeRemaining)
    }
  }

  // Private methods

  private getCurrentTemplate(): WorkflowTemplate | null {
    // For now, assume we're using the first template
    // In a real implementation, this would be stored in the workflow state
    return this.workflowTemplates[0]
  }

  private getCurrentStep(): WorkflowStep | null {
    if (!this.currentWorkflow.value) return null

    const template = this.getCurrentTemplate()
    if (!template) return null

    return template.steps.find(step => step.id === this.currentWorkflow.value!.current_step) || null
  }

  private getNextStep(currentStep: WorkflowStep): WorkflowStep | null {
    const template = this.getCurrentTemplate()
    if (!template || currentStep.next_steps.length === 0) return null

    // For simplicity, take the first next step
    const nextStepId = currentStep.next_steps[0]
    return template.steps.find(step => step.id === nextStepId) || null
  }

  private validateStepData(step: WorkflowStep, data: Record<string, any>): {
    valid: boolean
    errors: string[]
  } {
    const errors: string[] = []

    // Check required fields
    for (const field of step.required_data) {
      if (!(field in data) || data[field] === null || data[field] === undefined || data[field] === '') {
        const rule = step.validation_rules.find(r => r.field === field)
        errors.push(rule?.message || `${field} is required`)
      }
    }

    // Check validation rules
    for (const rule of step.validation_rules) {
      if (rule.field in data) {
        const isValid = this.validateField(data[rule.field], rule.rule)
        if (!isValid) {
          errors.push(rule.message)
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  private validateField(value: any, rule: string): boolean {
    if (rule === 'required') {
      return value !== null && value !== undefined && value !== ''
    }

    if (rule.startsWith('range:')) {
      const [min, max] = rule.substring(6).split('-').map(Number)
      const numValue = Number(value)
      return !isNaN(numValue) && numValue >= min && numValue <= max
    }

    return true
  }

  private updateState(): void {
    this.state.has_active_workflow = this.currentWorkflow.value !== null
    
    if (this.currentWorkflow.value) {
      const progress = this.getWorkflowProgress()
      this.state.current_step = progress.current_step?.name || ''
      this.state.progress_percentage = progress.progress_percentage
      this.state.can_continue = true
      this.state.can_skip_current = progress.current_step?.can_skip || false
      this.state.auto_save_enabled = this.currentWorkflow.value.auto_save_enabled
    } else {
      this.state.current_step = ''
      this.state.progress_percentage = 0
      this.state.can_continue = false
      this.state.can_skip_current = false
      this.state.auto_save_enabled = true
    }
  }

  private setupAutoSave(): void {
    this.autoSaveInterval = setInterval(() => {
      if (this.currentWorkflow.value && this.currentWorkflow.value.auto_save_enabled) {
        this.saveWorkflowState()
      }
    }, 30000) // Auto-save every 30 seconds
  }

  private setupBeforeUnloadHandler(): void {
    window.addEventListener('beforeunload', (event) => {
      if (this.currentWorkflow.value) {
        this.saveWorkflowState()
        this.createRecoveryPoint('Zamknięcie przeglądarki', true)
        
        // Show confirmation dialog
        event.preventDefault()
        event.returnValue = this.t('workflow.confirmLeave')
        return this.t('workflow.confirmLeave')
      }
    })
  }

  private saveRecoveryPoints(): void {
    try {
      const data = JSON.stringify(this.recoveryPoints)
      localStorage.setItem(this.recoveryPointsKey, data)
    } catch (error) {
      console.error('Failed to save recovery points:', error)
    }
  }

  private loadRecoveryPoints(): void {
    try {
      const data = localStorage.getItem(this.recoveryPointsKey)
      if (data) {
        this.recoveryPoints = JSON.parse(data)
        this.state.recovery_points_available = this.recoveryPoints.length
      }
    } catch (error) {
      console.error('Failed to load recovery points:', error)
      this.recoveryPoints = []
    }
  }

  private generateSessionId(): SessionId {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  private generateRecoveryPointId(): string {
    return `recovery-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}
