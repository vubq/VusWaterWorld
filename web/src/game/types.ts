export interface Look {
  sex: number
  skin: number
  hair: number
  style: number
  face: number
  beard: number
  build: number
  shirt: number
}
export interface Castaway {
  id: number
  kind: number
  x: number
  z: number
  speed: number
  dismissed: boolean
  name: string
  rank: number
  job: number
  secondary: number
  xp: number
  secondary_xp: number
  trait_id: number
  traits: number[]
  look: Look
  health: number
  hunger: number
  thirst: number
  fatigue: number
  mood: number
}
export interface Person {
  id: number
  name?: string
  rank?: number
  trait_id?: number
  look?: Look | null
  job: number
  priorities: number[]
  cold: number
  injury: number
  recovering: boolean
  pos: [number, number]
  water: [number, number]
  target: number | null
  packages: number
  net_haul: boolean
  returning: boolean
  swimming: boolean
  resting: boolean
  sleeping_in?: Cell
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
  parcel: number
  id: number
  x: number
  z: number
  speed: number
  priority: number
  goods: number[]
  equipment: number | null
}
export type Tile = [number, number, number]
export type Cell = [number, number]
export type Alter = 'move' | 'upgrade' | 'dismantle'
export interface Site {
  turned: boolean
  change?: { mode: Alter; from: Cell; carrying: boolean; delivered: boolean; refund: number[] } | null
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
export interface Recipe {
  station: number
  skill: number
  item: number
  input: number | null
  unit: number | null
  byproduct: number | null
  batch: number
  work: number
}
export interface Production {
  x: number
  z: number
  recipe: Recipe
  quantity: number
  completed: number
  assigned: number | null
  worker: number | null
  delivery: number | null
  paused: boolean
  loaded: boolean
  supplied: number[]
  tray: number
  work: number
}
export interface Game {
  scoops: { x: number; z: number; worker: number | null; items: { item: number; work: number }[] }[]
  production: Production[]
  collection: CollectionRule[]
  sites: Site[]
  ticks: number
  stock: number[]
  people: Person[]
  buildings: Tile[]
  turned: Cell[]
  racks: Cell[]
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
  castaway?: Castaway | null
  castaway_next?: number
  castaway_serial?: number
  castaway_pity?: number
  collected: number
  log: string[]
}
export interface Approach {
  at: number
  slot: number
  id: number
  item: number | null
  parcel: number
  x: number
  z: number
  dx: number
  dz: number
}
export interface Snapshot {
  approaches?: Approach[]
  game: Game
  revision: number
}
export interface Setup extends Snapshot {
  review: boolean
  professions: { id: number; name: string; icon: string; talents: string[]; benefits: string[] }[]
  recipes: Recipe[]
  buildable: number[]
  rack_cost: number[]
  build: number[][]
  research: number[][]
  drift_items: number[][]
}
export type Action =
  | { type: 'produce'; x: number; z: number; item: number; quantity: number; person: number | null }
  | { type: 'assign_production'; x: number; z: number; person: number | null }
  | { type: 'pause_production'; x: number; z: number; paused: boolean }
  | { type: 'cancel_production'; x: number; z: number }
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
  | { type: 'refit'; kind: number; x: number; z: number; mode: Alter; to?: Cell; turned?: boolean }
  | { type: 'build' | 'build_turned'; kind: number; x: number; z: number }
  | { type: 'staff'; x: number; z: number; person: number | null }
  | { type: 'cancel_build'; x: number; z: number }
  | { type: 'restart' }
  | { type: 'research'; tech: number }
  | { type: 'recruit_castaway'; id: number }
  | { type: 'dismiss_castaway'; id: number }
