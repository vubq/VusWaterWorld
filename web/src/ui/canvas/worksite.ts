import { units } from '../../game/catalog'
import { personName } from '../../game/crew'
import { shortage, siteKey } from '../../game/sites'
import type { Game, Site, Action } from '../../game/types'
import type { HudState } from './types'

export function workStatus(site: Site, g: Game) {
  if (!site.priority) return 'Tạm dừng'
  if (site.worker === null) {
    const k = shortage(
      site,
      [...g.stock, ...g.extra].map((n, i) => n + site.supplied[i]),
    )
    return k >= 0 ? 'Chờ ' + units[k] : 'Đang phân công'
  }
  const workerName = personName(g.people[site.worker])
  if (g.people[site.worker].haul != null) return workerName + ' · Giao vật tư'
  if (g.ticks < site.arrival) return workerName + ' đang đến'
  const missing = shortage(
    site,
    [...g.stock, ...g.extra].map((n, i) => n + site.supplied[i]),
  )
  return missing >= 0
    ? 'Chờ ' + units[missing].toLowerCase()
    : workerName + ' · ' + g.people[site.worker].reason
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
    case 'priority-work':
      send({ type: 'priority', x, z, priority: work.priority === 2 ? 1 : 2 })
      return true
    case 'pause-work':
      send({ type: 'priority', x, z, priority: work.priority ? 0 : 1 })
      return true
  }
  if (!/^staff\d+$/.test(key)) return false
  const i = Number(key.slice(5))
  if (!s.confirmSite && s.g.people[i]?.health && !s.g.sites.some((a) => a.worker === i))
    send({ type: 'staff', x, z, person: i })
  return true
}

// Stable chart coordinates, independent of camera rotation and list order.
export function cellName(site: Pick<Site, 'x' | 'z'>) {
  return [site.x, site.z].join(' · ')
}
