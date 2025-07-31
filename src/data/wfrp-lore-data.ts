// Warhammer Fantasy Roleplay Lore Data for Authentic Tavern Interactions

// Common WFRP phrases and expressions by race
export const wfrpPhrases = {
  'Człowiek': {
    religious: [
      'Przy Sigmarze!',
      'Niech Sigmar nas błogosławi',
      'Sigmar nas ochrania',
      'W imię Sigmara',
      'Blessed Sigmar!',
      'Sigmar preserve us!'
    ],
    curses: [
      'Niech Chaos was pochłonie!',
      'Do diabła z tym!',
      'Przeklęte bestie!',
      'Na Morr\'a kości!',
      'Ranald\'s bones!'
    ],
    greetings: [
      'Dobry wieczór, przyjacielu',
      'Witaj w karczmie',
      'Jak się masz, towarzyszu?',
      'Pokój z tobą',
      'Well met, friend'
    ],
    farewells: [
      'Niech Sigmar cię prowadzi',
      'Bezpiecznej podróży',
      'Do zobaczenia',
      'Taal\'s blessing upon you'
    ]
  },
  'Krasnolud': {
    religious: [
      'Na brodę Grungni!',
      'Przy młocie Grimnira!',
      'Valaya nas chroni',
      'Khazad ai-mênu!',
      'Baruk Khazad!'
    ],
    curses: [
      'Grobi scum!',
      'Wazzok!',
      'Przeklęte Grobi!',
      'Umgak!',
      'Dawi zharr!'
    ],
    greetings: [
      'Khazad ai-mênu, kinsman',
      'Well met, beardling',
      'Greetings, manling',
      'Witaj, bracie'
    ],
    farewells: [
      'May your beard grow long',
      'Khazad drazh',
      'Safe paths, kinsman',
      'Niech twoja broda rośnie'
    ]
  },
  'Niziołek': {
    religious: [
      'Esmeralda\'s blessing',
      'By the Green Man',
      'Niech Esmeralda błogosławi'
    ],
    curses: [
      'Oh my!',
      'Goodness gracious!',
      'Well I never!',
      'O rany!'
    ],
    greetings: [
      'Good day to you!',
      'How lovely to meet you',
      'Dzień dobry!',
      'Welcome, welcome!'
    ],
    farewells: [
      'Safe travels, dear',
      'Take care now',
      'Goodbye, love',
      'Do widzenia!'
    ]
  },
  'Elf': {
    religious: [
      'Asuryan guide us',
      'By Isha\'s grace',
      'Lileath\'s blessing',
      'Niech Asuryan prowadzi'
    ],
    curses: [
      'Druchii filth',
      'Crude mayfly',
      'Barbarous mon-keigh',
      'Przeklęci barbarzyńcy'
    ],
    greetings: [
      'Well met, young one',
      'Greetings, child of men',
      'Witaj, młody',
      'Mae govannen'
    ],
    farewells: [
      'May the winds guide you',
      'Farewell, brief one',
      'Le hannon',
      'Namárië'
    ]
  }
}

