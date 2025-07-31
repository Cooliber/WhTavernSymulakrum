// =====================================================
// DANE SPECYFICZNE DLA WARHAMMER FANTASY
// Zachowania ras, magia, tradycje lokalne
// =====================================================

export interface RacialBehavior {
  race: string
  tavernBehavior: {
    preferredDrinks: string[]
    commonActivities: string[]
    socialTendencies: string[]
    conflictTriggers: string[]
    speechPatterns: string[]
  }
  culturalTraits: {
    greetings: string[]
    farewells: string[]
    toasts: string[]
    curses: string[]
  }
  relationships: {
    allies: string[]
    neutral: string[]
    hostile: string[]
  }
}

export interface MagicalElement {
  id: string
  name: string
  type: 'spell' | 'artifact' | 'phenomenon' | 'creature'
  description: string
  tavernEffects: string[]
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary'
  windOfMagic?: string
}

export interface LocalTradition {
  region: string
  traditions: {
    festivals: Array<{
      name: string
      season: string
      description: string
      tavernEffects: string[]
    }>
    customs: Array<{
      name: string
      description: string
      whenOccurs: string
    }>
    localDrinks: Array<{
      name: string
      description: string
      effects: string[]
      price: number
    }>
    regionalFood: Array<{
      name: string
      description: string
      popularity: number
    }>
  }
}

// Zachowania rasowe w tawernie
export const racialBehaviors: RacialBehavior[] = [
  {
    race: 'human',
    tavernBehavior: {
      preferredDrinks: ['ale', 'wine', 'beer', 'mead'],
      commonActivities: ['gambling', 'storytelling', 'trading', 'gossiping'],
      socialTendencies: ['adaptable', 'curious', 'ambitious', 'varied'],
      conflictTriggers: ['politics', 'religion', 'money', 'honor'],
      speechPatterns: ['direct', 'varied', 'emotional', 'practical']
    },
    culturalTraits: {
      greetings: ['Sigmar z tobą!', 'Dzień dobry!', 'Witaj, przyjacielu!'],
      farewells: ['Niech Sigmar cię strzeże!', 'Do zobaczenia!', 'Szczęśliwej drogi!'],
      toasts: ['Za Imperium!', 'Za Sigmara!', 'Za zdrowie!', 'Za szczęście!'],
      curses: ['Niech cię Chaos pochłonie!', 'Do diabła!', 'Przeklęty!']
    },
    relationships: {
      allies: ['dwarf', 'halfling'],
      neutral: ['elf'],
      hostile: ['beastman', 'orc', 'goblin']
    }
  },
  {
    race: 'dwarf',
    tavernBehavior: {
      preferredDrinks: ['ale', 'stout', 'beer', 'strong_spirits'],
      commonActivities: ['drinking_contests', 'arm_wrestling', 'boasting', 'crafting_talk'],
      socialTendencies: ['honorable', 'stubborn', 'loyal', 'traditional'],
      conflictTriggers: ['dishonor', 'elves', 'magic', 'debts'],
      speechPatterns: ['gruff', 'direct', 'traditional', 'proud']
    },
    culturalTraits: {
      greetings: ['Khazad ai-mênu!', 'Baruk Khazâd!', 'Witaj, bracie!'],
      farewells: ['Niech przodkowie cię strzegą!', 'Khazad dumu!', 'Do zobaczenia w górach!'],
      toasts: ['Za Grungni!', 'Za honor klanu!', 'Za złoto i piwo!', 'Za brodę!'],
      curses: ['Niech cię trolle pożrą!', 'Wrogowie u bram!', 'Bez brody!']
    },
    relationships: {
      allies: ['human'],
      neutral: ['halfling'],
      hostile: ['elf', 'orc', 'goblin', 'skaven']
    }
  },
  {
    race: 'elf',
    tavernBehavior: {
      preferredDrinks: ['wine', 'elven_wine', 'herbal_tea', 'mead'],
      commonActivities: ['poetry', 'music', 'philosophical_debate', 'observation'],
      socialTendencies: ['aloof', 'refined', 'patient', 'arrogant'],
      conflictTriggers: ['vulgarity', 'dwarfs', 'rushed_decisions', 'crude_behavior'],
      speechPatterns: ['formal', 'poetic', 'condescending', 'precise']
    },
    culturalTraits: {
      greetings: ['Mae govannen', 'Suilad', 'Witaj w pokoju'],
      farewells: ['Namarië', 'Galu', 'Niech gwiazdy świecą nad tobą'],
      toasts: ['Za wieczność!', 'Za mądrość!', 'Za piękno!', 'Za Asuryan!'],
      curses: ['Niech cię ciemność pochłonie!', 'Barbarzyńco!', 'Bez gracji!']
    },
    relationships: {
      allies: [],
      neutral: ['human', 'halfling'],
      hostile: ['dwarf', 'orc', 'beastman', 'dark_elf']
    }
  },
  {
    race: 'halfling',
    tavernBehavior: {
      preferredDrinks: ['ale', 'cider', 'wine', 'milk'],
      commonActivities: ['eating', 'cooking', 'storytelling', 'pipe_smoking'],
      socialTendencies: ['friendly', 'peaceful', 'curious', 'comfort_loving'],
      conflictTriggers: ['food_waste', 'rudeness', 'violence', 'hunger'],
      speechPatterns: ['warm', 'folksy', 'food_focused', 'cheerful']
    },
    culturalTraits: {
      greetings: ['Dzień dobry!', 'Witaj w domu!', 'Jak się masz?'],
      farewells: ['Szczęśliwej drogi!', 'Wróć na obiad!', 'Niech ci się wiedzie!'],
      toasts: ['Za dobre jedzenie!', 'Za dom!', 'Za przyjaźń!', 'Za spokój!'],
      curses: ['Niech ci jedzenie się przypali!', 'Bez śniadania!', 'Głodny!']
    },
    relationships: {
      allies: ['human'],
      neutral: ['dwarf', 'elf'],
      hostile: ['orc', 'goblin', 'beastman']
    }
  }
]

