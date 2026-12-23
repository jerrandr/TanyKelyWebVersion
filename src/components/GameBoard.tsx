import { BOARD } from '../data/board'
import { PROPERTIES } from '../data/properties'
import type { GameState } from '../engine'
import type { PawnShape } from '../data/pawns'
import { Pawn } from './Pawn'

type GameBoardProps = {
  game: GameState
  pawns: Record<string, PawnShape>
}

function getGridPosition(index: number): { row: number; column: number } {
  if (index === 0) {
    return { row: 1, column: 1 }
  }
  if (index <= 7) {
    return { row: 1, column: index + 1 }
  }
  if (index === 8) {
    return { row: 1, column: 9 }
  }
  if (index <= 15) {
    return { row: index - 7, column: 9 }
  }
  if (index === 16) {
    return { row: 9, column: 9 }
  }
  if (index <= 23) {
    return { row: 9, column: 25 - index }
  }
  if (index === 24) {
    return { row: 9, column: 1 }
  }

  return { row: 33 - index, column: 1 }
}

function getSpaceMarker(space: (typeof BOARD)[number]): string {
  switch (space.kind) {
    case 'start':
      return 'D'
    case 'halt':
      return 'H'
    case 'rest':
      return 'R'
    case 'event-corner':
      return '✦'
    case 'property':
      return PROPERTIES[space.propertyId].group.slice(0, 2).toUpperCase()
    case 'event':
      return '?'
    case 'tax':
      return 'Ar'
  }
}

