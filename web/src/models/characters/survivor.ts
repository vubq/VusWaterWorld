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
  const blend = { walk: 0, build: 0, rest: 0 }
  let last: number | undefined
  let job = -1,
    cycle = 0
  let current: T.AnimationAction | undefined
  function assign(next: number) {
    job = next
  }
  function animate(t: number, construction?: ConstructionMotion) {
    const first = last === undefined
    const dt = first ? 0 : Math.max(0, t - last!)
    last = t
    const onFoot = construction?.stride !== undefined
    const yaw = construction?.yaw ?? [1.08, 0.354, -0.513][id] + job * 0.075
    const turn = yaw - root.rotation.y
    root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (first ? 1 : 1 - Math.exp(-dt * 15))
    if (imported && mixer) {
      const name = onFoot ? 'Walk' : (bindings[key]?.jobs?.[job] ?? 'Idle')
      const clip =
        imported.animations.find((c) => c.name === name) ??
        imported.animations.find((c) => c.name === 'Idle') ??
        imported.animations[0]
      const next = mixer.clipAction(clip)
      if (next !== current) {
        current?.fadeOut(0.18)
        next.reset().play()
        if (current) next.fadeIn(0.18)
        current = next
      }
      mixer.update(dt)
    }
    if (!avatar) return
    const k = first ? 1 : 1 - Math.exp(-dt * 16)
    blend.walk += (Number(onFoot) - blend.walk) * k
    blend.build += (Number(!onFoot && job === 5) - blend.build) * k
    blend.rest += (Number(!onFoot && job === 4) - blend.rest) * k
    cycle = construction?.stride ?? cycle
    pose(avatar, t, id, job, { yaw, strike: construction?.strike ?? 0, stride: cycle }, blend)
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
