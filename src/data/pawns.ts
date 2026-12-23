export const PAWN_OPTIONS = [
  { shape: 'circle', name: 'Cercle corail' },
  { shape: 'triangle', name: 'Triangle bleu' },
  { shape: 'diamond', name: 'Losange doré' },
  { shape: 'leaf', name: 'Feuille verte' },
] as const

export type PawnShape = (typeof PAWN_OPTIONS)[number]['shape']
