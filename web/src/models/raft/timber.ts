import * as T from 'three'

// 16-strip power-of-two atlas (1024x2048):
//   0..10  sunny honey/pine deck plank strips (clean stylized hand-painted grain)
//   11..13 warm chestnut-oak flotation logs + concentric tree-ring cut ends
//   14     warm seasoned hardwood structural beam & cross-slats
//   15     twisted 3-ply straw-gold Manila hemp rope wrapping seamlessly along U
export const strip = 128
export const face = 88
export const length = 1024
export const height = 16 * strip

const plankTones = [
  '#dc9e60',
  '#e8b274',
  '#ce8c52',
  '#e2ad6f',
  '#d59659',
  '#c9864d',
  '#e4ab6c',
  '#d89d64',
  '#cb8950',
  '#eab67a',
  '#d29357',
]
const barkTones = ['#a46539', '#995c33', '#ae6e40']

let cachedMaterial: T.MeshStandardMaterial | undefined
let cachedIron: T.MeshStandardMaterial | undefined

export function ironMaterial() {
  return (cachedIron ??= new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.42,
    metalness: 0.42,
  }))
}

export function timberMaterial() {
  if (cachedMaterial) return cachedMaterial
  const material = new T.MeshStandardMaterial({
    map: timberMap(),
    roughness: 0.72,
    metalness: 0.02,
    vertexColors: true,
    flatShading: true,
  })
  material.customProgramCacheKey = () => 'raft-timber-v3'
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying float vTimberY;\nvoid main() {')
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
vTimberY = position.y;
#if defined( USE_INSTANCING ) && defined( USE_MAP )
  float rawStrip = ( 1.0 - vMapUv.y ) * 16.0;
  float stripIdx = floor( rawStrip );
  float stripLocal = rawStrip - stripIdx;
  vec2 cellId = floor( instanceMatrix[ 3 ].xz + 0.5 );
  vec2 orient = floor( vec2( instanceMatrix[ 0 ][ 0 ], instanceMatrix[ 0 ][ 2 ] ) + 0.5 );
  float seedBase = dot( cellId, vec2( 12.9898, 78.233 ) ) + dot( orient, vec2( 17.13, 31.71 ) ) + stripIdx * 43.17;
  float h1 = fract( sin( seedBase ) * 43758.5453 );
  float h2 = fract( sin( seedBase * 1.37 + 19.73 ) * 24634.6345 );
  if ( stripIdx < 10.5 ) {
    float targetPlank = floor( h1 * 11.0 );
    vMapUv.y = 1.0 - ( targetPlank + stripLocal ) / 16.0;
    vColor.rgb *= mix( vec3( 0.96, 0.94, 0.91 ), vec3( 1.05, 1.03, 0.99 ), h2 );
  } else if ( stripIdx < 13.5 ) {
    float targetLog = 11.0 + floor( h1 * 3.0 );
    vMapUv.y = 1.0 - ( targetLog + stripLocal ) / 16.0;
  }
#endif`,
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'varying float vTimberY;\nvoid main() {')
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
float dryness = smoothstep( -0.23, -0.045, vTimberY );
roughnessFactor = mix( 0.36, roughness, dryness );
diffuseColor.rgb *= mix( 0.90, 1.0, dryness );`,
      )
  }
  cachedMaterial = material
  return material
}

export function timberMap() {
  const sheet = document.createElement('canvas')
  sheet.width = length
  sheet.height = height
  const g = sheet.getContext('2d')!
  let seed = 9173
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function oval(x: number, y: number, rx: number, ry: number, color: string, rot = -0.05) {
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, rx, ry, rot, 0, 2 * Math.PI)
    g.fill()
  }

  // Rows 0..10: Clean hand-painted deck planks with soft broad ribbons.
  plankTones.forEach((tone, row) => {
    g.save()
    g.translate(0, row * strip)
    g.beginPath()
    g.rect(0, 0, length, strip)
    g.clip()
    g.fillStyle = tone
    g.fillRect(0, 0, length, strip)

    const hasKnot = row === 1 || row === 4 || row === 7 || row === 9
    const knotX = 210 + ((row * 167 + 89) % 620)
    const knotY = 28 + ((row * 23 + 9) % 32)
    const strength = hasKnot ? 0.58 : 0

    function grain(x: number, y: number) {
      const d = (x - knotX) / 88
      const offset = (y - knotY) / 22
      return (
        y +
        2.8 * Math.sin(x * 0.01 + row * 1.4 + y / 30) +
        strength * offset * 17 * Math.exp(-d * d - offset * offset)
      )
    }

    // Soft broad hand-painted wood ribbons (clean at both default & close zoom).
    for (let j = 0; j < 26; j++) {
      const from = random() * 1160 - 160
      const span = 180 + random() * 620
      const y = 4 + random() * (face - 8)
      const thick = 3.5 + random() * 7
      g.beginPath()
      for (let i = 0; i <= 16; i++) {
        const x = from + (span * i) / 16
        g.lineTo(x, grain(x, y))
      }
      for (let i = 16; i >= 0; i--) {
        const x = from + (span * i) / 16
        g.lineTo(x, grain(x, y) + thick * Math.sin((Math.PI * i) / 16))
      }
      g.fillStyle = random() < 0.48 ? '#fff4d23c' : '#7a3e1c28'
      g.fill()
    }

    // A few gentle sweeping grain lines to preserve warmth without chatter.
    for (let j = 0; j < 12; j++) {
      const from = random() * 1080 - 100
      const span = 140 + random() * 380
      const y = 8 + random() * (face - 16)
      g.beginPath()
      for (let i = 0; i <= 12; i++) {
        const x = from + (span * i) / 12
        g.lineTo(x, grain(x, y))
      }
      g.lineWidth = 1.1 + random() * 1.4
      g.strokeStyle = random() < 0.42 ? '#fff4d432' : '#753b1a26'
      g.stroke()
    }

    if (strength > 0) {
      g.save()
      g.translate(knotX, knotY)
      g.scale(strength, strength)
      oval(0, 1, 38, 9.5, '#92522938', row % 2 ? 0.06 : -0.04)
      oval(0, 0, 24, 7, '#8948227a')
      oval(-2, -1, 17, 5, '#d59358')
      oval(-4, 0, 10, 3.2, '#8b4d29')
      g.restore()
    }

    // Gentle sunlit center & warm-brown end shading (no harsh black cuts).
    const ends = g.createLinearGradient(0, 0, length, 0)
    ends.addColorStop(0, '#63331854')
    ends.addColorStop(0.12, '#8a4c260a')
    ends.addColorStop(0.5, '#fff5d618')
    ends.addColorStop(0.88, '#8a4c260a')
    ends.addColorStop(1, '#63331850')
    g.fillStyle = ends
    g.fillRect(0, 0, length, face)

    // Warm chamfer shoulder highlights and soft roasted-caramel edge AO.
    g.fillStyle = '#fff0c832'
    g.fillRect(0, 7, length, 5)
    g.fillRect(0, face - 12, length, 4)
    const edgeAo = g.createLinearGradient(0, 0, 0, face)
    edgeAo.addColorStop(0, '#63331890')
    edgeAo.addColorStop(0.1, '#7a401d0e')
    edgeAo.addColorStop(0.9, '#7a401d0a')
    edgeAo.addColorStop(1, '#63331890')
    g.fillStyle = edgeAo
    g.fillRect(0, 0, length, face)

    // Side & end cross-grain area [face..strip] kept warm & clean.
    g.fillStyle = tone
    g.fillRect(0, face, length, strip - face)
    g.fillStyle = '#6e3b1d66'
    g.fillRect(0, face, length, strip - face)
    g.save()
    g.beginPath()
    g.rect(0, face, 220, strip - face)
    g.clip()
    g.translate(65 + random() * 90, strip + 10)
    g.scale(1, 0.36)
    for (let i = 0; i < 8; i++) {
      g.beginPath()
      g.ellipse(0, 0, 18 + i * 18, 18 + i * 15, 0, Math.PI, Math.PI * 2)
      g.lineWidth = 1.5
      g.strokeStyle = i % 2 ? '#6d391c66' : '#f7d79a50'
      g.stroke()
    }
    g.restore()
    for (let i = 0; i < 14; i++) {
      const x = 228 + random() * 780
      const y = face + 4 + random() * (strip - face - 8)
      g.fillStyle = i % 2 ? '#e3ab6d3a' : '#5e311640'
      g.fillRect(x, y, 70 + random() * 240, 2 + random() * 2.5)
    }
    g.restore()
  })

  // Rows 11..13: Clean warm chestnut-oak flotation logs with smooth longitudinal bark lines.
  barkTones.forEach((tone, idx) => {
    const row = 11 + idx
    g.save()
    g.translate(0, row * strip)
    g.beginPath()
    g.rect(0, 0, length, strip)
    g.clip()
    g.fillStyle = tone
    g.fillRect(0, 0, length, strip)

    // Smooth sunlit wood highlight bands & subtle warm bark lines.
    for (let i = 0; i < 18; i++) {
      const x = random() * length - 40
      const y = 4 + random() * (face - 12)
      g.fillStyle = '#c98b5538'
      g.fillRect(x, y, 120 + random() * 260, 4 + random() * 7)
    }
    for (let i = 0; i < 20; i++) {
      const x = random() * length - 60
      const y = 3 + random() * (face - 8)
      g.fillStyle = '#5e31184c'
      g.fillRect(x, y, 110 + random() * 290, 2.5 + random() * 4.5)
    }

    // Cut-end target region [face..strip], center (130, face + 20), rx=108, ry=17.
    g.fillStyle = '#734123'
    g.fillRect(0, face, length, strip - face)
    for (let i = 0; i < 18; i++) {
      g.fillStyle = i % 2 ? '#9c623844' : '#5c311844'
      g.fillRect(
        264 + random() * 750,
        face + random() * (strip - face),
        60 + random() * 190,
        2 + random() * 3,
      )
    }
    g.save()
    g.beginPath()
    g.rect(0, face, 260, strip - face)
    g.clip()
    const cx = 130
    const cy = face + 20
    oval(cx, cy, 108, 17, '#734123', 0)
    oval(cx, cy, 98, 15.4, '#f2ca8c', 0)
    oval(cx, cy, 78, 12.2, '#cd8c50', 0)
    for (let i = 1; i <= 6; i++) {
      const f = i / 7
      g.beginPath()
      g.ellipse(cx, cy, 98 * f, 15.4 * f, 0, 0, Math.PI * 2)
      g.lineWidth = i % 2 ? 1.4 : 1.0
      g.strokeStyle = i % 2 ? '#7b43229e' : '#a8673784'
      g.stroke()
    }
    oval(cx, cy, 8, 2, '#69381c', 0)
    g.restore()
    g.restore()
  })

  // Row 14: Warm seasoned hardwood structural beams & under-deck cross-slats.
  {
    const row = 14
    g.save()
    g.translate(0, row * strip)
    g.beginPath()
    g.rect(0, 0, length, strip)
    g.clip()
    g.fillStyle = '#8a522d'
    g.fillRect(0, 0, length, strip)
    for (let j = 0; j < 24; j++) {
      const x = random() * 1120 - 100
      const y = random() * face
      g.fillStyle = j % 2 ? '#b678473c' : '#572d143c'
      g.fillRect(x, y, 180 + random() * 480, 3 + random() * 5)
    }
    g.fillStyle = '#e5b27428'
    g.fillRect(0, 8, length, 5)
    g.fillRect(0, face - 13, length, 4)
    const edgeAo = g.createLinearGradient(0, 0, 0, face)
    edgeAo.addColorStop(0, '#4f271080')
    edgeAo.addColorStop(0.12, '#5c311600')
    edgeAo.addColorStop(0.88, '#5c311600')
    edgeAo.addColorStop(1, '#4f271080')
    g.fillStyle = edgeAo
    g.fillRect(0, 0, length, face)
    g.fillStyle = '#683a1e'
    g.fillRect(0, face, length, strip - face)
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? '#9c643b44' : '#4a250e4c'
      g.fillRect(
        random() * length,
        face + 4 + random() * (strip - face - 8),
        32 + random() * 140,
        2 + random() * 2.5,
      )
    }
    g.restore()
  }

  // Row 15: Warm straw-gold twisted 3-ply Manila hemp rope, period 64px along X.
  {
    const row = 15
    const period = 64
    g.save()
    g.translate(0, row * strip)
    g.beginPath()
    g.rect(0, 0, length, strip)
    g.clip()
    g.fillStyle = '#d69c52'
    g.fillRect(0, 0, length, strip)
    for (let x0 = -strip * 2; x0 < length + strip * 2; x0 += period) {
      const bands: [number, number, string][] = [
        [0, 11, '#6e3f18'],
        [11, 26, '#c2853c'],
        [26, 48, '#f2cc84'],
        [48, 64, '#d19549'],
      ]
      for (const [a, b, color] of bands) {
        g.fillStyle = color
        g.beginPath()
        g.moveTo(x0 + a, 0)
        g.lineTo(x0 + b, 0)
        g.lineTo(x0 + b + strip, strip)
        g.lineTo(x0 + a + strip, strip)
        g.closePath()
        g.fill()
      }
      for (let f = 15; f < 60; f += 8) {
        g.strokeStyle = f > 25 && f < 46 ? '#fff0c44a' : '#73411842'
        g.lineWidth = 1.4
        g.beginPath()
        g.moveTo(x0 + f, 0)
        g.lineTo(x0 + f + strip, strip)
        g.stroke()
      }
    }
    for (let i = 0; i < 60; i++) {
      const x = random() * length
      const y = random() * strip
      g.strokeStyle = i % 3 ? '#f7dfa840' : '#6c3c1642'
      g.lineWidth = 1.2
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + 9, y + 9)
      g.stroke()
    }
    g.restore()
  }

  const texture = new T.CanvasTexture(sheet)
  texture.colorSpace = T.SRGBColorSpace
  texture.wrapS = T.RepeatWrapping
  texture.anisotropy = 8
  return texture
}
