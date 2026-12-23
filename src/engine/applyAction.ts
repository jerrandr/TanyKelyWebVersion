import { BOARD } from '../data/board'
import { EVENT_CARDS } from '../data/eventCards'
import { PROPERTY_GROUPS, PROPERTY_IDS, PROPERTIES } from '../data/properties'
import type { PropertyId } from '../data/properties'
import { nextRandom, shuffle } from './random'
import { calculateRent, ownsCompleteGroup } from './rules'
import { determineWinners } from './scoring'
import type {
  ApplyActionResult,
  GameAction,
  GameError,
  GameEvent,
  GameState,
  PlayerState,
} from './types'

const START_BONUS = 200_000
const MAX_ROUNDS = 20
const MAX_BUILDING_LEVEL = 3

function createError(
  code: GameError['code'],
  message: string,
): GameError {
  return { code, message }
}

function cloneState(state: GameState): GameState {
  const ownership = {} as GameState['ownership']
  for (const propertyId of PROPERTY_IDS) {
    ownership[propertyId] = { ...state.ownership[propertyId] }
  }

  return {
    ...state,
    players: state.players.map((player) => ({ ...player })),
    ownership,
    roundPlayerIds: [...state.roundPlayerIds],
    completedRoundPlayerIds: [...state.completedRoundPlayerIds],
    lastRoll: state.lastRoll ? [state.lastRoll[0], state.lastRoll[1]] : null,
    phase:
      state.phase.type === 'finished'
        ? { ...state.phase, winnerIds: [...state.phase.winnerIds] }
        : { ...state.phase },
    eventDeck: [...state.eventDeck],
    eventDiscard: [...state.eventDiscard],
  }
}

function getPlayer(state: GameState, playerId: string): PlayerState | undefined {
  return state.players.find((player) => player.id === playerId)
}

function setPhaseAfterLanding(state: GameState): void {
  const rolledDouble =
    state.lastRoll !== null && state.lastRoll[0] === state.lastRoll[1]

  state.phase = rolledDouble
    ? { type: 'awaiting-roll' }
    : { type: 'awaiting-end-turn' }
}

function transferMoney(
  state: GameState,
  fromPlayerId: string | null,
  toPlayerId: string | null,
  amount: number,
  reason: Extract<GameEvent, { type: 'money-transferred' }>['reason'],
  events: GameEvent[],
): void {
  if (amount === 0) {
    return
  }

  if (fromPlayerId !== null) {
    const payer = getPlayer(state, fromPlayerId)
    if (payer) {
      payer.balance -= amount
    }
  }

  if (toPlayerId !== null) {
    const recipient = getPlayer(state, toPlayerId)
    if (recipient) {
      recipient.balance += amount
    }
  }

  events.push({
    type: 'money-transferred',
    fromPlayerId,
    toPlayerId,
    amount,
    reason,
  })
}

function chargePlayer(
  state: GameState,
  playerId: string,
  amount: number,
  creditorId: string | null,
  reason: 'rent' | 'tax' | 'event',
  events: GameEvent[],
): boolean {
  const player = getPlayer(state, playerId)
  if (!player || amount < 0) {
    return false
  }

  if (player.balance < amount) {
    state.phase = { type: 'debt', amount, creditorId, reason }
    events.push({
      type: 'debt-created',
      playerId,
      amount,
      creditorId,
      reason,
    })
    return false
  }

  transferMoney(state, playerId, creditorId, amount, reason, events)
  return true
}

function grantStartBonus(state: GameState, playerId: string, events: GameEvent[]) {
  const player = getPlayer(state, playerId)
  if (!player) {
    return
  }

  player.balance += START_BONUS
  events.push({
    type: 'money-transferred',
    fromPlayerId: null,
    toPlayerId: playerId,
    amount: START_BONUS,
    reason: 'start-bonus',
  })
}

function moveForward(
  state: GameState,
  playerId: string,
  spaces: number,
  reason: 'dice' | 'event-card',
  events: GameEvent[],
): boolean {
  const player = getPlayer(state, playerId)
  if (!player || spaces < 0) {
    return false
  }

  const from = player.position
  const passedStart = spaces > 0 && from + spaces >= BOARD.length
  const to = (from + spaces) % BOARD.length
  player.position = to

  events.push({
    type: 'player-moved',
    playerId,
    from,
    to,
    reason,
    passedStart,
  })

  if (passedStart) {
    grantStartBonus(state, playerId, events)
  }

  return true
}

