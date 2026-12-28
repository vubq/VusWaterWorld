import type { Model, Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { driftwood, endGrain, hemp, sailcloth, wood } from '../construction/timber'
import { board } from './joinery'

const sides = [-1, 1] as const
const teak = '#6c4d39',
  cut = '#c49a6d',
  flax = '#ccb184',
  darkCord = '#9f8059',
  ecru = '#eddab8',
  ecruWarm = '#e3cba3',
  ecruShade = '#d8be95',
  tabling = '#cdb085',
  rustBand = '#a55238',
  rustHem = '#88412b'
const ridge = 1.385,
  end = 0.765

function crossNorm(a: Point, b: Point, flip = 1): Point {
  const nx = (a[1] * b[2] - a[2] * b[1]) * flip
  const ny = (a[2] * b[0] - a[0] * b[2]) * flip
  const nz = (a[0] * b[1] - a[1] * b[0]) * flip
  const len = Math.hypot(nx, ny, nz) || 1
  return [nx / len, ny / len, nz / len]
}

// Tapered salvaged wooden spar with weathered wood grain and concentric cut end-grain caps.
function spar(m: Model, a: Point, b: Point, rA: number, rB = rA, cutIdx = 4) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2]
  const len = Math.hypot(dx, dy, dz) || 1
  const start = m.vertexCount
  m.rod(teak, a, b, rA, 12, rB)
  wood(m, start, cutIdx, (x, y, z) => [
    ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (len * Math.max(1.2, len)),
    0.5 + (x - a[0] - (z - a[2])) * 1.9,
  ])
  m.shade(start, (_x, y) => 0.8 + 0.2 * Math.min(1, y / 0.45))
  const ux = (dx / len) * 0.008,
    uy = (dy / len) * 0.008,
    uz = (dz / len) * 0.008
  for (const [tip, dir, rad] of [
    [a, -1, rA * 0.92],
    [b, 1, rB * 0.92],
  ] as const) {
    const cap = m.vertexCount
    m.rod(
      cut,
      [tip[0] - ux * dir * 0.3, tip[1] - uy * dir * 0.3, tip[2] - uz * dir * 0.3],
      [tip[0] + ux * dir, tip[1] + uy * dir, tip[2] + uz * dir],
      rad,
      10,
    )
    endGrain(m, cap, (px, py, pz) => [
      (px - tip[0] + (pz - tip[2]) * 0.4) / Math.max(0.02, rad),
      (py - tip[1] - (pz - tip[2]) * 0.3) / Math.max(0.02, rad),
    ])
  }
}

// Gently sagging taut 3-ply hemp cordage line.
function guyRope(m: Model, a: Point, b: Point, radius = 0.0145, sag = 0.018, tone = flax) {
  const start = m.vertexCount
  const pts: Point[] = [0, 0.25, 0.5, 0.75, 1].map((t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * Math.PI),
    a[2] + (b[2] - a[2]) * t,
  ])
  m.rope(tone, pts, radius, false, 7)
  hemp(m, start, (x, y, z) => [
    Math.hypot(x - a[0], y - a[1], z - a[2]) * 3.8,
    0.5 + (y - a[1]) * 1.4,
  ])
  m.shade(start, (_x, y) => 0.82 + 0.18 * Math.min(1, y / 0.35))
}

// Tight perpendicular 3-ply hemp lashing around a longitudinal batten or spar joint.
function battenWrap(m: Model, cx: number, cy: number, cz: number, r: number, turns = 2) {
  const tones = [darkCord, flax, '#b89a6e']
  const start = m.vertexCount
  for (let t = 0; t < turns; t++) {
    const zOff = cz + (t - (turns - 1) / 2) * 0.024
    const ring: Point[] = Array.from({ length: 8 }, (_, k) => {
      const ang = (k / 8) * Math.PI * 2
      return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, zOff]
    })
    m.rope(tones[t % tones.length], ring, 0.013, true, 7)
  }
  hemp(m, start, (ux, uy, uz) => [
    0.5 + Math.atan2(ux - cx, uy - cy) / (Math.PI * 2),
    (uz - cz) * 9 + 0.5,
  ])
  m.shade(start, (_ux, uy) => (uy < cy ? 0.82 : 1))
}
function lashingCollar(
  m: Model,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  rz: number,
  turns = 3,
  stepY = 0.026,
) {
  const tones = [darkCord, flax, '#b89a6e', '#d6bc91']
  const start = m.vertexCount
  for (let t = 0; t < turns; t++) {
    const y = cy + (t - (turns - 1) / 2) * stepY
    const ring: Point[] = Array.from({ length: 10 }, (_, k) => {
      const ang = (k / 10) * Math.PI * 2
      return [cx + Math.cos(ang) * rx, y + 0.004 * Math.sin(ang * 2), cz + Math.sin(ang) * rz]
    })
    m.rope(tones[t % tones.length], ring, 0.0145, true, 7)
  }
  hemp(m, start, (ux, uy, uz) => [
    0.5 + Math.atan2(ux - cx, uz - cz) / (Math.PI * 2),
    (uy - cy) * 8 + 0.5,
  ])
  m.shade(start, (_ux, uy) => (uy < cy ? 0.84 : 1))
}

