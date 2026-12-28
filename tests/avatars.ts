import * as T from 'three'
import { bake, checkBuild, checkFootwork, checkObstacleAvoidance, checkRoutes } from './animation'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createAvatar } from '../web/src/models/characters/avatar'
import { survivor } from '../web/src/models/characters/survivor'
import {
  wardrobe,
  outfits as kits,
  starterOutfits,
  type Outfit,
  type Slot,
} from '../web/src/models/characters/wardrobe/catalog'
import { pose } from '../web/src/models/characters/motion'
import {
  hairstyles,
  faces,
  beards,
  builds,
  type Appearance,
} from '../web/src/models/characters/appearance'
import { hairTones, skinTones } from '../web/src/game/appearance'
import { minh } from '../web/src/models/characters/minh'
import { an } from '../web/src/models/characters/an'
import { hai } from '../web/src/models/characters/hai'

function check(ok: boolean, label: string) {
  if (!ok) throw new Error(label)
}
function inspect(mesh: T.SkinnedMesh) {
  const { skinIndex: i, skinWeight: w, position: p } = mesh.geometry.attributes
  check(
    mesh.skeleton.bones.length === 55 && new Set(mesh.skeleton.bones.map((b) => b.name)).size === 55,
    'rig',
  )
  check(i.count === p.count && w.count === p.count, 'skin count')
  for (let n = 0; n < p.count; n++) {
    check(Math.abs(w.getX(n) + w.getY(n) + w.getZ(n) + w.getW(n) - 1) < 1e-5, 'weight sum')
    check(i.getX(n) < 55 && i.getY(n) < 55, 'bone index')
    check(!w.getY(n) || i.getX(n) !== i.getY(n), 'unique influences')
    check(Number.isFinite(p.getX(n) + p.getY(n) + p.getZ(n)), 'vertex')
  }
}
// Compatibility bones for individual fingers stay in the rig, but the single
// soft palm does not inherit their independent curls. Each continuous bare
// foot keeps a stable heel and flexes across the joint into the forefoot.
function inspectSoftExtremities(actor: ReturnType<typeof createAvatar>) {
  const body = actor.meshes.find((mesh) => mesh.name === 'Body')!
  const { position: p, skinIndex: i, skinWeight: w } = body.geometry.attributes
  for (const side of ['Left', 'Right'] as const) {
    const foot = actor.indices[`${side}Foot`], toes = actor.indices[`${side}Toes`]
    const hand = actor.indices[`${side}Hand`]
    let heel = false, forefoot = false, blended = false, palm = false
    for (let n = 0; n < p.count; n++) {
      const a = i.getX(n), b = i.getY(n)
      for (const index of [a, ...(w.getY(n) > 0 ? [b] : [])]) {
        check(!/(Thumb|Index|Middle|Ring|Little)[123]$/.test(body.skeleton.bones[index].name), 'single palm')
      }
      const sole = Math.abs(p.getY(n) - 0.004) < 1e-6
      if (a === foot && w.getX(n) > 0.999 && sole && p.getZ(n) < 0) heel = true
      if (a === toes && w.getX(n) > 0.999 && sole && p.getZ(n) > actor.rest[`${side}Toes`][2]) forefoot = true
      // The chain now runs from toes to shin. The deformation depends on
      // each joint's weight, independent of which channel it occupies.
      const toeWeight = a === toes ? w.getX(n) : b === toes ? w.getY(n) : 0
      const footWeight = a === foot ? w.getX(n) : b === foot ? w.getY(n) : 0
      if (footWeight > 0 && toeWeight > 0) {
        check(Math.abs(footWeight + toeWeight - 1) < 1e-5, 'toe blend')
        check(p.getZ(n) > 0.04 && p.getY(n) <= 0.045, 'flex only at ball of foot')
        blended = true
      }
      if (a === hand && p.getY(n) < actor.rest[`${side}Hand`][1] - 0.06) palm = true
    }
    check(heel && forefoot, 'planted heel and forefoot: ' + side)
    check(blended, 'articulated forefoot: ' + side)
    check(palm, 'continuous hand: ' + side)
  }
}

// Exclude the head and cuffs. A sleeve should follow the silhouette at the shoulder.
function shoulderWidth(mesh: T.SkinnedMesh) {
  const pos = mesh.geometry.attributes.position
  let outside = 0
  for (let n = 0; n < pos.count; n++) {
    if (pos.getY(n) > 0.63 && pos.getY(n) < 0.7) outside = Math.max(outside, Math.abs(pos.getX(n)))
  }
  return outside * 2
}

