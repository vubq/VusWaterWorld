import * as T from 'three'
import type { Rig } from '../web/src/models/characters/rig'
import { pose } from '../web/src/models/characters/motion'
import { buildSeconds } from '../web/src/models/characters/animation/build'
import { idleSeconds } from '../web/src/models/characters/animation/idle'
import { strideLength, walkSeconds } from '../web/src/models/characters/animation/walk'
import { builder } from '../web/src/scene/builder'
import { survivor } from '../web/src/models/characters/survivor'
import { facilityBox, starterObstacles } from '../web/src/models/raft/starter'
import type { Game, Site } from '../web/src/game/types'

function assert(value: boolean, label: string) {
  if (!value) throw new Error(label)
}

// Sample the same solver used on deck. Export in-place cycles with no route translation.
export function bake(rig: Rig) {
  const channels = rig.skeleton.bones.flatMap((bone) =>
    (['position', 'quaternion', 'scale'] as const).map((key) => ({
      key,
      bone,
      bind: bone[key].toArray(),
      values: [] as number[],
    })),
  )
  function loop(name: string, seconds: number, fps: number) {
    const frames = Math.round(fps * seconds)
    const times = []
    for (let i = 0; i <= frames; i++) {
      const u = i / frames
      times.push(u * seconds)
      const walking = name === 'Walk'
      const building = name === 'Build'
      pose(
        rig,
        u * seconds,
        0,
        walking || building ? 5 : 0,
        walking
          ? { yaw: 0, strike: 0, stride: u }
          : building
            ? { yaw: 0, strike: 0, working: true, workCycle: u, low: 0.35 }
            : undefined,
        undefined,
        'clip',
      )
      for (const channel of channels) channel.values.push(...channel.bone[channel.key].toArray())
    }
    const tracks: T.KeyframeTrack[] = []
    for (const { bone, key, bind, values } of channels) {
      const n = bind.length
      assert(
        bind.every((_, i) => Math.abs(values[i] - values[values.length - n + i]) < 1e-6),
        name + ' seam ' + bone.name,
      )
      if (values.some((v, i) => Math.abs(v - bind[i % n]) > 1e-6)) {
        const Track = key === 'quaternion' ? T.QuaternionKeyframeTrack : T.VectorKeyframeTrack
        tracks.push(new Track(bone.name + '.' + key, times, values).optimize())
      }
      bone[key].fromArray(bind)
      values.length = 0
    }
    return new T.AnimationClip(name, seconds, tracks)
  }
  return [
    loop('Idle', idleSeconds, 30),
    loop('Walk', walkSeconds, 60),
    loop('Build', buildSeconds, 60),
  ]
}

export function checkBuild(rig: Rig) {
  const foot = new T.Vector3()
  const left = new T.Vector3()
  const right = new T.Vector3()
  for (const low of [0, 1]) {
    let minY = Infinity,
      maxY = -Infinity,
      maxAsymmetry = 0
    for (let i = 0; i <= 72; i++) {
      const u = i / 72
      const strike = i === 62 ? 1 : 0
      pose(rig, u * buildSeconds, 0, 5, { yaw: 0, strike, working: true, workCycle: u, low }, undefined, 'clip')
      rig.root.updateMatrixWorld()
      for (const side of ['Left', 'Right'] as const) {
        assert(rig.bones[`${side}Forearm`].rotation.x < -0.08, 'elbow hyperextension ' + side)
        rig.slots[`${side}Boot`].getWorldPosition(foot).divideScalar(rig.root.scale.x)
        assert(Math.abs(foot.y) < 0.002, 'build foot contact ' + side + ' low=' + low)
      }
      rig.slots.LeftGrip.getWorldPosition(left).divideScalar(rig.root.scale.x)
      rig.slots.RightGrip.getWorldPosition(right).divideScalar(rig.root.scale.x)
      minY = Math.min(minY, left.y, right.y)
      maxY = Math.max(maxY, left.y, right.y)
      maxAsymmetry = Math.max(maxAsymmetry, Math.abs(left.z - right.z) + Math.abs(left.y - right.y))
    }
    assert(maxY - minY > 0.14, 'build hand travel low=' + low)
    assert(maxAsymmetry > 0.12, 'build asymmetric hands low=' + low)
  }
  // Waiting at site when blocked by missing materials lowers hands below active work.
  pose(rig, 0.5, 0, 5, { yaw: 0, strike: 0, working: false, workCycle: 0.14, low: 0 })
  rig.root.updateMatrixWorld()
  const waitingY = rig.slots.RightGrip.getWorldPosition(right).y
  pose(rig, 0.5, 0, 5, { yaw: 0, strike: 0, working: true, workCycle: 0.14, low: 0 })
  rig.root.updateMatrixWorld()
  const workingY = rig.slots.RightGrip.getWorldPosition(right).y
  assert(workingY > waitingY + 0.08, 'active build raises hands above waiting stance')
}

