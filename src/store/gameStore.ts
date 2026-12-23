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

export type PlayerSetup = PlayerInput & {
  pawn: PawnShape
}

type GameStore = {
  game: GameState | null
  pawns: Record<string, PawnShape>
  latestEvents: GameEvent[]
  error: GameError | null
  startGame: (players: readonly PlayerSetup[]) => void
  dispatch: (action: GameAction) => void
  resetGame: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: null,
  pawns: {},
  latestEvents: [],
  error: null,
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
    })
  },
  dispatch: (action) => {
    const { game } = get()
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
    })
  },
  resetGame: () =>
    set({ game: null, pawns: {}, latestEvents: [], error: null }),
}))
