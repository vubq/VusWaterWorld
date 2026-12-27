import { recipes, combine, lookup, type Building } from './catalog.ts'
import { bedFill, daySteps } from './farm.ts'

// Work and yields are derived from the same recipes shown by the notebook.
export function woodBudget(count: number, rainPercent: number, stillLevel: number) {
  const grow = recipes.find((r) => r.host === 'grove' && r.from.sapling)!
  const cut = recipes.find((r) => r.host === 'saw' && r.from.logwood && r.into.lumber)!
  const rough = recipes.find((r) => r.host === 'saw' && r.from.logwood && r.into.plank)!
  const bundle = recipes.find((r) => r.host === 'hand' && r.from.twig)!
  const distill = recipes.find((r) => r.host === 'still' && r.level === stillLevel)!
  const rot = recipes.find((r) => r.host === 'composter' && r.from.sawdust)!
  const tubs = lookup.grove as Building
  const logs = grow.into.logwood * count
  const cuts = Math.floor(logs / cut.from.logwood)
  const bundles = Math.floor((grow.into.twig * count) / bundle.from.twig)
  const composts = Math.min(
    Math.floor((grow.into.leaf * count) / rot.from.leaf),
    Math.floor((cut.into.sawdust * cuts) / rot.from.sawdust),
  )
  const fuel = cuts * cut.into.fuel + bundles * bundle.into.fuel
  const water = grow.from.fresh * count
  const rain = Math.floor((water * rainPercent) / 100)
  const batches = Math.ceil((water - rain) / distill.into.fresh)
  const burn = batches * distill.from.fuel
  const work =
    grow.work * count +
    cuts * cut.work +
    bundles * bundle.work +
    composts * rot.work +
    ((water - rain) * distill.work) / distill.into.fresh
  return {
    days: grow.wait / daySteps,
    area: count * 4,
    logs,
    boards: cut.into.lumber * cuts,
    planks: rough.into.plank * Math.floor(logs / rough.from.logwood),
    fuel,
    water,
    work,
    rain,
    burn,
    spare: fuel - burn,
    compost: composts * rot.into.compost,
    bins: Math.ceil(composts / Math.floor(grow.wait / (rot.wait + rot.work))),
    wait: rot.wait / daySteps,
    start: combine([tubs.levels[0].cost, bedFill.grove], count),
    first: combine([grow.from], count),
  }
}
