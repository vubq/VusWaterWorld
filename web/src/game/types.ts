export interface Person {
  id: number
  job: number
  priorities: number[]
  cold: number
  injury: number
  recovering: boolean
  pos: [number, number]
  water: [number, number]
  target: number | null
  packages: number
  returning: boolean
  swimming: boolean
  resting: boolean
  reason: string
  stamina: number
  mood: number
  fatigue: number
  working: boolean
  shift: number
  gear: (number | null)[]
  cargo: number[]
  haul: number | null
  found: number | null
  meals: number
  bottles: number
  empty: number
  trust: number[]
  traits: number[]
  memory: string
  mentor: number | null
  branches: number[]
  health: number
  hunger: number
  thirst: number
  xp: number[]
  progress: number
}
export interface Gear {
  id: number
  kind: number
  owner: number | null
  durability: number
  pinned: boolean
}
export interface CargoFloat {
  id: number
  x: number
  z: number
  speed: number
  priority: number
  goods: number[]
  equipment: number | null
}
export type Tile = [number, number, number]
export interface Site {
  kind: number
  x: number
  z: number
  worker: number | null
  assigned: number | null
  supplied: number[]
  priority: number
  work: number
  total: number
  cost: number[]
  spent: number[]
  route: [number, number][]
  arrival: number
}
export type CollectionRule =
  { mode: 'auto' | 'stop' | 'always' } | { mode: 'reserve' | 'limit'; amount: number }
export interface Game {
  collection: CollectionRule[]
  sites: Site[]
  ticks: number
  stock: number[]
  people: Person[]
  buildings: Tile[]
  tech: boolean[]
  zone: number
  voyage: {
    previous: number
    next: number
    elapsed: number
    duration: number
    state: number
  }
  drift_seed: number
  drift: number[]
  extra: number[]
  gear: Gear[]
  objects: CargoFloat[]
  drops: [number, number, number[]][]
  collected: number
  log: string[]
}
export interface Snapshot {
  game: Game
  revision: number
}
export interface Setup extends Snapshot {
  professions: { id: number; name: string; icon: string; talents: string[]; benefits: string[] }[]
  buildable: number[]
  build: number[][]
  research: number[][]
  drift_items: number[][]
}
export type Action =
  | { type: 'tick'; steps: number }
  | { type: 'target'; slot: number; id: number; mode: number }
  | { type: 'recall'; person: number }
  | { type: 'job_priority'; person: number; skill: number; level: number }
  | { type: 'collection'; item: number; rule: CollectionRule }
  | { type: 'preference'; person: number; skill: number }
  | { type: 'shift'; person: number; shift: number }
  | { type: 'teach'; person: number; mentor: number | null }
  | { type: 'learn'; person: number; skill: number; branch: number }
  | { type: 'equip'; person: number; gear: number }
  | { type: 'priority'; x: number; z: number; priority: number }
  | { type: 'build'; kind: number; x: number; z: number }
  | { type: 'staff'; x: number; z: number; person: number | null }
  | { type: 'cancel_build'; x: number; z: number }
  | { type: 'restart' }
  | { type: 'research'; tech: number }
