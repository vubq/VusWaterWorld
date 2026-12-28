import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  groups,
  waters,
  items,
  buildings,
  entities,
  lookup,
  recipes,
  pools,
  draw,
  limits,
  sizes,
  expand,
  combine,
} from '../web/review/catalog.ts'

test('Design recipes reference existing inputs, reachable stations and valid levels', () => {
  assert.equal(Object.keys(lookup).length, entities.length)
  const check = (b) => {
    for (const k of Object.keys(b)) {
      assert.ok(lookup[k] && !('levels' in lookup[k]), k)
      assert.ok(!pools[k], 'Vỏ thùng đi vào kho ' + k)
    }
  }
  for (const r of recipes) {
    check(r.from)
    check(r.into)
    if (r.host !== 'hand') assert.ok(lookup[r.host].levels.length >= r.level)
    assert.ok(r.work > 0)
  }
  const have = new Set(
    items.filter((i) => i.source && !pools[i.id] && !['wreck', 'empty'].includes(i.id)).map((i) => i.id),
  )
  for (const b of buildings)
    for (const l of b.levels) {
      check(l.cost)
      expand(l.cost)
    }
  reach(have)
  for (const b of buildings) assert.ok(have.has(b.id + ':' + b.levels.length), b.id)
  for (const i of items.filter((i) => i.group === groups[1]))
    assert.ok(recipes.some((r) => r.from[i.id] && Object.keys(r.into).length > 1))
})
function reach(have, baseOnly = false) {
  have.add('hand:1')
  const ready = (b) => Object.keys(b).every((k) => have.has(k))
  for (let pass = 0; pass < entities.length; pass++) {
    // No random crate drops required to reach the main production chain.
    for (const b of buildings)
      b.levels.forEach((l, i) => {
        if ((!i || have.has(b.id + ':' + i)) && (!l.tool || have.has(l.tool)) && ready(l.cost))
          have.add(b.id + ':' + (i + 1))
      })
    if (have.has('winch:1')) have.add('wreck')
    for (const r of recipes)
      if ((!baseOnly || !r.later) && have.has(r.host + ':' + r.level) && ready(r.from))
        for (const k in r.into) have.add(k)
  }
}
test('Biển Lặng supports water, fishing and metalwork without cargo, mining or diving', () => {
  const have = new Set(
    items
      .filter((i) => i.zones.includes(waters[0]) && !pools[i.id] && !['fresh', 'ration'].includes(i.id))
      .map((i) => i.id),
  )
  reach(have, true)
  for (const k of [
    'still:1',
    'empty',
    'fresh',
    'catch',
    'meal',
    'hammer',
    'mill:1',
    'plate',
    'winch:1',
    'floor:4',
  ])
    assert.ok(have.has(k), k)
})
test('Opening stays at sea and returns distinct items within the design ranges', () => {
  let seed = 432
  const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32
  for (const i of items.filter((i) => i.group === groups[2])) {
    const pool = pools[i.id]
    assert.ok(pool && sizes[i.id])
    assert.equal(pool.picks.length, new Set(pool.picks.map(([k]) => k)).size)
    assert.ok(pool.slots[0] >= 2 && pool.slots[1] <= pool.picks.length)
    const [min, max] = limits(pool)
    for (let j = 0; j < 1000; j++) {
      const b = draw(pool, rng)
      const count = Object.keys(b).length,
        total = Object.values(b).reduce((s, n) => s + n)
      assert.ok(count >= pool.slots[0] && count <= pool.slots[1] && total >= min && total <= max)
      for (const [id, n] of Object.entries(b)) {
        assert.ok(lookup[id] && !pools[id] && !('levels' in lookup[id]))
        const [, weight, lo, hi] = pool.picks.find(([k]) => k === id)
        assert.ok(weight > 0 && lo >= 1 && n >= lo && n <= hi)
      }
    }
  }
})
test('Twenty-five upgrades spend steel and constrained parts once, without rebuilding the original floor', () => {
  const cost = combine(
    lookup.floor.levels.slice(1).map((l) => l.cost),
    25,
  )
  const { roots } = expand(cost)
  assert.deepEqual(
    [roots.steel, roots.bearingpart, roots.scrap, roots.tin, roots.nail],
    [75, 125, 375, 25, 150],
  )
  assert.equal(2 * roots.steel + Math.ceil(roots.bearingpart / 2), 213)
})

import { bedFill, crops, farmCargo, daySteps } from '../web/review/farm.ts'
import { woodBudget } from '../web/review/farmBudget.ts'

