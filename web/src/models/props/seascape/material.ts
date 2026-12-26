import * as T from 'three'

// One cutout shared by every branch spray. Leaflets of different ages have
// different luminance, and small gaps stay open in the lower mip levels.
function foliage() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')!
  let seed = 71
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  c.lineCap = 'round'
  function blade(x: number, y: number, a: number, l: number, w: number) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    const v = 130 + 118 * rand()
    const g = c.createLinearGradient(0, 0, l, 0)
    g.addColorStop(0, '#535953')
    g.addColorStop(1, `rgb(${v},${v},${v * 0.89})`)
    c.fillStyle = g
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(l * 0.39, -w * 1.42, l * 0.69, -w, l, 0)
    c.bezierCurveTo(l * 0.55, w * 0.82, l * 0.27, w, 0, 0)
    c.fill()
    c.strokeStyle = 'rgba(245,244,177,.47)'
    c.lineWidth = 1.6
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(l * 0.83, -1)
    c.stroke()
    c.restore()
  }
  function sprig(x: number, y: number, dx: number, dy: number) {
    c.strokeStyle = '#806b46'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + dx, y + dy)
    c.stroke()
    for (let i = 0; i < 14; i++) {
      const f = (i + rand()) / 15
      const dir = Math.atan2(dy, dx) + (i % 2 ? 1 : -1) * (0.44 + rand() * 0.91)
      blade(x + dx * f, y + dy * f, dir, 42 + rand() * 43, 10 + rand() * 14)
    }
    blade(x + dx, y + dy, Math.atan2(dy, dx), 53, 14)
  }
  c.strokeStyle = '#70604a'
  c.lineWidth = 7
  c.beginPath()
  c.moveTo(256, 511)
  c.lineTo(256, 107)
  c.stroke()
  for (let i = 0; i < 11; i++) {
    const t = i / 11
    sprig(256, 458 - 299 * t, (i % 2 ? -1 : 1) * (80 + 75 * Math.sin(t * Math.PI)), -64 - rand() * 55)
  }
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 2
  return map
}

export function coastMaterials(clock: T.IUniform<number>, grain: T.IUniform<T.Texture>) {
  const cache = new Map<number, T.MeshLambertMaterial>()
  let spray: T.CanvasTexture | undefined
  return (zone: number) => {
    const cached = cache.get(zone)
    if (cached) return cached
    const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
    // Keep the kelp and canopy motion out of the rigid geometry programs.
    material.defines = { HABITAT: zone }
    if (zone === 1) spray ??= foliage()
    material.onBeforeCompile = (shader) => {
      shader.uniforms.tide = clock
      shader.uniforms.grain = grain
      if (zone === 1) shader.uniforms.spray = { value: spray }
      shader.vertexShader =
        `
        uniform float tide;
        varying vec4 coast;
        varying vec2 sprayUv;
        varying float submerged;
      ` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        submerged=step(2.0,uv.x);
        sprayUv=uv-vec2(submerged*4.0,0.0);
        coast=vec4(position,(modelMatrix*vec4(position,1.0)).y);
        #if HABITAT == 3
          float tip=smoothstep(-0.29,0.52,position.y);
          float current=tide*1.42+position.x*2.7+position.z;
          vec2 flowDir=normalize(vec2(modelMatrix[0][0],modelMatrix[2][0])+vec2(1e-5,0.0));
          transformed.xz+=tip*(0.085*flowDir+vec2(0.114*sin(current),0.055*cos(current*0.84)));
          transformed.y+=0.051*tip*sin(tide*1.85+position.z*3.0);
        #elif HABITAT == 1
          float swing=sin(1.3*tide+position.x*3.0+position.z);
          transformed.xz+=vec2(0.033,0.017)*swing*max(uv.y,0.0);
        #endif
      `,
        )
      shader.fragmentShader =
        `
        uniform sampler2D grain;
        #if HABITAT == 1
          uniform sampler2D spray;
        #endif
        varying vec4 coast;
        varying vec2 sprayUv;
        varying float submerged;
      ` +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
        #include <color_fragment>
        if(submerged>0.5 && coast.w>0.0)discard;
        vec3 p=coast.xyz;
        vec2 surface=p.xz+vec2(0.41,-0.74)*p.y;
        float stain=texture2D(grain,surface*0.75).b;
        vec4 grit=texture2D(grain,(surface+0.032*stain)*3.1);
        float tideline=1.0-smoothstep(-0.1,0.24,coast.w+stain*0.105);
        float relief=0.65+0.40*stain+0.35*grit.b;
        #if HABITAT == 1
          vec4 twig=texture2D(spray,sprayUv);
          if(sprayUv.x>=0.0){
            if(twig.a<0.36)discard;
            diffuseColor.rgb*=mix(vec3(0.23,0.39,0.31),vec3(1.37,1.31,0.93),twig.r);
            diffuseColor.rgb*=0.72+0.50*sprayUv.y;
          }else{
            vec2 bark=vec2(p.x+0.74*p.z+0.018*stain,p.y*0.19);
            float furrow=texture2D(grain,bark*2.75).b;
            float fibre=texture2D(grain,bark*vec2(11.2,4.5)).b;
            relief*=0.26+0.81*furrow+0.69*fibre;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.114,0.141,0.046),smoothstep(0.58,0.92,stain)*0.53);
          }
        #elif HABITAT == 2
          float pit=texture2D(grain,vec2(p.x+p.z,p.y*0.28)*1.27).b;
          float oxidation=smoothstep(0.43,0.72,0.45*pit+0.35*stain+0.2*grit.b);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.24,0.067,0.025),0.81*oxidation);
          relief*=0.49+0.91*grit.b;
        #elif HABITAT == 3
          if(sprayUv.x>=0.0){
            float rib=1.0-smoothstep(0.008,0.078,abs(sprayUv.x-0.5));
            float veins=sin(53.0*sprayUv.x+12.0*sprayUv.y);
            relief*=0.96+0.23*rib+0.043*veins;
          }
        #elif HABITAT == 4
          relief*=0.65+0.49*grit.b+0.29*grit.a;
        #elif HABITAT == 0
          relief+=0.09*sin(p.x*28.0+p.z*7.0+stain*7.1);
        #endif
        diffuseColor.rgb*=relief*mix(1.0,0.52,tideline*smoothstep(-0.44,-0.14,coast.w));
      `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
        #if HABITAT == 1 || HABITAT == 3
          // Let thin leaves transmit daylight on backlit sides.
          float thin=step(0.0,sprayUv.x);
          outgoingLight+=diffuseColor.rgb*thin*0.13*reflectedLight.indirectDiffuse.g/(0.02+diffuseColor.g);
        #endif
        #include <opaque_fragment>
      `,
          )
    }
    cache.set(zone, material)
    return material
  }
}
