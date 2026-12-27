import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Point } from '../../../render/geometry'
import { mapTileUv, salvageMaterial, type SurfaceTile } from './material'

export const side: Point = [Math.PI / 2, 0, 0]
export const pale = '#efe1bd',
  steel = '#6f7d86',
  tar = '#2c3842',
  rust = '#9e4c2e'

const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const colorCache = new Map<string, T.Color>()
function tint(c: string) {
  let col = colorCache.get(c)
  if (!col) colorCache.set(c, (col = new T.Color(c)))
  return col
}

type ProjectUv = (x: number, y: number, z: number) => [number, number]

// Indexed smooth-shaded mesh builder dedicated to salvage items.
// Shared vertices produce soft organic shading across curved shells, while
// separate primitive calls meet at crisp hard seams — matching map & timber craft.
export class SalvageMesh {
  private positions: number[] = []
  private colors: number[] = []
  private uvs: number[] = []
  private indices: number[] = []

  get vertexCount() {
    return this.positions.length / 3
  }

  vertex([x, y, z]: Point, color: string, tile: SurfaceTile = 'plain', u = 0.5, v = 0.5, light = 1) {
    const { r, g, b } = tint(color)
    const [tu, tv] = mapTileUv(tile, u, v)
    this.positions.push(x, y, z)
    // Sun-bleached pigments keep their identifying hue. Bare fibre and wood
    // lose more chroma than a painted metal stripe or a foil label.
    const fade = tile === 'wood' || tile === 'hemp' ? 0.24 : tile === 'metal' ? 0.07 : 0.135
    const neutral = (r * 0.27 + g * 0.64 + b * 0.09) * fade
    const pigment = 1 - fade
    this.colors.push(
      (r * pigment + neutral) * light,
      (g * pigment + neutral) * light,
      (b * pigment + neutral) * light,
    )
    this.uvs.push(tu, tv)
    return this.positions.length / 3 - 1
  }

  tri(a: number, b: number, c: number) {
    this.indices.push(a, b, c)
  }

  quad(a: number, b: number, c: number, d: number) {
    this.indices.push(a, b, c, a, c, d)
  }

  // Bridge two consecutive rings of a parametric shell.
  row(n: number, loop = true) {
    const start = this.vertexCount - n
    for (let j = 0; j < (loop ? n : n - 1); j++) {
      const i = start + j,
        k = start + ((j + 1) % n)
      this.quad(i - n, k - n, k, i)
    }
  }

  // Bake soft contact ambient occlusion and wet waterline darkening into vertices.
  shade(first: number, light: (x: number, y: number, z: number) => number) {
    for (let i = first * 3; i < this.positions.length; i += 3) {
      const s = light(this.positions[i], this.positions[i + 1], this.positions[i + 2])
      this.colors[i] *= s
      this.colors[i + 1] *= s
      this.colors[i + 2] *= s
    }
  }

  // Apply gentle wet-bottom darkening below the ocean waterline across the whole prop.
  waterline(wetness = 0.24, level = 0.01) {
    for (let i = 0; i < this.positions.length; i += 3) {
      const y = this.positions[i + 1]
      const wet = 1 - T.MathUtils.smoothstep(y, level - 0.11, level + 0.045)
      const factor = 1 - wetness * wet
      this.colors[i] *= factor
      this.colors[i + 1] *= factor * (1 - 0.02 * wet)
      this.colors[i + 2] *= factor * (1 + 0.04 * wet)
    }
  }

