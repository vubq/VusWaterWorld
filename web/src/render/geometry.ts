import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export type Point = [number, number, number]
const cube = new T.BoxGeometry()
const gem = new T.DodecahedronGeometry(0.5)
const roundedCache = new Map<string, RoundedBoxGeometry>()
function roundedCube(w: number, h: number, d: number, bevel: number, segs: number) {
  const r = Math.min(bevel, Math.min(w, h, d) * 0.44)
  const key = `${w.toFixed(4)}:${h.toFixed(4)}:${d.toFixed(4)}:${r.toFixed(4)}:${segs}`
  let g = roundedCache.get(key)
  if (!g) roundedCache.set(key, (g = new RoundedBoxGeometry(w, h, d, segs, r)))
  return g
}

const material = new T.MeshLambertMaterial({
  vertexColors: true,
  flatShading: false,
  side: T.DoubleSide,
})
const tint = new T.Color()
const axis = new T.Vector3(0, 1, 0)
const eA = new T.Vector3(),
  eB = new T.Vector3(),
  fN = new T.Vector3()

// Bake local transforms, analytic normals and palette into one draw per independently moving model.
export class Model {
  private positions: number[] = []
  private normals: number[] = []
  get vertexCount() {
    return this.positions.length / 3
  }
  get empty() {
    return this.positions.length === 0
  }
  private colors: number[] = []
  private surface = material
  private uvs?: number[]

  // Bake soft contact darkening into local vertex colours once at assembly time.
  shade(first: number, light: (x: number, y: number, z: number) => number) {
    for (let i = first * 3; i < this.positions.length; i += 3) {
      const amount = light(this.positions[i], this.positions[i + 1], this.positions[i + 2])
      this.colors[i] *= amount
      this.colors[i + 1] *= amount
      this.colors[i + 2] *= amount
    }
  }

  // Project only the newly emitted primitive, in its own space before scoped scaling.
  // Unpainted faces in a textured batch sample the neutral corner of the same atlas.
  texture(
    first: number,
    atlas: T.MeshLambertMaterial,
    project: (x: number, y: number, z: number) => [number, number],
  ) {
    if (this.uvs && this.surface !== atlas) throw Error('Mixed atlases in one model')
    this.surface = atlas
    const uv = (this.uvs ??= [])
    while (uv.length < first * 2) uv.push(0, 0)
    for (let i = first * 3, u = first * 2; i < this.positions.length; i += 3, u += 2) {
      const [tu, tv] = project(this.positions[i], this.positions[i + 1], this.positions[i + 2])
      uv[u] = tu
      uv[u + 1] = tv
    }
  }

