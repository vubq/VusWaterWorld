import type { Action, Setup, Snapshot } from '../game/types'
export function worldApi() {
  let id = localStorage.getItem('ocean.save')
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('')
    localStorage.setItem('ocean.save', id)
  }
  const url = '/api/world/' + id
  const load = async (): Promise<Setup> => {
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) throw Error('Không tải được hành trình')
    return res.json()
  }

  async function connect() {
    let setup: Setup | undefined
    for (let attempt = 0; attempt < 10 && !setup; attempt++) {
      try {
        setup = await load()
      } catch {
        await new Promise((r) => setTimeout(r, 750))
      }
    }
    if (!setup) throw Error('Không kết nối được máy chủ trò chơi.')

    return setup
  }
  async function submit(
    revision: number,
    action: Action,
  ): Promise<{ snapshot: Snapshot } | { rejected: string } | { conflict: true }> {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ revision, action }),
      signal: AbortSignal.timeout(6000),
    })

    if (res.status === 422) return { rejected: await res.text() }
    if (!res.ok) return { conflict: true }
    return { snapshot: await res.json() }
  }
  return { connect, load, submit }
}
export type WorldApi = ReturnType<typeof worldApi>
