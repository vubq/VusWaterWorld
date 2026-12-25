import * as T from 'three'
import { face, height, ironMaterial, length, strip, timberMaterial } from './timber'

type Vertex = [number, number, number, number, number, number]

interface SubBoard {
  row: number
  x0: number
  x1: number
  z: number
  y: number
  width: number
  leftFlush: boolean
  rightFlush: boolean
  chipAt?: number
  chipSide?: -1 | 1
}

// 6 staggered running-bond sub-boards across 4 Z-rows.
// Flush edges sit at ±0.4985 so adjacent tiles visually link into 1.3–2.0m planks.
const boards: SubBoard[] = [
  {
    row: 0,
    x0: -0.4985,
    x1: 0.159,
    z: -0.376,
    y: 0.001,
    width: 0.234,
    leftFlush: true,
    rightFlush: false,
  },
  {
    row: 1,
    x0: 0.17,
    x1: 0.4985,
    z: -0.376,
    y: -0.0018,
    width: 0.234,
    leftFlush: false,
    rightFlush: true,
  },
  {
    row: 2,
    x0: -0.494,
    x1: 0.494,
    z: -0.125,
    y: -0.0008,
    width: 0.242,
    leftFlush: false,
    rightFlush: false,
    chipAt: 0.68,
    chipSide: 1,
  },
  {
    row: 3,
    x0: -0.4985,
    x1: -0.221,
    z: 0.126,
    y: -0.0022,
    width: 0.224,
    leftFlush: true,
    rightFlush: false,
  },
  {
    row: 4,
    x0: -0.21,
    x1: 0.4985,
    z: 0.126,
    y: 0.0012,
    width: 0.224,
    leftFlush: false,
    rightFlush: true,
    chipAt: 0.56,
    chipSide: -1,
  },
  {
    row: 5,
    x0: -0.4985,
    x1: 0.494,
    z: 0.374,
    y: -0.0004,
    width: 0.24,
    leftFlush: true,
    rightFlush: false,
    chipAt: 0.31,
    chipSide: 1,
  },
]

export const logLines = [-0.34, 0.34] as const
const crownLift = 0.0011
const plankDepth = 0.056
const plankBevel = 0.009

function surfaceY(b: SubBoard, z: number) {
  const half = b.width / 2
  const dz = Math.min(Math.abs(z - b.z), half - plankBevel)
  return b.y + crownLift * (1 - dz / Math.max(0.01, half - plankBevel))
}

function appendGeo(
  xyz: number[],
  rgb: number[],
  geo: T.BufferGeometry,
  colorHex: string,
  tx: number,
  ty: number,
  tz: number,
  rotY = 0,
) {
  const color = new T.Color(colorHex)
  const mat = new T.Matrix4().makeRotationY(rotY).setPosition(tx, ty, tz)
  const pos = geo.getAttribute('position')
  const idx = geo.index
  const v = new T.Vector3()
  const count = idx?.count ?? pos.count
  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mat)
    xyz.push(v.x, v.y, v.z)
    rgb.push(color.r, color.g, color.b)
  }
}