// Raised slatted shipboard plank sleeping pallet on port (-1) or starboard (+1),
// leaving a clear central doorway aisle through both gable entrances.
function cot(side: number) {
  return (m: Model, x: number, z: number) => {
    const bx = x + side * 0.455
    for (const dz of [-0.5, 0, 0.5]) {
      board(m, [bx, 0.084, z + dz], [0.52, 0.044, 0.085], 2 + (side > 0 ? 3 : 0), '#714f39')
    }
    const plankTones =
      side < 0 ? ['#b7835c', '#ca996d', '#a87752'] : ['#c29167', '#b07e58', '#cc9d71']
    for (let i = 0; i < 3; i++) {
      const px = x + side * (0.255 + i * 0.195)
      const len = 1.38 + ((i + (side > 0 ? 1 : 0)) % 2) * 0.035
      board(m, [px, 0.128, z], [0.178, 0.048, len], (i * 2 + (side > 0 ? 3 : 1)) & 7, plankTones[i])
    }
    // Low angled headrest batten at the -Z end of each bunk.
    board(
      m,
      [bx, 0.168, z - 0.585],
      [0.5, 0.038, 0.15],
      side > 0 ? 6 : 4,
      '#9b6c48',
      [0.16, 0, 0],
    )
  }
}

// Smoothly draped, woven-textured salvaged sailcloth slope + parted tie-back gable curtains
// at both ends + quilted sailcloth sleeping pad & bolster roll inside.
function canvas(side: number) {
  return (m: Model, x: number, z: number) => {
    const surface = (u: number, v: number): Point => {
      const sag = Math.max(0, 1 - v * v)
      const bow = Math.sin(Math.min(1, u) * Math.PI)
      // Overhanging eaves valance bends slightly steeper past the eaves batten at u = 0.9.
      const skirt = u > 0.9 ? (u - 0.9) * 0.22 : 0
      const grommetPull = 0.012 * Math.cos(v * Math.PI * 2) * Math.exp(-((u - 0.88) ** 2) / 0.018)
      const flutter =
        u > 0.88 ? 0.008 * Math.sin(v * Math.PI * 5 + side) * ((u - 0.88) / 0.12) : 0
      const px =
        x +
        side *
          (0.022 +
            0.822 * Math.min(0.9, u) +
            (u > 0.9 ? (u - 0.9) * 0.34 : 0) -
            0.044 * bow * sag +
            grommetPull +
            flutter)
      const py =
        ridge -
        0.022 -
        1.165 * Math.min(0.9, u) -
        skirt * 1.02 -
        0.038 * sag -
        0.046 * bow * (0.45 + 0.55 * sag)
      const pz = z + v * (0.795 + 0.018 * bow)
      return [px, py, pz]
    }
    const normalAt = (u: number, v: number): Point => {
      const eps = 0.018
      const u0 = Math.max(0, u - eps),
        u1 = Math.min(1, u + eps)
      const v0 = Math.max(-1, v - eps),
        v1 = Math.min(1, v + eps)
      const pu0 = surface(u0, v),
        pu1 = surface(u1, v)
      const pv0 = surface(u, v0),
        pv1 = surface(u, v1)
      const du: Point = [pu1[0] - pu0[0], pu1[1] - pu0[1], pu1[2] - pu0[2]]
      const dv: Point = [pv1[0] - pv0[0], pv1[1] - pv0[1], pv1[2] - pv0[2]]
      return crossNorm(du, dv, side > 0 ? 1 : -1)
    }

    const rows = [0, 0.06, 0.18, 0.33, 0.49, 0.65, 0.78, 0.87, 0.91, 0.96, 1]
    const cols = [-1, -0.92, -0.76, -0.56, -0.35, -0.18, 0, 0.18, 0.35, 0.56, 0.76, 0.92, 1]
    const canopyStart = m.vertexCount
    for (let i = 1; i < rows.length; i++) {
      const u0 = rows[i - 1],
        u1 = rows[i],
        um = (u0 + u1) * 0.5
      for (let j = 1; j < cols.length; j++) {
        const v0 = cols[j - 1],
          v1 = cols[j],
          vm = (v0 + v1) * 0.5
        const a = surface(u0, v0),
          b = surface(u1, v0),
          c = surface(u1, v1),
          d = surface(u0, v1)
        const na = normalAt(u0, v0),
          nb = normalAt(u1, v0),
          nc = normalAt(u1, v1),
          nd = normalAt(u0, v1)
        const borderEnd = Math.abs(vm) > 0.91
        const reefStripe = um > 0.76 && um < 0.89
        const valance = um > 0.91
        const cornerGusset = um > 0.62 && Math.abs(vm) > 0.74
        // Four sewn vertical sailcloth panels with subtle sun-bleached panel-to-panel variation.
        const panelIdx = vm < -0.45 ? 0 : vm < 0 ? 1 : vm < 0.45 ? 2 : 3
        const panelTones =
          side > 0
            ? [ecruWarm, ecru, ecruShade, ecruWarm]
            : [ecruShade, ecruWarm, ecru, ecruShade]
        const color = valance
          ? rustHem
          : reefStripe || borderEnd || um < 0.065
            ? rustBand
            : cornerGusset
              ? tabling
              : panelTones[panelIdx]
        if (side > 0) {
          m.tri(color, a, b, c, na, nb, nc)
          m.tri(color, a, c, d, na, nc, nd)
        } else {
          m.tri(color, a, c, b, na, nc, nb)
          m.tri(color, a, d, c, na, nd, nc)
        }
      }
    }
    sailcloth(m, canopyStart, (px, py, pz) => [
      0.5 + ((pz - z) / 1.62) * 1.05,
      clampUv((ridge - py) / 1.28 + Math.abs(px - x) * 0.08),
    ])
    m.shade(canopyStart, (px, py, pz) => {
      const low = 0.82 + 0.18 * Math.min(1, Math.max(0, (py - 0.12) / 0.88))
      const underEave = py < 0.22 ? 0.9 : 1
      const endFade = 0.95 + 0.05 * (1 - Math.min(1, Math.abs(pz - z) / 0.82))
      const centerRidge = Math.abs(px - x) < 0.1 ? 0.97 : 1
      return low * underEave * endFade * centerRidge
    })

    // Three short knotted maritime hemp reef-points hanging along the terracotta reef band.
    for (const rv of [-0.46, 0, 0.46]) {
      const anchor = surface(0.76, rv)
      const tail = surface(0.88, rv)
      guyRope(
        m,
        [anchor[0] + side * 0.012, anchor[1] + 0.008, anchor[2]],
        [tail[0] + side * 0.022, tail[1] - 0.012, tail[2] + 0.015 * side],
        0.0105,
        0.008,
        flax,
      )
    }

    // Parted tie-back gable entrance curtains at BOTH doorways (z = -end and +end),
    // gathered cleanly around the A-frame spar at waist height so the central doorway stays clear.
    for (const dir of sides) {
      const flapStart = m.vertexCount
      const flapPt = (s: number, t: number): Point => {
        // s = 0 along outer A-frame rafter, s = 1 along parted inner doorway edge.
        // t = 0 at ridge peak, t = 1 at bottom sill.
        const outerX = x + side * (0.03 + 0.76 * t)
        const outerY = ridge - 0.04 - 1.21 * t
        const pinch = Math.exp(-((t - 0.56) ** 2) / 0.045)
        const innerX =
          x + side * (0.035 + 0.42 * t - 0.09 * pinch + 0.08 * Math.max(0, t - 0.62))
        const innerY = ridge - 0.045 - 1.2 * t + 0.025 * pinch
        const billow = 0.036 * Math.sin(s * Math.PI) * Math.sin(t * Math.PI) + 0.022 * pinch * (1 - s * 0.4)
        return [
          outerX + (innerX - outerX) * s,
          outerY + (innerY - outerY) * s,
          z + dir * (end + 0.015 + billow),
        ]
      }
      const flapNorm = (s: number, t: number): Point => {
        const eps = 0.04
        const ps0 = flapPt(Math.max(0, s - eps), t),
          ps1 = flapPt(Math.min(1, s + eps), t)
        const pt0 = flapPt(s, Math.max(0, t - eps)),
          pt1 = flapPt(s, Math.min(1, t + eps))
        return crossNorm(
          [ps1[0] - ps0[0], ps1[1] - ps0[1], ps1[2] - ps0[2]],
          [pt1[0] - pt0[0], pt1[1] - pt0[1], pt1[2] - pt0[2]],
          side * dir > 0 ? -1 : 1,
        )
      }
      const sGrid = [0, 0.34, 0.7, 1],
        tGrid = [0, 0.24, 0.46, 0.62, 0.82, 1]
      for (let ti = 1; ti < tGrid.length; ti++) {
        const t0 = tGrid[ti - 1],
          t1 = tGrid[ti],
          tm = (t0 + t1) * 0.5
        for (let si = 1; si < sGrid.length; si++) {
          const s0 = sGrid[si - 1],
            s1 = sGrid[si],
            sm = (s0 + s1) * 0.5
          const a = flapPt(s0, t0),
            b = flapPt(s1, t0),
            c = flapPt(s1, t1),
            d = flapPt(s0, t1)
          const na = flapNorm(s0, t0),
            nb = flapNorm(s1, t0),
            nc = flapNorm(s1, t1),
            nd = flapNorm(s0, t1)
          const col = sm > 0.72 || tm > 0.84 ? rustBand : tm > 0.45 ? ecruWarm : ecru
          if (side * dir > 0) {
            m.tri(col, a, c, b, na, nc, nb)
            m.tri(col, a, d, c, na, nd, nc)
          } else {
            m.tri(col, a, b, c, na, nb, nc)
            m.tri(col, a, c, d, na, nc, nd)
          }
        }
      }
      // Recessed shaded inner doorway baffle giving visual depth inside the tent opening.
      const baffleA: Point = [x + side * 0.06, ridge - 0.14, z + dir * (end - 0.12)]
      const baffleB: Point = [x + side * 0.72, 0.16, z + dir * (end - 0.12)]
      const baffleC: Point = [x + side * 0.34, 0.16, z + dir * (end - 0.18)]
      const bn: Point = [0, 0, dir]
      if (side * dir > 0) m.tri('#5b3b2c', baffleA, baffleB, baffleC, bn, bn, bn)
      else m.tri('#5b3b2c', baffleA, baffleC, baffleB, bn, bn, bn)
      sailcloth(m, flapStart, (px, py) => [0.5 + (px - x) * 0.85, clampUv((ridge - py) / 1.3)])
      m.shade(flapStart, (_px, py, pz) =>
        Math.abs(pz - z) < end - 0.04 ? 0.48 : 0.78 + 0.22 * Math.min(1, py / 0.9),
      )

      // 3-ply hemp tie-back loop gathering the curtain waist onto the A-frame spar.
      const waist = flapPt(0.52, 0.56)
      lashingCollar(m, waist[0] + side * 0.03, waist[1], z + dir * (end + 0.008), 0.078, 0.048, 2, 0.022)
    }

    // Folded sailcloth mattress pad & cinched bolster pillow on each wooden bunk.
    const bedStart = m.vertexCount
    const padTone = side > 0 ? '#5b7c77' : '#9f573b'
    const padTrim = side > 0 ? '#46615d' : '#7f422b'
    m.chamferBox(padTone, [x + side * 0.45, 0.182, z + 0.03], [0.46, 0.056, 1.24], 0.022)
    m.chamferBox(padTrim, [x + side * 0.45, 0.212, z + 0.22], [0.44, 0.018, 0.72], 0.008)
    m.rod(
      ecruWarm,
      [x + side * 0.25, 0.242, z - 0.49],
      [x + side * 0.65, 0.242, z - 0.49],
      0.064,
      12,
      0.062,
    )
    sailcloth(m, bedStart, (px, _py, pz) => [
      0.5 + (px - x) * 1.1,
      0.5 + (pz - z) / 1.35,
    ])
    m.shade(bedStart, (_px, py, pz) =>
      (0.58 + 0.34 * Math.min(1, Math.abs(pz - z) / 0.72)) * (0.78 + 0.22 * Math.min(1, (py - 0.14) / 0.12)),
    )
    for (const dx of [0.32, 0.58]) {
      lashingCollar(m, x + side * dx, 0.242, z - 0.49, 0.014, 0.067, 1, 0.02)
    }
  }
}