function moveBackward(
  state: GameState,
  playerId: string,
  spaces: number,
  events: GameEvent[],
): boolean {
  const player = getPlayer(state, playerId)
  if (!player || spaces < 0) {
    return false
  }

  const from = player.position
  const to = (from - spaces + BOARD.length) % BOARD.length
  player.position = to
  events.push({
    type: 'player-moved',
    playerId,
    from,
    to,
    reason: 'event-card',
    passedStart: false,
  })

  return true
}

function moveDirectlyToStart(
  state: GameState,
  playerId: string,
  events: GameEvent[],
): void {
  const player = getPlayer(state, playerId)
  if (!player) {
    return
  }

  const from = player.position
  player.position = 0
  events.push({
    type: 'player-moved',
    playerId,
    from,
    to: 0,
    reason: 'event-card',
    passedStart: false,
  })
  grantStartBonus(state, playerId, events)
}

function finishGame(
  state: GameState,
  reason: 'last-player-standing' | 'round-limit',
  winnerIds: string[],
  events: GameEvent[],
): void {
  if (reason === 'last-player-standing' && winnerIds[0]) {
    state.currentPlayerId = winnerIds[0]
  }
  state.phase = { type: 'finished', reason, winnerIds }
  events.push({ type: 'game-ended', reason, winnerIds: [...winnerIds] })
}

function finishTurn(state: GameState, events: GameEvent[]): void {
  const currentPlayerId = state.currentPlayerId

  if (!state.completedRoundPlayerIds.includes(currentPlayerId)) {
    state.completedRoundPlayerIds.push(currentPlayerId)
  }

  events.push({ type: 'turn-ended', playerId: currentPlayerId })
  state.consecutiveDoubles = 0
  state.lastRoll = null

  const activePlayers = state.players.filter((player) => !player.isBankrupt)
  const lastActivePlayer = activePlayers[0]
  if (activePlayers.length === 1 && lastActivePlayer) {
    finishGame(
      state,
      'last-player-standing',
      [lastActivePlayer.id],
      events,
    )
    return
  }

  const roundIsComplete = state.roundPlayerIds.every((playerId) => {
    const player = getPlayer(state, playerId)
    return (
      state.completedRoundPlayerIds.includes(playerId) ||
      player === undefined ||
      player.isBankrupt
    )
  })

  if (roundIsComplete) {
    state.completedRounds += 1
    events.push({ type: 'round-completed', round: state.completedRounds })

    if (state.completedRounds >= MAX_ROUNDS) {
      finishGame(
        state,
        'round-limit',
        determineWinners(activePlayers, state),
        events,
      )
      return
    }

    state.roundPlayerIds = activePlayers.map((player) => player.id)
    state.completedRoundPlayerIds = []
  }

  const currentIndex = state.players.findIndex(
    (player) => player.id === currentPlayerId,
  )
  for (let offset = 1; offset <= state.players.length; offset += 1) {
    const nextPlayer =
      state.players[(currentIndex + offset) % state.players.length]
    if (nextPlayer && !nextPlayer.isBankrupt) {
      state.currentPlayerId = nextPlayer.id
      state.phase = { type: 'awaiting-roll' }
      return
    }
  }

  finishGame(
    state,
    'last-player-standing',
    determineWinners(activePlayers, state),
    events,
  )
}

function completeLanding(state: GameState): void {
  if (state.phase.type !== 'debt' && state.phase.type !== 'purchase-decision') {
    setPhaseAfterLanding(state)
  }
}

