import { Pause, Trash2, X } from 'lucide'
import type { Action, Game, Site } from '../../game/types'
import { crew, jobs, structures, units } from '../../game/catalog'
import { percent, shortage, siteKey } from '../../game/sites'
import { condition } from '../../game/condition'
import { query } from '../dom'
import { art, resources } from '../assets/art'
import { portrait } from '../assets/portrait'
import { btn } from '../components/button'
import { icon, projects } from '../components/icons'
import { bar } from '../components/indicators'

function state(s: Site, g: Game) {
  if (s.worker === null) return s.work ? 'Đã dừng · Chọn thợ' : 'Chọn người xây'
  if (g.ticks < s.arrival) return crew[s.worker] + ' đang đến'
  const missing = shortage(s, g.stock)
  if (missing >= 0) return 'Chờ ' + units[missing].toLowerCase()
  return crew[s.worker] + ' đang xây'
}

export function siteList(g: Game) {
  if (!g.sites.length) return ''
  return `<div class="site-list">${g.sites
    .map((s) =>
      btn(
        'site' + siteKey(s),
        structures[s.kind] + ' · ' + state(s, g),
        art(projects[s.kind]) +
          `<b>${structures[s.kind]}</b><span>${state(s, g)}</span><strong>${percent(s)}%</strong>`,
      ),
    )
    .join('')}</div>`
}

export function siteControls(act: (action: Action) => void) {
  const labels = query('#site-labels'),
    card = query('#site-card')
  const tags = new Map<number, HTMLButtonElement>()
  let game: Game,
    active: number | undefined,
    confirm = false,
    last = ''
  function close() {
    active = undefined
    confirm = false
    last = ''
    card.hidden = true
    card.replaceChildren()
  }
  function draw() {
    if (active === undefined) return
    const s = game.sites.find((a) => siteKey(a) === active)
    if (!s) return close()
    const status = state(s, game)
    const busy = game.people.map(
      (p, i) => !p.health || game.sites.some((a) => a !== s && a.worker === i),
    )
    const key = JSON.stringify([
      s.worker,
      busy,
      confirm,
      active,
      game.people.map((p) => [p.job, condition(p)]),
    ])
    // Keep buttons in place while a touch is in progress.
    if (last === key) {
      card.querySelector('strong')!.textContent = percent(s) + '%'
      card.querySelector('.site-info b')!.textContent = status
      card.querySelector('.bar')!.outerHTML = bar(percent(s))
      card.querySelectorAll<HTMLElement>('[data-spent]').forEach((el) => {
        const i = Number(el.dataset.spent)
        el.textContent = s.spent[i] + '/' + s.cost[i]
      })
      return
    }
    last = key
    const focus = card.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.key
      : undefined
    const price = s.cost
      .map((n, i) =>
        n
          ? `<span title="${units[i]}">${art(resources[i])}<span data-spent="${i}">${s.spent[i]}/${n}</span></span>`
          : '',
      )
      .join('')
    const members = game.people
      .map((p, i) => {
        const selected = s.worker === i
        const label =
          crew[i] +
          ' · ' +
          (busy[i]
            ? p.health
              ? 'Đang bận'
              : 'Đã mất'
            : selected
              ? 'Đang xây'
              : 'Tạm dừng ' + jobs[p.job].toLowerCase())
        return `<button data-key="staff${i}" aria-label="${label}" title="${label}" aria-pressed="${selected}" ${busy[i] || selected ? 'disabled' : ''}>${portrait(i, condition(p))}${crew[i]}</button>`
      })
      .join('')
    card.hidden = false
    card.innerHTML = `<div class="site-top">${art(projects[s.kind])}<b>${structures[s.kind]}</b><strong>${percent(s)}%</strong>${bar(percent(s))}${btn('hide-work', 'Đóng', icon(X))}</div>
       <div class="site-info"><b>${status}</b><div aria-label="Đã dùng trên tổng chi phí">${price}</div></div>
       ${
         confirm
           ? `<div class="site-confirm"><span>Vật tư đã dùng sẽ mất.</span>${btn('keep-work', 'Giữ lại', 'Giữ lại')}${btn('remove-work', 'Hủy xây', 'Hủy xây')}</div>`
           : `<div class="site-crew">${members}${s.worker !== null ? btn('pause-work', 'Dừng xây, trở lại nghề cũ', icon(Pause)) : ''}${btn('trash-work', 'Hủy công trường', icon(Trash2))}</div>`
       }`
    if (focus)
      card.querySelector<HTMLElement>('[data-key="' + focus + '"]')?.focus({ preventScroll: true })
  }
  function open(key: number) {
    active = key
    confirm = false
    draw()
  }
  function handle(key: string) {
    if (active === undefined) return false
    const s = game.sites.find((a) => siteKey(a) === active)
    if (!s) return false
    const { x, z } = s
    if (key === 'hide-work') close()
    else if (key === 'trash-work' || key === 'keep-work') {
      confirm = key === 'trash-work'
      draw()
    } else if (key === 'remove-work') act({ type: 'cancel_build', x, z })
    else if (key === 'pause-work' || key.startsWith('staff'))
      act({ type: 'staff', x, z, person: key === 'pause-work' ? null : Number(key.slice(5)) })
    else return false
    return true
  }
  function sync(g: Game) {
    game = g
    const live = new Set(g.sites.map(siteKey))
    for (const [id, el] of tags)
      if (!live.has(id)) {
        el.remove()
        tags.delete(id)
      }
    for (const s of g.sites) {
      const id = siteKey(s)
      let tag = tags.get(id)
      if (!tag) {
        tag = document.createElement('button')
        tag.dataset.key = 'site' + id
        tag.className = 'site-tag'
        tag.innerHTML = '<b></b><i></i>'
        labels.append(tag)
        tags.set(id, tag)
      }
      const n = percent(s)
      tag.classList.toggle('working', s.worker !== null && shortage(s, g.stock) < 0)
      tag.title = structures[s.kind] + ' · ' + state(s, g)
      tag.setAttribute('aria-label', tag.title + ' · ' + n + '%')
      tag.firstElementChild!.textContent = n + '%'
      tag.style.setProperty('--done', n + '%')
    }
    draw()
  }
  function project(key: number, x: number, y: number) {
    const tag = tags.get(key)
    if (tag) tag.style.translate = `${Math.round(x) - 23}px ${Math.round(y) - 34}px`
  }
  return {
    sync,
    project,
    open,
    close,
    handle,
    placed: (cell: Pick<Site, 'x' | 'z'>) => open(siteKey(cell)),
  }
}
