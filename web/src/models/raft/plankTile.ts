import { deckCut, driftwood, endGrain, hemp, wood } from '../construction/timber'
import * as T from 'three'
import { Model, type Point } from '../../render/geometry'

// Tier-1 salvaged raft: four staggered planks per tile bound with chunky, off-beat hemp lashings (no iron nails).
const palette = ['#c8a37a', '#d5b791', '#ad8663', '#c69e74', '#be9f80', '#a77b57', '#cfb089']
export const rows = [0, 1, 2, 3] as const
export const laneCenters = [-0.375, -0.125, 0.125, 0.375] as const

function hash(a: number, b: number, c: number) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return (h ^ (h >>> 16)) >>> 0
}

function unit(a: number, b: number, c: number) {
  return hash(a, b, c) / 4294967296
}

export function finish(x: number, z: number, row: number) {
  const h = hash(x, z, row)
  const mode = unit(x + 11, z - 7, row + 3)
  const uLen = unit(x + 41, z + 19, row - 5)
  const uDx = unit(x - 3, z + 23, row + 31)
  const w = 0.211 + unit(x - 19, z + 13, row + 17) * 0.023
  // Three natural length/alignment regimes soften the 1×1 column seam while staying strictly inside [-0.5, +0.5].
  let len: number
  let yaw: number
  if (mode < 0.4) {
    len = 0.972 + uLen * 0.023
    yaw = (unit(x + 29, z + 5, row - 9) - 0.5) * 0.014
  } else {
    len = 0.918 + uLen * 0.061
    yaw = (unit(x + 29, z + 5, row - 9) - 0.5) * 0.015
  }
  const maxLen = ((0.498 - (w / 2) * Math.abs(Math.sin(yaw))) * 2) / Math.cos(yaw)
  len = Math.min(len, maxLen)
  const extX = (len / 2) * Math.cos(yaw) + (w / 2) * Math.abs(Math.sin(yaw))
  const extZ = (w / 2) * Math.cos(yaw) + (len / 2) * Math.abs(Math.sin(yaw))
  const maxDx = Math.max(0, 0.498 - extX)
  const maxDz = Math.max(0, Math.min(0.006, 0.118 - extZ))
  let dx: number
  if (mode < 0.4) {
    dx = (uDx * 2 - 1) * maxDx
  } else if (mode < 0.7) {
    dx = -maxDx * (0.65 + 0.35 * uDx)
  } else {
    dx = maxDx * (0.65 + 0.35 * uDx)
  }
  const dz = (unit(x + 37, z - 17, row + 41) * 2 - 1) * maxDz
  const dy = -unit(x - 43, z - 11, row + 53) * 0.004
  const flip = unit(x + 7, z + 47, row + 61) < 0.5 ? 1 : -1

  // Two independent staggered lashing positions over the plank-runner overlap region.
  const xLeft = dx - len / 2
  const xRight = dx + len / 2
  const lMin = Math.max(-0.42, xLeft + 0.055)
  const lMax = -0.303
  const rMin = 0.303
  const rMax = Math.min(0.42, xRight - 0.055)
  const tieL = lMin + unit(x + 73, z - 37, row + 11) * Math.max(0, lMax - lMin)
  const tieR = rMin + unit(x - 53, z + 61, row + 23) * Math.max(0, rMax - rMin)
  const tieYawL = (unit(x + 89, z + 17, row - 13) - 0.5) * 0.19
  const tieYawR = (unit(x - 79, z - 41, row + 29) - 0.5) * 0.19

  return {
    color: palette[h % palette.length],
    len,
    w,
    yaw,
    dx,
    dz,
    dy,
    flip: flip as 1 | -1,
    tieL,
    tieR,
    tieYawL,
    tieYawR,
  }
}

export type PlankFinish = ReturnType<typeof finish>

const _r = new T.Matrix4()
const _s = new T.Matrix4()
const _v = new T.Vector3()

