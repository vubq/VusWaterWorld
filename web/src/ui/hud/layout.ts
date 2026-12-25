import { Pause, Plus, Minus, RotateCw } from 'lucide'
import { btn } from '../components/button'
import { icon } from '../components/icons'
import { units } from '../../game/catalog'
import { art, resources } from '../assets/art'
import { compass } from '../assets/compass'
import { pages, navigation } from '../panels/pages'
export const layout = () => `
 <div id="site-labels"></div>
 <section class="time plank">
 <div id="sky"></div><div id="clock"></div>
 <div id="speed">${[0, 1, 2, 3].map((i) => btn('speed' + i, i ? 'Tốc độ ' + i + 'x' : 'Tạm dừng', i ? i + '×' : icon(Pause))).join('')}</div>
 </section>
 <section class="resources plank">${resources
   .slice(0, 5)
   .map((key, i) => btn('item' + i, units[i], art(key) + '<b></b>'))
   .join('')}</section>
 <aside>${btn('log', 'Nhật ký', art('log'), 'plank square')}${btn('settings', 'Cài đặt', art('settings'), 'plank square')}</aside>
 <button id="quest" data-key="goals" class="plank"></button>
 <section class="portraits"></section>
 <nav aria-label="Quản lý bè">${navigation
   .map(
     (k) =>
       `<button class="plank" data-key="${k}" aria-label="${pages[k][1]}">${art(pages[k][0])}</button>`,
   )
   .join('')}</nav>
 ${btn('reset', 'Đặt lại góc nhìn', compass, 'compass')}
 <section class="camera">${btn('rotate', 'Xoay bè', icon(RotateCw), 'plank square')}${btn('plus', 'Phóng to', icon(Plus), 'plank square')}${btn('minus', 'Thu nhỏ', icon(Minus), 'plank square')}</section>
 <div class="plank" id="placing" hidden></div>
 <section id="site-card" class="plank" aria-label="Công trường" hidden></section>
 <div id="toast" role="status" hidden></div>
 <div id="veil" hidden><article class="plank" role="dialog" aria-modal="true" aria-labelledby="title"></article></div>`
