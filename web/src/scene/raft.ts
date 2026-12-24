import * as T from 'three'

import { raft } from '../models/raft/starter'
import { createFlag } from '../models/raft/flag'
import { survivor } from '../models/characters/survivor'
import { characterIds } from '../models/library/catalog'
import { workTools } from '../models/tools'
import { campfire } from '../vfx/fire'
import type { Patch } from '../render/contactShadows'
import type { Person } from '../game/types'
const stations = [
  [-1.242, 0, 0.537],
  [0.8, 0, 1.53],
  [1.437, 0, -0.141],
] as const
export function createRaft(scene: T.Scene) {
  const deck = new T.Group()
  deck.position.y = 0.337
  deck.add(raft())

  scene.add(deck)
  const tools = workTools()
  const actors = characterIds.map((_, i) => survivor(i, tools))
  const people = actors.map(({ root }, i) => {
    root.position.fromArray(stations[i])
    deck.add(root)
    return root
  })
  const banner = createFlag()
  deck.add(banner)
  const animateFire = campfire(deck)
  function sync(crew: Person[]) {
    let changed = false
    actors.forEach((actor, i) => {
      const alive = !!crew[i].health
      if (actor.root.visible !== alive) changed = true
      actor.root.visible = alive
      actor.assign(crew[i].job)
    })
    return changed
  }
  function animate(t: number, day: number, patch: Patch) {
    banner.rotation.y = 0.37 + 0.15 * Math.sin(t * 3.1)
    banner.rotation.z = 0.047 * Math.sin(3 * t)

    animateFire(t, day)
    for (const actor of actors) actor.animate(t)
    for (const p of people) if (p.visible) patch(p.position.x, 0.343, p.position.z, 0.77)
    patch(0, 0.342, 0, 1.48)
    patch(0.041, 0.343, -0.91, 0.81)
    patch(1.943, 0.343, 0.884, 0.94)
    patch(-1.964, 0.343, 1.913, 0.88)
    patch(-1.25, 0.343, 1.77, 1.28)
    patch(1.86, 0.343, 1.833, 1.28)
  }
  return { deck, people, sync, animate }
}
