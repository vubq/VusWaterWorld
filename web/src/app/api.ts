import type { Action, Setup, Snapshot } from '../game/types'

export interface Identity {
  account: number
  binding: string
}

async function auth(path: string, body?: object, binding?: string): Promise<Identity | null> {
  const res = await fetch('/api/' + path, {
    method: body ? 'POST' : 'GET',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(binding ? { 'X-VWW-Session': binding } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 401 && path === 'login') throw Error('Mã không đúng hoặc đã bị khóa')
  if (res.status === 429) throw Error('Thử lại sau một phút')
  if (!res.ok) throw Error('Chưa thể kết nối. Thử lại nhé!')
  return res.json()
}

export const accounts = {
  current: () => auth('session'),
  login: (code: string) => auth('login', { code }),
  logout: (binding: string) => auth('logout', {}, binding),
}

export function worldApi(binding: string) {
  const url = '/api/world'
  const headers = { 'X-VWW-Session': binding, 'Content-Type': 'application/json' }
  const load = async (): Promise<Setup> => {
    const res = await fetch(url, { headers, cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (res.status === 401) location.reload()
    if (!res.ok) throw Error('Không tải được hành trình')
    return res.json()
  }

  async function submit(
    revision: number,
    action: Action,
  ): Promise<{ snapshot: Snapshot } | { rejected: string } | { conflict: true }> {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ revision, action }),
      signal: AbortSignal.timeout(6000),
    })
    if (res.status === 401) {
      location.reload()
      return { rejected: 'Phiên đã thay đổi' }
    }
    if (res.status === 422) return { rejected: await res.text() }
    if (!res.ok) return { conflict: true }
    return { snapshot: await res.json() }
  }
  return { load, submit }
}
export type WorldApi = ReturnType<typeof worldApi>
