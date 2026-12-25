import { PaperFrame } from './paperFrame'
import { woodFrame, tileFace, focus, ink, paper, oxide, text } from './paint'

/** Only a lost/conflicting session gets a button. A normal haul/progress cue never intercepts play. */
export function notice(f: PaperFrame, x: number, y: number, w: number) {
  const { s } = f
  if (!s.notice) return
  const retry = s.speed === 0 && /Mất kết nối|gián đoạn|tải lại trang/i.test(s.notice),
    h = retry ? 54 : 44,
    bw = 74
  if (retry) {
    f.hit('', 'Thông báo kết nối', x, y, w, h, false, 'shield')
    f.hit('retry', 'Tải lại game', x + w - bw - 4, y + 3, bw + 2, h - 6)
    if (f.frame.tabKeys && !f.frame.tabKeys.includes('retry')) f.frame.tabKeys.push('retry')
  }
  f.region('notice', { x, y, w, h }, [s.notice, retry, f.state('retry')], (c) => {
    woodFrame(c, 1, 1, w - 2, h - 2, 11, retry ? '#204a50' : paper)
    if (!retry) {
      text(c, s.notice, w / 2, h / 2 - 0.5, 13.5, ink, true, 'center', w - 22)
      return
    }
    const split = s.notice.indexOf('. '),
      first = split < 0 ? s.notice : s.notice.slice(0, split),
      second = split < 0 ? '' : s.notice.slice(split + 2)
    const tx = 13,
      tw = w - bw - 26
    text(c, first, tx, second ? 18 : 26, 13.5, '#fff9e8', true, 'left', tw)
    if (second) text(c, second, tx, 35, 11.5, '#d6e7da', false, 'left', tw)
    tileFace(c, w - bw - 4, 10, bw - 4, h - 21, { warm: true }, 8)
    text(c, 'Tải lại', w - bw / 2 - 6, h / 2 - 0.5, 14.5, oxide, true, 'center')
    focus(c, w - bw - 5, 8, bw - 1, h - 16, f.state('retry'))
  })
}
