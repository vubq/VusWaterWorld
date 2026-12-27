import vertexShader from './contact.vert.glsl?raw'
import fragmentShader from './contact.frag.glsl?raw'
import * as T from 'three'

export function contactShadows(deck: T.Group) {
  // Keep all patches in deck space so they follow its pitch and roll.
  // Supports anisotropic 2×1/2×2/1×1 building bases, rotated stations, crew feet,
  // and warm nighttime hearth light pools in the same single instanced draw call.
  const patches = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader,
      fragmentShader,
    }),
    72,
  )
  patches.frustumCulled = false
  deck.add(patches)
  const mat = new T.Matrix4(),
    scale = new T.Vector3()
  let count = 0
  const patch = (x: number, y: number, z: number, sx: number, sz = sx, yaw = 0, glow = 0) => {
    if (count >= 72) return
    mat
      .makeRotationY(yaw)
      .scale(scale.set(sx, 1 + Math.max(0, glow), sz))
      .setPosition(x, y, z)
    patches.setMatrixAt(count++, mat)
  }

  function flush() {
    patches.count = count
    patches.instanceMatrix.needsUpdate = true
    count = 0
  }
  return { patch, flush }
}
export type Patch = ReturnType<typeof contactShadows>['patch']
