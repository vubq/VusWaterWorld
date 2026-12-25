import * as T from 'three'
import type { Point } from '../../render/geometry'
import type { Cell } from './floor'
import { logLines } from './plankTile'
import { face, height, length, strip, timberMaterial } from './timber'

type Vertex = [number, number, number, number, number, number]

class TimberBuilder {
  private xyz: number[] = []
  private uv: number[] = []
  private rgb: number[] = []

  tri(a: Vertex, b: Vertex, c: Vertex) {
    for (const [x, y, z, u, v, value] of [a, b, c]) {
      this.xyz.push(x, y, z)
      this.uv.push(u / length, 1 - v / height)
      this.rgb.push(value, value, value)
    }
  }

  tintedTri(a: Vertex, b: Vertex, c: Vertex, r: number, g: number, bl: number) {
    for (const [x, y, z, u, v, value] of [a, b, c]) {
      this.xyz.push(x, y, z)
      this.uv.push(u / length, 1 - v / height)
      this.rgb.push(value * r, value * g, value * bl)
    }
  }

  quad(a: Vertex, b: Vertex, c: Vertex, d: Vertex) {
    this.tri(a, b, c)
    this.tri(a, c, d)
  }

  // Round 10-sided barked log oriented along local Z or X, with optional cinch waists,
  // axe-chamfered ends, and circular tree-ring cut faces (strips 11..13).
  logZ(
    cx: number,
    cy: number,
    z0: number,
    z1: number,
    r: number,
    row: number,
    cuts: { z: number; scale: number; ao: number; capUv?: boolean }[],
    capStart: boolean,
    capEnd: boolean,
  ) {
    const sides = 10
    const rings = cuts.map(({ z, scale, ao }) => {
      const t = (z - z0) / Math.max(0.01, z1 - z0)
      const u = 16 + t * (length - 32)
      const ring: Vertex[] = []
      for (let k = 0; k < sides; k++) {
        // Angle sweeps so top faces point +Y and winding matches quad().
        const a = Math.PI / 2 - (k / sides) * Math.PI * 2
        const dx = Math.cos(a) * r * scale
        const dy = Math.sin(a) * r * scale
        const v = 10 + (k / sides) * 68
        const wetShade = dy < 0 ? 0.56 + 0.44 * (1 + dy / r) : 0.94 + 0.1 * (dy / r)
        ring.push([cx + dx, cy + dy, z, u, row * strip + v, ao * wetShade])
      }
      return ring
    })
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const b = rings[j]
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides
        this.quad(a[next], a[k], b[k], b[next])
      }
    }
    const drawCap = (ring: Vertex[], z: number, outwardZ: boolean) => {
      const center: Vertex = [cx, cy, z, 130, row * strip + face + 20, 0.98]
      const rim = ring.map(([x, y]): Vertex => {
        const dx = x - cx
        const dy = y - cy
        return [
          x,
          y,
          z,
          130 + (dx / r) * 102,
          row * strip + face + 20 - (dy / r) * 15,
          0.98 - Math.max(0, -dy * 0.8),
        ]
      })
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides
        // Ring k runs clockwise when viewed from +Z, so (center, next, k) faces +Z.
        if (outwardZ) this.tri(center, rim[next], rim[k])
        else this.tri(center, rim[k], rim[next])
      }
    }
    if (capStart) drawCap(rings[0], z0, false)
    if (capEnd) drawCap(rings[rings.length - 1], z1, true)
  }

  logX(
    x0: number,
    x1: number,
    cy: number,
    cz: number,
    r: number,
    row: number,
    cuts: { x: number; scale: number; ao: number }[],
    capStart: boolean,
    capEnd: boolean,
  ) {
    const sides = 10
    const rings = cuts.map(({ x, scale, ao }) => {
      const t = (x - x0) / Math.max(0.01, x1 - x0)
      const u = 16 + t * (length - 32)
      const ring: Vertex[] = []
      for (let k = 0; k < sides; k++) {
        // Angle sweeps +Z -> +Y -> -Z -> -Y -> +Z so (a[k], a[next], b[next], b[k]) faces out.
        const a = (k / sides) * Math.PI * 2
        const dz = Math.cos(a) * r * scale
        const dy = Math.sin(a) * r * scale
        const v = 10 + (k / sides) * 68
        const wetShade = dy < 0 ? 0.74 + 0.26 * (1 + dy / r) : 0.96 + 0.08 * (dy / r)
        ring.push([x, cy + dy, cz + dz, u, row * strip + v, ao * wetShade])
      }
      return ring
    })
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const b = rings[j]
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides
        this.quad(a[next], a[k], b[k], b[next])
      }
    }
    const drawCap = (ring: Vertex[], x: number, outwardX: boolean) => {
      const center: Vertex = [x, cy, cz, 130, row * strip + face + 20, 0.96]
      const rim = ring.map(([, y, z]): Vertex => {
        const dz = z - cz
        const dy = y - cy
        return [
          x,
          y,
          z,
          130 + (dz / r) * 102,
          row * strip + face + 20 - (dy / r) * 15,
          0.95 - Math.max(0, -dy * 0.9),
        ]
      })
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides
        if (outwardX) this.tri(center, rim[next], rim[k])
        else this.tri(center, rim[k], rim[next])
      }
    }
    if (capStart) drawCap(rings[0], x0, false)
    if (capEnd) drawCap(rings[rings.length - 1], x1, true)
  }

  // Chamfered vertical octagonal locking post (corner bitt).
  postY(cx: number, cz: number, yBot: number, yTop: number, r: number, row: number) {
    const sides = 8
    const levels = [
      { y: yBot, s: 0.94, ao: 0.74 },
      { y: -0.15, s: 1, ao: 0.84 },
      { y: -0.055, s: 1, ao: 0.94 },
      { y: yTop - 0.014, s: 1, ao: 1.04 },
      { y: yTop, s: 0.83, ao: 1.08 },
    ]
    const rings = levels.map(({ y, s, ao }, li) => {
      const ring: Vertex[] = []
      const u = 18 + (li / (levels.length - 1)) * (length - 36)
      for (let k = 0; k < sides; k++) {
        const a = (k / sides) * Math.PI * 2 + Math.PI / 8
        const x = cx + Math.cos(a) * r * s
        const z = cz + Math.sin(a) * r * s
        ring.push([x, y, z, u, row * strip + 10 + (k / sides) * 68, ao])
      }
      return ring
    })
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const b = rings[j]
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides
        this.quad(a[next], a[k], b[k], b[next])
      }
    }
    const topRing = rings[rings.length - 1]
    const center: Vertex = [cx, yTop, cz, 130, row * strip + face + 20, 1.02]
    const rim = topRing.map(([x, y, z]): Vertex => [
      x,
      y,
      z,
      130 + ((x - cx) / r) * 100,
      row * strip + face + 20 + ((z - cz) / r) * 14,
      1.04,
    ])
    for (let k = 0; k < sides; k++) {
      const next = (k + 1) % sides
      this.tri(center, rim[next], rim[k])
    }
    // Dark forged locking pin cap seated flush on top crown (row 14 dark end grain).
    const pinR = 0.022
    const pinY = yTop + 0.0022
    const pinCenter: Vertex = [cx, pinY, cz, 120, 14 * strip + face + 20, 1]
    for (let k = 0; k < 6; k++) {
      const a0 = (k / 6) * Math.PI * 2
      const a1 = ((k + 1) / 6) * Math.PI * 2
      this.tintedTri(
        pinCenter,
        [cx + Math.cos(a1) * pinR, pinY, cz + Math.sin(a1) * pinR, 150, 14 * strip + face + 20, 1],
        [cx + Math.cos(a0) * pinR, pinY, cz + Math.sin(a0) * pinR, 90, 14 * strip + face + 20, 1],
        0.22,
        0.2,
        0.24,
      )
    }
  }

  // Chamfered dark hardwood rectangular beam (strip 14) with optional contact AO along axis.
  beamX(
    x0: number,
    x1: number,
    cy: number,
    cz: number,
    halfH: number,
    halfD: number,
    aoStops: { x: number; ao: number }[],
  ) {
    const row = 14
    const bev = 0.009
    const profile: [number, number, number, number][] = [
      [-halfD + bev, halfH, 12, 1.06],
      [halfD - bev, halfH, 74, 1.06],
      [halfD, halfH - bev, 78, 0.96],
      [halfD, -halfH + bev, 56, 0.72],
      [halfD - bev, -halfH, 48, 0.44],
      [-halfD + bev, -halfH, 24, 0.44],
      [-halfD, -halfH + bev, 18, 0.72],
      [-halfD, halfH - bev, 10, 0.96],
    ]
    const rings = aoStops.map(({ x, ao }) => {
      const t = (x - x0) / Math.max(0.01, x1 - x0)
      const u = 18 + t * (length - 36)
      return profile.map(([dz, dy, v, light]): Vertex => [
        x,
        cy + dy,
        cz + dz,
        u,
        row * strip + v,
        ao * light,
      ])
    })
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const b = rings[j]
      for (let k = 0; k < profile.length; k++) {
        const next = (k + 1) % profile.length
        this.quad(a[k], a[next], b[next], b[k])
      }
    }
    for (const endIdx of [0, rings.length - 1]) {
      const ring = rings[endIdx]
      const x = endIdx ? x1 : x0
      const center: Vertex = [x, cy, cz, 110, row * strip + face + 20, 0.62]
      for (let k = 0; k < profile.length; k++) {
        const next = (k + 1) % profile.length
        const a: Vertex = [
          ring[k][0],
          ring[k][1],
          ring[k][2],
          110 + ((ring[k][2] - cz) / halfD) * 70,
          row * strip + face + 20,
          0.68,
        ]
        const b: Vertex = [
          ring[next][0],
          ring[next][1],
          ring[next][2],
          110 + ((ring[next][2] - cz) / halfD) * 70,
          row * strip + face + 20,
          0.68,
        ]
        if (endIdx) this.tri(center, a, b)
        else this.tri(center, b, a)
      }
    }
  }

  beamZ(cx: number, y0: number, y1: number, z0: number, z1: number, halfW: number) {
    const row = 14
    const cy = (y0 + y1) / 2
    const halfH = (y1 - y0) / 2
    const bev = 0.008
    const profile: [number, number, number, number][] = [
      [-halfW + bev, halfH, 12, 1.08],
      [halfW - bev, halfH, 74, 1.08],
      [halfW, halfH - bev, 78, 0.94],
      [halfW, -halfH + bev, 56, 0.68],
      [halfW - bev, -halfH, 48, 0.44],
      [-halfW + bev, -halfH, 24, 0.44],
      [-halfW, -halfH + bev, 18, 0.68],
      [-halfW, halfH - bev, 10, 0.94],
    ]
    const stops = [
      { z: z0, s: 1, ao: 0.72 },
      { z: z1 - 0.018, s: 1, ao: 0.98 },
      { z: z1, s: 0.86, ao: 1.06 },
    ]
    const rings = stops.map(({ z, s, ao }) => {
      const t = (z - z0) / Math.max(0.01, z1 - z0)
      const u = 18 + t * (length - 36)
      return profile.map(([dx, dy, v, light]): Vertex => [
        cx + dx * s,
        cy + dy * s,
        z,
        u,
        row * strip + v,
        ao * light,
      ])
    })
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j - 1]
      const b = rings[j]
      for (let k = 0; k < profile.length; k++) {
        const next = (k + 1) % profile.length
        this.quad(a[next], a[k], b[k], b[next])
      }
    }
    const ring = rings[rings.length - 1]
    const center: Vertex = [cx, cy, z1, 110, row * strip + face + 20, 0.82]
    for (let k = 0; k < profile.length; k++) {
      const next = (k + 1) % profile.length
      const a: Vertex = [
        ring[k][0],
        ring[k][1],
        z1,
        110 + ((ring[k][0] - cx) / halfW) * 70,
        row * strip + face + 20,
        0.86,
      ]
      const b: Vertex = [
        ring[next][0],
        ring[next][1],
        z1,
        110 + ((ring[next][0] - cx) / halfW) * 70,
        row * strip + face + 20,
        0.86,
      ]
      this.tri(center, b, a)
    }
  }

  // Braided 3-ply hemp rope mapped onto Row 15 with RepeatWrapping along U and radial contact AO.
  rope(pts: Point[], r: number, segments: number, closed: boolean, aoCenter: Point, radial = 6) {
    const curve = new T.CatmullRomCurve3(
      pts.map((p) => new T.Vector3(...p)),
      closed,
      'catmullrom',
      0.5,
    )
    const arcLen = curve.getLength()
    const samples = curve.getPoints(segments)
    const tangents = samples.map((_, i) => curve.getTangent(i / segments).normalize())
    const normals: T.Vector3[] = []
    const binormals: T.Vector3[] = []

    const init = Math.abs(tangents[0].y) < 0.9 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0)
    const n0 = new T.Vector3().crossVectors(tangents[0], init).normalize()
    normals.push(n0)
    binormals.push(new T.Vector3().crossVectors(tangents[0], n0).normalize())
    for (let i = 1; i <= segments; i++) {
      const prevN = normals[i - 1]
      const t = tangents[i]
      const n = prevN.clone().addScaledVector(t, -prevN.dot(t))
      if (n.lengthSq() < 1e-6) n.set(1, 0, 0)
      n.normalize()
      normals.push(n)
      binormals.push(new T.Vector3().crossVectors(t, n).normalize())
    }

    const core = new T.Vector3(...aoCenter)
    const outDir = new T.Vector3()
    const pos = new T.Vector3()
    const rings: Vertex[][] = []
    for (let i = 0; i <= segments; i++) {
      const p = samples[i]
      const n = normals[i]
      const b = binormals[i]
      const u = (i / segments) * arcLen * 520
      const ring: Vertex[] = []
      for (let j = 0; j < radial; j++) {
        const theta = (j / radial) * Math.PI * 2
        outDir.copy(n).multiplyScalar(Math.cos(theta)).addScaledVector(b, Math.sin(theta))
        pos.copy(p).addScaledVector(outDir, r)
        const toCore = core.clone().sub(p)
        const facing = toCore.lengthSq() > 1e-6 ? outDir.dot(toCore.normalize()) : 0
        // Inner face touching wood darkens (0.50), outer crown stays warm golden (0.96).
        const ao = facing > 0 ? 0.8 - 0.3 * facing : 0.8 + 0.16 * -facing
        const v = 15 * strip + 14 + (j / radial) * 100
        ring.push([pos.x, pos.y, pos.z, u, v, ao])
      }
      rings.push(ring)
    }
    for (let i = 0; i < segments; i++) {
      const a = rings[i]
      const b = rings[i + 1]
      for (let j = 0; j < radial; j++) {
        const next = (j + 1) % radial
        this.quad(a[j], a[next], b[next], b[j])
      }
    }
  }

  build() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    geo.computeVertexNormals()
    return geo
  }
}

