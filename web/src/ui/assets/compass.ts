export const compass = `<svg viewBox="0 0 100 100">
<circle cx="50" cy="50" r="46" fill="#ffe9b8" stroke="#28394a" stroke-width="4"/>
<circle cx="50" cy="50" r="40" fill="#fff5da" stroke="#ca9055" stroke-width="3"/>
${Array.from({ length: 32 }, (_, i) => `<path transform="rotate(${11.25 * i} 50 50)" d="M50 13v${i % 4 ? 4 : 7}" stroke="#795741" stroke-width="2"/>`).join('')}
<path d="M50 23 56 44 78 50 56 56 50 77 44 56 22 50 44 44Z" fill="#cc9354"/>
<g id="needle" stroke="#3a3240" stroke-linejoin="round" stroke-width="2.5"><path d="M50 20 60 50 50 80 40 50Z" fill="#45748d"/><path d="M50 20 60 50H40Z" fill="#f15538"/><circle cx="50" cy="50" r="5" fill="#fff4c4"/></g></svg>`

export function turnCompass(angle: number) {
  const needle = document.getElementById('needle')
  if (needle) needle.style.transform = 'rotate(' + angle + 'rad)'
}
