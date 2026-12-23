export type EventCardEffect =
  | { type: 'credit'; amount: number }
  | { type: 'debit'; amount: number }
  | { type: 'repair'; amountPerLevel: number }
  | { type: 'return-to-start' }
  | { type: 'move-to'; destination: number; resolveLanding: boolean }
  | { type: 'move-backward'; spaces: number }

export const EVENT_CARD_IDS = [
  'good-harvest',
  'busy-market',
  'village-contribution',
  'repairs',
  'return-to-start',
  'road-to-antsirabe',
  'well-deserved-rest',
  'detour',
] as const

export type EventCardId = (typeof EVENT_CARD_IDS)[number]

export type EventCardDefinition = {
  name: string
  effect: EventCardEffect
}

export const EVENT_CARDS: Record<EventCardId, EventCardDefinition> = {
  'good-harvest': {
    name: 'Bonne récolte',
    effect: { type: 'credit', amount: 100_000 },
  },
  'busy-market': {
    name: 'Marché animé',
    effect: { type: 'credit', amount: 50_000 },
  },
  'village-contribution': {
    name: 'Contribution au village',
    effect: { type: 'debit', amount: 50_000 },
  },
  repairs: {
    name: 'Réparations',
    effect: { type: 'repair', amountPerLevel: 25_000 },
  },
  'return-to-start': {
    name: 'Retour au Départ',
    effect: { type: 'return-to-start' },
  },
  'road-to-antsirabe': {
    name: 'Route vers Antsirabe',
    effect: { type: 'move-to', destination: 2, resolveLanding: true },
  },
  'well-deserved-rest': {
    name: 'Repos bien mérité',
    effect: { type: 'move-to', destination: 16, resolveLanding: false },
  },
  detour: {
    name: 'Détour',
    effect: { type: 'move-backward', spaces: 3 },
  },
}
