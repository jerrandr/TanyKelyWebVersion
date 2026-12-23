import { useState } from 'react'
import { GameBoard } from '../components/GameBoard'
import { Pawn } from '../components/Pawn'
import { formatMoney } from '../components/formatMoney'
import { BOARD } from '../data/board'
import { PROPERTY_GROUPS, PROPERTY_IDS, PROPERTIES } from '../data/properties'
import {
  calculateRent,
  ownsCompleteGroup,
} from '../engine'
import type { GameAction, GameEvent, GameState } from '../engine'
import { useGameStore } from '../store/gameStore'

function getPlayerName(game: GameState, playerId: string | null): string {
  if (playerId === null) {
    return 'la banque'
  }
  return game.players.find((player) => player.id === playerId)?.name ?? 'un joueur'
}

function describeEvent(event: GameEvent, game: GameState): string {
  switch (event.type) {
    case 'dice-rolled':
      return `${getPlayerName(game, event.playerId)} lance ${event.dice[0]} et ${event.dice[1]}.`
    case 'player-moved':
      return `${getPlayerName(game, event.playerId)} arrive sur ${BOARD[event.to]?.name ?? 'une case'}.`
    case 'money-transferred':
      if (event.fromPlayerId === null) {
        return `${getPlayerName(game, event.toPlayerId)} reçoit ${formatMoney(event.amount)}.`
      }
      if (event.toPlayerId === null) {
        return `${getPlayerName(game, event.fromPlayerId)} paie ${formatMoney(event.amount)}.`
      }
      return `${getPlayerName(game, event.fromPlayerId)} paie ${formatMoney(event.amount)} à ${getPlayerName(game, event.toPlayerId)}.`
    case 'property-purchased':
      return `${getPlayerName(game, event.playerId)} achète ${PROPERTIES[event.propertyId].name}.`
    case 'property-declined':
      return `${getPlayerName(game, event.playerId)} refuse ${PROPERTIES[event.propertyId].name}.`
    case 'building-built':
      return `${getPlayerName(game, event.playerId)} construit sur ${PROPERTIES[event.propertyId].name}.`
    case 'building-sold':
      return `Une construction est revendue pour ${formatMoney(event.refund)}.`
    case 'event-card-drawn':
      return `Événement : ${event.name}.`
    case 'debt-created':
      return `${getPlayerName(game, event.playerId)} doit ${formatMoney(event.amount)}.`
    case 'player-bankrupt':
      return `${getPlayerName(game, event.playerId)} fait faillite.`
    case 'turn-ended':
      return `Le tour de ${getPlayerName(game, event.playerId)} est terminé.`
    case 'round-completed':
      return `Tour complet nº ${event.round}.`
    case 'game-ended':
      return 'La partie est terminée.'
  }
}

function getSpaceDescription(
  game: GameState,
  spaceIndex: number,
): { title: string; details: string[] } {
  const space = BOARD[spaceIndex]
  if (!space) {
    return { title: 'Case inconnue', details: [] }
  }

  if (space.kind === 'property') {
    const property = PROPERTIES[space.propertyId]
    const ownership = game.ownership[space.propertyId]
    const ownerName = ownership.ownerId
      ? getPlayerName(game, ownership.ownerId)
      : 'La banque'
    const rent =
      ownership.ownerId === null
        ? property.baseRent
        : calculateRent(game.ownership, space.propertyId)

    return {
      title: property.name,
      details: [
        `Groupe : ${PROPERTY_GROUPS[property.group].name}`,
        `Prix : ${formatMoney(property.purchasePrice)}`,
        `Loyer actuel : ${formatMoney(rent)}`,
        `Propriétaire : ${ownerName}`,
        `Constructions : ${ownership.buildingLevels}/3`,
      ],
    }
  }

  if (space.kind === 'tax') {
    return {
      title: space.name,
      details: [`Paiement à la banque : ${formatMoney(space.amount)}`],
    }
  }

  if (space.kind === 'start') {
    return {
      title: space.name,
      details: ['Recevez 200 000 Ar en le franchissant dans le sens horaire.'],
    }
  }

  if (space.kind === 'event' || space.kind === 'event-corner') {
    return {
      title: space.name,
      details: ['Piochez et résolvez une carte événement.'],
    }
  }

  return {
    title: space.name,
    details: ['Aucun paiement ni effet particulier.'],
  }
}

function getActionDescription(
  phase: GameState['phase'],
  playerName: string,
): string {
  switch (phase.type) {
    case 'awaiting-roll':
      return `Tour de ${playerName}`
    case 'purchase-decision':
      return `Acheter ${PROPERTIES[phase.propertyId].name} ou refuser.`
    case 'debt':
      return 'Régler votre dette'
    case 'awaiting-end-turn':
      return `Tour de ${playerName} · déplacement terminé`
    case 'finished':
      return 'La partie est terminée.'
  }
}