// Career-specific knowledge and topics
export const careerKnowledge = {
  'Kupiec': {
    topics: ['handel', 'ceny', 'drogi handlowe', 'taryfy', 'konkurencja', 'zyski'],
    expertise: ['rozpoznawanie jakości towarów', 'negocjacje', 'znajomość rynków'],
    concerns: ['rabusie', 'konkurencja', 'zmiany cen', 'bezpieczeństwo dróg'],
    vocabulary: ['talar', 'szyling', 'korona', 'zysk', 'strata', 'inwestycja']
  },
  'Żołnierz': {
    topics: ['wojna', 'bitwy', 'broń', 'taktyka', 'honor', 'obowiązek'],
    expertise: ['walka', 'dyscyplina', 'znajomość broni', 'taktyka'],
    concerns: ['wrogowie Imperium', 'bezpieczeństwo', 'honor', 'towarzysze'],
    vocabulary: ['miecz', 'tarcza', 'zbroja', 'bitwa', 'honor', 'obowiązek']
  },
  'Uczony': {
    topics: ['historia', 'magia', 'książki', 'wiedza', 'badania', 'odkrycia'],
    expertise: ['czytanie', 'pisanie', 'znajomość historii', 'badania'],
    concerns: ['ignorancja', 'spalenie książek', 'herezja', 'cenzura'],
    vocabulary: ['manuskrypt', 'traktat', 'badania', 'teoria', 'hipoteza']
  },
  'Złodziej': {
    topics: ['okazje', 'niebezpieczeństwa', 'plotki', 'ukryte skarby'],
    expertise: ['skradanie', 'otwieranie zamków', 'znajomość ulic'],
    concerns: ['straż', 'więzienie', 'rywale', 'zdrada'],
    vocabulary: ['łup', 'skarb', 'okazja', 'ryzyko', 'zysk']
  },
  'Kapłan': {
    topics: ['religia', 'moralność', 'błogosławieństwa', 'grzech', 'zbawienie'],
    expertise: ['teologia', 'rytuały', 'uzdrawianie', 'egzorcyzmy'],
    concerns: ['herezja', 'Chaos', 'bezbożność', 'korupcja'],
    vocabulary: ['błogosławieństwo', 'modlitwa', 'święty', 'grzech', 'zbawienie']
  },
  'Mag': {
    topics: ['magia', 'wiatry magii', 'zaklęcia', 'artefakty', 'Chaos'],
    expertise: ['rzucanie zaklęć', 'znajomość magii', 'rytuały'],
    concerns: ['korupcja Chaosu', 'mutacje', 'łowcy czarownic'],
    vocabulary: ['zaklęcie', 'magia', 'wiatr', 'moc', 'rytuał']
  }
}

// Regional knowledge and locations
export const wfrpLocations = {
  'Reikland': {
    cities: ['Altdorf', 'Nuln', 'Bögenhafen', 'Grissenwald'],
    features: ['Rzeka Reik', 'Szare Góry', 'Las Reikwaldu'],
    culture: 'centrum Imperium, bogate miasta handlowe',
    accent: 'reiklański'
  },
  'Middenland': {
    cities: ['Middenheim', 'Carroburg', 'Delberz'],
    features: ['Drakwald', 'Środkowe Góry'],
    culture: 'surowi wojownicy, kult Ulrica',
    accent: 'middenlański'
  },
  'Stirland': {
    cities: ['Wurtbad', 'Siegfriedhof'],
    features: ['Sylvania', 'Stirhügel'],
    culture: 'ponure, nawiedzane przez nieumarłych',
    accent: 'stirlański'
  },
  'Averland': {
    cities: ['Averheim', 'Grenzstadt'],
    features: ['Czarne Góry', 'Przełęcz Czarnego Ognia'],
    culture: 'pogranicze, ciągłe wojny z orkami',
    accent: 'averlański'
  }
}

// Common tavern topics and rumors
export const tavernTopics = {
  local_news: [
    'Nowy burmistrz został wybrany',
    'Kupcy skarżą się na wysokie podatki',
    'Straż miejska zwiększyła patrole',
    'Nowy ksiądz przybył do świątyni',
    'Jarmark będzie za tydzień'
  ],
  distant_news: [
    'Wieści z Altdorfu mówią o nowych podatkach',
    'Armia Imperium mobilizuje się na południu',
    'Nowy Elektor został wybrany w Middenland',
    'Handel z Bretonnią został wstrzymany',
    'Orkowie atakują na granicy Averlandu'
  ],
  rumors: [
    'Podobno w starym zamku straszy',
    'Mówią, że w lesie widziano beastmenów',
    'Kupiec z Marienburgiem oferuje dziwne towary',
    'W kopalni znaleziono coś dziwnego',
    'Nowy mag w mieście budzi podejrzenia'
  ],
  gossip: [
    'Córka kowala spotyka się z synem kupca',
    'Burmistrz ma długi u lombardu',
    'Nowa karczmarka jest bardzo ładna',
    'Stary Gunther znów pił za dużo',
    'Żona piekarza kupiła nową suknię'
  ],
  weather: [
    'Ta zima będzie ciężka',
    'Deszcze niszczą zbiory',
    'Słońce w końcu wyszło',
    'Mgła nie opuszcza doliny',
    'Wiatr przynosi złe wieści'
  ]
}