export function plankMatrix(x: number, z: number, row: number, f = finish(x, z, row)) {
  const angle = f.yaw + (f.flip < 0 ? Math.PI : 0)
  return new T.Matrix4()
    .makeTranslation(x + f.dx, f.dy, z + laneCenters[row] + f.dz)
    .multiply(_r.makeRotationY(angle))
    .multiply(_s.makeScale(f.len, 1, f.w))
}

// Position one staggered double-cord hemp lashing accurately along the rotated plank axis.
export function tieMatrix(x: number, z: number, row: number, side: 0 | 1, f = finish(x, z, row)) {
  const tx = side === 0 ? f.tieL : f.tieR
  const tyaw = f.yaw + (side === 0 ? f.tieYawL : f.tieYawR)
  const localX = tx - f.dx
  return new T.Matrix4()
    .makeTranslation(
      x + f.dx + localX * Math.cos(f.yaw),
      f.dy,
      z + laneCenters[row] + f.dz - localX * Math.sin(f.yaw),
    )
    .multiply(_r.makeRotationY(tyaw))
    .multiply(_s.makeScale(1, 1, f.w))
}

function shade(hex: string, factor: number) {
  const c = new T.Color(hex)
  c.setRGB(Math.min(1, c.r * factor), Math.min(1, c.g * factor), Math.min(1, c.b * factor))
  return '#' + c.getHexString()
}

function xf(mat: T.Matrix4 | undefined, p: Point): Point {
  if (!mat) return p
  _v.set(p[0], p[1], p[2]).applyMatrix4(mat)
  return [_v.x, _v.y, _v.z]
}

function quad(
  m: Model,
  mat: T.Matrix4 | undefined,
  color: string,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
) {
  const pa = xf(mat, a),
    pb = xf(mat, b),
    pc = xf(mat, c),
    pd = xf(mat, d)
  m.tri(color, pa, pb, pc)
  m.tri(color, pa, pc, pd)
}

// Sculpted 8-facet chamfered salvaged plank in unit space (x ∈ [-0.5, 0.5], z ∈ [-0.5, 0.5]).
// Emits the flat +Y top face FIRST with unmodified color so InstancedMesh matches staged builds.
function drawPlank(m: Model, mat: T.Matrix4 | undefined, color: string, cut = 0) {
  const first = m.vertexCount
  const x00 = -0.482,
    x01 = -0.5,
    x10 = 0.5,
    x11 = 0.478
  const ix00 = x00 + 0.013,
    ix01 = x01 + 0.013,
    ix10 = x10 - 0.013,
    ix11 = x11 - 0.013
  const z0 = -0.5,
    z1 = 0.5,
    iz0 = -0.425,
    iz1 = 0.425
  const yTop = -0.002,
    yBev = -0.015,
    yBot = -0.096

  // Flat top face (+Y), exact unmodified color for colour-match invariant.
  quad(m, mat, color, [ix00, yTop, iz0], [ix01, yTop, iz1], [ix11, yTop, iz1], [ix10, yTop, iz0])
  // Sunlit top bevel shoulders (all factors <= 1 so #ffffff template never clamps).
  quad(
    m,
    mat,
    shade(color, 0.97),
    [x10, yBev, z0],
    [x00, yBev, z0],
    [ix00, yTop, iz0],
    [ix10, yTop, iz0],
  )
  quad(
    m,
    mat,
    shade(color, 0.92),
    [x01, yBev, z1],
    [x11, yBev, z1],
    [ix11, yTop, iz1],
    [ix01, yTop, iz1],
  )
  quad(
    m,
    mat,
    shade(color, 0.89),
    [x00, yBev, z0],
    [x01, yBev, z1],
    [ix01, yTop, iz1],
    [ix00, yTop, iz0],
  )
  quad(
    m,
    mat,
    shade(color, 0.89),
    [x11, yBev, z1],
    [x10, yBev, z0],
    [ix10, yTop, iz0],
    [ix11, yTop, iz1],
  )
  // Deeply shaded vertical side walls into plank gaps.
  quad(m, mat, shade(color, 0.66), [x00, yBev, z0], [x10, yBev, z0], [x10, yBot, z0], [x00, yBot, z0])
  quad(m, mat, shade(color, 0.66), [x11, yBev, z1], [x01, yBev, z1], [x01, yBot, z1], [x11, yBot, z1])
  const inverse = mat?.clone().invert()
  wood(m, first, cut, (x, y, z) => {
    const [u, , v] = xf(inverse, [x, y, z])
    return [u + 0.5, v + 0.5]
  })
  const ends = m.vertexCount
  quad(m, mat, shade(color, 0.74), [x01, yBev, z1], [x00, yBev, z0], [x00, yBot, z0], [x01, yBot, z1])
  quad(m, mat, shade(color, 0.74), [x10, yBev, z0], [x11, yBev, z1], [x11, yBot, z1], [x10, yBot, z0])
  endGrain(m, ends, (x, y, z) => {
    const [, h, v] = xf(inverse, [x, y, z])
    return [v * 1.8, (h + 0.055) * 7]
  })
}

