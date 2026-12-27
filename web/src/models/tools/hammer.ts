import { Model } from '../../render/geometry'
import { hemp, iron, metal, wood } from '../construction/timber'

// Handcrafted salvaged shipwright's hammer: contoured hickory/driftwood shaft,
// braided hemp grip wrap, forged dark iron head, and polished striking face & claw/peen.
export function hammer() {
  const m = new Model()
  const shaft = m.vertexCount
  m.rod('#8d623f', [0, -0.09, 0], [0, 0.24, 0.052], 0.025, 10, 0.021)
  m.rod('#9c704b', [0, 0.235, 0.051], [0, 0.326, 0.072], 0.021, 10, 0.024)
  wood(m, shaft, 3, (_x, y, z) => [0.5 + (y + 0.09) / 0.42, 0.5 + z * 6])

  const grip = m.vertexCount
  m.rod('#c4a67a', [0, -0.045, 0.007], [0, 0.075, 0.026], 0.0275, 10, 0.026)
  hemp(m, grip, (x, y) => [y * 14, 0.5 + x * 12])

  const head = m.vertexCount
  m.chamferBox('#3e4852', [0, 0.282, 0.068], [0.084, 0.084, 0.168], 0.014)
  m.chamferBox('#343d46', [0, 0.28, -0.036], [0.068, 0.052, 0.068], 0.01, [0.18, 0, 0])
  iron(m, head, (x, y, z) => [0.5 + z * 3, 0.5 + (x + y - 0.28) * 5])

  const face = m.vertexCount
  m.cyl('#aebcc0', [0, 0.282, 0.158], 0.044, 0.032, 12, 0.041, [Math.PI / 2, 0, 0])
  metal(m, face, (x, y) => [0.5 + x * 8, 0.5 + (y - 0.282) * 8])
  return m.mesh()
}
