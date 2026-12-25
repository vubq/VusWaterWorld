import * as T from 'three'
import { Model } from '../../render/geometry'
import { buildingIds } from '../library/catalog'
import { customModel } from '../library'
import { bindings } from '../library/bindings'
import { tileTemplate, grain } from '../raft/floor'
import { floorPlan } from '../raft/construction'
import { rigging, lashings, timberStack } from '../construction/rigging'
import type { Assembly } from '../construction/parts'
import { net } from './net'
import { purifier } from './purifier'
import { workbench } from './workbench'

type Id = (typeof buildingIds)[number]
export const plans = {
  'raft/floor': floorPlan,
  'buildings/purifier': purifier,
  'buildings/net': net,
  'buildings/workbench': workbench,
} satisfies Record<Exclude<Id, 'raft/floor'>, Assembly> & { 'raft/floor': typeof floorPlan }

type Source = { mesh: T.Mesh; ends: number[] }
const sources = new Map<Id, Source>()
function source(id: Id) {
  let cached = sources.get(id)
  if (!cached) {
    if (id === 'raft/floor') {
      const { boards, ends } = tileTemplate()
      cached = { mesh: boards, ends }
    } else {
      const model = new Model()
      const ends = plans[id].parts.map((piece) => {
        piece.draw(model, 0, 0)
        return model.vertexCount
      })
      cached = { mesh: model.mesh(), ends }
    }
    sources.set(id, cached)
  }
  return cached
}

// Range views share the original GPU attributes. Each resting assembly needs
// one draw for all its installed parts (plus fasteners on a finished deck).
const ranges = new Map<string, T.Group>()
function builtIn(id: Id, from: number, to: number) {
  const key = id + '-' + from + '-' + to
  let group = ranges.get(key)
  if (!group) {
    const { mesh, ends } = source(id)
    group = new T.Group()
    const begin = ends[from - 1] ?? 0,
      end = ends[Math.min(to, ends.length) - 1] ?? 0
    if (end > begin) {
      const view = new T.BufferGeometry()
      for (const [name, attr] of Object.entries(mesh.geometry.attributes)) view.setAttribute(name, attr)
      view.setDrawRange(begin, end - begin)
      const part = new T.Mesh(view, mesh.material)
      part.receiveShadow = true
      group.add(part)
    }
    if (id === 'raft/floor' && to > ends.length) group.add(tileTemplate().nails.clone(), lashings())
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

export function segment(kind: number, from: number, to: number, x = 0, z = 0) {
  const id = buildingIds[kind]
  const custom = imported(id, from, to)
  if (custom) return custom
  const result = builtIn(id, from, to)
  if (id === 'raft/floor' && grain(x, z) >= 0.5) result.rotation.y = Math.PI
  return result
}

const guides = new Map<boolean, T.Mesh>()
let stack: T.Mesh | undefined
export function siteGuides(kind: number, stocked = false) {
  const floating = kind === 0
  if (!guides.has(floating)) guides.set(floating, rigging(floating))
  const markers = guides.get(floating)!.clone()
  if (stocked) markers.add((stack ??= timberStack()).clone())
  return markers
}

const ghost = new T.MeshBasicMaterial({
  color: 0xb0fff8,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
})
export function previewModel(kind: number, x: number, z: number) {
  const id = buildingIds[kind]
  const shape = segment(kind, 0, plans[id].parts.length, x, z)
  shape.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.material = ghost
      o.castShadow = o.receiveShadow = false
      o.renderOrder = 2
    }
  })
  return shape
}