export function checkFootwork(rig: Rig) {
  const foot = new T.Vector3()
  const knee = new T.Vector3()
  const toes = new T.Vector3()
  // Both soles stay planted while weight shifts, even when the leading foot differs.
  for (const id of [0, 1, 2]) {
    const feet = [new T.Vector3(), new T.Vector3()]
    for (let i = 0; i <= 240; i++) {
      pose(rig, i / 4, id, 0)
      rig.root.updateMatrixWorld()
      for (const side of ['Left', 'Right'] as const) {
        const d = side === 'Left' ? 1 : -1
        const anchor = feet[d === 1 ? 0 : 1]
        const hip = rig.rest[`${side}Thigh`][0] * d
        rig.slots[`${side}Boot`].getWorldPosition(foot).divideScalar(rig.root.scale.x)
        rig.bones[`${side}Shin`].getWorldPosition(knee).divideScalar(rig.root.scale.x)
        rig.bones[`${side}Toes`].getWorldPosition(toes).divideScalar(rig.root.scale.x)
        if (i === 0) anchor.copy(foot)
        assert(foot.distanceTo(anchor) < 0.001 && Math.abs(foot.y) < 0.001, 'idle sole drift')
        assert(knee.x * d > hip && knee.x * d < foot.x * d, 'knee line')
        assert(foot.x * d > hip + 0.025 && foot.x * d < hip + 0.05, 'stance width')
        assert((toes.x - foot.x) * d > 0 && (toes.x - foot.x) * d < 0.015, 'toe turnout')
      }
    }
  }
  for (let i = 0; i <= 120; i++) {
    const stride = i / 120
    pose(rig, stride * walkSeconds, 0, 5, { yaw: 0, strike: 0, stride })
    rig.root.updateMatrixWorld()
    for (const side of ['Left', 'Right'] as const) {
      const phase = (stride + (side === 'Left' ? 0 : 0.5)) % 1
      rig.slots[`${side}Boot`].getWorldPosition(foot).divideScalar(rig.root.scale.x)
      assert(foot.y > -0.001, 'below deck')
      if (phase <= 0.5) {
        assert(Math.abs(foot.y) < 0.001, 'ground contact')
        assert(Math.abs(foot.z + phase * strideLength - strideLength * 0.25) < 0.001, 'sliding sole')
        assert(Math.abs(foot.x - rig.rest[`${side}Foot`][0]) < 0.001, 'side drift')
      } else if (Math.abs(phase - 0.75) < 0.02) assert(foot.y > 0.06, 'toe clearance')
    }
  }
}

export function checkRoutes() {
  for (const speed of [1, 2, 3]) {
    const npc = survivor(0)
    const route = builder(0, [0, 0, 0], npc.root)
    const site: Site = {
      kind: 0,
      x: 2,
      z: 2,
      worker: 0,
      work: 0,
      total: 20,
      arrival: 2,
      route: [
        [0, 1],
        [1, 1],
        [2, 1],
      ],
      cost: [1],
      spent: [0],
    }
    const game = { ticks: 0, sites: [site], people: [{ health: 100 }], stock: [2] } as Game
    npc.assign(0)
    npc.animate(0)
    route.sync(game, false)
    npc.assign(5)
    const old = new T.Vector3()
    for (let i = 1; i <= 300; i++) {
      const time = i / 60
      if (i === 10 || i === 55) {
        game.ticks++
        route.sync(game, false)
      }
      if (i === 140) {
        game.sites = []
        route.sync(game, false)
        npc.assign(0)
      }
      if (speed === 2 && i === 152) {
        game.sites = [
          {
            ...site,
            route: [
              [0, 1],
              [1, 1],
              [1, 2],
            ],
            arrival: 4,
          },
        ]
        route.sync(game, false)
        npc.assign(5)
      }
      if (speed === 2 && i === 205) {
        game.sites = []
        route.sync(game, false)
        npc.assign(0)
      }
      old.copy(npc.root.position)
      const before = npc.root.rotation.y
      const paused = i >= 30 && i < 36
      const work = route.animate(time, paused ? 0 : speed)
      npc.animate(time, work)
      assert(Math.abs(npc.root.rotation.y - before) < 0.71, 'yaw discontinuity')
      const delta = npc.root.position.distanceTo(old)
      assert(delta < 0.075 * speed, 'route discontinuity')
      if (paused) assert(delta < 1e-6, 'paused movement')
      if (i === 139) assert(npc.root.position.distanceTo(new T.Vector3(2, 0, 1.24)) < 1e-5, 'arrival')
    }
    assert(npc.root.position.length() < 1e-5, 'return')
  }
}

