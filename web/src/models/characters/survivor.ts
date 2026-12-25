import * as T from 'three'
import { body } from './body'
import { minh } from './minh'
import { an } from './an'
import { hai } from './hai'
import { bindings } from '../library/bindings'
import { customModel } from '../library'
import { characterIds } from '../library/catalog'

const looks = { 'characters/minh': minh, 'characters/an': an, 'characters/hai': hai }
export function survivor(id: number, tools: T.Mesh[]) {
  const key = characterIds[id]
  const imported = customModel(key)
  const root = imported ?? body(looks[key])
  const mixer = imported?.animations.length ? new T.AnimationMixer(imported) : undefined
  const held = imported
    ? []
    : tools.map((tool) => {
        const child = tool.clone()
        child.position.set(0.214, 0.292, 0.029)
        child.castShadow = false
        root.add(child)
        return child
      })
  let job = -1,
    last = 0
  function assign(next: number) {
    if (job === next) return
    job = next
    held.forEach((tool, j) => (tool.visible = job === (j === 4 ? 5 : j)))
    if (mixer && imported) {
      const name = bindings[key]?.jobs?.[job] ?? 'Idle'
      const clip = imported.animations.find((c) => c.name === name) ?? imported.animations[0]
      mixer.stopAllAction()
      mixer.clipAction(clip).play()
    }
  }
  function animate(t: number, construction?: { yaw: number; strike: number }) {
    root.rotation.y = [1.08, 0.354, -0.513][id] + 0.29 * Math.sin(t * 0.81 + id) + job * 0.095
    if (construction) root.rotation.y = construction.yaw
    if (imported) {
      mixer?.update(t - last)
      last = t
      return
    }
    const swing = construction?.strike ?? 0
    root.rotation.x = swing * 0.25
    if (job === 5) {
      held[4].rotation.x = 0.08 + swing * 1.8
      held[4].position.z = 0.08 + swing * 0.17
    }
    const tool = job < 4 ? held[job] : undefined
    if (tool) tool.rotation.x = -0.162 + 0.174 * Math.sin(t * 2.13 + id)
    root.scale.y = (job === 4 ? 0.714 : 1) + 0.018 * Math.sin(t * 3 + id)
  }
  // While moving, use the dynamic contact shadow and avoid leaving the old
  // silhouette baked onto the deck. Restore only the original shadow casters.
  const casters: T.Object3D[] = []
  root.traverse((node) => {
    if (node.castShadow) casters.push(node)
  })
  let walking = false
  function moving(value: boolean) {
    if (value === walking) return false
    walking = value
    for (const node of casters) node.castShadow = !value
    return true
  }
  return { root, assign, animate, moving }
}
