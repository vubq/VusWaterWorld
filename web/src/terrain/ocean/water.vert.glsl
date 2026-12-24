uniform float time;
 varying vec3 v;
 void main(){
 vec3 p=position;
 p.y=0.046*sin(p.x*2.1+p.z*1.4+time*1.4)+0.036*cos(p.z*3.5-p.x+time*1.7)+0.025*sin(p.x*5.1-p.z*3.5+time*1.1);
 v=p;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
