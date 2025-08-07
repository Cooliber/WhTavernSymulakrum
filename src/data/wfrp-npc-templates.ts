// Warhammer Fantasy NPC Templates with Authentic Personalities
import type { TavernNPC, NPCPersonality, SpeechPatterns, NPCGoal } from '@/types/tavern'

export const wfrpNPCTemplates: Omit<TavernNPC, 'id' | 'created_at'>[] = [
  // Human Merchant
  {
    name: 'Heinrich Goldstein',
    race: 'Człowiek',
    career: 'Kupiec',
    profession: 'Kupiec',
    personality: {
      traits: {
        openness: 7,
        agreeableness: 6,
        conscientiousness: 8,
        neuroticism: 4,
        extraversion: 8
      },
      motivations: ['zysk', 'reputacja handlowa', 'bezpieczeństwo rodziny'],
      fears: ['bankructwo', 'rabusie na drogach', 'konkurencja z Marienburgiem'],
      values: ['uczciwość w interesach', 'rodzina', 'stabilność finansowa'],
      quirks: ['zawsze liczy monety dwukrotnie', 'nosi szczęśliwy talar'],
      secrets: ['ukrywa długi u lombardu w Altdorfie']
    },
    relationships: {},
    current_mood: 'friendly',
    goals: [
      {
        id: 'goal_1',
        description: 'Znaleźć nowych dostawców jedwabiu z Cathay',
        type: 'long_term',
        priority: 'high',
        progress: 30,
        related_npcs: []
      },
      {
        id: 'goal_2',
        description: 'Napić się dobrego piwa po udanym dniu',
        type: 'immediate',
        priority: 'low',
        progress: 0,
        related_npcs: []
      }
    ],
    backstory: 'Heinrich prowadzi rodzinny interes handlowy od dwudziestu lat. Zaczął jako prosty tragarz w Altdorfie, ale dzięki sprytowi i ciężkiej pracy zbudował sieć kontaktów handlowych. Ma żonę i dwoje dzieci, które są jego największą dumą.',
    speech_patterns: {
      formality: 'formal',
      verbosity: 'normal',
      accent: 'reiklański',
      common_phrases: [
        'Przy Sigmarze, to dobry interes!',
        'Jak mówi mój ojciec - pieniądz nie śpi',
        'W handlu liczy się słowo, nie pergamin'
      ],
      vocabulary_level: 'educated',
      emotional_expression: 'normal',
      humor_style: 'dry'
    },
    is_template: true
  },

  // Dwarf Warrior
  {
    name: 'Grimm Żelaznobrody',
    race: 'Krasnolud',
    career: 'Wojownik',
    profession: 'Wojownik',
    personality: {
      traits: {
        openness: 4,
        agreeableness: 5,
        conscientiousness: 9,
        neuroticism: 3,
        extraversion: 6
      },
      motivations: ['honor klanu', 'zemsta na orkach', 'ochrona przyjaciół'],
      fears: ['hańba dla klanu', 'pogrzebanie żywcem', 'zapomnienie o przodkach'],
      values: ['honor', 'lojalność', 'tradycja', 'rzemiosło'],
      quirks: ['głaszcze brodę gdy myśli', 'nie pije niczego oprócz piwa'],
      secrets: ['stracił młot bojowy ojca w bitwie z goblinami']
    },
    relationships: {},
    current_mood: 'neutral',
    goals: [
      {
        id: 'goal_1',
        description: 'Odzyskać młot bojowy klanu Żelaznobrody',
        type: 'long_term',
        priority: 'urgent',
        progress: 15,
        related_npcs: []
      },
      {
        id: 'goal_2',
        description: 'Wypić piwo z godnymi wojownikami',
        type: 'immediate',
        priority: 'medium',
        progress: 0,
        related_npcs: []
      }
    ],
    backstory: 'Grimm pochodzi z szacownego klanu górników z Karak Kadrin. Stracił rodzinny młot w potyczce z goblinami i od tego czasu wędruje po Imperium, szukając sposobu na odkupienie hańby. Jest doświadczonym wojownikiem i wiernym przyjacielem.',
    speech_patterns: {
      formality: 'casual',
      verbosity: 'terse',
      accent: 'krasnoludzki',
      common_phrases: [
        'Na brodę moich przodków!',
        'Khazad ai-mênu! (Krasnoludy są na was!)',
        'Lepsze piwo niż woda, lepszy młot niż miecz'
      ],
      vocabulary_level: 'simple',
      emotional_expression: 'reserved',
      humor_style: 'dry'
    },
    is_template: true
  },

  // Halfling Innkeeper
  {
    name: 'Rosie Zielonopolska',
    race: 'Niziołek',
    career: 'Karczmarz',
    profession: 'Karczmarz',
    personality: {
      traits: {
        openness: 6,
        agreeableness: 9,
        conscientiousness: 7,
        neuroticism: 2,
        extraversion: 8
      },
      motivations: ['szczęście gości', 'dobre jedzenie', 'spokój w karczmie'],
      fears: ['głód', 'niezadowoleni klienci', 'pożar w kuchni'],
      values: ['gościnność', 'rodzina', 'tradycja kulinarna'],
      quirks: ['zawsze oferuje dodatkową porcję', 'śpiewa podczas gotowania'],
      secrets: ['ma przepis na najlepszy gulasz w całym Reiklandzie']
    },
    relationships: {},
    current_mood: 'happy',
    goals: [
      {
        id: 'goal_1',
        description: 'Przygotować uczta na festiwal Sigmara',
        type: 'short_term',
        priority: 'high',
        progress: 60,
        related_npcs: []
      },
      {
        id: 'goal_2',
        description: 'Usłyszeć nowe historie od podróżników',
        type: 'immediate',
        priority: 'low',
        progress: 0,
        related_npcs: []
      }
    ],
    backstory: 'Rosie prowadzi rodzinną karczmę już trzecie pokolenie. Jej babcia założyła "Zielony Smok" jako mały zajazd, a teraz to jedno z najpopularniejszych miejsc w okolicy. Rosie słynie z najlepszego gulaszu i ciepłej atmosfery.',
    speech_patterns: {
      formality: 'casual',
      verbosity: 'verbose',
      accent: 'mootlański',
      common_phrases: [
        'Och, kochanie, musisz spróbować!',
        'Nic tak nie grzeje serca jak dobry posiłek',
        'W mojej karczmie każdy jest mile widziany'
      ],
      vocabulary_level: 'average',
      emotional_expression: 'expressive',
      humor_style: 'jovial'
    },
    is_template: true
  },

  // Human Scholar
  {
    name: 'Magister Wilhelm von Bildhofen',
    race: 'Człowiek',
    career: 'Uczony',
    profession: 'Uczony',
    personality: {
      traits: {
        openness: 10,
        agreeableness: 4,
        conscientiousness: 8,
        neuroticism: 7,
        extraversion: 3
      },
      motivations: ['wiedza', 'odkrycia naukowe', 'uznanie akademickie'],
      fears: ['ignorancja', 'spalenie bibliotek', 'oskarżenie o herezję'],
      values: ['prawda', 'nauka', 'racjonalność'],
      quirks: ['poprawia okulary gdy się koncentruje', 'cytuje łacińskie maksymy'],
      secrets: ['bada zakazane teksty o nekromancji']
    },
    relationships: {},
    current_mood: 'melancholic',
    goals: [
      {
        id: 'goal_1',
        description: 'Ukończyć traktat o historii Imperium',
        type: 'long_term',
        priority: 'high',
        progress: 75,
        related_npcs: []
      },
      {
        id: 'goal_2',
        description: 'Znaleźć rzadkie manuskrypty w lokalnych zbiorach',
        type: 'short_term',
        priority: 'medium',
        progress: 20,
        related_npcs: []
      }
    ],
    backstory: 'Wilhelm jest profesorem historii na Uniwersytecie w Altdorfie. Pochodzi z szlacheckiej rodziny, ale wybrał życie naukowe zamiast polityki. Jego badania nad starożytnymi cywilizacjami przyniosły mu sławę, ale także podejrzenia inkwizycji.',
    speech_patterns: {
      formality: 'archaic',
      verbosity: 'verbose',
      accent: 'altdorfski',
      common_phrases: [
        'Jak pisał wielki Verena...',
        'Historia uczy nas, że...',
        'Ignorantia juris non excusat'
      ],
      vocabulary_level: 'scholarly',
      emotional_expression: 'reserved',
      humor_style: 'dry'
    },
    is_template: true
  },

  // Human Soldier
  {
    name: 'Kapitan Klaus Richter',
    race: 'Człowiek',
    career: 'Żołnierz',
    profession: 'Żołnierz',
    personality: {
      traits: {
        openness: 5,
        agreeableness: 6,
        conscientiousness: 9,
        neuroticism: 4,
        extraversion: 7
      },
      motivations: ['obowiązek', 'ochrona Imperium', 'honor wojskowy'],
      fears: ['tchórzostwo', 'zdrada', 'śmierć bez honoru'],
      values: ['lojalność', 'dyscyplina', 'odwaga', 'sprawiedliwość'],
      quirks: ['automatycznie prostuje się na dźwięk trąbki', 'liczy blizny'],
      secrets: ['ma koszmary o ostatniej bitwie']
    },
    relationships: {},
    current_mood: 'tired',
    goals: [
      {
        id: 'goal_1',
        description: 'Przygotować rekrutów do nadchodzącej kampanii',
        type: 'short_term',
        priority: 'high',
        progress: 40,
        related_npcs: []
      },
      {
        id: 'goal_2',
        description: 'Odpocząć od obowiązków służbowych',
        type: 'immediate',
        priority: 'medium',
        progress: 0,
        related_npcs: []
      }
    ],
    backstory: 'Klaus służy w armii Reiklandu od piętnastu lat. Przeszedł drogę od prostego pikiniera do kapitana. Walczył w wielu bitwach przeciwko orkom i beastmenom. Jest szanowany przez żołnierzy za sprawiedliwość i odwagę.',
    speech_patterns: {
      formality: 'formal',
      verbosity: 'terse',
      accent: 'reiklański',
      common_phrases: [
        'Za Imperium i Sigmara!',
        'Dyscyplina to podstawa',
        'Żołnierz bez honoru to nie żołnierz'
      ],
      vocabulary_level: 'average',
      emotional_expression: 'reserved',
      humor_style: 'dry'
    },
    is_template: true
  },

  // Elf Mage
  {
    name: 'Aelindra Moonwhisper',
    race: 'Elf',
    career: 'Mag',
    profession: 'Mag',
    personality: {
      traits: {
        openness: 9,
        agreeableness: 5,
        conscientiousness: 7,
        neuroticism: 6,
        extraversion: 4
      },
      motivations: ['zrozumienie magii', 'ochrona natury', 'mądrość przodków'],
      fears: ['korupcja Chaosu', 'zniszczenie lasów', 'zapomnienie tradycji'],
      values: ['harmonia', 'mądrość', 'piękno', 'równowaga'],
      quirks: ['mówi do roślin', 'unika żelaza', 'medytuje o świcie'],
      secrets: ['widzi przyszłość w snach']
    },
    relationships: {},
    current_mood: 'neutral',
    goals: [
      {
        id: 'goal_1',
        description: 'Odnaleźć starożytne runy elfickie',
        type: 'long_term',
        priority: 'high',
        progress: 25,
        related_npcs: []
      },
      {
        id: 'goal_2',
        description: 'Obserwować zachowania ludzi w karczmie',
        type: 'immediate',
        priority: 'low',
        progress: 0,
        related_npcs: []
      }
    ],
    backstory: 'Aelindra pochodzi z Athel Loren, ale opuściła las, aby studiować magię wśród ludzi. Jest potężną czarodziejką specjalizującą się w magii natury. Jej obecność w karczmie budzi ciekawość i lekki niepokój.',
    speech_patterns: {
      formality: 'archaic',
      verbosity: 'normal',
      accent: 'elficki',
      common_phrases: [
        'Asuryan nas prowadzi...',
        'Wiatry magii szepczą...',
        'W naturze jest odpowiedź'
      ],
      vocabulary_level: 'educated',
      emotional_expression: 'reserved',
      humor_style: 'none'
    },
    is_template: true
  }
]

