import { readdir, readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
const assets = 'web/dist/assets'
for (const file of await readdir(assets)) {
  if (!/\.(js|css)$/.test(file)) continue
  const path = assets + '/' + file
  await writeFile(path + '.gz', gzipSync(await readFile(path), { level: 9 }))
}