test('Farm cargo, one-time soil, crops and bottle returns match the growing plans', () => {
  const expected = [
    [2, 5],
    [3, 10],
    [3, 8],
    [2, 5],
    [3, 8],
    [8, 25],
  ]
  assert.equal(farmCargo.length, expected.length)
  for (const [i, k] of farmCargo.entries()) {
    assert.deepEqual(limits(pools[k]), expected[i])
    assert.ok(lookup[k].zones.length > 0)
  }
  const have = new Set(
    items.filter((i) => i.source && !pools[i.id] && i.zones.includes('Biển Lặng')).map((i) => i.id),
  )
  reach(have, true)
  assert.ok(have.has('soil') && have.has('palmStart') && have.has('compost'))
  for (const id of farmCargo) for (const [key] of pools[id].picks) have.add(key)
  reach(have)
  assert.equal(crops.length, 15)
  assert.equal(new Set(crops.map((c) => c.id)).size, crops.length)
  for (const c of crops) {
    const r = recipes.find((r) => r.host === c.host && r.from[c.id])
    assert.ok(have.has(c.id) && have.has(c.host + ':' + r.level), c.id)
    assert.equal(r.wait, c.days * daySteps)
    assert.equal(r.from.fresh, c.water)
    assert.equal(r.into.empty, c.water)
    assert.equal(r.from.compost ?? 0, c.feed)
    assert.ok(!r.from.soil && !r.from.richsoil)
  }
  for (const [id, fill] of Object.entries(bedFill)) {
    for (const k of Object.keys(fill)) assert.ok(have.has(k) && !lookup[id].levels[0].cost[k])
  }
})
test('Wood harvest offsets the following cycle, with whole batches and reusable soil', () => {
  const one = woodBudget(1, 0, 1)
  assert.deepEqual(one.start, { plank: 8, rope: 4, lining: 3, soil: 4 })
  assert.deepEqual(one.first, { sapling: 1, compost: 1, fresh: 12 })
  assert.deepEqual(
    [one.logs, one.boards, one.planks, one.fuel, one.burn, one.spare, one.compost, one.work],
    [2, 4, 6, 4, 4, 0, 1, 208],
  )
  assert.equal(woodBudget(1, 0, 2).burn, 3)
  assert.equal(woodBudget(10, 50, 1).spare, 20)
  for (let n = 1; n <= 25; n++)
    for (const rain of [0, 25, 50, 75, 100])
      for (const level of [1, 2]) {
        const t = woodBudget(n, rain, level)
        assert.ok(t.spare >= 0 && t.burn === Math.ceil((t.water - t.rain) / (level === 1 ? 3 : 5)))
        assert.equal(t.spare + t.burn, 4 * n)
        assert.equal(t.compost, t.first.compost)
        assert.equal(t.area, 4 * n)
      }
})

import { atLevel, hostJobs } from '../web/review/catalog.ts'
import { provisions } from '../web/review/provisions.ts'
import live from '../web/review/rules.json' with { type: 'json' }
import { materials } from '../web/src/game/materials.ts'
import { footprint, structures, storageStackLimit } from '../web/src/game/catalog.ts'
test('DEV defaults agree with models, storage and player orders', () => {
  assert.equal(live.limits.length, materials.length)
  live.limits.forEach((limit, k) => assert.equal(storageStackLimit(k), limit))
  assert.deepEqual(
    live.buildings.map((b) => b.id),
    structures.flatMap((name, i) => (name ? [i] : [])),
  )
  for (const b of live.buildings) assert.deepEqual(footprint(b.id), b.size)
  for (const parcel of live.parcels)
    for (const k of parcel.pool) assert.ok(live.zones.every((ids) => ids.includes(k)))
  assert.equal(new Set(live.recipes.map((r) => r.station + '-' + r.item)).size, live.recipes.length)
  const p = provisions(10, 2, 1, 1)
  assert.deepEqual([p.fish, p.boil, p.fuel, p.total], [39, 59, 40, 2037])
  assert.equal(provisions(1, 1, 2, 3).total, 0)
})
test('Proposed upgrades and surplus are reflected in totals', () => {
  const [job] = hostJobs('hydro')
  assert.equal(atLevel(job, 2).work, 12)
  assert.equal(job.work, 18)
  assert.equal(atLevel(hostJobs('forge')[0], 2).wait, 6)
  assert.equal(woodBudget(10, 0, 1).bins, 2)
  assert.deepEqual(expand({ pump: 1, seal: 2 }).roots, expand({ pump: 1, seal: 3 }).roots)
})

import { existsSync, readFileSync } from 'node:fs'
import { shelves, connections, search, pathFor } from '../web/review/development/library.ts'
import { roadmap } from '../web/review/development/roadmap.ts'
import { commands } from '../web/review/development/guides.ts'
const repo = (path) => new URL('../' + path, import.meta.url)

