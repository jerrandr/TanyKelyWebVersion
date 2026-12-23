import type { PawnShape } from '../data/pawns'

type PawnProps = {
  shape: PawnShape
  small?: boolean
}

export function Pawn({ shape, small = false }: PawnProps) {
  return (
    <span
      aria-hidden="true"
      className={`pawn pawn--${shape}${small ? ' pawn--small' : ''}`}
    />
  )
}
