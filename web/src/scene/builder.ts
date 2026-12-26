import * as T from 'three'
import type { Game, Site } from '../game/types'
import { settleTime } from './sites'
import { shortage } from '../game/sites'
import { buildSeconds } from '../models/characters/animation/build'
import { strideLength } from '../models/characters/animation/walk'

// Round corners locally within the server's tiles. Sample in units of deck
// length so the short first segment doesn't take as long as an entire tile.
function route(points: T.Vector3[]) {
  const curve = new T.CurvePath<T.Vector3>()
  let start = points[0]
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      prev = points[i - 1],
      next = points[i + 1]
    const radius = Math.min(0.17, p.distanceTo(prev) * 0.3, p.distanceTo(next) * 0.3)
    if (radius < 1e-5) continue
    const before = p.clone().lerp(prev, radius / p.distanceTo(prev))
    const after = p.clone().lerp(next, radius / p.distanceTo(next))
    curve.add(new T.LineCurve3(start, before))
    const turn = new T.QuadraticBezierCurve3(before, p, after)
    turn.arcLengthDivisions = 12
    curve.add(turn)
    start = after
  }
  curve.add(new T.LineCurve3(start, points[points.length - 1]))
  return curve
}

// Trapezoidal velocity with a short acceleration and braking interval.
function travel(u: number): number {
  const ramp = 0.13
  if (u < ramp) return (u * u) / (2 * ramp * (1 - ramp))
  if (u > 1 - ramp) return 1 - travel(1 - u)
  return (u - ramp / 2) / (1 - ramp)
}

export function builder(id: number, home: readonly [number, number, number], root: T.Object3D) {
  const base = new T.Vector3(...home)
  const behind = new T.Vector3(),
    ahead = new T.Vector3()
  let site: Site | undefined
  let outbound: T.CurvePath<T.Vector3>
  let retreat: T.CurvePath<T.Vector3> | undefined
  let distance = 0,
    duration = 1,
    elapsed = 0,
    confirmed = 0,
    cycle = 0,
    returnFrom = 0
  let blocked = false,
    workStart = -1,
    workCycle = (id * 0.31) % 1,
    last = 0,
    previousTick = -1

  function sync(game: Game, reset: boolean) {
    const next = game.sites.find((s) => s.worker === id)
    const changed =
      reset || next?.x !== site?.x || next?.z !== site?.z || next?.arrival !== site?.arrival
    if (changed) workStart = -1
    else if (next && site && next.work > site.work) workStart = last
    if (reset || !game.people[id].health) {
      root.position.copy(base)
      distance = cycle = 0
      retreat = undefined
    }
    if (changed) {
      // Keep the old route only until the worker is back at the station.
      // This also handles reassignment or cancellation during the return.
      if (!retreat && distance > 0) retreat = outbound
      returnFrom = distance
      elapsed = 0
      duration = Math.max(0.28, returnFrom / 1.85)
      if (next) {
        const points = next.route.map(([x, z]) => new T.Vector3(x, 0, z))
        const end = points[points.length - 1]
        end.lerp(new T.Vector3(next.x, 0, next.z), 0.24)
        outbound = route([base, ...points])
        duration = Math.ceil(next.route.length / 2)
        if (reset) {
          elapsed = T.MathUtils.clamp(duration - (next.arrival - game.ticks), 0, duration)
          distance = outbound.getLength() * travel(elapsed / duration)
        }
      }
    }
    if (next) {
      confirmed = duration - (next.arrival - game.ticks)
      blocked = shortage(next, game.stock) >= 0
    }
    previousTick = game.ticks
    site = next
    return changed
  }
  function animate(t: number, speed: number) {
    const step = Math.max(0, t - last)
    const dt = step * speed
    last = t
    if (!site && !retreat) return undefined
    // Catch a tick that arrived early without rewinding or teleporting the feet.
    const catchUp = site ? Math.min(1, Math.max(0, confirmed - elapsed)) : 0
    elapsed = Math.min(duration, elapsed + dt * (1 + catchUp))
    const progress = travel(elapsed / duration)
    const target = site ? outbound.getLength() : 0
    const signed = (target + returnFrom) * progress - returnFrom
    const delta = Math.abs(signed - (retreat ? -distance : distance))
    cycle = (cycle + delta / (strideLength * root.scale.x)) % 1
    distance = Math.abs(signed)
    if (signed >= 0) retreat = undefined
    if (!site && !retreat) {
      root.position.copy(base)
      return undefined
    }
    const path = retreat ?? outbound
    const length = path.getLength()
    path.getPoint(distance / length, root.position)
    const arrived = elapsed >= duration ? site : undefined
    path.getPoint(Math.max(0, (distance - 0.12) / length), behind)
    path.getPoint(Math.min(1, (distance + 0.12) / length), ahead)
    const direction = retreat ? -1 : 1
    const dx = arrived ? arrived.x - root.position.x : (ahead.x - behind.x) * direction
    const dz = arrived ? arrived.z - root.position.z : (ahead.z - behind.z) * direction
    const working = Boolean(arrived && !blocked && arrived.arrival <= previousTick)
    if (working && speed > 0) {
      const tempo = 0.65 + 0.35 * speed
      workCycle = (workCycle + (step * tempo) / buildSeconds) % 1
    }
    const phase = workStart >= 0 ? (t - workStart) / settleTime : -1
    const strike =
      arrived && phase >= 0 && phase <= 1.6
        ? Math.sin((Math.PI * Math.min(1, phase)) / 2) ** 2 * Math.min(1, (1.6 - phase) * 2)
        : 0
    return {
      yaw: Math.atan2(dx, dz),
      strike,
      stride: arrived ? undefined : cycle,
      working,
      workCycle,
      low: arrived?.kind === 0 ? 1 : 0,
    }
  }
  return { sync, animate }
}
