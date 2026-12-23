import { describe, expect, it } from 'vitest'
import { BOARD } from '../data/board'
import { PROPERTY_IDS, PROPERTIES } from '../data/properties'
import { applyAction } from './applyAction'
import { createGame } from './createGame'
import { nextRandom } from './random'
import { calculatePlayerScore } from './scoring'
import type { GameState } from './types'

const players = [
  { id: 'player-1', name: 'Miora' },
  { id: 'player-2', name: 'Hery' },
]

function newGame(seed = 1): GameState {
  const result = createGame(players, seed)
  if (!result.ok) {
    throw new Error(result.error.message)
  }
  return result.value
}

function playerById(state: GameState, playerId: string) {
  const player = state.players.find((candidate) => candidate.id === playerId)
  if (!player) {
    throw new Error(`Joueur introuvable : ${playerId}`)
  }
  return player
}

function findFirstPropertyLanding(): {
  state: GameState
  propertyId: keyof GameState['ownership']
} {
  for (let seed = 1; seed <= 100; seed += 1) {
    const state = newGame(seed)
    const result = applyAction(state, { type: 'roll', actorId: 'player-1' })
    if (result.ok && result.state.phase.type === 'purchase-decision') {
      return { state, propertyId: result.state.phase.propertyId }
    }
  }

  throw new Error('Aucune graine ne mène à une propriété au premier lancer.')
}

function getFirstRollTotal(seed: number): number {
  const result = applyAction(newGame(seed), {
    type: 'roll',
    actorId: 'player-1',
  })
  if (!result.ok) {
    throw new Error(result.error.message)
  }

  const roll = result.events.find((event) => event.type === 'dice-rolled')
  if (!roll) {
    throw new Error('Le lancer n’a pas produit d’événement de dés.')
  }

  return roll.dice[0] + roll.dice[1]
}

describe('createGame', () => {
  it('initialise les joueurs, les propriétés et le paquet à partir de la graine', () => {
    const first = newGame(42)
    const second = newGame(42)

    expect(first.players.map((player) => player.balance)).toEqual([
      1_500_000, 1_500_000,
    ])
    expect(first.ownership['antananarivo']).toEqual({
      ownerId: null,
      buildingLevels: 0,
    })
    expect(first.eventDeck).toEqual(second.eventDeck)
    expect(first.rngState).toBe(second.rngState)
    expect(BOARD).toHaveLength(32)
    expect(BOARD.filter((space) => space.kind === 'property')).toHaveLength(20)
    expect(BOARD.filter((space) => space.kind === 'event')).toHaveLength(6)
    expect(BOARD.filter((space) => space.kind === 'tax')).toHaveLength(2)
    expect(
      BOARD.filter(
        (space) =>
          space.kind === 'start' ||
          space.kind === 'halt' ||
          space.kind === 'rest' ||
          space.kind === 'event-corner',
      ),
    ).toHaveLength(4)
  })

  it('rejette les entrées de partie invalides', () => {
    expect(
      createGame([{ id: 'player-1', name: 'Miora' }], 1),
    ).toMatchObject({
      ok: false,
      error: { code: 'invalid-player-count' },
    })
    expect(
      createGame(
        [
          { id: 'same', name: 'A' },
          { id: 'same', name: 'B' },
        ],
        1,
      ),
    ).toMatchObject({
      ok: false,
      error: { code: 'duplicate-player-id' },
    })
    expect(createGame(players, 1.5)).toMatchObject({
      ok: false,
      error: { code: 'invalid-seed' },
    })
  })
})

