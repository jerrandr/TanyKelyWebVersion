import { describe, expect, it } from 'vitest'
import { createGame } from '../engine'
import type { GameState } from '../engine'
import {
  clearGameSave,
  loadGameSave,
  saveGameSave,
} from './gameSave'
import type { PersistedGame } from './gameSave'

function createSave(): PersistedGame {
  const result = createGame(
    [
      { id: 'player-1', name: 'Miora' },
      { id: 'player-2', name: 'Hery' },
    ],
    42,
  )
  if (!result.ok) {
    throw new Error(result.error.message)
  }
  return {
    version: 1,
    game: result.value,
    pawns: { 'player-1': 'zebu', 'player-2': 'lemur' },
  }
}

function createMemoryStorage(initialValue: string | null = null) {
  let value = initialValue
  return {
    getItem: (key: string) =>
      key === 'tanykely.game-save' ? value : null,
    setItem: (_key: string, nextValue: string) => {
      value = nextValue
    },
    removeItem: () => {
      value = null
    },
  }
}

describe('gameSave', () => {
  it('reports an empty slot without an error', () => {
    expect(loadGameSave(createMemoryStorage())).toEqual({
      save: null,
      error: null,
    })
  })

  it('validates, saves, and restores a complete game', () => {
    const storage = createMemoryStorage()
    const save = createSave()

    expect(saveGameSave(save, storage)).toBeNull()
    expect(loadGameSave(storage)).toEqual({ save, error: null })
    expect(clearGameSave(storage)).toBeNull()
    expect(loadGameSave(storage)).toEqual({ save: null, error: null })
  })

  it('rejects unreadable or incompatible saved data', () => {
    const unreadable = loadGameSave(createMemoryStorage('{'))
    const incompatible = loadGameSave(
      createMemoryStorage(JSON.stringify({ version: 2 })),
    )

    expect(unreadable.save).toBeNull()
    expect(unreadable.error).toMatch(/sauvegarde locale/i)
    expect(incompatible.save).toBeNull()
    expect(incompatible.error).toMatch(/sauvegarde locale/i)
  })

  it('rejects saved games with references to unknown players', () => {
    const save = createSave()
    const invalidGame: GameState = {
      ...save.game,
      ownership: {
        ...save.game.ownership,
        antananarivo: {
          ownerId: 'unknown-player',
          buildingLevels: 0,
        },
      },
    }
    const storage = createMemoryStorage(
      JSON.stringify({ ...save, game: invalidGame }),
    )

    expect(loadGameSave(storage).save).toBeNull()
    expect(loadGameSave(storage).error).toMatch(/sauvegarde locale/i)
  })

  it('rejects saved games with duplicate player pawns', () => {
    const save = createSave()
    const storage = createMemoryStorage(
      JSON.stringify({
        ...save,
        pawns: { 'player-1': 'zebu', 'player-2': 'zebu' },
      }),
    )

    expect(loadGameSave(storage).save).toBeNull()
    expect(loadGameSave(storage).error).toMatch(/sauvegarde locale/i)
  })

  it('reports storage access failures', () => {
    const storage = {
      getItem: () => {
        throw new Error('storage blocked')
      },
    }

    expect(loadGameSave(storage).error).toMatch(/impossible de lire/i)
  })
})
