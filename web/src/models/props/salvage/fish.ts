import type { SalvageMesh } from './shapes'
export function fish(m: SalvageMesh) {
  m.ellipsoid(
    (phi) => (phi > 0.25 ? '#167478' : phi > -0.32 ? '#62beb7' : '#f7e9be'),
    'plain',
    [0.05, 0, 0],
    [0.336, 0.132, 0.102],
    20,
    10,
  )
  for (const s of [-1, 1]) {
    m.rod('#db7843', 'plain', [-0.216, 0, 0], [-0.399, 0.127 * s, 0], 0.065, 9, 0.016)
    m.ellipsoid('#ffdfa7', 'plain', [0.252, 0.038, 0.081 * s], [0.038, 0.038, 0.021])
    m.ellipsoid('#252334', 'plain', [0.259, 0.042, 0.094 * s], [0.023, 0.025, 0.014])
    m.rod('#ec905b', 'plain', [0.091, -0.018, 0.072 * s], [-0.044, -0.047, 0.165 * s], 0.036, 8, 0.01)
  }
  m.rod('#236873', 'plain', [0.029, 0.11, 0], [-0.12, 0.199, 0], 0.055, 9, 0.01)
}