function DicePanel({ game }: { game: GameState }) {
  return (
    <div className="dice-panel" aria-label="Dernier lancer de dés">
      <span className="die" aria-label={`Dé 1 : ${game.lastRoll?.[0] ?? 'aucun'}`}>
        {game.lastRoll?.[0] ?? '–'}
      </span>
      <span className="die" aria-label={`Dé 2 : ${game.lastRoll?.[1] ?? 'aucun'}`}>
        {game.lastRoll?.[1] ?? '–'}
      </span>
    </div>
  )
}

function SpaceDetails({
  game,
  spaceIndex,
  onChange,
}: {
  game: GameState
  spaceIndex: number
  onChange: (index: number) => void
}) {
  const space = BOARD[spaceIndex]
  const description = getSpaceDescription(game, spaceIndex)

  return (
    <section className="panel space-details" aria-labelledby="space-details-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Explorer le plateau</p>
          <h2 id="space-details-title">Détail d’une case</h2>
        </div>
        <span className="space-number">
          {space ? String(space.index).padStart(2, '0') : '--'}
        </span>
      </div>
      <label htmlFor="space-picker">Choisir une case</label>
      <select
        id="space-picker"
        onChange={(event) => onChange(Number(event.currentTarget.value))}
        value={spaceIndex}
      >
        {BOARD.map((boardSpace) => (
          <option key={boardSpace.index} value={boardSpace.index}>
            {String(boardSpace.index).padStart(2, '0')} · {boardSpace.name}
          </option>
        ))}
      </select>
      <div className="space-detail-copy">
        <h3>{description.title}</h3>
        <ul>
          {description.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function GameActions({
  game,
  dispatch,
}: {
  game: GameState
  dispatch: (action: GameAction) => void
}) {
  const currentPlayer = game.players.find(
    (player) => player.id === game.currentPlayerId,
  )
  if (!currentPlayer) {
    return null
  }

  const phase = game.phase
  const buildableProperties =
    phase.type === 'awaiting-roll' || phase.type === 'awaiting-end-turn'
      ? PROPERTY_IDS.filter((propertyId) => {
          const ownership = game.ownership[propertyId]
          return (
            ownership.ownerId === currentPlayer.id &&
            ownership.buildingLevels < 3 &&
            ownsCompleteGroup(game.ownership, propertyId, currentPlayer.id)
          )
        })
      : []
  const sellableProperties =
    phase.type === 'debt'
      ? PROPERTY_IDS.filter(
          (propertyId) =>
            game.ownership[propertyId].ownerId === currentPlayer.id &&
            game.ownership[propertyId].buildingLevels > 0,
        )
      : []

  return (
    <section className="panel game-actions" aria-labelledby="action-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">À vous de jouer</p>
          <h2 id="action-title">
            {getActionDescription(phase, currentPlayer.name)}
          </h2>
        </div>
        <DicePanel game={game} />
      </div>

      {phase.type === 'purchase-decision' && (
        <div className="game-actions__property">
          <span>Propriété · {PROPERTIES[phase.propertyId].group.slice(0, 2)}</span>
          <strong>{formatMoney(PROPERTIES[phase.propertyId].purchasePrice)}</strong>
        </div>
      )}

      {phase.type === 'awaiting-roll' && (
        <button
          className="button button--primary action-button"
          onClick={() =>
            dispatch({ type: 'roll', actorId: currentPlayer.id })
          }
          type="button"
        >
          Lancer les dés
        </button>
      )}

      {phase.type === 'purchase-decision' && (
        <div className="action-row">
          <button
            className="button button--primary"
            disabled={
              currentPlayer.balance <
              PROPERTIES[phase.propertyId].purchasePrice
            }
            onClick={() =>
              dispatch({
                type: 'buy-property',
                actorId: currentPlayer.id,
              })
            }
            type="button"
          >
            Acheter · {formatMoney(PROPERTIES[phase.propertyId].purchasePrice)}
          </button>
          <button
            className="button button--secondary"
            onClick={() =>
              dispatch({
                type: 'decline-property',
                actorId: currentPlayer.id,
              })
            }
            type="button"
          >
            Refuser
          </button>
          {currentPlayer.balance <
            PROPERTIES[phase.propertyId].purchasePrice && (
            <p className="muted-copy action-note">
              Solde insuffisant : vous pouvez refuser l’achat.
            </p>
          )}
        </div>
      )}

      {phase.type === 'debt' && (
        <div className="debt-actions" aria-live="polite">
          <p>
            Dette de <strong>{formatMoney(phase.amount)}</strong>
            {phase.creditorId
              ? ` envers ${getPlayerName(game, phase.creditorId)}`
              : ' envers la banque'}
            .
          </p>
          {sellableProperties.length > 0 && (
            <div className="sell-list">
              <p className="muted-copy">
                Vendez un niveau à la fois pour récupérer la moitié de son coût.
              </p>
              {sellableProperties.map((propertyId) => {
                const cost =
                  PROPERTY_GROUPS[PROPERTIES[propertyId].group].buildingCost
                return (
                  <button
                    className="button button--secondary"
                    key={propertyId}
                    onClick={() =>
                      dispatch({
                        type: 'sell-building',
                        actorId: currentPlayer.id,
                        propertyId,
                      })
                    }
                    type="button"
                  >
                    Vendre sur {PROPERTIES[propertyId].name} ·{' '}
                    {formatMoney(cost / 2)}
                  </button>
                )
              })}
            </div>
          )}
          <button
            className="button button--danger"
            onClick={() =>
              dispatch({
                type: 'declare-bankruptcy',
                actorId: currentPlayer.id,
              })
            }
            type="button"
          >
            Déclarer faillite
          </button>
        </div>
      )}

      {phase.type === 'awaiting-end-turn' && (
        <button
          className="button button--primary action-button"
          onClick={() =>
            dispatch({ type: 'end-turn', actorId: currentPlayer.id })
          }
          type="button"
        >
          Terminer le tour
        </button>
      )}

      {buildableProperties.length > 0 && (
        <details className="build-menu">
          <summary>Construire sur une propriété complète</summary>
          <div className="build-list">
            {buildableProperties.map((propertyId) => {
              const group = PROPERTIES[propertyId].group
              return (
                <button
                  className="button button--secondary"
                  key={propertyId}
                  onClick={() =>
                    dispatch({
                      type: 'build',
                      actorId: currentPlayer.id,
                      propertyId,
                    })
                  }
                  type="button"
                >
                  {PROPERTIES[propertyId].name} · niveau{' '}
                  {game.ownership[propertyId].buildingLevels + 1} ·{' '}
                  {formatMoney(PROPERTY_GROUPS[group].buildingCost)}
                </button>
              )
            })}
          </div>
        </details>
      )}
    </section>
  )
}

export function GameScreen() {
  const game = useGameStore((state) => state.game)
  const pawns = useGameStore((state) => state.pawns)
  const latestEvents = useGameStore((state) => state.latestEvents)
  const error = useGameStore((state) => state.error)
  const dispatch = useGameStore((state) => state.dispatch)
  const [selectedSpace, setSelectedSpace] = useState(0)

  if (!game) {
    return null
  }

  const lastEvent = latestEvents[latestEvents.length - 1]
  const currentPlayer = game.players.find(
    (player) => player.id === game.currentPlayerId,
  )

  return (
    <main className="game-page">
      <header className="game-header">
        <div className="brand-lockup brand-lockup--compact">
          <span className="brand-mark" aria-hidden="true">
            TK
          </span>
          <div>
            <p className="section-kicker">Partie locale</p>
            <h1>TanyKely</h1>
          </div>
        </div>
        <p className="round-indicator">
          Tour complet {Math.min(game.completedRounds + 1, 20)} / 20
        </p>
      </header>

      <section className="player-status" aria-label="Joueurs et soldes">
        {game.players.map((player) => (
          <article
            aria-current={
              !player.isBankrupt && player.id === game.currentPlayerId
                ? 'true'
                : undefined
            }
            className={[
              'player-card',
              player.id === game.currentPlayerId ? 'player-card--active' : '',
              player.isBankrupt ? 'player-card--bankrupt' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            key={player.id}
          >
            <Pawn shape={pawns[player.id] ?? 'circle'} />
            <div className="player-card__details">
              <span className="player-card__name">{player.name}</span>
              <strong>{formatMoney(player.balance)}</strong>
            </div>
            {player.id === game.currentPlayerId && !player.isBankrupt && (
              <span className="player-card__badge">Actif</span>
            )}
            {player.isBankrupt && (
              <span className="player-card__status">Faillite</span>
            )}
          </article>
        ))}
      </section>

      <section className="board-section" aria-label="Plateau et pions">
        <GameBoard game={game} pawns={pawns} />
      </section>

      <GameActions game={game} dispatch={dispatch} />

      <SpaceDetails
        game={game}
        onChange={setSelectedSpace}
        spaceIndex={selectedSpace}
      />

      <section className="panel last-event" aria-labelledby="last-event-title">
        <div className="history-heading">
          <h2 id="last-event-title">Historique de partie</h2>
          <span className="round-indicator">
            Tour {Math.min(game.completedRounds + 1, 20)} / 20
          </span>
        </div>
        <div className="history-entry" aria-live="polite">
          <strong>
            Joueur actif : {currentPlayer?.name ?? 'Aucun joueur'}
          </strong>
          <span>
            {lastEvent
              ? describeEvent(lastEvent, game)
              : 'La partie commence. Lancez les dés pour jouer.'}
          </span>
        </div>
      </section>

      {error && (
        <p className="error-message" role="alert">
          {error.message}
        </p>
      )}
    </main>
  )
}
