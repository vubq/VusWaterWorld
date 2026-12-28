import * as T from 'three'

import { raft, starterShadows } from '../models/raft/starter'
import { survivor } from '../models/characters/survivor'
import { characterIds } from '../models/library/catalog'
import type { Patch } from '../render/contactShadows'
import { entityScale } from '../render/scale'
import type { Game } from '../game/types'
import { crewMotion } from './crewMotion'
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
  const builders = people.map((root, i) => crewMotion(i, root))
  let shadowChanged = false
  function sync(game: Game, reset: boolean) {
    let changed = false
    actors.forEach((actor, i) => {
      const visible = actor.root.visible
      if (builders[i].sync(game, reset) || actor.root.visible !== visible) changed = true
    })
    return changed
  }
  function animate(
    t: number,
    _day: number,
    patch: Patch,
    phases: Float32Array,
    weather: Weather,
    speed: number,
    splash: (x: number, z: number) => void,
  ) {
    const pose = motion.sample(phases, weather.gain)
    deck.position.y = freeboard + pose.y
    deck.rotation.set(-pose.zSlope, 0, pose.xSlope)

    shadowChanged = false
    actors.forEach((actor, i) => {
      const visible = actor.root.visible
      const movement = builders[i].animate(t, speed, phases, weather.gain)
      if (visible !== actor.root.visible) shadowChanged = true
      if (!actor.root.visible) return
      actor.assign(movement.job)
      if (actor.moving(movement.moving)) shadowChanged = true
      actor.animate(t, movement.motion, movement.water, movement.action)
      if (movement.splash) splash(movement.splash.x, movement.splash.z)
    })
    for (const p of people)
      if (p.visible && !p.userData.wet) patch(p.position.x, 0.006, p.position.z, 0.77 * entityScale)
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
