import { actionLayer, type ActionMotion } from './animation/actions'
import { swim } from './animation/swim'
import * as T from 'three'
import { entityScale } from '../../render/scale'
import { starterOutfits } from './wardrobe/catalog'
import { createAvatar } from './avatar'
import { decodeLook } from './appearance'
import { pose, type ConstructionMotion } from './motion'
import { minh } from './minh'
import { an } from './an'
import { hai } from './hai'
import { bindings } from '../library/bindings'
import { customModel } from '../library'
import { characterIds } from '../library/catalog'
import type { Look } from '../../game/types'

const crew = {
  'characters/minh': minh,
  'characters/an': an,
  'characters/hai': hai,
}
export function survivor(id: number, customLook?: Look | null) {
  const key = id < characterIds.length && !customLook ? characterIds[id] : undefined
  const imported = key ? customModel(key) : undefined
  const look = customLook ? decodeLook(customLook) : key ? crew[key] : minh
  const avatar = imported ? undefined : createAvatar(look, starterOutfits[look.sex])
  const root = imported ?? avatar!.root
  root.scale.multiplyScalar(entityScale)
  const mixer = imported?.animations.length ? new T.AnimationMixer(imported) : undefined
  const blend = { walk: 0, build: 0, rest: 0, work: 0, low: 0 }
  let last: number | undefined
  let job = -1,
    cycle = 0,
    workCycle = (id * 0.31) % 1
  let current: T.AnimationAction | undefined
  function assign(next: number) {
    job = next
  }
  const actions = avatar && actionLayer(avatar)
  function animate(t: number, construction?: ConstructionMotion, water = 0, action?: ActionMotion) {
    const first = last === undefined
    const dt = first ? 0 : Math.max(0, t - last!)
    last = t
    const onFoot = construction?.stride !== undefined
    const atSite = !onFoot && job === 5
    const working = atSite && construction?.working !== false
    const defaultYaw = [1.08, 0.354, -0.513][id] ?? ((id * 1.13) % 3) - 1.5
    const yaw = construction?.yaw ?? defaultYaw + job * 0.075
    const turn = yaw - root.rotation.y
    root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (first ? 1 : 1 - Math.exp(-dt * 15))
    if (imported && mixer && key) {
      const name = onFoot
        ? 'Walk'
        : working
          ? (bindings[key]?.jobs?.[job] ?? 'Build')
          : (bindings[key]?.jobs?.[job] ?? 'Idle')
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
    if (!avatar || !actions) return
    const k = first ? 1 : 1 - Math.exp(-dt * 14)
    const wk = first ? 1 : 1 - Math.exp(-dt * 10)
    blend.walk += (Number(onFoot) - blend.walk) * k
    blend.build += (Number(atSite) - blend.build) * k
    blend.work += (Number(working) - blend.work) * wk
    blend.rest += (Number(!onFoot && job === 4) - blend.rest) * k
    if (construction?.low !== undefined) blend.low += (construction.low - blend.low) * wk
    cycle = construction?.stride ?? cycle
    workCycle = construction?.workCycle ?? workCycle
    pose(
      avatar,
      t,
      id,
      job,
      {
        yaw,
        strike: construction?.strike ?? 0,
        stride: cycle,
        working,
        workCycle,
        low: blend.low,
        waving: construction?.waving,
      },
      blend,
    )
    swim(avatar, action?.time ?? t, water)
    actions.update(
      water,
      action,
      atSite && construction?.working === true,
      !onFoot && job === 4,
      workCycle,
    )
  }
  let outfit = ''
  function equip(gear: (number | null)[]) {
    const [hat, coat, boots, , bag] = gear
    const tag = [hat, coat, boots, bag].join(',')
    if (tag === outfit || !avatar) return
    if (outfit || hat !== null || coat !== null || boots !== null || bag !== null) {
      avatar.setOutfit({
        ...starterOutfits[look.sex],
        ...(hat === 5 ? { head: 'cap' as const } : {}),
        ...(coat === 6 ? { top: 'jacket' as const } : {}),
        ...(boots === 7 ? { boots: 'deck' as const } : {}),
        ...(bag === 2 ? { waist: 'pouch' as const } : bag !== null ? { back: 'pack' as const } : {}),
      })
      casters.length = 0
      for (const m of avatar.meshes) {
        casters.push(m)
        m.castShadow = !walking
      }
    }
    outfit = tag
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
  return { root, assign, animate, moving, equip, setHandEquipment: actions?.setHandEquipment }
}
