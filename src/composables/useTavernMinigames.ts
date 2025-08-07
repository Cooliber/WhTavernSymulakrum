// =====================================================
// SYSTEM MINI-GIER TAWERNY
// Warhammer Fantasy GM Assistant
// =====================================================

import { ref, computed } from 'vue'
import { useSupabase } from './useSupabase'
import { useI18n } from './useI18n'

interface MinigameState {
  id: string
  type: 'dice' | 'cards' | 'drinking_contest' | 'arm_wrestling' | 'storytelling' | 'riddles'
  participants: string[]
  stakes: {
    type: 'coins' | 'items' | 'reputation'
    amount: number
    items?: string[]
  }
  gameState: any
  status: 'waiting' | 'active' | 'finished' | 'cancelled'
  winnerId?: string
}

interface DiceGameState {
  rounds: number
  currentRound: number
  playerScore: number
  npcScore: number
  lastRoll?: {
    player: number[]
    npc: number[]
  }
}

interface DrinkingContestState {
  rounds: number
  currentRound: number
  playerStamina: number
  npcStamina: number
  difficulty: number
}

export const useTavernMinigames = () => {
  const { t } = useI18n()
  const { supabase } = useSupabase()

  // Stan gier
  const activeGames = ref<Map<string, MinigameState>>(new Map())
  const gameHistory = ref<any[]>([])
  const isPlaying = ref(false)
  const currentGame = ref<MinigameState | null>(null)

  // Gra w kości - klasyczna gra tawerny
  const startDiceGame = async (
    sessionId: string,
    npcId: string,
    stakes: { type: "coins" | "items" | "reputation"; amount: number }  // ✅ NAPRAWIONO TYP
  ): Promise<string | null> => {
    try {
      const gameState: DiceGameState = {
        rounds: 3,
        currentRound: 1,
        playerScore: 0,
        npcScore: 0
      }

      const { data, error } = await supabase
        .from('tavern_minigames')
        .insert({
          session_id: sessionId,
          game_type: 'dice',
          participants: ['player', npcId],
          stakes,
          game_state: gameState,
          status: 'active'
        })
        .select()
        .single()

      if (error) throw error

      const minigame: MinigameState = {
        id: data.id,
        type: 'dice',
        participants: ['player', npcId],
        stakes,
        gameState,
        status: 'active'
      }

      activeGames.value.set(data.id, minigame)
      currentGame.value = minigame
      isPlaying.value = true

      return data.id
    } catch (error) {
      console.error('Błąd podczas rozpoczynania gry w kości:', error)
      return null
    }
  }

  // Rzut kośćmi
  const rollDice = (count: number = 2): number[] => {
    return Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1)
  }

  // Obliczanie wyniku rzutu kośćmi
  const calculateDiceScore = (dice: number[]): number => {
    const sum = dice.reduce((a, b) => a + b, 0)
    
    // Bonusy za specjalne kombinacje
    if (dice.every(d => d === dice[0])) {
      // Wszystkie takie same
      return sum + 10
    }
    
    if (dice.length === 2 && Math.abs(dice[0] - dice[1]) === 1) {
      // Kolejne liczby
      return sum + 5
    }
    
    return sum
  }

  // Wykonanie tury w grze w kości
  const playDiceRound = async (gameId: string): Promise<{
    playerRoll: number[]
    npcRoll: number[]
    playerScore: number
    npcScore: number
    roundWinner: 'player' | 'npc' | 'tie'
    gameFinished: boolean
    gameWinner?: 'player' | 'npc'
  } | null> => {
    const game = activeGames.value.get(gameId)
    if (!game || game.type !== 'dice') return null

    const gameState = game.gameState as DiceGameState
    
    // Rzuty kośćmi
    const playerRoll = rollDice(2)
    const npcRoll = rollDice(2)
    
    const playerRoundScore = calculateDiceScore(playerRoll)
    const npcRoundScore = calculateDiceScore(npcRoll)
    
    // Aktualizacja wyniku
    gameState.playerScore += playerRoundScore
    gameState.npcScore += npcRoundScore
    gameState.lastRoll = { player: playerRoll, npc: npcRoll }
    
    const roundWinner = playerRoundScore > npcRoundScore ? 'player' : 
                       npcRoundScore > playerRoundScore ? 'npc' : 'tie'
    
    gameState.currentRound++
    
    // Sprawdź czy gra się skończyła
    const gameFinished = gameState.currentRound > gameState.rounds
    let gameWinner: 'player' | 'npc' | undefined
    
    if (gameFinished) {
      gameWinner = gameState.playerScore > gameState.npcScore ? 'player' : 'npc'
      game.status = 'finished'
      game.winnerId = gameWinner
      isPlaying.value = false
      
      // Zapisz wynik do bazy danych
      await supabase
        .from('tavern_minigames')
        .update({
          game_state: gameState,
          status: 'finished',
          winner_id: gameWinner,
          finished_at: new Date().toISOString(),
          results: {
            final_scores: {
              player: gameState.playerScore,
              npc: gameState.npcScore
            },
            winner: gameWinner
          }
        })
        .eq('id', gameId)
    } else {
      // Aktualizuj stan gry
      await supabase
        .from('tavern_minigames')
        .update({ game_state: gameState })
        .eq('id', gameId)
    }

    return {
      playerRoll,
      npcRoll,
      playerScore: playerRoundScore,
      npcScore: npcRoundScore,
      roundWinner,
      gameFinished,
      gameWinner
    }
  }

  // Konkurs picia
  const startDrinkingContest = async (
    sessionId: string,
    npcId: string,
    stakes: { type: "coins" | "items" | "reputation"; amount: number }  // ✅ NAPRAWIONO TYP
  ): Promise<string | null> => {
    try {
      const gameState: DrinkingContestState = {
        rounds: 5,
        currentRound: 1,
        playerStamina: 100,
        npcStamina: 100,
        difficulty: 15 // Próg trudności dla każdej rundy
      }

      const { data, error } = await supabase
        .from('tavern_minigames')
        .insert({
          session_id: sessionId,
          game_type: 'drinking_contest',
          participants: ['player', npcId],
          stakes,
          game_state: gameState,
          status: 'active'
        })
        .select()
        .single()

      if (error) throw error

      const minigame: MinigameState = {
        id: data.id,
        type: 'drinking_contest',
        participants: ['player', npcId],
        stakes,
        gameState,
        status: 'active'
      }

      activeGames.value.set(data.id, minigame)
      currentGame.value = minigame
      isPlaying.value = true

      return data.id
    } catch (error) {
      console.error('Błąd podczas rozpoczynania konkursu picia:', error)
      return null
    }
  }

  // Runda konkursu picia
  const playDrinkingRound = async (gameId: string): Promise<{
    playerRoll: number
    npcRoll: number
    playerPassed: boolean
    npcPassed: boolean
    gameFinished: boolean
    gameWinner?: 'player' | 'npc'
  } | null> => {
    const game = activeGames.value.get(gameId)
    if (!game || game.type !== 'drinking_contest') return null

    const gameState = game.gameState as DrinkingContestState
    
    // Rzuty na wytrzymałość (d20)
    const playerRoll = Math.floor(Math.random() * 20) + 1
    const npcRoll = Math.floor(Math.random() * 20) + 1
    
    const difficulty = gameState.difficulty + (gameState.currentRound - 1) * 3
    
    const playerPassed = playerRoll >= difficulty
    const npcPassed = npcRoll >= difficulty
    
    // Zmniejsz wytrzymałość jeśli nie przeszedł testu
    if (!playerPassed) {
      gameState.playerStamina -= 20
    }
    if (!npcPassed) {
      gameState.npcStamina -= 20
    }
    
    gameState.currentRound++
    
    // Sprawdź warunki zakończenia
    const gameFinished = gameState.playerStamina <= 0 || 
                        gameState.npcStamina <= 0 || 
                        gameState.currentRound > gameState.rounds
    
    let gameWinner: 'player' | 'npc' | undefined
    
    if (gameFinished) {
      if (gameState.playerStamina <= 0 && gameState.npcStamina <= 0) {
        gameWinner = 'npc' // Remis = wygrywa NPC
      } else if (gameState.playerStamina <= 0) {
        gameWinner = 'npc'
      } else if (gameState.npcStamina <= 0) {
        gameWinner = 'player'
      } else {
        // Koniec rund - wygrywa ten z większą wytrzymałością
        gameWinner = gameState.playerStamina > gameState.npcStamina ? 'player' : 'npc'
      }
      
      game.status = 'finished'
      game.winnerId = gameWinner
      isPlaying.value = false
      
      await supabase
        .from('tavern_minigames')
        .update({
          game_state: gameState,
          status: 'finished',
          winner_id: gameWinner,
          finished_at: new Date().toISOString(),
          results: {
            final_stamina: {
              player: gameState.playerStamina,
              npc: gameState.npcStamina
            },
            winner: gameWinner
          }
        })
        .eq('id', gameId)
    } else {
      await supabase
        .from('tavern_minigames')
        .update({ game_state: gameState })
        .eq('id', gameId)
    }

    return {
      playerRoll,
      npcRoll,
      playerPassed,
      npcPassed,
      gameFinished,
      gameWinner
    }
  }

  // Zakończenie gry
  const endGame = async (gameId: string, reason: 'completed' | 'cancelled' = 'completed') => {
    const game = activeGames.value.get(gameId)
    if (!game) return

    game.status = reason === 'completed' ? 'finished' : 'cancelled'
    
    await supabase
      .from('tavern_minigames')
      .update({ 
        status: game.status,
        finished_at: new Date().toISOString()
      })
      .eq('id', gameId)

    activeGames.value.delete(gameId)
    currentGame.value = null
    isPlaying.value = false
  }

  // Ładowanie historii gier
  const loadGameHistory = async (sessionId: string) => {
    const { data, error } = await supabase
      .from('tavern_minigames')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false })

    if (!error && data) {
      gameHistory.value = data
    }
  }

  return {
    // Stan
    activeGames: computed(() => activeGames.value),
    gameHistory: computed(() => gameHistory.value),
    isPlaying: computed(() => isPlaying.value),
    currentGame: computed(() => currentGame.value),

    // Metody - Gra w kości
    startDiceGame,
    playDiceRound,
    rollDice,
    calculateDiceScore,

    // Metody - Konkurs picia
    startDrinkingContest,
    playDrinkingRound,

    // Metody ogólne
    endGame,
    loadGameHistory
  }
}
