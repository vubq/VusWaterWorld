uniform float time;
 varying float opacity;
 void main(){
 float r=fract(position.x*234.21);
 opacity=smoothstep(-.4,.95,sin(time*1.6+position.z*25.));
 vec3 p=position;
 p.z+=.17*sin(time*.71+p.x);
 vec4 mv=modelViewMatrix*vec4(p,1.);
 bool star=r>.87;
 vec2 s=star?(gl_VertexID%12>5?vec2(.013,.081):vec2(.065,.012)):vec2(.054+r*.23,.013);
 mv.xy+=uv*s*opacity;
 gl_Position=projectionMatrix*mv;
 }
