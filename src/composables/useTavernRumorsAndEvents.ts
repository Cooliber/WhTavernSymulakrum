// =====================================================
// SYSTEM PLOTEK I WYDARZEŃ TAWERNY
// Warhammer Fantasy GM Assistant
// =====================================================

import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { useAgno } from './useAgno'
import { useI18n } from './useI18n'

interface TavernRumor {
  id: string
  content: string
  category: 'local_news' | 'politics' | 'adventure_hooks' | 'gossip' | 'warnings' | 'opportunities'
  credibility: number
  isTrue: boolean
  plotImportance: number
  sourceNpcId?: string
  spreadCount: number
  isExpired: boolean
  expiresAt?: string
}

interface TavernEvent {
  id: string
  type: 'brawl' | 'music_performance' | 'storytelling' | 'merchant_arrival' | 'news_announcement' | 'celebration' | 'argument' | 'theft'
  title: string
  description: string
  participants: string[]
  atmosphereEffects: {
    moodChange: number
    crowdChange: number
    noiseChange: number
  }
  durationMinutes: number
  status: 'pending' | 'active' | 'finished'
  requiresPlayerAction: boolean
}

export const useTavernRumorsAndEvents = () => {
  const { t } = useI18n()
  const { supabase } = useSupabase()
  const agno = useAgno('sse')

  // Stan systemu
  const activeRumors = ref<TavernRumor[]>([])
  const activeEvents = ref<TavernEvent[]>([])
  const eventHistory = ref<any[]>([])
  const isGeneratingContent = ref(false)

  // Szablony plotek dla różnych kategorii
  const rumorTemplates = {
    local_news: [
      'Słyszałem, że w {location} dzieje się coś dziwnego...',
      'Kupcy mówią o problemach na drodze do {city}...',
      'Burmistrz podobno ma kłopoty z {problem}...'
    ],
    politics: [
      'Hrabia {noble_name} podobno planuje {political_action}...',
      'W stolicy mówią o nowych podatkach na {tax_target}...',
      'Ambasador z {country} przyjeżdża w tajnej misji...'
    ],
    adventure_hooks: [
      'Stary zamek w {location} znów jest nawiedzony...',
      'Ktoś oferuje złoto za odnalezienie {lost_item}...',
      'Bandyci grasują w okolicach {dangerous_area}...'
    ],
    gossip: [
      '{npc_name} podobno ma romans z {other_npc}...',
      'Karczmarz ukrywa coś w piwnicy...',
      'Ta nowa dziewczyna to chyba nie jest zwykła służąca...'
    ],
    warnings: [
      'Uważajcie na {danger} w okolicach {location}...',
      'Nie chodźcie nocą przez {dangerous_place}...',
      'Straż szuka kogoś pasującego do twojego opisu...'
    ],
    opportunities: [
      'Ktoś potrzebuje odważnych ludzi do {job_type}...',
      'W {location} można zarobić na {opportunity}...',
      'Kupiec płaci podwójnie za {rare_item}...'
    ]
  }

  // Szablony wydarzeń
  const eventTemplates = {
    brawl: {
      titles: ['Bójka w tawernie', 'Kłótnia o pieniądze', 'Spór o honor'],
      descriptions: [
        'Dwóch pijanych klientów zaczęło się bić o {reason}',
        'Kłótnia o długi przerodziła się w bójkę',
        'Ktoś obraził {npc_name} i teraz leci w powietrzu'
      ]
    },
    music_performance: {
      titles: ['Występ barda', 'Pieśń o dawnych czasach', 'Muzyka i tańce'],
      descriptions: [
        'Wędrowny bard zaczął grać na {instrument}',
        'Ktoś śpiewa starą balladę o {hero_name}',
        'Spontaniczny występ muzyczny rozweselił gości'
      ]
    },
    merchant_arrival: {
      titles: ['Przybycie kupca', 'Nowe towary', 'Karawana handlowa'],
      descriptions: [
        'Kupiec z {origin} przywiózł {goods}',
        'Karawana zatrzymała się na noc',
        'Handlarz oferuje rzadkie przedmioty z {exotic_location}'
      ]
    }
  }

  // Generowanie plotki za pomocą AI
  const generateAIRumor = async (
    category: string,
    context: {
      location: string
      recentEvents: any[]
      activeNPCs: any[]
      playerActions: any[]
    }
  ): Promise<string> => {
    const prompt = `Jesteś narratorem w świecie Warhammer Fantasy. Wygeneruj krótką plotkę (1-2 zdania) dla tawerny.

KONTEKST:
- Lokalizacja: ${context.location}
- Kategoria plotki: ${category}
- Ostatnie wydarzenia: ${context.recentEvents.map(e => e.description).join(', ') || 'brak'}
- Aktywne NPC: ${context.activeNPCs.map(n => `${n.name} (${n.race} ${n.career})`).join(', ')}

WYMAGANIA:
1. Plotka musi być w języku polskim
2. Musi pasować do świata Warhammer Fantasy
3. Powinna być intrygująca ale nie za długa
4. Może odnosić się do NPC lub wydarzeń z kontekstu
5. Kategoria "${category}" powinna wpływać na ton i treść

Wygeneruj TYLKO treść plotki, bez dodatkowych komentarzy:`

    try {
      const response = await agno.sendMessage({
        prompt,
        model: 'anthropic/claude-3.5-sonnet',
        temperature: 0.9,
        max_tokens: 150,
        domain: 'general'
      })

      return response || 'Słyszałem dziwne rzeczy ostatnio...'
    } catch (error) {
      console.error('Błąd podczas generowania plotki AI:', error)
      return 'Krążą dziwne plotki po mieście...'
    }
  }

  // Tworzenie nowej plotki
  const createRumor = async (
    sessionId: string,
    category: string,
    sourceNpcId?: string,
    customContent?: string
  ): Promise<TavernRumor | null> => {
    try {
      isGeneratingContent.value = true

      let content = customContent
      
      if (!content) {
        // Pobierz kontekst dla AI
        const { data: session } = await supabase
          .from('tavern_sessions')
          .select('*')
          .eq('id', sessionId)
          .single()

        const { data: npcs } = await supabase
          .from('tavern_npcs')
          .select('*')
          .limit(5)

        const { data: recentEvents } = await supabase
          .from('tavern_events')
          .select('*')
          .eq('session_id', sessionId)
          .order('created_at', { ascending: false })
          .limit(3)

        const context = {
          location: session?.location || 'Altdorf',
          recentEvents: recentEvents || [],
          activeNPCs: npcs || [],
          playerActions: []
        }

        content = await generateAIRumor(category, context)
      }

      // Określ wiarygodność na podstawie źródła
      let credibility = 50
      if (sourceNpcId) {
        const { data: sourceNpc } = await supabase
          .from('tavern_npcs')
          .select('personality, career')
          .eq('id', sourceNpcId)
          .single()

        if (sourceNpc) {
          // Uczeni i kupcy = wyższa wiarygodność
          if (['Scholar', 'Merchant', 'Noble'].includes(sourceNpc.career)) {
            credibility += 20
          }
          // Pijacy i włóczędzy = niższa wiarygodność
          if (['Beggar', 'Thief', 'Drunk'].includes(sourceNpc.career)) {
            credibility -= 20
          }
        }
      }

      // Określ znaczenie dla fabuły
      const plotImportance = category === 'adventure_hooks' ? 
        Math.floor(Math.random() * 5) + 6 : // 6-10 dla adventure hooks
        Math.floor(Math.random() * 5) + 1   // 1-5 dla reszty

      const { data, error } = await supabase
        .from('tavern_rumors')
        .insert({
          session_id: sessionId,
          content,
          category,
          credibility: Math.max(10, Math.min(90, credibility)),
          is_true: Math.random() > 0.3, // 70% szans na prawdę
          plot_importance: plotImportance,
          source_npc_id: sourceNpcId,
          spread_count: 0,
          is_expired: false,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24h
        })
        .select()
        .single()

      if (error) throw error

      const rumor: TavernRumor = {
        id: data.id,
        content: data.content,
        category: data.category,
        credibility: data.credibility,
        isTrue: data.is_true,
        plotImportance: data.plot_importance,
        sourceNpcId: data.source_npc_id,
        spreadCount: data.spread_count,
        isExpired: data.is_expired,
        expiresAt: data.expires_at
      }

      activeRumors.value.push(rumor)
      return rumor

    } catch (error) {
      console.error('Błąd podczas tworzenia plotki:', error)
      return null
    } finally {
      isGeneratingContent.value = false
    }
  }

  // Tworzenie wydarzenia
  const createEvent = async (
    sessionId: string,
    eventType: string,
    participants: string[] = [],
    customTitle?: string,
    customDescription?: string
  ): Promise<TavernEvent | null> => {
    try {
      const templates = eventTemplates[eventType as keyof typeof eventTemplates]
      
      const title = customTitle || 
        templates?.titles[Math.floor(Math.random() * templates.titles.length)] ||
        'Wydarzenie w tawernie'

      let description = customDescription
      if (!description && templates) {
        description = templates.descriptions[Math.floor(Math.random() * templates.descriptions.length)]
        
        // Zastąp placeholdery
        description = description
          .replace('{reason}', ['pieniądze', 'honor', 'kobietę', 'długi'][Math.floor(Math.random() * 4)])
          .replace('{npc_name}', participants[0] || 'kogoś')
          .replace('{instrument}', ['lutni', 'flecie', 'bębnie'][Math.floor(Math.random() * 3)])
          .replace('{hero_name}', ['Sigmara', 'Gilles le Breton', 'Magnus Czerwony'][Math.floor(Math.random() * 3)])
      }

      // Określ wpływ na atmosferę
      const atmosphereEffects = {
        moodChange: 0,
        crowdChange: 0,
        noiseChange: 0
      }

      switch (eventType) {
        case 'brawl':
          atmosphereEffects.moodChange = -10
          atmosphereEffects.noiseChange = 20
          break
        case 'music_performance':
          atmosphereEffects.moodChange = 15
          atmosphereEffects.crowdChange = 5
          break
        case 'celebration':
          atmosphereEffects.moodChange = 20
          atmosphereEffects.noiseChange = 10
          break
        case 'theft':
          atmosphereEffects.moodChange = -15
          atmosphereEffects.crowdChange = -5
          break
      }

      const { data, error } = await supabase
        .from('tavern_events')
        .insert({
          session_id: sessionId,
          event_type: eventType,
          title,
          description: description || title,
          participants,
          atmosphere_effects: atmosphereEffects,
          duration_minutes: Math.floor(Math.random() * 20) + 5, // 5-25 minut
          status: 'pending',
          requires_player_action: ['brawl', 'theft'].includes(eventType)
        })
        .select()
        .single()

      if (error) throw error

      const event: TavernEvent = {
        id: data.id,
        type: data.event_type,
        title: data.title,
        description: data.description,
        participants: data.participants,
        atmosphereEffects: data.atmosphere_effects,
        durationMinutes: data.duration_minutes,
        status: data.status,
        requiresPlayerAction: data.requires_player_action
      }

      activeEvents.value.push(event)
      return event

    } catch (error) {
      console.error('Błąd podczas tworzenia wydarzenia:', error)
      return null
    }
  }

  // Aktywacja wydarzenia
  const activateEvent = async (eventId: string) => {
    const event = activeEvents.value.find(e => e.id === eventId)
    if (!event) return

    event.status = 'active'

    await supabase
      .from('tavern_events')
      .update({
        status: 'active',
        started_at: new Date().toISOString()
      })
      .eq('id', eventId)

    // Automatyczne zakończenie po określonym czasie
    setTimeout(async () => {
      await finishEvent(eventId)
    }, event.durationMinutes * 60 * 1000)
  }

  // Zakończenie wydarzenia
  const finishEvent = async (eventId: string) => {
    const eventIndex = activeEvents.value.findIndex(e => e.id === eventId)
    if (eventIndex === -1) return

    const event = activeEvents.value[eventIndex]
    event.status = 'finished'

    await supabase
      .from('tavern_events')
      .update({
        status: 'finished',
        ended_at: new Date().toISOString()
      })
      .eq('id', eventId)

    // Przenieś do historii
    eventHistory.value.unshift(event)
    activeEvents.value.splice(eventIndex, 1)
  }

  // Rozpowszechnianie plotki
  const spreadRumor = async (rumorId: string, targetNpcId?: string) => {
    const rumor = activeRumors.value.find(r => r.id === rumorId)
    if (!rumor) return

    rumor.spreadCount++

    await supabase
      .from('tavern_rumors')
      .update({ spread_count: rumor.spreadCount })
      .eq('id', rumorId)

    // Plotka może się zmienić podczas rozpowszechniania
    if (Math.random() < 0.2) { // 20% szans na zmianę
      rumor.credibility = Math.max(0, rumor.credibility - 10)
      await supabase
        .from('tavern_rumors')
        .update({ credibility: rumor.credibility })
        .eq('id', rumorId)
    }
  }

  // Ładowanie aktywnych plotek i wydarzeń
  const loadActiveContent = async (sessionId: string) => {
    // Plotki
    const { data: rumors } = await supabase
      .from('tavern_rumors')
      .select('*')
      .eq('session_id', sessionId)
      .eq('is_expired', false)
      .order('created_at', { ascending: false })

    if (rumors) {
      activeRumors.value = rumors.map(r => ({
        id: r.id,
        content: r.content,
        category: r.category,
        credibility: r.credibility,
        isTrue: r.is_true,
        plotImportance: r.plot_importance,
        sourceNpcId: r.source_npc_id,
        spreadCount: r.spread_count,
        isExpired: r.is_expired,
        expiresAt: r.expires_at
      }))
    }

    // Wydarzenia
    const { data: events } = await supabase
      .from('tavern_events')
      .select('*')
      .eq('session_id', sessionId)
      .in('status', ['pending', 'active'])
      .order('created_at', { ascending: false })

    if (events) {
      activeEvents.value = events.map(e => ({
        id: e.id,
        type: e.event_type,
        title: e.title,
        description: e.description,
        participants: e.participants,
        atmosphereEffects: e.atmosphere_effects,
        durationMinutes: e.duration_minutes,
        status: e.status,
        requiresPlayerAction: e.requires_player_action
      }))
    }
  }

  return {
    // Stan
    activeRumors: computed(() => activeRumors.value),
    activeEvents: computed(() => activeEvents.value),
    eventHistory: computed(() => eventHistory.value),
    isGeneratingContent: computed(() => isGeneratingContent.value),

    // Metody - Plotki
    createRumor,
    spreadRumor,
    generateAIRumor,

    // Metody - Wydarzenia
    createEvent,
    activateEvent,
    finishEvent,

    // Metody ogólne
    loadActiveContent
  }
}
