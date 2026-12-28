import * as T from 'three'
import { Model } from '../../render/geometry'
import { entityScale } from '../../render/scale'
import { buildingIds } from '../library/catalog'
import { customModel } from '../library'
import { bindings } from '../library/bindings'
import { plankTile } from '../raft/plankTile'
import { floorPlan } from '../raft/construction'
import { rigging, timberStack } from '../construction/rigging'
import type { Assembly } from '../construction/parts'
import { net } from './net'
import { purifier } from './purifier'
import { workbench } from './workbench'
import { crafting } from './crafting'
import { rod } from './rod'
import { stove } from './stove'
import { scoop, netTargets } from './scoop'
import { split } from './split'
import { still } from './still'
import { tent } from './tent'
import { storage } from './storage'
import { depotHalf } from '../raft/starter'

type Id = (typeof buildingIds)[number]
export const plans = {
  'raft/floor': floorPlan,
  'buildings/purifier': purifier,
  'buildings/net': net,
  'buildings/workbench': workbench,
  'buildings/storage': storage,
  'buildings/crafting': crafting,
  'buildings/still': still,
  'buildings/rod': rod,
  'buildings/stove': stove,
  'buildings/split': split,
  'buildings/scoop': scoop,
  'buildings/tent': tent,
} satisfies Record<Exclude<Id, 'raft/floor'>, Assembly> & { 'raft/floor': typeof floorPlan }

type Source = { mesh: T.Mesh; ends: number[] }
const sources = new Map<string, Source>()
function source(id: Id, key: string, x: number, z: number) {
  let cached = sources.get(key)
  if (!cached) {
    if (id === 'raft/floor') {
      cached = plankTile(x, z)
    } else {
      const model = new Model()
      const ends = plans[id].parts.map((piece) => {
        model.scoped([0, 0, 0], entityScale, () => piece.draw(model, 0, 0))
        return model.vertexCount
      })
      cached = { mesh: model.mesh(), ends }
    }
    sources.set(key, cached)
  }
  return cached
}

// Range views share the original GPU attributes. Each resting assembly needs
// one draw for all its installed parts.
const ranges = new Map<string, T.Group>()
function builtIn(id: Id, from: number, to: number, x: number, z: number) {
  const variant = id === 'raft/floor' ? id + ':' + x + ',' + z : id
  const key = variant + '-' + from + '-' + to
  let group = ranges.get(key)
  if (!group) {
    const { mesh, ends } = source(id, variant, x, z)
    group = new T.Group()
    const begin = ends[from - 1] ?? 0,
      end = ends[Math.min(to, ends.length) - 1] ?? 0
    if (end > begin) {
      const view = new T.BufferGeometry()
      for (const [name, attr] of Object.entries(mesh.geometry.attributes)) view.setAttribute(name, attr)
      view.setDrawRange(begin, end - begin)
      if (id === 'buildings/scoop' && to >= 5) netTargets(view)
      const part = new T.Mesh(view, mesh.material)
      part.receiveShadow = true
      group.add(part)
    }
    ranges.set(key, group)
  }
  return group.clone()
}

// Bindings opt in explicitly. Every mesh must belong to a named part.
// Fall back to the procedural plan if the artist's hierarchy is incomplete.
function imported(id: Id, from: number, to: number) {
  const names = bindings[id]?.parts
  if (!names) return
  const instance = customModel(id)
  if (!instance) return
  const nodes = plans[id].parts.map((p) =>
    names[p.name] ? instance.getObjectByName(names[p.name]) : undefined,
  )
  if (nodes.includes(undefined) || new Set(nodes).size !== nodes.length) return
  const covered = new Set<number>()
  let valid = true
  instance.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    let index = -1
    for (let parent: T.Object3D | null = o; parent; parent = parent.parent) {
      const i = nodes.indexOf(parent)
      if (i < 0) continue
      if (index >= 0) valid = false
      index = i
    }
    if (index < 0 || o instanceof T.SkinnedMesh) valid = false
    covered.add(index)
    o.visible = index >= from && index < to
    o.castShadow = false
  })
  if (valid && covered.size === nodes.length) return instance
}

export function segment(kind: number, from: number, to: number, x = 0, z = 0, turned = false) {
  const id = buildingIds[kind]
  const custom = imported(id, from, to)
  if (custom) return custom
  const group = builtIn(id, from, to, x, z)
  if (kind === 10) {
    group.name = 'buildings/scoop'
    group.userData.vertical = turned
    if ((turned ? -x : z) < 0) group.scale.z = -1
  }
  return group
}

const guides = new Map<string, T.Mesh>()
let stack: T.Mesh | undefined
export function siteGuides(kind: number, stocked = false) {
  const floating = kind === 0
  const span = floating ? 0.43 : 0.43 * 0.76
  const key = buildingIds[kind]
  if (!guides.has(key)) {
    const [hx, hz] =
      kind === 11
        ? [0.64, 0.59]
        : kind === 4
          ? [depotHalf[0] - 0.034, depotHalf[1] - 0.034]
          : kind === 5 || kind === 6 || kind === 9 || kind === 10
            ? [0.71, 0.29]
            : [span, span]
    guides.set(key, rigging(floating, hx, hz))
  }
  const markers = guides.get(key)!.clone()
  if (stocked) markers.add((stack ??= timberStack()).clone())
  return markers
}

const ghost = new T.MeshBasicMaterial({
  color: 0xb0fff8,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
})
export function previewModel(kind: number, x: number, z: number, turned = false) {
  const id = buildingIds[kind]
  const shape = segment(kind, 0, plans[id].parts.length, x, z, turned)
  shape.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.material = ghost
      o.castShadow = o.receiveShadow = false
      o.renderOrder = 2
    }
  })
  return shape
}
