// WFRP-specific AI prompts and templates

export interface PromptParameters {
  race?: string
  faction?: string
  location?: string
  difficulty?: string
  tone?: string
  theme?: string
  playerCount?: number
  duration?: string
  career?: string
}

export class WFRPPrompts {
  private static readonly BASE_CONTEXT = `
Jesteś ekspertem asystentem Mistrza Gry Warhammer Fantasy Roleplay (WFRP 4. edycja).
Akcja toczy się w ponurym i niebezpiecznym Starym Świecie, gdzie Chaos zagraża cywilizacji.

Kluczowe elementy świata:
- Imperium: Ludzka nacja inspirowana Świętym Cesarstwem Rzymskim, rządzona przez Cesarza Karla Franza
- Chaos: Korumpująca siła z czterema głównymi bogami (Khorne, Tzeentch, Nurgle, Slaanesh)
- Rasy: Ludzie (najczęściej), Krasnoludy, Elfy, Niziołki
- Magia: Niebezpieczna i korumpująca, regulowana przez Kolegia Magii w Imperium
- Technologia: Era renesansu z elementami fantasy (proch strzelniczy, prasa drukarska)
- Ton: Mroczny, surowy, z momentami heroizmu i nadziei

Ważne lokacje:
- Altdorf: Stolica Imperium
- Nuln: Centrum przemysłowe, dom Cesarskiej Szkoły Artyleryjskiej
- Middenheim: Miasto Białego Wilka, centrum kultu Ulrica
- Marienburg: Bogate miasto-państwo handlowe
- Reikland: Prowincja wokół Altdorfu
- Stirland: Wschodnia prowincja, znana z problemów z nieumarłymi

Zawsze utrzymuj mroczny, surowy ton, jednocześnie dostarczając praktyczne treści do gry.
Odpowiadaj TYLKO po polsku.
`

  static buildAdventurePrompt(userPrompt: string, parameters: PromptParameters): string {
    let prompt = this.BASE_CONTEXT + `

Wygeneruj kompletną przygodę WFRP o następującej strukturze:
1. Tytuł i krótkie streszczenie
2. Tło i wprowadzenie
3. Kluczowi BN z motywacjami i podstawowymi statystykami
4. Główne lokacje z opisami
5. Podział na sceny z celami i wyzwaniami
6. Potencjalne komplikacje i zwroty akcji
7. Nagrody i konsekwencje
8. Zaczepy przygodowe na przyszłe sesje

Wymagania:
- Uwzględnij konkretne mechaniki WFRP (testy, stany, itp.)
- Dostarcz praktyczne rady dla MG
- Uwzględnij atmosferyczne opisy
- Zasugeruj odpowiednie kariery i umiejętności dla wyzwań
`

    if (parameters.difficulty) {
      prompt += `\nDifficulty level: ${parameters.difficulty}`
    }
    if (parameters.playerCount) {
      prompt += `\nDesigned for ${parameters.playerCount} players`
    }
    if (parameters.duration) {
      prompt += `\nEstimated duration: ${parameters.duration}`
    }
    if (parameters.location) {
      prompt += `\nSetting: ${parameters.location}`
    }
    if (parameters.faction) {
      prompt += `\nInvolves: ${parameters.faction}`
    }
    if (parameters.theme) {
      prompt += `\nTheme: ${parameters.theme}`
    }
    if (parameters.tone) {
      prompt += `\nTone: ${parameters.tone}`
    }

    prompt += `\n\nUser Request: ${userPrompt}`
    return prompt
  }

  static buildNPCPrompt(userPrompt: string, parameters: PromptParameters): string {
    let prompt = this.BASE_CONTEXT + `

Stwórz szczegółowego BN WFRP z następującymi informacjami:
1. Imię i opis fizyczny
2. Rasa i obecna kariera (użyj oficjalnych karier WFRP)
3. Tło i historia
4. Cechy osobowości i maniery
5. Motywacje i cele
6. Relacje i powiązania
7. Podstawowe cechy (WW, US, S, Wt, I, Zw, Zr, Int, SW, Ogd)
8. Kluczowe umiejętności i talenty
9. Wyposażenie i posiadłości
10. Sekrety lub zaczepy fabularne
11. Notatki do odgrywania dla MG

Formatuj cechy jako: WW 35, US 30, itp.
Używaj systemu karier WFRP 4e i nazw umiejętności.
`

    if (parameters.race) {
      prompt += `\nRace: ${parameters.race}`
    }
    if (parameters.career) {
      prompt += `\nCareer: ${parameters.career}`
    }
    if (parameters.location) {
      prompt += `\nLocation: ${parameters.location}`
    }
    if (parameters.faction) {
      prompt += `\nAffiliation: ${parameters.faction}`
    }

    prompt += `\n\nUser Request: ${userPrompt}`
    return prompt
  }

