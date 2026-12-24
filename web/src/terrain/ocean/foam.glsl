uniform vec2 bobber;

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

float foamCoverage(vec2 p, vec2 warped, vec2 current, vec4 swell, vec4 chop,
                   vec4 fine, float shore, float wake, float fold, float pixel) {
  // Thin broken foam sheets, cellular holes, and a second receding ripple.
  vec4 froth = texture2D(detail,(warped-current*0.46+0.22*(chop.rg-0.5))*0.52);
  float lace = 0.38*froth.a + 0.28*fine.a + 0.34*fine.b;
  float history = texture2D(trails,(warped+0.08*(chop.rg-0.5))/trailSpan+0.5).r;
  float aa = min(pixel,0.07);
  float width = 0.17 + 0.24*(swell.b-0.5) + 0.16*(chop.b-0.5) + 0.21*fold;
  float band = 1.0-smoothstep(0.0,0.072+aa,abs(shore-width));
  float wash = 1.0-smoothstep(0.0,0.45,shore);
  float bubbles = smoothstep(0.46,0.65,lace+0.17*wash);
  float foam = max(wash*bubbles,band*smoothstep(0.39,0.63,lace+0.20*chop.b));
  float ring = 0.365 + 0.055*sin(2.4*time+p.x+p.y);
  float ripple = 1.0-smoothstep(0.0,0.047+aa,abs(wake-ring));
  float outer = 1.0-smoothstep(0.0,0.027+aa,abs(wake-ring-0.168));
  float trail = 1.0-smoothstep(0.15,0.55,wake);
  float spray = smoothstep(0.46,0.66,lace+0.17*chop.b+0.16*(swell.b-0.5));
  foam = max(foam,max(trail*bubbles,(ripple+0.56*outer)*spray));
  float crest = smoothstep(0.23,0.47,fold+0.23*(chop.b-0.5)+0.12*(swell.b-0.5));
  foam = max(foam,crest*smoothstep(0.37,0.65,lace)*0.86);
  float lingering = history*smoothstep(0.42,0.69,lace+0.14*history);
  float d = length(p-bobber);
  float bob = fract(time*0.84);
  float circle = 1.0-smoothstep(0.0,0.015+aa,abs(d-0.055-bob*0.22));
  float floatRing = (1.0-bob)*circle*0.72;
  return min(1.0,max(floatRing,max(foam,lingering*0.85)));
}
