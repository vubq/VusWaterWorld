import type { Point } from '../../../render/geometry'
import type { SalvageMesh } from './shapes'
import { foam } from './foam'
import { tar } from './shapes'

function webbing(m: SalvageMesh, raised: boolean) {
  const at = (i: number, j: number): Point => {
    const u = i - 3,
      v = j - 3
    const x = u * 0.094 + 0.018 * Math.sin(j * 1.1 + i * 0.4),
      z = v * 0.102 + 0.015 * Math.cos(i * 0.9 - j * 0.5)
    const y = raised
      ? 0.218 - 1.75 * x * x - 1.08 * z * z + 0.012 * Math.sin(i * 1.7 + j)
      : 0.018 + 0.036 * Math.sin(i * 0.92 + j * 0.74) - 0.008 * (u * u * 0.08)
    return [x, y, z]
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      if ((i === 0 && j > 3) || (i === 1 && j === 5) || (i === 5 && j === 4)) continue
      const d = (i + j) % 2
      const a = at(i, j + d),
        b = at(i + 1, j + 1 - d)
      m.rod(d ? '#496e6a' : '#2d5355', 'hemp', a, b, 0.0135, 6)
      if (!d && (i + j) % 2 === 0 && i > 0 && j > 0) {
        m.ellipsoid('#7d694c', 'hemp', a, [0.018, 0.016, 0.018], 6, 4)
      }
    }
  // Braided hemp headline threaded through four weathered natural cork-bark floats.
  const head = Array.from({ length: 7 }, (_, i) => at(i, 0))
  m.tube('#b89b70', 'hemp', head, 0.02, 18, 7, false, 4)
  for (const i of [0, 2, 4, 6]) {
    const p = at(i, 0)
    m.cyl(i === 2 ? '#b65436' : '#baa078', 'wood', p, 0.044, 0.068, 10, 0.039, [0, 0.2 * i, Math.PI / 2])
    m.cyl(tar, 'polymer', p, 0.018, 0.072, 8, 0.018, [0, 0.2 * i, Math.PI / 2])
  }
}

// 18 · Mắt lưới rách (RADIUS = 38 cm): sea-tangled torn fishing net floating on cork bobbins.
export function mesh(m: SalvageMesh) {
  webbing(m, false)
  m.tube(
    '#345958',
    'hemp',
    [
      [0.265, 0.042, -0.295],
      [0.305, 0.004, 0.08],
      [0.278, 0.026, 0.305],
      [0.095, 0.022, 0.265],
      [-0.055, -0.016, 0.365],
    ],
    0.021,
    20,
    7,
    false,
    4,
  )
  m.waterline(0.26, 0.008)
  m.fitRadius(38)
}

// 19 · Phao vướng lưới (RADIUS = 38 cm): weathered spindle buoy fouled in torn tarred netting.
export function snag(m: SalvageMesh) {
  foam(m)
  webbing(m, true)
  m.waterline(0.16, 0.004)
  m.fitRadius(38)
}
