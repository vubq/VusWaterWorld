uniform mat4 projectionMatrix;
uniform float time, day, front, passage, hullSpan, overhang;
uniform sampler2D detail, hull, mirror;
varying vec3 waterPosition;
varying vec3 normalAndFold;
varying vec2 mirrorUv;
varying float wakeDistance;

uniform float cloud, trailSpan;
uniform vec3 deckPlane, fromShallow, fromDeep, toShallow, toDeep;
uniform vec2 wind;
uniform vec3 fromOptics,toOptics;
varying float bankDistance;
uniform sampler2D trails;
uniform vec4 impacts[IMPACT_COUNT];

#include <ocean_foam>
#include <ocean_optics>

void main() {
  vec2 p = waterPosition.xz;
  float height = waterPosition.y;
  float fold = normalAndFold.z;
  vec2 current = vec2(0.195,-0.065)*time + 0.21*wind;
  float pixel = max(length(dFdx(p)),length(dFdy(p)));
  float closeUp = 1.0-smoothstep(0.008,0.042,pixel);
  float sun = day*(1.0-0.86*cloud);

  // Counter-scrolling, differently oriented detail breaks up the regular swells.
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  // Warp the offshore pattern over a much longer distance than a single
  // ripple tile. Keep it anchored in the world when zooming and rotating.
  vec4 swath = texture2D(detail,(turn*p-0.42*current)*0.016);
  float offshore = smoothstep(7.0,13.0,length(p));
  vec2 oceanPoint = p + offshore*vec2(swath.b-0.5, swath.r-0.5)*1.37;
  vec4 swell = texture2D(detail, (oceanPoint - 0.62 * current) * 0.089);
  vec2 warped = oceanPoint + 0.17 * (swell.rg - 0.5) + 0.33 * normalAndFold.xy;
  vec4 chop = texture2D(detail, (warped - current) * vec2(0.13,0.52));
  vec4 fine = texture2D(detail, (turn * warped + current * vec2(0.48,-0.36)) * vec2(0.37,0.95));
  vec3 impact = splashWaves(p,pixel);
  // Preserve broad motion outside the dense mesh when zoomed out.
  vec2 slope = impact.xy + normalAndFold.xy + (swell.rg-0.5)*(0.18+0.14*offshore) +
               (chop.rg-0.5)*(0.22+0.07*closeUp) + (fine.rg-0.5)*0.14*closeUp;
  // Passage wraps at a multiple of the texture period. The boundary travels
  // in raft-local coordinates, even when the player rotates the camera.
  vec4 flow = texture2D(detail,(warped-vec2(passage,0.0))*vec2(0.0625,0.125));
  float bank = p.x + 0.16*p.y + 2.7*(flow.b-0.5) + 1.6*(swell.b-0.5);
  float blend = smoothstep(-2.8,2.8,front-clamp(bank,-24.0,24.0));
  vec3 optics=mix(fromOptics,toOptics,blend);
  slope *= optics.y;
  vec3 n = normalize(vec3(slope.x,1.0,slope.y));
  vec3 viewNormal = mat3(viewMatrix) * n;
  float facing = clamp(viewNormal.z, 0.0, 1.0);
  float fresnel = 0.0204 + 0.9796 * pow(1.0-facing,5.0);

  // Shallow turquoise and deeper blue, with a cooler night tint.
  float depth = smoothstep(1.5, 10.7, length(p) + 1.46*(swell.b-0.5) + 2.8*(swath.b-0.5) - 2.5*height);
  vec3 shallows = mix(fromShallow,toShallow,blend);
  vec3 deep = mix(fromDeep,toDeep,blend);
  depth = clamp(depth+(flow.b-0.5)*0.48,0.0,1.0);
  // Large patches of light carry the eye across open water at min zoom.
  deep *= mix(0.62,1.33,swath.b);
  // Refracted light over shallow shelves. Keep changes in the world's
  // coordinate frame as the player turns or zooms the camera.
  vec4 shelf = texture2D(detail,(p-vec2(passage,0.0)+0.46*flow.rg)*vec2(0.03125,0.0625));
  float sand = smoothstep(0.41,0.86,0.68*shelf.b+0.32*flow.b);
  float shoal = sand*optics.z*smoothstep(1.7,5.5,length(p));
  vec3 water = mix(shallows,deep,depth*(1.0-shoal));
  water*=1.0+shoal*0.44;
  water *= clamp(0.94 + 0.96*height + 0.52*fold + 0.19*(swell.b-0.5) +
                 dot(slope,vec2(-0.33,0.72)),0.41,1.67);
  water += vec3(0.002,0.055,0.035)*smoothstep(0.06,0.29,fold);

  float edge = texture2D(hull,p/hullSpan+0.5).r*2.0-0.5-overhang;
  float churning = 0.22*(chop.b-0.5) + 0.11*(fine.b-0.5);
  float relativeHeight = height-dot(deckPlane,vec3(p,1.0));
  float shore = 1.08*edge + churning - 0.72*relativeHeight;
  float wake = wakeDistance + churning + 0.045*(swell.b-0.5);
  float shade = max(1.0-smoothstep(0.0,0.86,shore), 1.0-smoothstep(0.17,0.61,wake));
  float bankEdge = bankDistance + 0.64*(chop.b-0.5) + 0.76*(swell.b-0.5) - height;
  shade = max(shade,0.69*(1.0-smoothstep(0.32,1.98,bankEdge)));
  water *= mix(vec3(1.0),vec3(0.37,0.4,0.52),shade);

  // Reflect both the sky and the distorted silhouette of the raft.
  vec2 distortion = vec2(viewNormal.x,dot(slope,vec2(viewMatrix[0].z,viewMatrix[2].z))*0.69);
  vec2 projectionScale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  float caustic = lightRibbons(warped,current,distortion)*sun*(0.43+0.57*closeUp);
  water += vec3(0.009,0.091,0.076)*caustic*(1.0-depth)*(1.0-shade);
  vec2 screenUv = vec2(mirrorUv.x,1.0-mirrorUv.y) + vec2(0.0,0.5*projectionScale.y*viewMatrix[1].y*height);
  float contact;
  water = transmission(water,screenUv,projectionScale,distortion,caustic,optics.x-0.19*cloud,contact);
  vec2 reflectedUv = mirrorUv + projectionScale * (0.40*distortion + vec2(0.0,height*0.59));
  vec4 reflection = texture2D(mirror, reflectedUv);
  reflection *= 1.0-smoothstep(0.475,0.50,max(abs(reflectedUv.x-0.5),abs(reflectedUv.y-0.5)));
  vec3 sky = mix(vec3(0.16,0.57,0.95),vec3(0.65,0.89,1.0),1.0-facing);
  sky = mix(sky,vec3(0.58,0.72,0.79),cloud);
  water *= mix(vec3(1.0),vec3(0.76,0.73,0.81),cloud);
  water = mix(water,sky,clamp(fresnel*1.20,0.0,0.92));
  float strength = 1.0 - 0.31*smoothstep(4.0,7.5,length(p));
  water = water*(1.0-0.48*strength*reflection.a) + reflection.rgb*strength*vec3(0.14,0.22,0.28);

  // A narrow sun path scatters into glints on the smaller ripples.
  vec3 reflected = reflect(vec3(0,0,-1),viewNormal);
  float shine = max(dot(reflected,normalize(vec3(-0.24,0.94,-0.32))),0.0);
  float path = 1.0-smoothstep(0.0,0.55,abs(mirrorUv.x-0.32));
  float sparkle = closeUp*closeUp;
  float glint = (pow(shine,105.0)*0.18 + pow(shine,mix(220.0,690.0,sparkle))*mix(0.26,1.88,sparkle))*(0.22+path*path);
  water += vec3(1.0,0.96,0.84)*glint*(1.0-0.88*shade)*mix(0.14,1.0,sun);

  float foam = foamCoverage(p, warped, current, swell, chop, fine, shore, wake, fold, pixel);
  float streak = smoothstep(0.69,0.86,flow.b)*smoothstep(0.55,0.89,flow.a);
  // Let long streaks dissolve into broken foam instead of showing cell edges.
  foam = max(foam,streak*smoothstep(0.46,0.78,chop.b)*(0.09+0.34*fine.a));
  float shelfWash = 1.0-smoothstep(0.24,1.86,bankEdge);
  float flecks = texture2D(detail,(warped-current*0.46)*1.34).b;
  float froth = 0.33*fine.b+0.24*chop.a+0.43*flecks;
  float bubbles = smoothstep(0.5,0.78,froth+0.095*contact);
  float curl = 1.0-smoothstep(0.0,0.096+pixel,abs(bankEdge-1.13));
  foam = max(foam,bubbles*(0.31*curl+0.26*shelfWash+0.32*contact));
  foam = max(foam,impact.z*(0.43+0.57*fine.a));
  water = mix(water,vec3(0.82,0.984,1.0),foam*(0.91-0.16*cloud));
  gl_FragColor = vec4(water*mix(vec3(0.052,0.14,0.29),vec3(1.0),day),1.0);
  #include <colorspace_fragment>
}
