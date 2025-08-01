// AI API Serverless Function for Netlify
import type { Context, Config } from "@netlify/functions";
// Netlify Types shim for local TS plugin to avoid "Cannot find name 'Netlify'"
// At runtime on Netlify, globalThis.Netlify is provided by the platform.
declare const Netlify: {
  env: {
    get(name: string): string | undefined
  }
}

// OpenRouter API configuration
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
// Use server-side secret without VITE_ prefix to comply with Netlify best practices.
// Backward-compat: fall back to VITE_OPENROUTER_API_KEY if legacy var is used.
const OPENROUTER_API_KEY = Netlify.env.get('OPENROUTER_API_KEY') || Netlify.env.get('VITE_OPENROUTER_API_KEY') || '';

interface AIRequest {
  action: 'generate_npc' | 'generate_event' | 'process_emotion' | 'generate_dialogue' | 'tavern_conversation' | 'npc_interaction' | 'player_message_group' | 'player_message_private';
  prompt: string;
  context?: any;
  model?: string;
  temperature?: number;
  max_tokens?: number;
  // Tavern-specific fields
  participants?: Array<{
    id: string;
    name: string;
    race: string;
    career: string;
    mood: string;
    description: string;
  }>;
  topic?: string;
  // Player message fields
  conversationHistory?: Array<{
    speaker_id: string;
    speaker_name: string;
    content: string;
    timestamp: number;
    emotion?: string;
    action?: string;
  }>;
  playerMessage?: string;
  targetNPC?: {
    id: string;
    name: string;
    race: string;
    career: string;
    mood: string;
    description: string;
  };
}

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export default async (req: Request, _context: Context) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const requestData: AIRequest = await req.json();
    
    if (!requestData.action || !requestData.prompt) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: action and prompt' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    let response: any;

    switch (requestData.action) {
      case 'generate_npc':
        response = await generateNPC(requestData);
        break;
      
      case 'generate_event':
        response = await generateEvent(requestData);
        break;
      
      case 'process_emotion':
        response = await processEmotion(requestData);
        break;
      
      case 'generate_dialogue':
        response = await generateDialogue(requestData);
        break;

      case 'tavern_conversation':
        response = await generateTavernConversation(requestData);
        break;

      case 'npc_interaction':
        response = await generateNPCInteraction(requestData);
        break;

      case 'player_message_group':
        response = await handlePlayerMessageGroup(requestData);
        break;

      case 'player_message_private':
        response = await handlePlayerMessagePrivate(requestData);
        break;

      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
    }

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('AI API Error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
};

// AI generation functions
async function generateNPC(request: AIRequest) {
  const systemPrompt = `Jesteś ekspertem od świata Warhammer Fantasy Roleplay. Twoje zadanie to generowanie realistycznych postaci niezależnych (BN) dla karczmy w tym świecie. 

Wygeneruj szczegółową postać na podstawie podanych parametrów. Odpowiedź musi być w formacie JSON z następującymi polami:
- name: imię postaci (polskie lub odpowiednie dla rasy)
- race: rasa (human, dwarf, elf, halfling)
- profession: zawód
- personality: opis osobowości
- background: historia postaci
- appearance: wygląd fizyczny
- motivations: motywacje i cele
- secrets: sekrety lub ukryte informacje
- relationships: relacje z innymi postaciami
- dialogue_style: styl mówienia

Pamiętaj o klimacie Warhammer Fantasy - świat jest mroczny, niebezpieczny i pełen intryg.`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: request.prompt }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);
  
  try {
    const npcData = JSON.parse(aiResponse);
    return { success: true, data: npcData };
  } catch (parseError) {
    // If JSON parsing fails, return the raw response
    return { success: true, data: { raw_response: aiResponse } };
  }
}

