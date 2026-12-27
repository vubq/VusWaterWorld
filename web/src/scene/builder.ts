import { hasCell } from '../game/catalog'
import * as T from 'three'
import type { Game, Site } from '../game/types'
import { settleTime } from './sites'
import { shortage } from '../game/sites'
import { buildSeconds } from '../models/characters/animation/build'
import { strideLength } from '../models/characters/animation/walk'
import { facilityBox, starterObstacles, type ObstacleBox } from '../models/raft/starter'

const bodyRadius = 0.14
// The rounded 90° turn cuts the corner by up to 0.035 tiles.
const cornerPad = bodyRadius + 0.05

function deckChecker(game: Game) {
  const extensions = new Set(
    game.buildings.filter(([kind]) => kind === 0).map(([, x, z]) => x + ',' + z),
  )
  const hasCell = (gx: number, gz: number) =>
    Math.max(Math.abs(gx), Math.abs(gz)) <= 2 || extensions.has(gx + ',' + gz)
  return (x: number, z: number, margin = 0.05) =>
    hasCell(Math.round(x - margin), Math.round(z - margin)) &&
    hasCell(Math.round(x + margin), Math.round(z - margin)) &&
    hasCell(Math.round(x - margin), Math.round(z + margin)) &&
    hasCell(Math.round(x + margin), Math.round(z + margin))
}

function activeObstacles(game: Game): ObstacleBox[] {
  const boxes: ObstacleBox[] = [...starterObstacles]
  for (const [kind, x, z] of game.buildings) {
    const box = facilityBox(kind, x, z, hasCell(game.turned, x, z))
    if (box) boxes.push(box)
  }
  for (const s of game.sites) {
    const box = facilityBox(s.kind, s.x, s.z, s.turned)
    if (box) boxes.push(box)
  }
  return boxes
}

function inside(x: number, z: number, box: ObstacleBox, pad: number) {
  return Math.abs(x - box.cx) < box.hx + pad && Math.abs(z - box.cz) < box.hz + pad
}

function segmentHit(a: T.Vector3, b: T.Vector3, box: ObstacleBox, pad: number): number | undefined {
  const minX = box.cx - box.hx - pad,
    maxX = box.cx + box.hx + pad
  const minZ = box.cz - box.hz - pad,
    maxZ = box.cz + box.hz + pad
  const dx = b.x - a.x,
    dz = b.z - a.z
  let t0 = 0,
    t1 = 1
  for (const [p, d, lo, hi] of [
    [a.x, dx, minX, maxX],
    [a.z, dz, minZ, maxZ],
  ] as const) {
    if (Math.abs(d) < 1e-7) {
      if (p <= lo || p >= hi) return undefined
    } else {
      let s0 = (lo - p) / d,
        s1 = (hi - p) / d
      if (s0 > s1) [s0, s1] = [s1, s0]
      t0 = Math.max(t0, s0)
      t1 = Math.min(t1, s1)
      if (t0 >= t1 - 1e-4) return undefined
    }
  }
  return t1 > 1e-4 && t0 < 1 - 1e-4 ? t0 : undefined
}

// A fallback server step can reference one of the four plot tiles. Route
// through its outer corner, so consecutive steps stay on the same side of
// the building even when there is no adjacent strip of open floor.
function rimPoint(point: T.Vector3, box: ObstacleBox) {
  point.x = box.cx + (point.x < box.cx ? -1 : 1) * (box.hx + cornerPad)
  point.z = box.cz + (point.z < box.cz ? -1 : 1) * (box.hz + cornerPad)
}
export function clearLanding(point: T.Vector3, game: Game) {
  if (!Array.isArray(game.buildings)) return
  for (const box of activeObstacles(game)) {
    if (box.rim && inside(point.x, point.z, box, bodyRadius)) rimPoint(point, box)
  }
}

