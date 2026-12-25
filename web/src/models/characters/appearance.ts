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

export type { Outfit } from './wardrobe/catalog'

// Half-widths in bind space. Arm, calf and hand thickness vary independently.
// Athletic gains definition at the shoulder. Only broad has bulky limbs and waist.
const frames = {
  male: {
    slim: {
      shoulder: 0.106,
      waist: 0.092,
      hip: 0.108,
      upper: 0.697,
      calf: 0.77,
      hand: 0.89,
      drop: 0.023,
      depth: 0.84,
    },
    balanced: {
      shoulder: 0.119,
      waist: 0.105,
      hip: 0.12,
      upper: 0.785,
      calf: 0.88,
      hand: 0.94,
      drop: 0.021,
      depth: 0.91,
    },
    athletic: {
      shoulder: 0.131,
      waist: 0.106,
      hip: 0.127,
      upper: 0.875,
      calf: 0.957,
      hand: 0.98,
      drop: 0.019,
      depth: 0.95,
    },
    broad: {
      shoulder: 0.164,
      waist: 0.134,
      hip: 0.141,
      upper: 1.095,
      calf: 1.16,
      hand: 1,
      drop: 0.014,
      depth: 1,
    },
  },
  female: {
    slim: {
      shoulder: 0.092,
      waist: 0.078,
      hip: 0.108,
      upper: 0.644,
      calf: 0.733,
      hand: 0.86,
      drop: 0.026,
      depth: 0.82,
    },
    balanced: {
      shoulder: 0.102,
      waist: 0.088,
      hip: 0.121,
      upper: 0.718,
      calf: 0.817,
      hand: 0.91,
      drop: 0.025,
      depth: 0.88,
    },
    athletic: {
      shoulder: 0.113,
      waist: 0.092,
      hip: 0.127,
      upper: 0.803,
      calf: 0.9,
      hand: 0.95,
      drop: 0.022,
      depth: 0.93,
    },
    broad: {
      shoulder: 0.137,
      waist: 0.114,
      hip: 0.149,
      upper: 1.005,
      calf: 1.067,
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
