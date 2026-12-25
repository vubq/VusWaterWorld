import type { Model } from '../../render/geometry'
import type { Requirement } from '../../game/sites'

export type Draw = (model: Model, x: number, z: number) => void
export type Part = Requirement & { name: string; draw: Draw }
export type Assembly = {
  height: number
  parts: readonly [Part, Part, Part, ...Part[]]
}

export function part(name: string, at: number, needs: Requirement['needs'], draw: Draw): Part {
  return { name, at, needs, draw }
}

export function assemble(plan: Assembly, m: Model, x: number, z: number) {
  for (const piece of plan.parts) piece.draw(m, x, z)
}
