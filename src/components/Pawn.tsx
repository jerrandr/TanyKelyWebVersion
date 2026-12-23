import type { ReactNode } from 'react'
import type { PawnShape } from '../data/pawns'

type PawnProps = {
  shape: PawnShape
  small?: boolean
}

const PAWNS: Record<PawnShape, { color: string; art: ReactNode }> = {
  zebu: {
    color: '#b5573d',
    art: (
      <>
        <path d="M12 14C3 13 3 7 6 3c0 5 4 6 9 7zM28 14c9-1 9-7 6-11 0 5-4 6-9 7z" fill="#d9b06c" />
        <path d="M11 17 3 17l7 6zM29 17h8l-7 6z" fill="#7a4a30" />
        <path d="M11 13q9-6 18 0l-3 17q-6 8-12 0z" fill="#8a5637" />
        <ellipse cx="20" cy="29" rx="7" ry="5.5" fill="#e8c9a5" />
        <path d="M15 19h3M22 19h3M17 29h1M22 29h1" stroke="#2d2018" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
  lemur: {
    color: '#3f7488',
    art: (
      <>
        <path d="M9 17 7 4l10 7zM31 17l2-13-10 7z" fill="#c4c1ba" />
        <ellipse cx="20" cy="22" rx="13" ry="13" fill="#c4c1ba" />
        <path d="M20 9q4 5 1 12h-2q-3-7 1-12z" fill="#77787a" />
        <ellipse cx="14" cy="21" rx="5" ry="4" fill="#26282a" transform="rotate(30 14 21)" />
        <ellipse cx="26" cy="21" rx="5" ry="4" fill="#26282a" transform="rotate(-30 26 21)" />
        <circle cx="14.5" cy="21" r="2.2" fill="#f0a92e" />
        <circle cx="25.5" cy="21" r="2.2" fill="#f0a92e" />
        <path d="M16 29q4-3 8 0l-4 5z" fill="#26282a" />
      </>
    ),
  },
  hat: {
    color: '#3d6b4f',
    art: (
      <>
        <ellipse cx="20" cy="27" rx="18" ry="7" fill="#e3bd6b" />
        <path d="M11 27V16q9-9 18 0v11q-9 4-18 0z" fill="#f0d28c" />
        <path d="M11 21q9 4 18 0v5q-9 4-18 0z" fill="#a8432f" />
        <path d="M13 24l3 2 4-2 4 2 3-2" fill="none" stroke="#fff3d6" strokeWidth="1.4" />
        <path d="M14 15q6-4 12 0M5 27q15 8 30 0" fill="none" stroke="#b98f42" />
      </>
    ),
  },
  baobab: {
    color: '#c39233',
    art: (
      <>
        <path d="M14 36q3-10 2-21h8q-1 11 2 21z" fill="#8a5637" />
        <path d="M18 17 9 11M22 17l9-6M20 16V8" stroke="#8a5637" strokeWidth="2.5" />
        <g fill="#315b45">
          <ellipse cx="9" cy="10" rx="7" ry="4" />
          <ellipse cx="20" cy="7" rx="8" ry="4.5" />
          <ellipse cx="31" cy="10" rx="7" ry="4" />
        </g>
      </>
    ),
  },
}

export function Pawn({ shape, small = false }: PawnProps) {
  const { color, art } = PAWNS[shape]
  return (
    <svg aria-hidden="true" className={`pawn${small ? ' pawn--small' : ''}`} viewBox="-6 -6 52 52">
      <circle cx="20" cy="20" r="24.5" fill="#fffaf0" stroke={color} strokeWidth="3" />
      {art}
    </svg>
  )
}
