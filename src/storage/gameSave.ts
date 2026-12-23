import { z } from 'zod'
import { EVENT_CARD_IDS } from '../data/eventCards'
import { PAWN_OPTIONS } from '../data/pawns'
import { PROPERTY_IDS } from '../data/properties'
import type { GameState } from '../engine'
import type { PawnShape } from '../data/pawns'

const SAVE_KEY = 'tanykely.game-save'
const SAVE_VERSION = 1

const playerSchema = z.object({
  id: z.string().min(1),
  name: z.string().refine((name) => name.trim().length > 0),
  position: z.number().int().min(0).max(31),
  balance: z.number().int(),
  isBankrupt: z.boolean(),
})

const gamePhaseSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('awaiting-roll') }),
  z.object({
    type: z.literal('purchase-decision'),
    propertyId: z.enum(PROPERTY_IDS),
  }),
  z.object({
    type: z.literal('debt'),
    amount: z.number().int().positive(),
    creditorId: z.string().nullable(),
    reason: z.enum(['rent', 'tax', 'event']),
  }),
  z.object({ type: z.literal('awaiting-end-turn') }),
  z.object({
    type: z.literal('finished'),
    reason: z.enum(['last-player-standing', 'round-limit']),
    winnerIds: z.array(z.string().min(1)).min(1),
  }),
])

const gameStateSchema = z
  .object({
    players: z.array(playerSchema).min(2).max(4),
    currentPlayerId: z.string().min(1),
    ownership: z.record(
      z.enum(PROPERTY_IDS),
      z.object({
        ownerId: z.string().nullable(),
        buildingLevels: z.number().int().min(0).max(3),
      }),
    ),
    completedRounds: z.number().int().min(0),
    roundPlayerIds: z.array(z.string().min(1)),
    completedRoundPlayerIds: z.array(z.string().min(1)),
    consecutiveDoubles: z.number().int().min(0),
    lastRoll: z
      .tuple([
        z.number().int().min(1).max(6),
        z.number().int().min(1).max(6),
      ])
      .nullable(),
    phase: gamePhaseSchema,
    eventDeck: z.array(z.enum(EVENT_CARD_IDS)),
    eventDiscard: z.array(z.enum(EVENT_CARD_IDS)),
    rngState: z.number().int().min(0).max(0xffff_ffff),
  })
  .strict()
  .superRefine((game, context) => {
    const playerIds = game.players.map((player) => player.id)
    const knownPlayerIds = new Set(playerIds)

    if (knownPlayerIds.size !== playerIds.length) {
      context.addIssue({
        code: 'custom',
        message: 'Les identifiants des joueurs doivent être uniques.',
        path: ['players'],
      })
    }

    if (!knownPlayerIds.has(game.currentPlayerId)) {
      context.addIssue({
        code: 'custom',
        message: 'Le joueur actif est introuvable.',
        path: ['currentPlayerId'],
      })
    }

    for (const playerId of [
      ...game.roundPlayerIds,
      ...game.completedRoundPlayerIds,
    ]) {
      if (!knownPlayerIds.has(playerId)) {
        context.addIssue({
          code: 'custom',
          message: 'La sauvegarde référence un joueur inconnu.',
          path: ['roundPlayerIds'],
        })
        break
      }
    }

    if (
      new Set(game.roundPlayerIds).size !== game.roundPlayerIds.length ||
      new Set(game.completedRoundPlayerIds).size !==
        game.completedRoundPlayerIds.length ||
      game.completedRoundPlayerIds.some(
        (playerId) => !game.roundPlayerIds.includes(playerId),
      )
    ) {
      context.addIssue({
        code: 'custom',
        message: 'La progression du tour est invalide.',
        path: ['completedRoundPlayerIds'],
      })
    }

    for (const ownership of Object.values(game.ownership)) {
      if (ownership.ownerId !== null && !knownPlayerIds.has(ownership.ownerId)) {
        context.addIssue({
          code: 'custom',
          message: 'Une propriété référence un joueur inconnu.',
          path: ['ownership'],
        })
        break
      }
    }

    if (
      game.phase.type !== 'finished' &&
      game.players.find((player) => player.id === game.currentPlayerId)
        ?.isBankrupt
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Le joueur actif ne peut pas être en faillite.',
        path: ['currentPlayerId'],
      })
    }

    if (
      game.phase.type === 'finished' &&
      game.phase.winnerIds.some((playerId) => !knownPlayerIds.has(playerId))
    ) {
      context.addIssue({
        code: 'custom',
        message: 'La sauvegarde référence un gagnant inconnu.',
        path: ['phase', 'winnerIds'],
      })
    }

    const eventCards = [...game.eventDeck, ...game.eventDiscard]
    if (
      new Set(eventCards).size !== EVENT_CARD_IDS.length ||
      EVENT_CARD_IDS.some((cardId) => !eventCards.includes(cardId))
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Le paquet événement est invalide.',
        path: ['eventDeck'],
      })
    }
  })

