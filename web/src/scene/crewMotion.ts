import * as T from 'three'
import { avoidObstacles, route } from './builder'
import { footprint } from '../game/catalog'
import type { Game, Person } from '../game/types'
import type { ConstructionMotion } from '../models/characters/motion'
import { strideLength } from '../models/characters/animation/walk'
import { driftModel } from '../models/props/drift'
import { floatOnWaves } from '../terrain/ocean/waves'

export function crewMotion(id: number, root: T.Object3D) {
  let person: Person,
    tick = -1,
    last = 0,
    elapsed = 0,
    duration = 1,
    path: T.CurvePath<T.Vector3> | undefined,
    distance = 0,
    yaw = 0.7,
    water = 0,
    goalWater = 0,
    fromWater = 0
  let site = false,
    low = false,
    working = false
  const pack = driftModel(1)
  pack.scale.setScalar(0.64)
  root.add(pack)
  const previous = new T.Vector3(),
    surface = new T.Vector3(),
    tilt = { x: 0, z: 0 }
  function sync(g: Game, reset: boolean) {
    const next = g.people[id]
    const work = g.sites.find((s) => s.worker === id)
    site = !!work
    working = site && next.working
    low = work?.kind === 0
    person = next
    root.userData.wet = person.swimming
    pack.visible = root.userData.carry = person.found != null || person.cargo.some((n) => n > 0)
    if (!reset && g.ticks === tick) return false
    const [x, z] = person.swimming ? person.water.map((v) => v / 100) : person.pos
    const dest = new T.Vector3(x, 0, z)
    let wx = x,
      wz = z
    if (!person.swimming) {
      const other = g.people.filter(
        (p) => p.health > 0 && !p.swimming && p.pos[0] === x && p.pos[1] === z,
      )
      if (other.length > 1) {
        const j = other.indexOf(person)
        dest.x += (j - (other.length - 1) / 2) * 0.31
        dest.z += j % 2 ? 0.145 : -0.145
      }
      if (work) {
        const [fw, fd] = footprint(work.kind)
        wx = T.MathUtils.clamp(x, work.x, work.x + fw - 1)
        wz = T.MathUtils.clamp(z, work.z, work.z + fd - 1)
        if (working) dest.lerp(new T.Vector3(wx, 0, wz), low ? 0.22 : 0.28)
      }
    }
    const from = root.position.clone().setY(0)
    const points =
      person.swimming || water > 0.05 ? [from, dest] : avoidObstacles([from, dest], g, { x: wx, z: wz })
    const end = points[points.length - 1]
    if (work && working) yaw = Math.atan2(wx - end.x, wz - end.z)
    duration = Math.max(1, Math.min(3, g.ticks - tick))
    tick = g.ticks
    elapsed = 0
    fromWater = water
    goalWater = Number(person.swimming)
    path = undefined
    if (reset || from.distanceTo(end) > 3.5) {
      root.position.copy(end)
      water = fromWater = goalWater
    } else if (from.distanceTo(end) > 0.005) path = route(points)
    return !!path || reset
  }
  function animate(t: number, speed: number, phases: Float32Array, gain: number) {
    const dt = Math.min(0.12, Math.max(0, t - last)) * speed
    last = t
    elapsed += dt
    const a = Math.min(1, elapsed / duration)
    water = fromWater + (goalWater - fromWater) * a * a * (3 - 2 * a)
    let walking = false
    if (path) {
      previous.copy(root.position).setY(0)
      path.getPoint(a, root.position)
      const d = root.position.distanceTo(previous)
      if (d > 0.00001) {
        yaw = Math.atan2(root.position.x - previous.x, root.position.z - previous.z)
        distance += d
        walking = true
      }
      if (a >= 1) path = undefined
    }
    root.position.y = 0
    if (water > 0) {
      floatOnWaves(root.position.x, root.position.z, phases, surface, tilt, gain)
      const deck = root.parent!
      root.position.y =
        water *
        (surface.y -
          deck.position.y +
          deck.rotation.x * root.position.z -
          deck.rotation.z * root.position.x -
          0.74 * root.scale.y)
    }
    pack.position.set(0.19, 0.55 + 0.29 * water, 0.22 - 0.55 * water)
    const motion: ConstructionMotion = {
      yaw,
      strike: 0,
      stride: walking && water < 0.3 ? distance / (strideLength * root.scale.y) : undefined,
      working,
      workCycle: (t / 2.4 + id * 0.2) % 1,
      low: low ? 1 : 0,
    }
    return {
      motion,
      water,
      moving: walking || water > 0 || working,
      job: site || working ? 5 : person.resting ? 4 : 0,
    }
  }
  return { sync, animate }
}
