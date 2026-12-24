export const compass = '<span class="art art-compass" id="needle" aria-hidden="true"></span>'

// In the painting the pointer faces northeast, with the pivot below the hanging loop.
export function turnCompass(angle: number) {
  const needle = document.getElementById('needle')
  if (needle) needle.style.transform = 'rotate(' + (angle - Math.PI / 4) + 'rad)'
}
