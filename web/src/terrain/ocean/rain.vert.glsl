uniform vec2 waterCenter;
uniform vec4 waveX, waveZ, amplitude, offset, phases;
uniform vec2 wind;
uniform float gain, time, intensity, pixel;
attribute vec4 seed;
varying vec2 local;
varying float fade, ring;

void main() {
  float cycles = time*(1.16+0.31*seed.w)+seed.z;
  float life = fract(cycles);
  // Project a randomized patch of impacts onto the mean sea plane. Extend
  // beyond the frame to cover the oblique trajectory of falling drops.
  vec2 uv = fract(seed.xy + floor(mod(cycles,1024.0))*vec2(0.389,0.713))-0.5;
  vec2 right = vec2(viewMatrix[0].x,viewMatrix[2].x);
  vec2 front = vec2(viewMatrix[0].z,viewMatrix[2].z);
  vec2 center = waterCenter + right*uv.x*(2.0/projectionMatrix[0].x+3.0)
              + normalize(front)*uv.y*(2.0/projectionMatrix[1].y/viewMatrix[1].z+10.0);
  vec4 angle = waveX*center.x+waveZ*center.y+phases;
  float weight = gain*(1.0-smoothstep(8.7,11.8,max(abs(center.x-waterCenter.x),abs(center.y-waterCenter.y))));
  vec4 shift = weight*offset*cos(angle);
  center += vec2(dot(waveX,shift),dot(waveZ,shift));
  float y = weight*dot(amplitude,sin(angle));
  local = position.xy*2.0;
  fade = intensity*(0.62+0.38*seed.w);
  ring = step(0.69,life);
  if (ring<0.5) {
    float h = (0.69-life)*7.8 + local.y*0.115;
    center += right*local.x*max(pixel,0.007)-wind*h*0.17;
    y += h;
    fade *= 0.51;
  } else {
    float age = (life-0.69)/0.31;
    center += vec2(local.x,-local.y)*(0.041+0.16*age);
    y += 0.022;
    fade *= 0.74*(1.0-age);
  }
  gl_Position = projectionMatrix*viewMatrix*vec4(center.x,y,center.y,1.0);
}
