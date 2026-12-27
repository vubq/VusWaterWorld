varying vec2 vUv;
varying float depot;
void main() {
  vUv = uv;
  depot = step(1.0, instanceMatrix[0].x);
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
}
