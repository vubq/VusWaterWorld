import { Model } from '../../render/geometry'
export function floor(m: Model, x: number, z: number) {
  m.box('#683724', [x, -0.132, z], [1, 0.169, 1])
  for (let i = -1; i <= 1; i++) {
    const a = z + i * 0.33,
      seed = Math.abs(17 * x + 13 * z + 7 * i)
    m.box(
      ['#d98843', '#e8a356', '#da9046', '#eca956', '#eb9850', '#ce7939', '#f2b362'][seed % 7],
      [x, -0.056, a],
      [0.984, 0.11, 0.314],
    )
    for (let j of [-1, 1]) m.cyl('#8b5130', [x + j * 0.411, 0.002, a + 0.061 * j], 0.016, 0.01, 5)
    m.box(
      '#bc6d36',
      [x + Math.sin(seed) * 0.159, 0.001, a + 0.083],
      [0.12 + (seed % 5) * 0.043, 0.003, 0.01],
    )
  }
}
