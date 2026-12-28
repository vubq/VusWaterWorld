import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import {
  bambooSkin,
  driftwood,
  endGrain,
  hemp,
  iron,
  metal,
  sailcloth,
  wood,
} from '../construction/timber'
import { coastMaterials } from '../props/seascape/material'
import { offset, patch, tau, type Patch } from '../props/seascape/patch'

// Two drifting sea-encounter dioramas matching the game's two art pillars:
// 0 · Mảnh bè trôi — High-Craft Stylized Low-Poly Diorama sharing the Session 114 1024×1024
//     timber.ts atlas (salvaged ship planks, smooth 18-sided wet driftwood floaters with split
//     end-grain caps, 3-ply twisted hemp bindings, stitched maritime sailcloth pennant & iron-banded crate).
// 1 · Đảo nổi nhỏ — Stylized Semi-Realistic Session 71 coastal islet built with Surface +
//     coastMaterials (dual-layer emergent + refracted underwater shoal & stilt roots, stratified
//     mossy coastal rocks, damp tidal shoreline, warm sand clearing, and backlit wind-swaying
//     botanical mangrove leaf sprays).

export interface CastawayCraft {
  above: T.Group
  below?: T.Group
}

const plankPalette = ['#c8a37a', '#d5b791', '#ad8663', '#c69e74', '#be9f80', '#a77b57', '#cfb089']

// ---------------------------------------------------------------------------
// 0 · Mảnh bè trôi (Session 114 raft/tent/station timber craft)
// ---------------------------------------------------------------------------
function addFloatLog(m: Model, cx: number, cy: number, cz: number, length: number, radius: number) {
  const sides = 18
  const half = length / 2
  const capLen = 0.032
  const topCol = new T.Color('#8e6a4e')
  const midCol = new T.Color('#5e4638')
  const wetCol = new T.Color('#343d3e')
  const tmp = new T.Color()
  const ringColor = (sinA: number) => {
    if (sinA >= 0) tmp.copy(midCol).lerp(topCol, Math.pow(sinA, 0.78))
    else tmp.copy(midCol).lerp(wetCol, Math.pow(-sinA, 0.72))
    return '#' + tmp.getHexString()
  }
  const start = m.vertexCount
  for (let k = 0; k < sides; k++) {
    const a0 = (k / sides) * tau
    const a1 = ((k + 1) / sides) * tau
    const s0 = Math.sin(a0),
      c0 = Math.cos(a0)
    const s1 = Math.sin(a1),
      c1 = Math.cos(a1)
    const n0: Point = [0, s0, c0]
    const n1: Point = [0, s1, c1]
    const col = ringColor(Math.sin((a0 + a1) / 2))
    const p0a: Point = [cx - half, cy + s0 * radius, cz + c0 * radius]
    const p0b: Point = [cx - half, cy + s1 * radius, cz + c1 * radius]
    const p1a: Point = [cx + half, cy + s0 * radius, cz + c0 * radius]
    const p1b: Point = [cx + half, cy + s1 * radius, cz + c1 * radius]
    m.tri(col, p0b, p0a, p1a, n1, n0, n0)
    m.tri(col, p0b, p1a, p1b, n1, n0, n1)
  }
  driftwood(m, start, (x, py, pz) => [
    0.08 + 0.9 * ((x - (cx - half)) / Math.max(0.1, length)),
    0.5 + (0.46 * Math.atan2(py - cy, pz - cz)) / Math.PI,
  ])

  // Axe-beveled bark shoulders + concentric split end-grain rings at both log tips.
  for (const dir of [-1, 1] as const) {
    const tipX = cx + dir * half
    const bevelStart = m.vertexCount
    const cyl = new T.CylinderGeometry(radius * 0.84, radius, capLen, sides, 1, true)
    m.add(cyl, '#5c4438', [tipX + dir * (capLen / 2), cy, cz], [1, 1, 1], [0, 0, -dir * (Math.PI / 2)])
    cyl.dispose()
    driftwood(m, bevelStart, (x, py, pz) => [
      Math.abs(x - tipX) / capLen,
      0.5 + Math.atan2(py - cy, pz - cz) / tau,
    ])
    m.shade(bevelStart, (_x, py) => (py < cy - 0.02 ? 0.7 : 1))

    const endStart = m.vertexCount
    const disc = new T.CircleGeometry(radius * 0.84, sides)
    m.add(disc, '#be966a', [tipX + dir * capLen, cy, cz], [1, 1, 1], [0, dir * (Math.PI / 2), 0])
    disc.dispose()
    endGrain(m, endStart, (_x, py, pz) => [(py - cy) / (radius * 0.84), (pz - cz) / (radius * 0.84)])
    m.shade(endStart, (_x, py) => 0.76 + 0.24 * ((py - cy + radius) / (radius * 2)))
  }
}