function drawEventCard(
  state: GameState,
  events: GameEvent[],
  allowDestinationEvent: boolean,
): GameError | null {
  if (state.eventDeck.length === 0) {
    if (state.eventDiscard.length === 0) {
      return createError('invalid-state', 'Le paquet événement est vide.')
    }

    const shuffled = shuffle(state.eventDiscard, state.rngState)
    state.eventDeck = shuffled.items
    state.eventDiscard = []
    state.rngState = shuffled.state
  }

  const cardId = state.eventDeck.shift()
  if (!cardId) {
    return createError('invalid-state', 'Aucune carte événement disponible.')
  }

  state.eventDiscard.push(cardId)
  const card = EVENT_CARDS[cardId]
  const playerId = state.currentPlayerId
  events.push({
    type: 'event-card-drawn',
    playerId,
    cardId,
    name: card.name,
  })

  switch (card.effect.type) {
    case 'credit':
      transferMoney(
        state,
        null,
        playerId,
        card.effect.amount,
        'event',
        events,
      )
      completeLanding(state)
      return null
    case 'debit':
      chargePlayer(
        state,
        playerId,
        card.effect.amount,
        null,
        'event',
        events,
      )
      completeLanding(state)
      return null
    case 'repair': {
      const totalLevels = PROPERTY_IDS.reduce(
        (total, propertyId) =>
          state.ownership[propertyId].ownerId === playerId
            ? total + state.ownership[propertyId].buildingLevels
            : total,
        0,
      )
      chargePlayer(
        state,
        playerId,
        totalLevels * card.effect.amountPerLevel,
        null,
        'event',
        events,
      )
      completeLanding(state)
      return null
    }
    case 'return-to-start':
      moveDirectlyToStart(state, playerId, events)
      completeLanding(state)
      return null
    case 'move-to': {
      const player = getPlayer(state, playerId)
      if (!player) {
        return createError('invalid-state', 'Le joueur actif est introuvable.')
      }

      const spaces =
        (card.effect.destination - player.position + BOARD.length) %
        BOARD.length
      if (!moveForward(state, playerId, spaces, 'event-card', events)) {
        return createError('invalid-state', 'Le déplacement est impossible.')
      }

      if (card.effect.resolveLanding) {
        return resolveLanding(state, events, allowDestinationEvent)
      }

      completeLanding(state)
      return null
    }
    case 'move-backward':
      if (
        !moveBackward(state, playerId, card.effect.spaces, events)
      ) {
        return createError('invalid-state', 'Le déplacement est impossible.')
      }
      return resolveLanding(state, events, allowDestinationEvent)
  }
}

function resolveLanding(
  state: GameState,
  events: GameEvent[],
  allowEventCards: boolean,
): GameError | null {
  const player = getPlayer(state, state.currentPlayerId)
  const space = BOARD[player?.position ?? -1]
  if (!player || !space) {
    return createError(
      'invalid-state',
      'La position du joueur actif ne correspond à aucune case.',
    )
  }

  switch (space.kind) {
    case 'property': {
      const ownership = state.ownership[space.propertyId]
      if (!ownership) {
        return createError(
          'invalid-state',
          'La propriété ne figure pas dans l’état de la partie.',
        )
      }

      if (ownership.ownerId === null) {
        state.phase = {
          type: 'purchase-decision',
          propertyId: space.propertyId,
        }
        return null
      }

      if (ownership.ownerId !== player.id) {
        const rent = calculateRent(state.ownership, space.propertyId)
        chargePlayer(state, player.id, rent, ownership.ownerId, 'rent', events)
      }

      completeLanding(state)
      return null
    }
    case 'tax':
      chargePlayer(state, player.id, space.amount, null, 'tax', events)
      completeLanding(state)
      return null
    case 'event':
    case 'event-corner':
      if (allowEventCards) {
        return drawEventCard(state, events, false)
      }
      completeLanding(state)
      return null
    case 'start':
    case 'halt':
    case 'rest':
      completeLanding(state)
      return null
  }
}

function handleRoll(state: GameState, events: GameEvent[]): GameError | null {
  if (state.phase.type !== 'awaiting-roll') {
    return createError(
      'invalid-phase',
      'Les dés ne peuvent être lancés qu’au début d’un lancer.',
    )
  }

  const player = getPlayer(state, state.currentPlayerId)
  if (!player || !BOARD[player.position]) {
    return createError(
      'invalid-state',
      'Le joueur actif ou sa position est invalide.',
    )
  }

  const firstRoll = nextRandom(state.rngState)
  const secondRoll = nextRandom(firstRoll.state)
  const dice: [number, number] = [
    Math.floor(firstRoll.value * 6) + 1,
    Math.floor(secondRoll.value * 6) + 1,
  ]
  const isDouble = dice[0] === dice[1]
  state.rngState = secondRoll.state
  state.lastRoll = dice
  state.consecutiveDoubles = isDouble ? state.consecutiveDoubles + 1 : 0
  events.push({
    type: 'dice-rolled',
    playerId: player.id,
    dice,
    isDouble,
  })

  if (state.consecutiveDoubles === 3) {
    const from = player.position
    player.position = 16
    events.push({
      type: 'player-moved',
      playerId: player.id,
      from,
      to: 16,
      reason: 'third-double',
      passedStart: false,
    })
    finishTurn(state, events)
    return null
  }

  if (!moveForward(state, player.id, dice[0] + dice[1], 'dice', events)) {
    return createError('invalid-state', 'Le déplacement est impossible.')
  }

  return resolveLanding(state, events, true)
}