async function exportBase(look: Appearance, outfit: Outfit = {}) {
  const avatar = createAvatar({ ...look, height: 1 }, outfit, true)
  const { root, meshes } = avatar
  const clips = bake(avatar)
  const matte = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1 })
  const exportMeshes: T.SkinnedMesh[] = meshes
  for (const mesh of exportMeshes) mesh.material = matte
  const data = (await new GLTFExporter().parseAsync(root, {
    binary: true,
    trs: true,
    animations: clips,
  })) as ArrayBuffer
  const { scene, animations } = await new GLTFLoader().parseAsync(data, '')
  const names = [
    'Body',
    'Face',
    'Hair',
    ...Object.entries(outfit).map(([key, id]) => 'Wear_' + key + '_' + id),
  ]
  if (!outfit.bottom) names.push('Underwear')
  for (const name of names) inspect(scene.getObjectByName(name) as T.SkinnedMesh)
  check(!!scene.getObjectByName('Socket_LeftGrip'), 'grip')
  let s = ''
  const bytes = new Uint8Array(data)
  for (let offset = 0; offset < bytes.length; offset += 8192)
    s += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
  return btoa(s)
}

function verifyStarterDefaults() {
  const legacy = ['minh', 'an', 'hai', 'navigator', 'scout']
  check(legacy.every((name) => name in kits), 'legacy outfits retained')
  const looks = [minh, an, hai]
  for (const [i, look] of looks.entries()) {
    const expected = createAvatar(look, starterOutfits[look.sex])
    const actual = survivor(i).root.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
    for (const key of ['position', 'color', 'skinIndex', 'skinWeight']) {
      const a = actual.geometry.getAttribute(key).array
      const b = expected.meshes[0].geometry.getAttribute(key).array
      check(a.length === b.length && a.every((v, j) => v === b[j]), 'crew starter ' + i + ': ' + key)
    }
  }
}

// The dark oval and its glint must close together, without moving the brow.
function inspectEyes(actor: ReturnType<typeof createAvatar>) {
  const { position, skinIndex, skinWeight, color } = actor.meshes[0].geometry.attributes
  for (const side of ['LeftEye', 'RightEye'] as const) {
    const bounds = new T.Box3()
    const point = new T.Vector3()
    let highlight = false
    for (let i = 0; i < position.count; i++) {
      if (skinIndex.getX(i) !== actor.indices[side]) continue
      check(skinWeight.getX(i) === 1, 'eye joint weight')
      bounds.expandByPoint(point.fromBufferAttribute(position, i))
      if (color.getX(i) > 0.9) highlight = true
    }
    const size = bounds.getSize(point)
    check(highlight && size.x > 0.022 && size.x < 0.028, 'small eye with glint')
    check(size.y > 0.02 && size.y < 0.038, 'brow outside blink')
  }
  for (const t of [0, 0.86, 1]) {
    pose(actor, t, 0, 0, undefined, undefined, 'clip')
    for (const eye of [actor.bones.LeftEye, actor.bones.RightEye])
      check(t === 0.86 ? eye.scale.y < 0.1 : eye.scale.y === 1, 'blink and reopen')
  }
}