let assets:
  | {
      endRim: T.BufferGeometry
      sideRim: T.BufferGeometry
      cornerJoint: T.BufferGeometry
    }
  | undefined

// Water-facing ±Z ends: full-span contoured barked flotation trunk closing the end gaps,
// locked to two dark oak tie-beam cleats over logLines with braided hemp lashings.
function buildEndRim() {
  const b = new TimberBuilder()
  const r = 0.118
  const cy = -0.144
  const cz = 0.516
  b.logX(
    -0.5,
    0.5,
    cy,
    cz,
    r,
    11,
    [
      { x: -0.5, scale: 0.94, ao: 0.82 },
      { x: -0.385, scale: 0.99, ao: 0.94 },
      { x: -0.34, scale: 0.94, ao: 0.7 },
      { x: 0, scale: 1.03, ao: 1.02 },
      { x: 0.34, scale: 0.94, ao: 0.7 },
      { x: 0.385, scale: 0.99, ao: 0.94 },
      { x: 0.5, scale: 0.94, ao: 0.82 },
    ],
    true,
    true,
  )
  for (const xBase of logLines) {
    b.beamZ(xBase, -0.062, -0.006, 0.36, 0.608, 0.046)
    for (const dx of [-0.022, 0, 0.022]) {
      b.rope(
        [
          [xBase + dx, -0.004, cz],
          [xBase + dx, -0.055, cz + r * 1.03],
          [xBase + dx, cy, cz + r * 1.02],
          [xBase + dx, cy - r - 0.006, cz],
          [xBase + dx, cy, cz - r * 1.02],
          [xBase + dx, -0.055, cz - r * 1.03],
        ],
        0.015,
        14,
        true,
        [xBase, cy + 0.02, cz],
      )
    }
    b.rope(
      [
        [xBase - 0.052, -0.07, cz],
        [xBase, -0.07, cz + r + 0.008],
        [xBase + 0.052, -0.07, cz],
        [xBase, -0.07, cz - r - 0.008],
      ],
      0.013,
      12,
      true,
      [xBase, -0.07, cz],
    )
    b.rope(
      [
        [xBase + 0.046, -0.082, cz + r * 0.92],
        [xBase + 0.056, -0.12, cz + r * 1.02],
        [xBase + 0.05, -0.155, cz + r * 1.01],
      ],
      0.012,
      6,
      false,
      [xBase, cy + 0.02, cz],
    )
  }
  return b.build()
}

