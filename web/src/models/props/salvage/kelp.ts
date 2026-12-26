import type { Model, Point } from '../../../render/geometry'
export function kelp(m: Model) {
  for (let i = -2; i <= 2; i++) {
    const blade = (t: number, edge: number): Point => [
      0.108 * i * t + 0.035 * Math.sin(9 * t + i) + edge * 0.057 * Math.sin(t * Math.PI),
      0.061 + 0.052 * Math.sin(t * 7 + i) + edge * 0.014,
      -0.29 + t * (0.76 - 0.068 * Math.abs(i)),
    ]
    for (let j = 0; j < 6; j++) {
      const a = j / 6,
        b = (j + 1) / 6
      const c = ['#367452', '#90bb43', '#4f9844', '#acc94e', '#3a8752'][i + 2]
      m.tri(c, blade(a, -1), blade(a, 1), blade(b, -1))
      m.tri(c, blade(b, -1), blade(a, 1), blade(b, 1))
    }
  }
  for (let j = 0; j < 4; j++)
    m.gem('#eab343', [j * 0.049 - 0.075, 0.098, -0.201 + (j % 2) * 0.098], [0.083, 0.082, 0.115])
  m.rod('#84662c', [0, 0.026, -0.4], [0, 0.066, -0.18], 0.026)
}