async function verifyAvatars() {
  verifyStarterDefaults()
  checkRoutes()
  checkObstacleAvoidance()
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(1680, 1120)
  renderer.setClearColor(0xd4e7e4)
  const scene = new T.Scene()
  const group = new T.Group()
  scene.add(group)
  function place(root: T.Group) {
    const shade = new T.Mesh(
      new T.CircleGeometry(1, 32),
      new T.MeshBasicMaterial({ color: 0x43756b, transparent: true, opacity: 0.19 }),
    )
    shade.scale.set(0.245, 0.151, 1)
    shade.rotation.x = -Math.PI / 2
    shade.position.copy(root.position)
    group.add(root, shade)
  }
  const camera = new T.OrthographicCamera(-2.22, 2.22, 1.48, -1.48, 0.1, 20)
  camera.position.set(0, 1.9, 6)
  camera.lookAt(0, 0.61, 0)
  const key = new T.DirectionalLight(0xfff3de, 2.16)
  key.position.set(-4, 7, 4)
  const rim = new T.DirectionalLight(0xfff8ef, 1.8)
  rim.position.set(3, 5, -4)
  scene.add(key, rim, new T.HemisphereLight(0xfffaff, 0xffe2cf, 1.82))
  for (let i = 0; i < 3; i++) {
    const npc = survivor(i)
    for (let job = 0; job <= 5; job++) {
      npc.assign(job)
      npc.animate(1, job === 5 ? { yaw: 0, strike: 1 } : undefined)
      for (const side of ['Left', 'Right'])
        check(npc.root.getObjectByName('Socket_' + side + 'Grip')?.children.length === 0, 'empty hands')
    }
  }
  const outfits = {
    top: 'sailor',
    bottom: 'trousers',
    boots: 'deck',
    neck: 'scarf',
    head: 'straw',
  } as const
  for (const sex of ['male', 'female'] as const) {
    for (let i = 0; i < 6; i++) {
      const attrs = {
        skin: Object.values(skinTones)[(3 * i + (sex === 'male' ? 0 : 2)) % 8],
        hair: Object.values(hairTones)[(i * 3 + (sex === 'male' ? 2 : 4)) % 8],
        face: faces[(i + (sex === 'male' ? 0 : 2)) % 6],
        build: builds[(i + 1) % 4],
      }
      const look: Appearance =
        sex === 'male'
          ? i === 0
            ? minh
            : i === 5
              ? hai
              : { ...minh, ...attrs, sex, style: hairstyles.male[i], beard: beards[[0, 3, 1, 0, 2][i]] }
          : i === 0
            ? an
            : { ...an, ...attrs, sex, style: hairstyles.female[i] }
      const avatar = createAvatar(look)
      const { root, meshes, bones, slots } = avatar
      check(meshes.length === 1 && Object.keys(slots).length === 14, 'draw count and slots')
      inspectEyes(avatar)
      inspect(meshes[0])
      pose(avatar, 0.5, 0, 5, { yaw: 0, strike: 1 })
      root.updateMatrixWorld()
      const strike = slots.LeftGrip.getWorldPosition(new T.Vector3())
      pose(avatar, 0.5, 0, 5, { yaw: 0, strike: 0 })
      root.updateMatrixWorld()
      check(strike.distanceTo(slots.LeftGrip.getWorldPosition(new T.Vector3())) > 0.12, 'swing')
      avatar.setOutfit(outfits)
      inspect(meshes[0])
      avatar.setOutfit({})
      for (const stride of [0.2, 0.55, 0.89]) {
        pose(avatar, 0.5, 0, 5, { yaw: 0, strike: 0, stride })
        root.updateMatrixWorld()
        const feet = [slots.LeftBoot, slots.RightBoot].map(
          (slot) => slot.getWorldPosition(new T.Vector3()).y,
        )
        check(Math.abs(Math.min(...feet)) < 0.014, 'ground contact')
      }
      pose(avatar, i * 0.7, 0, -1)
      check(bones.LeftHand === slots.LeftGrip.parent, 'retained socket')
      root.rotation.y = [0.32, -0.54, 0.53, -0.28, 0.46, -0.43][i]
      root.position.set((i - 2.5) * 0.73, sex === 'male' ? 0.745 : -0.735, 0)
      place(root)
    }
  }
  renderer.render(scene, camera)
  console.log(renderer.info.render.triangles + ' triangles')
  const lineup = renderer.domElement.toDataURL('image/webp', 0.96).split(',')[1]
  // Compare each build with the same pose, height, head and camera.
  group.clear()
  camera.left = -1.48
  camera.right = 1.48
  camera.updateProjectionMatrix()
  renderer.setSize(1120, 1120)
  const lineupActors: { actor: ReturnType<typeof createAvatar>; outfit: Outfit }[] = []
  for (const base of [minh, an]) {
    let previousWidth = 0
    for (const [i, build] of builds.entries()) {
      const actor = createAvatar({ ...base, build, height: 1 })
      const { root, meshes } = actor
      checkFootwork(actor)
      checkBuild(actor)
      pose(actor, 0, 0, 0)
      inspect(meshes[0])
      const shoulder = shoulderWidth(meshes[0])
      check(shoulder > previousWidth, 'increasing shoulder width')
      if (build === 'broad') check(shoulder > previousWidth * 1.15, 'distinct broad profile')
      previousWidth = shoulder
      check(actor.rest.LeftHand[0] > actor.rest.LeftThigh[0] * 2, 'wrist outside hip')
      const starter = starterOutfits[base.sex]
      check(Object.keys(starter).sort().join() === 'bottom,top', 'plain two-piece starter')
      check(starterOutfits.male.top !== (starterOutfits.female as Outfit).top, 'distinct starter tops')
      const split = createAvatar({ ...base, build, height: 1 }, starter, true)
      inspectSoftExtremities(split)
      const wear = split.meshes.filter((mesh) => mesh.name.startsWith('Wear_'))
      check(wear.length === 2 && !split.root.getObjectByName('Underwear'), 'two detached starter pieces')
      for (const [slot, id] of Object.entries(starter)) {
        const mesh = wear.find((m) => m.name === 'Wear_' + slot + '_' + id)
        check(!!mesh && mesh.skeleton === split.meshes[0].skeleton, 'starter slot ' + slot + ' shares rig')
        inspect(mesh!)
      }
      // Trousers hide the shin but must not hide the bare foot. Closed
      // shoes, in contrast, should never have a second foot poking through.
      for (const boots of [undefined, 'sandals', 'canvas', 'deck'] as const) {
        split.setOutfit({ top: 'jacket', bottom: 'trousers', boots })
        if (!boots || boots === 'sandals') inspectSoftExtremities(split)
        else {
          const body = split.meshes.find((mesh) => mesh.name === 'Body')!
          body.geometry.computeBoundingBox()
          check(body.geometry.boundingBox!.min.y > 0.08, 'covered feet under trousers')
        }
      }
      for (const outfit of [...Object.values(kits), starter]) {
        actor.setOutfit(outfit)
        inspect(meshes[0])
        const dressed = shoulderWidth(meshes[0])
        check(
          dressed >= shoulder && dressed <= shoulder * 1.07,
          `sleeve fit: ${base.sex} ${build} ${outfit.top}: ${dressed / shoulder}`,
        )
      }
      actor.setOutfit({})
      lineupActors.push({ actor, outfit: starter })
      root.position.set((i - 1.5) * 0.73, base.sex === 'male' ? 0.745 : -0.735, 0)
      place(root)
    }
  }
  renderer.render(scene, camera)
  const comparison = renderer.domElement.toDataURL('image/webp', 0.96).split(',')[1]
  for (const { actor } of lineupActors)
    actor.setOutfit({ top: 'sailor', bottom: 'trousers', boots: 'canvas' })
  renderer.render(scene, camera)
  const dressedComparison = renderer.domElement.toDataURL('image/webp', 0.96).split(',')[1]
  for (const { actor, outfit } of lineupActors) actor.setOutfit(outfit)
  renderer.render(scene, camera)
  const starters = renderer.domElement.toDataURL('image/webp', 0.96).split(',')[1]
  group.clear()
  camera.left = -1.85
  camera.right = 1.85
  camera.updateProjectionMatrix()
  renderer.setSize(1400, 1120)
  const models: Record<string, string> = {}
  for (const [i, [id, outfit]] of Object.entries(kits).entries()) {
    const first = [minh, an, hai, minh, an][i]
    const other = first.sex === 'male' ? an : minh
    models['outfits/' + id + '.glb'] = await exportBase(first, outfit)
    for (const [row, look] of [first, other].entries()) {
      const actor = createAvatar({ ...look, height: 1 }, outfit)
      actor.root.rotation.y = (
        row === 0 ? [0.34, -0.34, 0.3, -0.46, 0.43] : [-0.69, 0.8, -0.76, 0.61, 2.56]
      )[i]
      actor.root.position.set((i - 2) * 0.74, row === 0 ? 0.745 : -0.735, 0)
      pose(actor, 0.18 * i, 0, -1)
      place(actor.root)
    }
  }
  for (const look of [minh, an]) {
    models['outfits/starter-' + look.sex + '.glb'] = await exportBase(look, starterOutfits[look.sex])
  }
  for (const slot of Object.keys(wardrobe) as Slot[]) {
    for (const id of wardrobe[slot]) {
      check(
        [...Object.values(kits), ...Object.values(starterOutfits)].some((o: Outfit) => o[slot] === id),
        'missing sample ' + id,
      )
      const single = createAvatar(an, { [slot]: id }, true)
      const mesh = single.meshes.find((m) => m.name === 'Wear_' + slot + '_' + id)
      check(!!mesh, 'missing item ' + id)
      inspect(mesh!)
    }
  }
  renderer.render(scene, camera)
  const wardrobeImage = renderer.domElement.toDataURL('image/webp', 0.96).split(',')[1]
  check(renderer.getContext().getError() === 0, 'WebGL')
  return {
    ...models,
    'wardrobe.webp': wardrobeImage,
    'starters.webp': starters,
    'lineup.webp': lineup,
    'builds.webp': comparison,
    'builds-dressed.webp': dressedComparison,
    'base-male.glb': await exportBase(minh),
    'base-female.glb': await exportBase(an),
  }
}
Object.assign(window, { verifyAvatars })
