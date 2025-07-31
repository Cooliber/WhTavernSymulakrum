// Tavern Engine - Orchestrates all tavern activities
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useTavernSessions } from './useTavernSessions'
import { useTavernNPCs } from './useTavernNPCs'
import { useTavernDialogue } from './useTavernDialogue'
import { useTavernRealtime } from './useTavernRealtime'
import { useI18n } from './useI18n'
import { AutomaticNPCGenerator } from '@/services/automatic-npc-generator'
import { AutonomousTimelineEngine } from '@/services/autonomous-timeline-engine'
import { wfrpNPCTemplates, relationshipTemplates } from '@/data/wfrp-npc-templates'
import type { TavernEngineState, TavernNPC, TavernConversation } from '@/types/tavern'

export const useTavernEngine = () => {
  const { t } = useI18n()

  const {
    currentSession,
    createSession,
    loadActiveSession,
    endSession,
    addNPCToSession,
    removeNPCFromSession,
    addEvent,
    activeConversations,
    addMessageToConversation
  } = useTavernSessions()

  const {
    npcs,
    npcList,
    loadNPCs,
    createNPC,
    updateNPCMood,
    addRelationship
  } = useTavernNPCs()

  const {
    processAutonomousConversations,
    continueConversation,
    config: dialogueConfig
  } = useTavernDialogue()

  const {
    connect: connectRealtime,
    disconnect: disconnectRealtime,
    on: onRealtimeEvent,
    broadcastMessage
  } = useTavernRealtime()

  // Enhanced AI systems
  const autoNPCGenerator = new AutomaticNPCGenerator()
  const autonomousTimeline = new AutonomousTimelineEngine()

  // Engine state
  const engineState = ref<TavernEngineState>({
    session: null,
    npcs: new Map(),
    active_conversations: new Map(),
    conversation_queue: [],
    last_activity: Date.now(),
    auto_mode: true,
    player_focus: undefined
  })

  const isRunning = ref(false)
  const engineInterval = ref<NodeJS.Timeout | null>(null)

  // Configuration
  const engineConfig = {
    tickInterval: 10000, // 10 seconds
    atmosphereUpdateInterval: 300000, // 5 minutes
    npcMoodUpdateInterval: 180000, // 3 minutes
    maxActiveNPCs: 8,
    conversationContinuationProbability: 0.7
  }

  // Computed
  const activeNPCs = computed(() => {
    if (!currentSession.value) return []
    return currentSession.value.active_npcs
      .map(id => npcs.get(id))
      .filter(npc => npc !== undefined) as TavernNPC[]
  })

  const engineStatus = computed(() => ({
    running: isRunning.value,
    sessionActive: !!currentSession.value?.is_active,
    activeNPCCount: activeNPCs.value.length,
    activeConversationCount: activeConversations.value.length,
    lastActivity: engineState.value.last_activity
  }))

  // Engine lifecycle
  const startEngine = async (campaignId?: string): Promise<boolean> => {
    try {
      if (isRunning.value) return true

      // Load or create session
      let session = await loadActiveSession()
      if (!session) {
        session = await createSession(campaignId)
      }

      if (!session) {
        console.error(t('console.failedToCreateSession'))
        return false
      }

      // Load NPCs
      await loadNPCs()

      // Initialize with template NPCs if none exist
      if (npcList.value.length === 0) {
        await initializeTemplateNPCs()
      }

      // Add some NPCs to the session if empty
      if (session.active_npcs.length === 0) {
        await populateInitialNPCs()
      }

      // Update engine state
      engineState.value.session = session
      engineState.value.npcs = npcs
      engineState.value.last_activity = Date.now()

      // Connect to real-time updates
      await connectRealtime(session.id)

      // Set up real-time event handlers
      setupRealtimeHandlers()

      // Start engine loop
      isRunning.value = true
      startEngineLoop()

      // Start autonomous timeline
      await autonomousTimeline.startTimeline(session.id)

      // Start automatic NPC generation with default settings
      autoNPCGenerator.start({
        maxNPCs: 8,
        interval: 15,
        timeInfluence: 70,
        contextual: true,
        enabled: true
      })

      console.log(t('console.tavernEngineStarted'))
      return true
    } catch (error) {
      console.error(t('console.failedToStartEngine'), error)
      return false
    }
  }

  const stopEngine = async (): Promise<boolean> => {
    try {
      isRunning.value = false

      if (engineInterval.value) {
        clearInterval(engineInterval.value)
        engineInterval.value = null
      }

      // Stop autonomous systems
      autonomousTimeline.stopTimeline()
      autoNPCGenerator.stop()

      // Disconnect from real-time updates
      await disconnectRealtime()

      // End current session
      if (currentSession.value?.is_active) {
        await endSession()
      }

      console.log(t('console.tavernEngineStopped'))
      return true
    } catch (error) {
      console.error(t('console.failedToStopEngine'), error)
      return false
    }
  }

  // Engine main loop
  const startEngineLoop = () => {
    if (engineInterval.value) {
      clearInterval(engineInterval.value)
    }

    engineInterval.value = setInterval(async () => {
      if (!isRunning.value || !currentSession.value?.is_active) return

      try {
        await engineTick()
      } catch (error) {
        console.error('Engine tick error:', error)
      }
    }, engineConfig.tickInterval)
  }

  const engineTick = async () => {
    const now = Date.now()

    // Update atmosphere periodically
    if (now - engineState.value.last_activity > engineConfig.atmosphereUpdateInterval) {
      await updateAtmosphere()
    }

    // Update NPC moods
    if (Math.random() < 0.1) { // 10% chance per tick
      await updateRandomNPCMood()
    }

    // Process autonomous conversations
    if (engineState.value.auto_mode && activeNPCs.value.length >= 2) {
      await processAutonomousConversations(activeNPCs.value)
    }

    // Continue existing conversations
    await continueExistingConversations()

    // Random events
    if (Math.random() < 0.05) { // 5% chance per tick
      await generateRandomEvent()
    }

    engineState.value.last_activity = now
  }

  // Initialize template NPCs
  const initializeTemplateNPCs = async () => {
    console.log('Initializing template NPCs...')
    
    for (const template of wfrpNPCTemplates) {
      await createNPC(template)
    }

    // Add relationships between NPCs
    for (const relTemplate of relationshipTemplates) {
      const fromNPC = npcList.value.find(npc => npc.name === relTemplate.from)
      const toNPC = npcList.value.find(npc => npc.name === relTemplate.to)
      
      if (fromNPC && toNPC) {
        await addRelationship(fromNPC.id, toNPC.id, {
          npc_id: toNPC.id,
          ...relTemplate.relationship
        })
      }
    }
  }

  // Populate initial NPCs in tavern
  const populateInitialNPCs = async () => {
    const availableNPCs = npcList.value.filter(npc => !npc.is_template)
    const numToAdd = Math.min(4, availableNPCs.length) // Start with 4 NPCs
    
    for (let i = 0; i < numToAdd; i++) {
      const npc = availableNPCs[i]
      await addNPCToSession(npc.id)
    }
  }

  // Update tavern atmosphere
  const updateAtmosphere = async () => {
    if (!currentSession.value) return

    const hour = new Date().getHours()
    let newMood = currentSession.value.atmosphere.mood
    let newCrowdLevel = currentSession.value.atmosphere.crowdLevel

    // Time-based atmosphere changes
    if (hour >= 18 && hour < 22) { // Evening - busier
      newCrowdLevel = 'busy'
      newMood = 'jovial'
    } else if (hour >= 22 || hour < 2) { // Night - rowdier
      newCrowdLevel = 'moderate'
      newMood = Math.random() < 0.3 ? 'tense' : 'casual'
    } else if (hour >= 6 && hour < 12) { // Morning - quiet
      newCrowdLevel = 'sparse'
      newMood = 'casual'
    }

    // Random atmosphere events
    if (Math.random() < 0.2) {
      const moods = ['jovial', 'tense', 'mysterious', 'casual', 'festive']
      newMood = moods[Math.floor(Math.random() * moods.length)] as any
    }

    // Update if changed
    if (newMood !== currentSession.value.atmosphere.mood || 
        newCrowdLevel !== currentSession.value.atmosphere.crowdLevel) {
      
      await addEvent({
        type: 'atmosphere_change',
        description: `Atmosfera w karczmie się zmieniła - teraz jest ${newMood}`,
        participants: [],
        impact: 'minor'
      })
    }
  }

  // Update random NPC mood
  const updateRandomNPCMood = async () => {
    if (activeNPCs.value.length === 0) return

    const randomNPC = activeNPCs.value[Math.floor(Math.random() * activeNPCs.value.length)]
    const moods = ['happy', 'sad', 'neutral', 'excited', 'tired', 'friendly', 'drunk']
    const newMood = moods[Math.floor(Math.random() * moods.length)] as any

    if (newMood !== randomNPC.current_mood) {
      await updateNPCMood(randomNPC.id, newMood)
      
      await addEvent({
        type: 'mood_change',
        description: `${randomNPC.name} wygląda na ${newMood}`,
        participants: [randomNPC.id],
        impact: 'minor'
      })
    }
  }

  // Continue existing conversations
  const continueExistingConversations = async () => {
    for (const conversation of activeConversations.value) {
      if (Math.random() < engineConfig.conversationContinuationProbability) {
        const message = await continueConversation(conversation, npcs)
        if (message) {
          console.log(`Conversation continued: ${message.speaker_name}: ${message.content}`)
        }
      }
    }
  }

  // Generate random tavern events
  const generateRandomEvent = async () => {
    const events = [
      {
        type: 'news' as const,
        description: 'Podróżnik przynosi wieści z Altdorfu',
        impact: 'minor' as const
      },
      {
        type: 'accident' as const,
        description: 'Ktoś przewrócił kufel piwa',
        impact: 'minor' as const
      },
      {
        type: 'performance' as const,
        description: 'Bard zaczyna śpiewać pieśń o bohaterach',
        impact: 'moderate' as const
      },
      {
        type: 'argument' as const,
        description: 'Dwóch gości zaczyna się kłócić',
        impact: 'moderate' as const
      }
    ]

    const event = events[Math.floor(Math.random() * events.length)]
    
    await addEvent({
      ...event,
      participants: [],
    })
  }

  // Public API
  const addRandomNPC = async (): Promise<boolean> => {
    if (!currentSession.value || activeNPCs.value.length >= engineConfig.maxActiveNPCs) {
      return false
    }

    const availableNPCs = npcList.value.filter(npc => 
      !currentSession.value!.active_npcs.includes(npc.id)
    )

    if (availableNPCs.length === 0) return false

    const randomNPC = availableNPCs[Math.floor(Math.random() * availableNPCs.length)]
    return await addNPCToSession(randomNPC.id)
  }

  const removeNPC = async (npcId: string): Promise<boolean> => {
    return await removeNPCFromSession(npcId)
  }

  // Real-time event handlers
  const setupRealtimeHandlers = () => {
    // Handle session changes
    onRealtimeEvent('session_change', (event: any) => {
      console.log('Session change received:', event)
      // Reload session data if needed
    })

    // Handle conversation changes
    onRealtimeEvent('conversation_change', (event: any) => {
      console.log('Conversation change received:', event)
      // Update local conversation state
    })

    // Handle NPC changes
    onRealtimeEvent('npc_change', (event: any) => {
      console.log('NPC change received:', event)
      // Update local NPC state
    })

    // Handle new messages
    onRealtimeEvent('new_message', (message: any) => {
      console.log('New message received:', message)
      // Update conversation with new message
    })

    // Handle user presence
    onRealtimeEvent('user_joined', (data: any) => {
      console.log('User joined tavern:', data)
    })

    onRealtimeEvent('user_left', (data: any) => {
      console.log('User left tavern:', data)
    })
  }

  // Enhanced conversation continuation with real-time updates
  const continueExistingConversationsEnhanced = async () => {
    for (const conversation of activeConversations.value) {
      if (Math.random() < engineConfig.conversationContinuationProbability) {
        const message = await continueConversation(conversation, npcs)
        if (message) {
          console.log(`Conversation continued: ${message.speaker_name}: ${message.content}`)

          // Broadcast the message to all connected clients
          await broadcastMessage(conversation.id, message)

          // Persist message to database
          await addMessageToConversation(conversation.id, {
            speaker_id: message.speaker_id,
            speaker_name: message.speaker_name,
            content: message.content,
            type: message.type,
            timestamp: message.timestamp,
            reactions: message.reactions
          })
        }
      }
    }
  }

  // Cleanup
  onUnmounted(() => {
    if (engineInterval.value) {
      clearInterval(engineInterval.value)
    }
    disconnectRealtime()
  })

  return {
    // State
    engineState,
    isRunning,
    engineStatus,
    activeNPCs,
    currentSession,
    activeConversations,

    // Lifecycle
    startEngine,
    stopEngine,

    // Public API
    addRandomNPC,
    removeNPC,

    // Enhanced AI Systems
    getAutoNPCSettings: () => autoNPCGenerator.getSettings(),
    updateAutoNPCSettings: (settings: any) => autoNPCGenerator.updateSettings(settings),
    getAutoNPCStatistics: () => autoNPCGenerator.getStatistics(),

    // Configuration
    engineConfig,
    dialogueConfig
  }
}
