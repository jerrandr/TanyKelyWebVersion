import type { PropertyId } from './properties'

export type BoardSpace =
  | { index: number; kind: 'start'; name: string }
  | { index: number; kind: 'halt'; name: string }
  | { index: number; kind: 'rest'; name: string }
  | { index: number; kind: 'event-corner'; name: string }
  | { index: number; kind: 'property'; propertyId: PropertyId; name: string }
  | { index: number; kind: 'event'; name: string }
  | { index: number; kind: 'tax'; name: string; amount: number }

export const BOARD: readonly BoardSpace[] = [
  { index: 0, kind: 'start', name: 'Départ' },
  {
    index: 1,
    kind: 'property',
    propertyId: 'antananarivo',
    name: 'Antananarivo',
  },
  { index: 2, kind: 'property', propertyId: 'antsirabe', name: 'Antsirabe' },
  { index: 3, kind: 'event', name: 'Événement' },
  {
    index: 4,
    kind: 'property',
    propertyId: 'miarinarivo',
    name: 'Miarinarivo',
  },
  {
    index: 5,
    kind: 'property',
    propertyId: 'tsiroanomandidy',
    name: 'Tsiroanomandidy',
  },
  { index: 6, kind: 'tax', name: 'Taxe de marché', amount: 50_000 },
  {
    index: 7,
    kind: 'property',
    propertyId: 'antsiranana',
    name: 'Antsiranana',
  },
  { index: 8, kind: 'halt', name: 'Halte' },
  { index: 9, kind: 'property', propertyId: 'nosy-be', name: 'Nosy Be' },
  { index: 10, kind: 'property', propertyId: 'ambilobe', name: 'Ambilobe' },
  { index: 11, kind: 'event', name: 'Événement' },
  { index: 12, kind: 'property', propertyId: 'sambava', name: 'Sambava' },
  {
    index: 13,
    kind: 'property',
    propertyId: 'fianarantsoa',
    name: 'Fianarantsoa',
  },
  { index: 14, kind: 'property', propertyId: 'ambositra', name: 'Ambositra' },
  {
    index: 15,
    kind: 'tax',
    name: 'Contribution locale',
    amount: 100_000,
  },
  { index: 16, kind: 'rest', name: 'Repos' },
  { index: 17, kind: 'property', propertyId: 'manakara', name: 'Manakara' },
  { index: 18, kind: 'property', propertyId: 'mahajanga', name: 'Mahajanga' },
  {
    index: 19,
    kind: 'property',
    propertyId: 'maevatanana',
    name: 'Maevatanana',
  },
  { index: 20, kind: 'event', name: 'Événement' },
  { index: 21, kind: 'property', propertyId: 'marovoay', name: 'Marovoay' },
  { index: 22, kind: 'property', propertyId: 'toamasina', name: 'Toamasina' },
  { index: 23, kind: 'property', propertyId: 'moramanga', name: 'Moramanga' },
  {
    index: 24,
    kind: 'event-corner',
    name: 'Invitation au voyage',
  },
  { index: 25, kind: 'event', name: 'Événement' },
  {
    index: 26,
    kind: 'property',
    propertyId: 'fenoarivo-atsinanana',
    name: 'Fenoarivo Atsinanana',
  },
  { index: 27, kind: 'property', propertyId: 'toliara', name: 'Toliara' },
  {
    index: 28,
    kind: 'property',
    propertyId: 'morondava',
    name: 'Morondava',
  },
  {
    index: 29,
    kind: 'property',
    propertyId: 'taolagnaro',
    name: 'Taolagnaro',
  },
  { index: 30, kind: 'event', name: 'Événement' },
  { index: 31, kind: 'event', name: 'Événement' },
]
