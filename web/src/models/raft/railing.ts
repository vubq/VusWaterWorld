import { Model } from '../../render/geometry'
import { wood, light, cream, rope } from '../palette'
export function railing(m: Model) {
  function pole(x: number, z: number, h: number) {
    m.cyl(wood, [x, h / 2 - 0.104, z], 0.084, h + 0.28, 8)
    m.cyl(light, [x, h + 0.042, z], 0.085, 0.018, 8)
    for (let j = 0; j < 3; j++)
      m.cyl(j === 1 ? '#d49142' : cream, [x, h - j * 0.039 - 0.079, z], 0.094, 0.039, 8)
  }
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) pole(i * 2.4, j * 2.4, 0.541)
    pole(i * 2.4, 0, 0.45)
    m.rope(
      rope,
      [
        [i * 2.4, 0.417, -2.4],
        [i * 2.44, 0.16, -1.2],
        [i * 2.4, 0.34, 0],
      ],
      0.026,
    )
    m.rope(
      rope,
      [
        [i * 2.4, 0.338, 0],
        [i * 2.44, 0.126, 1.2],
        [i * 2.4, 0.407, 2.4],
      ],
      0.026,
    )
  }
  pole(-0.62, 2.4, 0.44)
  m.rope(
    rope,
    [
      [-2.4, 0.433, 2.4],
      [-1.51, 0.178, 2.4],
      [-0.62, 0.338, 2.4],
    ],
    0.023,
  )
}
