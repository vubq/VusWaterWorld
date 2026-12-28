import { createWorld } from './scene/world'
import { gameHud } from './ui/canvas/controller'
import { prepareIcons } from './ui/canvas/paint'
import { bootFailure, embark, loadLettering } from './ui/canvas/boot'
import { board } from './ui/canvas/boarding'
import { accounts, worldApi } from './app/api'
import { session } from './app/session'
import { startClock } from './app/clock'
import { createSound } from './audio/player'
import { actionAudio } from './audio/cues'
import { prepareModels } from './models/library'
import { characterIds, driftIds, starterIds } from './models/library/catalog'
import type { Snapshot, Action } from './game/types'

async function start() {
  const canvas = document.querySelector('canvas')!
  const cover = embark(canvas)
  const [current] = await Promise.all([
    accounts.current().then((session) => {
      cover.advance()
      return session
    }),
    loadLettering().then(cover.advance),
    prepareIcons().then(cover.advance),
    prepareModels([...starterIds, ...characterIds, ...driftIds, 'wildlife/shoal']).then(cover.advance),
  ])
  const binding = await board(current, accounts)
  const api = worldApi(binding)
  const setup = await api.load()
  const sound = createSound(),
    audio = actionAudio(sound.play)
  let ui: ReturnType<typeof gameHud> | undefined
  let ended = false,
    collected = setup.game.collected
  const world = createWorld(
    canvas,
    (hit) => {
      if (!hit) ui?.selectNpc(null)
      else if (hit.type === 'site') ui?.handle('site' + hit.key)
      else if (hit.type === 'person') ui?.selectNpc(hit.person, world.locate(hit.person))
      else if (hit.type === 'building') ui?.building(hit.kind, hit.x, hit.z)
      else if (hit.type === 'castaway') ui?.handle('castaway-open')
      else if (hit.type === 'float') ui?.handle('float' + hit.slot)
      else ui?.place(hit.x, hit.z, hit.turned)
    },
    (angle) => ui?.turn(angle),
    (wet) => ui?.rain(wet),
    (k, x, y) => ui?.projectSite(k, x, y),
    (locate) => ui?.trackNpc(locate),
    () => ui?.speed ?? 0,
    (w, h) => ui?.frame(w, h) ?? { regions: [] },
    (p) => ui?.projectCastaway(p),
  )
  const send = session(api, setup, { sync, stop: () => ui?.stop(), toast: (m) => ui?.toast(m) })
  ui = gameHud(canvas, setup, {
    send,
    preview: world.preview,
    pause: world.pause,
    invalidate: world.invalidateUi,
    sound,
    camera: (k) => {
      if (k === 'rotate') world.rotate()
      else if (k === 'reset') world.reset()
      else world.changeZoom(k === 'plus' ? 1.16 : 1 / 1.16)
    },
  })
  function sync(snapshot: Snapshot, action?: Action) {
    ended = !snapshot.game.people.some((p) => p.health)
    if (action?.type === 'tick' && snapshot.game.collected > collected) sound.play('salvage')
    collected = snapshot.game.collected
    world.sync(snapshot.game, action, snapshot.approaches)
    ui?.sync(snapshot.game, action)
    if (action) audio(action)
  }
  sync(setup)
  await world.firstFrame
  requestAnimationFrame(() => {
    cover.reveal()
    startClock(
      () => (ended ? 0 : (ui?.speed ?? 0)),
      (steps) => send({ type: 'tick', steps }),
    )
  })
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
void start().catch((err) => {
  console.error(err)
  bootFailure()
})
