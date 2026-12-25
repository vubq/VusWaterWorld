import type { Appearance, Shape } from './appearance'
import type { Sculpt } from './sculpt'
import { type Outfit, type Slot, wardrobe } from './wardrobe/catalog'
import { top } from './wardrobe/tops'
import { bottom } from './wardrobe/bottoms'
import { boots } from './wardrobe/footwear'
import { head } from './wardrobe/hats'
import { back, neck, waist, wrist } from './wardrobe/accessories'

export type Garment = (m: Sculpt, b: Shape, o: Outfit, a: Appearance) => void
const draw: Record<Slot, Garment> = { top, bottom, boots, head, neck, back, waist, wrist }
const slots = Object.keys(wardrobe) as Slot[]

export function clothes(
  part: (name: string, build: (m: Sculpt) => void) => void,
  a: Appearance,
  b: Shape,
  o: Outfit,
) {
  for (const slot of slots) {
    if (o[slot]) part(`Wear_${slot}_${o[slot]}`, (m) => draw[slot](m, b, o, a))
  }
}
