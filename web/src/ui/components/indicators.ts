import { art, resources } from '../assets/art'
export const stock = (amount: number[]) =>
  amount.map((a, i) => (a ? `<span class="price">${art(resources[i])}${a}</span>` : '')).join('')
export const bar = (value: number) =>
  `<span class="bar"><i style="width:${value}%;background:${value < 25 ? '#ee5939' : value < 50 ? '#f6ad37' : '#60cb66'}"></i></span>`
