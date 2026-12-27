varying vec2 vUv;
varying float depot;
void main() {
  vec2 p = abs(vUv-.5);
  // Rounded rectangular occlusion below the raised pallet, soft circles under feet.
  float d = length(max(p - vec2(.21,.17)*depot, 0.));
  float falloff = 1. - smoothstep(.055, .5 - .21*depot, d);
  gl_FragColor = vec4(.061,.047,.042, mix(.49,.63,depot)*falloff);
}
