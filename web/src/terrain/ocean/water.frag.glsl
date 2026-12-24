uniform float time, day,zone;
 varying vec3 v;
 void main(){
 vec2 p=v.xz;
 float t=time*.55;
 float b=sin(p.x*1.5+p.y*.83+t)+cos(p.y*1.65-t)+cos(p.x*.6-p.y*.7+t);
 vec3 n=normalize(cross(dFdx(v),dFdy(v)));
 float f=dot(n.xz,vec2(.57,.86));
 float depth=clamp(.16+length(p)*.077+b*.048+f*.51-v.y*.39,0.,1.);
 vec3 shallow=zone==1.?vec3(.17,.91,.72):vec3(.16,.89,.88);
 vec3 deep=zone==2.?vec3(.09,.26,.61):vec3(.018,.46,.76);
 vec3 col=mix(shallow,deep,depth);
 float glint=smoothstep(.208,.285,-f);
 col+=vec3(.186,.165,.096)*glint;
 vec2 q=abs(p)-2.57;
 float d=length(max(q,0.))+min(max(q.x,q.y),0.);
 float wave=.049*sin(p.x*13.+p.y*8.+time*3.)+.063*sin(p.y*11.-p.x*5.+time*2.)+v.y;
 col=mix(col,vec3(.015,.39,.5),.76*(1.-smoothstep(.0,.69,d+wave)));
 float foam=(1.-smoothstep(.023,.08,abs(d-.14+wave)))*smoothstep(-.09,.055,v.y);
 col=mix(col,vec3(.81,1.,1.),foam);
 gl_FragColor=vec4(col*mix(vec3(.24,.39,.57),vec3(1.),day),1.);
 }