// One 1x1 raft deck module centered on the grid. Y=0 is the nominal walking plane.
// Every plank vertex & spike top stays <= 0.0042 to clear contactShadows at y=0.005/0.006.
export function plankTile() {
  const xyz: number[] = []
  const uv: number[] = []
  const rgb: number[] = []

  function pushTri(a: Vertex, b: Vertex, c: Vertex) {
    for (const [x, y, z, u, v, value] of [a, b, c]) {
      xyz.push(x, y, z)
      uv.push(u / length, 1 - v / height)
      rgb.push(value, value, value)
    }
  }
  function quad(a: Vertex, b: Vertex, c: Vertex, d: Vertex) {
    pushTri(a, b, c)
    pushTri(a, c, d)
  }

  function addBoard(b: SubBoard) {
    const { row, x0, x1, z: cz, y: cy, width, leftFlush, rightFlush, chipAt, chipSide } = b
    const half = width / 2
    const span = x1 - x0
    const vertex = (x: number, y: number, z: number, u: number, v: number, value: number): Vertex => [
      x,
      cy + y,
      cz + z,
      u,
      row * strip + v,
      value,
    ]
    const cuts =
      chipAt !== undefined
        ? [0, 0.02, chipAt - 0.032, chipAt, chipAt + 0.028, 0.98, 1]
        : [0, 0.02, 0.98, 1]
    const rings = cuts.map((t, i) => {
      const atLeftEnd = i === 0
      const atRightEnd = i === cuts.length - 1
      const isButtEnd = (atLeftEnd && !leftFlush) || (atRightEnd && !rightFlush)
      const isFlushEnd = (atLeftEnd && leftFlush) || (atRightEnd && rightFlush)
      const x = x0 + t * span
      const lift = isButtEnd ? -0.0085 : isFlushEnd ? -0.0018 : 0
      const chip = chipAt !== undefined && t === chipAt
      const wear = isButtEnd ? 0.0045 + 0.004 * Math.abs(Math.sin(row * 2.1 + t)) : 0
      const left =
        -half + wear + (chip && chipSide === -1 ? 0.011 : 0) + 0.0014 * Math.sin(row * 1.7 + t * 11)
      const right =
        half - wear - (chip && chipSide === 1 ? 0.011 : 0) + 0.0013 * Math.cos(row * 1.5 + t * 12)
      // Top crown + bevel shoulders + warm brown crevice walls (bottom face skipped).
      const profile: [number, number, number, number][] = [
        [left + plankBevel, lift, 11, 1.07],
        [0, lift + crownLift, 44, 1.03],
        [right - plankBevel, lift, 77, 1.06],
        [right, lift - plankBevel, 80, 0.94],
        [right, -plankDepth + plankBevel, 79, 0.58],
        [right - plankBevel, -plankDepth, 72, 0.56],
        [left + plankBevel, -plankDepth, 16, 0.56],
        [left, -plankDepth + plankBevel, 9, 0.58],
        [left, lift - plankBevel, 8, 0.94],
      ]
      const u = 10 + t * (length - 20)
      return profile.map(([z, y, v, light]) => vertex(x, y, z, u, v, light))
    })

    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const bRing = rings[j]
      for (let k = 0; k < a.length; k++) {
        // Skip hidden downward face (5 -> 6).
        if (k === 5) continue
        const next = (k + 1) % a.length
        if (k === 3 || k === 7) {
          const side = ([x, y, z, u]: Vertex): Vertex => [
            x,
            y,
            z,
            228 + u * 0.76,
            row * strip + face + 9 + Math.max(0, Math.min(1, (cy - y) / plankDepth)) * 22,
            0.56 + 0.14 * (1 - Math.max(0, Math.min(1, (cy - y) / plankDepth))),
          ]
          quad(side(a[k]), side(a[next]), side(bRing[next]), side(bRing[k]))
        } else {
          quad(a[k], a[next], bRing[next], bRing[k])
        }
      }
    }

    for (const side of [-1, 1]) {
      const endX = side === 1 ? x1 : x0
      const ring = rings[side === 1 ? rings.length - 1 : 0]
      const center: Vertex = vertex(endX, -plankDepth * 0.5, 0, 110, face + 20, 0.58)
      const rim = ring.map(([x, y, z]): Vertex =>
        vertex(
          x,
          y - cy,
          z - cz,
          110 + ((z - cz) / half) * 90,
          face + 9 + Math.max(0, Math.min(1, (cy - y) / plankDepth)) * 22,
          (side === 1 ? 0.64 : 0.56) - 0.16 * Math.max(0, Math.min(1, (cy - y) / plankDepth)),
        ),
      )
      for (let k = 0; k < rim.length; k++) {
        const next = (k + 1) % rim.length
        if (side > 0) pushTri(center, rim[k], rim[next])
        else pushTri(center, rim[next], rim[k])
      }
    }
  }

  // Dark structural framing under planks (row 14), top + side walls only.
  function darkBox(
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    yBot: number,
    yTop: number,
    light: number,
  ) {
    const row = 14
    const vTop = row * strip + 44
    const vSideTop = row * strip + 14
    const vSideBot = row * strip + 74
    const u0 = 24
    const u1 = 996
    // Top face (+Y)
    quad(
      [x0, yTop, z0, u0, vTop, light],
      [x0, yTop, z1, u0, vTop + 14, light],
      [x1, yTop, z1, u1, vTop + 14, light],
      [x1, yTop, z0, u1, vTop, light],
    )
    // +Z side
    quad(
      [x0, yTop, z1, u0, vSideTop, light * 0.86],
      [x0, yBot, z1, u0, vSideBot, light * 0.62],
      [x1, yBot, z1, u1, vSideBot, light * 0.62],
      [x1, yTop, z1, u1, vSideTop, light * 0.86],
    )
    // -Z side
    quad(
      [x1, yTop, z0, u1, vSideTop, light * 0.86],
      [x1, yBot, z0, u1, vSideBot, light * 0.62],
      [x0, yBot, z0, u0, vSideBot, light * 0.62],
      [x0, yTop, z0, u0, vSideTop, light * 0.86],
    )
    // +X side
    quad(
      [x1, yTop, z1, u0, vSideTop, light * 0.82],
      [x1, yBot, z1, u0, vSideBot, light * 0.58],
      [x1, yBot, z0, u1, vSideBot, light * 0.58],
      [x1, yTop, z0, u1, vSideTop, light * 0.82],
    )
    // -X side
    quad(
      [x0, yTop, z0, u0, vSideTop, light * 0.82],
      [x0, yBot, z0, u0, vSideBot, light * 0.58],
      [x0, yBot, z1, u1, vSideBot, light * 0.58],
      [x0, yTop, z1, u1, vSideTop, light * 0.82],
    )
  }

  // Round buoyancy logs along Z (strip 11, shader mixes across strips 11..13).
  function buoyancyLog(cx: number) {
    const row = 11
    const span = 0.996
    const r = 0.126
    const cuts = [0, 0.02, 0.98, 1]
    const profile: [number, number, number, number][] = [
      [-r * 0.44, -0.052, 12, 0.84],
      [r * 0.44, -0.052, 76, 0.84],
      [r * 0.92, -0.098, 80, 0.98],
      [r, -0.188, 64, 0.8],
      [r * 0.74, -0.322, 42, 0.54],
      [r * 0.36, -0.395, 32, 0.42],
      [-r * 0.36, -0.395, 24, 0.42],
      [-r * 0.74, -0.322, 16, 0.54],
      [-r, -0.188, 10, 0.8],
      [-r * 0.92, -0.098, 8, 0.94],
    ]
    const rings = cuts.map((t, i) => {
      const end = i === 0 || i === cuts.length - 1
      const z = (t - 0.5) * span
      const shrink = end ? 0.92 : 1
      return profile.map(([dx, y, v, light]): Vertex => [
        cx - dx * shrink,
        end ? y - 0.004 : y,
        z,
        14 + t * (length - 28),
        row * strip + v,
        light,
      ])
    })
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const bRing = rings[j]
      for (let k = 0; k < a.length; k++) {
        // The saddle is exposed until the planks are installed.
        if (k === 5) continue
        const next = (k + 1) % a.length
        quad(a[k], a[next], bRing[next], bRing[k])
      }
    }
    for (const side of [-1, 1]) {
      const z = (side * span) / 2
      const ring = rings[side === 1 ? rings.length - 1 : 0]
      const center: Vertex = [cx, -0.195, z, 130, row * strip + face + 20, 0.92]
      const rim = ring.map(([x, y]): Vertex => {
        const dx = x - cx
        return [
          x,
          y,
          z,
          130 + (dx / r) * 98,
          row * strip + face + 20 - ((y + 0.195) / 0.21) * 14,
          0.95 - Math.max(0, (-0.12 - y) * 1.1),
        ]
      })
      for (let k = 0; k < rim.length; k++) {
        const next = (k + 1) % rim.length
        if (side > 0) pushTri(center, rim[k], rim[next])
        else pushTri(center, rim[next], rim[k])
      }
    }
  }

  const ends: number[] = []
  for (const x of logLines) {
    buoyancyLog(x)
    ends.push(xyz.length / 3)
  }
  // Central longitudinal spine + recessed warm cross-slats under the 3 plank gaps.
  darkBox(-0.045, 0.045, -0.494, 0.494, -0.098, -0.05, 0.68)
  for (const gapZ of [-0.2525, 0.005, 0.246]) {
    darkBox(-0.48, 0.48, gapZ - 0.021, gapZ + 0.021, -0.064, -0.04, 0.5)
  }

  ends.push(xyz.length / 3)

  // Neat compact forged boat spikes (8 per tile, no heavy dark pocket disks).
  const nailXyz: number[] = []
  const nailRgb: number[] = []
  const collarGeo = new T.CylinderGeometry(0.0085, 0.0125, 0.0016, 5, 1, true)
  const capGeo = new T.CircleGeometry(0.0085, 5).rotateX(-Math.PI / 2)
  let spikeIndex = 0
  function addSpike(b: SubBoard, sx: number, sz: number) {
    if (sx < -0.46 || sx > 0.46 || sz < -0.46 || sz > 0.46) return
    const sy = surfaceY(b, sz)
    const rot = (spikeIndex++ * 1.37) % (Math.PI * 2)
    appendGeo(nailXyz, nailRgb, collarGeo, '#524b4a', sx, sy + 0.0011, sz, rot)
    appendGeo(nailXyz, nailRgb, capGeo, '#a39d98', sx, sy + 0.0019, sz, rot)
  }

  for (const [i, b] of boards.entries()) {
    addBoard(b)
    if (boards[i + 1]?.z !== b.z) ends.push(xyz.length / 3)
    // One compact spike per sub-board at each buoyancy log intersection.
    for (const lx of logLines) {
      if (lx < b.x0 + 0.035 || lx > b.x1 - 0.035) continue
      addSpike(b, lx, b.z + (b.row % 2 ? 0.024 : -0.024))
    }
  }

  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.computeVertexNormals()
  const deckMesh = new T.Mesh(geo, timberMaterial())
  deckMesh.castShadow = deckMesh.receiveShadow = true

  const nailGeo = new T.BufferGeometry()
  nailGeo.setAttribute('position', new T.Float32BufferAttribute(nailXyz, 3))
  nailGeo.setAttribute('color', new T.Float32BufferAttribute(nailRgb, 3))
  nailGeo.computeVertexNormals()
  const nailsMesh = new T.Mesh(nailGeo, ironMaterial())
  nailsMesh.castShadow = false
  nailsMesh.receiveShadow = true

  return { boards: deckMesh, nails: nailsMesh, ends }
}