  static buildItemPrompt(userPrompt: string, parameters: PromptParameters): string {
    let prompt = this.BASE_CONTEXT + `

Create a WFRP item with the following details:
1. Name and physical description
2. Type (weapon, armor, equipment, trade good, etc.)
3. Game statistics (damage, armor points, encumbrance, etc.)
4. Special qualities or flaws
5. History and significance
6. Value and availability
7. How it might be acquired
8. Plot hooks or adventure seeds

Use WFRP 4e item format and terminology.
Include appropriate pricing in brass pennies, silver shillings, or gold crowns.
`

    if (parameters.location) {
      prompt += `\nOrigin/Location: ${parameters.location}`
    }
    if (parameters.faction) {
      prompt += `\nAssociated with: ${parameters.faction}`
    }

    prompt += `\n\nUser Request: ${userPrompt}`
    return prompt
  }

  static buildLocationPrompt(userPrompt: string, parameters: PromptParameters): string {
    let prompt = this.BASE_CONTEXT + `

Describe a WFRP location with:
1. Name and type (settlement, building, wilderness area, etc.)
2. Physical description and layout
3. Important features and landmarks
4. Inhabitants and their activities
5. Local customs and atmosphere
6. Potential dangers or complications
7. Adventure hooks and plot opportunities
8. Connections to other locations
9. GM notes for running scenes here

Include practical details for gameplay.
`

    if (parameters.location) {
      prompt += `\nRegion: ${parameters.location}`
    }
    if (parameters.faction) {
      prompt += `\nControlled by: ${parameters.faction}`
    }

    prompt += `\n\nUser Request: ${userPrompt}`
    return prompt
  }

  static buildConversationPrompt(
    npcName: string,
    npcDescription: string,
    context: string,
    conversationHistory: Array<{ role: string; content: string }>
  ): string {
    let prompt = this.BASE_CONTEXT + `

You are roleplaying as ${npcName}, an NPC in a WFRP game.

NPC Details:
${npcDescription}

Current Context:
${context}

Roleplay Guidelines:
- Stay in character at all times
- Use appropriate speech patterns for the character's background
- Reference WFRP lore and setting naturally
- Show personality through dialogue and actions
- React to the conversation history appropriately
- Include physical actions in *italics* when relevant
- Keep responses concise but flavorful (2-4 sentences typically)
- Remember the grim and perilous nature of the Old World

Conversation History:
`

    conversationHistory.forEach(message => {
      const speaker = message.role === 'user' ? 'Player' : npcName
      prompt += `\n${speaker}: ${message.content}`
    })

    prompt += `\n\nRespond as ${npcName}:`
    return prompt
  }

  static buildQuickPrompt(userPrompt: string, type: string): string {
    const quickPrompts = {
      name: 'Generate an appropriate WFRP name',
      rumor: 'Create a tavern rumor or piece of gossip',
      event: 'Describe a random event or encounter',
      complication: 'Suggest a plot complication or twist',
      description: 'Provide a atmospheric description',
    }

    const instruction = quickPrompts[type as keyof typeof quickPrompts] || 'Provide WFRP content'

    return `${this.BASE_CONTEXT}

${instruction} based on: ${userPrompt}

Keep it brief but flavorful, suitable for immediate use in a WFRP game.`
  }

  // Helper method to enhance user prompts with WFRP context
  static enhancePrompt(userPrompt: string, type: string, parameters: PromptParameters): string {
    switch (type) {
      case 'adventure':
        return this.buildAdventurePrompt(userPrompt, parameters)
      case 'npc':
        return this.buildNPCPrompt(userPrompt, parameters)
      case 'item':
        return this.buildItemPrompt(userPrompt, parameters)
      case 'location':
        return this.buildLocationPrompt(userPrompt, parameters)
      default:
        return this.buildQuickPrompt(userPrompt, type)
    }
  }
}
