// Stable visual IDs. Each slot may be omitted independently.
export const wardrobe = {
  top: ['sailor', 'vest', 'jacket', 'striped', 'workshirt', 'wrapshirt'],
  bottom: ['shorts', 'cargo', 'trousers', 'breeches'],
  boots: ['sandals', 'canvas', 'deck'],
  head: ['bandana', 'straw', 'cap', 'beanie'],
  neck: ['scarf', 'compass'],
  waist: ['pouch'],
  back: ['pack'],
  wrist: ['wrap'],
} as const
export type Slot = keyof typeof wardrobe
export type Outfit = { [K in Slot]?: (typeof wardrobe)[K][number] }

export const outfits = {
  minh: {
    top: 'sailor',
    bottom: 'cargo',
    boots: 'canvas',
    head: 'bandana',
    waist: 'pouch',
    wrist: 'wrap',
  },
  an: { top: 'vest', bottom: 'shorts', boots: 'sandals', neck: 'compass', wrist: 'wrap' },
  hai: { top: 'jacket', bottom: 'trousers', boots: 'deck', head: 'straw', neck: 'scarf' },
  navigator: {
    top: 'striped',
    bottom: 'trousers',
    boots: 'canvas',
    head: 'cap',
    neck: 'scarf',
    waist: 'pouch',
  },
  scout: { top: 'vest', bottom: 'cargo', boots: 'deck', head: 'beanie', back: 'pack', wrist: 'wrap' },
} as const satisfies Record<string, Outfit>

// Free starting looks, not inventory items or an unlock table. The five older
// sample kits above still keep their original IDs and appearance.
export const starterOutfits = {
  male: { top: 'workshirt', bottom: 'breeches' },
  female: { top: 'wrapshirt', bottom: 'breeches' },
} as const satisfies Record<'male' | 'female', Outfit>

export const cloth = {
  linen: '#fff0ca',
  light: '#ffde96',
  blue: '#284362',
  ink: '#1b3048',
  teal: '#148487',
  red: '#d84932',
  leather: '#84442e',
  hide: '#a85c34',
  seam: '#522f2b',
  brass: '#f6b446',
}