// Single chunky double-cord hemp lashing cluster at local X = 0 matching the edge float wraps.
// Top crest stays at y = 0.0038 <= 0.0042 so contact shadows remain clean on deck.
function drawTie(m: Model, mat: T.Matrix4 | undefined) {
  const hw = 0.0074
  const yBase = -0.002,
    yCrest = 0.0038,
    yRidge = 0.0016,
    yShoulder = -0.015,
    yDrop = -0.095
  const zIn = 0.432,
    zOut = 0.514
  for (const [ox, sl, crestCol, flankCol, sideCol, dropCol] of [
    [-0.01, 0.0018, '#d4b88d', '#b89a6f', '#785a3b', '#694734'],
    [0.01, -0.0018, '#bea278', '#a4865d', '#6f5234', '#694734'],
  ] as const) {
    const first = m.vertexCount
    const lx0 = ox - sl,
      lx1 = ox + sl
    const ax0 = lx0 - hw,
      ax1 = lx0 + hw
    const bx0 = lx1 - hw,
      bx1 = lx1 + hw
    const mx0 = lx0 - hw * 0.45,
      mx1 = lx0 + hw * 0.45
    const nx0 = lx1 - hw * 0.45,
      nx1 = lx1 + hw * 0.45
    // Crowned 3-facet rope profile across the plank width (reads round instead of flat tape).
    quad(
      m,
      mat,
      crestCol,
      [mx0, yCrest, -zIn],
      [nx0, yCrest, zIn],
      [nx1, yCrest, zIn],
      [mx1, yCrest, -zIn],
    )
    quad(
      m,
      mat,
      flankCol,
      [bx0, yRidge, zIn],
      [ax0, yRidge, -zIn],
      [mx0, yCrest, -zIn],
      [nx0, yCrest, zIn],
    )
    quad(
      m,
      mat,
      flankCol,
      [mx1, yCrest, -zIn],
      [nx1, yCrest, zIn],
      [bx1, yRidge, zIn],
      [ax1, yRidge, -zIn],
    )
    quad(
      m,
      mat,
      sideCol,
      [bx0, yRidge, zIn],
      [ax0, yRidge, -zIn],
      [ax0 - 0.002, yBase, -zIn],
      [bx0 - 0.002, yBase, zIn],
    )
    quad(
      m,
      mat,
      sideCol,
      [ax1, yRidge, -zIn],
      [bx1, yRidge, zIn],
      [bx1 + 0.002, yBase, zIn],
      [ax1 + 0.002, yBase, -zIn],
    )
    // Chamfered shoulders wrapping tightly around both plank lips.
    quad(
      m,
      mat,
      sideCol,
      [ax1, yRidge, -zIn],
      [ax0, yRidge, -zIn],
      [ax0, yShoulder, -zOut],
      [ax1, yShoulder, -zOut],
    )
    quad(
      m,
      mat,
      sideCol,
      [bx0, yRidge, zIn],
      [bx1, yRidge, zIn],
      [bx1, yShoulder, zOut],
      [bx0, yShoulder, zOut],
    )
    // Vertical drop legs tucked into the gap toward the supporting runner.
    quad(
      m,
      mat,
      dropCol,
      [ax1, yShoulder, -zOut],
      [ax0, yShoulder, -zOut],
      [ax0, yDrop, -zOut],
      [ax1, yDrop, -zOut],
    )
    quad(
      m,
      mat,
      dropCol,
      [bx0, yShoulder, zOut],
      [bx1, yShoulder, zOut],
      [bx1, yDrop, zOut],
      [bx0, yDrop, zOut],
    )
    const inv = mat?.clone().invert()
    hemp(m, first, (x, y, z) => {
      const [u, , v] = xf(inv, [x, y, z])
      return [0.5 + v * 0.52, 0.5 + (u - ox - (v * sl) / zIn) / (2 * hw)]
    })
  }
}