const pawnShapeSchema = z.custom<PawnShape>(
  (value) =>
    typeof value === 'string' &&
    PAWN_OPTIONS.some((option) => option.shape === value),
)

const gameSaveSchema = z
  .object({
    version: z.literal(SAVE_VERSION),
    game: gameStateSchema,
    pawns: z.record(z.string(), pawnShapeSchema),
  })
  .strict()
  .superRefine(({ game, pawns }, context) => {
    const playerIds = game.players.map((player) => player.id)
    if (
      Object.keys(pawns).length !== playerIds.length ||
      playerIds.some((playerId) => pawns[playerId] === undefined)
    ) {
      context.addIssue({
        code: 'custom',
        message: 'Les pions des joueurs sont incomplets.',
        path: ['pawns'],
      })
    }

    if (new Set(Object.values(pawns)).size !== Object.keys(pawns).length) {
      context.addIssue({
        code: 'custom',
        message: 'Chaque joueur doit avoir un pion différent.',
        path: ['pawns'],
      })
    }
  })

export type PersistedGame = {
  version: typeof SAVE_VERSION
  game: GameState
  pawns: Record<string, PawnShape>
}

type GameSaveReader = Pick<Storage, 'getItem'>
type GameSaveWriter = Pick<Storage, 'setItem'>
type GameSaveRemover = Pick<Storage, 'removeItem'>

export type LoadGameSaveResult =
  | { save: PersistedGame; error: null }
  | { save: null; error: null | string }

const INVALID_SAVE_MESSAGE =
  'La sauvegarde locale est illisible ou incompatible. Démarrez une nouvelle partie pour la remplacer.'

export function loadGameSave(
  storage?: GameSaveReader,
): LoadGameSaveResult {
  let raw: string | null
  try {
    raw = (storage ?? window.localStorage).getItem(SAVE_KEY)
  } catch {
    return {
      save: null,
      error:
        'Impossible de lire la sauvegarde locale. Vérifiez les paramètres de stockage de votre navigateur.',
    }
  }

  if (raw === null) {
    return { save: null, error: null }
  }

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error
    }
    return { save: null, error: INVALID_SAVE_MESSAGE }
  }

  const result = gameSaveSchema.safeParse(value)
  if (!result.success) {
    return { save: null, error: INVALID_SAVE_MESSAGE }
  }

  return { save: result.data, error: null }
}

export function saveGameSave(
  save: PersistedGame,
  storage?: GameSaveWriter,
): string | null {
  const result = gameSaveSchema.safeParse(save)
  if (!result.success) {
    return 'La partie n’a pas pu être enregistrée car ses données sont invalides.'
  }

  try {
    const serialized = JSON.stringify(result.data)
    const target = storage ?? window.localStorage
    target.setItem(SAVE_KEY, serialized)
  } catch {
    return 'Impossible d’enregistrer la partie localement. Vérifiez l’espace disponible et les paramètres de votre navigateur.'
  }

  return null
}

export function clearGameSave(storage?: GameSaveRemover): string | null {
  try {
    const target = storage ?? window.localStorage
    target.removeItem(SAVE_KEY)
  } catch {
    return 'Impossible de supprimer la sauvegarde locale. Vérifiez les paramètres de stockage de votre navigateur.'
  }

  return null
}