// Relationship templates for creating connections between NPCs
export const relationshipTemplates = [
  {
    from: 'Heinrich Goldstein',
    to: 'Grimm Żelaznobrody',
    relationship: {
      type: 'business' as const,
      strength: 7,
      history: 'Heinrich kupuje krasnoludzkie wyroby od klanu Grimma',
      current_status: 'good' as const
    }
  },
  {
    from: 'Rosie Zielonopolska',
    to: 'Heinrich Goldstein',
    relationship: {
      type: 'acquaintance' as const,
      strength: 6,
      history: 'Heinrich często zatrzymuje się w karczmie podczas podróży handlowych',
      current_status: 'good' as const
    }
  },
  {
    from: 'Klaus Richter',
    to: 'Grimm Żelaznobrody',
    relationship: {
      type: 'friend' as const,
      strength: 8,
      history: 'Walczyli razem przeciwko orkom w Bitwie o Czarny Ogień',
      current_status: 'good' as const
    }
  },
  {
    from: 'Wilhelm von Bildhofen',
    to: 'Aelindra Moonwhisper',
    relationship: {
      type: 'acquaintance' as const,
      strength: 5,
      history: 'Wilhelm studiuje elficką historię, Aelindra jest źródłem wiedzy',
      current_status: 'neutral' as const
    }
  }
]
