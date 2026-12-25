import type { ModelId } from './catalog'

// Only explicitly integrated assets belong here. Never scan assets/inbox.
type Options = {
  scale?: number
  yawDegrees?: number
  offset?: [number, number, number]
  /** Embedded clip names, in job order. Idle is the default. */
  jobs?: string[]
  /** Assembly part key to unique static node name in a single GLB. */
  parts?: Record<string, string>
}

// If nothing is registered, the build can omit GLTFLoader and its decoders entirely.
export function glb(url: string, options: Options = {}) {
  return { ...options, url, load: () => import('./glb').then(({ readGlb }) => readGlb(url)) }
}

export const bindings: Partial<Record<ModelId, ReturnType<typeof glb>>> = {}