// Elementy magiczne w tawernie
export const magicalElements: MagicalElement[] = [
  {
    id: 'ever_burning_candle',
    name: 'Wiecznie Płonąca Świeca',
    type: 'artifact',
    description: 'Świeca która nigdy się nie kończy, dając ciepłe, uspokajające światło',
    tavernEffects: ['improved_lighting', 'magical_atmosphere', 'fire_safety'],
    rarity: 'uncommon',
    windOfMagic: 'Aqshy'
  },
  {
    id: 'mug_of_endless_ale',
    name: 'Kufel Niekończącego się Ale',
    type: 'artifact',
    description: 'Magiczny kufel który sam się napełnia najlepszym ale',
    tavernEffects: ['infinite_drinks', 'customer_satisfaction', 'magical_reputation'],
    rarity: 'rare',
    windOfMagic: 'Ghyran'
  },
  {
    id: 'truth_serum_wine',
    name: 'Wino Prawdy',
    type: 'spell',
    description: 'Wino zaklęte tak, by pijący mówił prawdę',
    tavernEffects: ['reveals_secrets', 'causes_drama', 'information_gathering'],
    rarity: 'rare',
    windOfMagic: 'Hysh'
  },
  {
    id: 'dancing_broom',
    name: 'Tańczący Miotła',
    type: 'artifact',
    description: 'Miotła która sama sprząta tawerną',
    tavernEffects: ['automatic_cleaning', 'entertainment', 'magical_atmosphere'],
    rarity: 'uncommon',
    windOfMagic: 'Azyr'
  },
  {
    id: 'phantom_musician',
    name: 'Duch Muzyka',
    type: 'phenomenon',
    description: 'Niewidzialny duch który gra muzykę w tawernie',
    tavernEffects: ['background_music', 'mysterious_atmosphere', 'entertainment'],
    rarity: 'rare',
    windOfMagic: 'Shyish'
  },
  {
    id: 'warming_hearth',
    name: 'Rozgrzewające Palenisko',
    type: 'artifact',
    description: 'Kominek który zawsze daje idealną temperaturę',
    tavernEffects: ['perfect_temperature', 'comfort', 'magical_warmth'],
    rarity: 'uncommon',
    windOfMagic: 'Aqshy'
  }
]

