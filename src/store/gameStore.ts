import { create } from 'zustand'
import { applyAction, createGame } from '../engine'
import type {
  GameAction,
  GameError,
  GameEvent,
  GameState,
  PlayerInput,
} from '../engine'
import type { PawnShape } from '../data/pawns'
import {
  clearGameSave,
  loadGameSave,
  saveGameSave,
} from '../storage/gameSave'

export type PlayerSetup = PlayerInput & {
  pawn: PawnShape
}

type GameStore = {
  game: GameState | null
  pawns: Record<string, PawnShape>
  latestEvents: GameEvent[]
  error: GameError | null
  persistenceError: string | null
  startGame: (players: readonly PlayerSetup[]) => void
  dispatch: (action: GameAction) => void
  resetGame: () => void
}

export function createGameStore() {
  const restored = loadGameSave()

  return create<GameStore>((set, get) => ({
    game: restored.save?.game ?? null,
    pawns: restored.save?.pawns ?? {},
    latestEvents: [],
    error: null,
    persistenceError: restored.error,
    startGame: (players) => {
      const seed = Math.floor(Math.random() * 0x1_0000_0000)
      const result = createGame(
        players.map(({ id, name }) => ({ id, name })),
        seed,
      )

      if (!result.ok) {
        set({ error: result.error })
        return
      }

      const pawns: Record<string, PawnShape> = {}
      for (const player of players) {
        pawns[player.id] = player.pawn
      }

      set({
        game: result.value,
        pawns,
        latestEvents: [],
        error: null,
        persistenceError: saveGameSave({
          version: 1,
          game: result.value,
          pawns,
        }),
      })
    },
    dispatch: (action) => {
      const { game, pawns } = get()
      if (!game) {
        set({
          error: {
            code: 'game-not-started',
            message: 'Aucune partie n’est en cours.',
          },
        })
        return
      }

      const result = applyAction(game, action)
      if (!result.ok) {
        set({ error: result.error })
        return
      }

      set({
        game: result.state,
        latestEvents: result.events,
        error: null,
        persistenceError: saveGameSave({
          version: 1,
          game: result.state,
          pawns,
        }),
      })
    },
    resetGame: () =>
      set({
        game: null,
        pawns: {},
        latestEvents: [],
        error: null,
        persistenceError: clearGameSave(),
      }),
  }))
}

export const useGameStore = createGameStore()
