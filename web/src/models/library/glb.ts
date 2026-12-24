import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// A model must be self-contained, including its textures.
const manager = new T.LoadingManager().setURLModifier((url) => {
  if (!url.startsWith('blob:') && !url.startsWith('data:')) throw Error('External GLB resource: ' + url)
  return url
})
const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder)

export async function readGlb(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
  if (!response.ok) throw Error('GLB HTTP ' + response.status)
  const data = await response.arrayBuffer()
  if (new DataView(data).getUint32(0, true) !== 0x46546c67) throw Error('Expected binary glTF')
  const { scene, animations } = await loader.parseAsync(data, '')
  let visible = false
  scene.traverse((node) => {
    if (node instanceof T.Mesh && node.geometry.getAttribute('position')?.count) {
      node.castShadow = node.receiveShadow = true
      visible = true
    }
  })
  if (!visible || new T.Box3().setFromObject(scene).isEmpty()) throw Error('Empty GLB')
  // Per-instance pose and bones, shared immutable buffers, materials and textures.
  return () => {
    const instance = clone(scene)
    instance.animations = animations
    return instance
  }
}
