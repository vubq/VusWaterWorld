import { crew, units } from '../../game/catalog'
import { shortage, siteKey } from '../../game/sites'
import type { Game, Site, Action } from '../../game/types'
import type { HudState } from './types'

export function workStatus(site: Site, g: Game) {
  if (site.worker === null) return site.work ? 'Đã dừng · Chọn thợ' : 'Chọn người xây'
  if (g.ticks < site.arrival) return crew[site.worker] + ' đang đến'
  const missing = shortage(site, g.stock)
  return missing >= 0 ? 'Chờ ' + units[missing].toLowerCase() : crew[site.worker] + ' đang xây'
}

// Staffing is always resolved against the latest authoritative server snapshot.
export function workIntent(s: HudState, key: string, send: (action: Action) => void) {
  const work = s.g.sites.find((a) => siteKey(a) === s.site)
  if (!work) return false
  const { x, z } = work
  switch (key) {
    case 'hide-work':
      s.site = null
      s.confirmSite = false
      return true
    case 'trash-work':
      s.confirmSite = true
      return true
    case 'keep-work':
      s.confirmSite = false
      return true
    case 'remove-work':
      if (s.confirmSite) send({ type: 'cancel_build', x, z })
      return true
    case 'pause-work':
      if (work.worker !== null) send({ type: 'staff', x, z, person: null })
      return true
  }
  if (!/^staff\d+$/.test(key)) return false
  const i = Number(key.slice(5))
  if (!s.confirmSite && s.g.people[i]?.health && !s.g.sites.some((a) => a.worker === i))
    send({ type: 'staff', x, z, person: i })
  return true
}
