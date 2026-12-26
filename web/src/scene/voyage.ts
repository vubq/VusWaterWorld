import * as T from 'three'
import type { Game } from '../game/types'
import { seascape } from '../models/props/seascape'
import type { ocean } from '../terrain/ocean/surface'
import { floatOnWaves } from '../terrain/ocean/waves'

// Linear RGB pairs for water close to the raft and in the distance.
const palette = [
  [0.002, 0.46, 0.55, 0.001, 0.143, 0.385],
  [0.012, 0.54, 0.37, 0.002, 0.158, 0.193],
  [0.047, 0.262, 0.436, 0.008, 0.057, 0.21],
  [0.114, 0.515, 0.268, 0.009, 0.194, 0.191],
  [0.039, 0.691, 0.713, 0.008, 0.235, 0.518],
]

export function createVoyage(scene: T.Scene, sea: ReturnType<typeof ocean>) {
  const models = palette.map((_, i) => seascape(i))
  const banks = Array.from({ length: 6 }, (_, i) => {
    const mesh = models[0].clone()
    mesh.rotation.order = 'XZY'
    scene.add(mesh)
    return {
      mesh,
      side: i % 2 ? 1 : -1,
      offset: i * 5,
      cell: NaN,
      angle: 0,
      scale: 1,
      shift: 0,
      lateral: 0,
      z: 5.45,
    }
  })
  const u = sea.uniforms
  let ticks = 0,
    visual = 0,
    last = 0,
    start = 0,
    from = 0,
    to = 0,
    clearance = 5.45
  function sync(g: Game, reset: boolean) {
    ticks = g.ticks
    if (reset) visual = ticks
    const v = g.voyage
    // Switch to the next boundary only when both are off camera. At a
    // crossing, start, from and to stay identical across the server tick.
    const exiting = v.elapsed >= v.duration / 2
    from = exiting ? g.zone : v.previous
    to = exiting && v.duration ? v.next : g.zone
    start = ticks - v.elapsed + (exiting ? v.duration : 0)
    u.fromShallow.value.fromArray(palette[from])
    u.fromDeep.value.fromArray(palette[from], 3)
    u.toShallow.value.fromArray(palette[to])
    u.toDeep.value.fromArray(palette[to], 3)
    clearance = 5.45
    for (const [kind, , z] of g.buildings)
      if (kind === 0) clearance = Math.max(clearance, Math.abs(z) + 3.45)
    if (reset) for (const b of banks) b.z = clearance
  }
  function advance(t: number, speed: number) {
    const dt = t - last
    last = t
    // Interpolate sparse snapshots, catching up gradually after network stalls.
    const step = dt * speed
    visual = Math.min(ticks + 1, visual + step * (1 + Math.max(0, ticks - visual) * 0.9))
    const distance = visual * 0.46
    const front = (visual - start) * 0.46
    u.passage.value = distance % 256
    u.front.value = front
    for (const b of banks) {
      // Recycle outside the visible lane, varying each patch by world position.
      const cell = Math.floor((distance + b.offset) / 30)
      if (b.cell !== cell) {
        b.cell = cell
        b.angle = (b.offset - cell * 30) * 2.317
        b.scale = 0.88 + 0.22 * Math.sin(b.angle)
        b.shift = 1.6 * Math.sin(b.angle * 1.81)
        b.lateral = 0.33 * Math.cos(b.angle * 0.76)
      }
      const x = ((distance + b.offset) % 30) - 15 + b.shift
      b.z += (clearance - b.z) * Math.min(1, step)
      const z = b.side * (b.z + b.lateral)
      const zone = x + z * 0.16 < front ? to : from
      const mesh = b.mesh
      mesh.geometry = models[zone].geometry
      mesh.scale.setScalar(b.scale * T.MathUtils.smoothstep(13 - Math.abs(x), 0, 2))
      floatOnWaves(x, z, sea.phases, mesh.position, mesh.rotation, sea.uniforms.gain.value)
      mesh.rotation.y = b.angle
    }
  }
  return { sync, advance }
}
