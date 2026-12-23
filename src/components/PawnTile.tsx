import type { PawnShape } from '../data/pawns'
import { Pawn } from './Pawn'

export function PawnTile({ shape }: { shape: PawnShape }) {
  return (
    <span className="tk-tile">
      <Pawn shape={shape} />
    </span>
  )
}
