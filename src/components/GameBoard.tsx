import { useEffect, useRef, useState } from 'react'
import { BOARD } from '../data/board'
import { BLADES, CORNERS, FOREGROUND, LANDSCAPE, MOTIFS, asset } from '../data/figmaArt'
import { PROPERTIES } from '../data/properties'
import type { GameState } from '../engine'
import type { PawnShape } from '../data/pawns'
import { Art } from './Art'
import { Pawn } from './Pawn'

type GameBoardProps = {
  game: GameState
  pawns: Record<string, PawnShape>
  selected: number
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

function Center() {
  const masked = `url("${asset('321680dc4c9fffd9.svg')}")`
  return (
    <div className="tk-center" aria-hidden="true">
      <div className="tk-center__rule" />
      <div className="tk-scene">
        <div className="tk-land">
          <img alt="" className="tk-fill" src={asset('4b9080e09a1a318c.svg')} />
          <Art layers={LANDSCAPE.slice(0, 3)} />
          <div
            style={{
              position: 'absolute', inset: '14.55% 37.37% 14.29% 36.32%',
              maskImage: masked, WebkitMaskImage: masked,
              maskSize: '141px 263px', WebkitMaskSize: '141px 263px',
              maskPosition: '4px 2px', WebkitMaskPosition: '4px 2px',
              maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat',
            }}
          >
            <img alt="" className="tk-fill" src={asset('ce114c25f6fb8431.svg')} />
          </div>
          <Art layers={LANDSCAPE.slice(3)} />
          {BLADES.map(([inset, angle, height, width, file, bleed]) => (
            <div className="tk-blade" key={file} style={{ inset }}>
              <div style={{ flex: 'none', position: 'relative', height: `hypot(${height})`, width: `hypot(${width})`, rotate: `${angle}deg` }}>
                <div style={{ position: 'absolute', inset: bleed }}>
                  <img alt="" className="tk-full" src={asset(file)} />
                </div>
              </div>
            </div>
          ))}
          <Art layers={FOREGROUND} />
        </div>
      </div>
      <img alt="" className="tk-emblem" src={asset('927f275823b468ac.png')} />
      <p className="tk-title">TanyKely</p>
      <p className="tk-country">M A D A G A S C A R</p>
      <div className="tk-frieze">
        <Art layers={[['12.5% 1.01% 12.5% 0.2%', '5555060b15003946.svg', '-9.43% -0.12%']]} />
      </div>
      <p className="tk-local">P A R T I E&nbsp;&nbsp; L O C A L E</p>
    </div>
  )
}

export function GameBoard({ game, pawns, selected }: GameBoardProps) {
  const frame = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // La maquette fait 760 px : on la met à l'échelle de la place disponible.
  useEffect(() => {
    const element = frame.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(entry.contentRect.width / 760)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const pendingId = game.phase.type === 'purchase-decision' ? game.phase.propertyId : null

  return (
    <div className="tk-board-frame" ref={frame}>
      <div className="tk-board" role="group" aria-label="Plateau de TanyKely" style={{ transform: `scale(${scale})` }}>
        <div className="tk-board__fillet" />
        <Center />
        {BOARD.map((space) => {
          const { row, column } = getGridPosition(space.index)
          const property = space.kind === 'property' ? PROPERTIES[space.propertyId] : null
          const ownerId = space.kind === 'property' ? game.ownership[space.propertyId].ownerId : null
          const occupants = game.players.filter((player) => player.position === space.index && !player.isBankrupt)
          const corner = space.kind === 'start' || space.kind === 'halt' || space.kind === 'rest' || space.kind === 'event-corner' ? space.kind : null
          const motif = property ? MOTIFS[property.group] : space.kind === 'tax' ? MOTIFS.tax : MOTIFS.event
          const marker = property
            ? property.group.slice(0, 2).toUpperCase()
            : { start: 'D', halt: 'H', rest: 'R', 'event-corner': '✦', event: '?', tax: 'Ar', property: '' }[space.kind]
          const pending = space.kind === 'property' && space.propertyId === pendingId

          return (
            <div
              key={space.index}
              aria-label={`${space.index}. ${space.name}`}
              className={`tk-space ${property ? `tk-g-${property.group}` : `tk-k-${space.kind}`}${corner ? ' tk-space--corner' : ''}`}
              style={{ left: 9.5 + 82 * (column - 1), top: 9.5 + 82 * (row - 1) }}
              title={space.name}
            >
              <span className="tk-space__bar" />
              {corner ? (
                <span className="tk-space__scene"><Art layers={CORNERS[corner]} /></span>
              ) : (
                <>
                  <span className="tk-space__cartouche" />
                  <img alt="" className="tk-space__motif" src={asset(motif)} />
                </>
              )}
              <span className="tk-space__name">{space.name}</span>
              <span className="tk-space__marker">{marker}</span>
              {ownerId && (
                <span className="tk-space__owner" aria-label={`Propriété de ${game.players.find((p) => p.id === ownerId)?.name ?? 'un joueur'}`} />
              )}
              {occupants.length > 0 && (
                <span className="tk-space__pawns">
                  {occupants.map((player) => (
                    <Pawn key={player.id} shape={pawns[player.id] ?? 'circle'} small />
                  ))}
                </span>
              )}
              {(pending || selected === space.index) && (
                <span className={`tk-space__ring${pending ? ' tk-space__ring--buy' : ''}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
