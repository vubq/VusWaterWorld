import * as T from 'three'
import { outfits } from './wardrobe/catalog'
import { createAvatar } from './avatar'
import { pose, type ConstructionMotion } from './motion'
import { minh } from './minh'
import { an } from './an'
import { hai } from './hai'
import { bindings } from '../library/bindings'
import { customModel } from '../library'
import { characterIds } from '../library/catalog'

const crew = {
  'characters/minh': { look: minh, outfit: outfits.minh },
  'characters/an': { look: an, outfit: outfits.an },
  'characters/hai': { look: hai, outfit: outfits.hai },
}
export function survivor(id: number) {
  const key = characterIds[id]
  const imported = customModel(key)
  const avatar = imported ? undefined : createAvatar(crew[key].look, crew[key].outfit)
  const root = imported ?? avatar!.root
  const mixer = imported?.animations.length ? new T.AnimationMixer(imported) : undefined
  let job = -1,
    last = 0
  function assign(next: number) {
    if (job === next) return
    job = next
    if (mixer && imported) {
      const name = bindings[key]?.jobs?.[job] ?? 'Idle'
      const clip = imported.animations.find((c) => c.name === name) ?? imported.animations[0]
      mixer.stopAllAction()
      mixer.clipAction(clip).play()
    }
  }
  function animate(t: number, construction?: ConstructionMotion) {
    root.rotation.y = [1.08, 0.354, -0.513][id] + 0.12 * Math.sin(t * 0.81 + id) + job * 0.075
    if (construction) root.rotation.y = construction.yaw
    if (imported) {
      mixer?.update(t - last)
      last = t
      return
    }
    if (avatar) pose(avatar, t, id, job, construction)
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
