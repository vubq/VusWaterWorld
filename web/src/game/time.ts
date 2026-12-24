import type { Game } from './types'
const startMinutes = 480
const elapsedMinutes = (game: Game) => startMinutes + game.ticks * 3
export const day = (game: Game) => 1 + Math.floor(elapsedMinutes(game) / 1440)
export const minuteOfDay = (game: Game) => elapsedMinutes(game) % 1440