test('Info routes, technical references and roadmap dependencies resolve without cycles', () => {
  const paths = new Set()
  for (const s of shelves) {
    for (const p of s.pages) {
      const path = pathFor(s.key, p.id)
      assert.match(p.id, /^[a-z0-9-]+$/)
      assert.ok(!paths.has(path), path)
      paths.add(path)
      assert.ok(p.text.length && p.lead && p.check && p.links.length, path)
      assert.ok(existsSync(repo('web/src/ui/assets/icons/' + p.icon + '.svg')), p.icon)
      for (const file of p.sources ?? []) assert.ok(existsSync(repo(file)), file)
    }
  }
  for (const s of shelves)
    for (const p of s.pages) {
      for (const [path] of [...p.links, ...connections(p)]) {
        const [area, key, id] = path.split('/')
        switch (area) {
          case 'phat-trien':
            assert.ok(id ? paths.has(path) : shelves.some((s) => s.key === key), path)
            break
          case 'gameplay':
            assert.ok(
              ['bat-dau', 'vat-lieu', 'tram', 'doi', 'bien', 'du-tru', 'ke-hoach'].includes(key),
              path,
            )
            if (id)
              assert.ok(key === 'tram' ? structures[id] : key === 'vat-lieu' && materials[id], path)
            break
          case 'cong-trinh':
            assert.ok(!key || buildings.some((b) => b.id === key), path)
            break
          case 'vat-tu':
            assert.ok(!key || key === 'kien-kin' || items.some((i) => i.id === key), path)
            break
          case 'nong-nghiep':
            assert.ok(!key || lookup[key], path)
            break
          default:
            assert.equal(path, 'can-bang')
        }
      }
    }
  function visit(id, seen = []) {
    const p = roadmap.find((r) => r.id === id)
    assert.ok(p && !seen.includes(id), id)
    for (const parent of p.needs) visit(parent, [...seen, id])
  }
  for (const p of roadmap) visit(p.id)
})
test('Info documents every API command, every live item and proposal in the right namespace', () => {
  const examples = readFileSync(repo('docs/api.md'), 'utf8')
  const types = Array.from(examples.matchAll(/^\| `\{"type":"([^"]+)"/gm), (m) => m[1])
  assert.deepEqual(types.sort(), Object.keys(commands).sort())
  for (const [k, [, label]] of materials.entries())
    assert.ok(
      search(label).some((r) => r.path === 'gameplay/vat-lieu/' + k && !r.proposal),
      label,
    )
  for (const b of live.buildings)
    assert.ok(search(structures[b.id]).some((r) => r.path === 'gameplay/tram/' + b.id && !r.proposal))
  for (const e of entities)
    assert.ok(
      search(e.name).some(
        (r) => r.path === ('levels' in e ? 'cong-trinh/' : 'vat-tu/') + e.id && r.proposal,
      ),
      e.id,
    )
  assert.equal(search('van chang day')[0].path, 'gameplay/vat-lieu/16')
  assert.equal(search('VÁN ĐÓNG ĐINH')[0].path, 'vat-tu/nailed')
  assert.equal(search('assign_production')[0].path, 'phat-trien/tai-lieu/lenh')
  assert.deepEqual(search(' '), [])
})

import mixed from '../web/review/development/mixed.json' with { type: 'json' }

test('Mixed workload compares paired layouts and counts only delivered hot batches', () => {
  const { groups, days, rows } = mixed
  assert.equal(groups * rows.length, 576)
  const plans = new Set(rows.map((row) => row.plan))
  assert.equal(plans.size, 6)
  for (const plan of plans) {
    const series = rows.filter((r) => r.plan === plan)
    assert.deepEqual(
      series.map((r) => r.nets),
      [0, 1, 2],
    )
    for (const r of series) {
      assert.equal(
        r.paired.reduce((a, b) => a + b),
        groups,
      )
      assert.equal(r.kitchen * (plan === 'Singles' ? 1 : 2), r.meals)
      assert.equal(r.still * (plan === 'Singles' ? 1 : 3), r.water)
      assert.ok(r.fuel >= r.kitchen + r.still && r.fuel >= r.planks)
      assert.ok(r.meals <= r.fish && r.fish <= days * 6 * groups && r.water <= days * 9 * groups)
      assert.ok(r.fuelOnly <= r.fuelWait)
    }
  }
})

import opening from '../web/review/development/opening.json' with { type: 'json' }

test('Fresh starts include build times, count all groups and respect initial stock', () => {
  const { groups, days, dayTicks, floorLimit, rows } = opening
  assert.equal(rows.length * groups, 384)
  for (const kind of ['Water', 'Fish']) {
    for (const n of [0, 1, 2]) {
      const pair = rows.filter((r) => r.plan.startsWith(kind) && r.nets === n)
      assert.deepEqual(
        pair.map((r) => r.plan),
        [kind + 'First', kind + 'WithPlanks'],
      )
      assert.equal(pair[0].planks, 0)
      for (const row of pair) {
        for (const key of ['meal', 'water', 'both', 'stations', 'netReady']) {
          const t = row[key]
          assert.equal(t.reached, key === 'netReady' && !n ? 0 : groups)
          if (t.reached === 0) assert.deepEqual([t.median, t.p90], [null, null])
          else assert.ok(t.median > 0 && t.median <= t.p90 && t.p90 <= days * dayTicks)
        }
        assert.ok(row.both.median >= Math.max(row.meal.median, row.water.median))
        if (n) assert.ok(row.netReady.median > row.stations.median)
        assert.ok(row.floors <= floorLimit * groups && row.late >= floorLimit * groups - row.floors)
        assert.equal(row.lost + row.empty, 0)
        assert.ok(row.meals <= groups * days * 6 && row.bottles <= groups * days * 9)
      }
    }
  }
})

import { housingExample } from '../web/review/development/housing.ts'

test('Proposed housing counts founders, keeps overflow and prices two six-person layouts', () => {
  const start = housingExample([0, 0, 0], 3)
  assert.deepEqual([start.capacity, start.temporary, start.free, start.work], [0, 3, 0, 0])
  const two = housingExample([1, 1, 0], 3)
  assert.deepEqual([two.capacity, two.free, two.work], [4, 1, 48])
  assert.equal(housingExample([1, 2, 0], 6).temporary, 2)
  const tents = housingExample([1, 1, 1], 6)
  assert.deepEqual([tents.capacity, tents.free, tents.extra, tents.work], [6, 0, 2, 112])
  assert.deepEqual(tents.costs, { plank: 20, rope: 8, cloth: 6 })
  assert.deepEqual([tents.daily.meals, tents.daily.water, tents.daily.total], [12, 18, 624])
  const stacked = housingExample([1, 3, 0], 6)
  assert.deepEqual([stacked.capacity, stacked.extra, stacked.work], [6, 0, 136])
  assert.deepEqual(stacked.costs, { plank: 22, rope: 11, cloth: 7, bamboo: 2 })
})

test('Each illustrated house and warehouse has access to a single connected path', () => {
  for (let mask = 0; mask < 8; mask++) {
    const levels = [1, 2, 4].map((bit) => Number(Boolean(bit & mask)))
    const { deck, extra } = housingExample(levels, 3)
    const grid = deck.join('\n')
    const stride = deck[0].length + 1
    assert.equal(grid.replace(/\s/g, '').length, 25 + extra)
    const open = new Set([grid.indexOf('.')])
    const edges = new Set()
    for (const cell of open) {
      for (const i of [cell - 1, cell + 1, cell - stride, cell + stride]) {
        if (grid[i] === '.') open.add(i)
        if (/[KABC]/.test(grid[i] ?? '')) edges.add(grid[i])
      }
    }
    assert.equal(open.size, grid.match(/\./g).length)
    assert.equal(edges.size, 1 + levels.reduce((n, value) => n + value, 0))
  }
})

import { deckEstimate } from '../web/review/development/decks.ts'

test('Housing is the only proposed permanent sleeping site', () => {
  assert.ok(lookup.dwelling)
  assert.equal(lookup.bunk, undefined)
  assert.deepEqual(buildings.filter((b) => b.levels.some((l) => /võng|giường có mái/i.test(l.name))), [])
})

test('Deck estimate checks both dimensions and charges only new panels', () => {
  const limit = deckEstimate(11, 11, 5, false, false)
  assert.deepEqual([limit.fits, limit.extra, limit.work], [true, 96, 1920])
  assert.deepEqual(limit.costs, { plank: 384, rope: 96 })
  assert.equal(deckEstimate(7, 17, 5, false, false).fits, true)
  assert.equal(deckEstimate(17, 7, 5, false, false).fits, true)
  assert.equal(deckEstimate(82, 5, 5, false, false).fits, false)
  assert.equal(deckEstimate(41, 42, 5, false, false).fits, false)
  assert.equal(deckEstimate(21, 21, 11, false, false).extra, 320)
  assert.equal(deckEstimate(41, 41, 5, false, false).work, 33120)
  const loft = deckEstimate(5, 5, 5, true, false)
  assert.deepEqual([loft.total, loft.extra, loft.work], [25, 0, 166])
  assert.deepEqual(loft.costs, { plank: 33, rope: 13, bamboo: 2 })
  const home = deckEstimate(5, 5, 5, true, true)
  assert.equal(home.work, 190)
  assert.deepEqual(home.costs, { plank: 37, rope: 15, bamboo: 2, cloth: 2 })
})
