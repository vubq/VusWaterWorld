import type { Mesh } from 'three'
import { hammer } from './hammer'
import { hook } from './hook'
import { pole } from './pole'
import { flask } from './flask'
import { book } from './book'
// Local contact point and pitch for each tool in workTools order.
const grips = [
  [0.042, 0, 0.067, 0.54],
  [0.018, 0, 0.065, 0.54],
  [0, 0, 0.048, 0.54],
  [0.041, 0.031, 0.155, 0.88],
  [0, 0, 0.015, 1.01],
] as const

export function mountTool(tool: Mesh, index: number) {
  const [x, y, z, pitch] = grips[index]
  tool.rotation.x = pitch
  tool.position.set(-x, -y, -z).applyQuaternion(tool.quaternion)
}

export function workTools() {
  return [hook(), pole(), flask(), book(), hammer()]
}
