import { asset } from '../data/figmaArt'
import type { PawnShape } from '../data/pawns'
import { Pawn } from './Pawn'

export function PawnTile({ shape }: { shape: PawnShape }) {
  return (
    <span className={`tk-tile tk-tile--${shape}`} aria-hidden="true">
      {shape === 'circle' ? (
        <span style={{ inset: '15.91%' }}>
          <img alt="" src={asset('0a7d0f386ce850ca.svg')} style={{ inset: '-1.67%' }} />
        </span>
      ) : shape === 'triangle' ? (
        <span style={{ inset: '13.64% 11.36% 18.18%' }}>
          <img alt="" src={asset('13af68b10b1441f7.svg')} style={{ inset: '-3.38% -2.52% -1.67%' }} />
        </span>
      ) : (
        <Pawn shape={shape} />
      )}
    </span>
  )
}
