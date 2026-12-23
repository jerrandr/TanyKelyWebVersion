export const PAWN_OPTIONS = [
  { shape: 'zebu', name: 'Zébu' },
  { shape: 'lemur', name: 'Lémurien' },
  { shape: 'hat', name: 'Chapeau traditionnel' },
  { shape: 'baobab', name: 'Baobab' },
] as const

export type PawnShape = (typeof PAWN_OPTIONS)[number]['shape']