// Warhammer Fantasy specific events and situations
export const wfrpEvents = {
  festivals: [
    'Geheimnisnacht - Noc Tajemnic',
    'Sigmarzeit - Czas Sigmara',
    'Mitterfruhl - Środek Wiosny',
    'Sonnstill - Przesilenie Letnie',
    'Geheimnistag - Dzień Tajemnic'
  ],
  threats: [
    'Orkowie z Badlands',
    'Beastmeni z Drakwaldu',
    'Bandyci na drogach',
    'Mutanci z Chaosowych Pustkowi',
    'Nieumarli z Sylvanii',
    'Skaveni z podziemi',
    'Kultystów Chaosu'
  ],
  opportunities: [
    'Nowa kopalnia została odkryta',
    'Kupiec szuka ochrony na podróż',
    'Nagroda za złapanie bandyty',
    'Stary zamek na sprzedaż',
    'Potrzebni robotnicy do budowy'
  ]
}

// NPC mood-based behavior patterns
export const moodBehaviors = {
  happy: {
    likelihood_to_speak: 0.8,
    topics: ['dobre wieści', 'sukcesy', 'plany na przyszłość'],
    reactions: ['śmiech', 'uśmiech', 'entuzjazm'],
    speech_style: 'energiczny, pozytywny'
  },
  sad: {
    likelihood_to_speak: 0.3,
    topics: ['straty', 'problemy', 'przeszłość'],
    reactions: ['westchnienie', 'smutek', 'melancholia'],
    speech_style: 'cichy, powolny'
  },
  angry: {
    likelihood_to_speak: 0.9,
    topics: ['niesprawiedliwość', 'wrogowie', 'frustracje'],
    reactions: ['gniew', 'irytacja', 'agresja'],
    speech_style: 'głośny, ostry'
  },
  drunk: {
    likelihood_to_speak: 0.95,
    topics: ['wspomnienia', 'filozofia', 'nonsens'],
    reactions: ['śmiech', 'płacz', 'agresja'],
    speech_style: 'niewyraźny, emocjonalny'
  },
  suspicious: {
    likelihood_to_speak: 0.2,
    topics: ['ostrożne pytania', 'obserwacje'],
    reactions: ['podejrzliwość', 'ostrożność'],
    speech_style: 'cichy, ostrożny'
  },
  friendly: {
    likelihood_to_speak: 0.7,
    topics: ['pogoda', 'lokalne wieści', 'pomoc'],
    reactions: ['życzliwość', 'zainteresowanie'],
    speech_style: 'ciepły, otwarty'
  }
}

// Relationship-based interaction modifiers
export const relationshipModifiers = {
  friend: {
    conversation_probability: 0.8,
    topics: ['wspólne wspomnienia', 'plany', 'sekrety'],
    tone: 'ciepły, zaufany'
  },
  enemy: {
    conversation_probability: 0.6,
    topics: ['konflikty', 'oskarżenia', 'groźby'],
    tone: 'wrogi, napięty'
  },
  rival: {
    conversation_probability: 0.7,
    topics: ['konkurencja', 'porównania', 'wyzwania'],
    tone: 'rywalizujący, prowokacyjny'
  },
  lover: {
    conversation_probability: 0.9,
    topics: ['uczucia', 'przyszłość', 'intymne sprawy'],
    tone: 'czuły, romantyczny'
  },
  family: {
    conversation_probability: 0.8,
    topics: ['rodzina', 'tradycje', 'obowiązki'],
    tone: 'familijny, troskliwy'
  },
  business: {
    conversation_probability: 0.6,
    topics: ['interesy', 'zyski', 'umowy'],
    tone: 'profesjonalny, rzeczowy'
  }
}

// Time-based atmosphere changes
export const timeAtmosphere = {
  morning: {
    mood: 'casual',
    crowd: 'sparse',
    activities: ['śniadanie', 'planowanie dnia', 'wczesne interesy'],
    lighting: 'bright'
  },
  afternoon: {
    mood: 'casual',
    crowd: 'moderate',
    activities: ['lunch', 'spotkania biznesowe', 'plotki'],
    lighting: 'normal'
  },
  evening: {
    mood: 'jovial',
    crowd: 'busy',
    activities: ['kolacja', 'opowieści', 'śpiew'],
    lighting: 'dim'
  },
  night: {
    mood: 'mysterious',
    crowd: 'moderate',
    activities: ['głębokie rozmowy', 'sekrety', 'planowanie'],
    lighting: 'flickering'
  },
  late_night: {
    mood: 'tense',
    crowd: 'sparse',
    activities: ['pijaństwo', 'kłótnie', 'nielegalne sprawy'],
    lighting: 'dim'
  }
}