function addRopeBand(m: Model, x: number, cy: number, cz: number, radius: number) {
  const bands: readonly [number, string][] = [
    [-0.024, '#d2b68a'],
    [0, '#bba074'],
    [0.024, '#a98d63'],
  ]
  for (const [dx, color] of bands) {
    const start = m.vertexCount
    const g = new T.CylinderGeometry(radius + 0.012, radius + 0.012, 0.018, 16, 1, true)
    m.add(g, color, [x + dx, cy, cz], [1, 1, 1], [0, 0, -Math.PI / 2])
    g.dispose()
    hemp(m, start, (px, py, pz) => [
      0.5 + (0.9 * Math.atan2(py - cy, pz - cz)) / tau,
      0.5 + (px - (x + dx)) / 0.02,
    ])
    m.shade(start, (_px, py) => (py < cy - 0.02 ? 0.68 : 1))
  }
}

function buildMakeshiftRaft(): CastawayCraft {
  const above = new T.Group()
  const m = new Model()

  // 1) Four smooth 18-sided weathered driftwood pontoon logs extending below waterline.
  const logSpecs: readonly [cx: number, cy: number, cz: number, len: number, r: number][] = [
    [-0.02, -0.06, -0.58, 1.58, 0.118],
    [0.04, -0.075, -0.2, 1.5, 0.106],
    [-0.03, -0.075, 0.2, 1.62, 0.108],
    [0.02, -0.06, 0.58, 1.46, 0.116],
  ]
  for (const [cx, cy, cz, len, r] of logSpecs) addFloatLog(m, cx, cy, cz, len, r)

  // 2) Two cross-stringer bearer beams under the planks + heavy 3-strand hemp bindings.
  for (const bx of [-0.46, 0.44]) {
    const bStart = m.vertexCount
    m.chamferBox('#75543c', [bx, 0.036, 0], [0.095, 0.052, 1.24], 0.012)
    driftwood(m, bStart, (_x, y, z) => [0.5 + z / 1.3, 0.5 + (y - 0.036) / 0.07])
    m.shade(bStart, (_x, y) => (y < 0.03 ? 0.72 : 0.96))
    for (const [, cy, cz, , r] of logSpecs) addRopeBand(m, bx, cy, cz, r)
  }

  // 3) Six uneven salvaged ship-timber deck planks with authentic cuts, bevels & double hemp ties.
  const deckZ = [-0.51, -0.305, -0.1, 0.105, 0.31, 0.51]
  const deckLen = [1.34, 1.48, 1.44, 1.52, 1.38, 1.26]
  const deckShift = [-0.04, 0.02, -0.02, 0.04, -0.03, 0.01]
  const deckYaw = [-0.014, 0.011, -0.008, 0.015, -0.012, 0.009]
  for (let i = 0; i < deckZ.length; i++) {
    const px = deckShift[i],
      pz = deckZ[i],
      len = deckLen[i],
      w = 0.186 + (i % 2) * 0.012,
      py = 0.08 + (i % 3) * 0.003
    const pStart = m.vertexCount
    m.chamferBox(plankPalette[i % plankPalette.length], [px, py, pz], [len, 0.036, w], 0.008, [
      0,
      deckYaw[i],
      0,
    ])
    wood(m, pStart, (i * 3 + 1) & 7, (x, _y, z) => [(x - (px - len / 2)) / len, 0.5 + (z - pz) / w])
    // Subtle dark wet edge patina along outer raft perimeter (matching weathering.ts).
    m.shade(pStart, (x, y, z) => {
      const edge = Math.max(Math.abs(x) / 0.78, Math.abs(z) / 0.64)
      const wet = edge > 0.78 ? 1 - (edge - 0.78) * 0.55 : 1
      return (y < py ? 0.76 : 1) * wet
    })
    // Double-cord hemp plank lashings straddling the cross-stringers.
    for (const bx of [-0.46, 0.44]) {
      if (Math.abs(bx - px) > len / 2 - 0.06) continue
      for (const offsetX of [-0.013, 0.013]) {
        const tStart = m.vertexCount
        m.chamferBox('#c4a476', [bx + offsetX, py + 0.004, pz], [0.018, 0.042, w + 0.016], 0.005, [
          0,
          deckYaw[i] * 1.4,
          0,
        ])
        hemp(m, tStart, (_x, y, z) => [0.5 + (z - pz) / (w + 0.04), 0.5 + (y - py) / 0.05])
      }
    }
  }

  // 4) Crooked lashed timber mast + bamboo yardarm + diagonal brace strut on aft-port corner.
  const mastBase: Point = [-0.46, 0.07, -0.44]
  const mastTop: Point = [-0.54, 1.18, -0.49]
  const mastStart = m.vertexCount
  m.rod('#7b5a40', mastBase, mastTop, 0.044, 12, 0.029)
  driftwood(m, mastStart, (_x, y, z) => [(y - 0.07) / 1.15, 0.5 + (z + 0.46) / 0.12])
  const mastCap = m.vertexCount
  m.cyl('#be966a', [-0.54, 1.185, -0.49], 0.028, 0.008, 10)
  endGrain(m, mastCap, (x, _y, z) => [(x + 0.54) / 0.03, (z + 0.49) / 0.03])

  const strutStart = m.vertexCount
  m.rod('#9c8958', [-0.14, 0.09, -0.5], [-0.5, 0.58, -0.46], 0.022, 8, 0.019)
  bambooSkin(m, strutStart, (x, y) => [(y - 0.09) / 0.55, 0.5 + x])

  const yardStart = m.vertexCount
  m.rod('#a79362', [-0.56, 1.05, -0.5], [-0.04, 0.99, -0.42], 0.021, 9, 0.016)
  bambooSkin(m, yardStart, (x, y) => [(x + 0.56) / 0.55, 0.5 + (y - 1.0) * 4])

  // Thick coiled hemp lashing wraps at mast base & yardarm joint.
  for (const [rx, ry, rz, rr] of [
    [-0.465, 0.14, -0.445, 0.058],
    [-0.5, 0.58, -0.46, 0.046],
    [-0.53, 1.04, -0.485, 0.042],
  ] as const) {
    const rStart = m.vertexCount
    const t = new T.TorusGeometry(rr, 0.016, 7, 14)
    m.add(t, '#c8a979', [rx, ry, rz], [1, 1, 1], [Math.PI / 2, 0, 0])
    t.dispose()
    hemp(m, rStart, (x, _y, z) => [Math.atan2(z - rz, x - rx) / tau + 0.5, 0.5])
  }

  // 5) Authentic Session 114 survivor gear props (iron-banded crate, rolled sailcloth, canteen, oar, rope coil).
  // Slatted supply crate with forged iron straps
  const crateCenter: Point = [0.44, 0.21, -0.36]
  const crateStart = m.vertexCount
  m.chamferBox('#9f7854', crateCenter, [0.3, 0.23, 0.25], 0.014, [0, 0.18, 0])
  wood(m, crateStart, 2, (x, y, z) => [0.5 + (x - 0.44) / 0.32, 0.5 + (y - 0.21 + z * 0.4) / 0.35])
  m.shade(crateStart, (_x, y) => 0.78 + 0.24 * ((y - 0.09) / 0.24))
  const strapStart = m.vertexCount
  for (const sx of [-0.1, 0.1]) {
    m.chamferBox('#494c50', [0.44 + sx * Math.cos(0.18), 0.21, -0.36 - sx * Math.sin(0.18)], [0.026, 0.242, 0.264], 0.005, [0, 0.18, 0])
  }
  iron(m, strapStart, (x, y) => [0.5 + (x - 0.44) * 2, 0.5 + (y - 0.21) * 3])

  // Rolled sun-bleached sailcloth bedroll tucked against crate
  const rollStart = m.vertexCount
  m.cyl('#e2d2b1', [0.4, 0.145, -0.14], 0.062, 0.34, 12, 0.06, [0, 0.24, Math.PI / 2])
  sailcloth(m, rollStart, (x, y, z) => [0.5 + (x - 0.4) * 2.5, 0.5 + Math.atan2(y - 0.145, z + 0.14) / tau])
  for (const s of [-0.09, 0.09]) {
    const tie = m.vertexCount
    m.cyl('#bfa073', [0.4 + s, 0.145, -0.14], 0.066, 0.018, 12, 0.066, [0, 0.24, Math.PI / 2])
    hemp(m, tie, (_x, y, z) => [0.5 + Math.atan2(y - 0.145, z + 0.14) / tau, 0.5])
  }

  // Brushed alloy canteen with oxidized cap
  const canStart = m.vertexCount
  m.cyl('#6e9cb2', [0.22, 0.165, -0.36], 0.052, 0.14, 12, 0.05)
  metal(m, canStart, (x, y, z) => [0.5 + Math.atan2(z + 0.36, x - 0.22) / tau, (y - 0.095) / 0.14])
  const capStart = m.vertexCount
  m.cyl('#c9763a', [0.22, 0.245, -0.36], 0.023, 0.028, 10)
  iron(m, capStart, (x, y) => [0.5 + x, 0.5 + y])

  // Coiled 3-ply hemp mooring rope near front-port corner
  const coilStart = m.vertexCount
  for (let k = 0; k < 2; k++) {
    const t = new T.TorusGeometry(0.088 - k * 0.02, 0.019, 7, 14)
    m.add(t, k === 0 ? '#cbb082' : '#bda073', [-0.36, 0.118 + k * 0.022, 0.42], [1, 1, 1], [Math.PI / 2, 0, 0])
    t.dispose()
  }
  hemp(m, coilStart, (x, _y, z) => [Math.atan2(z - 0.42, x + 0.36) / tau + 0.5, 0.5])

  // Hand-carved driftwood paddle resting along starboard edge
  const oarStart = m.vertexCount
  m.rod('#b79066', [-0.38, 0.125, 0.48], [0.56, 0.12, 0.34], 0.017, 9, 0.016)
  m.chamferBox('#c8a175', [0.64, 0.12, 0.325], [0.34, 0.019, 0.115], 0.006, [0, 0.15, 0])
  wood(m, oarStart, 4, (x, _y, z) => [0.5 + x * 0.7, 0.5 + z * 2])

  const bodyMesh = m.mesh()
  bodyMesh.castShadow = false
  bodyMesh.receiveShadow = true
  above.add(bodyMesh)

  // 6) Stitched sun-bleached sailcloth distress pennant with terracotta hem (animated gently in castaway.ts).
  const flagModel = new Model()
  const cols = 7,
    rows = 4
  const fw = 0.52,
    fh = 0.34
  const fStart = flagModel.vertexCount
  const cream = new T.Color('#efe0be')
  const stripe = new T.Color('#d26d44')
  const col = new T.Color()
  const pt = (u: number, v: number): Point => {
    const drop = -v * fh * (1 - 0.24 * u)
    const sag = -0.028 * Math.sin(u * Math.PI) * (0.4 + 0.6 * v)
    const billow = 0.048 * Math.sin(u * Math.PI * 1.15) * (0.35 + 0.65 * v)
    return [u * fw, drop + sag, billow]
  }
  for (let j = 0; j < rows; j++) {
    const v0 = j / rows,
      v1 = (j + 1) / rows
    for (let i = 0; i < cols; i++) {
      const u0 = i / cols,
        u1 = (i + 1) / cols
      const isBand = j === rows - 1 || (j === 1 && i >= 2)
      col.copy(isBand ? stripe : cream).multiplyScalar(0.92 + 0.08 * (1 - v0))
      const hex = '#' + col.getHexString()
      const a = pt(u0, v0),
        b = pt(u1, v0),
        c = pt(u1, v1),
        d = pt(u0, v1)
      flagModel.tri(hex, a, b, c)
      flagModel.tri(hex, a, c, d)
    }
  }
  sailcloth(flagModel, fStart, (x, y) => [x / fw, 1 + y / fh])
  const flagMesh = flagModel.mesh()
  flagMesh.position.set(-0.53, 1.03, -0.48)
  flagMesh.rotation.y = 0.16
  flagMesh.name = 'sway-flag'
  flagMesh.castShadow = false
  above.add(flagMesh)

  above.userData = { washX: 0.9, washZ: 0.78, standY: 0.1, standX: -0.02, standZ: 0.04 }
  above.traverse((node) => node.layers.enable(1))
  return { above }
}

