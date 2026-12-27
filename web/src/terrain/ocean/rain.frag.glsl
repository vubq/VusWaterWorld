uniform float day;
varying vec2 local;
varying float fade, ring;
void main() {
  float radius = length(local);
  float width = clamp(fwidth(radius), 0.11, 0.34);
  float drop = 1.0 - smoothstep(0.0, 1.0, radius);
  float breakArc = 0.78 + 0.22 * sin(atan(local.y, local.x) * 3.0 + radius * 4.5);
  float ripple = (1.0 - smoothstep(0.0, width + 0.085, abs(radius - 0.70))) * breakArc;
  gl_FragColor = vec4(0.72, 0.89, 1.0, fade * mix(drop, ripple * 0.76, ring) * (0.46 + 0.48 * day));
  #include <colorspace_fragment>
}
