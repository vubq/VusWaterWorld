export interface Person {
  job: number
  health: number
  hunger: number
  thirst: number
  xp: number[]
  progress: number
}
export type Tile = [number, number, number]
export interface Game {
  ticks: number
  stock: number[]
  people: Person[]
  buildings: Tile[]
  tech: boolean[]
  zone: number
  drift: number[]
  collected: number
  log: string[]
}
export interface Snapshot {
  game: Game
  revision: number
}
export interface Setup extends Snapshot {
  build: number[][]
  research: number[][]
  travel: number[]
}
export type Action =
  | { type: 'tick'; steps: number }
  | { type: 'collect'; slot: number }
  | { type: 'build'; kind: number; x: number; z: number }
  | { type: 'assign'; person: number; job: number }
  | { type: 'restart' }
  | { type: 'research'; tech: number }
  | { type: 'travel'; zone: number }
