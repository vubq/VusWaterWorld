// At most four recent gameplay impacts. The two expanding wave fronts
// deform the reflected image as well as depositing transient white water.
vec3 splashWaves(vec2 p,float pixel) {
  vec3 wave = vec3(0.0);
  for (int i=0; i<IMPACT_COUNT; i++) {
    vec4 event = impacts[i];
    float age = (time-event.z)*0.65;
    if(age>=1.0) continue;
    vec2 delta = p-event.xy;
    float d = length(delta);
    float x = d-event.w*(0.17+1.28*age);
    float width = 0.065 + pixel + age*0.045;
    float front = 1.0-smoothstep(0.0,width,abs(x));
    float back = 1.0-smoothstep(0.0,width,abs(x+0.20));
    float fade = 1.0-smoothstep(0.1,1.0,age);
    wave.xy += delta/max(d,0.01)*(front-0.67*back)*0.21*fade;
    wave.z = max(wave.z,(front+0.55*back)*fade);
  }
  return wave;
}

// Signed distance to the true rasterized raft hull (exact for any expanded shape:
// squares, piers, cross arms, notches). Smoothly falls off outside the SDF texture.
float hullDist(vec2 q) {
  vec2 uv = q / hullSpan + 0.5;
  float outDist = max(max(-uv.x, uv.x - 1.0), max(-uv.y, uv.y - 1.0)) * hullSpan;
  if (outDist > 0.0) return 1.5 + outDist;
  return texture2D(hull, uv).r * 2.0 - 0.5 - overhang;
}

uniform sampler2D wakeMap;
uniform vec2 wakeSpan;

// A moving, broken pressure wave on the upstream edge and broken streams of
// surface foam aft. All masks are in deck space, independent of camera yaw.
vec3 raftWake(vec2 p, float edge, vec2 waterP, float headway,
              vec4 swell, vec4 chop, vec4 fine, out vec2 wakeSlope) {
  float travel = smoothstep(0.0, 1.0, headway);
  wakeSlope = vec2(0.0);
  if (travel <= 0.001 || edge < -0.18) return vec3(0.0);
  float face = 0.0;
  float press = 0.0;
  if (edge < 1.0) {
    float forward = hullDist(p + vec2(0.13, 0.0));
    face = smoothstep(0.016,0.12,edge-forward);
    float gap = edge - 0.27 - 0.16*(swell.b-0.5) - 0.11*(chop.b-0.5);
    float ridge = 1.0-smoothstep(0.0,0.16,abs(gap));
    press = face*ridge*smoothstep(0.31,0.68,0.57*fine.a+0.43*chop.b);
    wakeSlope.x -= face*travel*(0.16*ridge-0.065*(1.0-smoothstep(0.0,0.23,abs(gap-0.18))));
  }
  vec2 curl = 0.24*(swell.rg-0.5) + 0.10*(chop.rg-0.5);
  vec2 wakeUv = (p + curl + 0.5*hullSpan) / wakeSpan;
  vec2 lane = texture2D(wakeMap,wakeUv).rg * smoothstep(-0.04,0.16,edge);
  // Long, irregular streaks are carried by the current. Keep some larger
  // bubbles together when the smaller ones blend into the distant mip levels.
  vec4 streak = texture2D(detail,(waterP+curl)*vec2(0.21875,0.875));
  float filaments = smoothstep(0.39,0.78,0.27*streak.a+0.24*fine.b+0.49*streak.b);
  float churn = smoothstep(0.37,0.71,0.77*streak.b+0.23*fine.a);
  float spray = lane.y*(0.37+1.14*filaments) + lane.x*churn*(0.095+0.35*filaments);
  wakeSlope += travel*(0.30*lane.y + 0.09*lane.x)*(streak.rg-0.5);
  float slick = clamp(lane.x*0.88 + lane.y*0.62,0.0,1.0);
  return vec3(travel*max(press*0.82,min(1.0,spray)),face,travel*slick);
}

float foamCoverage(vec2 p, vec2 waterP, vec2 breeze, vec4 swell, vec4 chop,
                   vec4 fine, float shore, float edge, float wake, float fold, float pixel,
                   float headway, vec3 raftHydro) {
  // Thin broken foam sheets, cellular holes, and a second receding ripple.
  vec4 froth = texture2D(detail,(waterP-breeze*0.42+0.22*(chop.rg-0.5))*0.5);
  float lace = 0.38*froth.a + 0.28*fine.a + 0.34*fine.b;
  float history = texture2D(trails,(p+0.08*(chop.rg-0.5))/trailSpan+0.5).r;
  float aa = min(pixel,0.07);
  float travel = smoothstep(0.0, 0.7, headway);
  float bowFace = raftHydro.y;
  // Soft directional bias strictly along the true hull perimeter (never in empty water).
  float hullBias = mix(1.0, 0.63 + 0.58 * bowFace, travel);
  float width = (0.16 + 0.23*(swell.b-0.5) + 0.15*(chop.b-0.5) + 0.20*fold) * mix(1.0, 0.79 + 0.54 * bowFace, travel);
  float band = 1.0-smoothstep(0.0,0.072+aa,abs(shore-width));
  float wash = 1.0-smoothstep(0.0,0.44,shore);
  float bubbles = smoothstep(0.46,0.65,lace+0.17*wash);
  float foam = max(wash*bubbles,band*smoothstep(0.39,0.63,lace+0.20*chop.b)) * hullBias;

  // Extra delicate broken froth tightly hugging real (-X facing) bow logs only.
  float tightBow = (1.0 - smoothstep(0.0, 0.36, max(0.0, edge))) * bowFace * travel;
  foam = max(foam, tightBow * smoothstep(0.38, 0.72, lace + 0.22 * tightBow) * 0.56);
  foam = max(foam, raftHydro.x);

  // Soft broken foam pockets around floating salvage.
  float ring = 0.35 + 0.045*sin(2.4*time+p.x+p.y);
  float ripple = 1.0-smoothstep(0.0,0.056+aa,abs(wake-ring));
  float trail = 1.0-smoothstep(0.14,0.48,wake);
  float spray = smoothstep(0.47,0.68,lace+0.18*chop.b+0.15*(swell.b-0.5));
  foam = max(foam,max(trail*bubbles*0.80,ripple*spray*0.68));

  float crest = smoothstep(0.23,0.47,fold+0.23*(chop.b-0.5)+0.12*(swell.b-0.5));
  foam = max(foam,crest*smoothstep(0.37,0.65,lace)*0.84);
  float lingering = history*smoothstep(0.42,0.70,lace+0.14*history);
  return min(1.0,max(foam,lingering*0.78));
}
