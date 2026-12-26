import type { SalvageMesh } from './shapes'
import { rust, steel, tar } from './shapes'

// Weathered stamped aluminum jerrycan: smoothly filleted hull, brushed alloy grain,
// stamped X-ribs, perimeter welded seams, tubular carry handle, and oxidized spout cap.
export function can(m: SalvageMesh) {
  // Lower submerged base & main brushed aluminum body.
  const body = m.roundedBox(
    '#becacc',
    'metal',
    [0, 0.032, -0.012],
    [0.43, 0.246, 0.505],
    0.056,
    2,
    [0, 0, 0],
    (x, y, z) => [0.5 + z * 1.4, 0.5 + x * 1.4 + y * 0.8],
  )
  m.shade(body, (x, y, z) => {
    const rim = Math.max(Math.abs(x) / 0.215, Math.abs(z + 0.012) / 0.252)
    return (0.86 + 0.16 * (y + 0.09) / 0.24) * (1 - 0.12 * Math.max(0, rim - 0.85))
  })

  // Raised welded perimeter pinch seams front & back.
  for (const z of [-0.236, 0.212]) {
    m.roundedBox('#7b8f99', 'metal', [0, 0.032, z], [0.452, 0.264, 0.034], 0.014, 1)
  }

  // Recessed top stamping plate with bevelled X-reinforcement ribs.
  m.box('#9eb1b7', 'metal', [0, 0.153, -0.012], [0.33, 0.014, 0.37])
  for (const angle of [-0.82, 0.82]) {
    m.box('#7d929c', 'metal', [0, 0.163, -0.012], [0.044, 0.024, 0.38], [0, angle, 0])
  }

  // Weathered maritime rescue-orange center badge + subtle rust patina near corners.
  m.box('#d47a35', 'metal', [0, 0.176, -0.012], [0.118, 0.012, 0.074])
  m.box(rust, 'metal', [0.155, 0.158, -0.195], [0.068, 0.016, 0.056])
  m.box('#8d4a2d', 'metal', [-0.148, 0.157, 0.155], [0.054, 0.012, 0.044])

  // Recessed handle bay & curved tubular carry handle on the front (+Z) face.
  m.box('#4c5a64', 'metal', [0, 0.055, 0.244], [0.24, 0.12, 0.036])
  m.tube(
    steel,
    'metal',
    [
      [-0.086, 0.064, 0.232],
      [-0.086, 0.064, 0.342],
      [0, 0.064, 0.356],
      [0.086, 0.064, 0.342],
      [0.086, 0.064, 0.232],
    ],
    0.024,
    14,
    7,
    false,
    1.5,
  )

  // Threaded spout neck & oxidized copper-rust ribbed cap.
  const capZ = 0.228
  m.latheZ(
    (t) => (t < 0.32 ? tar : rust),
    'metal',
    [
      [capZ, 0.038, 0.85],
      [capZ + 0.026, 0.04, 0.9],
      [capZ + 0.028, 0.051, 0.96],
      [capZ + 0.076, 0.05, 1.0],
      [capZ + 0.084, 0.042, 0.92],
    ],
    12,
    0.064,
    true,
    [1, 1],
    (_z, _a) => [-0.148, 0, 0],
  )

  m.waterline(0.22, 0.008)
}
