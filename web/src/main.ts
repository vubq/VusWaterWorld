import './ui/styles/index.css'
import { createWorld } from './scene/world'
import { hud } from './ui/hud/controller'
import { turnCompass } from './ui/assets/compass'
import { worldApi } from './app/api'
import { session } from './app/session'
import { startClock } from './app/clock'
import { createSound } from './audio/player'
import { actionAudio } from './audio/cues'
import { prepareModels } from './models/library'
import { characterIds, driftIds, starterIds } from './models/library/catalog'
import type { Snapshot, Action } from './game/types'

async function start() {
  const api = worldApi()
  const [setup] = await Promise.all([
    api.connect(),
    prepareModels([...starterIds, ...characterIds, ...driftIds, 'wildlife/shoal']),
  ])
  const sound = createSound()
  const audio = actionAudio(sound.play)
  const picks = new WeakMap<Action, { x: number; y: number }>()
  let ended = false
  const world = createWorld(
    document.querySelector('canvas')!,
    (hit, x, y) => {
      if (hit.type === 'site') ui.handle('site' + hit.key)
      else if (hit.type === 'person') ui.handle('person' + hit.person)
      else {
        picks.set(hit, { x, y })
        void send(hit)
      }
    },
    turnCompass,
    (wet) => ui.rain(wet),
    (key, x, y) => ui.projectSite(key, x, y),
    () => ui.speed,
  )
  const send = session(api, setup, {
    sync,
    stop: () => ui.stop(),
    toast: (message) => ui.toast(message),
  })
  const ui = hud(
    setup,
    send,
    world.preview,
    (key) => {
      if (key === 'rotate') world.rotate()
      else if (key === 'reset') world.reset()
      else world.changeZoom(key === 'plus' ? 1.16 : 1 / 1.16)
    },
    world.pause,
    sound,
  )

  function sync(s: Snapshot, action?: Action) {
    ended = !s.game.people.some((p) => p.health)
    world.sync(s.game, action)
    ui.sync(s.game, action, action ? picks.get(action) : undefined)
    if (action) audio(action)
  }
  sync(setup)
  startClock(
    () => (ended ? 0 : ui.speed),
    (steps) => send({ type: 'tick', steps }),
  )
}
start().catch((err) => {
  console.error(err)
  document.querySelector('main')!.innerHTML =
    '<section class="error plank">Không tải được trò chơi. Kiểm tra kết nối máy chủ, WebGL2 và quyền lưu trữ của trình duyệt.<button class="action" onclick="location.reload()">Thử lại</button></section>'
})
