// =====================================================
// INTERAKTYWNY SYSTEM DIALOGÓW TAWERNY
// Warhammer Fantasy GM Assistant
// =====================================================

import { ref, computed } from 'vue'
import { useAgno } from './useAgno'
import { useSupabase } from './useSupabase'
import { useI18n } from './useI18n'
import { useTavernPerformance } from '@/utils/tavernPerformanceOptimizer'

interface TavernNPC {
  id: string
  name: string
  race: string
  career: string
  personality: any
  current_mood: string
  backstory: string
  speech_patterns: any
  tavern_preferences: any
  relationships: any
}

interface DialogueContext {
  npc: TavernNPC
  player_reputation: number
  tavern_atmosphere: any
  recent_events: any[]
  conversation_history: any[]
  topic?: string
  mood?: string
  relationships?: Record<string, string> // ✅ DODANO BRAKUJĄCĄ WŁAŚCIWOŚĆ
}

interface DialogueResponse {
  message: string
  mood_change?: string
  relationship_change?: number
  triggers_event?: boolean
  reveals_rumor?: boolean
  offers_minigame?: boolean
  action_options?: string[]
}

export const useInteractiveTavernDialogue = () => {
  const { t } = useI18n()
  const { supabase } = useSupabase()
  const agno = useAgno('sse')
  const { setCache, getCache, debounce, measureAsyncRenderTime } = useTavernPerformance()

  // Stan systemu dialogów
  const activeConversations = ref<Map<string, any>>(new Map())
  const conversationHistory = ref<any[]>([])
  const isProcessing = ref(false)
  const lastError = ref<string | null>(null)

  // Generowanie promptu dla AI na podstawie kontekstu
  const generateDialoguePrompt = (context: DialogueContext, playerMessage: string): string => {
    const { npc, player_reputation, tavern_atmosphere, recent_events } = context

    const raceTraits = {
      human: "praktyczny, różnorodny w zachowaniach",
      dwarf: "dumny, honorowy, lubi piwo i opowieści o walkach",
      elf: "wyrafinowany, tajemniczy, patrzy z góry na inne rasy",
      halfling: "przyjazny, lubi jedzenie i komfort",
      ogre: "prosty, bezpośredni, czasem agresywny",
      beastman: "dziki, nieprzewidywalny, budzący strach"
    }

    const moodDescriptions = {
      happy: "radosny i rozmowny",
      sad: "smutny i zamyślony", 
      angry: "zirytowany i skłonny do kłótni",
      neutral: "spokojny i zrównoważony",
      excited: "podekscytowany i energiczny",
      worried: "zmartwiony i niespokojny",
      drunk: "podchmielony i gadatliwy"
    }

    return `Jesteś ${npc.name}, ${npc.race} pracujący jako ${npc.career} w świecie Warhammer Fantasy.

CHARAKTERYSTYKA POSTACI:
- Rasa: ${npc.race} (${raceTraits[npc.race as keyof typeof raceTraits] || 'nieznana'})
- Zawód: ${npc.career}
- Osobowość: ${JSON.stringify(npc.personality)}
- Obecny nastrój: ${npc.current_mood} (${moodDescriptions[npc.current_mood as keyof typeof moodDescriptions] || 'normalny'})
- Historia: ${npc.backstory}
- Wzorce mowy: ${JSON.stringify(npc.speech_patterns)}
- Preferencje w tawernie: ${JSON.stringify(npc.tavern_preferences)}

KONTEKST TAWERNY:
- Atmosfera: ${JSON.stringify(tavern_atmosphere)}
- Reputacja gracza: ${player_reputation}/100
- Ostatnie wydarzenia: ${recent_events.map(e => e.description).join(', ') || 'brak'}

RELACJA Z GRACZEM:
${context.relationships?.[npc.id] ? `Znasz gracza: ${context.relationships[npc.id]}` : 'Pierwszy raz widzisz tego gracza'}

WIADOMOŚĆ GRACZA: "${playerMessage}"

INSTRUKCJE:
1. Odpowiedz w charakterze ${npc.name}, zachowując jego osobowość i wzorce mowy
2. Uwzględnij obecny nastrój i atmosferę tawerny
3. Używaj polskiego języka z elementami fantasy
4. Odpowiedź powinna być naturalna i immersyjna
5. Możesz wspomnieć o lokalnych plotkach, wydarzeniach lub zaproponować mini-grę
6. Zachowaj się zgodnie z rasą i zawodem postaci
7. Jeśli gracz ma niską reputację, bądź bardziej ostrożny
8. Długość odpowiedzi: 2-4 zdania

Odpowiedz TYLKO jako ${npc.name}, bez dodatkowych komentarzy:`
  }

  // Przetwarzanie odpowiedzi AI i wyciąganie metadanych
  const processAIResponse = (response: string, npc: TavernNPC): DialogueResponse => {
    // Podstawowa odpowiedź
    const result: DialogueResponse = {
      message: response.trim()
    }

    // Analiza treści dla automatycznych efektów
    const lowerResponse = response.toLowerCase()

    // Wykrywanie zmiany nastroju
    if (lowerResponse.includes('śmiech') || lowerResponse.includes('radość')) {
      result.mood_change = 'happy'
    } else if (lowerResponse.includes('gniew') || lowerResponse.includes('złość')) {
      result.mood_change = 'angry'
    } else if (lowerResponse.includes('smutek') || lowerResponse.includes('zmartwienie')) {
      result.mood_change = 'sad'
    }

    // Wykrywanie propozycji mini-gier
    if (lowerResponse.includes('kości') || lowerResponse.includes('gra') || lowerResponse.includes('zakład')) {
      result.offers_minigame = true
      result.action_options = ['Zagraj w kości', 'Odmów gry', 'Zapytaj o stawkę']
    }

    // Wykrywanie plotek
    if (lowerResponse.includes('słyszałem') || lowerResponse.includes('plotka') || lowerResponse.includes('mówią że')) {
      result.reveals_rumor = true
    }

    // Wykrywanie wydarzeń
    if (lowerResponse.includes('bójka') || lowerResponse.includes('kłótnia')) {
      result.triggers_event = true
    }

    return result
  }

  // Główna funkcja rozmowy z NPC
  const talkToNPC = async (
    npcId: string,
    playerMessage: string,
    sessionId: string
  ): Promise<DialogueResponse | null> => {
    try {
      isProcessing.value = true
      lastError.value = null

      // Sprawdź cache dla danych NPC
      const cacheKey = `npc-${npcId}`
      let npc = getCache(cacheKey)

      if (!npc) {
        // Pobierz dane NPC z bazy
        const { data: npcData, error: npcError } = await supabase
          .from('tavern_npcs')
          .select('*')
          .eq('id', npcId)
          .single()

        if (npcError || !npcData) {
          throw new Error('Nie można znaleźć NPC')
        }

        npc = npcData
        setCache(cacheKey, npc, 5 * 60 * 1000) // Cache na 5 minut
      }

      // Pobierz kontekst sesji
      const { data: session, error: sessionError } = await supabase
        .from('tavern_sessions')
        .select('*')
        .eq('id', sessionId)
        .single()

      if (sessionError || !session) {
        throw new Error('Nie można znaleźć sesji tawerny')
      }

      // Pobierz reputację gracza
      const { data: reputation } = await supabase
        .from('tavern_player_reputation')
        .select('*')
        .eq('tavern_session_id', sessionId)
        .single()

      // Pobierz ostatnie wydarzenia
      const { data: recentEvents } = await supabase
        .from('tavern_events')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false })
        .limit(3)

      // Pobierz historię rozmowy
      const { data: conversationData } = await supabase
        .from('tavern_conversations')
        .select('*')
        .eq('session_id', sessionId)
        .contains('participants', [npcId])
        .order('created_at', { ascending: false })
        .limit(1)

      // Przygotuj kontekst
      const context: DialogueContext = {
        npc,
        player_reputation: reputation?.overall_reputation || 50,
        tavern_atmosphere: session.atmosphere,
        recent_events: recentEvents || [],
        conversation_history: conversationData || [],
        relationships: reputation?.npc_relationships || {}
      }

      // Wygeneruj prompt i wyślij do AI
      const prompt = generateDialoguePrompt(context, playerMessage)
      
      const aiResponse = await agno.sendMessage({
        prompt,
        model: 'anthropic/claude-3.5-sonnet',
        temperature: 0.8,
        max_tokens: 300,
        domain: 'npc_chat'
      })

      if (!aiResponse) {
        throw new Error('Brak odpowiedzi od AI')
      }

      // Przetwórz odpowiedź
      const dialogueResponse = processAIResponse(aiResponse, npc)

      // Zapisz rozmowę do bazy danych
      await saveConversationMessage(sessionId, npcId, playerMessage, dialogueResponse.message)

      // Aktualizuj nastrój NPC jeśli się zmienił
      if (dialogueResponse.mood_change) {
        await updateNPCMood(npcId, dialogueResponse.mood_change)
      }

      // Aktualizuj reputację jeśli się zmieniła
      if (dialogueResponse.relationship_change) {
        await updatePlayerReputation(sessionId, npcId, dialogueResponse.relationship_change)
      }

        return dialogueResponse

    } catch (error) {
      console.error('Błąd podczas rozmowy z NPC:', error)
      lastError.value = error instanceof Error ? error.message : 'Nieznany błąd'
      return null
    } finally {
      isProcessing.value = false
    }
  } // Zamknięcie talkToNPC

  // Zapisywanie wiadomości do bazy danych
  const saveConversationMessage = async (
    sessionId: string,
    npcId: string,
    playerMessage: string,
    npcResponse: string
  ) => {
    // Znajdź lub stwórz rozmowę
    let { data: conversation } = await supabase
      .from('tavern_conversations')
      .select('*')
      .eq('session_id', sessionId)
      .contains('participants', [npcId, 'player'])
      .eq('is_active', true)
      .single()

    if (!conversation) {
      // Stwórz nową rozmowę
      const { data: newConversation, error } = await supabase
        .from('tavern_conversations')
        .insert({
          session_id: sessionId,
          participants: [npcId, 'player'],
          topic: 'general',
          mood: 'casual',
          location: 'main_hall'
        })
        .select()
        .single()

      if (error) throw error
      conversation = newConversation
    }

    // Dodaj wiadomości
    const messages = conversation.messages || []
    messages.push(
      {
        sender: 'player',
        content: playerMessage,
        timestamp: new Date().toISOString()
      },
      {
        sender: npcId,
        content: npcResponse,
        timestamp: new Date().toISOString()
      }
    )

    // Aktualizuj rozmowę
    await supabase
      .from('tavern_conversations')
      .update({ messages })
      .eq('id', conversation.id)
  }

  // Aktualizacja nastroju NPC
  const updateNPCMood = async (npcId: string, newMood: string) => {
    await supabase
      .from('tavern_npcs')
      .update({ current_mood: newMood })
      .eq('id', npcId)
  }

  // Aktualizacja reputacji gracza (z debounce)
  const updatePlayerReputation = debounce(async (sessionId: string, npcId: string, change: number) => {
    const { data: reputation } = await supabase
      .from('tavern_player_reputation')
      .select('*')
      .eq('tavern_session_id', sessionId)
      .single()

    if (reputation) {
      const newRelationships = { ...reputation.npc_relationships }
      newRelationships[npcId] = (newRelationships[npcId] || 0) + change

      const newOverallReputation = Math.max(0, Math.min(100, reputation.overall_reputation + Math.floor(change / 2)))

      await supabase
        .from('tavern_player_reputation')
        .update({
          overall_reputation: newOverallReputation,
          npc_relationships: newRelationships
        })
        .eq('id', reputation.id)
    }
  }, 1000) // Debounce na 1 sekundę

  return {
    // Stan
    activeConversations: computed(() => activeConversations.value),
    conversationHistory: computed(() => conversationHistory.value),
    isProcessing: computed(() => isProcessing.value),
    lastError: computed(() => lastError.value),

    // Metody
    talkToNPC,
    saveConversationMessage,
    updateNPCMood,
    updatePlayerReputation
  }
}
