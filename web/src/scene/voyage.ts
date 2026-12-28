import * as T from 'three'
import type { Game } from '../game/types'
import { seascapes } from '../models/props/seascape'
import { bankSlots as count, type ocean } from '../terrain/ocean/surface'

// Shallow and deep linear RGB, then clarity, ripple strength and shoal tint.
const palette = [
  [0.018, 0.367, 0.415, 0.006, 0.103, 0.242, 0.83, 0.83, 0.23],
  [0.022, 0.335, 0.256, 0.002, 0.077, 0.091, 0.76, 0.67, 0.56],
  [0.055, 0.233, 0.353, 0.012, 0.05, 0.124, 0.85, 1.09, 0.27],
  [0.092, 0.436, 0.247, 0.004, 0.13, 0.138, 0.79, 0.86, 0.48],
  [0.064, 0.586, 0.566, 0.012, 0.186, 0.37, 0.96, 0.74, 0.63],
]
// Terrain starts outside the two reserved lanes. The outermost salvage
// center is at most 2.57 cells past the deck, plus its radius and swell.
const margin = 4.66
const inner = 2 + margin
const coverage = [0, 0.95, 0.72, 0.93, 0.89]
const draft = [0, 0.21, 0.23, 0.14, 0.14]
const washRadius = [0, 0.77, 0.55, 1.07, 1.07]
const spacing = 5.62
const span = spacing * count
// Heavy wooden raft speed through anchored coastal landmarks (tiles per tick).
// Keeps seabed, rooted trees and surface current physically locked together.
const driftRate = 0.39
const surfaceRatio = 0.9

// Use world coordinates for placement so a reload or a change in speed
// cannot rearrange terrain. All offsets stay constant as a patch passes by.
function noise(key: number) {
  const n = Math.sin(key * 73.273 + 2.15) * 43758.5453
  return n - Math.floor(n)
}

// At cell entry, measure the rotated silhouette once. This is tighter than
// a bounding sphere for tall trees and for the long diagonal pipe sections.
function inlandReach(mesh: T.Mesh, side: number) {
  const v = mesh.geometry.getAttribute('position')
  const sin = Math.sin(mesh.rotation.y) * side,
    cos = Math.cos(mesh.rotation.y) * side
  let reach = 0
  for (let i = 0; i < v.count; i++) reach = Math.max(reach, v.getX(i) * sin - v.getZ(i) * cos)
  return reach * mesh.scale.x
}

