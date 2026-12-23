import { EVENT_CARD_IDS } from '../data/eventCards'
import { PROPERTY_IDS } from '../data/properties'
import { shuffle } from './random'
import type {
  EngineResult,
  GameError,
  GameState,
  PlayerInput,
} from './types'

const INITIAL_BALANCE = 1_500_000
const ZERO_SEED_FALLBACK = 0x6d2b79f5

function createError(
  code: GameError['code'],
  message: string,
): EngineResult<never> {
  return { ok: false, error: { code, message } }
}

export function createGame(
  playerInputs: readonly PlayerInput[],
  seed: number,
): EngineResult<GameState> {
  if (playerInputs.length < 2 || playerInputs.length > 4) {
    return createError(
      'invalid-player-count',
      'Une partie doit compter entre 2 et 4 joueurs.',
    )
  }

  if (!Number.isInteger(seed)) {
    return createError('invalid-seed', 'La graine doit être un entier.')
  }

  const players = playerInputs.map(({ id, name }) => ({
    id: id.trim(),
    name: name.trim(),
  }))

  if (players.some((player) => player.id.length === 0 || player.name.length === 0)) {
    return createError(
      'invalid-player',
      'Chaque joueur doit avoir un identifiant et un nom non vides.',
    )
  }

  if (new Set(players.map((player) => player.id)).size !== players.length) {
    return createError(
      'duplicate-player-id',
      'Les identifiants des joueurs doivent être uniques.',
    )
  }

  const firstPlayer = players[0]
  if (!firstPlayer) {
    return createError(
      'invalid-player-count',
      'Une partie doit compter entre 2 et 4 joueurs.',
    )
  }

  let rngState = seed >>> 0
  if (rngState === 0) {
    rngState = ZERO_SEED_FALLBACK
  }

  const shuffledDeck = shuffle(EVENT_CARD_IDS, rngState)
  const ownership = {} as GameState['ownership']
  for (const propertyId of PROPERTY_IDS) {
    ownership[propertyId] = { ownerId: null, buildingLevels: 0 }
  }

  const gameState: GameState = {
    players: players.map((player) => ({
      ...player,
      position: 0,
      balance: INITIAL_BALANCE,
      isBankrupt: false,
    })),
    currentPlayerId: firstPlayer.id,
    ownership,
    completedRounds: 0,
    roundPlayerIds: players.map((player) => player.id),
    completedRoundPlayerIds: [],
    consecutiveDoubles: 0,
    lastRoll: null,
    phase: { type: 'awaiting-roll' },
    eventDeck: shuffledDeck.items,
    eventDiscard: [],
    rngState: shuffledDeck.state,
  }

  return { ok: true, value: gameState }
}