function SpaceIcon({ kind }: { kind: (typeof BOARD)[number]['kind'] }) {
  return (
    <svg
      aria-hidden="true"
      className="board-space__icon"
      fill="none"
      viewBox="0 0 24 24"
    >
      {kind === 'property' && (
        <path
          d="m4 11 8-7 8 7v9h-6v-6h-4v6H4v-9Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      )}
      {kind === 'event' && (
        <path
          d="m12 2 2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      )}
      {kind === 'tax' && (
        <>
          <path
            d="M5 10h14l-1.5 10h-11L5 10Z"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          <path
            d="M8 10V7a4 4 0 0 1 8 0v3m-7 4v2m3-2v2m3-2v2"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.5"
          />
        </>
      )}
      {(kind === 'start' || kind === 'halt' || kind === 'rest' || kind === 'event-corner') && (
        <>
          <path
            d="M12 20V9m0 3c-2-4-5-4-7-3 1 4 4 5 7 5m0-2c2-4 5-4 7-3-1 4-4 5-7 5M9 20h6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
          {kind === 'halt' && (
            <path
              d="M5 20h14M7 18l2-3 2 3m2 0 2-4 2 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          )}
        </>
      )}
    </svg>
  )
}

function BoardIllustration() {
  return (
    <svg
      aria-hidden="true"
      className="board-illustration"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 600 460"
    >
      <circle cx="126" cy="91" r="28" fill="#d9bd7d" />
      <path d="M152 99c9-7 16-4 20-1m-8 13c8-5 12-3 16 0" fill="none" stroke="#668b78" strokeWidth="2" />
      <path d="M0 303c77-31 129-17 188 4 79 28 132 20 207-4 76-25 138-17 205 2v155H0V303Z" fill="#e8dfc5" />
      <path d="M294 98c-18 25-20 46-16 64 5 20-6 36-12 55-8 24-2 45 8 61 9 15 7 30 0 44-7 17-2 36 13 54l24 26 28-33c13-16 20-33 12-49-9-17-9-31 0-48 10-18 13-38 5-57-8-18-5-35 5-52 10-18 8-39-5-62-13-22-31-34-62-43Z" fill="#d6b46e" stroke="#b89a5c" strokeWidth="3" />
      <path d="M302 119c-8 41 20 56 5 91-14 32 17 48 0 78-9 17-5 35 10 54" fill="none" stroke="#ead59b" strokeLinecap="round" strokeWidth="8" />
      <path d="M0 355c84-30 152-4 213 17m140-9c86-35 160-21 247 1" fill="none" stroke="#c9b982" strokeWidth="3" />
      <g fill="#52745a" stroke="#52745a" strokeLinecap="round" strokeLinejoin="round">
        <path d="M86 344c7-41 8-76 1-106-3-13 3-20 9-20s12 8 9 21c-6 32-4 67 2 105Z" />
        <path d="M96 224c-24-5-38-17-37-29 17 1 30 8 38 21-5-23 2-39 13-47 7 18 5 34-7 50 17-13 34-14 46-6-12 16-29 20-50 14 17 9 25 22 24 35-18-5-28-17-29-38-4 20-14 31-29 34-1-16 8-28 31-34Z" />
        <path d="M159 350c6-30 7-57 2-81-2-11 2-17 7-17s9 7 7 17c-5 24-3 51 2 81Z" />
        <path d="M167 252c-18-4-28-13-27-22 12 1 22 6 28 16-4-17 1-28 9-34 5 13 4 25-5 36 12-10 25-10 34-4-9 12-21 15-36 10 12 7 17 16 16 25-13-4-20-12-20-28-3 14-10 22-21 24-1-11 6-20 22-23Z" />
      </g>
      <g transform="translate(415 295)" stroke="#557b60" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 80c5-31 4-57 0-78m0 18C-7 12-15 5-18-5m26 23C20 6 27 0 37-2M8 5C4-7 5-17 10-26" fill="none" strokeWidth="5" />
        <path d="M-18-5c3 10 10 17 18 22M37-2c-7 9-17 14-29 16M10-26c-2 10-2 18-2 27" fill="none" strokeWidth="3" />
      </g>
      <g transform="translate(455 337)">
        <path d="m0 20 38-23 40 23v43H0V20Z" fill="#b9754c" />
        <path d="m-7 21 45-29 47 29H-7Z" fill="#55745d" />
        <path d="M30 63V39a9 9 0 0 1 18 0v24" fill="#e7d8b6" />
        <path d="M5 29h11m47 0h9" stroke="#f4e7ca" strokeWidth="4" />
      </g>
      <path d="M0 420c106-26 202-9 296 5 102 15 202 7 304-13" fill="none" stroke="#bcae87" strokeDasharray="2 10" strokeWidth="3" />
    </svg>
  )
}

export function GameBoard({ game, pawns }: GameBoardProps) {
  return (
    <div className="game-board" role="group" aria-label="Plateau de TanyKely">
      {BOARD.map((space) => {
        const position = getGridPosition(space.index)
        const property =
          space.kind === 'property' ? PROPERTIES[space.propertyId] : null
        const ownership =
          space.kind === 'property' ? game.ownership[space.propertyId] : null
        const occupants = game.players.filter(
          (player) => player.position === space.index,
        )

        return (
          <div
            key={space.index}
            aria-label={`${space.index}. ${space.name}`}
            className={[
              'board-space',
              `board-space--${space.kind}`,
              property ? `group-${property.group}` : '',
              occupants.length > 0 ? 'board-space--occupied' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              gridRow: position.row,
              gridColumn: position.column,
            }}
            title={space.name}
          >
            <SpaceIcon kind={space.kind} />
            <span className="board-space__name">{space.name}</span>
            <span className="board-space__marker">{getSpaceMarker(space)}</span>
            {ownership?.ownerId && (
              <span
                aria-label={`Propriété de ${game.players.find((player) => player.id === ownership.ownerId)?.name ?? 'un joueur'}`}
                className="board-space__owner"
              />
            )}
            {occupants.length > 0 && (
              <span className="board-space__pawns">
                {occupants.map((player) => (
                  <Pawn
                    key={player.id}
                    shape={pawns[player.id] ?? 'circle'}
                    small
                  />
                ))}
              </span>
            )}
          </div>
        )
      })}
      <div className="board-center" aria-hidden="true">
        <div className="board-center__heading">
          <span className="board-center__mark">TK</span>
          <strong>TanyKely</strong>
          <span>MADAGASCAR</span>
        </div>
        <BoardIllustration />
        <span className="board-center__footer">PARTIE LOCALE</span>
      </div>
    </div>
  )
}
