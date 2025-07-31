// Enhanced Tavern NPC Management Composable with AI Agent Integration
import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { useI18n } from './useI18n'
import { relationshipModifiers, moodBehaviors, tavernTopics, careerKnowledge } from '@/data/wfrp-lore-data'
import { WFRPNPCAgent } from '@/services/wfrp-npc-agent'
import { EmotionalIntelligenceEngine } from '@/services/emotional-intelligence-engine'
import type {
  TavernNPC,
  NPCPersonality,
  NPCRelationship,
  NPCGoal,
  SpeechPatterns,
  WFRPRace,
  NPCMood
} from '@/types/tavern'
import type {
  WFRPPersonality,
  BehaviorPatterns,
  NPCAgentConfig
} from '@/types/ai-agents'

export const useTavernNPCs = () => {
  const { tables, user } = useSupabase()
  const { t } = useI18n()

  // State
  const npcs = ref<Map<string, TavernNPC>>(new Map())
  const npcAgents = ref<Map<string, WFRPNPCAgent>>(new Map())
  const emotionalEngine = new EmotionalIntelligenceEngine()
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const npcList = computed(() => Array.from(npcs.value.values()))
  const activeNPCs = computed(() => npcList.value.filter(npc => !npc.is_template))
  const templateNPCs = computed(() => npcList.value.filter(npc => npc.is_template))
  const autonomousNPCs = computed(() => activeNPCs.value.filter(npc => npcAgents.value.has(npc.id)))
  const agentList = computed(() => Array.from(npcAgents.value.values()))

  // WFRP Race and Career Data
  const wfrpRaces: WFRPRace[] = [
    'Człowiek', 'Elf', 'Krasnolud', 'Niziołek', 'Ork', 'Goblin', 'Skaven', 'Beastman', 'Mutant'
  ]

  const wfrpCareers = {
    'Człowiek': [
      'Kupiec', 'Żołnierz', 'Rzemieślnik', 'Uczony', 'Szlachcic', 'Chłop', 'Złodziej', 
      'Kapłan', 'Mag', 'Łowca nagród', 'Bard', 'Strażnik', 'Marynarz', 'Górnik'
    ],
    'Elf': [
      'Mag', 'Strażnik', 'Łucznik', 'Bard', 'Uczony', 'Kupiec', 'Rzemieślnik', 'Szpieg'
    ],
    'Krasnolud': [
      'Górnik', 'Rzemieślnik', 'Wojownik', 'Inżynier', 'Kupiec', 'Strażnik', 'Kowal'
    ],
    'Niziołek': [
      'Chłop', 'Kucharz', 'Złodziej', 'Kupiec', 'Rzemieślnik', 'Strażnik'
    ]
  }

  // NPC Generation Templates
  const personalityTemplates = {
    merchant: {
      traits: { openness: 7, agreeableness: 6, conscientiousness: 8, neuroticism: 4, extraversion: 7 },
      motivations: ['zysk', 'reputacja', 'bezpieczeństwo handlu'],
      fears: ['bankructwo', 'rabusie', 'konkurencja'],
      values: ['uczciwość w interesach', 'rodzina', 'stabilność']
    },
    soldier: {
      traits: { openness: 4, agreeableness: 5, conscientiousness: 8, neuroticism: 3, extraversion: 6 },
      motivations: ['honor', 'obowiązek', 'towarzysze broni'],
      fears: ['tchórzostwo', 'zdrada', 'śmierć bez honoru'],
      values: ['lojalność', 'dyscyplina', 'odwaga']
    },
    scholar: {
      traits: { openness: 9, agreeableness: 5, conscientiousness: 7, neuroticism: 6, extraversion: 4 },
      motivations: ['wiedza', 'odkrycia', 'uznanie'],
      fears: ['ignorancja', 'zapomnienie', 'spalenie książek'],
      values: ['prawda', 'mądrość', 'edukacja']
    },
    thief: {
      traits: { openness: 6, agreeableness: 3, conscientiousness: 4, neuroticism: 5, extraversion: 5 },
      motivations: ['przetrwanie', 'wolność', 'łatwy zysk'],
      fears: ['więzienie', 'tortury', 'zdrada'],
      values: ['niezależność', 'spryt', 'lojalność wobec gildii']
    }
  }

  // Methods
  const loadNPCs = async () => {
    try {
      loading.value = true
      error.value = null

      const { data, error: dbError } = await tables.tavern_npcs()
        .select('*')
        .order('created_at', { ascending: false })

      if (dbError) throw dbError

      if (data) {
        npcs.value.clear()
        data.forEach(npc => npcs.value.set(npc.id, npc))
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load NPCs'
      console.error('Failed to load NPCs:', err)
    } finally {
      loading.value = false
    }
  }

  const createNPC = async (npcData: Partial<TavernNPC>): Promise<TavernNPC | null> => {
    try {
      loading.value = true
      error.value = null

      const { data, error: dbError } = await tables.tavern_npcs()
        .insert({
          name: npcData.name || generateRandomName(),
          race: npcData.race || getRandomRace(),
          career: npcData.career || getRandomCareer(npcData.race),
          personality: npcData.personality || generatePersonality(),
          relationships: npcData.relationships || {},
          current_mood: npcData.current_mood || 'neutral',
          goals: npcData.goals || generateRandomGoals(),
          backstory: npcData.backstory,
          speech_patterns: npcData.speech_patterns || generateSpeechPatterns(),
          is_template: npcData.is_template || false
        })
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        npcs.value.set(data.id, data)
        return data
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create NPC'
      console.error('Failed to create NPC:', err)
    } finally {
      loading.value = false
    }
    return null
  }

  // Enhanced NPC Creation with AI Agent Integration
  const createAutonomousNPC = async (
    sessionId: string,
    npcData: Partial<TavernNPC> = {},
    behaviorPatterns?: Partial<BehaviorPatterns>
  ): Promise<TavernNPC | null> => {
    try {
      loading.value = true
      error.value = null

      // Create basic NPC first
      const npc = await createNPC(sessionId, npcData)
      if (!npc) return null

      // Generate WFRP personality for AI agent
      const wfrpPersonality: WFRPPersonality = generateWFRPPersonality(npc)

      // Create AI agent for this NPC
      const agent = new WFRPNPCAgent(npc)
      await agent.initialize(wfrpPersonality)

      // Store agent reference
      npcAgents.value.set(npc.id, agent)

      console.log(t('console.autonomousNPCCreated', { name: npc.name }))
      return npc

    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create autonomous NPC'
      console.error('Failed to create autonomous NPC:', err)
      return null
    } finally {
      loading.value = false
    }
  }

  const createNPCFromTemplate = async (
    sessionId: string,
    templateId: string,
    customizations: Partial<TavernNPC> = {}
  ): Promise<TavernNPC | null> => {
    try {
      const template = npcs.value.get(templateId)
      if (!template || !template.is_template) {
        throw new Error('Template not found or invalid')
      }

      // Create NPC based on template with customizations
      const npcData: Partial<TavernNPC> = {
        ...template,
        ...customizations,
        id: undefined, // Let database generate new ID
        is_template: false,
        name: customizations.name || generateRandomName(),
        relationships: {}, // Start with empty relationships
        goals: generateRandomGoals() // Generate new goals
      }

      return await createAutonomousNPC(sessionId, npcData)

    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create NPC from template'
      console.error('Failed to create NPC from template:', err)
      return null
    }
  }

  const generateRandomNPC = async (
    sessionId: string,
    racePreference?: WFRPRace,
    personalityType?: 'friendly' | 'hostile' | 'neutral' | 'mysterious'
  ): Promise<TavernNPC | null> => {
    try {
      const race = racePreference || getRandomRace()
      const career = getRandomCareer(race)
      const personality = generatePersonalityByType(personalityType)

      const npcData: Partial<TavernNPC> = {
        name: generateRandomName(),
        race,
        career,
        personality,
        backstory: generateBackstory(race, career),
        speech_patterns: generateSpeechPatterns(),
        current_mood: getRandomMood(),
        goals: generateRandomGoals()
      }

      return await createAutonomousNPC(sessionId, npcData)

    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to generate random NPC'
      console.error('Failed to generate random NPC:', err)
      return null
    }
  }

  // AI Agent Management
  const activateNPCAgent = async (npcId: string): Promise<boolean> => {
    try {
      const npc = npcs.value.get(npcId)
      if (!npc) return false

      if (npcAgents.value.has(npcId)) {
        console.log(`Agent for ${npc.name} is already active`)
        return true
      }

      const wfrpPersonality = generateWFRPPersonality(npc)
      const agent = new WFRPNPCAgent(npc)
      await agent.initialize(wfrpPersonality)

      npcAgents.value.set(npcId, agent)
      console.log(t('console.npcAgentActivated', { name: npc.name }))
      return true

    } catch (err) {
      console.error('Failed to activate NPC agent:', err)
      return false
    }
  }

  const deactivateNPCAgent = async (npcId: string): Promise<boolean> => {
    try {
      const agent = npcAgents.value.get(npcId)
      if (!agent) return true

      await agent.deactivate()
      npcAgents.value.delete(npcId)

      const npc = npcs.value.get(npcId)
      console.log(t('console.npcAgentDeactivated', { name: npc?.name || npcId }))
      return true

    } catch (err) {
      console.error('Failed to deactivate NPC agent:', err)
      return false
    }
  }

  const getNPCAgent = (npcId: string): WFRPNPCAgent | null => {
    return npcAgents.value.get(npcId) || null
  }

  const updateNPC = async (npcId: string, updates: Partial<TavernNPC>): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null

      const { data, error: dbError } = await tables.tavern_npcs()
        .update(updates)
        .eq('id', npcId)
        .select()
        .single()

      if (dbError) throw dbError

      if (data) {
        npcs.value.set(data.id, data)
        return true
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to update NPC'
      console.error('Failed to update NPC:', err)
    } finally {
      loading.value = false
    }
    return false
  }

  const deleteNPC = async (npcId: string): Promise<boolean> => {
    try {
      loading.value = true
      error.value = null

      const { error: dbError } = await tables.tavern_npcs()
        .delete()
        .eq('id', npcId)

      if (dbError) throw dbError

      npcs.value.delete(npcId)
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to delete NPC'
      console.error('Failed to delete NPC:', err)
    } finally {
      loading.value = false
    }
    return false
  }

  const updateNPCMood = async (npcId: string, mood: NPCMood): Promise<boolean> => {
    return updateNPC(npcId, { current_mood: mood })
  }

  const addRelationship = async (npcId: string, targetNpcId: string, relationship: NPCRelationship): Promise<boolean> => {
    const npc = npcs.value.get(npcId)
    if (!npc) return false

    const updatedRelationships = {
      ...npc.relationships,
      [targetNpcId]: relationship
    }

    return updateNPC(npcId, { relationships: updatedRelationships })
  }

  const removeRelationship = async (npcId: string, targetNpcId: string): Promise<boolean> => {
    const npc = npcs.value.get(npcId)
    if (!npc) return false

    const updatedRelationships = { ...npc.relationships }
    delete updatedRelationships[targetNpcId]

    return updateNPC(npcId, { relationships: updatedRelationships })
  }

  // Helper Functions
  const generateRandomName = (): string => {
    const humanNames = [
      'Heinrich', 'Gretchen', 'Wilhelm', 'Brunhilde', 'Klaus', 'Ingrid', 'Otto', 'Helga',
      'Friedrich', 'Ursula', 'Gunther', 'Bertha', 'Ludwig', 'Gertrude', 'Siegfried', 'Mathilde'
    ]
    const elfNames = [
      'Aelindra', 'Thalorin', 'Silvyr', 'Elenion', 'Caelynn', 'Valdris', 'Lyralei', 'Aelar'
    ]
    const dwarfNames = [
      'Thorek', 'Grimm', 'Borin', 'Dain', 'Nali', 'Dura', 'Balin', 'Ori'
    ]
    const halflingNames = [
      'Bilbo', 'Rosie', 'Samwise', 'Peregrin', 'Meriadoc', 'Lobelia', 'Otho', 'Poppy'
    ]
    
    const allNames = [...humanNames, ...elfNames, ...dwarfNames, ...halflingNames]
    return allNames[Math.floor(Math.random() * allNames.length)]
  }

  const getRandomRace = (): WFRPRace => {
    const commonRaces: WFRPRace[] = ['Człowiek', 'Elf', 'Krasnolud', 'Niziołek']
    return commonRaces[Math.floor(Math.random() * commonRaces.length)]
  }

  const getRandomCareer = (race?: WFRPRace): string => {
    const raceKey = race || 'Człowiek'
    const careers = wfrpCareers[raceKey] || wfrpCareers['Człowiek']
    return careers[Math.floor(Math.random() * careers.length)]
  }

  const generatePersonality = (): NPCPersonality => {
    return {
      traits: {
        openness: Math.floor(Math.random() * 10) + 1,
        agreeableness: Math.floor(Math.random() * 10) + 1,
        conscientiousness: Math.floor(Math.random() * 10) + 1,
        neuroticism: Math.floor(Math.random() * 10) + 1,
        extraversion: Math.floor(Math.random() * 10) + 1
      },
      motivations: ['przetrwanie', 'rodzina', 'honor'],
      fears: ['śmierć', 'ubóstwo', 'samotność'],
      values: ['uczciwość', 'lojalność', 'odwaga'],
      quirks: ['zawsze liczy monety', 'mruczy pod nosem'],
      secrets: ['ukrywa przeszłość']
    }
  }

  const generateRandomGoals = (): NPCGoal[] => {
    const goalTemplates = [
      { description: 'Znaleźć lepszą pracę', type: 'long_term', priority: 'medium' },
      { description: 'Napić się piwa', type: 'immediate', priority: 'low' },
      { description: 'Spotkać się z przyjacielem', type: 'short_term', priority: 'medium' },
      { description: 'Zarobić więcej pieniędzy', type: 'long_term', priority: 'high' }
    ]
    
    const numGoals = Math.floor(Math.random() * 3) + 1
    return goalTemplates
      .sort(() => Math.random() - 0.5)
      .slice(0, numGoals)
      .map((template, index) => ({
        id: `goal_${Date.now()}_${index}`,
        ...template,
        progress: Math.floor(Math.random() * 100)
      })) as NPCGoal[]
  }

  const generateSpeechPatterns = (): SpeechPatterns => {
    const formalities = ['casual', 'formal', 'archaic', 'crude'] as const
    const verbosities = ['terse', 'normal', 'verbose', 'rambling'] as const
    const vocabularies = ['simple', 'average', 'educated', 'scholarly'] as const
    
    return {
      formality: formalities[Math.floor(Math.random() * formalities.length)],
      verbosity: verbosities[Math.floor(Math.random() * verbosities.length)],
      accent: 'reiklański',
      common_phrases: ['Przy Sigmarze!', 'Na brodę mojego ojca!', 'Niech Chaos was pochłonie!'],
      vocabulary_level: vocabularies[Math.floor(Math.random() * vocabularies.length)],
      emotional_expression: 'normal'
    }
  }

  // NPC Interaction Patterns
  const getInteractionProbability = (npc1: TavernNPC, npc2: TavernNPC): number => {
    let probability = 0.5 // Base probability

    // Relationship modifier using lore data
    const relationship = npc1.relationships[npc2.id]
    if (relationship) {
      const relationshipData = relationshipModifiers[relationship.type]
      if (relationshipData) {
        probability = relationshipData.conversation_probability
      } else {
        // Fallback to original logic
        switch (relationship.type) {
          case 'friend':
            probability += 0.3
            break
          case 'enemy':
            probability += 0.2 // Enemies might argue
            break
          case 'rival':
            probability += 0.25
            break
          case 'lover':
            probability += 0.4
            break
          case 'family':
            probability += 0.35
            break
          case 'business':
            probability += 0.15
            break
          case 'acquaintance':
            probability += 0.1
            break
        }
      }
    }

    // Personality compatibility
    const personalityMatch = calculatePersonalityCompatibility(npc1, npc2)
    probability += personalityMatch * 0.2

    // Mood influence
    if (npc1.current_mood === 'friendly' || npc1.current_mood === 'happy') probability += 0.1
    if (npc1.current_mood === 'hostile' || npc1.current_mood === 'angry') probability -= 0.2
    if (npc2.current_mood === 'friendly' || npc2.current_mood === 'happy') probability += 0.1
    if (npc2.current_mood === 'hostile' || npc2.current_mood === 'angry') probability -= 0.2

    return Math.max(0, Math.min(1, probability))
  }

  // Enhanced Helper Functions for AI Agent Integration
  const generateWFRPPersonality = (npc: TavernNPC): WFRPPersonality => {
    return {
      race: npc.race,
      background: npc.career,
      motivations: npc.personality.motivations,
      fears: npc.personality.fears,
      loyalties: ['Imperium', 'rodzina', 'przyjaciele'],
      prejudices: generateRacialPrejudices(npc.race),
      speech_patterns: [
        npc.speech_patterns.formality,
        npc.speech_patterns.verbosity,
        npc.speech_patterns.accent
      ],
      cultural_traits: generateCulturalTraits(npc.race)
    }
  }

  const generateRacialPrejudices = (race: WFRPRace): string[] => {
    const prejudiceMap: Record<WFRPRace, string[]> = {
      'Człowiek': ['elfy są aroganckie', 'krasnoludy są uparci'],
      'Elf': ['ludzie są krótkowzroczni', 'krasnoludy są prymitywni'],
      'Krasnolud': ['elfy są nieufne', 'ludzie są niecierpliwi'],
      'Niziołek': ['wielkie ludy są agresywne'],
      'Ork': ['wszyscy są wrogami'],
      'Goblin': ['wszyscy są większi'],
      'Skaven': ['wszyscy są do zabicia'],
      'Beastman': ['cywilizacja jest słaba'],
      'Mutant': ['normalni ludzie mnie odrzucają']
    }
    return prejudiceMap[race] || []
  }

  const generateCulturalTraits = (race: WFRPRace): string[] => {
    const traitMap: Record<WFRPRace, string[]> = {
      'Człowiek': ['pragmatyczny', 'adaptacyjny', 'ambitny'],
      'Elf': ['długowieczny', 'artystyczny', 'wyrafinowany'],
      'Krasnolud': ['honorowy', 'rzemieślniczy', 'tradycyjny'],
      'Niziołek': ['gościnny', 'pokojowy', 'praktyczny'],
      'Ork': ['agresywny', 'silny', 'prosty'],
      'Goblin': ['przebiegły', 'tchórzliwy', 'oportunistyczny'],
      'Skaven': ['podstępny', 'paranoiczny', 'technologiczny'],
      'Beastman': ['dziki', 'chaotyczny', 'instynktowny'],
      'Mutant': ['odrzucony', 'desperacki', 'nieprzewidywalny']
    }
    return traitMap[race] || []
  }

  const generatePersonalityByType = (type?: 'friendly' | 'hostile' | 'neutral' | 'mysterious'): NPCPersonality => {
    const base = generatePersonality()

    switch (type) {
      case 'friendly':
        base.traits.agreeableness = Math.max(7, base.traits.agreeableness)
        base.traits.extraversion = Math.max(6, base.traits.extraversion)
        base.motivations = ['pomoc innym', 'przyjaźń', 'społeczność']
        break
      case 'hostile':
        base.traits.agreeableness = Math.min(3, base.traits.agreeableness)
        base.traits.neuroticism = Math.max(7, base.traits.neuroticism)
        base.motivations = ['zemsta', 'dominacja', 'strach']
        break
      case 'mysterious':
        base.traits.openness = Math.max(8, base.traits.openness)
        base.secrets = ['ukrywa prawdziwą tożsamość', 'ma tajną misję']
        base.motivations = ['ukryte cele', 'wiedza', 'tajemnice']
        break
      case 'neutral':
      default:
        // Keep base personality
        break
    }

    return base
  }

  const generateBackstory = (race: WFRPRace, career: string): string => {
    const backstoryTemplates = {
      'Człowiek': [
        `Urodzony w małej wiosce, ${career.toLowerCase()} od młodości.`,
        `Pochodzący z Altdorfu, pracował jako ${career.toLowerCase()}.`,
        `Weteran z Reiklandu, teraz ${career.toLowerCase()}.`
      ],
      'Elf': [
        `Pochodzący z Athel Loren, ${career.toLowerCase()} od dekad.`,
        `Młody jak na elfa, dopiero rozpoczął karierę jako ${career.toLowerCase()}.`,
        `Wygnany z elfich ziem, teraz ${career.toLowerCase()}.`
      ],
      'Krasnolud': [
        `Z klanu górników, teraz ${career.toLowerCase()}.`,
        `Honorowy krasnolud, ${career.toLowerCase()} z tradycji.`,
        `Opuścił Karaz Ankor, aby zostać ${career.toLowerCase()}.`
      ],
      'Niziołek': [
        `Z Mootlandu, spokojny ${career.toLowerCase()}.`,
        `Przygodny niziołek, ${career.toLowerCase()} z wyboru.`,
        `Opuścił rodzinną wioskę, aby zostać ${career.toLowerCase()}.`
      ]
    }

    const templates = backstoryTemplates[race] || backstoryTemplates['Człowiek']
    return templates[Math.floor(Math.random() * templates.length)]
  }

  const getRandomMood = (): NPCMood => {
    const moods: NPCMood[] = ['happy', 'sad', 'angry', 'fearful', 'excited', 'bored', 'drunk', 'suspicious', 'friendly', 'hostile', 'neutral']
    return moods[Math.floor(Math.random() * moods.length)]
  }

  const calculatePersonalityCompatibility = (npc1: TavernNPC, npc2: TavernNPC): number => {
    const traits1 = npc1.personality.traits
    const traits2 = npc2.personality.traits

    // Simple compatibility calculation based on trait differences
    const opennessDiff = Math.abs(traits1.openness - traits2.openness) / 10
    const agreeablenessDiff = Math.abs(traits1.agreeableness - traits2.agreeableness) / 10
    const extraversionDiff = Math.abs(traits1.extraversion - traits2.extraversion) / 10

    // Lower differences mean higher compatibility
    const compatibility = 1 - (opennessDiff + agreeablenessDiff + extraversionDiff) / 3
    return compatibility
  }

  const shouldNPCInitiateConversation = (npc: TavernNPC): boolean => {
    const personality = npc.personality.traits

    // Extraverted NPCs are more likely to start conversations
    const extraversionFactor = personality.extraversion / 10

    // Mood affects likelihood
    let moodFactor = 0.5
    switch (npc.current_mood) {
      case 'happy':
      case 'excited':
      case 'friendly':
        moodFactor = 0.8
        break
      case 'drunk':
      case 'boastful':
        moodFactor = 0.9
        break
      case 'sad':
      case 'tired':
      case 'melancholic':
        moodFactor = 0.2
        break
      case 'angry':
      case 'hostile':
        moodFactor = 0.3
        break
      case 'secretive':
      case 'suspicious':
        moodFactor = 0.1
        break
    }

    const probability = (extraversionFactor + moodFactor) / 2
    return Math.random() < probability
  }

  const getConversationTopics = (participants: TavernNPC[]): string[] => {
    const topics = []

    // Use imported tavern topics from lore data

    // Career-based topics using lore data
    participants.forEach(npc => {
      const careerData = careerKnowledge[npc.career]
      if (careerData) {
        topics.push(...careerData.topics.slice(0, 3))
      }
    })

    // Relationship-based topics using lore data
    participants.forEach(npc => {
      Object.values(npc.relationships).forEach(rel => {
        const relData = relationshipModifiers[rel.type]
        if (relData) {
          topics.push(...relData.topics)
        }
      })
    })

    // Goal-based topics
    participants.forEach(npc => {
      npc.goals.forEach(goal => {
        if (goal.description.includes('praca')) topics.push('zatrudnienie')
        if (goal.description.includes('pieniądze')) topics.push('finanse')
        if (goal.description.includes('podróż')) topics.push('podróże')
      })
    })

    // Add random tavern topics from lore
    const randomTopicCategories = Object.keys(tavernTopics)
    const randomCategory = randomTopicCategories[Math.floor(Math.random() * randomTopicCategories.length)]
    const categoryTopics = tavernTopics[randomCategory]
    if (categoryTopics) {
      topics.push(...categoryTopics.slice(0, 2))
    }

    // Default tavern topics
    topics.push('pogoda', 'lokalne wieści', 'piwo', 'jedzenie', 'podróże', 'plotki')

    return [...new Set(topics)] // Remove duplicates
  }

  return {
    // State
    npcs: npcs.value,
    npcList,
    activeNPCs,
    templateNPCs,
    autonomousNPCs,
    agentList,
    loading,
    error,

    // Core Methods
    loadNPCs,
    createNPC,
    updateNPC,
    deleteNPC,
    updateNPCMood,
    addRelationship,
    removeRelationship,

    // Enhanced AI Agent Methods
    createAutonomousNPC,
    createNPCFromTemplate,
    generateRandomNPC,
    activateNPCAgent,
    deactivateNPCAgent,
    getNPCAgent,

    // Interaction Methods
    getInteractionProbability,
    calculatePersonalityCompatibility,
    shouldNPCInitiateConversation,
    getConversationTopics,

    // Helpers
    generateRandomName,
    getRandomRace,
    getRandomCareer,
    generatePersonality,
    generateRandomGoals,
    generateSpeechPatterns,
    generateWFRPPersonality,
    generatePersonalityByType,
    generateBackstory,
    getRandomMood,
    wfrpRaces,
    wfrpCareers,
    personalityTemplates
  }
}