function handleBuyProperty(
  state: GameState,
  events: GameEvent[],
): GameError | null {
  if (state.phase.type !== 'purchase-decision') {
    return createError(
      'invalid-phase',
      'Aucune propriété n’est en attente d’une décision d’achat.',
    )
  }

  const propertyId = state.phase.propertyId
  const ownership = state.ownership[propertyId]
  const definition = PROPERTIES[propertyId]
  const player = getPlayer(state, state.currentPlayerId)

  if (!ownership || ownership.ownerId !== null) {
    return createError(
      'property-not-available',
      'Cette propriété n’est plus disponible à l’achat.',
    )
  }
  if (!player) {
    return createError('invalid-state', 'Le joueur actif est introuvable.')
  }
  if (player.balance < definition.purchasePrice) {
    return createError(
      'insufficient-funds',
      'Le solde ne permet pas d’acheter cette propriété.',
    )
  }

  transferMoney(
    state,
    player.id,
    null,
    definition.purchasePrice,
    'property-purchase',
    events,
  )
  ownership.ownerId = player.id
  events.push({
    type: 'property-purchased',
    playerId: player.id,
    propertyId,
    price: definition.purchasePrice,
  })
  setPhaseAfterLanding(state)
  return null
}

function handleDeclineProperty(
  state: GameState,
  events: GameEvent[],
): GameError | null {
  if (state.phase.type !== 'purchase-decision') {
    return createError(
      'invalid-phase',
      'Aucune propriété n’est en attente d’une décision.',
    )
  }

  const propertyId = state.phase.propertyId
  events.push({
    type: 'property-declined',
    playerId: state.currentPlayerId,
    propertyId,
  })
  setPhaseAfterLanding(state)
  return null
}

function handleBuild(
  state: GameState,
  propertyId: PropertyId,
  events: GameEvent[],
): GameError | null {
  if (
    state.phase.type !== 'awaiting-roll' &&
    state.phase.type !== 'awaiting-end-turn'
  ) {
    return createError(
      'invalid-phase',
      'Une construction ne peut être faite pendant la résolution d’une case.',
    )
  }

  const ownership = state.ownership[propertyId]
  const definition = PROPERTIES[propertyId]
  const player = getPlayer(state, state.currentPlayerId)
  if (!ownership || ownership.ownerId !== state.currentPlayerId) {
    return createError(
      'property-not-owned',
      'Le joueur actif ne possède pas cette propriété.',
    )
  }
  if (!player) {
    return createError('invalid-state', 'Le joueur actif est introuvable.')
  }
  if (!ownsCompleteGroup(state.ownership, propertyId, state.currentPlayerId)) {
    return createError(
      'group-not-owned',
      'Le joueur doit posséder tout le groupe avant de construire.',
    )
  }
  if (ownership.buildingLevels >= MAX_BUILDING_LEVEL) {
    return createError(
      'build-limit-reached',
      'Cette propriété a déjà atteint son niveau maximal.',
    )
  }

  const cost = PROPERTY_GROUPS[definition.group].buildingCost
  if (player.balance < cost) {
    return createError(
      'insufficient-funds',
      'Le solde ne permet pas cette construction.',
    )
  }

  transferMoney(
    state,
    player.id,
    null,
    cost,
    'construction',
    events,
  )
  ownership.buildingLevels += 1
  events.push({
    type: 'building-built',
    playerId: player.id,
    propertyId,
    level: ownership.buildingLevels,
  })
  return null
}

