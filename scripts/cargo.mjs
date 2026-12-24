// Some packaged development environments ship a read-only Cargo cache.
import { accessSync, constants } from 'node:fs'
import { homedir } from 'node:os'
import { resolve } from 'node:path'
import { spawn } from 'node:child_process'
if (!process.env.CARGO_HOME) {
  try {
    accessSync(
      resolve(homedir(), '.cargo/registry/cache/index.crates.io-1949cf8c6b5b557f'),
      constants.W_OK,
    )
  } catch (e) {
    if (e.code === 'EACCES') process.env.CARGO_HOME = resolve('.cargo-local')
  }
}
const cargo = spawn('cargo', process.argv.slice(2), { stdio: 'inherit' })
cargo.on('exit', (code) => process.exit(code ?? 1))
