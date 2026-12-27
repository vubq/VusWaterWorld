import type { Mesh } from 'three'
import { SalvageMesh, rust, steel, tar } from './salvage/shapes'
import { driftScale } from '../../render/scale'

// Four distinct post-Deluge sealed maritime cargo parcels floating at sea.
// Each size/type has its own weathered silhouette (slatted crate, corner-armored
// supply chest, tarpaulin-topped expedition trunk, cork-buoyed fisherman's tackle box)
// while sharing the single salvageMaterial() atlas and respecting rotating clearance <= 0.45.
const cache = new Map<number, Mesh>()

export function parcelModel(kind: number) {
  const template = cache.get(kind)
  if (template) return template.clone()
  const m = new SalvageMesh()

  if (kind === 1) {
    // 1 · Kiện gỗ đóng đai: compact slatted driftwood supply crate with rusted iron straps & rope handles.
    const w = 0.52,
      h = 0.31,
      d = 0.37
    m.roundedBox('#442d20', 'wood', [0, 0.015, 0], [w * 0.92, h * 0.92, d * 0.92], 0.02, 1)
    const slats = ['#9e7450', '#b78d66', '#8d6544', '#ad835c']
    for (let i = 0; i < 4; i++) {
      const lx = (i - 1.5) * (w * 0.225)
      m.roundedBox(slats[i], 'wood', [lx, 0.015 + h * 0.48, 0], [w * 0.205, 0.032, d * 0.96], 0.008, 1)
      for (const s of [-1, 1])
        m.roundedBox(
          slats[(i + 1) & 3],
          'wood',
          [lx, 0.015, s * d * 0.47],
          [w * 0.205, h * 0.88, 0.026],
          0.007,
          1,
        )
    }
    // Mitered corner battens & diagonal side braces.
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        m.roundedBox(
          '#7b563a',
          'wood',
          [sx * w * 0.47, 0.015, sz * d * 0.47],
          [0.046, h, 0.046],
          0.008,
          1,
        )
      }
      for (const sy of [-1, 1]) {
        m.roundedBox(
          '#896143',
          'wood',
          [sx * w * 0.47, 0.015 + sy * h * 0.43, 0],
          [0.044, 0.044, d],
          0.008,
          1,
        )
      }
      // Braided hemp rope beckets (handles) at both ends.
      m.tube(
        '#bfa276',
        'hemp',
        [
          [sx * w * 0.48, 0.04, -0.075],
          [sx * (w * 0.54), 0.015, 0],
          [sx * w * 0.48, 0.04, 0.075],
        ],
        0.016,
        10,
        6,
        false,
        2,
      )
    }
    // Rusted iron binding straps & rivets.
    for (const sx of [-1, 1]) {
      const bx = sx * w * 0.31
      m.roundedBox(rust, 'metal', [bx, 0.018, 0], [0.036, h + 0.028, d + 0.026], 0.01, 1)
      for (const sz of [-1, 1])
        m.cyl('#c9b28c', 'metal', [bx, 0.018 + h * 0.515, sz * d * 0.36], 0.011, 0.01, 8)
    }
  } else if (kind === 2) {
    // 2 · Thùng hàng bọc góc: medium reinforced maritime chest with diagonal braces & slate-teal straps.
    const w = 0.64,
      h = 0.36,
      d = 0.43
    const hull = m.roundedBox('#6e4b33', 'wood', [0, 0.02, 0], [w * 0.94, h * 0.92, d * 0.94], 0.024, 1)
    m.shade(hull, (_x, y) => 0.8 + 0.22 * ((y + 0.16) / 0.36))
    for (let j = -2; j <= 2; j++) {
      const lx = j * w * 0.184
      const col = ['#9a704c', '#b68c64', '#a57b55', '#8f6745', '#ae845d'][j + 2]
      m.roundedBox(col, 'wood', [lx, 0.02 + h * 0.48, 0], [w * 0.17, 0.036, d * 0.98], 0.008, 1)
      for (const s of [-1, 1])
        m.box(col, 'wood', [lx, 0.02, s * d * 0.475], [w * 0.168, h * 0.84, 0.022])
    }
    for (const s of [-1, 1]) {
      m.roundedBox('#7e583c', 'wood', [0, 0.02, s * d * 0.485], [w * 0.92, 0.044, 0.028], 0.006, 1, [
        0,
        0,
        s * 0.46,
      ])
      for (const k of [-1, 1]) {
        m.roundedBox(
          '#8b6345',
          'wood',
          [s * w * 0.48, 0.02 + k * h * 0.42, 0],
          [0.046, 0.052, d + 0.02],
          0.008,
          1,
        )
      }
      // Weathered marine slate-teal steel bands & corner gussets.
      const bx = s * w * 0.31
      m.roundedBox('#36686b', 'metal', [bx, 0.022, 0], [0.046, h + 0.03, d + 0.03], 0.012, 1)
      m.cyl(steel, 'metal', [bx, 0.022 + h * 0.515, 0], 0.014, 0.012, 8)
    }
    // Faded canvas manifest patch & brass latch on front.
    m.box('#d8c49e', 'canvas', [0.02, 0.02 + h * 0.51, -0.01], [0.16, 0.012, 0.13], [0, 0.12, 0])
    m.box('#b0844c', 'metal', [0, 0.05, d * 0.495], [0.075, 0.082, 0.028])
  } else if (kind === 3) {
    // 3 · Kiện tiếp tế lớn: heavy waterproofed expedition trunk with cambered canvas-wrapped lid & iron clasps.
    const w = 0.7,
      h = 0.38,
      d = 0.46
    m.roundedBox('#5e402c', 'wood', [0, -0.005, 0], [w * 0.96, h * 0.76, d * 0.96], 0.024, 1)
    for (let j = -2; j <= 2; j++) {
      const lx = j * w * 0.184
      const col = ['#8d6443', '#a67b56', '#986e4b', '#7f593b', '#a17752'][j + 2]
      for (const s of [-1, 1])
        m.box(col, 'wood', [lx, -0.005, s * d * 0.482], [w * 0.17, h * 0.68, 0.022])
    }
    // Cambered oiled-canvas & timber trunk lid overhanging the lower chest.
    const lid = m.roundedBox('#cfc0a1', 'canvas', [0, h * 0.39, 0], [w, h * 0.3, d + 0.02], 0.044, 2)
    m.shade(lid, (_x, y) => 0.84 + 0.2 * ((y - 0.08) / 0.14))

    // Three heavy dark naval-steel strapping bands & twin front toggle clasps.
    for (const bx of [-w * 0.33, 0, w * 0.33]) {
      m.roundedBox('#364754', 'metal', [bx, 0.032, 0], [0.048, h + 0.036, d + 0.038], 0.016, 1)
    }
    for (const sx of [-0.15, 0.15]) {
      m.roundedBox(steel, 'metal', [sx, h * 0.24, d * 0.495], [0.046, 0.095, 0.03], 0.008, 1)
      m.cyl('#b5894f', 'metal', [sx, h * 0.21, d * 0.51], 0.014, 0.012, 8, 0.014, [Math.PI / 2, 0, 0])
    }
    // Lash-down hemp rope crossing the trunk crown.
    m.tube(
      '#b5976d',
      'hemp',
      [
        [-w * 0.49, 0.03, 0],
        [-w * 0.46, h * 0.55, 0],
        [0, h * 0.57, 0],
        [w * 0.46, h * 0.55, 0],
        [w * 0.49, 0.03, 0],
      ],
      0.018,
      18,
      7,
      false,
      4,
    )
  } else {
    // 4 · Hòm ngư cụ: weathered fisherman's slatted tackle chest lashed with net twine & three spindle buoys.
    const w = 0.6,
      h = 0.33,
      d = 0.41
    m.roundedBox('#563c2b', 'wood', [0, 0.008, 0], [w * 0.94, h * 0.88, d * 0.94], 0.022, 1)
    for (let j = -2; j <= 2; j++) {
      const lx = j * w * 0.186
      const col = ['#966e4c', '#ae8660', '#866143', '#a37b56', '#916948'][j + 2]
      m.roundedBox(col, 'wood', [lx, 0.008 + h * 0.46, 0], [w * 0.168, 0.032, d * 0.97], 0.008, 1)
      for (const s of [-1, 1])
        m.box(col, 'wood', [lx, 0.008, s * d * 0.475], [w * 0.166, h * 0.78, 0.022])
    }
    for (const sx of [-1, 1]) {
      m.roundedBox(
        '#2d5c5a',
        'metal',
        [sx * w * 0.31, 0.012, 0],
        [0.042, h + 0.022, d + 0.028],
        0.012,
        1,
      )
    }
    // Draped tarred net cordage & three weathered coral-and-cream spindle floats lashed atop lid.
    m.tube(
      '#355a58',
      'hemp',
      [
        [-0.22, h * 0.52, -0.15],
        [-0.08, h * 0.54, 0.14],
        [0.12, h * 0.53, -0.12],
        [0.24, h * 0.45, 0.18],
      ],
      0.015,
      18,
      6,
      false,
      4,
    )
    for (const [i, bx] of [-0.145, 0, 0.145].entries()) {
      const by = 0.012 + h * 0.56
      const bz = (i - 1) * 0.022
      m.cyl('#b84f33', 'polymer', [bx, by, bz], 0.043, 0.125, 12, 0.038, [
        Math.PI / 2,
        0.08 * (i - 1),
        0,
      ])
      m.cyl('#dfd1af', 'polymer', [bx, by, bz], 0.045, 0.034, 12, 0.045, [
        Math.PI / 2,
        0.08 * (i - 1),
        0,
      ])
      m.cyl(tar, 'polymer', [bx, by, bz + 0.064], 0.022, 0.014, 10, 0.022, [Math.PI / 2, 0, 0])
      m.rod('#c4a77b', 'hemp', [bx - 0.044, by + 0.03, bz], [bx + 0.044, by + 0.03, bz], 0.013, 7)
    }
  }

  m.waterline(0.3, 0.01)
  m.scale(driftScale)
  const mesh = m.mesh()
  mesh.name = 'parcel-' + kind
  cache.set(kind, mesh)
  return mesh.clone()
}
