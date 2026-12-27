import * as T from 'three'
import { floatOnWaves } from '../terrain/ocean/waves'
import { netTip, netFloatX, netFloatY } from '../models/buildings/scoop'

const sample = new T.Vector3()
const tilt = { x: 0, z: 0 }
const world = new T.Vector3()

// Invert the lateral displacement of the water surface at a fixed deck point.
function lift(deck: T.Group, x: number, z: number, phases: Float32Array, gain: number) {
  world.set(x, netFloatY, z).applyMatrix4(deck.matrix)
  let u = world.x,
    v = world.z
  for (let i = 0; i < 3; i++) {
    floatOnWaves(u, v, phases, sample, tilt, gain)
    u += world.x - sample.x
    v += world.z - sample.z
  }
  return (sample.y - 0.009 - world.y) / deck.matrix.elements[5]
}

export function followWaves(
  deck: T.Group,
  net: T.Object3D,
  x: number,
  z: number,
  phases: Float32Array,
  gain: number,
  cargo?: T.Group,
) {
  const weights = (net.children[0] as T.Mesh | undefined)?.morphTargetInfluences
  if (!weights) return
  if (net.userData.vertical) {
    const tip = x + Math.sign(x) * netTip
    weights[0] = lift(deck, tip, z - netFloatX, phases, gain)
    weights[1] = lift(deck, tip, z + netFloatX, phases, gain)
  } else {
    const tip = z + Math.sign(z) * netTip
    weights[0] = lift(deck, x - netFloatX, tip, phases, gain)
    weights[1] = lift(deck, x + netFloatX, tip, phases, gain)
  }
  if (cargo)
    for (const item of cargo.children) {
      const { rest, left, right } = item.userData
      item.position.y = rest + left * weights[0] + right * weights[1]
    }
}
