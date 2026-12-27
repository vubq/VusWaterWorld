import rules from './rules.json' with { type: 'json' }

// Conservative provisioning for a group of ordinary adults, independent of the starter roster.
export function provisions(people: number, days: number, packed: number, bottled: number) {
  const needs = (people * days * 480) / rules.needsInterval
  const meals = Math.ceil(needs / 12),
    water = Math.ceil(needs / 8)
  const fish = Math.max(0, meals - packed),
    boil = Math.max(0, water - bottled)
  const recipe = (station: number) => rules.recipes.find((r) => r.station === station)!
  const rod = recipe(7),
    stove = recipe(8),
    still = recipe(6)
  const kitchen = Math.ceil(fish / stove.batch),
    kettle = Math.ceil(boil / still.batch)
  const fuel = kitchen + kettle
  const work = [
    fish * rod.work,
    fish * stove.work,
    boil * still.work,
    fuel * rules.recipes.find((r) => r.station === 9 && r.item === 14)!.work,
  ]
  // A single operator can at most cover one 16-hour shift at 100% before travel/rest.
  const capacity = 320 * days
  return {
    meals,
    water,
    fish,
    boil,
    kitchen,
    kettle,
    fuel,
    work,
    total: work.reduce((a, b) => a + b, 0),
    stations: work.map((w) => Math.ceil(w / capacity)),
    workers: Math.ceil(work.reduce((a, b) => a + b, 0) / capacity),
  }
}