  // Append an existing BufferGeometry (keeps smooth normals/indices, maps UV to tile).
  // Set weld=true to weld duplicate positions within this single shell so non-indexed
  // primitives like RoundedBoxGeometry gain smooth bevel normals and ~6x fewer vertices.
  add(
    geo: T.BufferGeometry,
    color: string,
    tile: SurfaceTile = 'plain',
    pos: Point = [0, 0, 0],
    scale: Point = [1, 1, 1],
    rot: Point | T.Quaternion = [0, 0, 0],
    project?: ProjectUv,
    uvScale: [number, number] = [1, 1],
    weld = false,
  ) {
    const q = rot instanceof T.Quaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot))
    const mat = new T.Matrix4().compose(new T.Vector3(...pos), q, new T.Vector3(...scale))
    const pAttr = geo.getAttribute('position')
    const uvAttr = geo.getAttribute('uv')
    const start = this.vertexCount
    const v = new T.Vector3()
    if (weld) {
      const table = new Map<string, number>()
      const idx = geo.index
      const count = idx ? idx.count : pAttr.count
      for (let i = 0; i < count; i++) {
        const src = idx ? idx.getX(i) : i
        v.fromBufferAttribute(pAttr, src).applyMatrix4(mat)
        const key = `${Math.round(v.x * 5000)},${Math.round(v.y * 5000)},${Math.round(v.z * 5000)}`
        let out = table.get(key)
        if (out === undefined) {
          const [u, tv] = project
            ? project(v.x, v.y, v.z)
            : uvAttr
              ? [uvAttr.getX(src) * uvScale[0], uvAttr.getY(src) * uvScale[1]]
              : [0.5, 0.5]
          out = this.vertex([v.x, v.y, v.z], color, tile, u, tv)
          table.set(key, out)
        }
        this.indices.push(out)
      }
    } else {
      for (let i = 0; i < pAttr.count; i++) {
        v.fromBufferAttribute(pAttr, i).applyMatrix4(mat)
        const [u, tv] = project
          ? project(v.x, v.y, v.z)
          : uvAttr
            ? [uvAttr.getX(i) * uvScale[0], uvAttr.getY(i) * uvScale[1]]
            : [0.5, 0.5]
        this.vertex([v.x, v.y, v.z], color, tile, u, tv)
      }
      const idx = geo.index
      if (idx) {
        for (let i = 0; i < idx.count; i++) this.indices.push(start + idx.getX(i))
      } else {
        for (let i = 0; i < pAttr.count; i++) this.indices.push(start + i)
      }
    }
    geo.dispose()
    return start
  }

  roundedBox(
    color: string,
    tile: SurfaceTile,
    pos: Point,
    [w, h, d]: Point,
    radius: number,
    segments = 2,
    rot: Point = [0, 0, 0],
    project?: ProjectUv,
  ) {
    const r = Math.min(radius, Math.min(w, h, d) * 0.45)
    const span = Math.max(w, h, d, 0.05)
    const uv =
      project ??
      ((x: number, y: number, z: number): [number, number] => [
        0.5 + (z - pos[2]) / span,
        0.5 + (x - pos[0] + (y - pos[1]) * 0.65) / span,
      ])
    return this.add(
      new RoundedBoxGeometry(w, h, d, segments, r),
      color,
      tile,
      pos,
      [1, 1, 1],
      rot,
      uv,
      [1, 1],
      true,
    )
  }

  box(
    color: string,
    tile: SurfaceTile,
    pos: Point,
    size: Point,
    rot: Point = [0, 0, 0],
    project?: ProjectUv,
  ) {
    return this.add(new T.BoxGeometry(...size), color, tile, pos, [1, 1, 1], rot, project)
  }

  cyl(
    color: string,
    tile: SurfaceTile,
    pos: Point,
    rb: number,
    h: number,
    radial = 16,
    rt = rb,
    rot: Point = [0, 0, 0],
    openEnded = false,
    uvScale: [number, number] = [1, 1],
  ) {
    return this.add(
      new T.CylinderGeometry(rt, rb, h, radial, 1, openEnded),
      color,
      tile,
      pos,
      [1, 1, 1],
      rot,
      undefined,
      uvScale,
    )
  }

  rod(
    color: string,
    tile: SurfaceTile,
    a: Point,
    b: Point,
    rb: number,
    radial = 12,
    rt = rb,
    openEnded = false,
  ) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a))
    const q = new T.Quaternion().setFromUnitVectors(up, d.clone().normalize())
    return this.add(
      new T.CylinderGeometry(rt, rb, d.length(), radial, 1, openEnded),
      color,
      tile,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      [1, 1, 1],
      q,
    )
  }

  // Smooth curved tube (ropes, cords, stems, handles) with continuous length UV.
  tube(
    color: string,
    tile: SurfaceTile,
    points: Point[],
    radius: number | ((t: number) => number),
    tubularSegments = points.length * 6,
    radialSegments = 10,
    closed = false,
    uvRepeat = 2,
  ) {
    const start = this.vertexCount
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      closed,
    )
    const frames = curve.computeFrenetFrames(tubularSegments, closed)
    const p = new T.Vector3()
    const count = closed ? tubularSegments : tubularSegments
    for (let i = 0; i <= count; i++) {
      const t = i / count
      curve.getPointAt(t, p)
      const N = frames.normals[i]
      const B = frames.binormals[i]
      const rad = typeof radius === 'function' ? radius(t) : radius
      for (let j = 0; j < radialSegments; j++) {
        const a = (tau * j) / radialSegments
        const ca = Math.cos(a),
          sa = Math.sin(a)
        this.vertex(
          [
            p.x + rad * (ca * N.x + sa * B.x),
            p.y + rad * (ca * N.y + sa * B.y),
            p.z + rad * (ca * N.z + sa * B.z),
          ],
          color,
          tile,
          t * uvRepeat,
          j / radialSegments,
        )
      }
      if (i) this.row(radialSegments)
    }
    if (!closed) {
      // Cap both ends cleanly.
      const capStart = this.vertex(points[0], color, tile, 0.5, 0.5, 0.85)
      for (let j = 0; j < radialSegments; j++)
        this.tri(capStart, start + ((j + 1) % radialSegments), start + j)
      const lastRing = start + count * radialSegments
      const capEnd = this.vertex(points[points.length - 1], color, tile, 0.5, 0.5, 0.85)
      for (let j = 0; j < radialSegments; j++)
        this.tri(capEnd, lastRing + j, lastRing + ((j + 1) % radialSegments))
    }
    return start
  }

  // Smooth surface of revolution along Z axis (for spindle floats, bamboo, caps, rolled canvas).
  latheZ(
    color: string | ((t: number) => string),
    tile: SurfaceTile,
    profile: readonly (readonly [z: number, r: number, light?: number])[],
    radial = 18,
    centerY = 0,
    capEnds = true,
    uvRepeat: [number, number] = [1, 1],
    warp?: (z: number, a: number) => [number, number, number],
  ) {
    const start = this.vertexCount
    const n = profile.length
    for (let i = 0; i < n; i++) {
      const [z, r, lit = 1] = profile[i]
      const t = i / Math.max(1, n - 1)
      const col = typeof color === 'function' ? color(t) : color
      for (let j = 0; j < radial; j++) {
        const a = (tau * j) / radial
        const [dx, dy, dr] = warp ? warp(z, a) : [0, 0, 0]
        const rad = Math.max(0.0005, r + dr)
        this.vertex(
          [Math.cos(a) * rad + dx, centerY + Math.sin(a) * rad + dy, z],
          col,
          tile,
          t * uvRepeat[0],
          (j / radial) * uvRepeat[1],
          lit,
        )
      }
      if (i) this.row(radial)
    }
    if (capEnds && profile.length >= 2) {
      const firstZ = profile[0][0]
      const lastZ = profile[n - 1][0]
      const c0 = typeof color === 'function' ? color(0) : color
      const c1 = typeof color === 'function' ? color(1) : color
      const bCenter = this.vertex([0, centerY, firstZ], c0, tile, 0.5, 0.5, 0.84)
      for (let j = 0; j < radial; j++) this.tri(bCenter, start + ((j + 1) % radial), start + j)
      const lastRing = start + (n - 1) * radial
      const tCenter = this.vertex([0, centerY, lastZ], c1, tile, 0.5, 0.5, 0.84)
      for (let j = 0; j < radial; j++) this.tri(tCenter, lastRing + j, lastRing + ((j + 1) % radial))
    }
    return start
  }

  // Smooth sculpted ellipsoid (gas bladders, rounded knobs, organic stones).
  ellipsoid(
    color: string | ((phi: number, a: number) => string),
    tile: SurfaceTile,
    [cx, cy, cz]: Point,
    [rx, ry, rz]: Point,
    radial = 12,
    rings = 7,
    warp?: (phi: number, a: number) => number,
  ) {
    const start = this.vertexCount
    for (let j = 0; j <= rings; j++) {
      const v = j / rings
      const phi = (v - 0.5) * Math.PI * 0.985
      const cp = Math.cos(phi),
        sp = Math.sin(phi)
      for (let i = 0; i < radial; i++) {
        const a = (-tau * i) / radial
        const w = warp ? warp(phi, a) : 1
        const col = typeof color === 'function' ? color(phi, a) : color
        this.vertex(
          [cx + rx * cp * Math.cos(a) * w, cy + ry * sp * w, cz + rz * cp * Math.sin(a) * w],
          col,
          tile,
          i / radial,
          v,
          0.78 + 0.25 * sp,
        )
      }
      if (j) this.row(radial)
    }
    return start
  }

  scale(factor: number) {
    for (let i = 0; i < this.positions.length; i++) this.positions[i] *= factor
  }

  // Calibrate horizontal contact radius to exact Rust centimetre spec before driftScale (0.8)
  // while keeping 3D rotating drift clearance strictly inside 0.445 (< 0.45 limit).
  fitRadius(cm: number, driftScaleFactor = 0.8) {
    let maxR = 0
    for (let i = 0; i < this.positions.length; i += 3) {
      maxR = Math.max(maxR, Math.hypot(this.positions[i], this.positions[i + 2]))
    }
    if (maxR > 1e-6) {
      const target = cm / (100 * driftScaleFactor)
      const k = target / maxR
      for (let i = 0; i < this.positions.length; i += 3) {
        this.positions[i] *= k
        this.positions[i + 2] *= k
      }
    }
    const max3d = 0.444 / driftScaleFactor
    for (let i = 0; i < this.positions.length; i += 3) {
      const r3 = Math.hypot(this.positions[i], this.positions[i + 1], this.positions[i + 2])
      if (r3 > max3d) {
        const yMax = Math.sqrt(
          Math.max(0, max3d * max3d - this.positions[i] ** 2 - this.positions[i + 2] ** 2),
        )
        this.positions[i + 1] =
          Math.sign(this.positions[i + 1]) * Math.min(Math.abs(this.positions[i + 1]), yMax)
      }
    }
  }

  mesh() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(this.uvs, 2))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    const box = geometry.boundingBox!
    const m = new T.Mesh(geometry, salvageMaterial())
    // Half spans at game scale, independent of the contact radius used by Rust.
    m.userData.washX = (box.max.x - box.min.x) * 0.5
    m.userData.washZ = (box.max.z - box.min.z) * 0.5
    m.castShadow = false
    m.receiveShadow = true
    return m
  }
}