export function checkObstacleAvoidance() {
  // 1) Facility bottleneck bridge: purifier at (3, 0), worker crosses (3, 0) to build floor at (4, 0).
  // The curved path must stay strictly on deck and outside the purifier's physical footprint.
  const npc = survivor(2)
  const route = builder(2, [1.437, 0, -0.141], npc.root)
  const site: Site = {
    kind: 0,
    x: 4,
    z: 0,
    worker: 2,
    work: 0,
    total: 20,
    arrival: 2,
    route: [
      [1, 0],
      [2, 0],
      [3, 0],
    ],
    cost: [4, 1, 0, 0, 0, 0],
    spent: [0, 0, 0, 0, 0, 0],
  }
  const game = {
    ticks: 0,
    sites: [site],
    buildings: [
      [0, 3, 0],
      [1, 3, 0],
    ],
    people: [{ health: 100 }, { health: 100 }, { health: 100 }],
    stock: [20, 20, 20, 20, 20, 20],
  } as Game
  const purifier = facilityBox(1, 3, 0)!
  route.sync(game, false)
  let maxDeviation = 0
  for (let i = 1; i <= 180; i++) {
    route.animate(i / 60, 1)
    const { x, z } = npc.root.position
    assert(
      Math.abs(x - purifier.cx) >= purifier.hx + 0.08 ||
        Math.abs(z - purifier.cz) >= purifier.hz + 0.08,
      `clipped purifier at (${x.toFixed(3)}, ${z.toFixed(3)})`,
    )
    for (const prop of starterObstacles) {
      assert(
        Math.abs(x - prop.cx) >= prop.hx || Math.abs(z - prop.cz) >= prop.hz,
        `clipped starter prop at (${x.toFixed(3)}, ${z.toFixed(3)})`,
      )
    }
    if (x > 2.5) maxDeviation = Math.max(maxDeviation, Math.abs(z))
  }
  assert(maxDeviation > 0.35 && maxDeviation < 0.48, `bad skirt offset ${maxDeviation}`)

  // 2) Facility construction stand-off: workbench at (3, 0), builder stands outside workbench footprint.
  const npc2 = survivor(0)
  const route2 = builder(0, [-1.242, 0, 0.537], npc2.root)
  const benchSite: Site = {
    kind: 3,
    x: 3,
    z: 0,
    worker: 0,
    work: 0,
    total: 40,
    arrival: 3,
    route: [
      [-1, 1],
      [0, 1],
      [1, 1],
      [1, 0],
      [2, 0],
    ],
    cost: [8, 2, 4, 0, 0, 0],
    spent: [0, 0, 0, 0, 0, 0],
  }
  const game2 = {
    ticks: 0,
    sites: [benchSite],
    buildings: [
      [4, -1, -1],
      [0, 3, 0],
    ],
    people: [{ health: 100 }, { health: 100 }, { health: 100 }],
    stock: [20, 20, 20, 20, 20, 20],
  } as Game
  const bench = facilityBox(3, 3, 0)!
  const depot = facilityBox(4, -1, -1)!
  route2.sync(game2, false)
  for (let i = 1; i <= 240; i++) {
    route2.animate(i / 60, 1)
    const { x, z } = npc2.root.position
    assert(
      Math.abs(x - bench.cx) >= bench.hx + 0.1 || Math.abs(z - bench.cz) >= bench.hz + 0.1,
      `clipped workbench at (${x.toFixed(3)}, ${z.toFixed(3)})`,
    )
    assert(
      Math.abs(x - depot.cx) >= depot.hx + 0.08 || Math.abs(z - depot.cz) >= depot.hz + 0.08,
      `clipped storage depot at (${x.toFixed(3)}, ${z.toFixed(3)})`,
    )
    for (const prop of starterObstacles) {
      assert(
        Math.abs(x - prop.cx) >= prop.hx || Math.abs(z - prop.cz) >= prop.hz,
        `clipped starter prop on route2 at (${x.toFixed(3)}, ${z.toFixed(3)})`,
      )
    }
  }
}
