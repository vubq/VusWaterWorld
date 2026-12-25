import { Model } from '../../render/geometry'

// The original three-board deck, including the coordinate-based colour and grain.
const palette = ['#d98843', '#e8a356', '#da9046', '#eca956', '#eb9850', '#ce7939', '#f2b362']
export const rows = [-1, 0, 1] as const
export const spacing = 0.33

export function finish(x: number, z: number, row: number) {
  const seed = Math.abs(17 * x + 13 * z + 7 * row)
  return { color: palette[seed % 7], offset: Math.sin(seed) * 0.159, length: 0.12 + (seed % 5) * 0.043 }
}

function plank(m: Model, z: number, color: string) {
  m.box(color, [0, -0.056, z], [0.984, 0.11, 0.314])
}

function mark(m: Model, x: number, z: number, length: number) {
  m.box('#bc6d36', [x, 0.001, z + 0.083], [length, 0.003, 0.01])
}

function nails(m: Model, side: number) {
  for (const row of rows)
    m.cyl('#8b5130', [side * 0.411, 0, row * spacing + 0.061 * side], 0.016, 0.008, 5)
}

// The continuous base reaches below the waterline even in a trough.
function support(m: Model, x: number, width: number) {
  m.box('#8e502c', [x, -0.221, 0], [width, 0.332, 1])
}

function template(draw: (m: Model) => void) {
  const model = new Model()
  draw(model)
  return model.mesh()
}

export function deckTemplates() {
  return {
    frame: template((m) => {
      support(m, 0, 1)
      nails(m, -1)
      nails(m, 1)
    }),
    board: template((m) => plank(m, 0, '#ffffff')),
    mark: template((m) => mark(m, 0, 0, 1)),
  }
}

// Same parts as deckTemplates, in build order. The two beams and centre
// infill make up the single box used for the finished tile.
export function plankTile(x: number, z: number) {
  const m = new Model()
  const ends: number[] = []
  for (const side of [-1, 1]) {
    support(m, side * 0.41, 0.18)
    ends.push(m.vertexCount)
  }
  support(m, 0, 0.64)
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
