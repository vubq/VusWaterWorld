import { deckLimit } from './placement.ts'
import type { Site } from './types'

export const siteKey = ({ x, z, level = 0 }: Pick<Site, 'x' | 'z'> & { level?: number }) =>
  level * 65536 +
  (Math.abs(x) <= 5 && Math.abs(z) <= 5
    ? (x + 5) * 11 + z + 5
    : 121 + (x + deckLimit) * (2 * deckLimit + 1) + z + deckLimit)
export const percent = (site: Site) => Math.floor((site.work * 100) / site.total)
// The server has already debited the stock. A part needs both the work
// threshold and the corresponding materials from this site's saved recipe.
export type Requirement = { at: number; needs: [resource: number, units: number] }
export function installed(site: Site, parts: readonly Requirement[]) {
  const progress = percent(site)
  let count = 0
  for (const {
    at,
    needs: [item, units],
  } of parts) {
    if (progress < at || site.spent[item] < Math.min(units, site.cost[item])) break
    count++
  }
  return count
}

// Mirrors Site::advance for hints only. Only the server spends stock.
export function shortage(site: Site, stock: number[]) {
  const total = site.cost.reduce((sum, n) => sum + n, 0)
  let due = Math.round((total * (site.work + 1)) / site.total)
  return site.cost.findIndex((n, i) => {
    const target = Math.min(due, n)
    due -= target
    return target - site.spent[i] > stock[i]
  })
}