describe('applyAction', () => {
  it('refuse une action hors tour sans modifier l’état reçu', () => {
    const state = newGame()
    const result = applyAction(state, { type: 'roll', actorId: 'player-2' })

    expect(result).toMatchObject({
      ok: false,
      error: { code: 'not-current-player' },
    })
    expect(playerById(state, 'player-1').position).toBe(0)
  })

  it('accorde la prime en franchissant Départ et conserve un état immuable', () => {
    const initialState = newGame()
    const state: GameState = {
      ...initialState,
      players: initialState.players.map((player) =>
        player.id === 'player-1' ? { ...player, position: 30 } : player,
      ),
    }
    const result = applyAction(state, { type: 'roll', actorId: 'player-1' })

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }

    expect(
      result.events.some(
        (event) =>
          event.type === 'money-transferred' &&
          event.reason === 'start-bonus' &&
          event.amount === 200_000,
      ),
    ).toBe(true)
    expect(playerById(state, 'player-1').position).toBe(30)
    expect(playerById(state, 'player-1').balance).toBe(1_500_000)
  })

  it('permet d’acheter une propriété libre et refuse un achat sans fonds', () => {
    const { state, propertyId } = findFirstPropertyLanding()
    const landing = applyAction(state, { type: 'roll', actorId: 'player-1' })
    expect(landing.ok).toBe(true)
    if (!landing.ok) {
      return
    }

    const price = PROPERTIES[propertyId].purchasePrice
    const purchase = applyAction(landing.state, {
      type: 'buy-property',
      actorId: 'player-1',
    })
    expect(purchase.ok).toBe(true)
    if (!purchase.ok) {
      return
    }

    expect(purchase.state.ownership[propertyId].ownerId).toBe('player-1')
    expect(playerById(purchase.state, 'player-1').balance).toBe(
      1_500_000 - price,
    )
    expect(
      applyAction(purchase.state, {
        type: 'buy-property',
        actorId: 'player-1',
      }),
    ).toMatchObject({ ok: false, error: { code: 'invalid-phase' } })

    const poorState: GameState = {
      ...landing.state,
      players: landing.state.players.map((player) =>
        player.id === 'player-1' ? { ...player, balance: 0 } : player,
      ),
    }
    expect(
      applyAction(poorState, {
        type: 'buy-property',
        actorId: 'player-1',
      }),
    ).toMatchObject({ ok: false, error: { code: 'insufficient-funds' } })
    expect(poorState.phase.type).toBe('purchase-decision')
  })

  it('laisse une propriété refusée disponible sans enchère', () => {
    const { state, propertyId } = findFirstPropertyLanding()
    const landing = applyAction(state, { type: 'roll', actorId: 'player-1' })
    expect(landing.ok).toBe(true)
    if (!landing.ok) {
      return
    }

    const declined = applyAction(landing.state, {
      type: 'decline-property',
      actorId: 'player-1',
    })
    expect(declined.ok).toBe(true)
    if (declined.ok) {
      expect(declined.state.ownership[propertyId].ownerId).toBeNull()
    }
  })

  it('exige le groupe complet et limite les constructions à trois niveaux', () => {
    const base = newGame()
    const propertyId = 'antananarivo'
    const groupProperties = PROPERTY_IDS.filter(
      (candidateId) =>
        PROPERTIES[candidateId].group === PROPERTIES[propertyId].group,
    )
    const incompleteState: GameState = {
      ...base,
      ownership: {
        ...base.ownership,
        [propertyId]: { ownerId: 'player-1', buildingLevels: 0 },
      },
    }

    expect(
      applyAction(incompleteState, {
        type: 'build',
        actorId: 'player-1',
        propertyId,
      }),
    ).toMatchObject({ ok: false, error: { code: 'group-not-owned' } })

    const completeOwnership = { ...base.ownership }
    for (const groupPropertyId of groupProperties) {
      completeOwnership[groupPropertyId] = {
        ownerId: 'player-1',
        buildingLevels: 0,
      }
    }
    let state: GameState = { ...base, ownership: completeOwnership }

    for (let level = 1; level <= 3; level += 1) {
      const result = applyAction(state, {
        type: 'build',
        actorId: 'player-1',
        propertyId,
      })
      expect(result.ok).toBe(true)
      if (!result.ok) {
        return
      }
      state = result.state
      expect(state.ownership[propertyId].buildingLevels).toBe(level)
    }

    expect(
      applyAction(state, {
        type: 'build',
        actorId: 'player-1',
        propertyId,
      }),
    ).toMatchObject({ ok: false, error: { code: 'build-limit-reached' } })
  })

  it('double le loyer d’un groupe complet et applique les niveaux construits', () => {
    const { state, propertyId } = findFirstPropertyLanding()
    const groupId = PROPERTIES[propertyId].group
    const ownership = { ...state.ownership }
    for (const candidateId of PROPERTY_IDS) {
      if (PROPERTIES[candidateId].group === groupId) {
        ownership[candidateId] = {
          ownerId: 'player-2',
          buildingLevels: candidateId === propertyId ? 1 : 0,
        }
      }
    }

    const stateWithGroup: GameState = { ...state, ownership }
    const rent = PROPERTIES[propertyId].baseRent * 2 * 2
    const result = applyAction(stateWithGroup, {
      type: 'roll',
      actorId: 'player-1',
    })

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }

    expect(playerById(result.state, 'player-1').balance).toBe(
      1_500_000 - rent,
    )
    expect(playerById(result.state, 'player-2').balance).toBe(
      1_500_000 + rent,
    )
  })

  it('crée une dette de loyer et paie le créancier avant la faillite', () => {
    const seed = 7
    const initialState = newGame(seed)
    const rollTotal = getFirstRollTotal(seed)
    const propertyId = 'taolagnaro'
    const destination = BOARD.find(
      (space) => space.kind === 'property' && space.propertyId === propertyId,
    )
    if (!destination) {
      throw new Error('La propriété de test est absente du plateau.')
    }

    const ownership = { ...initialState.ownership }
    ownership.antananarivo = {
      ownerId: 'player-1',
      buildingLevels: 1,
    }
    for (const candidateId of PROPERTY_IDS) {
      if (PROPERTIES[candidateId].group === 'toliara') {
        ownership[candidateId] = {
          ownerId: 'player-2',
          buildingLevels: candidateId === propertyId ? 3 : 0,
        }
      }
    }

    const poorState: GameState = {
      ...initialState,
      ownership,
      players: initialState.players.map((player) =>
        player.id === 'player-1'
          ? { ...player, balance: 5_000, position: destination.index - rollTotal }
          : player,
      ),
    }
    const debt = applyAction(poorState, {
      type: 'roll',
      actorId: 'player-1',
    })

    expect(debt.ok).toBe(true)
    if (!debt.ok) {
      return
    }
    expect(debt.state.phase).toMatchObject({
      type: 'debt',
      creditorId: 'player-2',
    })

    const bankruptcy = applyAction(debt.state, {
      type: 'declare-bankruptcy',
      actorId: 'player-1',
    })
    expect(bankruptcy.ok).toBe(true)
    if (!bankruptcy.ok) {
      return
    }

    expect(bankruptcy.state.phase).toMatchObject({
      type: 'finished',
      reason: 'last-player-standing',
      winnerIds: ['player-2'],
    })
    expect(playerById(bankruptcy.state, 'player-2').balance).toBe(1_505_000)
    expect(bankruptcy.state.ownership.antananarivo).toEqual({
      ownerId: null,
      buildingLevels: 0,
    })
    expect(bankruptcy.state.ownership[propertyId].ownerId).toBe('player-2')
  })

  it('vend une construction à moitié prix pour régler une dette', () => {
    const base = newGame()
    const propertyId = 'antananarivo'
    const state: GameState = {
      ...base,
      ownership: {
        ...base.ownership,
        [propertyId]: { ownerId: 'player-1', buildingLevels: 1 },
      },
      players: base.players.map((player) =>
        player.id === 'player-1' ? { ...player, balance: 0 } : player,
      ),
      phase: {
        type: 'debt',
        amount: 20_000,
        creditorId: 'player-2',
        reason: 'rent',
      },
    }
    const result = applyAction(state, {
      type: 'sell-building',
      actorId: 'player-1',
      propertyId,
    })

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }
    expect(playerById(result.state, 'player-1').balance).toBe(5_000)
    expect(playerById(result.state, 'player-2').balance).toBe(1_520_000)
    expect(result.state.ownership[propertyId].buildingLevels).toBe(0)
    expect(result.state.phase.type).toBe('awaiting-end-turn')
  })

  it('termine le tour au troisième double consécutif sans résoudre Repos', () => {
    let rngState = 1
    let nextDouble: [number, number] | null = null
    for (let candidate = 1; candidate < 10_000; candidate += 1) {
      const first = nextRandom(candidate)
      const second = nextRandom(first.state)
      const dice: [number, number] = [
        Math.floor(first.value * 6) + 1,
        Math.floor(second.value * 6) + 1,
      ]
      if (dice[0] === dice[1]) {
        rngState = candidate
        nextDouble = dice
        break
      }
    }
    expect(nextDouble).not.toBeNull()

    const base = newGame()
    const state: GameState = {
      ...base,
      rngState,
      consecutiveDoubles: 2,
      lastRoll: nextDouble,
    }
    const result = applyAction(state, { type: 'roll', actorId: 'player-1' })

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }
    expect(playerById(result.state, 'player-1').position).toBe(16)
    expect(result.state.currentPlayerId).toBe('player-2')
    expect(
      result.events.some(
        (event) =>
          event.type === 'player-moved' && event.reason === 'third-double',
      ),
    ).toBe(true)
  })

  it('ne pioche pas une seconde carte après un déplacement événement', () => {
    const seed = 11
    const base = newGame(seed)
    const rollTotal = getFirstRollTotal(seed)
    const state: GameState = {
      ...base,
      eventDeck: [
        'detour',
        ...base.eventDeck.filter((cardId) => cardId !== 'detour'),
      ],
      players: base.players.map((player) =>
        player.id === 'player-1'
          ? { ...player, position: 20 - rollTotal }
          : player,
      ),
    }
    const result = applyAction(state, { type: 'roll', actorId: 'player-1' })

    expect(result.ok).toBe(true)
    if (!result.ok) {
      return
    }
    expect(
      result.events.filter((event) => event.type === 'event-card-drawn'),
    ).toHaveLength(1)
    expect(playerById(result.state, 'player-1').position).toBe(17)
    expect(result.state.phase.type).toBe('purchase-decision')
  })

  it('calcule le patrimoine avec la valeur des propriétés et la revente des constructions', () => {
    const base = newGame()
    const state: GameState = {
      ...base,
      ownership: {
        ...base.ownership,
        antananarivo: { ownerId: 'player-1', buildingLevels: 2 },
      },
    }

    expect(calculatePlayerScore(state, 'player-1')).toMatchObject({
      netWorth: 1_650_000,
      propertyCount: 1,
    })
    expect(calculatePlayerScore(state, 'unknown-player')).toBeNull()
  })

  it('clôt un cycle après chaque joueur et applique la limite de 20 cycles', () => {
    const base = newGame()
    const firstTurn: GameState = {
      ...base,
      phase: { type: 'awaiting-end-turn' },
    }
    const afterFirst = applyAction(firstTurn, {
      type: 'end-turn',
      actorId: 'player-1',
    })
    expect(afterFirst.ok).toBe(true)
    if (!afterFirst.ok) {
      return
    }
    expect(afterFirst.state.currentPlayerId).toBe('player-2')
    expect(afterFirst.state.completedRounds).toBe(0)

    const finalTurn: GameState = {
      ...afterFirst.state,
      completedRounds: 19,
      roundPlayerIds: ['player-2'],
      completedRoundPlayerIds: [],
      phase: { type: 'awaiting-end-turn' },
      players: afterFirst.state.players.map((player) =>
        player.id === 'player-1'
          ? { ...player, balance: 1_600_000 }
          : player,
      ),
    }
    const ended = applyAction(finalTurn, {
      type: 'end-turn',
      actorId: 'player-2',
    })
    expect(ended.ok).toBe(true)
    if (ended.ok) {
      expect(ended.state.phase).toMatchObject({
        type: 'finished',
        reason: 'round-limit',
        winnerIds: ['player-1'],
      })
    }
  })
})
