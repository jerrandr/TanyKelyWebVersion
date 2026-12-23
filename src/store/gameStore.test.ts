import { beforeEach, describe, expect, it } from 'vitest'
import { createGameStore, useGameStore } from './gameStore'
import type { PlayerSetup } from './gameStore'

const players: PlayerSetup[] = [
  { id: 'player-1', name: 'Miora', pawn: 'zebu' },
  { id: 'player-2', name: 'Hery', pawn: 'lemur' },
]

describe('gameStore persistence', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
    localStorage.clear()
  })

  it('restores the current game and saves each accepted action', () => {
    useGameStore.getState().startGame(players)
    const startedGame = useGameStore.getState().game
    expect(startedGame).not.toBeNull()

    const restoredStore = createGameStore()
    expect(restoredStore.getState().game).toEqual(startedGame)
    expect(restoredStore.getState().pawns).toEqual({
      'player-1': 'zebu',
      'player-2': 'lemur',
    })

    if (!startedGame) {
      throw new Error('La partie de test n’a pas démarré.')
    }
    useGameStore.getState().dispatch({
      type: 'roll',
      actorId: startedGame.currentPlayerId,
    })

    expect(createGameStore().getState().game).toEqual(
      useGameStore.getState().game,
    )
  })

  it('reports an invalid saved game and allows starting a new one', () => {
    localStorage.setItem('tanykely.game-save', '{')
    const restoredStore = createGameStore()

    expect(restoredStore.getState().game).toBeNull()
    expect(restoredStore.getState().persistenceError).toMatch(
      /sauvegarde locale/i,
    )

    restoredStore.getState().startGame(players)
    expect(restoredStore.getState().persistenceError).toBeNull()
    expect(createGameStore().getState().game).toEqual(
      restoredStore.getState().game,
    )
  })

  it('clears the saved game when starting over', () => {
    useGameStore.getState().startGame(players)
    expect(localStorage.length).toBeGreaterThan(0)

    useGameStore.getState().resetGame()

    expect(localStorage.length).toBe(0)
    expect(createGameStore().getState().game).toBeNull()
  })

  it('keeps each valid game transition restorable through the end of a game', () => {
    useGameStore.getState().startGame([
      ...players,
      { id: 'player-3', name: 'Lova', pawn: 'hat' },
      { id: 'player-4', name: 'Tiana', pawn: 'baobab' },
    ])

    for (let turn = 0; turn < 1_000; turn += 1) {
      const game = useGameStore.getState().game
      if (!game || game.phase.type === 'finished') {
        break
      }

      const actorId = game.currentPlayerId
      switch (game.phase.type) {
        case 'awaiting-roll':
          useGameStore.getState().dispatch({ type: 'roll', actorId })
          break
        case 'purchase-decision':
          useGameStore.getState().dispatch({
            type: 'decline-property',
            actorId,
          })
          break
        case 'debt':
          useGameStore.getState().dispatch({
            type: 'declare-bankruptcy',
            actorId,
          })
          break
        case 'awaiting-end-turn':
          useGameStore.getState().dispatch({ type: 'end-turn', actorId })
          break
      }

      expect(useGameStore.getState().persistenceError).toBeNull()
    }

    const finishedGame = useGameStore.getState().game
    expect(finishedGame?.phase.type).toBe('finished')
    expect(createGameStore().getState().game).toEqual(finishedGame)
  })
})
