const ticks = Array.from(
  { length: 32 },
  (_, i) => `<path transform="rotate(${i * 11.25} 50 50)" d="M50 14v${i % 4 ? 3 : 7}" />`,
).join('')

export const compass = `<svg aria-hidden="true" viewBox="0 0 100 100" fill="none"
  stroke="#503529" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="50" cy="50" r="47" fill="#c67b3c"/>
  <circle cx="50" cy="48" r="45" fill="#ffcb5f" stroke-width="2"/>
  <circle cx="50" cy="50" r="39" fill="#fff1c2"/>
  <path d="M11 35Q18 15 38 10M87 65q-5 12-18 19" stroke="#fff8ba"/>
  <g stroke="#956738" stroke-width="2">${ticks}</g>
  <circle cx="50" cy="50" r="22" fill="#91cdc0" stroke="#478688" stroke-width="2"/>
  <path d="M30 30l20 12 20-12-12 20 12 20-20-12-20 12 12-20Z" fill="#ffdf86" stroke="#996439" stroke-width="1.8"/>
  <path d="M17 50l33-8 33 8-33 8Z" fill="#fff7d7" stroke-width="2"/>
  <path d="M17 50h33v8Zm33-8v8h33Z" fill="#377d81" stroke="none"/>
  <g id="needle">
    <path d="M50 14l10 36-10 36-10-36Z" fill="#318194"/>
    <path d="M50 14l10 36H40Z" fill="#ef5633"/>
    <path d="M50 23v25h-8ZM50 77V52h8Z" stroke="none" fill="#fff8cc" opacity=".6"/>
    <circle cx="50" cy="50" r="6" fill="#ffd45c"/>
  </g>
</svg>`

export function turnCompass(angle: number) {
  const needle = document.getElementById('needle')
  if (needle) needle.style.transform = 'rotate(' + angle + 'rad)'
}
