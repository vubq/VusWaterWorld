varying vec2 vUv;
varying float depot;
varying float hearthGlow;
void main() {
  vUv = uv;
  float span = max(length(instanceMatrix[0].xz), length(instanceMatrix[2].xz));
  depot = step(0.65, span);
  hearthGlow = clamp(instanceMatrix[1].y - 1.0, 0.0, 1.0);
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
}
