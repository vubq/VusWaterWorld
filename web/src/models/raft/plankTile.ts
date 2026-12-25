import * as T from 'three'
import { Model, type Point } from '../../render/geometry'

// Harmonious warm honey-cedar palette with de-clumped coordinate hashing.
const palette = ['#e29e57', '#ecb16c', '#d8904b', '#f0bb76', '#e7a660', '#d38a46', '#f2bf7c']
export const rows = [-1, 0, 1] as const
export const spacing = 0.33

export function finish(x: number, z: number, row: number) {
  const seed = Math.abs(31 * x + 19 * z + 11 * row + 5 * x * z + 7)
  return {
    color: palette[seed % 7],
    offset: Math.sin(seed * 1.7) * 0.14,
    length: 0.16 + (seed % 5) * 0.055,
  }
}

function shade(hex: string, factor: number) {
  const c = new T.Color(hex)
  c.setRGB(Math.min(1, c.r * factor), Math.min(1, c.g * factor), Math.min(1, c.b * factor))
  return '#' + c.getHexString()
}

function quad(m: Model, color: string, a: Point, b: Point, c: Point, d: Point) {
  m.tri(color, a, b, c)
  m.tri(color, a, c, d)
}

// Sculpted 8-facet chamfered plank. Emits the flat top face FIRST with the exact
// unmodified color so InstancedMesh tinting matches staged construction vertices.
function plank(m: Model, z: number, color: string) {
  const x0 = -0.497,
    x1 = 0.497
  const ix0 = x0 + 0.01,
    ix1 = x1 - 0.01
  const z0 = z - 0.156,
    z1 = z + 0.156
  const iz0 = z0 + 0.014,
    iz1 = z1 - 0.014
  const yTop = 0,
    yBev = -0.011,
    yBot = -0.098

  // Flat top face (+Y), unmodified color for tests/models.py colour-match invariant.
  quad(m, color, [ix0, yTop, iz0], [ix0, yTop, iz1], [ix1, yTop, iz1], [ix1, yTop, iz0])
  // Sunlit top bevel shoulders (all factors <= 1 so #ffffff template never clamps).
  quad(m, shade(color, 0.99), [ix1, yTop, iz0], [ix0, yTop, iz0], [x0, yBev, z0], [x1, yBev, z0])
  quad(m, shade(color, 0.95), [ix0, yTop, iz1], [ix1, yTop, iz1], [x1, yBev, z1], [x0, yBev, z1])
  quad(m, shade(color, 0.92), [ix0, yTop, iz0], [x0, yBev, z0], [x0, yBev, z1], [ix0, yTop, iz1])
  quad(m, shade(color, 0.92), [ix1, yTop, iz1], [x1, yBev, z1], [x1, yBev, z0], [ix1, yTop, iz0])
  // Warm vertical gap side walls & end faces (hidden bottom face omitted).
  quad(m, shade(color, 0.72), [x1, yBev, z0], [x0, yBev, z0], [x0, yBot, z0], [x1, yBot, z0])
  quad(m, shade(color, 0.72), [x0, yBev, z1], [x1, yBev, z1], [x1, yBot, z1], [x0, yBot, z1])
  quad(m, shade(color, 0.78), [x0, yBev, z0], [x0, yBot, z0], [x0, yBot, z1], [x0, yBev, z1])
  quad(m, shade(color, 0.78), [x1, yBev, z1], [x1, yBot, z1], [x1, yBot, z0], [x1, yBev, z0])
}

// Clean 3-part stylized wood grain cluster symmetrically centered on z + 0.083.
function mark(m: Model, x: number, z: number, length: number) {
  const cz = z + 0.083
  m.box('#c47c3e', [x, 0.0008, cz], [length * 0.98, 0.0024, 0.014])
  m.box('#f7d090', [x + length * 0.09, 0.0006, cz + 0.036], [length * 0.62, 0.002, 0.009])
  m.box('#bf763a', [x - length * 0.11, 0.0006, cz - 0.036], [length * 0.66, 0.002, 0.009])
}

// Two-tone 3D forged bronze-iron boat spikes (max.y = 0.0038 <= 0.0042).
function nails(m: Model, side: number) {
  for (const row of rows) {
    const x = side * 0.408
    const z = row * spacing + 0.052 * side
    m.cyl('#5b4c45', [x, 0.001, z], 0.0165, 0.0016, 6)
    m.cyl('#9c928a', [x, 0.0028, z], 0.0115, 0.002, 6, 0.0095)
  }
}

// Sculpted structural side runner reaching below the waterline even in a trough.
function runner(m: Model, x: number) {
  m.box('#9c5a30', [x, -0.145, 0], [0.19, 0.134, 1])
  m.box('#7c4524', [x, -0.283, 0], [0.19 * 0.94, 0.144, 0.98])
}

// Recessed sub-deck infill + two raised transverse cross-battens visible in seams.
function joists(m: Model) {
  m.box('#864c29', [0, -0.2165, 0], [0.62, 0.257, 1])
  for (const bz of [-0.24, 0.24]) m.box('#a66236', [0, -0.078, bz], [0.8, 0.02, 0.085])
}

function template(draw: (m: Model) => void) {
  const model = new Model()
  draw(model)
  return model.mesh()
}

export function deckTemplates() {
  return {
    frame: template((m) => {
      runner(m, -0.405)
      runner(m, 0.405)
      joists(m)
      nails(m, -1)
      nails(m, 1)
    }),
    board: template((m) => plank(m, 0, '#ffffff')),
    mark: template((m) => mark(m, 0, 0, 1)),
  }
}

// Same parts as deckTemplates, in exact 8-part build order matching floorPlan.
export function plankTile(x: number, z: number) {
  const m = new Model()
  const ends: number[] = []
  for (const side of [-1, 1]) {
    runner(m, side * 0.405)
    ends.push(m.vertexCount)
  }
  joists(m)
  ends.push(m.vertexCount)
  for (const row of rows) {
    const f = finish(x, z, row)
    plank(m, row * spacing, f.color)
    mark(m, f.offset, row * spacing, f.length)
    ends.push(m.vertexCount)
  }
  for (const side of [-1, 1]) {
    nails(m, side)
    ends.push(m.vertexCount)
  }
  return { mesh: m.mesh(), ends }
}
