uniform float day;
varying vec2 local;
varying float fade, ring;
void main() {
  float radius = length(local);
  float width = clamp(fwidth(radius),0.085,0.30);
  float drop = 1.0-smoothstep(0.0,1.0,radius);
  float ripple = 1.0-smoothstep(0.0,width+0.065,abs(radius-0.70));
  gl_FragColor = vec4(0.68,0.88,1.0,fade*mix(drop,ripple,ring)*(0.51+0.49*day));
  #include <colorspace_fragment>
}
