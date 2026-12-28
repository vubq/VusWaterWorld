import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import { fitHead, type Joint, type Rig } from './rig'

// Cross sections are [height, half-width, depth, centre X, centre Z].
export type Ring = [number, number, number, number?, number?]
type Blend = readonly (readonly [joint: Joint, coordinate: number])[]
type Binding = Joint | Blend
type Coordinate = (y: number, z: number) => number
type Profile = (ring: Ring, sin: number, cos: number) => Point

const orbSmall = new T.IcosahedronGeometry(0.5, 1)
const orbLarge = new T.IcosahedronGeometry(0.5, 2)
const characterMaterial = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
const creaseCos = Math.cos((64 * Math.PI) / 180)
const quant = 1e5

function smoothNormals(geometry: T.BufferGeometry, parts: number[]) {
  const pos = geometry.getAttribute('position')
  const count = pos.count
  const normals = new Float32Array(count * 3)
  const ranges = [...parts, count]
  const ax = new T.Vector3(),
    bx = new T.Vector3(),
    cx = new T.Vector3()
  const e1 = new T.Vector3(),
    e2 = new T.Vector3(),
    fn = new T.Vector3()

  for (let p = 0; p < parts.length; p++) {
    const start = ranges[p],
      end = ranges[p + 1]
    const tris = Math.floor((end - start) / 3)
    if (tris <= 0) continue

    const faceNormals = new Float32Array(tris * 3)
    const cornerWeights = new Float32Array(tris * 3)
    const buckets = new Map<string, number[]>()

    for (let t = 0; t < tris; t++) {
      const i0 = start + t * 3,
        i1 = i0 + 1,
        i2 = i0 + 2
      ax.fromBufferAttribute(pos, i0)
      bx.fromBufferAttribute(pos, i1)
      cx.fromBufferAttribute(pos, i2)
      e1.subVectors(bx, ax)
      e2.subVectors(cx, ax)
      fn.crossVectors(e1, e2)
      const len = fn.length()
      if (len > 1e-12) {
        fn.divideScalar(len)
        faceNormals[t * 3] = fn.x
        faceNormals[t * 3 + 1] = fn.y
        faceNormals[t * 3 + 2] = fn.z
        const l01 = e1.length(),
          l02 = e2.length()
        const e12x = cx.x - bx.x,
          e12y = cx.y - bx.y,
          e12z = cx.z - bx.z
        const l12 = Math.hypot(e12x, e12y, e12z)
        if (l01 > 1e-12 && l02 > 1e-12 && l12 > 1e-12) {
          cornerWeights[t * 3] = Math.acos(T.MathUtils.clamp(e1.dot(e2) / (l01 * l02), -1, 1))
          cornerWeights[t * 3 + 1] = Math.acos(
            T.MathUtils.clamp((-e1.x * e12x - e1.y * e12y - e1.z * e12z) / (l01 * l12), -1, 1),
          )
          cornerWeights[t * 3 + 2] = Math.acos(
            T.MathUtils.clamp((e2.x * e12x + e2.y * e12y + e2.z * e12z) / (l02 * l12), -1, 1),
          )
        }
      }
      for (let c = 0; c < 3; c++) {
        const vi = i0 + c
        const key = `${Math.round(pos.getX(vi) * quant)},${Math.round(pos.getY(vi) * quant)},${Math.round(pos.getZ(vi) * quant)}`
        let list = buckets.get(key)
        if (!list) {
          list = []
          buckets.set(key, list)
        }
        list.push(t * 3 + c)
      }
    }

    for (const list of buckets.values()) {
      for (const local of list) {
        const t = Math.floor(local / 3)
        const nx = faceNormals[t * 3],
          ny = faceNormals[t * 3 + 1],
          nz = faceNormals[t * 3 + 2]
        let sx = 0,
          sy = 0,
          sz = 0
        for (const other of list) {
          const ot = Math.floor(other / 3)
          const onx = faceNormals[ot * 3],
            ony = faceNormals[ot * 3 + 1],
            onz = faceNormals[ot * 3 + 2]
          if (nx * onx + ny * ony + nz * onz >= creaseCos) {
            const w = cornerWeights[other]
            sx += onx * w
            sy += ony * w
            sz += onz * w
          }
        }
        const slen = Math.hypot(sx, sy, sz)
        const vi = (start + local) * 3
        if (slen > 1e-12) {
          normals[vi] = sx / slen
          normals[vi + 1] = sy / slen
          normals[vi + 2] = sz / slen
        } else if (nx || ny || nz) {
          normals[vi] = nx
          normals[vi + 1] = ny
          normals[vi + 2] = nz
        } else {
          normals[vi + 1] = 1
        }
      }
    }
  }
  geometry.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
}

export function tone(color: string, factor: number) {
  return '#' + new T.Color(color).multiplyScalar(factor).getHexString()
}

export class Sculpt extends Model {
  private spans: { start: number; binding: Binding; coordinate?: Coordinate }[] = []
  private parts: number[] = []
  use(binding: Binding, coordinate?: Coordinate) {
    this.spans.push({ start: this.vertexCount, binding, coordinate })
    return this
  }

  override add(geo: T.BufferGeometry, c: string, p?: Point, s?: Point, rot?: Point | T.Quaternion) {
    this.parts.push(this.vertexCount)
    super.add(geo, c, p, s, rot)
  }

  override gem(c: string, p: Point, s: Point, r?: Point) {
    const geo = Math.max(s[0], s[1], s[2]) > 0.1 ? orbLarge : orbSmall
    this.add(geo, c, p, s, r)
  }

