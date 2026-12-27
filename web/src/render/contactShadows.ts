import vertexShader from './contact.vert.glsl?raw'
import fragmentShader from './contact.frag.glsl?raw'
import * as T from 'three'

export function contactShadows(deck: T.Group) {
  // Keep all patches in deck space so they follow its pitch and roll.
  const patches = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader,
      fragmentShader,
    }),
    48, // 30 possible 2×2 depots on an 11×11 deck, plus crew.
  )
  patches.frustumCulled = false
  deck.add(patches)
  const mat = new T.Matrix4()
  let count = 0
  const patch = (x: number, y: number, z: number, s: number) =>
    patches.setMatrixAt(count++, mat.makeScale(s, 1, s).setPosition(x, y, z))

  function flush() {
    patches.count = count
    patches.instanceMatrix.needsUpdate = true

    count = 0
  }
  return { patch, flush }
}
export type Patch = ReturnType<typeof contactShadows>['patch']
