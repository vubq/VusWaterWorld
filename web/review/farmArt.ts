// Shared 64-unit drawing space and ink outline with the rest of the notebook.
const ink = '#472e24',
  tan = '#e7a353',
  wood = '#ae6234',
  light = '#ffdf92',
  dark = '#78452f',
  grass = '#65ae54',
  lime = '#a8d957',
  pine = '#287755',
  aqua = '#71cdd0',
  cream = '#fff6d5',
  berry = '#dc6851'
const path = (d: string, fill = 'none', width = 3, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const group = (drawing: string, x: number, y: number, s: number, angle = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s}) rotate(${angle} 32 32)">${drawing}</g>`
const sprout =
  path('M32 56V28M31 37 14 21M32 26 50 12', 'none', 5, pine) +
  path('M31 36Q6 39 5 14Q28 10 31 36Z', grass) +
  path('M32 28Q29 3 59 6Q56 29 32 28Z', lime)
const foliage = (c: string) =>
  path('M31 52Q12 56 5 39Q0 21 18 18Q20 3 35 4Q49 4 50 23Q64 24 59 41Q56 54 31 52Z', c) +
  path('M12 31Q15 24 22 25M28 14Q34 9 40 16', 'none', 4, lime)
const tree = (c: string) =>
  group(foliage(c), 1, 0, 0.97) +
  path('M22 59 28 48 27 42 18 33 29 37 33 23 36 36 47 30 36 43 37 52 43 59Z', wood)
const bulb = (c: string) =>
  path('M9 42Q5 29 20 24Q33 11 47 21Q65 31 53 45Q44 58 26 55Q13 56 9 42Z', c) +
  path('M18 35Q22 29 29 29', 'none', 4, light)
const coconut =
  dot(31, 33, 26, wood) +
  path('M10 20Q20 9 33 20Q47 34 43 49Q30 65 15 49Q3 37 10 20Z', tan) +
  dot(16, 27, 3, dark) +
  dot(25, 24, 3, dark) +
  dot(23, 34, 3, dark) +
  path('M36 13Q54 22 51 39', 'none', 3, tan)
const wheat =
  path('M30 60V19M30 54Q17 53 6 39Q25 39 30 54M30 54Q47 54 58 37Q39 39 30 54', grass) +
  [0, 12, 24]
    .map((y) => group(path('M30 25Q9 23 14 9Q27 9 30 25Q33 9 48 9Q48 23 30 25Z', light), 0, y, 1))
    .join('') +
  path('M30 18Q20 11 31 2Q42 12 30 18Z', tan)
const greens =
  path('M31 55Q5 49 4 26Q3 10 22 20Q32-7 45 15Q65 11 59 31Q52 53 31 55Z', grass) +
  path('M30 55Q8 40 14 27Q22 24 30 36Q46 14 50 34Q51 49 30 55Z', lime) +
  path('M31 54 32 34M31 49 21 39M33 48 43 34')
const carrot =
  group(sprout, 21, 0, 0.62, 22) +
  path('M7 56Q10 39 27 18Q45 17 49 35Q23 56 7 56Z', '#f48733') +
  path('M22 26 31 31M15 39 22 43M32 46 29 41')
const corn =
  path('M23 55Q1 32 29 10Q45-4 53 12Q61 39 23 55Z', '#ffc140') +
  path('M23 21 43 34M33 13 52 24M42 8 21 37M51 16 31 43', 'none', 2, wood) +
  path('M11 60Q7 47 6 20Q24 24 24 43Q37 28 56 30Q48 53 11 60Z', grass) +
  path('M17 55Q30 41 42 37')
const banana =
  path('M9 31Q33 45 39 8L49 5 51 17Q66 51 27 57Q12 59 4 39Z', '#ffcb43') +
  path('M7 37Q38 57 49 15M16 49Q40 60 52 29') +
  path('M37 6H49V14L40 15Z', grass)
const shoot =
  path('M9 52Q9 29 38 4Q47 17 54 50Q32 67 9 52Z', light) +
  path('M9 53Q24 33 48 25L55 51Q35 65 9 53Z', lime) +
  path('M15 32 37 47M26 19 42 30')
const bamboo =
  path('M14 58 20 7 31 8 24 59ZM36 59 33 4H45L48 58Z', lime) +
  path('M15 26H31M12 43H28M31 20H48M33 41H50') +
  path('M43 37Q42 21 60 23Q57 37 43 37Z', grass)
const cotton =
  group(sprout, 5, 21, 0.85) +
  path('M30 45Q12 50 8 36Q1 21 16 19Q19 3 33 4Q46 4 47 18Q66 21 56 38Q46 51 30 45Z', cream) +
  path('M23 21Q33 11 41 24M33 39Q24 35 26 30')
const palm =
  path('M16 59Q25 42 29 16L36 16Q37 43 28 59Z', tan) +
  path('M21 48 33 50M25 33 34 37') +
  path(
    'M31 20Q4 10 4 36L25 25Q15 32 16 43L32 25Q49 31 49 43Q57 31 43 22L60 29Q57 8 36 17Q26 0 11 7Z',
    grass,
  ) +
  dot(30, 24, 5, wood) +
  dot(38, 26, 5, tan)
