import type { EventCardId } from '../data/eventCards'
import type { PropertyId } from '../data/properties'

export type PlayerInput = {
  id: string
  name: string
}

export type PlayerState = PlayerInput & {
  position: number
  balance: number
  isBankrupt: boolean
}

export type PropertyOwnership = {
  ownerId: string | null
  buildingLevels: number
}

export type FinishReason = 'last-player-standing' | 'round-limit'

export type GamePhase =
  | { type: 'awaiting-roll' }
  | { type: 'purchase-decision'; propertyId: PropertyId }
  | {
      type: 'debt'
      amount: number
      creditorId: string | null
      reason: 'rent' | 'tax' | 'event'
    }
  | { type: 'awaiting-end-turn' }
  | {
      type: 'finished'
      reason: FinishReason
      winnerIds: string[]
    }

export type GameState = {
  players: PlayerState[]
  currentPlayerId: string
  ownership: Record<PropertyId, PropertyOwnership>
  completedRounds: number
  roundPlayerIds: string[]
  completedRoundPlayerIds: string[]
  consecutiveDoubles: number
  lastRoll: [number, number] | null
  phase: GamePhase
  eventDeck: EventCardId[]
  eventDiscard: EventCardId[]
  rngState: number
}

export type GameAction =
  | { type: 'roll'; actorId: string }
  | { type: 'buy-property'; actorId: string }
  | { type: 'decline-property'; actorId: string }
  | { type: 'build'; actorId: string; propertyId: PropertyId }
  | { type: 'sell-building'; actorId: string; propertyId: PropertyId }
  | { type: 'declare-bankruptcy'; actorId: string }
  | { type: 'end-turn'; actorId: string }

export type GameEvent =
  | {
      type: 'dice-rolled'
      playerId: string
      dice: [number, number]
      isDouble: boolean
    }
  | {
      type: 'player-moved'
      playerId: string
      from: number
      to: number
      reason: 'dice' | 'event-card' | 'third-double'
      passedStart: boolean
    }
  | {
      type: 'money-transferred'
      fromPlayerId: string | null
      toPlayerId: string | null
      amount: number
      reason:
        | 'start-bonus'
        | 'tax'
        | 'rent'
        | 'event'
        | 'property-purchase'
        | 'construction'
        | 'building-sale'
        | 'bankruptcy'
    }
  | {
      type: 'property-purchased'
      playerId: string
      propertyId: PropertyId
      price: number
    }
  | {
      type: 'property-declined'
      playerId: string
      propertyId: PropertyId
    }
  | {
      type: 'building-built'
      playerId: string
      propertyId: PropertyId
      level: number
    }
  | {
      type: 'building-sold'
      playerId: string
      propertyId: PropertyId
      level: number
      refund: number
    }
  | {
      type: 'event-card-drawn'
      playerId: string
      cardId: EventCardId
      name: string
    }
  | {
      type: 'debt-created'
      playerId: string
      amount: number
      creditorId: string | null
      reason: 'rent' | 'tax' | 'event'
    }
  | {
      type: 'player-bankrupt'
      playerId: string
      creditorId: string | null
      amountPaid: number
    }
  | { type: 'turn-ended'; playerId: string }
  | { type: 'round-completed'; round: number }
  | {
      type: 'game-ended'
      reason: FinishReason
      winnerIds: string[]
    }

export type GameErrorCode =
  | 'invalid-player-count'
  | 'invalid-player'
  | 'duplicate-player-id'
  | 'invalid-seed'
  | 'game-not-started'
  | 'invalid-state'
  | 'game-finished'
  | 'not-current-player'
  | 'invalid-phase'
  | 'property-not-available'
  | 'property-not-owned'
  | 'group-not-owned'
  | 'build-limit-reached'
  | 'insufficient-funds'
  | 'no-building-to-sell'
  | 'bankruptcy-not-required'

export type GameError = {
  code: GameErrorCode
  message: string
}

export type EngineResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: GameError }

export type ApplyActionResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; error: GameError }