// Sculpted structural waterlogged driftwood runner reaching below the waterline even in a trough.
function runner(m: Model, x: number) {
  const first = m.vertexCount
  m.chamferBox('#6a4c3b', [x, -0.145, 0], [0.22, 0.134, 0.996], 0.018)
  m.chamferBox('#493836', [x, -0.283, 0], [0.22 * 0.94, 0.144, 0.98], 0.018)
  driftwood(m, first, (px, py, pz) => [0.5 + pz, 0.5 + (px - x + py) * 2.2])
}

// Recessed sub-deck infill + two textured transverse cross-battens visible through plank gaps.
function joists(m: Model) {
  const first = m.vertexCount
  m.box('#3e2a2a', [0, -0.2165, 0], [0.56, 0.257, 0.996])
  for (const bz of [-0.25, 0.25]) m.chamferBox('#6f4f3b', [0, -0.084, bz], [0.8, 0.022, 0.086], 0.006)
  driftwood(m, first, (px, _py, pz) => [0.5 + px, 0.5 + pz])
}

function template(draw: (m: Model) => void) {
  const model = new Model()
  draw(model)
  return model.mesh()
}

export function deckTemplates() {
  return {
    frame: template((m) => {
      runner(m, -0.39)
      runner(m, 0.39)
      joists(m)
    }),
    board: template((m) => drawPlank(m, undefined, '#ffffff')),
    tie: template((m) => drawTie(m, undefined)),
  }
}

// Same geometry and transforms as deckTemplates, in exact 8-part build order matching floorPlan.
export function plankTile(x: number, z: number) {
  const m = new Model()
  const ends: number[] = []
  for (const side of [-1, 1]) {
    runner(m, side * 0.39)
    ends.push(m.vertexCount)
  }
  joists(m)
  ends.push(m.vertexCount)
  const finishes = rows.map((row) => finish(x, z, row))
  for (const row of rows) {
    const f = finishes[row]
    drawPlank(m, plankMatrix(0, 0, row, f), f.color, deckCut(x, z, row))
    ends.push(m.vertexCount)
  }
  for (const row of rows) {
    const f = finishes[row]
    drawTie(m, tieMatrix(0, 0, row, 0, f))
    drawTie(m, tieMatrix(0, 0, row, 1, f))
  }
  ends.push(m.vertexCount)
  return { mesh: m.mesh(), ends }
}

// At overview scale the bevels and separate hemp strands are subpixel.
// Keep the board cuts, tint, knots and their individual transforms aligned.
export function overviewTemplates() {
  function strip(tint: string, half: number, height: number, timber: boolean) {
    return template((m) => {
      quad(
        m,
        undefined,
        tint,
        [-half, height, -0.5],
        [-half, height, 0.5],
        [half, height, 0.5],
        [half, height, -0.5],
      )
      if (timber) wood(m, 0, 0, (x, _y, z) => [x + 0.5, z + 0.5])
      else hemp(m, 0, (x, _y, z) => [z + 0.55, x / (2 * half) + 0.5])
    }).geometry
  }
  return {
    frame: strip('#553e2b', 0.5, -0.065, true),
    board: strip('#faf8f6', 0.489, -0.003, true),
    tie: strip('#98734d', 0.018, 0.003, false),
  }
}
