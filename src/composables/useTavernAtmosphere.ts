// =====================================================
// SYSTEM ATMOSFERY TAWERNY
// Warhammer Fantasy GM Assistant - Dźwięki i Animacje
// =====================================================

import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from './useI18n'

interface AtmosphereState {
  mood: 'casual' | 'lively' | 'tense' | 'mysterious' | 'festive' | 'gloomy'
  crowdLevel: 'empty' | 'sparse' | 'moderate' | 'crowded' | 'packed'
  noiseLevel: 'silent' | 'quiet' | 'normal' | 'loud' | 'deafening'
  lighting: 'dark' | 'dim' | 'normal' | 'bright'
  temperature: 'cold' | 'cool' | 'warm' | 'hot'
  weather: 'clear' | 'cloudy' | 'rainy' | 'stormy' | 'snowy'
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night' | 'late_night'
}

interface SoundEffect {
  id: string
  name: string
  url: string
  volume: number
  loop: boolean
  category: 'ambient' | 'music' | 'effect'
}

interface Animation {
  id: string
  element: string
  type: 'flicker' | 'sway' | 'pulse' | 'float' | 'shake'
  duration: number
  intensity: number
}

export const useTavernAtmosphere = () => {
  const { t } = useI18n()

  // Stan atmosfery
  const currentAtmosphere = ref<AtmosphereState>({
    mood: 'casual',
    crowdLevel: 'moderate',
    noiseLevel: 'normal',
    lighting: 'dim',
    temperature: 'warm',
    weather: 'clear',
    timeOfDay: 'evening'
  })

  // System dźwięków
  const audioContext = ref<AudioContext | null>(null)
  const activeSounds = ref<Map<string, HTMLAudioElement>>(new Map())
  const masterVolume = ref(0.7)
  const soundsEnabled = ref(true)

  // Animacje
  const activeAnimations = ref<Map<string, Animation>>(new Map())
  const animationsEnabled = ref(true)

  // Biblioteka dźwięków (w prawdziwej aplikacji byłyby to prawdziwe pliki audio)
  const soundLibrary: SoundEffect[] = [
    // Dźwięki otoczenia
    {
      id: 'fire_crackling',
      name: 'Trzaskający ogień',
      url: '/sounds/fire-crackling.mp3',
      volume: 0.3,
      loop: true,
      category: 'ambient'
    },
    {
      id: 'crowd_chatter',
      name: 'Rozmowy gości',
      url: '/sounds/crowd-chatter.mp3',
      volume: 0.4,
      loop: true,
      category: 'ambient'
    },
    {
      id: 'rain_outside',
      name: 'Deszcz za oknem',
      url: '/sounds/rain-outside.mp3',
      volume: 0.5,
      loop: true,
      category: 'ambient'
    },
    {
      id: 'wind_howling',
      name: 'Wyjący wiatr',
      url: '/sounds/wind-howling.mp3',
      volume: 0.3,
      loop: true,
      category: 'ambient'
    },
    
    // Muzyka
    {
      id: 'tavern_music_calm',
      name: 'Spokojna muzyka tawerny',
      url: '/sounds/tavern-music-calm.mp3',
      volume: 0.2,
      loop: true,
      category: 'music'
    },
    {
      id: 'tavern_music_lively',
      name: 'Żywa muzyka tawerny',
      url: '/sounds/tavern-music-lively.mp3',
      volume: 0.3,
      loop: true,
      category: 'music'
    },
    {
      id: 'bard_song',
      name: 'Pieśń barda',
      url: '/sounds/bard-song.mp3',
      volume: 0.4,
      loop: false,
      category: 'music'
    },

    // Efekty dźwiękowe
    {
      id: 'mug_clink',
      name: 'Brzęk kufli',
      url: '/sounds/mug-clink.mp3',
      volume: 0.6,
      loop: false,
      category: 'effect'
    },
    {
      id: 'door_open',
      name: 'Otwieranie drzwi',
      url: '/sounds/door-open.mp3',
      volume: 0.5,
      loop: false,
      category: 'effect'
    },
    {
      id: 'coins_drop',
      name: 'Spadające monety',
      url: '/sounds/coins-drop.mp3',
      volume: 0.4,
      loop: false,
      category: 'effect'
    },
    {
      id: 'fight_sounds',
      name: 'Dźwięki bójki',
      url: '/sounds/fight-sounds.mp3',
      volume: 0.7,
      loop: false,
      category: 'effect'
    }
  ]

  // Inicjalizacja systemu audio
  const initializeAudio = () => {
    try {
      audioContext.value = new (window.AudioContext || (window as any).webkitAudioContext)()
    } catch (error) {
      console.warn('Web Audio API nie jest dostępne:', error)
    }
  }

  // Odtwarzanie dźwięku
  const playSound = async (soundId: string, volume?: number): Promise<boolean> => {
    if (!soundsEnabled.value) return false

    const sound = soundLibrary.find(s => s.id === soundId)
    if (!sound) {
      console.warn(`Dźwięk ${soundId} nie został znaleziony`)
      return false
    }

    try {
      // Symulacja odtwarzania dźwięku (w prawdziwej aplikacji)
      console.log(`🔊 Odtwarzanie: ${sound.name} (${volume || sound.volume})`)
      
      // Tutaj byłby prawdziwy kod odtwarzania:
      // const audio = new Audio(sound.url)
      // audio.volume = (volume || sound.volume) * masterVolume.value
      // audio.loop = sound.loop
      // await audio.play()
      // activeSounds.value.set(soundId, audio)

      return true
    } catch (error) {
      console.error(`Błąd podczas odtwarzania ${soundId}:`, error)
      return false
    }
  }

  // Zatrzymywanie dźwięku
  const stopSound = (soundId: string) => {
    const audio = activeSounds.value.get(soundId)
    if (audio) {
      audio.pause()
      audio.currentTime = 0
      activeSounds.value.delete(soundId)
      console.log(`🔇 Zatrzymano: ${soundId}`)
    }
  }

  // Zatrzymywanie wszystkich dźwięków
  const stopAllSounds = () => {
    activeSounds.value.forEach((audio, soundId) => {
      stopSound(soundId)
    })
  }

  // Aktualizacja atmosfery i odpowiadających jej dźwięków
  const updateAtmosphere = async (newAtmosphere: Partial<AtmosphereState>) => {
    const oldAtmosphere = { ...currentAtmosphere.value }
    currentAtmosphere.value = { ...currentAtmosphere.value, ...newAtmosphere }

    // Zatrzymaj stare dźwięki otoczenia
    stopAllSounds()

    // Odtwórz nowe dźwięki na podstawie atmosfery
    await playAtmosphereSounds()

    // Aktualizuj animacje
    updateAnimations()

    console.log('🌟 Atmosfera zaktualizowana:', currentAtmosphere.value)
  }

  // Odtwarzanie dźwięków odpowiadających obecnej atmosferze
  const playAtmosphereSounds = async () => {
    const atmosphere = currentAtmosphere.value

    // Zawsze odtwarzaj ogień w kominku
    await playSound('fire_crackling')

    // Dźwięki tłumu na podstawie poziomu zatłoczenia
    if (['moderate', 'crowded', 'packed'].includes(atmosphere.crowdLevel)) {
      await playSound('crowd_chatter', atmosphere.crowdLevel === 'packed' ? 0.6 : 0.4)
    }

    // Muzyka na podstawie nastroju
    switch (atmosphere.mood) {
      case 'casual':
      case 'mysterious':
        await playSound('tavern_music_calm')
        break
      case 'lively':
      case 'festive':
        await playSound('tavern_music_lively')
        break
    }

    // Dźwięki pogody
    if (atmosphere.weather === 'rainy' || atmosphere.weather === 'stormy') {
      await playSound('rain_outside')
    }
    if (atmosphere.weather === 'stormy') {
      await playSound('wind_howling')
    }
  }

  // System animacji CSS
  const startAnimation = (elementSelector: string, animationType: string, duration: number = 2000) => {
    if (!animationsEnabled.value) return

    const elements = document.querySelectorAll(elementSelector)
    elements.forEach((element) => {
      const htmlElement = element as HTMLElement
      
      // Usuń poprzednie animacje
      htmlElement.classList.remove('animate-flicker', 'animate-sway', 'animate-pulse', 'animate-float', 'animate-shake')
      
      // Dodaj nową animację
      htmlElement.classList.add(`animate-${animationType}`)
      
      console.log(`✨ Animacja ${animationType} dla ${elementSelector}`)
    })
  }

  // Aktualizacja animacji na podstawie atmosfery
  const updateAnimations = () => {
    const atmosphere = currentAtmosphere.value

    // Animacje świec/pochodni na podstawie oświetlenia
    if (atmosphere.lighting === 'dim' || atmosphere.lighting === 'dark') {
      startAnimation('.candle, .torch, .flame', 'flicker')
    }

    // Animacje na podstawie nastroju
    switch (atmosphere.mood) {
      case 'tense':
        startAnimation('.tavern-light', 'pulse')
        break
      case 'mysterious':
        startAnimation('.shadow', 'sway')
        break
      case 'festive':
        startAnimation('.decoration', 'float')
        break
    }

    // Animacje pogody
    if (atmosphere.weather === 'stormy') {
      startAnimation('.window, .door', 'shake')
    }
  }

  // Efekty dźwiękowe dla wydarzeń
  const playEventSound = async (eventType: string) => {
    switch (eventType) {
      case 'brawl':
        await playSound('fight_sounds')
        break
      case 'music_performance':
        await playSound('bard_song')
        break
      case 'merchant_arrival':
        await playSound('door_open')
        setTimeout(() => playSound('coins_drop'), 1000)
        break
      case 'celebration':
        await playSound('mug_clink')
        break
    }
  }

  // Generowanie losowych efektów otoczenia
  const generateAmbientEffects = () => {
    const effects = [
      () => playSound('mug_clink'),
      () => playSound('door_open'),
      () => startAnimation('.npc-avatar', 'sway', 1000),
      () => startAnimation('.tavern-item', 'pulse', 500)
    ]

    // Losowy efekt co 30-60 sekund
    const randomDelay = Math.random() * 30000 + 30000
    setTimeout(() => {
      if (Math.random() < 0.7) { // 70% szans na efekt
        const randomEffect = effects[Math.floor(Math.random() * effects.length)]
        randomEffect()
      }
      generateAmbientEffects() // Rekurencyjnie planuj następny efekt
    }, randomDelay)
  }

  // Kontrola głośności
  const setMasterVolume = (volume: number) => {
    masterVolume.value = Math.max(0, Math.min(1, volume))
    
    // Aktualizuj głośność wszystkich aktywnych dźwięków
    activeSounds.value.forEach((audio) => {
      audio.volume = audio.volume * masterVolume.value
    })
  }

  // Przełączanie dźwięków
  const toggleSounds = () => {
    soundsEnabled.value = !soundsEnabled.value
    
    if (!soundsEnabled.value) {
      stopAllSounds()
    } else {
      playAtmosphereSounds()
    }
  }

  // Przełączanie animacji
  const toggleAnimations = () => {
    animationsEnabled.value = !animationsEnabled.value
    
    if (!animationsEnabled.value) {
      // Usuń wszystkie animacje
      document.querySelectorAll('[class*="animate-"]').forEach(element => {
        const htmlElement = element as HTMLElement
        htmlElement.classList.remove('animate-flicker', 'animate-sway', 'animate-pulse', 'animate-float', 'animate-shake')
      })
    } else {
      updateAnimations()
    }
  }

  // Predefiniowane atmosfery
  const atmospherePresets = {
    cozy_evening: {
      mood: 'casual' as const,
      crowdLevel: 'moderate' as const,
      noiseLevel: 'normal' as const,
      lighting: 'dim' as const,
      temperature: 'warm' as const,
      weather: 'clear' as const,
      timeOfDay: 'evening' as const
    },
    busy_night: {
      mood: 'lively' as const,
      crowdLevel: 'crowded' as const,
      noiseLevel: 'loud' as const,
      lighting: 'normal' as const,
      temperature: 'warm' as const,
      weather: 'clear' as const,
      timeOfDay: 'night' as const
    },
    stormy_atmosphere: {
      mood: 'tense' as const,
      crowdLevel: 'sparse' as const,
      noiseLevel: 'quiet' as const,
      lighting: 'dim' as const,
      temperature: 'cool' as const,
      weather: 'stormy' as const,
      timeOfDay: 'night' as const
    },
    festive_celebration: {
      mood: 'festive' as const,
      crowdLevel: 'packed' as const,
      noiseLevel: 'loud' as const,
      lighting: 'bright' as const,
      temperature: 'warm' as const,
      weather: 'clear' as const,
      timeOfDay: 'evening' as const
    }
  }

  // Zastosowanie presetu atmosfery
  const applyAtmospherePreset = (presetName: keyof typeof atmospherePresets) => {
    const preset = atmospherePresets[presetName]
    if (preset) {
      updateAtmosphere(preset)
    }
  }

  // Lifecycle
  onMounted(() => {
    initializeAudio()
    playAtmosphereSounds()
    updateAnimations()
    generateAmbientEffects()
  })

  onUnmounted(() => {
    stopAllSounds()
    if (audioContext.value) {
      audioContext.value.close()
    }
  })

  return {
    // Stan
    currentAtmosphere: computed(() => currentAtmosphere.value),
    activeSounds: computed(() => activeSounds.value),
    masterVolume: computed(() => masterVolume.value),
    soundsEnabled: computed(() => soundsEnabled.value),
    animationsEnabled: computed(() => animationsEnabled.value),
    soundLibrary: computed(() => soundLibrary),
    atmospherePresets: computed(() => atmospherePresets),

    // Metody - Dźwięki
    playSound,
    stopSound,
    stopAllSounds,
    setMasterVolume,
    toggleSounds,
    playEventSound,

    // Metody - Animacje
    startAnimation,
    updateAnimations,
    toggleAnimations,

    // Metody - Atmosfera
    updateAtmosphere,
    playAtmosphereSounds,
    applyAtmospherePreset,
    generateAmbientEffects
  }
}
