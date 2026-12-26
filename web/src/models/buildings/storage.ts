import { wood, light, dark, cream, rope } from '../palette'
import { part, type Assembly } from '../construction/parts'
import { crate } from '../props/crate'
import { barrel } from '../props/barrel'

// Tier-1 improvised 2x2 storage shelter (no metal nails): raised driftwood skids,
// weathered salvage pallet filling the 4-tile plot (~1.72 x 1.62 world tiles after entityScale),
// corner driftwood posts with open front (+Z) & right (+X) bays facing the default isometric
// camera, hemp lashings, patched sun-bleached sailcloth lean-to roof, and stored crates/barrels.
const frontZ = 0.94
const backZ = -0.94
const postX = 1.08
const frontH = 1.56
const backH = 1.2
const slope = Math.atan2(frontH - backH, frontZ - backZ)

function roofY(z: number) {
  return backH + ((z - backZ) / (frontZ - backZ)) * (frontH - backH)
}

export const storage: Assembly = {
  height: 1.88,
  parts: [
    part('Skids', 10, [0, 2], (m, x, z) => {
      for (const ox of [-1.02, 0, 1.02]) m.box('#7b4425', [x + ox, 0.045, z], [0.17, 0.09, 2.22])
      for (const oz of [-0.82, 0.82]) m.box('#92542e', [x, 0.08, z + oz], [2.42, 0.056, 0.14])
    }),
    part('Pallet', 22, [0, 4], (m, x, z) => {
      const tones = ['#e4a55c', '#efb972', '#d7904b', '#f2c380', '#dda057', '#e8af66', '#d38a45', '#ebae63']
      for (let i = 0; i < 8; i++) {
        const oz = -0.96 + i * 0.274
        const len = 2.4 + (i % 2 ? 0.07 : -0.05)
        const dx = i % 3 === 0 ? 0.03 : i % 3 === 1 ? -0.025 : 0.01
        m.box(tones[i], [x + dx, 0.132, z + oz], [len, 0.068, 0.236])
      }
    }),
    part('Posts', 36, [0, 6], (m, x, z) => {
      for (const sx of [-1, 1]) {
        m.cyl(wood, [x + sx * postX, 0.16 + (frontH - 0.12) / 2, z + frontZ], 0.078, frontH - 0.12, 8, 0.068)
        m.cyl(dark, [x + sx * postX, 0.16 + (backH - 0.12) / 2, z + backZ], 0.078, backH - 0.12, 8, 0.068)
      }
      // Mid rear post bracing the windbreak wall and shelf bay.
      m.cyl(wood, [x, 0.16 + (backH - 0.12) / 2, z + backZ], 0.064, backH - 0.12, 7, 0.058)
    }),
    part('Braces', 50, [0, 8], (m, x, z) => {
      // Slatted rear windbreak (-Z) and left spray-guard (-X), leaving +Z & +X open to camera.
      for (const [ry, col] of [
        [0.42, '#c77f42'],
        [0.67, '#dca059'],
        [0.92, '#bc743a'],
      ] as const) {
        m.box(col, [x, ry, z + backZ - 0.064], [2.28, 0.185, 0.056])
      }
      for (const [ry, col, len, cz] of [
        [0.42, '#c77f42', 1.78, -0.04],
        [0.67, light, 1.38, -0.24],
      ] as const) {
        m.box(col, [x - postX - 0.05, ry, z + cz], [0.054, 0.165, len])
      }
      // Low right-side cargo lip so barrels stay braced without blocking the view.
      m.box('#c77f42', [x + postX + 0.045, 0.34, z - 0.18], [0.05, 0.15, 1.34])
      // Diagonal corner knee-braces supporting the lean-to header.
      for (const sx of [-1, 1]) {
        m.rod(
          wood,
          [x + sx * postX, 1.16, z + frontZ],
          [x + sx * (postX - 0.38), frontH - 0.02, z + frontZ],
          0.042,
          6,
        )
        m.rod(
          dark,
          [x + sx * postX, 0.88, z + backZ],
          [x + sx * postX, 1.24, z + backZ + 0.42],
          0.038,
          6,
        )
      }
    }),
    part('Rafters', 64, [0, 10], (m, x, z) => {
      // Main front ridge & rear eave purlins with rustic overhang.
      m.rod(wood, [x - 1.34, frontH, z + frontZ], [x + 1.34, frontH, z + frontZ], 0.062, 8)
      m.rod(dark, [x - 1.32, backH, z + backZ], [x + 1.32, backH, z + backZ], 0.06, 8)
      // Six sloped driftwood rafters carrying the patched canvas canopy.
      for (const ox of [-1.14, -0.68, -0.23, 0.23, 0.68, 1.14]) {
        m.rod(
          Math.abs(ox) < 0.3 ? light : wood,
          [x + ox, roofY(backZ - 0.22) + 0.045, z + backZ - 0.22],
          [x + ox, roofY(frontZ + 0.2) + 0.045, z + frontZ + 0.2],
          0.046,
          7,
        )
      }
    }),
    part('Lashings', 74, [1, 2], (m, x, z) => {
      // Thick hemp lashings wrapping every post joint and pallet base (no nails in Tier 1).
      for (const sx of [-1, 1]) {
        for (const [oz, h] of [
          [frontZ, frontH],
          [backZ, backH],
        ] as const) {
          m.cyl(rope, [x + sx * postX, h - 0.02, z + oz], 0.102, 0.13, 8)
          m.cyl('#f0ca80', [x + sx * postX, h + 0.045, z + oz], 0.098, 0.052, 8)
          m.cyl(rope, [x + sx * postX, 0.24, z + oz], 0.1, 0.095, 8)
        }
        // Diagonal hemp storm tie-downs from front eaves to deck skids.
        m.rod(
          '#e3b86d',
          [x + sx * (postX + 0.07), frontH - 0.08, z + frontZ],
          [x + sx * (postX + 0.12), 0.18, z + frontZ - 0.28],
          0.022,
          5,
        )
      }
    }),
    part('Roof', 86, [1, 3], (m, x, z) => {
      // Stitched salvaged sailcloth awning with warm sun-bleached & terracotta repair patches.
      const midY = roofY(0) + 0.105
      const spanZ = 2.38
      m.box('#f3deb0', [x - 0.58, midY, z], [1.38, 0.062, spanZ], [-slope, 0, 0])
      m.box('#e6c284', [x + 0.6, midY + 0.005, z], [1.34, 0.058, spanZ - 0.05], [-slope, 0, 0])
      // Patched canvas overlays flush on the sloped awning for an authentic handcrafted look.
      m.box('#d89c57', [x - 0.44, roofY(-0.26) + 0.132, z - 0.26], [0.76, 0.022, 0.82], [-slope, 0, 0])
      m.box('#c76e3e', [x + 0.5, roofY(0.32) + 0.132, z + 0.32], [0.68, 0.022, 0.66], [-slope, 0, 0])
      // Driftwood weight battens & hemp cross-ties holding the sailcloth in ocean wind.
      for (const oz of [-0.82, 0.06, 0.84]) {
        const y = roofY(oz) + 0.152
        m.box(wood, [x, y, z + oz], [2.58, 0.044, 0.092], [-slope, 0, 0])
      }
      for (const ox of [-1.14, 0, 1.14]) {
        m.rod(
          cream,
          [x + ox, roofY(backZ - 0.2) + 0.156, z + backZ - 0.2],
          [x + ox, roofY(frontZ + 0.18) + 0.156, z + frontZ + 0.18],
          0.02,
          5,
        )
      }
    }),
    part('Racks', 96, [1, 4], (m, x, z) => {
      // Back timber storage shelf + iconic cargo silhouette visible under the open front canopy.
      m.box(light, [x - 0.04, 0.72, z - 0.58], [1.94, 0.058, 0.52])
      for (const ox of [-0.82, 0.74]) m.box(dark, [x + ox, 0.44, z - 0.58], [0.085, 0.54, 0.46])
      // Floor cargo: large wooden supply crate on left, two banded barrels on right.
      crate(m, x - 0.52, 0.165, z + 0.22, 0.64)
      crate(m, x - 0.54, 0.75, z - 0.56, 0.42)
      barrel(m, x + 0.58, 0.165, z + 0.26, 0.25, false)
      barrel(m, x + 0.68, 0.165, z - 0.24, 0.21, false)
      // Bundled salvaged timber stack tied with hemp rope in front-center.
      for (let i = 0; i < 3; i++) {
        m.box(
          i === 1 ? light : '#d58c47',
          [x + 0.12, 0.205 + i * 0.078, z + 0.38],
          [0.54, 0.068, 0.22],
          [0, i === 1 ? 0.08 : -0.05, 0],
        )
      }
      m.box(rope, [x + 0.12, 0.285, z + 0.38], [0.05, 0.25, 0.24])
      // Coiled hemp rope + folded cream sailcloth bundle on the back shelf.
      m.cyl('#e6be74', [x + 0.12, 0.815, z - 0.56], 0.19, 0.13, 10, 0.18)
      m.cyl('#a46c36', [x + 0.12, 0.885, z - 0.56], 0.095, 0.025, 8)
      m.box(cream, [x + 0.56, 0.82, z - 0.56], [0.34, 0.14, 0.3])
      m.box(rope, [x + 0.56, 0.82, z - 0.56], [0.04, 0.155, 0.32])
    }),
  ],
}
