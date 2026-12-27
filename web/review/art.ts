import { farmArt } from './farmArt'
import { iconUrl } from '../src/ui/assets/art'
import { storagePlan } from '../src/ui/assets/storagePlan'
import { floorPlan } from '../src/ui/assets/floorPlan'
import { lookup, groups } from './catalog'
import {
  createElement,
  PackageOpen,
  Hammer,
  Scale,
  Compass,
  BookOpen,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  ChevronsUp,
  Waves,
  Pickaxe,
  Dices,
  Cog,
  Axe,
  Shield,
  Sprout,
} from 'lucide'
const ui = {
  PackageOpen,
  Hammer,
  Scale,
  Compass,
  BookOpen,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  ArrowRight,
  ChevronsUp,
  Waves,
  Pickaxe,
  Dices,
  Cog,
  Axe,
  Shield,
  Sprout,
}
export function symbol(name: keyof typeof ui, size = 18) {
  const el = createElement(ui[name])
  el.setAttribute('width', String(size))
  el.setAttribute('height', String(size))
  el.setAttribute('aria-hidden', 'true')
  return el.outerHTML
}
const p = (d: string, fill = 'none', s = '#462d23', w = 3) =>
  '<path stroke-width="' + w + '" stroke="' + s + '" d="' + d + '" fill="' + fill + '"/>'
const dot = (a: number, b: number, r: number, col: string) =>
  '<circle cx="' + a + '" cy="' + b + '" r="' + r + '" fill="' + col + '"/>'
const gold = '#f6b94f',
  wood = '#bb6632',
  aqua = '#4dc6be',
  silver = '#afc6c7',
  blue = '#54879b',
  red = '#e16c3d',
  white = '#fff0c5',
  dark = '#533931'
function mark(d: string, fill = gold) {
  return p(d, fill)
}
const hook =
  p('M36 10v27Q35 61 13 42l-2-10', 'none', dark, 11) +
  p('M36 10v27Q35 61 13 42l-2-10', 'none', silver, 5) +
  dot(36, 10, 7, blue) +
  mark('M4 36l6-13 9 10z', silver)
const box = (color: string, extra = '') =>
  mark('M5 19 35 9 59 18V47L31 57 5 47Z', color) +
  mark('M5 19 34 28 59 18 35 9Z', white) +
  p('M34 28v28M6 29l28 9 24-9') +
  extra
const plus = p('M16 28h6v7h7v6h-7v7h-6v-7H10v-6h6z', white)
const barrel = (color: string) =>
  mark('M13 12Q32 2 51 12V52Q32 63 13 52Z', color) +
  p('M13 12Q32 24 51 12M13 23Q32 34 51 23M13 43Q32 54 51 43')
const bag = (color: string) =>
  mark('M17 17H47L55 51Q33 63 9 51Z', color) +
  mark('M15 10H49V20H15Z', white) +
  p('M22 11Q31-3 42 11M22 27L18 45')
const metal = (c: string) =>
  mark('M4 34 40 12 60 19V34L24 56 4 48Z', c) + mark('M4 34 40 12 60 19 24 41Z', silver) + p('M24 41V54')
const gear =
  dot(32, 32, 25, blue) +
  dot(32, 32, 18, silver) +
  dot(32, 32, 10, white) +
  [0, 90, 180, 270]
    .map((v) => '<g transform="rotate(' + v + ' 32 32)">' + dot(32, 10, 3.5, gold) + '</g>')
    .join('')
const twig =
  p('M12 56 28 33 38 7M28 33 54 20M29 29 18 15', 'none', dark, 10) +
  p('M12 56 28 33 38 7M28 33 54 20M29 29 18 15', 'none', '#cf8042', 5)
const leaf =
  mark('M7 54Q1 20 55 6Q59 55 7 54Z', '#9ec95e') + p('M5 58 47 16M16 47l1-13M25 39l17-2M33 30V17')
const chest = (c: string) => box(c, p('M15 21v29m30-25v24M24 26v12l7 3v-12', gold))
const crate = (c: string) =>
  mark('M3 21 47 10 61 16V45L17 56 3 49Z', c) +
  mark('M3 21 47 10 61 16 17 27Z', white) +
  p('M17 27V56M25 29V49M34 27V47M43 25V45M52 22V42M7 29V44')
const nail =
  p('M18 51L40 15M30 11l20 11', 'none', dark, 9) + p('M18 51L40 15M30 11l20 11', 'none', silver, 4)
const jacket = (c: string) =>
  mark('M5 24 13 12 24 8Q32 21 40 8L52 12 60 24 50 33 46 29V55H18V29L14 33Z', c) +
  p('M24 8Q32 28 40 8M18 41H46', 'none', dark, 2.5)
