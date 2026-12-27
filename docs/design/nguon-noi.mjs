// Scenario for the standalone design notebook only. Uses the very same recipes and pools.
// Run with node --experimental-strip-types docs/design/nguon-noi.mjs.
import { draw, pools, limits, lookup, recipes, combine, expand } from '../../web/review/catalog.ts'
import assert from 'node:assert/strict'
let seed = 89
function next() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 2 ** 32
}
const samples = 10000
for (const [id, pool] of Object.entries(pools)) {
  const amounts = []
  let bearing = 0
  for (let i = 0; i < samples; i++) {
    const b = draw(pool, next)
    const count = Object.values(b).reduce((s, n) => s + n, 0)
    amounts.push(count)
    if (b.bearing) bearing++
  }
  console.log(
    id,
    limits(pool),
    (amounts.reduce((s, n) => s + n, 0) / samples).toFixed(2),
    (bearing * 100) / samples,
  )
}
// Compare matched, independent streams of ordinary goods, linked finds and boxes.
// An arrival is a source reached by the crew, not the frequency of world generation.
const ordinary = {
  plank: 17,
  twig: 8,
  bamboo: 8,
  rope: 8,
  bottle: 5,
  bag: 4,
  jug: 2,
  cloth: 5,
  netpiece: 3,
  ration: 8,
  fresh: 9,
}
const linked = { roof: 3, nailed: 5, strap: 3, hookrope: 2, door: 2, pot: 3, pack: 1 }
const boxes = {
  pouch: 8,
  lunch: 10,
  drybag: 10,
  foodbox: 18,
  woodbox: 20,
  machine: 14,
  drum: 10,
  cargo: 10,
}
function pick(weights) {
  const entries = Object.entries(weights)
  let value = next() * entries.reduce((s, [, w]) => s + w, 0)
  return entries.find(([, w]) => (value -= w) < 0)[0]
}
const base = (id) => lookup[id].levels[0].cost
const initial = combine([base('split'), base('still')])
const kit = combine([initial, base('rod'), base('stove')])
const withTools = combine([
  kit,
  base('bench'),
  base('saw'),
  base('forge'),
  base('mill'),
  base('winch'),
  recipes.find((r) => r.into.hammer).from,
])
const full = expand(withTools).roots
console.log('Nguồn tối thiểu', initial, kit, full)
function canPay(have, need) {
  if (need !== full && (have.potbody ?? 0) < (need.potbody ?? 0)) need = combine([need, base('bench')])
  const tinNeeded = (need.tin ?? 0) + Math.max(0, (need.potbody ?? 0) - (have.potbody ?? 0))
  return (
    (have.tin ?? 0) >= tinNeeded &&
    Object.entries(need).every(([k, v]) => k === 'tin' || k === 'potbody' || (have[k] ?? 0) >= v)
  )
}
for (const sealed of [true, false])
  for (const daily of [15, 30, 45]) {
    const results = []
    for (let run = 1; run <= 2048; run++) {
      seed = Math.imul(run, 0x9e3779b9) >>> 0
      const have = { plank: 6, rope: 2 }
      const marks = [61, 61, 61]
      let opener = false
      for (let day = 1; day <= 60; day++) {
        for (let j = 0; j < daily; j++) {
          const t = next() * 100
          const id = t < 77 ? pick(ordinary) : t < 96 ? pick(linked) : pick(boxes)
          if (!sealed && pools[id]) continue
          if (pools[id] && !opener && ['machine', 'drum', 'cargo'].includes(id)) continue
          const output = pools[id] ? draw(pools[id], next) : { [id]: 1 }
          for (const [k, v] of Object.entries(output)) have[k] = (have[k] ?? 0) + v
          if (!opener && canPay(have, base('split'))) opener = true
          if (opener) {
            for (const k in linked) {
              const n = have[k] ?? 0
              if (!n) continue
              const r = recipes.find((r) => r.host === 'split' && r.from[k])
              for (const [out, v] of Object.entries(r.into)) have[out] = (have[out] ?? 0) + n * v
              have[k] = 0
            }
          }
        }
        for (const [i, cost] of [initial, kit, full].entries())
          if (marks[i] === 61 && opener && canPay(have, cost)) marks[i] = day
        if (marks[2] < 61) break
      }
      assert.ok(marks[0] <= marks[1] && marks[1] <= marks[2])
      results.push(marks)
    }
    console.log(
      sealed ? 'Có thùng' : 'Bỏ qua thùng',
      daily,
      [0, 1, 2].map((i) => {
        const a = results.map((r) => r[i]).sort((a, b) => a - b)
        return [0.1, 0.5, 0.9].map((q) => a[Math.ceil(q * a.length) - 1])
      }),
    )
  }
