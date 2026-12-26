import * as T from 'three'

export type Point = [number, number, number]
const cube = new T.BoxGeometry()
const gem = new T.DodecahedronGeometry(0.5)
const material = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })
const tint = new T.Color()
const axis = new T.Vector3(0, 1, 0)
// Bake local transforms and palette into one draw per independently moving model.
export class Model {
  private positions: number[] = []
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
    for (let i = first * 3; i < this.positions.length; i += 3)
      uv.push(...project(this.positions[i], this.positions[i + 1], this.positions[i + 2]))
  }
  add(
    geo: T.BufferGeometry,
    c: string,
    p: Point = [0, 0, 0],
    s: Point = [1, 1, 1],
    rot: Point | T.Quaternion = [0, 0, 0],
  ) {
    const q = rot instanceof T.Quaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot))
    const mat = new T.Matrix4().compose(new T.Vector3(...p), q, new T.Vector3(...s))
    const color = new T.Color(c),
      pos = geo.getAttribute('position'),
      idx = geo.index,
      v = new T.Vector3()
    for (let i = 0; i < (idx?.count ?? pos.count); i++) {
      v.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(mat)
      this.positions.push(v.x, v.y, v.z)
      this.colors.push(color.r, color.g, color.b)
    }
  }
  box(c: string, p: Point, s: Point, r?: Point) {
    this.add(cube, c, p, s, r)
  }
  gem(c: string, p: Point, s: Point, r?: Point) {
    this.add(gem, c, p, s, r)
  }
  cyl(c: string, p: Point, r: number, h: number, n = 10, rt = r, rot?: Point) {
    this.add(new T.CylinderGeometry(rt, r, h, n, 1), c, p, undefined, rot)
  }
  rod(c: string, a: Point, b: Point, r: number, n = 7, rt = r) {
    const d = new T.Vector3(...b).sub(new T.Vector3(...a))
    this.add(
      new T.CylinderGeometry(rt, r, d.length(), n),
      c,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      undefined,
      new T.Quaternion().setFromUnitVectors(axis, d.normalize()),
    )
  }
  rope(c: string, pts: Point[], r = 0.012, closed = false) {
    this.add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          pts.map((p) => new T.Vector3(...p)),
          closed,
        ),
        pts.length * 4,
        r,
        5,
        closed,
      ),
      c,
    )
  }
  tri(c: string, a: Point, b: Point, d: Point) {
    // Procedural scenery emits many individual facets. Write directly to the
    // same vertex stream without allocating a BufferGeometry per triangle.
    tint.set(c)
    this.positions.push(...a, ...b, ...d)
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
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.computeVertexNormals()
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