  add(
    geo: T.BufferGeometry,
    c: string,
    p: Point = [0, 0, 0],
    s: Point = [1, 1, 1],
    rot: Point | T.Quaternion = [0, 0, 0],
  ) {
    if (!geo.getAttribute('normal')) geo.computeVertexNormals()
    const q = rot instanceof T.Quaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot))
    const mat = new T.Matrix4().compose(new T.Vector3(...p), q, new T.Vector3(...s))
    const nMat = new T.Matrix3().getNormalMatrix(mat)
    const color = new T.Color(c),
      pos = geo.getAttribute('position'),
      nrm = geo.getAttribute('normal'),
      idx = geo.index,
      v = new T.Vector3(),
      n = new T.Vector3()
    for (let i = 0; i < (idx?.count ?? pos.count); i++) {
      const k = idx ? idx.getX(i) : i
      v.fromBufferAttribute(pos, k).applyMatrix4(mat)
      n.fromBufferAttribute(nrm, k).applyMatrix3(nMat).normalize()
      this.positions.push(v.x, v.y, v.z)
      this.normals.push(n.x, n.y, n.z)
      this.colors.push(color.r, color.g, color.b)
    }
  }

  box(c: string, p: Point, s: Point, r?: Point) {
    this.add(cube, c, p, s, r)
  }

  chamferBox(c: string, p: Point, s: Point, bevel = 0.016, r?: Point, segs = 1) {
    this.add(roundedCube(s[0], s[1], s[2], bevel, segs), c, p, [1, 1, 1], r)
  }

  gem(c: string, p: Point, s: Point, r?: Point) {
    this.add(gem, c, p, s, r)
  }

  cyl(c: string, p: Point, r: number, h: number, n = 14, rt = r, rot?: Point, openEnded = false) {
    const g = new T.CylinderGeometry(rt, r, h, n, 1, openEnded)
    this.add(g, c, p, undefined, rot)
    g.dispose()
  }

  rod(c: string, a: Point, b: Point, r: number, n = 10, rt = r, openEnded = false) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a))
    const len = d.length()
    if (len < 1e-6) return
    const g = new T.CylinderGeometry(rt, r, len, n, 1, openEnded)
    this.add(
      g,
      c,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      undefined,
      new T.Quaternion().setFromUnitVectors(axis, d.divideScalar(len)),
    )
    g.dispose()
  }

  rope(c: string, pts: Point[], r = 0.012, closed = false, radial = 8) {
    const g = new T.TubeGeometry(
      new T.CatmullRomCurve3(
        pts.map((p) => new T.Vector3(...p)),
        closed,
      ),
      pts.length * 5,
      r,
      radial,
      closed,
    )
    this.add(g, c)
    g.dispose()
  }

  // Smooth surface of revolution around a vertical (+Y) or arbitrary axis.
  latheY(
    c: string | ((t: number) => string),
    center: Point,
    profile: readonly (readonly [y: number, r: number])[],
    radial = 16,
    rot?: Point,
  ) {
    const q = rot ? new T.Quaternion().setFromEuler(new T.Euler(...rot)) : undefined
    const rings: { p: Point; n: Point; col: T.Color }[][] = []
    const count = profile.length
    for (let i = 0; i < count; i++) {
      const [y, rad] = profile[i]
      const prev = profile[Math.max(0, i - 1)]
      const next = profile[Math.min(count - 1, i + 1)]
      const dy = next[0] - prev[0]
      const dr = next[1] - prev[1]
      const len = Math.hypot(dy, dr) || 1
      const nr = dy / len,
        ny = -dr / len
      const col = new T.Color(typeof c === 'function' ? c(i / Math.max(1, count - 1)) : c)
      const ring: { p: Point; n: Point; col: T.Color }[] = []
      for (let j = 0; j < radial; j++) {
        const a = (j / radial) * Math.PI * 2
        const ca = Math.cos(a),
          sa = Math.sin(a)
        eA.set(ca * rad, y, sa * rad)
        eB.set(ca * nr, ny, sa * nr).normalize()
        if (q) {
          eA.applyQuaternion(q)
          eB.applyQuaternion(q)
        }
        ring.push({
          p: [center[0] + eA.x, center[1] + eA.y, center[2] + eA.z],
          n: [eB.x, eB.y, eB.z],
          col,
        })
      }
      rings.push(ring)
    }
    const pushV = (v: { p: Point; n: Point; col: T.Color }) => {
      this.positions.push(v.p[0], v.p[1], v.p[2])
      this.normals.push(v.n[0], v.n[1], v.n[2])
      this.colors.push(v.col.r, v.col.g, v.col.b)
    }
    for (let i = 1; i < count; i++) {
      const r0 = rings[i - 1],
        r1 = rings[i]
      for (let j = 0; j < radial; j++) {
        const k = (j + 1) % radial
        // Outward CCW winding around +Y: (r0[j], r0[k], r1[k]) has normal pointing outward.
        pushV(r0[j])
        pushV(r1[k])
        pushV(r0[k])
        pushV(r0[j])
        pushV(r1[j])
        pushV(r1[k])
      }
    }
  }

  tri(c: string, a: Point, b: Point, d: Point, na?: Point, nb?: Point, nd?: Point) {
    tint.set(c)
    this.positions.push(...a, ...b, ...d)
    if (na && nb && nd) {
      this.normals.push(...na, ...nb, ...nd)
    } else {
      eA.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
      eB.set(d[0] - a[0], d[1] - a[1], d[2] - a[2])
      fN.crossVectors(eA, eB).normalize()
      this.normals.push(fN.x, fN.y, fN.z, fN.x, fN.y, fN.z, fN.x, fN.y, fN.z)
    }
    const { r, g, b: blue } = tint
    this.colors.push(r, g, blue, r, g, blue, r, g, blue)
  }

  scoped(origin: Point, scale: number, draw: () => void) {
    const start = this.positions.length
    draw()
    const [ox, oy, oz] = origin
    for (let i = start; i < this.positions.length; i += 3) {
      this.positions[i] = ox + (this.positions[i] - ox) * scale
      this.positions[i + 1] = oy + (this.positions[i + 1] - oy) * scale
      this.positions[i + 2] = oz + (this.positions[i + 2] - oz) * scale
    }
  }

  mesh() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    if (this.uvs) {
      const uv = new Float32Array(this.vertexCount * 2)
      uv.set(this.uvs)
      geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
    }
    const m = new T.Mesh(geometry, this.surface)
    m.castShadow = m.receiveShadow = true
    return m
  }
}
