import * as T from 'three'
import type { Tile } from '../../game/types'
import { deckLimit } from '../../game/placement.ts'

// One bit per occupied cell, with an empty row/column outside the build limit.
// Include custom floors: an adjoining GLB also shelters the edge from spray.
export function deckRows(tiles: Tile[]) {
  const center = deckLimit + 1
  const rows = new Int32Array(center * 2 + 1)
  for (let z = -2; z <= 2; z++) rows[center + z] = 31 << (center - 2)
  for (const [kind, x, z] of tiles) if (kind === 0) rows[z + center] |= 1 << (x + center)
  return rows
}

// The surface and cords share the same water stain. Evaluate distance to
// exposed sides on the vertices, then soften the tide mark with the wood grain.
export function weatheredTimber(base: T.Material, tiles: Tile[]) {
  const mat = base.clone()
  const rows = deckRows(tiles)
  mat.onBeforeCompile = (shader, renderer) => {
    base.onBeforeCompile(shader, renderer)
    shader.uniforms.deckRows = { value: rows }
    shader.vertexShader =
      `
      uniform int deckRows[${rows.length}];
      varying vec4 rimDistance;
      bool openSide(ivec2 p) { return (deckRows[p.y] & (1 << p.x)) == 0; }
    ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec2 origin = floor(instanceMatrix[3].xz + 0.5);
      ivec2 cell = ivec2(origin) + ${deckLimit + 1};
      vec2 p = (instanceMatrix * vec4(position,1.)).xz - origin;
      rimDistance = vec4(1.);
      if(openSide(cell + ivec2(1,0))) rimDistance.x = .5 - p.x;
      if(openSide(cell - ivec2(1,0))) rimDistance.z = .5 + p.x;
      if(openSide(cell + ivec2(0,1))) rimDistance.y = .5 - p.y;
      if(openSide(cell - ivec2(0,1))) rimDistance.w = .5 + p.y;
    `,
      )
    shader.fragmentShader =
      'varying vec4 rimDistance;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 rim = min(rimDistance.xy, rimDistance.zw);
      float distanceToSea = min(rim.x, rim.y);
      float damp = 1. - smoothstep(.02, .44, distanceToSea + (sampledDiffuseColor.g - .75)*.26);
      diffuseColor.rgb *= mix(vec3(1.),vec3(.54,.60,.66),damp);
    `,
      )
  }
  return mat
}