const packet = (color: string, label: string) =>
  path('M16 55Q4 48 14 31L23 19 17 6 29 9 43 5 39 20Q66 51 46 57Q29 62 16 55Z', color) +
  path('M21 19H41M39 19 50 14', 'none', 4, dark) +
  group(label, 17, 23, 0.47)
const heap = (c: string) =>
  path('M4 47 12 32 22 30 26 20 38 19 53 34 61 49Q40 61 4 47Z', c) +
  path('M18 37l5 1M32 26l5 2M40 45l4-4', 'none', 3, light)
const tub = (c: string) =>
  path('M5 29 32 21 59 29 55 54 31 60 10 53Z', c) +
  path('M5 29 30 37 59 29 33 21Z', dark) +
  path('M31 37V60M14 39 25 43M38 48 52 44')
const pot = (v: string) => tub(tan) + group(v, 14, -1, 0.57)
const box = (c: string, v: string) =>
  path('M6 17 34 6 58 14 59 49 34 59 6 49Z', c) +
  path('M6 17 35 25 58 14 34 6Z', cream) +
  path('M35 25V58M41 31 52 27M41 41 52 37') +
  group(v, 8, 20, 0.4)
const valve =
  dot(32, 32, 23, berry) +
  dot(32, 32, 14, light) +
  path('M32 12V52M12 32H52', 'none', 6, dark) +
  dot(32, 32, 6, aqua)
const pipe = path('M10 53V15H52V31H25V53Z', grass) + path('M6 48H28V57H6ZM47 11H55V35H47Z', lime)
const latex =
  path('M32 4Q10 30 12 42Q16 62 34 60Q58 57 52 36Q48 23 32 4Z', cream) +
  path('M20 41Q19 49 29 52', 'none', 5, aqua)
const greenhouse =
  path('M4 56V24L21 7H47L60 25V56Z', '#a2e6df') +
  group(sprout, 11, 20, 0.62) +
  path('M4 26H60M36 55V25L21 7M34 8 48 25V55M10 55V38M4 56H60')
export const farmArt: Record<string, string> = {
  vegmeal:
    group(greens, 5, 0, 0.69) +
    group(carrot, 23, 0, 0.56) +
    path('M4 30H60Q54 60 32 59Q9 58 4 30Z', aqua) +
    path('M8 36H56M16 48H48', 'none', 3, cream),
  dryfruit: packet(light, banana),
  sprouts: group(sprout, -1, 16, 0.7) + group(sprout, 23, 2, 0.65),
  greens,
  carrot,
  corn,
  banana,
  wheat,
  cotton,
  palm,
  coconut,
  shoot,
  pipe,
  valve,
  latex,
  tree: tree(grass),
  hardTree: tree(pine),
  rubberTree: tree('#85b352') + group(latex, 34, 33, 0.46),
  potato: bulb('#cd8e48') + dot(38, 26, 2, dark) + dot(28, 44, 2, dark) + dot(44, 38, 2, dark),
  hemp: group(sprout, 0, 11, 0.86, -20) + group(sprout, 18, 1, 0.75, 18),
  herb: sprout + dot(32, 15, 9, '#ca91db') + dot(32, 15, 3, light),
  bambooFarm: bamboo,
  soil: heap(wood) + group(sprout, 18, -2, 0.44),
  salty: heap('#a08874') + dot(15, 28, 4, cream) + dot(33, 16, 5, cream),
  richsoil: packet(wood, sprout),
  compost: packet(grass, sprout),
  fertilizer: packet(aqua, greens),
  nutrient: packet('#6baccf', latex),
  treeSeed: packet(cream, tree(grass)),
  coir: heap(tan) + path('M10 44Q24 14 51 40M24 46 37 36'),
  sawdust: heap(light),
  tray: tub(tan),
  sproutTray: pot(sprout),
  plot: pot(greens),
  grove: pot(tree(grass)),
  nursery: pot(palm),
  floatingPot: pot(herbShape()) + path('M9 57H55', 'none', 6, aqua),
  rootmat: pot(bamboo),
  composter: tub(grass) + group(heap(wood), 10, -6, 0.72),
  irrigation: pipe + group(valve, 22, 20, 0.62),
  pump: box(aqua, valve),
  seal: dot(32, 32, 25, dark) + dot(32, 32, 14, cream),
  glasshouse: greenhouse,
  hydro: tub(aqua) + group(sprout, 16, 0, 0.58),
  seedstore: box(wood, sprout),
  pulp: coconut + dot(35, 34, 17, cream),
  hardwood: group(tree(pine), 2, 1, 0.72) + group(heap(wood), 15, 18, 0.75),
  rubberMature: tree(pine) + group(latex, 28, 23, 0.57),
  dryherb: packet(tan, greens),
  straw: group(wheat, 1, 0, 0.8, -25) + group(wheat, 12, 12, 0.8, 25),
  seedcase: box(cream, sprout),
  producebox: box(tan, carrot),
  gardenbox: box(grass, sprout),
  plantbox: box(tan, tree(grass)),
  coirbox: box(light, coconut),
  farmhold: box(pine, wheat),
}
function herbShape() {
  return group(sprout, 1, 1, 1, 24)
}
