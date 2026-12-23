export const PROPERTY_GROUP_IDS = [
  'antananarivo',
  'antsiranana',
  'fianarantsoa',
  'mahajanga',
  'toamasina',
  'toliara',
] as const

export type PropertyGroupId = (typeof PROPERTY_GROUP_IDS)[number]

export const PROPERTY_GROUPS: Record<
  PropertyGroupId,
  { name: string; buildingCost: number }
> = {
  antananarivo: { name: 'Antananarivo', buildingCost: 50_000 },
  antsiranana: { name: 'Antsiranana', buildingCost: 75_000 },
  fianarantsoa: { name: 'Fianarantsoa', buildingCost: 100_000 },
  mahajanga: { name: 'Mahajanga', buildingCost: 125_000 },
  toamasina: { name: 'Toamasina', buildingCost: 150_000 },
  toliara: { name: 'Toliara', buildingCost: 175_000 },
}

export const PROPERTY_IDS = [
  'antananarivo',
  'antsirabe',
  'miarinarivo',
  'tsiroanomandidy',
  'antsiranana',
  'nosy-be',
  'ambilobe',
  'sambava',
  'fianarantsoa',
  'ambositra',
  'manakara',
  'mahajanga',
  'maevatanana',
  'marovoay',
  'toamasina',
  'moramanga',
  'fenoarivo-atsinanana',
  'toliara',
  'morondava',
  'taolagnaro',
] as const

export type PropertyId = (typeof PROPERTY_IDS)[number]

export type PropertyDefinition = {
  name: string
  group: PropertyGroupId
  purchasePrice: number
  baseRent: number
}

export const PROPERTIES: Record<PropertyId, PropertyDefinition> = {
  antananarivo: {
    name: 'Antananarivo',
    group: 'antananarivo',
    purchasePrice: 100_000,
    baseRent: 10_000,
  },
  antsirabe: {
    name: 'Antsirabe',
    group: 'antananarivo',
    purchasePrice: 120_000,
    baseRent: 12_000,
  },
  miarinarivo: {
    name: 'Miarinarivo',
    group: 'antananarivo',
    purchasePrice: 140_000,
    baseRent: 14_000,
  },
  tsiroanomandidy: {
    name: 'Tsiroanomandidy',
    group: 'antananarivo',
    purchasePrice: 160_000,
    baseRent: 16_000,
  },
  antsiranana: {
    name: 'Antsiranana',
    group: 'antsiranana',
    purchasePrice: 180_000,
    baseRent: 18_000,
  },
  'nosy-be': {
    name: 'Nosy Be',
    group: 'antsiranana',
    purchasePrice: 200_000,
    baseRent: 20_000,
  },
  ambilobe: {
    name: 'Ambilobe',
    group: 'antsiranana',
    purchasePrice: 220_000,
    baseRent: 22_000,
  },
  sambava: {
    name: 'Sambava',
    group: 'antsiranana',
    purchasePrice: 240_000,
    baseRent: 24_000,
  },
  fianarantsoa: {
    name: 'Fianarantsoa',
    group: 'fianarantsoa',
    purchasePrice: 260_000,
    baseRent: 26_000,
  },
  ambositra: {
    name: 'Ambositra',
    group: 'fianarantsoa',
    purchasePrice: 280_000,
    baseRent: 28_000,
  },
  manakara: {
    name: 'Manakara',
    group: 'fianarantsoa',
    purchasePrice: 300_000,
    baseRent: 30_000,
  },
  mahajanga: {
    name: 'Mahajanga',
    group: 'mahajanga',
    purchasePrice: 320_000,
    baseRent: 32_000,
  },
  maevatanana: {
    name: 'Maevatanana',
    group: 'mahajanga',
    purchasePrice: 340_000,
    baseRent: 34_000,
  },
  marovoay: {
    name: 'Marovoay',
    group: 'mahajanga',
    purchasePrice: 360_000,
    baseRent: 36_000,
  },
  toamasina: {
    name: 'Toamasina',
    group: 'toamasina',
    purchasePrice: 380_000,
    baseRent: 38_000,
  },
  moramanga: {
    name: 'Moramanga',
    group: 'toamasina',
    purchasePrice: 400_000,
    baseRent: 40_000,
  },
  'fenoarivo-atsinanana': {
    name: 'Fenoarivo Atsinanana',
    group: 'toamasina',
    purchasePrice: 420_000,
    baseRent: 42_000,
  },
  toliara: {
    name: 'Toliara',
    group: 'toliara',
    purchasePrice: 440_000,
    baseRent: 44_000,
  },
  morondava: {
    name: 'Morondava',
    group: 'toliara',
    purchasePrice: 460_000,
    baseRent: 46_000,
  },
  taolagnaro: {
    name: 'Taolagnaro',
    group: 'toliara',
    purchasePrice: 480_000,
    baseRent: 48_000,
  },
}