function clampUv(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export const tent: Assembly = {
  height: 1.54,
  parts: [
    part('sleepers', 8, [0, 1], (m, x, z) => {
      // Three waterlogged driftwood transverse skids keeping the tent platform above deck wash.
      const skidStart = m.vertexCount
      for (const dz of [-0.63, 0, 0.63]) {
        m.chamferBox('#4c3930', [x, 0.042, z + dz], [1.62, 0.076, 0.115], 0.014)
      }
      driftwood(m, skidStart, (px, py, pz) => [0.5 + (px - x + pz - z) * 0.48, 0.5 + py * 3.2])
      m.shade(skidStart, (_px, py) => 0.72 + 0.28 * Math.min(1, py / 0.095))
      // Port and starboard longitudinal ship-plank sill beams + aisle kerbs (central doorway clear).
      for (const s of sides) {
        board(m, [x + s * 0.755, 0.096, z], [0.11, 0.062, 1.58], s > 0 ? 5 : 1, '#7c563b')
        board(m, [x + s * 0.165, 0.09, z], [0.055, 0.046, 1.46], s > 0 ? 2 : 6, '#8b6142')
      }
    }),
    part('portCot', 20, [0, 2], cot(-1)),
    part('starboardCot', 33, [0, 3], cot(1)),
    part('frames', 46, [0, 4], (m, x, z) => {
      // Crossed shear-leg A-frames at both gable entrances + driftwood foot chocks.
      for (const d of sides) {
        for (const s of sides) {
          const chock = m.vertexCount
          m.chamferBox('#513d33', [x + s * 0.79, 0.095, z + d * end], [0.13, 0.1, 0.13], 0.014)
          driftwood(m, chock, (px, py, pz) => [0.5 + (px - x + pz - z) * 1.6, 0.5 + py * 3])
          spar(
            m,
            [x + s * 0.795, 0.075, z + d * end - s * 0.018],
            [x - s * 0.105, 1.495, z + d * end + s * 0.026],
            0.047,
            0.036,
            (d + s + 4) & 7,
          )
        }
      }
      // Gently cambered/sagging ridgepole resting in the crossed shear-leg forks + twin eaves battens.
      const rMid = ridge - 0.024
      spar(m, [x, ridge - 0.008, z - 0.94], [x, rMid, z], 0.044, 0.048, 6)
      spar(m, [x, rMid, z], [x, ridge - 0.008, z + 0.94], 0.048, 0.044, 6)
      for (const s of sides) {
        spar(
          m,
          [x + s * 0.835, 0.218, z - 0.81],
          [x + s * 0.835, 0.218, z + 0.81],
          0.027,
          0.027,
          s > 0 ? 3 : 7,
        )
      }
    }),
    part('ridgeKnots', 58, [1, 1], (m, x, z) => {
      for (const d of sides) {
        // Multi-turn 3-ply hemp shear-lashing & cross-frapping at each A-frame peak.
        const pz = z + d * end
        lashingCollar(m, x, ridge - 0.015, pz, 0.074, 0.068, 4, 0.022)
        guyRope(
          m,
          [x - 0.068, ridge - 0.07, pz - 0.055],
          [x + 0.068, ridge + 0.045, pz + 0.055],
          0.014,
          -0.008,
          darkCord,
        )
        guyRope(
          m,
          [x + 0.068, ridge - 0.07, pz - 0.055],
          [x - 0.068, ridge + 0.045, pz + 0.055],
          0.014,
          -0.008,
          flax,
        )
        // Tight perpendicular lashings binding A-frame feet & eaves battens without bulky rings.
        for (const s of sides) {
          battenWrap(m, x + s * 0.77, 0.115, pz - d * 0.03, 0.048, 2)
          battenWrap(m, x + s * 0.832, 0.218, pz - d * 0.02, 0.036, 2)
        }
      }
    }),
    part('guyLines', 70, [1, 2], (m, x, z) => {
      for (const d of sides) {
        for (const s of sides) {
          const px = x + s * 0.915,
            pz = z + d * 0.67
          // Angled carved wooden corner peg with end-grain head & tight hemp hitch.
          spar(
            m,
            [px - s * 0.022, 0.02, pz],
            [px + s * 0.022, 0.185, pz + d * 0.014],
            0.031,
            0.025,
            2,
          )
          lashingCollar(m, px + s * 0.008, 0.125, pz + d * 0.008, 0.032, 0.032, 2, 0.016)
          // Primary rafter guy-line + lower eaves tension tie to the corner stake.
          guyRope(
            m,
            [x + s * 0.51, 0.585, z + d * (end + 0.01)],
            [px + s * 0.008, 0.13, pz + d * 0.008],
            0.015,
            0.02,
            flax,
          )
          guyRope(
            m,
            [x + s * 0.835, 0.222, z + d * 0.76],
            [px + s * 0.008, 0.118, pz + d * 0.008],
            0.013,
            0.01,
            darkCord,
          )
        }
      }
      // Mid-span hemp marline loops lashing the eaves battens down to the sill beams.
      for (const s of sides) {
        for (const dz of [-0.28, 0.28]) {
          guyRope(
            m,
            [x + s * 0.835, 0.222, z + dz],
            [x + s * 0.765, 0.105, z + dz],
            0.0125,
            -0.006,
            flax,
          )
        }
      }
      // Small spare coil of weathered hemp hung on the front starboard A-frame horn.
      const coilStart = m.vertexCount
      for (let j = 0; j < 3; j++) {
        const ring: Point[] = Array.from({ length: 10 }, (_, k) => {
          const ang = (k / 10) * Math.PI * 2
          return [
            x - 0.085 + Math.cos(ang) * 0.055,
            1.33 - 0.075 + Math.sin(ang) * 0.095,
            z + end + 0.048 + j * 0.016,
          ]
        })
        m.rope(j % 2 ? flax : darkCord, ring, 0.0125, true, 7)
      }
      hemp(m, coilStart, (ux, uy, uz) => [(ux + uy + uz) * 5, 0.5])
    }),
    part('portSail', 83, [10, 1], canvas(-1)),
    part('starboardSail', 94, [10, 2], canvas(1)),
    part('ridgeCover', 100, [10, 2], (m, x, z) => {
      // Saddle-shaped bark-dyed sailcloth weather hood over the ridge seam, tied with hemp hitches.
      const capStart = m.vertexCount
      const capPt = (s: number, v: number): Point => {
        const sag = 1 - v * v
        return [
          x + s * 0.095,
          ridge + 0.022 - 0.024 * sag - 0.058 * s * s,
          z + v * 0.825,
        ]
      }
      const capNorm = (s: number, _v: number): Point => {
        const len = Math.hypot(s * 0.75, 1)
        return [(s * 0.75) / len, 1 / len, 0]
      }
      const sCols = [-1, -0.45, 0, 0.45, 1],
        vRows = [-1, -0.6, -0.2, 0.2, 0.6, 1]
      for (let i = 1; i < vRows.length; i++) {
        for (let j = 1; j < sCols.length; j++) {
          const a = capPt(sCols[j - 1], vRows[i - 1]),
            b = capPt(sCols[j], vRows[i - 1]),
            c = capPt(sCols[j], vRows[i]),
            d = capPt(sCols[j - 1], vRows[i])
          const na = capNorm(sCols[j - 1], vRows[i - 1]),
            nb = capNorm(sCols[j], vRows[i - 1]),
            nc = capNorm(sCols[j], vRows[i]),
            nd = capNorm(sCols[j - 1], vRows[i])
          const col = Math.abs((sCols[j - 1] + sCols[j]) * 0.5) > 0.5 ? rustHem : rustBand
          m.tri(col, a, c, b, na, nc, nb)
          m.tri(col, a, d, c, na, nd, nc)
        }
      }
      sailcloth(m, capStart, (px, _py, pz) => [0.5 + (pz - z) / 1.65, 0.5 + (px - x) * 2.4])
      for (const vz of [-0.56, -0.28, 0, 0.28, 0.56]) {
        const y = ridge + 0.018 - 0.024 * (1 - (vz / 0.825) ** 2)
        guyRope(
          m,
          [x - 0.1, y - 0.06, z + vz],
          [x + 0.1, y - 0.06, z + vz],
          0.0125,
          -0.065,
          flax,
        )
      }
    }),
  ],
}