  // A custom profile can continue a changing outline across joints in one surface.
  loft(c: string, rings: Ring[], sides = 14, round: number | Profile = 1) {
    const vertices: number[] = []
    const section: Profile = typeof round === 'function'
      ? round
      : ([y, w, h, x = 0, z = 0], sin, cos) => [
          x + w * Math.sign(sin) * Math.abs(sin) ** round,
          y,
          z + h * Math.sign(cos) * Math.abs(cos) ** round,
        ]
    const points = rings.map((ring) =>
      Array.from({ length: sides }, (_, i) => {
        const a = ((i + 0.5) * Math.PI * 2) / sides
        return section(ring, Math.sin(a), Math.cos(a))
      }),
    )
    for (let j = 1; j < points.length; j++)
      for (let i = 0; i < sides; i++) {
        const a = points[j - 1],
          b = points[j],
          k = (i + 1) % sides
        vertices.push(...a[i], ...a[k], ...b[k], ...a[i], ...b[k], ...b[i])
      }
    const first = points[0],
      last = points[points.length - 1]
    const fCenter = section(rings[0], 0, 0)
    const lCenter = section(rings[rings.length - 1], 0, 0)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides
      vertices.push(...fCenter, ...first[k], ...first[i], ...lCenter, ...last[i], ...last[k])
    }
    this.add(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(vertices, 3)),
      c,
    )
  }

  // Tapered ribbon of smooth stylized hair, cloth, or facial detail.
  lock(c: string, path: [number, number, number, number][], depth = 0.55, sides = 10) {
    const vertices: number[] = []
    let points = path.map(([x, y, z]) => new T.Vector3(x, y, z))
    let radii = path.map(([, , , r]) => r)
    if (points.length >= 3) {
      const curve = new T.CatmullRomCurve3(points, false, 'centripetal')
      const segs = points.length - 1
      const densePts: T.Vector3[] = []
      const denseRad: number[] = []
      for (let i = 0; i < segs; i++) {
        densePts.push(points[i])
        denseRad.push(radii[i])
        densePts.push(curve.getPoint((i + 0.5) / segs))
        denseRad.push((radii[i] + radii[i + 1]) * 0.5)
      }
      densePts.push(points[segs])
      denseRad.push(radii[segs])
      points = densePts
      radii = denseRad
    }
    const rings = points.map((pt, i) => {
      const r = radii[i]
      const dir = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize()
      const u = new T.Vector3(0, 0, 1).cross(dir)
      if (u.lengthSq() < 0.001) u.set(1, 0, 0)
      u.normalize()
      const v = dir.clone().cross(u)
      return Array.from({ length: sides }, (_, k) => {
        const a = (k * Math.PI * 2) / sides
        return pt
          .clone()
          .addScaledVector(u, r * Math.cos(a))
          .addScaledVector(v, r * depth * Math.sin(a))
          .toArray()
      })
    })
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < sides; i++) {
        const a = rings[j - 1],
          b = rings[j],
          k = (i + 1) % sides
        vertices.push(...a[i], ...a[k], ...b[k], ...a[i], ...b[k], ...b[i])
      }
    const a = rings[0],
      b = rings[rings.length - 1]
    const aCenter = points[0].toArray(),
      bCenter = points[points.length - 1].toArray()
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides
      vertices.push(...aCenter, ...a[k], ...a[i], ...bCenter, ...b[i], ...b[k])
    }
    this.add(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(vertices, 3)),
      c,
    )
  }

  skin(rig: Rig, name: string) {
    const { geometry } = this.mesh()
    const point = new T.Vector3()
    const positions = geometry.getAttribute('position')
    const indices = new Uint16Array(positions.count * 4)
    const weights = new Float32Array(indices.length)
    for (const [n, { start, binding, coordinate }] of this.spans.entries()) {
      const end = this.spans[n + 1]?.start ?? positions.count
      for (let i = start; i < end; i++) {
        const k = i * 4
        if (typeof binding === 'string') {
          indices[k] = rig.indices[binding]
          weights[k] = 1
        } else {
          const y = positions.getY(i)
          const coord = coordinate ? coordinate(y, positions.getZ(i)) : y
          let j = 0
          while (j < binding.length - 2 && coord > binding[j + 1][1]) j++
          const [a, low] = binding[j],
            [b, high] = binding[j + 1]
          const t = T.MathUtils.clamp((coord - low) / (high - low), 0, 1)
          // glTF requires unique influences and zero indices for unused channels.
          if (a === b || t === 0 || t === 1) {
            indices[k] = rig.indices[t === 1 ? b : a]
            weights[k] = 1
          } else {
            indices[k] = rig.indices[a]
            indices[k + 1] = rig.indices[b]
            weights[k] = 1 - t
            weights[k + 1] = t
          }
        }
        // Work in authored space until after assigning weights; softly blend the neck seam.
        const headWeight =
          rig.headInfluence[indices[k]] * weights[k] + rig.headInfluence[indices[k + 1]] * weights[k + 1]
        if (headWeight) {
          fitHead(point.fromBufferAttribute(positions, i), headWeight)
          positions.setXYZ(i, point.x, point.y, point.z)
        }
      }
    }
    smoothNormals(geometry, this.parts)
    geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4))
    geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    const mesh = new T.SkinnedMesh(geometry, characterMaterial)
    mesh.name = name
    mesh.castShadow = true
    mesh.frustumCulled = false
    mesh.layers.enable(1)
    rig.root.add(mesh)
    mesh.bind(rig.skeleton, new T.Matrix4())
    return mesh
  }
}
