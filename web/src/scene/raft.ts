import * as T from 'three'

import { raft } from '../models/raft/starter'
import { survivor } from '../models/characters/survivor'
import { characterIds } from '../models/library/catalog'
import { workTools } from '../models/tools'
import { campfire } from '../vfx/fire'
import type { Patch } from '../render/contactShadows'
import type { Game } from '../game/types'
import { builder } from './builder'
import { fishingLine } from '../models/props/fishingRod'
import { buoyancy, floatOnWaves, freeboard } from '../terrain/ocean/waves'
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
  const tackle = fishingLine()
  deck.add(tackle.line)
  const bobber = new T.Vector3(),
    end = new T.Vector3(),
    tilt = new T.Vector3()
  let castX = 3.457
  function layout(floors: Parameters<typeof motion.layout>[0]) {
    motion.layout(floors)
    castX = 3.457
    for (const [, x, z] of floors) if (z === 0 || z === -1) castX = Math.max(castX, x + 1.02)
  }
  const tools = workTools()
  const actors = characterIds.map((_, i) => survivor(i, tools))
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
    floatOnWaves(castX, -0.467, phases, bobber, tilt, weather.gain)
    bobber.y += 0.036
    tackle.move(deck.worldToLocal(end.copy(bobber)))
    const { windX, windZ } = weather

    animateFire(t, day, windX, windZ)
    shadowChanged = false
    actors.forEach((actor, i) => {
      const movement = builders[i].animate(t, speed)
      if (actor.moving(!!movement)) shadowChanged = true
      actor.animate(t, movement)
    })
    for (const p of people) if (p.visible) patch(p.position.x, 0.006, p.position.z, 0.77)
    patch(0, 0.005, 0, 1.48)
    patch(0.041, 0.006, -0.91, 0.81)
    patch(1.943, 0.006, 0.884, 0.94)
    patch(-1.964, 0.006, 1.913, 0.88)
    patch(-1.25, 0.006, 1.77, 1.28)
    patch(1.86, 0.006, 1.833, 1.28)
    return pose
  }
  return {
    deck,
    people,
    sync,
    animate,
    layout,
    bobber,
    get shadowChanged() {
      return shadowChanged
    },
  }
}
