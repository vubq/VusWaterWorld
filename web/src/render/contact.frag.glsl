varying vec2 vUv;
 void main(){float falloff=1.-smoothstep(.12,.5,length(vUv-.5));gl_FragColor=vec4(.045,.068,.104,.36*falloff);}
