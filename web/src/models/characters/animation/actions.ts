import { Group, MathUtils, type Object3D, type Vector3 } from 'three'
import { type Rig, type Side, sides } from '../rig'
import { transfer } from './boarding'
import { netAnimation } from './net'
import { animateCargo } from './cargo'
import { collectOnDeck, deliver, haul } from './deckWork'
import { operate } from './operate'
import { hammering } from './hammering'

export interface ActionMotion {
  time: number
  progress: number
  crossing: number
  endCrossing?: boolean
  salvaging: boolean
  station?: number
  hauling: boolean
  unload: boolean
  items: number[]
  catchAt: Vector3 | null
  contact?: Vector3
  catchYaw?: number
  splashed?: boolean
}

// Equipment is owned by the player. Only change visibility of its parent,
// never the item's own flags or any child of the avatar's clothing mesh.
const both = { Left: true, Right: true }
const neither = { Left: false, Right: false }
const equipmentVisible = {
  normal: both,
  rest: neither,
  swim: neither,
  boarding: neither,
  salvage: neither,
  pickup: neither,
  unload: neither,
  haul: neither,
  build: neither,
  operate: neither,
}
type Action = keyof typeof equipmentVisible

function selectAction(
  water: number,
  motion: ActionMotion | undefined,
  building: boolean,
  resting: boolean,
): Action {
  if (water > 0.55 && motion?.salvaging) return 'salvage'
  if (motion?.crossing && motion.progress < 1) return 'boarding'
  if (water > 0) return 'swim'
  if (motion?.unload && motion.progress < 1) return 'unload'
  if (motion?.catchAt && motion.progress < 1) return 'pickup'
  if (motion?.hauling && motion.items.length) return 'haul'
  if (motion?.station) return 'operate'
  if (building) return 'build'
  return resting ? 'rest' : 'normal'
}

export function actionLayer(rig: Rig) {
  const equipment: Partial<Record<Side, Group>> = {}
  let current: Action = 'normal'
  function setHandEquipment(side: Side, model: Object3D | null) {
    let slot = equipment[side]
    if (!slot) {
      if (!model) return
      slot = equipment[side] = new Group()
      slot.name = 'Equipment_' + side
      slot.visible = equipmentVisible[current][side]
      rig.slots[`${side}Grip`].add(slot)
    }
    slot.clear()
    if (model) slot.add(model)
  }

  const cargo = animateCargo(rig)
  const net = netAnimation(rig)
  const hammer = hammering(rig)
  function update(
    water: number,
    motion: ActionMotion | undefined,
    building: boolean,
    resting: boolean,
    cycle: number,
  ) {
    const next = selectAction(water, motion, building, resting)
    if (current !== next) {
      current = next
      for (const [side] of sides) {
        const slot = equipment[side]
        if (slot) slot.visible = equipmentVisible[next][side]
      }
    }
    // Re-evaluate every frame, including cancellation, missing motion and
    // immediate action-to-action changes with no intervening idle pose.
    cargo.hide()
    net.hide()
    hammer.hide()
    if (motion?.crossing) transfer(rig, motion, water)
    if (next === 'build') hammer.strike(cycle)
    if (!motion) return
    switch (next) {
      case 'salvage': {
        const extent = MathUtils.smoothstep(water, 0.55, 0.94)
        net.stroke(motion, water, extent, cargo.position)
        cargo.show(motion, 'salvage', extent)
        break
      }
      case 'pickup':
        collectOnDeck(rig, motion.progress)
        cargo.show(motion, 'pickup')
        break
      case 'operate':
        operate(rig, motion.station!, motion.time)
        break
      case 'haul':
        haul(rig)
        cargo.show(motion, 'haul')
        break
      case 'unload':
        deliver(rig, motion.progress)
        break
    }
  }
  return { setHandEquipment, update }
}
