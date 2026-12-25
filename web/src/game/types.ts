export interface Person {
  job: number
  health: number
  hunger: number
  thirst: number
  xp: number[]
  progress: number
}
export type Tile = [number, number, number]
export interface Site {
  kind: number
  x: number
  z: number
  worker: number | null
  work: number
  total: number
  cost: number[]
  spent: number[]
  route: [number, number][]
  arrival: number
}
export interface Game {
  sites: Site[]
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
  | { type: 'staff'; x: number; z: number; person: number | null }
  | { type: 'cancel_build'; x: number; z: number }
  | { type: 'assign'; person: number; job: number }
  | { type: 'restart' }
  | { type: 'research'; tech: number }
  | { type: 'travel'; zone: number }