// ---------------------------------------------------------------------------
// 1 · Đảo nổi nhỏ (Session 71 Stylized Semi-Realistic Surface + coastMaterials)
// ---------------------------------------------------------------------------
const bark = '#796550',
  wetBark = '#483c30'
const greens = ['#77964b', '#547d41', '#668c41', '#8d9d4a', '#467146']

// Exact Session 71 curved multi-vertex botanical leaf spray (matching seascape/forest.ts).
function leafSpray({ land, random }: Patch, base: Point, a: number, r: number, h: number, light: number) {
  const color = greens[Math.floor(random() * greens.length)]
  const twist = (random() - 0.5) * 1.18
  const steps = r > 0.36 ? 3 : 2
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      droop = 0.3 * r * Math.sin(Math.PI * t)
    const center = offset(base, a, r * t, h * t + droop)
    for (let j = 0; j < 3; j++) {
      const s = j - 1
      const pos = offset(center, a + Math.PI / 2, s * r * 0.49, r * (twist * s * t - 0.105 * s * s))
      land.vertex(pos, color, light * (0.54 + 0.52 * t), j / 2, t)
    }
    if (i) land.row(3, false)
  }
}

function buildCoastalIslet(
  clock?: T.IUniform<number>,
  grain?: T.IUniform<T.Texture>,
): CastawayCraft {
  const above = new T.Group()
  const below = new T.Group()
  // Separate rock/sand terrain (HABITAT 4 stone/sand grit + wet tideline) from mangrove
  // flora (HABITAT 1 furrowed bark, moss crevices, 512×512 backlit wind-swaying foliage).
  const terrain = patch(71329)
  const flora = patch(71993)
  const { land: tLand, bed: tBed, random: tRand } = terrain
  const { land: fLand, bed: fBed, random: fRand } = flora

  // 1) Compact shallow coastal sandbar apron refracting organically right around the shoreline
  //    (avoiding a deep hanging cone in the isometric refraction pass).
  const shoalSegs = 32
  const shoalColors = ['#9c8a70', '#848371', '#677b70', '#b29d7e']
  for (let j = 0; j <= 10; j++) {
    const d = (j + 0.05) / 10
    for (let i = 0; i < shoalSegs; i++) {
      const a = (i * tau) / shoalSegs
      const lobe =
        1 +
        0.15 * Math.sin(2 * a + 0.4) +
        0.11 * Math.cos(3 * a - 0.8) +
        0.06 * Math.sin(5 * a + 1.1)
      const x = 1.56 * d * lobe * Math.cos(a)
      const z = 1.36 * d * lobe * Math.sin(a)
      const relief = 0.055 * Math.sin(2.4 * x + z) + 0.035 * Math.cos(3.6 * z - x)
      const y = -0.14 + relief - 0.46 * d * d - 0.85 * Math.pow(d, 5)
      tBed.vertex([x, y, z], shoalColors[Math.floor(tRand() * shoalColors.length)], 1.08 - 0.42 * d)
    }
    if (j) tBed.row(shoalSegs)
  }

  // 2) Continuous coastal rock-shelf & warm sandbar clearing (seamless across waterline!).
  const rings = 12
  const segs = 32
  const profile: readonly [rf: number, y: number][] = [
    [1.34, -0.58],
    [1.2, -0.34],
    [1.08, -0.15],
    [0.98, -0.02],
    [0.92, 0.06],
    [0.83, 0.13],
    [0.72, 0.18],
    [0.58, 0.21],
    [0.42, 0.225],
    [0.26, 0.23],
    [0.12, 0.235],
    [0.0, 0.24],
  ]
  const rockCol = new T.Color('#776f61')
  const wetCol = new T.Color('#525852')
  const shoreCol = new T.Color('#b69e76')
  const sandCol = new T.Color('#dfc494')
  const tmp = new T.Color()

  for (let i = 0; i < rings; i++) {
    const [rf, baseY] = profile[i]
    for (let j = 0; j < segs; j++) {
      const a = (j * tau) / segs
      const lobe =
        1 +
        0.16 * Math.sin(2 * a + 0.55) +
        0.1 * Math.cos(3 * a - 1.05) +
        0.055 * Math.sin(5 * a + 1.6)
      const x = 1.05 * rf * lobe * Math.cos(a)
      const z = 0.9 * rf * lobe * Math.sin(a)
      // Back-port quadrant (-X, -Z) rises into a craggy rocky shelf; front-starboard stays a flat sand clearing.
      const rockMask = T.MathUtils.smoothstep(-x * 0.62 - z * 0.78, -0.12, 0.55)
      const ledge =
        rockMask * (0.14 * Math.sin(rf * Math.PI * 0.9) + 0.045 * Math.sin(a * 7 + rf * 5))
      const micro = 0.018 * Math.sin(a * 6 + i * 1.1) * Math.min(1, rf * 1.3)
      const y = baseY + ledge + micro
      if (y < -0.02) tmp.copy(wetCol).lerp(shoreCol, Math.max(0, (y + 0.42) / 0.4))
      else if (rockMask > 0.45) tmp.copy(shoreCol).lerp(rockCol, Math.min(1, (rockMask - 0.35) * 1.45))
      else tmp.copy(shoreCol).lerp(sandCol, T.MathUtils.smoothstep(y, 0.03, 0.2))
      const lit = 0.88 + 0.14 * (1 - rf * 0.35)
      tLand.vertex([x, y, z], '#' + tmp.getHexString(), lit)
    }
    if (i) tLand.row(segs)
  }

  // 3) Multi-tiered craggy stratified coastal rock outcrops & submerged reef ledges.
  const boulders: readonly [Point, Point, string][] = [
    [[-0.38, 0.25, -0.36], [0.76, 0.62, 0.64], '#6d665a'],
    [[-0.04, 0.22, -0.48], [0.58, 0.46, 0.52], '#7b7365'],
    [[-0.64, 0.12, -0.08], [0.52, 0.4, 0.46], '#62675d'],
    [[0.42, 0.11, -0.38], [0.42, 0.3, 0.38], '#7c7465'],
    [[-0.22, 0.08, -0.62], [0.46, 0.34, 0.42], '#5f645b'],
    [[0.58, 0.06, -0.14], [0.28, 0.2, 0.25], '#817767'],
    [[-0.46, 0.12, 0.34], [0.24, 0.16, 0.22], '#7c7364'],
  ]
  for (const [pos, size, color] of boulders) {
    tLand.gem(color, pos, size)
    tBed.gem('#58574f', [pos[0], pos[1] - 0.32, pos[2]], [size[0] * 1.15, size[1] * 0.95, size[2] * 1.12])
  }

  // 4) True Session 71 gnarled coastal mangrove tree with fluted trunk, stilt roots plunging
  //    into refracted water, spreading branches & backlit multi-blade botanical sprays!
  const base: Point = [-0.28, 0.18, -0.3]
  const fork = offset(base, 0.6, 0.16, 0.62)
  const crownCenter = offset(base, 0.45, 0.32, 1.06)
  fLand.branch(
    bark,
    [
      offset(base, 0.2, -0.04, -0.22),
      offset(base, 0.3, 0.01, 0.14),
      offset(base, 0.55, 0.08, 0.42),
      fork,
      offset(base, 0.48, 0.24, 0.84),
      crownCenter,
    ],
    [0.145, 0.122, 0.095, 0.084, 0.058, 0.032],
    10,
    10,
    0.09,
  )
  for (let i = 0; i < 7; i++) {
    const a = i * 0.92 + 0.35
    const dist = 0.42 + fRand() * 0.34
    const knee = offset(base, a, dist * 0.56, 0.18 + fRand() * 0.14)
    const toe = offset(base, a + 0.08, dist, -0.24)
    const start = offset(base, a, 0.04, 0.26 + fRand() * 0.18)
    const arch = offset(base, a - 0.12, dist * 0.32, knee[1] + 0.06)
    fLand.branch(
      i % 2 ? bark : wetBark,
      [start, arch, knee, offset(toe, a, -0.04, 0.14), toe],
      [0.052, 0.038, 0.028, 0.019, 0.015],
      6,
      7,
      0.08,
    )
    fBed.branch(
      wetBark,
      [offset(toe, a, -0.02, 0.1), toe, offset(toe, a, 0.24, -0.45)],
      [0.026, 0.022, 0.012],
      5,
      3,
    )
    if (i % 3 === 0) leafSpray(flora, arch, a + 0.5, 0.28, 0.12, 0.88)
  }

  const limbs: readonly [origin: Point, angle: number, reach: number, lift: number, size: number][] = [
    [crownCenter, 0.4, 0.42, 0.24, 0.58],
    [crownCenter, 2.3, 0.46, 0.22, 0.62],
    [crownCenter, 4.1, 0.4, 0.28, 0.56],
    [crownCenter, 5.5, 0.36, 0.16, 0.5],
    [fork, 3.15, 0.48, 0.2, 0.52],
    [fork, 5.2, 0.38, 0.18, 0.46],
  ]
  for (const [origin, a, reach, lift, size] of limbs) {
    const mid = offset(origin, a - 0.14, reach * 0.52, lift * 0.64)
    const tip = offset(origin, a, reach, lift)
    fLand.branch(bark, [origin, mid, tip], [size * 0.08, size * 0.042, 0.008], 5, 3)
    for (let j = 0; j < 4; j++) {
      const ang = a + (j - 1.5) * 1.15
      const r = size * (0.58 + fRand() * 0.38)
      const h = size * (0.34 - 0.12 * j - 0.08 * fRand())
      leafSpray(flora, j === 0 ? mid : tip, ang, r, h, 1.14 - j * 0.07)
    }
  }
  for (let k = 0; k < 5; k++) {
    const a = k * 1.26 + 0.3
    leafSpray(flora, offset(crownCenter, a, 0.06, 0.12), a, 0.42 + fRand() * 0.18, 0.22 + fRand() * 0.1, 1.2)
  }
  for (const [fx, fy, fz, dir] of [
    [-0.52, 0.28, -0.02, 2.4],
    [0.34, 0.22, -0.34, 0.5],
    [-0.08, 0.26, -0.44, 1.4],
    [-0.36, 0.2, 0.26, 2.8],
  ] as const) {
    for (let j = 0; j < 3; j++) {
      leafSpray(flora, [fx, fy, fz], dir + (j - 1) * 0.9, 0.26 + fRand() * 0.1, 0.12 + fRand() * 0.06, 0.95)
    }
  }

  // Bake soft canopy/ridge AO and copy waterline triangles into refracted underwater passes.
  tLand.shade()
  tBed.waterline(tLand)
  fLand.shade()
  fBed.waterline(fLand)

  const coast = clock && grain ? coastMaterials(clock, grain) : undefined
  const rockMat = coast ? coast(4) : new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const treeMat = coast ? coast(1) : new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })

  const terrainMesh = tLand.mesh(rockMat, false)
  terrainMesh.castShadow = false
  terrainMesh.receiveShadow = true
  above.add(terrainMesh)
  below.add(tBed.mesh(rockMat, true))

  const floraMesh = fLand.mesh(treeMat, false)
  floraMesh.castShadow = false
  floraMesh.receiveShadow = true
  above.add(floraMesh)
  below.add(fBed.mesh(treeMat, true))

  // 5) Small survivor story prop on the sand clearing using timber.ts (bleached driftwood + lashed distress stake).
  const props = new Model()
  // Bleached driftwood branch washed onto the warm sand edge
  const logStart = props.vertexCount
  props.rod('#a79072', [0.34, 0.19, 0.34], [0.68, 0.11, 0.1], 0.036, 9, 0.022)
  driftwood(props, logStart, (x, y) => [0.5 + x, 0.5 + y * 3])
  // Leaning driftwood signal stake lashed with hemp & small sun-bleached cloth ribbon
  const stakeStart = props.vertexCount
  props.rod('#7e6045', [0.36, 0.16, -0.18], [0.46, 0.78, -0.22], 0.024, 8, 0.017)
  driftwood(props, stakeStart, (_x, y) => [(y - 0.16) / 0.65, 0.5])
  const wrapStart = props.vertexCount
  props.cyl('#c6a77a', [0.44, 0.69, -0.21], 0.029, 0.03, 9)
  hemp(props, wrapStart, (x, y) => [x * 8, y * 8])
  // Small salvaged plank + metal canteen resting near the rock
  const plankStart = props.vertexCount
  props.chamferBox('#c49c74', [-0.26, 0.22, 0.24], [0.34, 0.026, 0.13], 0.006, [0.05, 0.4, -0.04])
  wood(props, plankStart, 3, (x, _y, z) => [0.5 + (x + 0.26) / 0.36, 0.5 + (z - 0.24) / 0.16])
  const jugStart = props.vertexCount
  props.cyl('#6e9cb2', [-0.14, 0.27, 0.26], 0.044, 0.12, 10)
  metal(props, jugStart, (x, y) => [0.5 + x * 4, (y - 0.21) / 0.12])
  const propsMesh = props.mesh()
  propsMesh.castShadow = false
  propsMesh.receiveShadow = true
  above.add(propsMesh)

  // Fluttering sun-bleached sailcloth distress rag tied to the signal stake.
  const rag = new Model()
  const rStart = rag.vertexCount
  const ragPts = (u: number, v: number): Point => [
    u * 0.28,
    -v * 0.16 * (1 - 0.35 * u) - 0.02 * Math.sin(u * Math.PI),
    0.03 * Math.sin(u * Math.PI * 1.3),
  ]
  for (let i = 0; i < 4; i++) {
    const u0 = i / 4,
      u1 = (i + 1) / 4
    const colHex = i === 3 ? '#cf6b42' : '#ecdcb9'
    const a = ragPts(u0, 0),
      b = ragPts(u1, 0),
      c = ragPts(u1, 1),
      d = ragPts(u0, 1)
    rag.tri(colHex, a, b, c)
    rag.tri(colHex, a, c, d)
  }
  sailcloth(rag, rStart, (x, y) => [x / 0.28, 1 + y / 0.16])
  const ragMesh = rag.mesh()
  ragMesh.position.set(0.45, 0.72, -0.22)
  ragMesh.rotation.y = 0.35
  ragMesh.name = 'sway-flag'
  ragMesh.castShadow = false
  above.add(ragMesh)

  above.userData = { washX: 1.08, washZ: 0.94, standY: 0.22, standX: 0.14, standZ: 0.18 }
  above.traverse((node) => node.layers.enable(1))
  return { above, below }
}

export function castawayCraftModel(
  kind: number,
  clock?: T.IUniform<number>,
  grain?: T.IUniform<T.Texture>,
): CastawayCraft {
  return kind === 1 ? buildCoastalIslet(clock, grain) : buildMakeshiftRaft()
}