async function generateEvent(request: AIRequest) {
  const systemPrompt = `Jesteś mistrzem gry w Warhammer Fantasy Roleplay. Twoje zadanie to generowanie interesujących zdarzeń dla karczmy.

Wygeneruj zdarzenie na podstawie podanego kontekstu. Odpowiedź musi być w formacie JSON z następującymi polami:
- title: tytuł zdarzenia
- description: szczegółowy opis zdarzenia
- event_type: typ zdarzenia (social, conflict, economic, mysterious, environmental)
- participants: lista uczestników (ID postaci lub opisy)
- consequences: możliwe konsekwencje
- duration_minutes: przewidywany czas trwania w minutach
- difficulty: poziom trudności (1-10)
- required_skills: wymagane umiejętności do rozwiązania
- rewards: możliwe nagrody
- complications: możliwe komplikacje

Pamiętaj o klimacie Warhammer Fantasy - zdarzenia powinny być dramatyczne i pasować do mrocznego świata.`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: request.prompt }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);
  
  try {
    const eventData = JSON.parse(aiResponse);
    return { success: true, data: eventData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

async function processEmotion(request: AIRequest) {
  const systemPrompt = `Jesteś ekspertem od psychologii postaci w świecie Warhammer Fantasy. Analizujesz i przetwarzasz stany emocjonalne postaci.

Na podstawie podanego kontekstu, przeanalizuj stan emocjonalny postaci i zaproponuj zmiany. Odpowiedź w formacie JSON:
- current_emotions: obecne emocje (joy, anger, fear, sadness, disgust, surprise, trust, contempt, pride, shame, guilt, envy, love, hate)
- emotional_changes: proponowane zmiany (nazwa emocji: zmiana wartości)
- reasoning: uzasadnienie zmian
- behavioral_effects: wpływ na zachowanie postaci
- social_effects: wpływ na interakcje społeczne
- duration: przewidywany czas trwania efektów

Uwzględnij osobowość postaci, jej historię i kontekst sytuacji.`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: request.prompt }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);
  
  try {
    const emotionData = JSON.parse(aiResponse);
    return { success: true, data: emotionData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

async function generateDialogue(request: AIRequest) {
  const systemPrompt = `Jesteś ekspertem od dialogów w świecie Warhammer Fantasy Roleplay. Tworzysz autentyczne rozmowy dla postaci niezależnych.

Wygeneruj dialog na podstawie podanego kontekstu. Odpowiedź w formacie JSON:
- dialogue_lines: lista linijek dialogu z informacją o mówiącej postaci
- tone: ton rozmowy (friendly, hostile, neutral, suspicious, etc.)
- subtext: ukryte znaczenia i intencje
- emotional_undertones: emocjonalne podteksty
- cultural_elements: elementy kulturowe specyficzne dla rasy/regionu
- potential_responses: możliwe odpowiedzi graczy

Pamiętaj o:
- Dialekcie i stylu mówienia charakterystycznym dla rasy
- Kontekście społecznym i kulturowym
- Osobowości postaci
- Klimacie Warhammer Fantasy`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: request.prompt }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);
  
  try {
    const dialogueData = JSON.parse(aiResponse);
    return { success: true, data: dialogueData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

async function callOpenRouter(
  messages: OpenRouterMessage[],
  model: string = 'anthropic/claude-3.5-sonnet',
  temperature: number = 0.7,
  max_tokens: number = 2000
): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured');
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://warhammer-gm-assistant.netlify.app',
      'X-Title': 'Warhammer Fantasy GM Assistant'
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens,
      stream: false
    })
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errorData}`);
  }

  const data = await response.json();
  
  if (!data.choices || !data.choices[0] || !data.choices[0].message) {
    throw new Error('Invalid response from OpenRouter API');
  }

  return data.choices[0].message.content;
}

// Generate tavern conversation between NPCs
async function generateTavernConversation(request: AIRequest) {
  const participants = request.participants || [];
  const topic = request.topic || 'ogólna rozmowa';
  const context = request.context || 'wieczór w karczmie';

  const systemPrompt = `Jesteś narratorem w świecie Warhammer Fantasy Roleplay. Generujesz naturalną rozmowę między BN w karczmie.

Uczestnicy rozmowy:
${participants.map(p => `- ${p.name} (${p.race}, ${p.career}): ${p.description}, nastrój: ${p.mood}`).join('\n')}

Temat rozmowy: ${topic}
Kontekst: ${context}

Wygeneruj naturalną rozmowę składającą się z 3-5 wymian zdań. Każda wypowiedź powinna:
- Odzwierciedlać osobowość i pochodzenie postaci
- Być napisana w stylu charakterystycznym dla rasy i profesji
- Zawierać elementy świata Warhammer Fantasy
- Być naturalna i angażująca

Format odpowiedzi (JSON):
{
  "conversation": [
    {
      "speaker": "nazwa_postaci",
      "message": "treść_wypowiedzi",
      "emotion": "emocja",
      "action": "opcjonalna_akcja"
    }
  ],
  "topic": "temat_rozmowy",
  "mood": "nastrój_rozmowy"
}`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Rozpocznij rozmowę na temat: ${topic}` }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);

  try {
    const conversationData = JSON.parse(aiResponse);
    return { success: true, data: conversationData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

// Generate NPC interaction response
async function generateNPCInteraction(request: AIRequest) {
  const npc = request.participants?.[0];
  if (!npc) {
    return { success: false, error: 'No NPC data provided' };
  }

  const systemPrompt = `Jesteś ${npc.name}, ${npc.race} pracujący jako ${npc.career} w świecie Warhammer Fantasy Roleplay.

Twój opis: ${npc.description}
Aktualny nastrój: ${npc.mood}
Kontekst: ${request.context || 'rozmowa w karczmie'}

Odpowiadaj w charakterze tej postaci. Używaj:
- Dialektu i stylu mówienia charakterystycznego dla twojej rasy
- Słownictwa związanego z twoją profesją
- Reakcji odpowiadających twojemu nastrojowi
- Elementów świata Warhammer Fantasy

Format odpowiedzi (JSON):
{
  "message": "twoja_odpowiedź",
  "emotion": "aktualna_emocja",
  "action": "opcjonalna_akcja_fizyczna",
  "mood_change": "zmiana_nastroju_jeśli_wystąpiła"
}`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: request.prompt }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);

  try {
    const interactionData = JSON.parse(aiResponse);
    return { success: true, data: interactionData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

// Handle player message in group conversation
async function handlePlayerMessageGroup(request: AIRequest) {
  const participants = request.participants || [];
  const conversationHistory = request.conversationHistory || [];
  const playerMessage = request.playerMessage || '';
  const topic = request.topic || 'rozmowa w karczmie';

  if (!playerMessage.trim()) {
    return { success: false, error: 'No player message provided' };
  }

  // Build conversation context
  const recentMessages = conversationHistory.slice(-10); // Last 10 messages for context
  const conversationContext = recentMessages.map(msg =>
    `${msg.speaker_name}: ${msg.content}${msg.action ? ` *${msg.action}*` : ''}`
  ).join('\n');

  const systemPrompt = `Jesteś narratorem w świecie Warhammer Fantasy Roleplay. Gracz właśnie dołączył do rozmowy w karczmie i napisał wiadomość.

Uczestnicy rozmowy:
${participants.map(p => `- ${p.name} (${p.race}, ${p.career}): ${p.description}, nastrój: ${p.mood}`).join('\n')}

Temat rozmowy: ${topic}
Kontekst: ${request.context || 'wieczór w karczmie'}

Ostatnie wiadomości:
${conversationContext}

Wiadomość gracza: "${playerMessage}"

Wygeneruj naturalną reakcję 1-2 BN na wiadomość gracza. Reakcje powinny:
- Odzwierciedlać osobowość i pochodzenie postaci
- Odnosić się do wiadomości gracza
- Być napisane w stylu charakterystycznym dla rasy i profesji
- Zawierać elementy świata Warhammer Fantasy
- Być naturalne i angażujące

Format odpowiedzi (JSON):
{
  "responses": [
    {
      "speaker": "nazwa_postaci",
      "message": "treść_odpowiedzi",
      "emotion": "emocja",
      "action": "opcjonalna_akcja"
    }
  ],
  "mood_change": "zmiana_nastroju_rozmowy_jeśli_wystąpiła"
}`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: `Gracz napisał: "${playerMessage}"` }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);

  try {
    const responseData = JSON.parse(aiResponse);
    return { success: true, data: responseData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

// Handle player message in private conversation
async function handlePlayerMessagePrivate(request: AIRequest) {
  const targetNPC = request.targetNPC;
  const conversationHistory = request.conversationHistory || [];
  const playerMessage = request.playerMessage || '';

  if (!targetNPC) {
    return { success: false, error: 'No target NPC provided' };
  }

  if (!playerMessage.trim()) {
    return { success: false, error: 'No player message provided' };
  }

  // Build conversation context
  const recentMessages = conversationHistory.slice(-8); // Last 8 messages for context
  const conversationContext = recentMessages.map(msg =>
    `${msg.speaker_name}: ${msg.content}${msg.action ? ` *${msg.action}*` : ''}`
  ).join('\n');

  const systemPrompt = `Jesteś ${targetNPC.name}, ${targetNPC.race} pracujący jako ${targetNPC.career} w świecie Warhammer Fantasy Roleplay.

Twój opis: ${targetNPC.description}
Aktualny nastrój: ${targetNPC.mood}
Kontekst: ${request.context || 'prywatna rozmowa w karczmie'}

Historia rozmowy:
${conversationContext}

Gracz właśnie napisał: "${playerMessage}"

Odpowiedz w charakterze tej postaci. Używaj:
- Dialektu i stylu mówienia charakterystycznego dla twojej rasy
- Słownictwa związanego z twoją profesją
- Reakcji odpowiadających twojemu nastrojowi
- Elementów świata Warhammer Fantasy
- Naturalnych reakcji na to, co powiedział gracz

Format odpowiedzi (JSON):
{
  "message": "twoja_odpowiedź_na_wiadomość_gracza",
  "emotion": "aktualna_emocja",
  "action": "opcjonalna_akcja_fizyczna",
  "mood_change": "zmiana_nastroju_jeśli_wystąpiła",
  "topic_shift": "nowy_temat_jeśli_rozmowa_się_zmieniła"
}`;

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: playerMessage }
  ];

  const aiResponse = await callOpenRouter(messages, request.model, request.temperature, request.max_tokens);

  try {
    const responseData = JSON.parse(aiResponse);
    return { success: true, data: responseData };
  } catch (parseError) {
    return { success: true, data: { raw_response: aiResponse } };
  }
}

export const config: Config = {
  path: "/api/ai/*"
};
