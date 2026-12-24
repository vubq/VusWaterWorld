import * as T from 'three'
import type { ModelId } from './catalog'
import { bindings } from './bindings'

const templates = new Map<ModelId, () => T.Object3D>()
const pending = new Map<string, Promise<() => T.Object3D>>()
const attempted = new Set<ModelId>()

// Only load slots in use. Vite keeps the decoder outside the startup bundle.
export async function prepareModels(ids: readonly ModelId[]) {
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      const binding = bindings[id]
      if (!binding || attempted.has(id)) return
      const { url } = binding
      let task = pending.get(url)
      if (!task) {
        task = binding.load()
        pending.set(url, task)
      }
      try {
        templates.set(id, await task)
      } catch (error) {
        console.warn('Cannot load ' + id + '; using built-in model.', error)
      }
      attempted.add(id)
    }),
  )
}
export const needsModel = (id: ModelId) => !!bindings[id] && !attempted.has(id)
export function modelSource(id: ModelId) {
  if (templates.has(id)) return 'glb'
  return bindings[id] && attempted.has(id) ? 'fallback' : 'builtin'
}

export function customModel(id: ModelId) {
  const create = templates.get(id)
  if (!create) return
  const root = new T.Group(),
    pivot = new T.Group(),
    instance = create()
  const options = bindings[id]
  pivot.position.set(...(options?.offset ?? ([0, 0, 0] as const)))
  pivot.scale.setScalar(options?.scale ?? 1)
  pivot.rotation.y = T.MathUtils.degToRad(options?.yawDegrees ?? 0)
  pivot.add(instance)
  root.add(pivot)
  root.name = id
  root.animations = instance.animations
  return root
}