// Water-facing ±X sides: heavy contoured barked side flotation trunk cinched to two
// projecting dark oak cross-joist tenons.
function buildSideRim() {
  const b = new TimberBuilder()
  const r = 0.118
  const cy = -0.144
  const cz = 0.516
  b.logX(
    -0.5,
    0.5,
    cy,
    cz,
    r,
    13,
    [
      { x: -0.5, scale: 0.94, ao: 0.82 },
      { x: -0.355, scale: 0.99, ao: 0.94 },
      { x: -0.31, scale: 0.94, ao: 0.7 },
      { x: 0, scale: 1.03, ao: 1.02 },
      { x: 0.31, scale: 0.94, ao: 0.7 },
      { x: 0.355, scale: 0.99, ao: 0.94 },
      { x: 0.5, scale: 0.94, ao: 0.82 },
    ],
    true,
    true,
  )
  for (const xBase of [-0.31, 0.31]) {
    b.beamZ(xBase, -0.062, -0.006, 0.36, 0.608, 0.046)
    for (const dx of [-0.022, 0, 0.022]) {
      b.rope(
        [
          [xBase + dx, -0.004, cz],
          [xBase + dx, -0.055, cz + r * 1.03],
          [xBase + dx, cy, cz + r * 1.02],
          [xBase + dx, cy - r - 0.006, cz],
          [xBase + dx, cy, cz - r * 1.02],
          [xBase + dx, -0.055, cz - r * 1.03],
        ],
        0.015,
        14,
        true,
        [xBase, cy + 0.02, cz],
      )
    }
    b.rope(
      [
        [xBase - 0.052, -0.07, cz],
        [xBase, -0.07, cz + r + 0.008],
        [xBase + 0.052, -0.07, cz],
        [xBase, -0.07, cz - r - 0.008],
      ],
      0.013,
      12,
      true,
      [xBase, -0.07, cz],
    )
  }
  return b.build()
}

