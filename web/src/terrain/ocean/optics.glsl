uniform sampler2D submerged, submergedDepth;

// The underwater camera shares the main orthographic projection. The image
// contains only submerged models. RGB is premultiplied along filtered edges.
vec3 transmission(vec3 water, vec2 screenUv, vec2 scale, vec2 distortion,
                  float caustic, float clarity, out float contact) {
  // Anchor refraction at the waterline, increasing the offset only as
  // the optical path length grows. Shallows also feed the contact froth.
  float d = (gl_FragCoord.z-texture2D(submergedDepth,screenUv).r)*2.0/projectionMatrix[2][2];
  contact = 1.0-smoothstep(0.025,0.38,abs(d));
  vec2 uv = screenUv - scale*(vec2(0.0,0.073)+0.15*distortion)*mix(0.17,1.0,smoothstep(0.0,1.33,d));
  vec4 sampleColor = texture2D(submerged,uv);
  float sceneZ = texture2D(submergedDepth,uv).r;
  float distanceInWater = (gl_FragCoord.z-sceneZ)*2.0/projectionMatrix[2][2];
  float inside = step(0.0,min(min(uv.x,uv.y),min(1.0-uv.x,1.0-uv.y)));
  float valid = inside * step(0.0,distanceInWater);
  vec3 attenuation = exp(-vec3(1.22,0.59,0.44)*max(0.0,distanceInWater));
  vec3 lit = sampleColor.rgb*(0.97+1.75*caustic);
  return water + (lit - sampleColor.a*water)*attenuation*valid*clarity;
}

// Cross two warped cellular patterns anchored in seabed world coordinates so
// underwater light ribbons stay grounded to sunken roots and shoals as the raft passes.
float lightRibbons(vec2 worldP, vec2 shimmer, vec2 distortion) {
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  vec2 uv = worldP + 0.21*distortion;
  vec4 a = texture2D(detail,(uv-0.36*shimmer)*0.09375);
  vec4 b = texture2D(detail,(turn*uv+0.24*shimmer+0.32*(a.rg-0.5))*0.09765625);
  float line = a.a * b.a + 0.24 * max(a.a,b.a);
  return smoothstep(0.28,1.12,line);
}
