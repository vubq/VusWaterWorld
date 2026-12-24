import { X } from 'lucide'
import type { Game, Setup, Action } from '../../game/types'
import { structures, places } from '../../game/catalog'
import { availableCells, canAfford } from '../../game/placement'
import { btn } from '../components/button'
import { icon } from '../components/icons'
import { stock } from '../components/indicators'
import { query } from '../dom'
import { pages } from '../panels/pages'
import { renderDialog } from '../panels'
import { createStatus } from './status'
import { layout } from './layout'
export function hud(
  setup: Setup,
  act: (action: Action) => void,
  preview: (kind: number) => void,
  camera: (key: string) => void,
  pause: (value: boolean) => void,
) {
  let g = setup.game,
    speed = 1,
    panel = '',
    person = 0,
    timeout = 0
  const updateStatus = createStatus()
  const main = query('main')
  main.innerHTML = layout()
  function renderPanel() {
    query('article').innerHTML = renderDialog(panel, { g, setup, person })
  }
  function toast(msg: string) {
    const e = query('#toast')
    e.innerHTML = msg
    e.hidden = false
    clearTimeout(timeout)
    timeout = window.setTimeout(() => (e.hidden = true), 2250)
  }
  function show(next: string) {
    panel = next
    query('#veil').hidden = !panel
    for (const node of main.children)
      if (node.id !== 'veil' && node.id !== 'toast') (node as HTMLElement).inert = !!panel
    if (panel) renderPanel()
    pause(!!panel || !speed)
  }
  function cancel() {
    preview(-1)
    query('#placing').hidden = true
    query('nav').hidden = false
  }
  function setSpeed(value: number) {
    speed = value
    document
      .querySelectorAll('#speed button')
      .forEach((b, i) => b.classList.toggle('active', i === speed))
    pause(!speed || !!panel)
  }
  function handle(key: string) {
    const i = Number(key.match(/\d+$/)?.[0])
    if (key === 'close') {
      if (panel !== 'end') show('')
      cancel()
      return
    }
    if (key in pages) {
      cancel()
      show(key)
      return
    }
    if (key.startsWith('item')) {
      show('bag')
      return
    }
    if (key.startsWith('speed')) {
      setSpeed(i === 0 && speed === 0 ? 1 : i)
      return
    }
    if (key.startsWith('person')) {
      person = i
      show('team')
      return
    }
    if (key.startsWith('job')) {
      act({ type: 'assign', person, job: i })
      return
    }
    if (key.startsWith('place')) {
      if (!i && !availableCells(g.buildings, i).length) return toast('Đã đạt giới hạn 11 × 11 ô')
      if (!canAfford(g.stock, setup.build[i])) return toast('Chưa đủ tài nguyên')
      if (i && !availableCells(g.buildings, i).length) return toast('Hãy xây thêm sàn bè trước')
      show('')
      preview(i)
      query('nav').hidden = true
      const p = query('#placing')
      p.hidden = false
      p.innerHTML = `<b>${structures[i]}</b> · Chọn ô xanh ${btn('close', 'Hủy xây', icon(X))}`
      return
    }
    if (key.startsWith('tech')) {
      act({ type: 'research', tech: i })
      return
    }
    if (key.startsWith('zone')) {
      if (!g.tech[2]) return show('science')
      act({ type: 'travel', zone: i })
      return
    }
    if (key === 'confirm') {
      act({ type: 'restart' })
      return
    }
    camera(key)
  }
  main.onclick = (e) => {
    const el = e.target as HTMLElement
    const key = el.closest<HTMLElement>('[data-key]')?.dataset.key
    if (key) handle(key)
    if (el.id === 'veil') handle('close')
  }
  window.onkeydown = (e) => {
    if (e.key === 'Escape') handle('close')
    if (panel) return
    if (!e.repeat && e.code === 'Space') {
      e.preventDefault()
      setSpeed(speed ? 0 : 1)
    }
    if (['1', '2', '3'].includes(e.key)) setSpeed(Number(e.key))
  }
  function sync(next: Game, action?: Action) {
    const before = g
    g = next

    updateStatus(g)
    if (action?.type === 'collect') toast('+' + stock(g.stock.map((v, i) => v - before.stock[i])))
    if (action?.type === 'build') {
      cancel()
      toast('Đã xây ' + structures[action.kind].toLowerCase())
    }
    if (action?.type === 'travel') {
      show('')
      toast('Đã đến ' + places[g.zone])
    }
    if (action?.type === 'restart') {
      cancel()
      show('')
      setSpeed(1)
      camera('reset')
      person = 0
    }
    if (!g.people.some((p) => p.health)) {
      show('end')
      return
    }
    if (panel) renderPanel()
    if (
      action?.type === 'tick' &&
      g.people.some((p) => p.health && (p.thirst < 30 || p.hunger < 30)) &&
      Math.floor(g.ticks / 20) !== Math.floor(before.ticks / 20)
    )
      toast('Cạn khẩu phần! Hãy phân công câu cá và lọc nước.')
  }
  setSpeed(1)
  return {
    sync,
    toast,
    handle,
    stop: () => setSpeed(0),
    get speed() {
      return panel ? 0 : speed
    },
  }
}
