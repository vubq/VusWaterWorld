import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Point } from '../../../render/geometry'

const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const colorCache = new Map<string, T.Color>()
function paint(c: string) {
  let value = colorCache.get(c)
  if (!value) colorCache.set(c, (value = new T.Color(c)))
  return value
}

// Separate from the flat-shaded raft models. Each continuous surface has
// shared vertices; separate shells meet at hard seams. UVs mark leaf sprays.
export class Surface {
  private positions: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private uv: number[] = []
  get empty() {
    return !this.indices.length
  }
  vertex([x, y, z]: Point, color: string, light = 1, u = -1, v = -1) {
    const { r, g, b } = paint(color)
    this.uv.push(u, v)
    this.colors.push(r * light, g * light, b * light)
    this.positions.push(x, y, z)
    return this.positions.length / 3 - 1
  }
  quad(a: number, b: number, c: number, d: number) {
    this.indices.push(a, b, c, a, c, d)
  }
  // Bridge two consecutive rows of a parametric surface.
  row(n: number, loop = true) {
    const start = this.positions.length / 3 - n
    for (let j = 0; j < (loop ? n : n - 1); j++) {
      const i = start + j,
        k = start + ((j + 1) % n)
      this.quad(i - n, k - n, k, i)
    }
  }
  // Tapered, curved limbs. Parallel transport avoids twisting at inflections.
  branch(
    color: string,
    points: Point[],
    widths: number[],
    sides = 7,
    steps = (points.length - 1) * 2,
    flute = 0,
    tipColor = color,
  ) {
    if (widths[0] < 0.05) sides = Math.min(sides, 5)
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    const path = curve.getPoints(steps)
    const normal = new T.Vector3(),
      side = new T.Vector3(),
      axis = new T.Vector3()
    for (let i = 0; i <= steps; i++) {
      const center = path[i]
      axis.subVectors(path[Math.min(steps, i + 1)], path[Math.max(0, i - 1)]).normalize()
      if (!i) normal.set(Math.abs(axis.x) < 0.9 ? 1 : 0, 0, Math.abs(axis.x) < 0.9 ? 0 : 1)
      side.crossVectors(axis, normal).normalize()
      normal.crossVectors(side, axis)
      const t = (i / steps) * (widths.length - 1),
        k = Math.min(widths.length - 2, Math.floor(t))
      const radius = T.MathUtils.lerp(widths[k], widths[k + 1], t - k)
      for (let j = 0; j < sides; j++) {
        const a = (tau * j) / sides
        const rib = Math.sin(3 * a + 0.27 * i) + 0.42 * Math.sin(5 * a - 0.3 * i)
        const r = radius * (1 + flute * rib),
          x = r * Math.cos(a),
          z = r * Math.sin(a)
        this.vertex(
          [
            center.x + normal.x * x + side.x * z,
            center.y + normal.y * x + side.y * z,
            center.z + normal.z * x + side.z * z,
          ],
          i >= steps - 1 ? tipColor : color,
          (0.69 + (0.38 * i) / steps) * (1 + flute * rib),
        )
      }
      if (i) this.row(sides)
    }
    const last = this.positions.length / 3 - sides
    for (let i = 1; i < sides - 1; i++) this.indices.push(last, last + i, last + i + 1)
  }
  // Boulders and rounded air bladders. The perimeter and height are warped
  // together so the radius varies smoothly across the longitude seam.
  gem(color: string, [x, y, z]: Point, [w, h, d]: Point) {
    const n = w < 0.15 ? 6 : 12,
      rows = n / 2
    for (let j = 0; j <= rows; j++) {
      const phi = (j / rows - 0.5) * 3.11
      for (let i = 0; i < n; i++) {
        const a = (-tau * i) / n
        const r = Math.cos(phi) * (1 + 0.11 * Math.sin(3 * a + x) + 0.06 * Math.cos(5 * a + 2 * z + phi))
        this.vertex(
          [
            x + 0.5 * w * r * Math.cos(a),
            y + h * (0.5 * Math.sin(phi) + 0.047 * r * Math.sin(a * 3 + z)),
            z + 0.5 * d * r * Math.sin(a),
          ],
          color,
          0.72 + 0.32 * Math.sin(phi),
        )
      }
      if (j) this.row(n)
    }
  }
  private append(geo: T.BufferGeometry, color: string, pos: Point, rotation: T.Quaternion) {
    const attr = geo.getAttribute('position'),
      start = this.positions.length / 3
    const v = new T.Vector3()
    for (let i = 0; i < attr.count; i++) {
      v.fromBufferAttribute(attr, i).applyQuaternion(rotation)
      this.vertex([v.x + pos[0], v.y + pos[1], v.z + pos[2]], color)
    }
    for (let i = 0; i < (geo.index?.count ?? attr.count); i++)
      this.indices.push(start + (geo.index?.getX(i) ?? i))
    geo.dispose()
  }
  rod(color: string, a: Point, b: Point, r: number, n = 7, rt = r) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a))
    const count = r >= 0.13 ? 24 : n
    const rotation = new T.Quaternion().setFromUnitVectors(up, d.clone().normalize())
    this.append(
      new T.CylinderGeometry(rt, r, d.length(), count),
      color,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      rotation,
    )
  }
  cyl(c: string, [x, y, z]: Point, r: number, h: number, n: number) {
    this.rod(c, [x, y - h / 2, z], [x, y + h / 2, z], r, n)
  }
  box(c: string, p: Point, s: Point, r: Point = [0, 0, 0]) {
    const width = Math.min(...s)
    const geo = width > 0.12 ? new RoundedBoxGeometry(...s, 1, 0.034) : new T.BoxGeometry(...s)
    this.append(geo, c, p, new T.Quaternion().setFromEuler(new T.Euler(...r)))
  }
  rope(color: string, points: Point[], r: number) {
    this.branch(
      color,
      points,
      points.map(() => r),
      6,
      12,
    )
  }
  // Copy only triangles that can intersect high water into the refracted
  // batch. The fragment shader clips the dry portion; no third draw is needed.
  waterline(source: Surface) {
    const { positions, indices, colors, uv } = source
    const remap = new Int32Array(positions.length / 3).fill(-1)
    for (let i = 0; i < indices.length; i += 3) {
      const low = Math.min(
        positions[3 * indices[i] + 1],
        positions[3 * indices[i + 1] + 1],
        positions[3 * indices[i + 2] + 1],
      )
      if (low > 0.21) continue
      for (let k = i; k < i + 3; k++) {
        const src = indices[k],
          j = src * 3
        if (remap[src] < 0) {
          remap[src] = this.positions.length / 3
          this.positions.push(positions[j], positions[j + 1], positions[j + 2])
          this.colors.push(colors[j], colors[j + 1], colors[j + 2])
          this.uv.push(uv[src * 2], uv[src * 2 + 1])
        }
        this.indices.push(remap[src])
      }
    }
  }
  // Bake soft canopy shelter into the vertex stream once. Use several
  // neighbours to avoid hard grid cells and retain sunlit top leaves.
  shade() {
    const field = new Float32Array(64 * 64)
    const cell = (x: number) => Math.min(61, Math.max(2, Math.floor(32 + x * 9)))
    const v = this.positions
    for (let i = 0; i < v.length; i += 3) {
      const k = cell(v[i]) + 64 * cell(v[i + 2])
      field[k] = Math.max(field[k], v[i + 1])
    }
    for (let i = 0; i < v.length; i += 3) {
      const k = cell(v[i]) + 64 * cell(v[i + 2])
      let occ = 0
      for (let j = -2; j <= 2; j++)
        for (let m = -2; m <= 2; m++) {
          const delta = field[k + j + m * 64] - v[i + 1] - 0.08
          occ += Math.min(1, Math.max(0, delta * 1.94))
        }
      const sun = 1 - 0.023 * occ
      this.colors[i] *= sun
      this.colors[i + 1] *= sun
      this.colors[i + 2] *= 0.18 + 0.82 * sun
    }
  }
  mesh(material: T.MeshLambertMaterial, submerged = false) {
    // Reserve a separate UV range for the submerged pass.
    if (submerged) for (let i = 0; i < this.uv.length; i += 2) this.uv[i] += 4
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    geometry.boundingBox?.expandByScalar(0.155)
    return new T.Mesh(geometry, material)
  }
}
