import { coastMaterials } from './seascape/material'
import type { IUniform, Texture } from 'three'
import { forest } from './seascape/forest'
import { garden, lagoon } from './seascape/garden'
import { patch } from './seascape/patch'
import { reef } from './seascape/reef'
import { strait } from './seascape/strait'

const habitats = [lagoon, forest, strait, garden, reef]

// Lazy, bounded library. Static geometry and the kelp program are shared by
// all instances, including when crossing a boundary between two habitats.
export function seascapes(clock: IUniform<number>, grain: IUniform<Texture>) {
  const material = coastMaterials(clock, grain)
  function make(zone: number, variant: number) {
    const p = patch(90761 + zone * 2879 + variant * 919)
    habitats[zone](p, variant)
    p.land.shade()
    p.bed.waterline(p.land)
    const above = p.land.mesh(material(zone))
    const below = p.bed.mesh(material(zone), true)
    above.layers.enable(1)
    return { above, below, hasLand: !p.land.empty, hasBed: !p.bed.empty }
  }
  const cache: ReturnType<typeof make>[] = []
  return (zone: number, variant: number) => (cache[zone * 3 + variant] ??= make(zone, variant))
}
