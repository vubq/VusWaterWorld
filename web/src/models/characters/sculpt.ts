import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import type { Joint, Rig } from './rig'

// Cross sections are [height, half-width, depth, centre X, centre Z].
export type Ring = [number, number, number, number?, number?]
type Blend = readonly (readonly [joint: Joint, y: number])[]
type Binding = Joint | Blend

export function tone(color: string, factor: number) {
  return '#' + new T.Color(color).multiplyScalar(factor).getHexString()
}

export class Sculpt extends Model {
  private spans: { start: number; binding: Binding }[] = []
  use(binding: Binding) {
    this.spans.push({ start: this.vertexCount, binding })
    return this
  }

  // Low-poly elliptical sections with optional squared sides.
  loft(c: string, rings: Ring[], sides = 10, round = 1) {
    const vertices: number[] = []
    const curve = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), round)
    const points = rings.map(([y, w, h, x = 0, z = 0]) =>
      Array.from({ length: sides }, (_, i): Point => {
        const a = ((i + 0.5) * Math.PI * 2) / sides
        return [x + w * curve(Math.sin(a)), y, z + h * curve(Math.cos(a))]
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
    for (let i = 1; i < sides - 1; i++)
      vertices.push(...first[0], ...first[i + 1], ...first[i], ...last[0], ...last[i], ...last[i + 1])
    this.add(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(vertices, 3)),
      c,
    )
  }

  // Tapered ribbon of faceted hair, cloth, or facial detail.
  lock(c: string, path: [number, number, number, number][], depth = 0.55) {
    const vertices: number[] = []
    const points = path.map(([x, y, z]) => new T.Vector3(x, y, z))
    const rings = path.map(([, , , r], i) => {
      const dir = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize()
      const u = new T.Vector3(0, 0, 1).cross(dir)
      if (u.lengthSq() < 0.001) u.set(1, 0, 0)
      u.normalize()
      const v = dir.clone().cross(u)
      return Array.from({ length: 6 }, (_, k) => {
        const a = (k * Math.PI) / 3
        return points[i]
          .clone()
          .addScaledVector(u, r * Math.cos(a))
          .addScaledVector(v, r * depth * Math.sin(a))
          .toArray()
      })
    })
    for (let j = 1; j < rings.length; j++)
      for (let i = 0; i < 6; i++) {
        const a = rings[j - 1],
          b = rings[j],
          k = (i + 1) % 6
        vertices.push(...a[i], ...a[k], ...b[k], ...a[i], ...b[k], ...b[i])
      }
    for (let i = 1; i < 5; i++) {
      const a = rings[0],
        b = rings[rings.length - 1]
      vertices.push(...a[0], ...a[i + 1], ...a[i], ...b[0], ...b[i], ...b[i + 1])
    }
    this.add(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(vertices, 3)),
      c,
    )
  }

  skin(rig: Rig, name: string) {
    const { geometry, material } = this.mesh()
    const positions = geometry.getAttribute('position')
    const indices = new Uint16Array(positions.count * 4)
    const weights = new Float32Array(indices.length)
    for (const [n, { start, binding }] of this.spans.entries()) {
      const end = this.spans[n + 1]?.start ?? positions.count
      for (let i = start; i < end; i++) {
        const k = i * 4
        if (typeof binding === 'string') {
          indices[k] = rig.indices[binding]
          weights[k] = 1
        } else {
          const y = positions.getY(i)
          let j = 0
          while (j < binding.length - 2 && y > binding[j + 1][1]) j++
          const [a, low] = binding[j],
            [b, high] = binding[j + 1]
          const t = T.MathUtils.clamp((y - low) / (high - low), 0, 1)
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
      }
    }
    geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4))
    geometry.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    const mesh = new T.SkinnedMesh(geometry, material)
    mesh.name = name
    mesh.castShadow = true
    mesh.frustumCulled = false
    mesh.layers.enable(1)
    rig.root.add(mesh)
    mesh.bind(rig.skeleton, new T.Matrix4())
    return mesh
  }
}
