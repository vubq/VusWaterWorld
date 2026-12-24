import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { parseSync } from 'vite'

// Import direction between client modules, including type-only imports.
const dependencies = {
  game: [],
  app: ['game'],
  audio: ['game'],
  ui: ['game'],
  render: [],
  terrain: ['render'],
  vfx: ['render'],
  input: ['render'],
  models: ['game', 'render'],
  scene: ['game', 'render', 'input', 'models', 'terrain', 'vfx'],
}
const root = process.argv[2] ?? 'web/src'
const errors = []
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith('.ts') || file === 'main.ts') continue
  const layer = file.split(sep)[0]
  const source = readFileSync(join(root, file), 'utf8')
  const { module } = parseSync(file, source)
  const imports = [
    ...module.staticImports.map((item) => item.moduleRequest.value),
    ...module.staticExports.flatMap((item) => item.entries.map((e) => e.moduleRequest?.value)),
    ...module.dynamicImports.map(({ moduleRequest: r }) => source.slice(r.start + 1, r.end - 1)),
  ]
  for (const specifier of imports) {
    if (!specifier) continue
    if (
      file === join('models', 'library', 'bindings.ts') &&
      /^\.\.\/\.\.\/\.\.\/assets\/models\/[\w/-]+\.glb\?url&no-inline$/.test(specifier)
    )
      continue
    const target = specifier.startsWith('.')
      ? join(dirname(file), specifier).split(sep)[0]
      : specifier.split('/')[0]
    if (target === layer || dependencies[layer]?.includes(target)) continue
    if (target === 'three' && ['render', 'terrain', 'models', 'vfx', 'input', 'scene'].includes(layer))
      continue
    if (target === 'lucide' && layer === 'ui') continue
    errors.push(file + ' → ' + specifier)
  }
}
if (errors.length) throw Error('Unexpected module dependencies:\n' + errors.join('\n'))
