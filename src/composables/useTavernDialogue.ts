// Autonomous Tavern Dialogue Engine
import { ref, computed } from 'vue'
import { useAI } from './useAI'
import { useTavernNPCs } from './useTavernNPCs'
import { useTavernSessions } from './useTavernSessions'
import {
  wfrpPhrases,
  careerKnowledge,
  tavernTopics,
  moodBehaviors,
  relationshipModifiers
} from '@/data/wfrp-lore-data'
import type {
  TavernNPC,
  TavernConversation,
  TavernMessage,
  ConversationContext,
  TavernAIRequest,
  ConversationParticipant
} from '@/types/tavern'

export const useTavernDialogue = () => {
  const { generateConversationResponse } = useAI()
  const { getInteractionProbability, shouldNPCInitiateConversation, getConversationTopics } = useTavernNPCs()
  const { currentSession, createConversation, addEvent } = useTavernSessions()

  // State
  const isProcessing = ref(false)
  const conversationQueue = ref<string[]>([])
  const lastActivity = ref(Date.now())

  // Configuration
  const config = {
    minConversationInterval: 30000, // 30 seconds between conversations
    maxConversationLength: 10, // Maximum messages per conversation
    conversationTimeout: 300000, // 5 minutes conversation timeout
    npcResponseDelay: 2000, // 2 seconds delay between NPC responses
    autonomousMode: true
  }

  // Core dialogue generation
  const generateNPCDialogue = async (
    speakingNPC: TavernNPC,
    context: ConversationContext,
    promptType: 'initiate' | 'respond' | 'react' | 'interrupt' = 'respond'
  ): Promise<string> => {
    try {
      // Build enhanced prompt for WFRP tavern context
      const prompt = buildWFRPTavernPrompt(speakingNPC, context, promptType)
      
      // Use the existing AI composable with enhanced context
      const response = await generateConversationResponse({
        conversationId: 'tavern_temp', // Temporary ID for tavern conversations
        npcName: speakingNPC.name,
        npcDescription: buildNPCDescription(speakingNPC),
        context: buildContextDescription(context),
        messageHistory: context.conversation_history.map(msg => ({
          role: msg.speaker_id === 'player' ? 'user' : 'assistant',
          content: msg.content
        })),
        userMessage: prompt
      })

      return response
    } catch (error) {
      console.error('Failed to generate NPC dialogue:', error)
      return generateFallbackResponse(speakingNPC, context)
    }
  }

  // Build WFRP-specific prompt for tavern conversations
  const buildWFRPTavernPrompt = (
    npc: TavernNPC,
    context: ConversationContext,
    promptType: string
  ): string => {
    let prompt = `Jesteś ${npc.name}, ${npc.race} ${npc.career} w karczmie "${currentSession.value?.tavern_name}".

OSOBOWOŚĆ I CECHY:
- Rasa: ${npc.race}
- Zawód: ${npc.career}
- Aktualny nastrój: ${npc.current_mood}
- Osobowość: ${buildPersonalityDescription(npc)}
- Sposób mówienia: ${buildSpeechDescription(npc)}

KONTEKST SYTUACYJNY:
- Atmosfera karczmy: ${context.atmosphere.mood} (${context.atmosphere.crowdLevel})
- Pora dnia: ${context.atmosphere.timeOfDay}
- Pogoda: ${context.atmosphere.weather}
- Obecni uczestnicy: ${context.participants.map(p => p.name).join(', ')}

CELE I MOTYWACJE:
${npc.goals.map(goal => `- ${goal.description} (${goal.priority})`).join('\n')}

RELACJE:
${buildRelationshipsDescription(npc, context.participants)}

CHARAKTERYSTYCZNE ZWROTY I SŁOWNICTWO:
${buildRaceSpecificPhrases(npc)}
${buildCareerSpecificVocabulary(npc)}

INSTRUKCJE:
1. Odpowiadaj TYLKO jako ${npc.name}
2. Używaj polskiego języka z elementami starogermańskimi
3. Zachowuj spójność z osobowością i nastrojem
4. Uwzględniaj relacje z innymi postaciami
5. Reaguj na atmosferę karczmy i ostatnie wydarzenia
6. Używaj charakterystycznych zwrotów dla swojej rasy/zawodu
7. Włączaj elementy lore Warhammer Fantasy (miejsca, wydarzenia, zagrożenia)
8. Odpowiedź powinna być naturalna i nie dłuższa niż 2-3 zdania
9. Dostosuj styl mówienia do nastroju: ${getMoodSpeechStyle(npc.current_mood)}

${promptType === 'initiate' ? 'Rozpocznij nową rozmowę.' : ''}
${promptType === 'react' ? 'Zareaguj na ostatnią wypowiedź.' : ''}
${promptType === 'interrupt' ? 'Wtrąć się do rozmowy.' : ''}

Ostatnie wiadomości:
${context.conversation_history.slice(-3).map(msg => 
  `${msg.speaker_name}: ${msg.content}`
).join('\n')}

Odpowiedz jako ${npc.name}:`

    return prompt
  }

  // Build NPC description for AI context
  const buildNPCDescription = (npc: TavernNPC): string => {
    return `${npc.name} to ${npc.race} ${npc.career}. ${npc.backstory || ''} 
    Aktualny nastrój: ${npc.current_mood}. 
    Główne cechy osobowości: ${buildPersonalityDescription(npc)}.`
  }

  // Build personality description
  const buildPersonalityDescription = (npc: TavernNPC): string => {
    const traits = npc.personality.traits
    const descriptions = []
    
    if (traits.extraversion > 7) descriptions.push('towarzyski')
    else if (traits.extraversion < 4) descriptions.push('introwertyczny')
    
    if (traits.agreeableness > 7) descriptions.push('przyjazny')
    else if (traits.agreeableness < 4) descriptions.push('nieprzyjazny')
    
    if (traits.conscientiousness > 7) descriptions.push('sumienny')
    else if (traits.conscientiousness < 4) descriptions.push('niedbały')
    
    if (traits.neuroticism > 7) descriptions.push('nerwowy')
    else if (traits.neuroticism < 4) descriptions.push('spokojny')
    
    if (traits.openness > 7) descriptions.push('otwarty na nowe doświadczenia')
    else if (traits.openness < 4) descriptions.push('konserwatywny')
    
    return descriptions.join(', ')
  }

  // Build speech pattern description
  const buildSpeechDescription = (npc: TavernNPC): string => {
    const speech = npc.speech_patterns
    return `${speech.formality} styl, ${speech.verbosity} gadatliwość, akcent ${speech.accent}`
  }

  // Build relationships description
  const buildRelationshipsDescription = (npc: TavernNPC, participants: TavernNPC[]): string => {
    const relationships = []
    
    participants.forEach(participant => {
      if (participant.id !== npc.id && npc.relationships[participant.id]) {
        const rel = npc.relationships[participant.id]
        relationships.push(`${participant.name}: ${rel.type} (${rel.current_status})`)
      }
    })
    
    return relationships.length > 0 ? relationships.join('\n') : 'Brak szczególnych relacji'
  }

  // Build context description
  const buildContextDescription = (context: ConversationContext): string => {
    return `Karczma: ${context.atmosphere.mood}, ${context.atmosphere.crowdLevel} gości,
    ${context.atmosphere.timeOfDay}, pogoda: ${context.atmosphere.weather}.
    ${context.recent_events.length > 0 ?
      `Ostatnie wydarzenia: ${context.recent_events.slice(-2).map(e => e.description).join(', ')}` :
      ''}`
  }

  // Build race-specific phrases for prompts
  const buildRaceSpecificPhrases = (npc: TavernNPC): string => {
    const racePhrasesData = wfrpPhrases[npc.race]
    if (!racePhrasesData) return ''

    return `Typowe zwroty dla ${npc.race}:
- Religijne: ${racePhrasesData.religious.slice(0, 3).join(', ')}
- Przekleństwa: ${racePhrasesData.curses.slice(0, 3).join(', ')}
- Powitania: ${racePhrasesData.greetings.slice(0, 2).join(', ')}`
  }

  // Build career-specific vocabulary
  const buildCareerSpecificVocabulary = (npc: TavernNPC): string => {
    const careerData = careerKnowledge[npc.career]
    if (!careerData) return ''

    return `Wiedza zawodowa (${npc.career}):
- Tematy: ${careerData.topics.slice(0, 4).join(', ')}
- Słownictwo: ${careerData.vocabulary?.slice(0, 4).join(', ') || 'brak'}
- Obawy: ${careerData.concerns.slice(0, 3).join(', ')}`
  }

  // Get mood-based speech style
  const getMoodSpeechStyle = (mood: string): string => {
    const moodData = moodBehaviors[mood]
    return moodData?.speech_style || 'normalny, spokojny'
  }

  // Generate fallback response when AI fails
  const generateFallbackResponse = (npc: TavernNPC, context: ConversationContext): string => {
    // Use authentic WFRP phrases based on race and mood
    const racePhrasesData = wfrpPhrases[npc.race]
    const moodData = moodBehaviors[npc.current_mood]

    if (!racePhrasesData) {
      return 'Hmm...' // Ultimate fallback
    }

    // Select phrase type based on context and mood
    let phraseType: keyof typeof racePhrasesData = 'greetings'

    if (context.conversation_history.length === 0) {
      phraseType = 'greetings'
    } else if (Math.random() < 0.3) {
      phraseType = 'religious'
    } else if (npc.current_mood === 'angry' && Math.random() < 0.5) {
      phraseType = 'curses'
    } else {
      // Generate career-specific fallback
      const careerData = careerKnowledge[npc.career]
      if (careerData && Math.random() < 0.6) {
        const topics = careerData.topics
        const topic = topics[Math.floor(Math.random() * topics.length)]
        return `Ostatnio dużo myślę o ${topic}...`
      }
      phraseType = 'greetings'
    }

    const phrases = racePhrasesData[phraseType] || racePhrasesData.greetings
    let selectedPhrase = phrases[Math.floor(Math.random() * phrases.length)]

    // Add mood-based modification
    if (npc.current_mood === 'drunk') {
      selectedPhrase = selectedPhrase.replace(/\./g, '... *czkawka*')
    } else if (npc.current_mood === 'sad') {
      selectedPhrase = '*westchnienie* ' + selectedPhrase
    } else if (npc.current_mood === 'angry') {
      selectedPhrase = selectedPhrase + '!'
    }

    return selectedPhrase
  }

  // Autonomous conversation management
  const processAutonomousConversations = async (activeNPCs: TavernNPC[]): Promise<void> => {
    if (isProcessing.value || !config.autonomousMode || activeNPCs.length < 2) return
    
    try {
      isProcessing.value = true
      
      // Check if enough time has passed since last activity
      if (Date.now() - lastActivity.value < config.minConversationInterval) return
      
      // Find NPCs that want to start conversations
      const initiators = activeNPCs.filter(npc => shouldNPCInitiateConversation(npc))
      
      if (initiators.length === 0) return
      
      // Select random initiator
      const initiator = initiators[Math.floor(Math.random() * initiators.length)]
      
      // Find potential conversation partners
      const partners = activeNPCs
        .filter(npc => npc.id !== initiator.id)
        .map(npc => ({
          npc,
          probability: getInteractionProbability(initiator, npc)
        }))
        .filter(p => p.probability > 0.3)
        .sort((a, b) => b.probability - a.probability)
      
      if (partners.length === 0) return
      
      // Select conversation partners (1-3 NPCs)
      const numPartners = Math.min(Math.floor(Math.random() * 3) + 1, partners.length)
      const selectedPartners = partners.slice(0, numPartners).map(p => p.npc)
      
      // Create conversation
      await startAutonomousConversation(initiator, selectedPartners)
      
      lastActivity.value = Date.now()
      
    } catch (error) {
      console.error('Failed to process autonomous conversations:', error)
    } finally {
      isProcessing.value = false
    }
  }

  // Start autonomous conversation between NPCs
  const startAutonomousConversation = async (
    initiator: TavernNPC,
    partners: TavernNPC[]
  ): Promise<TavernConversation | null> => {
    try {
      const allParticipants = [initiator, ...partners]
      const topics = getConversationTopics(allParticipants)
      const topic = topics[Math.floor(Math.random() * topics.length)]
      
      // Create conversation participants
      const participants: ConversationParticipant[] = allParticipants.map(npc => ({
        id: npc.id,
        type: 'npc',
        name: npc.name,
        role: npc.id === initiator.id ? 'initiator' : 'participant',
        engagement_level: Math.floor(Math.random() * 5) + 6 // 6-10
      }))
      
      // Create conversation
      const conversation = await createConversation(participants, topic)
      
      if (conversation) {
        // Generate initial message from initiator
        const context: ConversationContext = {
          participants: allParticipants,
          current_topic: topic,
          mood: conversation.mood,
          atmosphere: currentSession.value!.atmosphere,
          recent_events: currentSession.value!.current_events.slice(-3),
          relationships: initiator.relationships,
          conversation_history: [],
          player_present: false
        }
        
        const initialMessage = await generateNPCDialogue(initiator, context, 'initiate')
        
        // Add initial message to conversation
        const message: TavernMessage = {
          id: `msg_${Date.now()}`,
          speaker_id: initiator.id,
          speaker_name: initiator.name,
          content: initialMessage,
          type: 'dialogue',
          timestamp: Date.now()
        }
        
        // TODO: Save message to conversation
        console.log('Autonomous conversation started:', {
          topic,
          initiator: initiator.name,
          partners: partners.map(p => p.name),
          initialMessage
        })
        
        return conversation
      }
    } catch (error) {
      console.error('Failed to start autonomous conversation:', error)
    }
    
    return null
  }

  // Conversation orchestration
  const continueConversation = async (
    conversation: TavernConversation,
    npcs: Map<string, TavernNPC>
  ): Promise<TavernMessage | null> => {
    try {
      if (!conversation.is_active || conversation.messages.length >= config.maxConversationLength) {
        return null
      }

      // Determine next speaker
      const nextSpeaker = selectNextSpeaker(conversation, npcs)
      if (!nextSpeaker) return null

      // Build conversation context
      const participants = conversation.participants
        .map(p => npcs.get(p.id))
        .filter(npc => npc !== undefined) as TavernNPC[]

      const context: ConversationContext = {
        participants,
        current_topic: conversation.topic,
        mood: conversation.mood,
        atmosphere: currentSession.value!.atmosphere,
        recent_events: currentSession.value!.current_events.slice(-3),
        relationships: nextSpeaker.relationships,
        conversation_history: conversation.messages,
        player_present: conversation.participants.some(p => p.type === 'player')
      }

      // Generate response
      const response = await generateNPCDialogue(nextSpeaker, context, 'respond')

      // Create message
      const message: TavernMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        speaker_id: nextSpeaker.id,
        speaker_name: nextSpeaker.name,
        content: response,
        type: 'dialogue',
        timestamp: Date.now(),
        reactions: generateReactions(nextSpeaker, participants, response)
      }

      return message
    } catch (error) {
      console.error('Failed to continue conversation:', error)
      return null
    }
  }

  // Select next speaker in conversation
  const selectNextSpeaker = (
    conversation: TavernConversation,
    npcs: Map<string, TavernNPC>
  ): TavernNPC | null => {
    const npcParticipants = conversation.participants
      .filter(p => p.type === 'npc')
      .map(p => ({ participant: p, npc: npcs.get(p.id) }))
      .filter(item => item.npc !== undefined) as Array<{
        participant: ConversationParticipant
        npc: TavernNPC
      }>

    if (npcParticipants.length === 0) return null

    // Get recent speakers
    const recentMessages = conversation.messages.slice(-3)
    const recentSpeakers = new Set(recentMessages.map(msg => msg.speaker_id))

    // Prefer NPCs who haven't spoken recently
    const availableSpeakers = npcParticipants.filter(
      item => !recentSpeakers.has(item.npc.id)
    )

    const candidates = availableSpeakers.length > 0 ? availableSpeakers : npcParticipants

    // Weight selection by engagement level and personality
    const weightedCandidates = candidates.map(item => {
      let weight = item.participant.engagement_level

      // Extraverted NPCs are more likely to speak
      weight += item.npc.personality.traits.extraversion / 2

      // Mood affects speaking probability
      switch (item.npc.current_mood) {
        case 'excited':
        case 'boastful':
          weight += 3
          break
        case 'happy':
        case 'friendly':
          weight += 2
          break
        case 'drunk':
          weight += 4
          break
        case 'tired':
        case 'melancholic':
          weight -= 2
          break
        case 'secretive':
        case 'suspicious':
          weight -= 3
          break
      }

      return { ...item, weight: Math.max(1, weight) }
    })

    // Select based on weighted probability
    const totalWeight = weightedCandidates.reduce((sum, item) => sum + item.weight, 0)
    let random = Math.random() * totalWeight

    for (const candidate of weightedCandidates) {
      random -= candidate.weight
      if (random <= 0) {
        return candidate.npc
      }
    }

    // Fallback to first candidate
    return weightedCandidates[0]?.npc || null
  }

  // Generate reactions from other NPCs to a message
  const generateReactions = (
    speaker: TavernNPC,
    participants: TavernNPC[],
    message: string
  ): TavernMessage['reactions'] => {
    const reactions: TavernMessage['reactions'] = []

    participants.forEach(npc => {
      if (npc.id === speaker.id) return

      // Determine reaction probability based on relationship and personality
      let reactionProbability = 0.3

      const relationship = npc.relationships[speaker.id]
      if (relationship) {
        switch (relationship.type) {
          case 'friend':
          case 'lover':
            reactionProbability += 0.4
            break
          case 'enemy':
          case 'rival':
            reactionProbability += 0.3
            break
          case 'family':
            reactionProbability += 0.5
            break
        }
      }

      // Personality affects reaction likelihood
      reactionProbability += (npc.personality.traits.agreeableness - 5) / 20
      reactionProbability += (npc.personality.traits.extraversion - 5) / 20

      if (Math.random() < reactionProbability) {
        const reactionType = selectReactionType(npc, speaker, message, relationship)
        const intensity = Math.floor(Math.random() * 5) + 3 // 3-7

        reactions?.push({
          npc_id: npc.id,
          reaction_type: reactionType,
          intensity
        })
      }
    })

    return reactions
  }

  // Select appropriate reaction type
  const selectReactionType = (
    reactor: TavernNPC,
    speaker: TavernNPC,
    message: string,
    relationship?: any
  ): 'laugh' | 'frown' | 'nod' | 'shake_head' | 'surprise' | 'anger' | 'interest' | 'boredom' => {  // ✅ NAPRAWIONO TYP ZWRACANY
    const positiveReactions: ('laugh' | 'nod' | 'interest')[] = ['laugh', 'nod', 'interest']  // ✅ NAPRAWIONO TYP
    const negativeReactions: ('frown' | 'shake_head' | 'anger')[] = ['frown', 'shake_head', 'anger']  // ✅ NAPRAWIONO TYP
    const neutralReactions: ('surprise' | 'boredom')[] = ['surprise', 'boredom']  // ✅ NAPRAWIONO TYP

    // Analyze message sentiment (simple keyword-based)
    const positiveKeywords = ['dobry', 'świetny', 'wspaniały', 'piękny', 'radość']
    const negativeKeywords = ['zły', 'okropny', 'straszny', 'nienawiść', 'smutek']

    const isPositive = positiveKeywords.some(word => message.toLowerCase().includes(word))
    const isNegative = negativeKeywords.some(word => message.toLowerCase().includes(word))

    // Base reaction on relationship and message sentiment
    if (relationship?.type === 'friend' || relationship?.type === 'lover') {
      return isNegative ? 'frown' : positiveReactions[Math.floor(Math.random() * positiveReactions.length)]
    }

    if (relationship?.type === 'enemy' || relationship?.type === 'rival') {
      return isPositive ? 'frown' : negativeReactions[Math.floor(Math.random() * negativeReactions.length)]
    }

    // Default to personality-based reaction
    if (reactor.personality.traits.agreeableness > 7) {
      return positiveReactions[Math.floor(Math.random() * positiveReactions.length)]
    }

    if (reactor.personality.traits.agreeableness < 4) {
      return negativeReactions[Math.floor(Math.random() * negativeReactions.length)]
    }

    return neutralReactions[Math.floor(Math.random() * neutralReactions.length)]
  }

  return {
    // State
    isProcessing,
    conversationQueue,
    lastActivity,
    config,

    // Core Methods
    generateNPCDialogue,
    processAutonomousConversations,
    startAutonomousConversation,
    continueConversation,

    // Orchestration Methods
    selectNextSpeaker,
    generateReactions,

    // Helper Methods
    buildWFRPTavernPrompt,
    buildNPCDescription,
    buildPersonalityDescription,
    generateFallbackResponse
  }
}