// Tradycje lokalne różnych regionów
export const localTraditions: LocalTradition[] = [
  {
    region: 'Reikland',
    traditions: {
      festivals: [
        {
          name: 'Geheimnisnacht',
          season: 'autumn',
          description: 'Noc Tajemnic - gdy granica między światami jest najcieńsza',
          tavernEffects: ['mysterious_atmosphere', 'supernatural_events', 'increased_magic']
        },
        {
          name: 'Sigmarzeit',
          season: 'summer',
          description: 'Święto Sigmara - największe święto Imperium',
          tavernEffects: ['festive_atmosphere', 'religious_ceremonies', 'increased_crowds']
        },
        {
          name: 'Mondstille',
          season: 'winter',
          description: 'Cisza Księżyca - czas refleksji i spokoju',
          tavernEffects: ['quiet_atmosphere', 'contemplative_mood', 'reduced_activity']
        }
      ],
      customs: [
        {
          name: 'Hammer Toast',
          description: 'Wznoszenie toastu młotkiem Sigmara przed piciem',
          whenOccurs: 'before_drinking'
        },
        {
          name: 'Coin Blessing',
          description: 'Błogosławienie monet przed grą w kości',
          whenOccurs: 'before_gambling'
        }
      ],
      localDrinks: [
        {
          name: 'Reikland Red',
          description: 'Czerwone wino z winnic nad Reik',
          effects: ['improved_mood', 'social_bonus'],
          price: 8
        },
        {
          name: 'Altdorf Ale',
          description: 'Słynne piwo ze stolicy',
          effects: ['courage_boost', 'reduced_fear'],
          price: 3
        }
      ],
      regionalFood: [
        {
          name: 'Reikland Sausage',
          description: 'Słynna kiełbasa z przyprawami',
          popularity: 90
        },
        {
          name: 'Imperial Bread',
          description: 'Chleb pieczony według cesarskiej receptury',
          popularity: 75
        }
      ]
    }
  },
  {
    region: 'Kislev',
    traditions: {
      festivals: [
        {
          name: 'Winter Throne',
          season: 'winter',
          description: 'Święto Zimowego Tronu - honor dla Carycy Lodu',
          tavernEffects: ['ice_decorations', 'vodka_flowing', 'bear_stories']
        },
        {
          name: 'Spring Awakening',
          season: 'spring',
          description: 'Przebudzenie Wiosny - koniec długiej zimy',
          tavernEffects: ['celebration', 'dancing', 'flower_decorations']
        }
      ],
      customs: [
        {
          name: 'Bear Blessing',
          description: 'Błogosławienie w imię Ursuna przed podróżą',
          whenOccurs: 'before_travel'
        },
        {
          name: 'Vodka Challenge',
          description: 'Wyzwanie na kieliszek wódki dla przyjaźni',
          whenOccurs: 'meeting_strangers'
        }
      ],
      localDrinks: [
        {
          name: 'Kislev Vodka',
          description: 'Mocna wódka destylowana z ziemniaków',
          effects: ['cold_resistance', 'courage_boost', 'reduced_pain'],
          price: 5
        },
        {
          name: 'Bear Blood Mead',
          description: 'Miód pitny z krwią niedźwiedzia (rzekomo)',
          effects: ['strength_boost', 'intimidation_bonus'],
          price: 12
        }
      ],
      regionalFood: [
        {
          name: 'Borscht',
          description: 'Tradycyjna zupa z buraków',
          popularity: 85
        },
        {
          name: 'Smoked Fish',
          description: 'Wędzony łosoś z północnych rzek',
          popularity: 70
        }
      ]
    }
  },
  {
    region: 'Bretonnia',
    traditions: {
      festivals: [
        {
          name: 'Grail Day',
          season: 'spring',
          description: 'Dzień Graala - święto rycerstwa',
          tavernEffects: ['chivalric_atmosphere', 'noble_presence', 'honor_duels']
        },
        {
          name: 'Lady\'s Blessing',
          season: 'summer',
          description: 'Błogosławieństwo Damy - święto kobiecości',
          tavernEffects: ['romantic_atmosphere', 'courtly_love', 'poetry']
        }
      ],
      customs: [
        {
          name: 'Noble Courtesy',
          description: 'Ukłon przed szlachtą przy wejściu',
          whenOccurs: 'noble_arrival'
        },
        {
          name: 'Wine Blessing',
          description: 'Błogosławienie wina przez kapłana',
          whenOccurs: 'special_occasions'
        }
      ],
      localDrinks: [
        {
          name: 'Bretonnian Wine',
          description: 'Wykwintne wino z najlepszych winnic',
          effects: ['charisma_boost', 'social_grace'],
          price: 15
        },
        {
          name: 'Knight\'s Courage',
          description: 'Mocny trunek dla rycerzy przed bitwą',
          effects: ['fear_immunity', 'combat_bonus'],
          price: 10
        }
      ],
      regionalFood: [
        {
          name: 'Coq au Vin',
          description: 'Kogut w winie - szlacheckie danie',
          popularity: 80
        },
        {
          name: 'Peasant Bread',
          description: 'Prosty chleb chłopski',
          popularity: 60
        }
      ]
    }
  }
]