function handleSellBuilding(
  state: GameState,
  propertyId: PropertyId,
  events: GameEvent[],
): GameError | null {
  if (state.phase.type !== 'debt') {
    return createError(
      'invalid-phase',
      'Une construction ne peut être revendue qu’en cas de dette.',
    )
  }

  const ownership = state.ownership[propertyId]
  const definition = PROPERTIES[propertyId]
  const player = getPlayer(state, state.currentPlayerId)
  if (!ownership || ownership.ownerId !== state.currentPlayerId) {
    return createError(
      'property-not-owned',
      'Le joueur actif ne possède pas cette propriété.',
    )
  }
  if (ownership.buildingLevels === 0) {
    return createError(
      'no-building-to-sell',
      'Cette propriété ne porte aucune construction à revendre.',
    )
  }
  if (!player) {
    return createError('invalid-state', 'Le joueur actif est introuvable.')
  }

  const debt = state.phase
  const level = ownership.buildingLevels
  const refund = PROPERTY_GROUPS[definition.group].buildingCost / 2
  ownership.buildingLevels -= 1
  transferMoney(
    state,
    null,
    player.id,
    refund,
    'building-sale',
    events,
  )
  events.push({
    type: 'building-sold',
    playerId: player.id,
    propertyId,
    level,
    refund,
  })

  if (player.balance >= debt.amount) {
    transferMoney(
      state,
      player.id,
      debt.creditorId,
      debt.amount,
      debt.reason,
      events,
    )
    setPhaseAfterLanding(state)
  }

  return null
}

function handleBankruptcy(
  state: GameState,
  events: GameEvent[],
): GameError | null {
  if (state.phase.type !== 'debt') {
    return createError(
      'invalid-phase',
      'Aucune dette ne justifie une faillite.',
    )
  }

  const debt = state.phase
  const player = getPlayer(state, state.currentPlayerId)
  if (!player) {
    return createError('invalid-state', 'Le joueur actif est introuvable.')
  }
  if (player.balance >= debt.amount) {
    return createError(
      'bankruptcy-not-required',
      'Le joueur peut régler sa dette sans faire faillite.',
    )
  }

  const amountPaid = Math.min(player.balance, debt.amount)
  transferMoney(
    state,
    player.id,
    debt.creditorId,
    amountPaid,
    'bankruptcy',
    events,
  )
  player.balance = 0
  player.isBankrupt = true

  for (const propertyId of PROPERTY_IDS) {
    if (state.ownership[propertyId].ownerId === player.id) {
      state.ownership[propertyId] = { ownerId: null, buildingLevels: 0 }
    }
  }

  events.push({
    type: 'player-bankrupt',
    playerId: player.id,
    creditorId: debt.creditorId,
    amountPaid,
  })
  finishTurn(state, events)
  return null
}

function handleEndTurn(state: GameState, events: GameEvent[]): GameError | null {
  if (state.phase.type !== 'awaiting-end-turn') {
    return createError(
      'invalid-phase',
      'Le tour ne peut pas être terminé à cette étape.',
    )
  }

  finishTurn(state, events)
  return null
}

export function applyAction(
  state: GameState,
  action: GameAction,
): ApplyActionResult {
  if (state.phase.type === 'finished') {
    return {
      ok: false,
      error: createError('game-finished', 'La partie est déjà terminée.'),
    }
  }

  const currentPlayer = getPlayer(state, state.currentPlayerId)
  if (!currentPlayer || currentPlayer.isBankrupt) {
    return {
      ok: false,
      error: createError('invalid-state', 'Le joueur actif est invalide.'),
    }
  }
  if (action.actorId !== state.currentPlayerId) {
    return {
      ok: false,
      error: createError(
        'not-current-player',
        'Cette action appartient à un autre joueur.',
      ),
    }
  }

  const nextState = cloneState(state)
  const events: GameEvent[] = []
  let error: GameError | null

  switch (action.type) {
    case 'roll':
      error = handleRoll(nextState, events)
      break
    case 'buy-property':
      error = handleBuyProperty(nextState, events)
      break
    case 'decline-property':
      error = handleDeclineProperty(nextState, events)
      break
    case 'build':
      error = handleBuild(nextState, action.propertyId, events)
      break
    case 'sell-building':
      error = handleSellBuilding(nextState, action.propertyId, events)
      break
    case 'declare-bankruptcy':
      error = handleBankruptcy(nextState, events)
      break
    case 'end-turn':
      error = handleEndTurn(nextState, events)
      break
  }

  if (error) {
    return { ok: false, error }
  }

  return { ok: true, state: nextState, events }
}