function pushOutside(
  point: T.Vector3,
  boxes: readonly ObstacleBox[],
  onDeck: (x: number, z: number, margin?: number) => boolean,
  toward?: T.Vector3,
) {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false
    for (const box of boxes) {
      if (!inside(point.x, point.z, box, bodyRadius)) continue
      if (box.rim) {
        rimPoint(point, box)
        continue
      }
      for (const pad of [bodyRadius + 0.015, 0.105, 0.05]) {
        const candidates: [number, number][] = [
          [box.cx - box.hx - pad, point.z],
          [box.cx + box.hx + pad, point.z],
          [point.x, box.cz - box.hz - pad],
          [point.x, box.cz + box.hz + pad],
        ]
        let best: [number, number] | undefined
        let bestScore = Infinity
        for (const [qx, qz] of candidates) {
          if (!onDeck(qx, qz, 0.05)) continue
          const hitOther = boxes.some((o) => o !== box && inside(qx, qz, o, pad * 0.85))
          const d = Math.hypot(qx - point.x, qz - point.z)
          const bias = toward ? Math.hypot(qx - toward.x, qz - toward.z) * 0.15 : 0
          const score = d + bias + (hitOther ? 4 : 0)
          if (score < bestScore) {
            bestScore = score
            best = [qx, qz]
          }
        }
        if (best) {
          point.set(best[0], 0, best[1])
          moved = true
          break
        }
      }
    }
    if (!moved) break
  }
}

function skirtSegment(
  a: T.Vector3,
  b: T.Vector3,
  box: ObstacleBox,
  boxes: readonly ObstacleBox[],
  onDeck: (x: number, z: number, margin?: number) => boolean,
): T.Vector3[] | undefined {
  const alongX = Math.abs(b.x - a.x) >= Math.abs(b.z - a.z)
  for (const pad of box.rim ? [cornerPad] : [bodyRadius + 0.015, 0.105, 0.06]) {
    let best: T.Vector3[] | undefined
    let bestScore = Infinity
    for (const sign of [-1, 1]) {
      const corners: T.Vector3[] = []
      if (alongX) {
        const sideZ = box.cz + sign * (box.hz + pad)
        const dir = Math.sign(b.x - a.x) || 1
        const x1 = box.cx - dir * (box.hx + pad)
        const x2 = box.cx + dir * (box.hx + pad)
        if ((x1 - a.x) * dir > 0.04) corners.push(new T.Vector3(x1, 0, sideZ))
        else corners.push(new T.Vector3(a.x, 0, sideZ))
        if ((b.x - x2) * dir > 0.04) corners.push(new T.Vector3(x2, 0, sideZ))
        else corners.push(new T.Vector3(b.x, 0, sideZ))
      } else {
        const sideX = box.cx + sign * (box.hx + pad)
        const dir = Math.sign(b.z - a.z) || 1
        const z1 = box.cz - dir * (box.hz + pad)
        const z2 = box.cz + dir * (box.hz + pad)
        if ((z1 - a.z) * dir > 0.04) corners.push(new T.Vector3(sideX, 0, z1))
        else corners.push(new T.Vector3(sideX, 0, a.z))
        if ((b.z - z2) * dir > 0.04) corners.push(new T.Vector3(sideX, 0, z2))
        else corners.push(new T.Vector3(sideX, 0, b.z))
      }
      if (!corners.every((c) => onDeck(c.x, c.z, 0.05))) continue
      const chain = [a, ...corners, b]
      let length = 0
      let penalty = 0
      for (let i = 0; i < chain.length - 1; i++) {
        length += chain[i].distanceTo(chain[i + 1])
        const midX = (chain[i].x + chain[i + 1].x) / 2
        const midZ = (chain[i].z + chain[i + 1].z) / 2
        if (!onDeck(midX, midZ, 0.04)) penalty += 10
        for (const other of boxes) {
          if (other !== box && segmentHit(chain[i], chain[i + 1], other, pad * 0.85) !== undefined)
            penalty += 3
        }
      }
      if (length + penalty < bestScore) {
        bestScore = length + penalty
        best = corners
      }
    }
    if (best) return best
  }
  return undefined
}

