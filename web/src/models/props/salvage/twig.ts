import type { SalvageMesh } from './shapes'
export function twig(m: SalvageMesh) {
  for (let i = -1; i <= 1; i++) {
    const y = i === 0 ? 0.045 : -0.014,
      z = 0.087 * i
    m.tube(
      i === 1 ? '#dc8841' : i ? '#95502b' : '#bf783a',
      'wood',
      [
        [-0.42 + i * 0.057, y - 0.02, z * 1.6],
        [-0.071, y, z],
        [0.19, y + 0.011, z],
        [0.392 - i * 0.046, y + 0.035, z * 1.75],
      ],
      0.049,
      13,
      7,
    )
    m.rod('#b56531', 'wood', [0.142, y, z], [0.276, y + 0.091, z * 2.41], 0.038, 7, 0.016)
    m.rod(
      '#ffda86',
      'endGrain',
      [0.39 - i * 0.046, y + 0.034, z * 1.75],
      [0.405 - i * 0.046, y + 0.036, z * 1.75],
      0.047,
      8,
    )
  }
}
