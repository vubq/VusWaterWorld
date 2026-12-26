import { Model } from '../../render/geometry'

// Silhouettes at the edge of the drift lane. No picking, inventory or shadows.
export function seascape(zone: number) {
  const m = new Model()
  if (zone === 1) {
    m.rod('#744b39', [0, -0.42, 0], [-0.17, 0.72, 0], 0.19, 7, 0.08)
    m.rod('#975c39', [-0.06, 0.22, 0], [0.31, 0.47, -0.08], 0.09, 6, 0.055)
    m.rod('#975c39', [0.28, 0.44, -0.08], [0.29, 0.67, -0.08], 0.06, 6, 0.03)
    m.gem('#7ead45', [0.34, 0.66, -0.08], [0.34, 0.14, 0.22], [0, 0, 0.35])
    m.gem('#bbcf61', [-0.2, 0.65, 0], [0.36, 0.18, 0.26], [0, 0, -0.48])
  } else if (zone === 2) {
    for (const z of [-0.125, 0.125]) m.box('#934936', [0, 0.11, z], [0.23, 1.2, 0.043], [0, 0, -0.39])
    m.box('#525969', [0, 0.11, 0], [0.07, 1.18, 0.22], [0, 0, -0.39])
    m.box('#dd904a', [0.15, 0.48, 0], [0.25, 0.085, 0.31], [0, 0, -0.39])
    for (const z of [-0.15, 0.15]) m.gem('#e9b78b', [0.08, 0.31, z], [0.068, 0.068, 0.04])
  } else if (zone === 3) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      const x = Math.sin(a),
        z = Math.cos(a)
      m.gem(
        ['#90c34f', '#388f57', '#d6cc56'][i % 3],
        [x * 0.25, 0.06, z * 0.23],
        [0.19, 0.6 + 0.14 * z, 0.08],
        [z * 0.95, 0, -x * 0.92],
      )
    }
  } else if (zone === 4) {
    m.gem('#395a68', [0, -0.13, 0], [0.93, 0.48, 0.62])
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.25,
        y = 0.52 - 0.16 * Math.abs(i),
        z = i * 0.12
      const pink = i === 0 ? '#eb5265' : '#ff9471'
      m.rod(pink, [x * 0.54, -0.13, z], [x, y, z], 0.083, 6, 0.045)
      for (const sign of [-1, 1]) {
        const tip = x + sign * 0.117
        m.rod(pink, [x * 0.87, y - 0.23, z], [tip, y - 0.14, z], 0.045, 6, 0.034)
        m.rod('#ffaf92', [tip, y - 0.14, z], [tip, y - 0.032, z], 0.038, 6, 0.022)
      }
    }
  } else {
    for (let i = 0; i < 6; i++)
      m.gem('#d6f9f5', [i * 0.17, 0.005, 0.12 * Math.sin(4 * i)], [0.24 - i * 0.023, 0.036, 0.07])
  }
  const mesh = m.mesh()
  mesh.castShadow = mesh.receiveShadow = false
  mesh.layers.enable(1)
  return mesh
}
