import { feedback, type Point } from './feedback'
import { X } from 'lucide'
import type { Game, Setup, Action } from '../../game/types'
import { structures, places } from '../../game/catalog'
import { siteControls } from './sites'
import { availableCells } from '../../game/placement'
import { btn } from '../components/button'
import { icon } from '../components/icons'
import { stock } from '../components/indicators'
import { query } from '../dom'
import { pages } from '../panels/pages'
import { renderDialog } from '../panels'
import { createStatus } from './status'
import { navHints } from './hints'
import { layout } from './layout'
export function hud(
  setup: Setup,
  act: (action: Action) => void,
  preview: (kind: number) => void,
  camera: (key: string) => void,
  pause: (value: boolean) => void,
  sound: {
    readonly enabled: boolean
    readonly volume: number
    setVolume(value: number): void
    toggle(): void
    play(cue: 'click' | 'open' | 'page' | 'close'): void
  },
) {
  let g = setup.game,
    speed = 1,
    panel = '',
    person = 0,
    selection = 0,
    timeout = 0
  const status = createStatus()
  const main = query('main')
  main.innerHTML = layout()
  navHints(query('nav'))
  const sites = siteControls(act)
  function renderPanel() {
    const article = query('article')
    const same = panel === article.dataset.panel
    const top = same ? article.querySelector('.body')?.scrollTop : 0
    const focused = article.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.key
      : undefined
    article.dataset.panel = panel
    article.innerHTML = renderDialog(panel, {
      g,
      setup,
      person,
      selection,
      sound: sound.enabled,
      volume: sound.volume,
    })
    if (top) query('.body').scrollTop = top
    const target =
      (same && focused && article.querySelector<HTMLElement>('[data-key="' + focused + '"]')) ||
      article.querySelector<HTMLElement>('header button, .body button:not(:disabled)')
    target?.focus({ preventScroll: true })
  }
  function toast(msg: string) {
    const e = query('#toast')
    e.innerHTML = msg
    e.hidden = false
    clearTimeout(timeout)
    timeout = window.setTimeout(() => (e.hidden = true), 2250)
  }
  let previous: HTMLElement | null = null
  function show(next: string) {
    if (next && !panel) previous = document.activeElement as HTMLElement
    panel = next
    query('#veil').hidden = !panel
    for (const node of main.children)
      if (node.id !== 'veil' && node.id !== 'toast') (node as HTMLElement).inert = !!panel
    if (panel) renderPanel()
    else {
      query('article').removeAttribute('data-panel')
      previous?.focus({ preventScroll: true })
      previous = null
    }
    pause(!!panel || !speed)
  }
  function cancel() {
    sites.close()
    preview(-1)
    query('#placing').hidden = true
    query('nav').hidden = false
  }
  function setSpeed(value: number) {
    speed = value
    document.querySelectorAll('#speed button').forEach((b, i) => {
      b.classList.toggle('active', i === speed)
      b.setAttribute('aria-pressed', String(i === speed))
    })
    pause(!speed || !!panel)
  }
  function handle(key: string) {
    const i = Number(key.match(/\d+$/)?.[0])
    if (key.startsWith('site')) {
      if (panel) show('')
      cancel()
      sites.open(i)
      return
    }
    if (sites.handle(key)) return
    if (key === 'sound') {
      sound.toggle()
      renderPanel()
      return
    }
    if (key === 'log' || key === 'map') sound.play('page')
    else if (key === 'close') {
      if (panel || !query('#placing').hidden) sound.play('close')
    } else if (key in pages || key.startsWith('item') || (!panel && key.startsWith('person')))
      sound.play('open')
    else if (!/^(job|tech|zone|confirm)/.test(key)) sound.play('click')
    if (key === 'close') {
      if (panel !== 'end') show('')
      cancel()
      return
    }
    if (key in pages) {
      cancel()
      selection =
        key === 'science'
          ? panel === 'map' && !g.tech[2]
            ? 2
            : Math.max(
                0,
                g.tech.findIndex((t) => !t),
              )
          : 0
      show(key)
      return
    }
    if (key.startsWith('inspect')) {
      selection = i
      renderPanel()
      return
    }
    if (key.startsWith('spot')) {
      const destinations = document.querySelectorAll<HTMLElement>('.destination')
      destinations.forEach((row, index) => row.classList.toggle('inspected', index === i))
      destinations[i].scrollIntoView({ block: 'nearest' })
      return
    }
    if (key.startsWith('item')) {
      selection = i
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
      if (!i && !availableCells(g.buildings, i, g.sites).length)
        return toast('Đã đạt giới hạn 11 × 11 ô')
      if (i && !availableCells(g.buildings, i, g.sites).length) return toast('Hãy xây thêm sàn bè trước')
      show('')
      preview(i)
      query('nav').hidden = true
      const p = query('#placing')
      p.hidden = false
      p.innerHTML = `<span><b>${structures[i]}</b> · Chọn ô xanh</span>${btn('close', 'Hủy xây', icon(X))}`
      return
    }
    if (key.startsWith('tech')) {
      act({ type: 'research', tech: i })
      return
    }
    if (key.startsWith('zone')) {
      if (!g.tech[2]) {
        selection = 2
        return show('science')
      }
      act({ type: 'travel', zone: i })
      return
    }
    if (key === 'confirm') {
      act({ type: 'restart' })
      return
    }
    camera(key)
  }
  main.oninput = (e) => {
    if (e.target instanceof HTMLInputElement && e.target.id === 'volume') {
      sound.setVolume(e.target.valueAsNumber)
      query('#volume-value').textContent = sound.volume + '%'
    }
  }
  main.onchange = (e) => {
    if (e.target instanceof HTMLInputElement && e.target.id === 'volume') sound.play('open')
  }
  main.onclick = (e) => {
    const el = e.target as HTMLElement
    const key = el.closest<HTMLElement>('[data-key]')?.dataset.key
    if (key) handle(key)
    if (el.id === 'veil') handle('close')
  }
  window.onkeydown = (e) => {
    if (e.key === 'Escape') handle('close')
    if (panel) {
      if (e.key === 'Tab') {
        const tabs = query('article').querySelectorAll<HTMLElement>(
          ':is(button,input,a[href]):not(:disabled)',
        )
        const first = tabs[0],
          last = tabs[tabs.length - 1]
        if (document.activeElement === (e.shiftKey ? first : last)) {
          e.preventDefault()
          ;(e.shiftKey ? last : first)?.focus()
        }
      }
      return
    }
    if (!e.repeat && e.code === 'Space' && !query('nav').contains(e.target as Node)) {
      e.preventDefault()
      setSpeed(speed ? 0 : 1)
    }
    if (['1', '2', '3'].includes(e.key)) setSpeed(Number(e.key))
  }
  function sync(next: Game, action?: Action, from?: Point) {
    const before = g
    g = next

    sites.sync(g)
    status.update(g)
    if (action?.type === 'collect') toast('+' + stock(g.stock.map((v, i) => v - before.stock[i])))
    if (action?.type === 'build') {
      cancel()
      sites.placed(action)
    }
    if (action?.type === 'tick' && g.buildings.length > before.buildings.length) {
      toast(
        '100% · Hoàn thành ' +
          g.buildings
            .slice(before.buildings.length)
            .map(([k]) => structures[k])
            .join(', '),
      )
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
      selection = 0
    }
    if (!g.people.some((p) => p.health)) {
      show('end')
      return
    }
    if (panel) renderPanel()
    if (action) feedback(before, g, action, from)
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
    projectSite: sites.project,
    rain: status.sky,
    toast,
    handle,
    stop: () => setSpeed(0),
    get speed() {
      return panel ? 0 : speed
    },
  }
}