export function createVoyage(
  scene: T.Scene,
  underwater: T.Scene,
  sea: ReturnType<typeof ocean>,
  camera?: T.OrthographicCamera,
) {
  const u = sea.uniforms
  // Deep sloping shoals have very loose bounding spheres. Test their local
  // boxes against the underwater camera before submitting the refracted pass.
  const clip = new T.Matrix4(),
    objectClip = new T.Matrix4()
  const frustum = new T.Frustum()
  const model = seascapes(u.time, u.detail)
  const empty = model(0, 1)
  const banks = Array.from({ length: count * 4 }, (_, i) => {
    const row = Math.floor(i / count)
    const side = row % 2 === 0 ? 1 : -1
    const near = row < 2
    const above = empty.above.clone()
    const below = empty.below.clone()
    scene.add(above)
    underwater.add(below)
    return {
      above,
      below,
      side,
      near,
      row,
      offset: ((i % count) + row * 0.31) * spacing,
      cell: NaN,
      zone: -1,
      variant: 0,
      angle: 0,
      scale: 1,
      shift: 0,
      exposure: 0,
      sink: 0,
      lateral: 0,
      inset: 0,
      contact: near ? u.banks.value[i] : undefined,
      z: 0,
      hasLand: false,
      hasBed: false,
    }
  })
  let ticks = 0,
    visual = 0,
    last = 0,
    start = 0,
    from = 0,
    to = 0,
    surfaceTravel = 0,
    headway = 0,
    distance = 0
  const clearance = [0, 0]
  function sync(g: Game, reset: boolean) {
    ticks = g.ticks
    if (reset) {
      visual = ticks
      distance = visual * driftRate
      surfaceTravel = distance * surfaceRatio
      headway = 1
    }
    const v = g.voyage
    const exiting = v.elapsed >= v.duration / 2
    from = exiting ? g.zone : v.previous
    to = exiting && v.duration ? v.next : g.zone
    start = ticks - v.elapsed + (exiting ? v.duration : 0)
    u.fromShallow.value.fromArray(palette[from])
    u.fromDeep.value.fromArray(palette[from], 3)
    u.fromOptics.value.fromArray(palette[from], 6)
    u.toShallow.value.fromArray(palette[to])
    u.toDeep.value.fromArray(palette[to], 3)
    u.toOptics.value.fromArray(palette[to], 6)
    // Reserve the salvage and swimming lane on each side independently.
    clearance.fill(inner)
    for (const [kind, , z] of g.buildings) {
      const side = z < 0 ? 1 : 0
      if (kind === 0) clearance[side] = Math.max(clearance[side], Math.abs(z) + margin)
    }
    if (reset) for (const b of banks) b.z = clearance[b.row % 2]
  }
  function advance(t: number, speed: number) {
    const dt = Math.max(0, t - last)
    last = t
    const step = dt * speed
    const prevVisual = visual
    // Ease through the 200 ms polling jitter instead of halting at every tick.
    // Bound extrapolation when the server is late. Never rewind on a speed change.
    const correction = T.MathUtils.clamp((ticks + 0.5 - visual) * 0.26, -0.28, 0.9)
    // Ease towards a finite prediction horizon during a missed poll.
    // Hitting a hard ceiling used to freeze the entire drift between replies.
    const headroom = T.MathUtils.clamp((ticks + 2.5 - visual) / 1.25, 0, 1)
    visual += Math.min(step * (1 + correction), 1.25) * headroom
    const dVisual = Math.max(0, visual - prevVisual)
    distance = visual * driftRate
    const front = (visual - start) * driftRate
    // Water surface streams past the hull in lockstep with voyage progress,
    // leaving only soft ambient wind ripples when paused.
    surfaceTravel += dVisual * driftRate * surfaceRatio + dt * (speed > 0 ? 0.035 : 0.025)
    const targetHeadway = dVisual > 0 ? Math.min(1.9, 0.72 + 0.36 * speed) : 0
    headway += (targetHeadway - headway) * Math.min(1, dt * 3.5)
    u.passage.value = distance % 256
    u.waterPassage.value = surfaceTravel % 256
    u.headway.value = headway
    u.front.value = front
    if (camera) clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    // Recycle only at the far end of the visible corridor. World coordinates,
    // variant selection and travel speed stay fixed when the player pans.
    const centerX = u.waterCenter?.value.x ?? 0
    for (const b of banks) {
      const cell = Math.floor((distance + b.offset - centerX) / span)
      if (b.cell !== cell) {
        b.cell = cell
        const seed = b.offset - cell * span + b.row * 332
        // Alternate shapes within a stretch while keeping the same world seed.
        const index = Math.round(b.offset / spacing) - cell * count
        const stretch = Math.floor(index / 3)
        b.variant = (index - 3 * stretch + Math.floor(noise(stretch + b.row * 23) * 3)) % 3
        b.exposure = noise(seed + 0.5)
        b.angle = (b.side < 0 ? Math.PI : 0) + (noise(seed + 2) - 0.5) * 1.04
        b.scale = (b.near ? 0.65 : 0.71) + noise(seed + 3) * (b.near ? 0.32 : 0.57)
        b.shift = 2.32 * (noise(seed + 4) - 0.5)
        b.lateral = b.near ? noise(seed + 5) * 0.96 : 4.25 + noise(seed + 5) * 2.6
        b.zone = -1
      }
      const x = distance + b.offset - cell * span - span / 2 + b.shift
      b.z += (clearance[b.row % 2] - b.z) * Math.min(1, step)
      // Compare stationary coordinates instead of subtracting two animated
      // floats every frame. A tree cannot switch species as it drifts by.
      const worldX = b.offset - cell * span - span / 2 + b.shift
      const zone = worldX + b.side * (inner + b.lateral) * 0.16 < -start * driftRate ? to : from
      const { above, below } = b
      if (zone !== b.zone) {
        b.zone = zone
        const shape = model(zone, b.variant)
        above.geometry = shape.above.geometry
        above.material = shape.above.material
        below.geometry = shape.below.geometry
        below.material = shape.below.material
        b.hasBed = shape.hasBed
        // Between landmarks the bed continues under uninterrupted water.
        const density = coverage[zone] * (b.near ? 1 : 0.74)
        b.hasLand = shape.hasLand && b.exposure < density
        b.sink = noise(b.offset - cell * span + 67) * draft[zone] * b.scale
        above.scale.setScalar(b.scale)
        below.scale.setScalar(b.scale)
        above.rotation.y = below.rotation.y = b.angle
        // 2.57 center + 0.45 item + space for swell and flexible kelp tips.
        b.inset =
          b.near && b.hasLand ? Math.max(0, 3.45 + inlandReach(above, b.side) - margin - b.lateral) : 0
      }
      const z = b.side * (b.z + b.lateral + b.inset)
      const fade = T.MathUtils.smoothstep(Math.abs(x - centerX), 19, 26)
      above.visible = b.hasLand && fade < 1
      below.visible = b.hasBed && fade < 1
      above.position.set(x, -fade * 4 - b.sink, z)
      below.position.set(x, -fade * 4 - (b.hasLand ? b.sink : 0.52), z)
      if (camera && below.visible && below.geometry.boundingBox) {
        below.updateMatrix()
        frustum.setFromProjectionMatrix(objectClip.multiplyMatrices(clip, below.matrix))
        below.visible = frustum.intersectsBox(below.geometry.boundingBox)
      }
      b.contact?.set(x, z, b.hasLand ? b.scale * washRadius[zone] * (1 - fade) : 0)
    }
  }
  return {
    sync,
    advance,
    get visualTick() {
      return visual
    },
    get distance() {
      return distance
    },
    get waterTravel() {
      return surfaceTravel
    },
  }
}