// Outer convex corners: sturdy octagonal locking knee post symmetric across X=Z
// so ±90° rotations socket cleanly into both endRim transom and sideRim trunk.
function buildCornerJoint() {
  const b = new TimberBuilder()
  const cx = 0.506
  const cz = 0.506
  const r = 0.084
  b.postY(cx, cz, -0.265, 0.022, r, 12)

  // Upper & lower tight horizontal collar wraps locking transom & flotation junctions.
  const wrapRing = (y: number, radius: number, tubeR: number) => {
    const pts: Point[] = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      pts.push([cx + Math.cos(a) * radius, y, cz + Math.sin(a) * radius])
    }
    b.rope(pts, tubeR, 16, true, [cx, y, cz])
  }
  wrapRing(-0.048, 0.088, 0.015)
  wrapRing(-0.068, 0.088, 0.015)
  wrapRing(-0.132, 0.088, 0.015)
  wrapRing(-0.152, 0.088, 0.015)

  // Symmetrical diagonal X-frapping bands hugging the post surface at exact r=0.090.
  const diag = (anglesDeg: number[]) => {
    const pts: Point[] = anglesDeg.map((deg, idx) => {
      const a = (deg * Math.PI) / 180
      const t = idx / (anglesDeg.length - 1)
      return [cx + Math.cos(a) * 0.09, -0.022 - 0.148 * t, cz + Math.sin(a) * 0.09]
    })
    b.rope(pts, 0.0135, 10, false, [cx, -0.096, cz])
  }
  diag([150, 98, 45, -8, -60])
  diag([-60, -8, 45, 98, 150])

  return b.build()
}