const set: Record<string, string> = {
  ...farmArt,
  twig,
  leaf,
  bagfilm:
    mark('M12 7H21V20H43V7H52L58 55Q30 64 6 55Z', '#bee5ee') +
    p('M17 34v13M22 50h15', 'none', '#609bb2', 3),
  jug:
    mark('M10 19 20 12 44 9 55 21V54H10Z', gold) +
    mark('M13 9H25V16H13Z', red) +
    p('M32 16H43M19 26l24 21m-24 0 24-21'),
  mesh:
    mark('M6 15 57 10 51 52 8 50Z', '#9addce') +
    p('M7 17 47 51M24 13 55 36M7 35 24 50M55 15 13 50M52 35 36 50M34 14 8 36') +
    dot(8, 14, 5, red) +
    dot(55, 10, 5, gold),
  cork: barrel('#ca8a54'),
  logwood: metal(wood).replace(silver, gold) + dot(16, 43, 11, '#ffd885') + dot(16, 43, 5, wood),
  roof:
    metal(wood) + p('M12 31 36 18 56 23 32 36Z', blue) + p('M22 28 39 32M29 23 46 28', 'none', silver),
  strap: metal(wood).replace(silver, gold) + mark('M16 27 23 23 43 30V44L36 48V34Z', blue),
  nailed:
    metal(wood).replace(silver, gold) +
    dot(21, 32, 4, silver) +
    dot(43, 20, 4, silver) +
    p('M30 25 28 12 22 9M24 12l7-6'),
  hookrope: dot(42, 21, 15, gold) + dot(42, 21, 7, wood) + hook,
  hook,
  buoy: barrel(red) + mark('M21 12V6H43V12Z', gold) + dot(31, 36, 8, white),
  door: box(wood, mark('M10 25 25 31V49L10 44Z', silver)),
  globe:
    dot(31, 32, 25, '#8bdddd') +
    p('M18 26Q17 17 28 17', 'none', 'white', 5) +
    p('M7 33Q32 47 55 33M32 7Q13 31 32 57Q50 31 32 7'),
  pot: barrel(silver) + p('M11 30Q-2 31 11 44M53 30Q66 31 53 44', 'none', wood, 5),
  pack: bag(wood) + mark('M19 31H45V48H19Z', gold),
  foodbox: box(red, plus),
  drybag: bag(gold),
  machine: chest(blue),
  drum: barrel(blue),
  container: crate('#cd6238'),
  fridge: crate('#bbd7d4'),
  half: crate(blue),
  cargo: chest(aqua),
  woodbox: box(wood, p('M9 23 28 51M9 45 29 30', 'none', gold, 4)),
  pouch: box('#f37861', plus),
  lunch: chest(gold),
  timber: metal(wood).replace(silver, gold) + p('M6 41 24 48 58 27'),
  nails: nail + '<g transform="translate(20 23)scale(.72)">' + nail + '</g>',
  ceramic: metal('#a75339').replace(silver, '#ffac70'),
  coal:
    mark('M5 39 15 19 41 10 58 26 54 47 28 55Z', '#475862') +
    p('M17 19 39 29 55 25M39 29 28 54M6 39 27 42 39 29'),
  steel: metal('#49687a'),
  ingot: metal(blue),
  axle: metal(wood) + dot(16, 42, 11, blue) + dot(16, 42, 5, gold),
  gear,
  bearing: gear,
  seed: bag(white) + '<g transform="translate(17 19)scale(.5)">' + leaf + '</g>',
  shirt: jacket(aqua),
  vest: jacket(red) + p('M32 17V54M18 34H46', 'none', gold, 4),
  patch: box(wood, plus),
  chip:
    mark('M12 12H52V52H12Z', '#479a80') +
    mark('M22 21H42V41H22Z', dark) +
    p('M17 4v12M30 4v12M44 4v12M17 48v12M30 48v12M44 48v12', 'none', gold, 5),
  bolt:
    p('M10 54 46 18', 'none', dark, 8) +
    p('M10 54 46 18', 'none', gold, 3) +
    mark('M30 14 58 6 48 32Z', silver),
  stove: barrel('#94755c') + dot(32, 38, 12, red) + dot(32, 42, 6, gold),
  forge:
    mark('M8 55L12 22 23 7H43L54 23 58 55Z', '#a45032') +
    mark('M16 55V39Q32 15 48 39V55Z', dark) +
    mark('M23 53 24 42 30 45 35 32 42 53Z', gold),
  saw:
    mark('M7 49 44 6 58 16 44 42 37 39 30 49 23 45 17 55Z', silver) +
    mark('M6 42 20 50 14 59 3 51Z', wood),
  wind:
    mark('M26 31 17 59H45L35 32Z', wood) +
    [0, 90, 180, 270]
      .map((a) => '<g transform="rotate(' + a + ' 32 30)">' + mark('M32 30 18 8 32 3Z', white) + '</g>')
      .join('') +
    dot(32, 30, 5, red),
}
const drawn = new Map<string, string>()
export function art(id: string) {
  const key = lookup[id]?.art ?? id
  const seed = lookup[id]?.group === groups[8] && id !== 'treeSeed'
  const cacheKey = seed ? 'seed:' + key : key
  if (drawn.has(cacheKey)) return drawn.get(cacheKey)!
  let img: string
  if (key === 'floor' || key === 'storage') {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    ;(key === 'floor' ? floorPlan : storagePlan)(c.getContext('2d')!, 0, 22, 256)
    img = '<img alt="" src="' + c.toDataURL() + '">'
  } else if (set[key])
    img =
      '<svg aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" stroke="#452d20">' +
      set[key] +
      (seed
        ? '<g transform="translate(38 36) scale(.42)">' + bag(white) + dot(31, 33, 7, '#74a855') + '</g>'
        : '') +
      '</svg>'
  else if (iconUrl(key)) img = '<img alt="" src="' + iconUrl(key) + '">'
  else throw Error('Thiếu hình ' + key)
  const html = '<span class="art">' + img + '</span>'
  drawn.set(cacheKey, html)
  return html
}
