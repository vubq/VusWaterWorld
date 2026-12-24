import type { Action, Snapshot } from '../game/types'
import type { WorldApi } from './api'

interface Events {
  sync(snapshot: Snapshot, action?: Action): void
  stop(): void
  toast(message: string): void
}

// One writer per client. Advance the revision only after the server acknowledges a command.
export function session(api: WorldApi, initial: Snapshot, events: Events) {
  let revision = initial.revision
  let queue = Promise.resolve()
  function sync(snapshot: Snapshot, action?: Action) {
    revision = snapshot.revision
    events.sync(snapshot, action)
  }
  function send(action: Action) {
    queue = queue.then(async () => {
      try {
        const result = await api.submit(revision, action)
        if ('rejected' in result) return events.toast(result.rejected)
        if ('conflict' in result) {
          events.stop()
          events.toast('Ván chơi đã thay đổi hoặc bị gián đoạn. Đã tạm dừng.')
          sync(await api.load())
          return
        }
        sync(result.snapshot, action)
      } catch {
        events.stop()
        events.toast('Mất kết nối. Hãy kiểm tra máy chủ và tải lại trang.')
      }
    })
    return queue
  }
  return send
}
