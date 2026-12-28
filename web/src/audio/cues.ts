import type { Action } from '../game/types'

// Only committed, player-driven actions produce a cue.
const cues = {
  produce: 'assignment',
  assign_production: 'assignment',
  pause_production: 'assignment',
  cancel_production: 'assignment',
  target: 'salvage',
  build: 'construction',
  build_turned: 'construction',
  refit: 'construction',
  recall: 'assignment',
  job_priority: 'assignment',
  collection: 'assignment',
  preference: 'assignment',
  shift: 'assignment',
  teach: 'assignment',
  learn: 'assignment',
  equip: 'assignment',
  priority: 'assignment',

  staff: 'assignment',
  cancel_build: 'assignment',
  research: 'discovery',
  recruit_castaway: 'discovery',
  dismiss_castaway: 'assignment',
  restart: 'newJourney',
} as const satisfies Record<Exclude<Action['type'], 'tick'>, string>
export type Cue = (typeof cues)[keyof typeof cues]
export function actionAudio(play?: (cue: Cue) => void) {
  return (action: Action) => {
    if (action.type !== 'tick') play?.(cues[action.type])
  }
}
