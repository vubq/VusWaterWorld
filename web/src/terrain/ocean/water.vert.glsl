uniform vec2 waterCenter;
uniform float gain;
uniform vec3 banks[BANK_COUNT];
varying float bankDistance;
uniform vec4 waveX, waveZ, amplitude, offset, phases;
uniform vec2 wakes[WAKE_COUNT];
uniform vec4 washAxes[WAKE_COUNT];

varying vec3 waterPosition;
varying vec3 normalAndFold;
varying vec2 mirrorUv;
varying float wakeDistance;

void main() {
  vec3 grid = position + vec3(waterCenter.x,0.,waterCenter.y);
  vec4 angle = waveX * grid.x + waveZ * grid.z + phases;
  vec4 s = sin(angle);
  vec4 c = cos(angle);
  // Suppress unresolved wave geometry on the stretched outer skirt. The
  // fragment shader still samples mipmapped small ripples across the full view.
  float weight = 1.0 - smoothstep(8.7, 11.8, max(abs(position.x),abs(position.z)));
  s *= weight * gain;
  c *= weight * gain;
  vec4 shift = offset * c;
  vec3 p = grid + vec3(dot(waveX, shift), dot(amplitude, s), dot(waveZ, shift));

  // Analytic Gerstner tangents give continuous shading across triangle edges.
  vec4 bend = offset * s;
  float xx = 1.0 - dot(waveX * waveX, bend);
  float zz = 1.0 - dot(waveZ * waveZ, bend);
  float xz = -dot(waveX * waveZ, bend);
  vec3 dx = vec3(xx, dot(waveX * amplitude, c), xz);
  vec3 dz = vec3(xz, dot(waveZ * amplitude, c), zz);
  vec3 n = cross(dz, dx);
  normalAndFold = vec3(n.xz / n.y, 1.0 - n.y);
  waterPosition = p;

  // Kept out of the fragment loop. Only the inner banks break the swell.
  float bankSq = 9.0;
  for (int i=0;i<BANK_COUNT;i++) {
    vec3 root=banks[i];
    if(root.z>0.0) {
      vec2 delta=(p.xz-root.xy)*vec2(0.81,1.0);
      bankSq=min(bankSq,dot(delta,delta)/(root.z*root.z));
    }
  }
  bankDistance=sqrt(bankSq);
  float nearest = 4.0;
  for(int i = 0; i < WAKE_COUNT; i++) {
    vec2 delta = p.xz - wakes[i];
    // Normalised elliptical footprint. Outside the contact area skip
    // both projections, including for inactive slots parked off screen.
    if(dot(delta,delta) < 1.21) {
      vec4 axes = washAxes[i];
      vec2 q = vec2(dot(axes.xy,delta),dot(axes.zw,delta));
      nearest = min(nearest, dot(q,q));
    }
  }
  wakeDistance = .32 * sqrt(nearest);
  vec4 flatClip = projectionMatrix * modelViewMatrix * vec4(p.x, 0.0, p.z, 1.0);
  mirrorUv = 0.5 + vec2(0.5, -0.5) * flatClip.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
}