export function avoidObstacles(
  raw: T.Vector3[],
  game: Game,
  target: Pick<Site, 'x' | 'z'>,
): T.Vector3[] {
  if (!Array.isArray(game.buildings)) return raw
  const onDeck = deckChecker(game)
  const boxes = activeObstacles(game)
  const pts = raw.map((p) => p.clone())
  // A depot can be planned around someone already standing on deck.
  for (const box of boxes) {
    if (box.rim && inside(pts[0].x, pts[0].z, box, bodyRadius)) rimPoint(pts[0], box)
  }
  // Remove redundant step back to the center of the worker's own starting tile.
  if (pts.length >= 3 && Math.abs(pts[0].x - pts[1].x) < 0.5 && Math.abs(pts[0].z - pts[1].z) < 0.5) {
    const midX = (pts[0].x + pts[2].x) / 2,
      midZ = (pts[0].z + pts[2].z) / 2
    if (
      onDeck(midX, midZ, 0.05) &&
      !boxes.some((b) => segmentHit(pts[0], pts[2], b, bodyRadius) !== undefined)
    ) {
      pts.splice(1, 1)
    }
  }
  // Keep every waypoint (including the final build spot) outside obstacle footprints.
  const sitePos = new T.Vector3(target.x, 0, target.z)
  for (let i = 1; i < pts.length; i++) {
    pushOutside(pts[i], boxes, onDeck, i === pts.length - 1 ? sitePos : undefined)
  }
  // Skirt cleanly around any obstacle crossed by a fallback bridge segment.
  let current = pts
  for (let pass = 0; pass < 2; pass++) {
    const next: T.Vector3[] = [current[0]]
    let changed = false
    for (let i = 0; i < current.length - 1; i++) {
      const a = current[i],
        b = current[i + 1]
      let hitBox: ObstacleBox | undefined
      let hitT = Infinity
      for (const box of boxes) {
        const t = segmentHit(a, b, box, bodyRadius)
        if (t !== undefined && t < hitT) {
          hitT = t
          hitBox = box
        }
      }
      if (hitBox) {
        const corners = skirtSegment(a, b, hitBox, boxes, onDeck)
        if (corners) {
          for (const c of corners) if (c.distanceTo(next[next.length - 1]) > 0.02) next.push(c)
          changed = true
        }
      }
      if (b.distanceTo(next[next.length - 1]) > 0.02) next.push(b)
    }
    current = next
    if (!changed) break
  }
  return current
}

// Round corners locally within the server's tiles. Sample in units of deck
// length so the short first segment doesn't take as long as an entire tile.
export function route(points: T.Vector3[]) {
  const curve = new T.CurvePath<T.Vector3>()
  let start = points[0]
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      prev = points[i - 1],
      next = points[i + 1]
    const radius = Math.min(0.14, p.distanceTo(prev) * 0.3, p.distanceTo(next) * 0.3)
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
        // Stand close enough to reach a compact facility without stepping into its rigging.
        end.lerp(new T.Vector3(next.x, 0, next.z), next.kind === 0 ? 0.24 : 0.4)
        outbound = route(avoidObstacles([base, ...points], game, next))
        duration = Math.ceil(next.route.length / 2)
        if (reset) {
          elapsed = T.MathUtils.clamp(duration - (next.arrival - game.ticks), 0, duration)
          distance = outbound.getLength() * travel(elapsed / duration)
        }
      }
    }
    if (next) {
      confirmed = duration - (next.arrival - game.ticks)
      blocked =
        shortage(
          next,
          [...game.stock, ...(game.extra ?? [])].map((v, i) => v + (next.supplied?.[i] ?? 0)),
        ) >= 0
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