function getAssets() {
  return (assets ??= {
    endRim: buildEndRim(),
    sideRim: buildSideRim(),
    cornerJoint: buildCornerJoint(),
  })
}

const endDirs: [number, number, number][] = [
  [0, 1, 0], // +Z (south)
  [0, -1, Math.PI], // -Z (north)
]
const sideDirs: [number, number, number][] = [
  [1, 0, Math.PI / 2], // +X (east)
  [-1, 0, -Math.PI / 2], // -X (west)
]
const corners: [number, number, number][] = [
  [1, 1, 0], // (+X, +Z)
  [1, -1, Math.PI / 2], // (+X, -Z)
  [-1, -1, Math.PI], // (-X, -Z)
  [-1, 1, -Math.PI / 2], // (-X, +Z)
]

// Dynamic directional perimeter carpentry placed strictly on water-facing edges
// and outer convex corners. Expands seamlessly in 3 instanced draws.
export function perimeter(cells: Cell[]) {
  const occupied = new Set(cells.map(([x, z]) => `${x},${z}`))
  const endEdges: [number, number, number][] = []
  const sideEdges: [number, number, number][] = []
  const outerCorners: [number, number, number][] = []
  for (const [x, z] of cells) {
    for (const [dx, dz, yaw] of endDirs) {
      if (!occupied.has(`${x + dx},${z + dz}`)) endEdges.push([x, z, yaw])
    }
    for (const [dx, dz, yaw] of sideDirs) {
      if (!occupied.has(`${x + dx},${z + dz}`)) sideEdges.push([x, z, yaw])
    }
    for (const [sx, sz, yaw] of corners) {
      if (!occupied.has(`${x + sx},${z}`) && !occupied.has(`${x},${z + sz}`))
        outerCorners.push([x, z, yaw])
    }
  }
  const group = new T.Group()
  group.name = 'raft/rim'
  if (!endEdges.length && !sideEdges.length) return group
  const { endRim, sideRim, cornerJoint } = getAssets()
  const mat = timberMaterial()
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  const addLayer = (geo: T.BufferGeometry, items: [number, number, number][]) => {
    const mesh = new T.InstancedMesh(geo, mat, items.length)
    items.forEach(([x, z, yaw], i) => {
      const seed = Math.sin(19.7 * x + 37.3 * z + yaw) * 28411.53
      const value = seed - Math.floor(seed)
      matrix.makeRotationY(yaw).setPosition(x, 0, z)
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, tint.setScalar(0.94 + 0.1 * value))
    })
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  if (endEdges.length) addLayer(endRim, endEdges)
  if (sideEdges.length) addLayer(sideRim, sideEdges)
  if (outerCorners.length) addLayer(cornerJoint, outerCorners)
  return group
}
