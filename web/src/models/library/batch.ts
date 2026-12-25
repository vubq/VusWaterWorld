import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import { customModel } from './index'
import type { ModelId } from './catalog'

// Keep all built-ins in a single draw. Imported meshes retain their own materials.
export class ModelBatch {
  readonly root = new T.Group()
  readonly geometry = new Model()
  private baked?: T.BufferGeometry

  add(id: ModelId, origin: Point, draw: (model: Model) => void) {
    const instance = customModel(id)
    if (!instance) return draw(this.geometry)
    instance.position.set(...origin)
    this.root.add(instance)
  }
  finish() {
    if (!this.geometry.empty) {
      const mesh = this.geometry.mesh()
      this.baked = mesh.geometry
      this.root.add(mesh)
    }
    this.root.traverse((child) => child.layers.enable(1))
    return this.root
  }
  dispose() {
    // Tile and GLB geometry are shared. Release per-batch buffers only.
    this.baked?.dispose()
    this.root.traverse((node) => {
      if (node instanceof T.InstancedMesh) node.dispose()
      if (node instanceof T.SkinnedMesh) node.skeleton.dispose()
    })
    this.root.removeFromParent()
  }
}
