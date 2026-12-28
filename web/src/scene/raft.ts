import * as T from 'three'

import { raft, starterShadows } from '../models/raft/starter'
import { survivor } from '../models/characters/survivor'
import { characterIds } from '../models/library/catalog'
import { lookKey } from '../game/crew'
import type { Patch } from '../render/contactShadows'
import { entityScale } from '../render/scale'
import type { Game, Look } from '../game/types'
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

  const actors: ReturnType<typeof survivor>[] = []
  const people: T.Object3D[] = []
  const builders: ReturnType<typeof crewMotion>[] = []
  const actorTags: string[] = []

  function addActor(i: number, customLook?: Look | null, pos?: [number, number]) {
    const actor = survivor(i, customLook)
    const { root } = actor
    if (i < stations.length && !pos) root.position.fromArray(stations[i])
    else if (pos) root.position.set(pos[0], 0, pos[1])
    root.layers.enable(1)
    deck.add(root)
    actors.push(actor)
    people.push(root)
    builders.push(crewMotion(i, root))
    actorTags.push(customLook ? lookKey(customLook) : 'founder-' + i)
  }

  for (let i = 0; i < characterIds.length; i++) addActor(i)

  let shadowChanged = false
  function sync(game: Game, reset: boolean) {
    let changed = false
    // Remove extra recruited actors if the journey restarted or shrank.
    while (actors.length > game.people.length) {
      const removed = actors.pop()!
      removed.root.removeFromParent()
      people.pop()
      builders.pop()
      actorTags.pop()
      changed = true
    }
    // Dynamically spawn or refresh actors for newly recruited survivors (id >= 3).
    for (let i = 0; i < game.people.length; i++) {
      const p = game.people[i]
      const tag = p.look ? lookKey(p.look) : 'founder-' + i
      if (i >= actors.length) {
        addActor(i, p.look, p.pos)
        changed = true
      } else if (actorTags[i] !== tag) {
        const prev = actors[i].root
        const next = survivor(i, p.look)
        next.root.position.copy(prev.position)
        next.root.layers.enable(1)
        prev.removeFromParent()
        deck.add(next.root)
        actors[i] = next
        people[i] = next.root
        builders[i] = crewMotion(i, next.root)
        actorTags[i] = tag
        changed = true
      }
    }
    actors.forEach((actor, i) => {
      const visible = actor.root.visible
      if (builders[i].sync(game, reset || i >= characterIds.length && actorTags[i] === '') || actor.root.visible !== visible)
        changed = true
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
