import { iconUrl } from './art'

// The small charts share a shoreline, a dotted trail and the same symbols as the HUD.
function prop(name: string, x: number, y: number, size: number, angle = 0) {
  return `<image href="${iconUrl(name)}" x="${x}" y="${y}" width="${size}" height="${size}"
    transform="rotate(${angle} ${x + size / 2} ${y + size / 2})"/>`
}

const planks = `<path d="m38 64 64-16 51 13-2 12-62 11-51-11Z" fill="#b56736"/>
  <path d="m38 64 64-16 51 13-64 13Z" fill="#f5bb66"/>
  <path d="m89 74v9m-29-15 64-14m-49 18 65-14" fill="none" stroke-width="1.7"/>`

const boat = `<path d="M62 58q34 7 75-5l-12 22-46 2Z" fill="#bd6635"/>
  <path d="M68 63q23 7 64-4" stroke="#ffcf69" fill="none" stroke-width="4"/>
  <path d="M96 59V9l25 6-25 6" fill="#e04729"/>
  <path d="M90 22Q79 43 53 51l37 5Z" fill="#fff6ce"/>
  <path d="M102 24q22 9 26 25l-26 5Z" fill="#ffce52"/>`

const journal = `<path d="m49 31 40 3 42-10 9 46-43 11-50-4Z" fill="#a95130"/>
  <path d="m53 24q25-4 40 6 12-10 34-11l9 44q-27 1-40 13-20-10-45-5Z" fill="#fff3c5"/>
  <path d="m93 30 3 45m-34-39 20 2m-21 7 24 2m-24 7 17 1m25-18 13-6m-12 16 17-7" stroke="#b6783e" fill="none"/>
  <path d="M112 63Q118 19 156 10l-7 18-12 5 7 1-9 13-11 2 4 3Z" fill="#69c4b5"/>
  <path d="M107 71q14-27 35-47" fill="none"/>`

const scenes: Record<string, string> = {
  build: planks + prop('wood', 40, 22, 55, 13) + prop('build', 78, 6, 69),
  bag: planks + prop('bag', 56, 7, 72) + prop('rope', 114, 41, 43) + prop('food', 30, 40, 38),
  team:
    prop('team', 47, 6, 80) +
    `<path d="M43 62q46 12 93-6l-16 22-60 2Z" fill="#b56235"/>
    <path d="M49 66q40 10 82-5" fill="none" stroke="#ffcf69" stroke-width="4"/>`,
  science:
    planks + prop('log', 37, 30, 47, -18) + prop('science', 68, 4, 73) + prop('water', 124, 41, 32),
  map: boat,
  goals: prop('map', 41, 9, 75, -12) + prop('star', 101, 19, 57, 14),
  settings: prop('settings', 39, 5, 72, -12) + prop('settings', 105, 37, 47, 19),
  log: journal,
}

export function sceneArt(scene: string) {
  return `<svg class="scene-art scene-art-${scene}" aria-hidden="true" viewBox="0 0 192 96"
    fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7" stroke="#5b3b2b">
    <path d="M12 61Q4 27 50 21L123 13Q181 14 179 52T107 83L43 79Q16 79 12 61Z" fill="#9adac9" stroke="none"/>
    <path d="M11 53Q49 43 97 48T179 44Q188 81 107 85L43 80Q10 80 11 53" fill="#53a8a5" stroke="none"/>
    <path d="M15 35h160M23 70h146M36 25v51m28-55v59m28-60v62m28-65v65m28-64v60"
       stroke="#edfad8" opacity=".4" stroke-width="1.3"/>
    <path d="M6 55Q37 12 90 49T184 35" stroke="#fff2b2" stroke-dasharray="3 6"/>
    <circle cx="148" cy="29" r="12" fill="#ffd45c" stroke="#fff2b2"/>
    <path d="M20 23q6-2 10 4 2-7 9-7m-2-8q5 0 8 4 2-5 8-6" stroke="#396065"/>
    <ellipse cx="97" cy="69" rx="54" ry="9" fill="#337e80" stroke="none"/>
    ${scenes[scene]}
    <path d="M18 65q5 4 10 0t10 0m9 12q6 5 12 0t12 0 12 0m39 0q6-5 12 0t12 0 12 0m-4-18q5 4 10 0t10 0" stroke="#dcffeb"/>
  </svg>`
}
