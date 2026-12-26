import * as T from 'three'

import { raft, starterShadows } from '../models/raft/starter'
import { survivor } from '../models/characters/survivor'
import { characterIds } from '../models/library/catalog'
import { campfire } from '../vfx/fire'
import type { Patch } from '../render/contactShadows'
import { entityScale } from '../render/scale'
import type { Game } from '../game/types'
import { builder } from './builder'
import { buoyancy, freeboard } from '../terrain/ocean/waves'
import type { Weather } from './weather'
const stations = [
  [-1.242, 0, 0.537],
  [0.8, 0, 1.53],
  [1.437, 0, -0.141],
] as const
export function createRaft(scene: T.Scene) {
  const deck = new T.Group()
  const motion = buoyancy()
  deck.add(raft())

  scene.add(deck)
  const actors = characterIds.map((_, i) => survivor(i))
  const people = actors.map(({ root }, i) => {
    root.position.fromArray(stations[i])
    root.layers.enable(1)
    deck.add(root)
    return root
  })
  const builders = people.map((root, i) => builder(i, stations[i], root))
  const animateFire = campfire(deck)
  let shadowChanged = false
  function sync(game: Game, reset: boolean) {
    const crew = game.people
    let changed = false
    actors.forEach((actor, i) => {
      const alive = !!crew[i].health
      if (actor.root.visible !== alive) changed = true
      actor.root.visible = alive
      if (builders[i].sync(game, reset)) changed = true
      const active = game.sites.some((site) => site.worker === i)
      actor.assign(active ? 5 : crew[i].job)
    })
    return changed
  }
  function animate(
    t: number,
    day: number,
    patch: Patch,
    phases: Float32Array,
    weather: Weather,
    speed: number,
  ) {
    const pose = motion.sample(phases, weather.gain)
    deck.position.y = freeboard + pose.y
    deck.rotation.set(-pose.zSlope, 0, pose.xSlope)
    const { windX, windZ } = weather

    animateFire(t, day, windX, windZ)
    shadowChanged = false
    actors.forEach((actor, i) => {
      const movement = builders[i].animate(t, speed)
      if (actor.moving(!!movement)) shadowChanged = true
      actor.animate(t, movement)
    })
    for (const p of people) if (p.visible) patch(p.position.x, 0.006, p.position.z, 0.77 * entityScale)
    for (const [x, y, z, size] of starterShadows) patch(x, y, z, size)
    return pose
  }
  return {
    deck,
    people,
    sync,
    animate,
    layout: motion.layout,
    get shadowChanged() {
      return shadowChanged
    },
  }
}