// Specjalne wydarzenia związane z magią
export const magicalEvents = [
  {
    name: 'Magical Surge',
    description: 'Nagły przypływ magii powoduje dziwne efekty',
    effects: ['random_spells', 'glowing_objects', 'floating_items'],
    probability: 0.05,
    duration: '10-30 minutes'
  },
  {
    name: 'Warp Storm',
    description: 'Burza w Osnowie wpływa na rzeczywistość',
    effects: ['reality_distortion', 'daemon_sightings', 'madness'],
    probability: 0.01,
    duration: '1-3 hours'
  },
  {
    name: 'Divine Blessing',
    description: 'Błogosławieństwo bóstwa dotyka tawerny',
    effects: ['healing_aura', 'good_luck', 'peaceful_atmosphere'],
    probability: 0.03,
    duration: '30-60 minutes'
  }
]

// Reakcje rasowe na magię
export const magicalReactions = {
  human: ['fascination', 'fear', 'suspicion', 'curiosity'],
  dwarf: ['distrust', 'anger', 'avoidance', 'grumbling'],
  elf: ['understanding', 'superiority', 'analysis', 'correction'],
  halfling: ['worry', 'hiding', 'food_protection', 'nervous_eating']
}

// Lokalne przesądy i wierzenia
export const localSuperstitions = [
  {
    region: 'all',
    superstitions: [
      'Nie wolno gwizdać w tawernie - przywołuje złe duchy',
      'Rozlane piwo to szczęście, rozlane wino to nieszczęście',
      'Trzeba zawsze zostawić ostatni łyk dla duchów',
      'Nie wolno liczyć pieniędzy przy stole - przynosi pecha'
    ]
  },
  {
    region: 'Reikland',
    superstitions: [
      'Młot Sigmara chroni przed demonami',
      'Dwugłowy orzeł przynosi szczęście',
      'Nie wolno przeklinać w obecności kapłana Sigmara'
    ]
  },
  {
    region: 'Kislev',
    superstitions: [
      'Niedźwiedź w śnie oznacza nadchodzącą zimę',
      'Wódka wypita z lewej ręki przynosi nieszczęście',
      'Trzeba zostawić jedzenie dla duchów przodków'
    ]
  }
]
