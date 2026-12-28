import { hairToneList, nauticalShirts, skinToneList } from '../../game/crew'
import type { Look } from '../../game/types'

export const hairstyles = {
  male: ['sweep', 'crop', 'quiff', 'curls', 'knot', 'part'],
  female: ['bun', 'bob', 'pony', 'braid', 'waves', 'pixie'],
} as const
export const beards = ['none', 'stache', 'goatee', 'trim', 'full'] as const
export const faces = ['bright', 'gentle', 'bold', 'calm', 'merry', 'keen'] as const
export const builds = ['slim', 'balanced', 'athletic', 'broad'] as const
export type Appearance = {
  skin: string
  hair: string
  shirt: string
  face: (typeof faces)[number]
  build: (typeof builds)[number]
  height?: number
} & (
  | {
      sex: 'male'
      style: (typeof hairstyles.male)[number]
      beard: (typeof beards)[number]
    }
  | {
      sex: 'female'
      style: (typeof hairstyles.female)[number]
    }
)

export function decodeLook(look: Look): Appearance {
  const skin = skinToneList[look.skin % skinToneList.length]
  const hair = hairToneList[look.hair % hairToneList.length]
  const shirt = nauticalShirts[look.shirt % nauticalShirts.length]
  const face = faces[look.face % faces.length]
  const build = builds[look.build % builds.length]
  if (look.sex === 1) {
    return {
      sex: 'female',
      skin,
      hair,
      shirt,
      face,
      build,
      style: hairstyles.female[look.style % hairstyles.female.length],
    }
  }
  return {
    sex: 'male',
    skin,
    hair,
    shirt,
    face,
    build,
    style: hairstyles.male[look.style % hairstyles.male.length],
    beard: beards[look.beard % beards.length],
  }
}

export type { Outfit } from './wardrobe/catalog'

// Half-widths in bind space. Arm, calf and hand thickness vary independently.
// Athletic gains definition at the shoulder. Only broad has bulky limbs and waist.
const frames = {
  male: {
    slim: {
      shoulder: 0.107,
      waist: 0.092,
      hip: 0.108,
      upper: 0.702,
      calf: 0.79,
      hand: 0.89,
      drop: 0.023,
      depth: 0.84,
    },
    balanced: {
      shoulder: 0.122,
      waist: 0.105,
      hip: 0.122,
      upper: 0.796,
      calf: 0.905,
      hand: 0.94,
      drop: 0.021,
      depth: 0.91,
    },
    athletic: {
      shoulder: 0.137,
      waist: 0.106,
      hip: 0.127,
      upper: 0.91,
      calf: 0.98,
      hand: 0.98,
      drop: 0.019,
      depth: 0.95,
    },
    broad: {
      shoulder: 0.163,
      waist: 0.134,
      hip: 0.145,
      upper: 1.077,
      calf: 1.14,
      hand: 1,
      drop: 0.014,
      depth: 1,
    },
  },
  female: {
    slim: {
      shoulder: 0.093,
      waist: 0.078,
      hip: 0.11,
      upper: 0.649,
      calf: 0.75,
      hand: 0.86,
      drop: 0.026,
      depth: 0.82,
    },
    balanced: {
      shoulder: 0.104,
      waist: 0.088,
      hip: 0.125,
      upper: 0.726,
      calf: 0.844,
      hand: 0.91,
      drop: 0.025,
      depth: 0.88,
    },
    athletic: {
      shoulder: 0.118,
      waist: 0.092,
      hip: 0.128,
      upper: 0.827,
      calf: 0.927,
      hand: 0.95,
      drop: 0.022,
      depth: 0.93,
    },
    broad: {
      shoulder: 0.138,
      waist: 0.114,
      hip: 0.153,
      upper: 0.997,
      calf: 1.076,
      hand: 1,
      drop: 0.016,
      depth: 1,
    },
  },
}

export function proportions(a: Appearance) {
  const frame = frames[a.sex][a.build]
  const { shoulder, upper, hip } = frame
  const arm = shoulder + 0.025 * upper
  // Leave room for the shorts when the palm hangs beside the hip.
  const wrist = Math.max(arm + 0.02, hip * 1.115 + 0.038 * frame.hand)
  return {
    ...frame,
    female: a.sex === 'female',
    arm,
    wrist,
    elbow: arm + (wrist - arm) * 0.58,
    forearm: (frame.hand + upper * 4) / 5,
    foot: Math.min(1, 0.5 + frame.calf * 0.5),
    leg: hip * 0.525,
    height: Math.min(1.075, Math.max(0.93, a.height ?? 1)),
  }
}
export type Shape = ReturnType<typeof proportions>
