varying vec2 vUv;
varying float depot;
varying float hearthGlow;
void main() {
  vec2 p = abs(vUv - .5);
  if (hearthGlow > 0.001) {
    float r = length(p) * 2.0;
    float warm = pow(1.0 - smoothstep(0.0, 1.0, r), 1.75);
    gl_FragColor = vec4(1.0, 0.57, 0.22, hearthGlow * 0.45 * warm);
    return;
  }
  // Rounded rectangular occlusion below skids & raised pallets, soft circles under feet.
  float d = length(max(p - vec2(.22, .18) * depot, 0.));
  float falloff = 1. - smoothstep(.05, .5 - .20 * depot, d);
  gl_FragColor = vec4(.058, .044, .039, mix(.48, .60, depot) * falloff);
}
