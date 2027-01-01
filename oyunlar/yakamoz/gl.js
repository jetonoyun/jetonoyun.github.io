// Yakamoz: ortak yardımcılar, paylaşılan uniformlar ve gölgelendirici parçaları.
import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); }, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
let sd=7; export const srand=s=>{ sd=s>>>0; }, rnd=(a=1,b)=>{ sd=(sd+0x6D2B79F5)>>>0; let t=Math.imul(sd^sd>>>15,1|sd); t=t+Math.imul(t^t>>>7,61|t)^t; const r=((t^t>>>14)>>>0)/4294967296; return b===undefined?r*a:a+r*(b-a); }, pick=a=>a[Math.floor(rnd(a.length))];
const u=v=>({value:v});
export const U={uT:u(0),uSun:u(V(.3,.2,-.9)),uSunC:u(V(1,1,1)),uAmbS:u(V(.3,.4,.5)),uAmbG:u(V(.1,.1,.1)),uFog:u(.0002),uFl:u(new THREE.Vector4(0,500,-900,0)),uFlC:u(V(.75,.85,1.25)),uSky:u(null),uSky2:u(null),uSkyM:u(0),uAur:u(0),uStar:u(0),uDisk:u(V(1,1,1)),uMoon:u(0),uW:u(Array.from({length:6},()=>new THREE.Vector4())),uWA:u([0,0,0,0,0,0]),uWQ:u([0,0,0,0,0,0]),uDet:u(null),uN3:u(null),uWake:u(null),uWakeC:u(new THREE.Vector4(0,0,280,0)),uGlow:u(0),uDeep:u(V(.01,.06,.08)),uSss:u(V(.05,.4,.35)),uScn:u(null),uDep:u(null),uRes:u(new THREE.Vector2(1,1)),uPl:u(V()),uPlG:u(0),uRain:u(0),uVP:u(new THREE.Matrix4()),uPx:u(800),uRough:u(.1)};
export const COMMON=`
uniform float uT,uFog,uSkyM,uAur,uStar,uMoon,uGlow,uPlG,uRain,uPx,uRough; uniform vec3 uSun,uSunC,uAmbS,uAmbG,uFlC,uDisk,uDeep,uSss,uPl; uniform vec4 uFl,uWakeC; uniform vec2 uRes; uniform sampler2D uSky,uSky2,uDet,uWake,uScn,uDep; uniform highp sampler3D uN3; uniform mat4 uVP;
#define PI 3.14159265
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec2 skyUV(vec3 d){ return vec2(atan(d.x,-d.z)/(2.*PI)+.5,sqrt(clamp(d.y,0.,1.))*.996+.002); }
vec4 atlas(vec3 d,float l){ vec2 q=skyUV(d); return mix(textureLod(uSky,q,l),textureLod(uSky2,q,l),uSkyM); }
vec3 flash(vec3 d,float a){ vec3 f=normalize(uFl.xyz-cameraPosition+vec3(0.,600.,0.)); float c=max(dot(d,f),0.); return uFlC*uFl.w*(pow(c,28.)*1.5+pow(c,5.)*.32+.05)*a; }
vec3 aurora(vec3 d){ if(uAur<.01||d.y<.02) return vec3(0.); vec3 o=vec3(0.); for(int i=0;i<5;i++){ float h=1.+float(i)*.09; vec2 p=d.xz/(d.y+.16)*h; float w=sin(p.x*1.1+uT*.10+sin(p.y*.7+uT*.06)*1.7)*.5+p.y*.16+sin(p.x*2.7-uT*.07)*.12; float b=exp(-abs(fract(w*.8+.2)-.5)*15.); float r=.55+.45*textureLod(uN3,vec3(p.x*.9,p.y*.12,uT*.012),0.).g; o+=b*r*r*mix(vec3(.05,1.,.42),vec3(.50,.14,.95),smoothstep(0.,4.,float(i)))*(1.-float(i)*.13); } return o*uAur*.38*smoothstep(.02,.22,d.y)*smoothstep(1.,.45,d.y); }
vec3 skyR(vec3 d,float l){ vec4 s=atlas(d,l); return s.rgb+flash(d,.25+s.a*.75)+aurora(d)*(1.-s.a)*.8; }
vec3 fogC(vec3 d){ vec3 q=normalize(vec3(d.x,.022,d.z)); vec4 s=atlas(q,4.5); return s.rgb+flash(q,.45); }
vec3 fog(vec3 c,vec3 p){ vec3 d=p-cameraPosition; float l=length(d); d/=l; float f=1.-exp(-pow(l*uFog,1.25)*mix(1.,.45,smoothstep(20.,400.,p.y))); return mix(c,fogC(d),f); }
float ggx(vec3 N,vec3 V,vec3 L,float r){ vec3 H=normalize(V+L); float a=r*r,n=max(dot(N,H),0.),d=n*n*(a*a-1.)+1.; return a*a/(PI*d*d)*max(dot(N,L),0.)*.25/max(max(dot(N,V),dot(N,L)),.15); }
vec3 light(vec3 c,vec3 N,float ao){ vec3 o=c*uSunC*max(dot(N,uSun),0.); o+=c*mix(uAmbG,uAmbS,N.y*.5+.5)*ao; vec3 f=normalize(uFl.xyz-uPl); o+=c*uFlC*uFl.w*(max(dot(N,f),0.)*.5+.06*ao); return o; }
float vn(vec3 p){ return textureLod(uN3,p,0.).b; }
`;
export const WAVE=`uniform vec4 uW[6]; uniform float uWA[6],uWQ[6];
vec3 wave(vec2 p,float sp,out vec3 n){ vec3 o=vec3(0.); n=vec3(0.,1.,0.); for(int i=0;i<6;i++){ vec4 w=uW[i]; float g=.68+.32*sin(p.x*.0042+p.y*.0067+float(i)*2.1), f=1.-smoothstep(.10,.34,sp*w.z/6.283), a=uWA[i]*g*f, q=uWQ[i]*g*f, h=w.z*dot(w.xy,p)-w.w*uT, s=sin(h), c=cos(h); o+=vec3(w.x*q*c,a*s,w.y*q*c); n-=vec3(w.x*w.z*a*c,q*w.z*s,w.y*w.z*a*c); } return o; }
`;
export const mat=(vs,fs,un={},o={})=>new THREE.ShaderMaterial({uniforms:{...U,...un},vertexShader:COMMON+WAVE+vs,fragmentShader:COMMON+fs,...o});
export const ADD={side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
export const dup=(m,un)=>new THREE.ShaderMaterial({uniforms:{...U,...un},vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,transparent:m.transparent,depthWrite:m.depthWrite,blending:m.blending,blendSrc:m.blendSrc,blendDst:m.blendDst,side:m.side});
// tam ekran geçiş
const qs=new THREE.Scene(), qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1), qg=new THREE.BufferGeometry(); qg.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)); const qm=new THREE.Mesh(qg); qm.frustumCulled=false; qs.add(qm);
export const FV=`varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export const pass=(fs,un={},o={})=>new THREE.ShaderMaterial({uniforms:{...U,...un},vertexShader:FV,fragmentShader:COMMON+'varying vec2 vU;'+fs,depthTest:false,depthWrite:false,...o});
export const draw=(ren,m,rt,layer)=>{ qm.material=m; ren.setRenderTarget(rt,layer); ren.render(qs,qc); };
export const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false,...o});
// ---- Dokular: üç boyutlu gürültü ve dalga ayrıntısı ekran kartında pişer ----
export function textures(ren){
 const N=64, r3=new THREE.WebGL3DRenderTarget(N,N,N,{depthBuffer:false,type:THREE.HalfFloatType}), t=r3.texture; t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping; t.minFilter=t.magFilter=THREE.LinearFilter; t.generateMipmaps=false;
 const m=pass(`uniform float uZ; uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; } vec3 hh(ivec3 p,int n){ p=((p%n)+n)%n; return vec3(pcg(uvec3(p)+uvec3(n*17)))/4294967295.; }
 float per(vec3 p,int n){ p*=float(n); ivec3 i=ivec3(floor(p)); vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); float r=0.; for(int k=0;k<8;k++){ ivec3 o=ivec3(k&1,(k>>1)&1,(k>>2)&1); vec3 g=normalize(hh(i+o,n)*2.-1.),w=mix(1.-u,u,vec3(o)); r+=dot(g,f-vec3(o))*w.x*w.y*w.z; } return r; }
 float wor(vec3 p,int n){ p*=float(n); ivec3 i=ivec3(floor(p)); vec3 f=fract(p); float d=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ ivec3 o=ivec3(x,y,z); vec3 q=vec3(o)+hh(i+o,n)-f; d=min(d,dot(q,q)); } return 1.-sqrt(d); }
 void main(){ vec3 p=vec3(vU,uZ); float pf=(per(p,4)+per(p,8)*.5+per(p,16)*.25+per(p,32)*.12)*.9+.5, w=wor(p,4)*.625+wor(p,8)*.25+wor(p,16)*.125, w2=wor(p,8)*.6+wor(p,16)*.3+wor(p,24)*.1; float pw=clamp((pf-(1.-w)*.55)/(1.-(1.-w)*.55)+.12,0.,1.); gl_FragColor=vec4(pw,w2,clamp(pf,0.,1.),clamp(per(p,6)*.9+.5,0.,1.)); }`,{uZ:{value:0}});
 for(let i=0;i<N;i++){ m.uniforms.uZ.value=(i+.5)/N; draw(ren,m,r3,i); } U.uN3.value=t;
 // ayrıntı: xy eğim, z köpük dokusu, w yükseklik (döşenir)
 const d=RT(512,512,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:8});
 const dm=pass(`vec2 w2(vec2 p,float n){ vec2 i=floor(p*n),f=fract(p*n); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ vec2 o=vec2(x,y),k=mod(i+o,n); vec2 q=o+vec2(h1(k+3.7),h1(k*1.7+91.3))-f; float e=length(q); if(e<a){ b=a; a=e; } else b=min(b,e); } return vec2(a,b-a); }
 void main(){ vec2 g=vec2(0.); float h=0.; for(int i=0;i<44;i++){ float fi=float(i), a=(h1(vec2(fi,2.))-.5)*3.6+1.57, m=3.+pow(fi/44.,1.5)*46.; vec2 k=floor(vec2(cos(a),sin(a))*m+.5); float l=length(k); if(l<1.) continue; float A=.020/pow(l,1.12), ph=6.2832*(dot(k,vU)+h1(vec2(fi,9.))); h+=A*(1.-abs(sin(ph*.5)))*1.; h+=A*sin(ph); g+=A*k*6.2832*(cos(ph)-.5*sign(sin(ph*.5))*cos(ph*.5)); } vec2 c1=w2(vU,9.),c2=w2(vU+.37,21.),c3=w2(vU+.11,47.); float web=smoothstep(.22,.0,c1.y)*.55+smoothstep(.26,.0,c2.y)*.55+smoothstep(.3,.0,c3.y)*.45; gl_FragColor=vec4(g*.32,clamp(web*.8+.12*(1.-c2.x),0.,1.),h); }`); draw(ren,dm,d); U.uDet.value=d.texture; ren.setRenderTarget(null); }
