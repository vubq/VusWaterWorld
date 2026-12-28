import * as T from 'three'
import type { Shape } from './appearance'
import type { Point } from '../../render/geometry'

export const sides = [
  ['Left', 1],
  ['Right', -1],
] as const
export const digits = ['Thumb', 'Index', 'Middle', 'Ring', 'Little'] as const
export type Side = (typeof sides)[number][0]
type Digit = (typeof digits)[number]
type Limb =
  | 'Eye'
  | 'Clavicle'
  | 'UpperArm'
  | 'Forearm'
  | 'Hand'
  | 'Thigh'
  | 'Shin'
  | 'Foot'
  | 'Toes'
  | `${Digit}${1 | 2 | 3}`
export type Joint = 'Root' | 'Hips' | 'Spine' | 'Chest' | 'Neck' | 'Head' | 'Jaw' | `${Side}${Limb}`
export type Slot =
  | 'Hat'
  | 'Hair'
  | 'Face'
  | 'Beard'
  | 'Collar'
  | 'Back'
  | 'Belt'
  | 'Chest'
  | `${Side}${'Grip' | 'Boot' | 'Shoulder'}`

// Keep a single head size for all faces and hats. Bake the same transform
// into bind vertices, facial joint pivots and sockets (no runtime bone scaling).
const headPivotY = 0.79
const headRatio = 0.74
const headDrop = 0.02
const headJoints: ReadonlySet<Joint> = new Set(['Head', 'Jaw', 'LeftEye', 'RightEye'])
export function fitHead(p: T.Vector3, influence = 1) {
  const k = 1 + (headRatio - 1) * influence
  return p.set(p.x * k, headPivotY + (p.y - headPivotY) * k - headDrop * influence, p.z * k)
}

// Absolute bind coordinates. +Y up, +Z forward, origin between the soles.
export function makeRig(shape: Shape) {
  const root = new T.Group()
  root.name = 'Avatar'
  const bones = {} as Record<Joint, T.Bone>
  const rest = {} as Record<Joint, Point>
  const indices = {} as Record<Joint, number>
  const slots = {} as Record<Slot, T.Group>
  const ordered: T.Bone[] = []
  function place(o: T.Object3D, parent: Joint | undefined, x: number, y: number, z: number) {
    const [a, b, c] = parent ? rest[parent] : [0, 0, 0]
    o.position.set(x - a, y - b, z - c)
    const node = parent ? bones[parent] : root
    node.add(o)
  }
  // All authored coordinates below are absolute, before fitting.
  function fitted(parent: Joint | undefined, x: number, y: number, z: number): Point {
    return parent && headJoints.has(parent) ? fitHead(new T.Vector3(x, y, z)).toArray() : [x, y, z]
  }
  function joint(name: Joint, parent: Joint | undefined, x: number, y: number, z = 0) {
    const bone = new T.Bone()
    bone.name = name
    indices[name] = ordered.length
    ordered.push(bone)
    rest[name] = fitted(parent, x, y, z)
    bones[name] = bone
    place(bone, parent, ...rest[name])
  }
  function slot(name: Slot, parent: Joint, x: number, y: number, z = 0) {
    const group = new T.Group()
    group.name = 'Socket_' + name
    slots[name] = group
    place(group, parent, ...fitted(parent, x, y, z))
  }
  joint('Root', undefined, 0, 0)
  joint('Hips', 'Root', 0, 0.417)
  joint('Spine', 'Hips', 0, 0.508)
  joint('Chest', 'Spine', 0, 0.609)
  joint('Neck', 'Chest', 0, 0.717)
  joint('Head', 'Neck', 0, headPivotY - headDrop)
  joint('Jaw', 'Head', 0, 0.881, 0.055)
  slot('Belt', 'Hips', 0, 0.48)
  slot('Back', 'Chest', 0, 0.645, -0.101 * shape.depth)
  slot('Chest', 'Chest', 0, 0.642, 0.11 * shape.depth)
  slot('Collar', 'Neck', 0, 0.744)
  slot('Hat', 'Head', 0, 1.034)
  slot('Hair', 'Head', 0, 0.97)
  slot('Face', 'Head', 0, 0.93, 0.175)
  slot('Beard', 'Jaw', 0, 0.84, 0.158)
  for (const [s, d] of sides) {
    const x = shape.arm * d,
      u = shape.leg * d
    joint(`${s}Eye`, 'Head', 0.077 * d, 0.932, 0.16)
    const { drop, hand } = shape
    const wrist = shape.wrist * d
    joint(`${s}Clavicle`, 'Chest', 0.043 * d, 0.686)
    joint(`${s}UpperArm`, `${s}Clavicle`, x, 0.676 - drop)
    joint(`${s}Forearm`, `${s}UpperArm`, shape.elbow * d, 0.546, -0.009)
    joint(`${s}Hand`, `${s}Forearm`, wrist, 0.427, 0.012)
    slot(`${s}Shoulder`, `${s}UpperArm`, x, 0.716 - drop)
    slot(`${s}Grip`, `${s}Hand`, wrist - 0.013 * hand * d, 0.381, 0.012 + 0.013 * hand)
    for (const [i, digit] of digits.entries()) {
      const thumb = i === 0
      const dx = wrist + (thumb ? -0.022 : 0.001) * hand * d
      const dy = thumb ? 0.405 : 0.38
      const dz = 0.012 + (thumb ? 0.036 : 0.047 - 0.018 * i) * hand
      joint(`${s}${digit}1`, `${s}Hand`, dx, dy, dz)
      joint(
        `${s}${digit}2`,
        `${s}${digit}1`,
        dx - 0.004 * d * hand,
        dy - 0.016,
        dz + (thumb ? 0.008 * hand : 0),
      )
      joint(
        `${s}${digit}3`,
        `${s}${digit}2`,
        dx - 0.011 * d * hand,
        dy - 0.028,
        dz + (thumb ? 0.011 * hand : 0),
      )
    }
    joint(`${s}Thigh`, 'Hips', u, 0.414)
    joint(`${s}Shin`, `${s}Thigh`, u, 0.235, 0.012)
    joint(`${s}Foot`, `${s}Shin`, u, 0.064, 0)
    joint(`${s}Toes`, `${s}Foot`, u, 0.028, 0.068 * shape.foot)
    slot(`${s}Boot`, `${s}Foot`, u, 0)
  }
  root.updateMatrixWorld(true)
  const headInfluence = ordered.map((b) => Number(headJoints.has(b.name as Joint)))
  const skeleton = new T.Skeleton(ordered)
  return { root, bones, rest, indices, slots, skeleton, headInfluence }
}
export type Rig = ReturnType<typeof makeRig>
