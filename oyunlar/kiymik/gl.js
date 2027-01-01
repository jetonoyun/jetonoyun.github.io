// Kıymık: ortak yardımcılar, ışık modeli ve ekran geçişleri.
import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); }, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)), wrap=a=>{ a=(a+Math.PI)%(2*Math.PI); return a<0?a+Math.PI:a-Math.PI; };
let sd=7; export const srand=s=>{ sd=s>>>0; }, rnd=(a=1,b)=>{ sd=(sd+0x6D2B79F5)>>>0; let t=Math.imul(sd^sd>>>15,1|sd); t=t+Math.imul(t^t>>>7,61|t)^t; const r=((t^t>>>14)>>>0)/4294967296; return b===undefined?r*a:a+r*(b-a); }, pick=a=>a[Math.floor(rnd(a.length))];
export const NL=8, u=v=>({value:v});
export const U={uT:u(0),uSun:u(V(.4,.6,.3).normalize()),uSunC:u(V(3,2.6,2)),uAmbS:u(V(.4,.5,.7)),uAmbG:u(V(.2,.15,.1)),uFog:u(.006),uSkyT:u(V(.1,.3,.7)),uSkyH:u(V(.8,.7,.6)),uStar:u(0),uAur:u(0),uMie:u(1),uS0:u(null),uS1:u(null),uSM:u(new THREE.Matrix4()),uSh:u(1),uLM:u(null),uLA:u(1),uLP:u(Array.from({length:NL},()=>new THREE.Vector4(0,-99,0,1))),uLC:u(Array.from({length:NL},()=>V())),uN3:u(null),uScn:u(null),uDep:u(null),uRes:u(new THREE.Vector2(1,1)),uNF:u(new THREE.Vector2(.06,420)),uBuild:u(1),uIn:u(0),uFlash:u(0)};
export const COMMON=`
#define PI 3.14159265
uniform float uT,uFog,uStar,uAur,uMie,uSh,uLA,uIn,uFlash; uniform vec3 uSun,uSunC,uAmbS,uAmbG,uSkyT,uSkyH; uniform sampler2DShadow uS0,uS1; uniform mat4 uSM; uniform sampler2D uLM,uScn,uDep; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}]; uniform highp sampler3D uN3; uniform vec2 uRes,uNF;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float lin(float z){ return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)); }
vec3 sky0(vec3 d){ float y=max(d.y,0.); vec3 c=mix(uSkyH,uSkyT,pow(clamp(y*1.15,0.,1.),.55)); float s=max(dot(d,uSun),0.); return c+uSunC*uMie*(pow(s,5.)*.05+pow(s,40.)*.10+pow(s,300.)*.25); }
vec3 fog(vec3 c,vec3 P){ vec3 d=P-cameraPosition; float l=length(d); d/=l; float f=1.-exp(-l*uFog*mix(1.,.5,smoothstep(2.,30.,P.y))); return mix(c,sky0(normalize(vec3(d.x,max(d.y,.03)*.6,d.z))),f); }

#ifndef VTX
float shadow(vec3 P,vec3 N){ vec4 q=uSM*vec4(P+N*.06,1.); vec3 s=q.xyz/q.w*.5+.5; if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.) return 1.; s.z-=.0007; float a=h1(gl_FragCoord.xy)*6.28,o=0.; for(int i=0;i<4;i++){ vec2 k=vec2(cos(a),sin(a))*(.0004+.00028*float(i)); a+=1.6; o+=min(texture(uS0,vec3(s.xy+k,s.z)),texture(uS1,vec3(s.xy+k,s.z))); } return mix(1.,o*.25,uSh); }
float ggx(vec3 N,vec3 W,vec3 L,float r){ vec3 H=normalize(W+L); float a=r*r,n=max(dot(N,H),0.),d=n*n*(a*a-1.)+1.; return a*a/(PI*d*d)*max(dot(N,L),0.)*.25/max(dot(N,W),.2); }
vec3 pts(vec3 P,vec3 N,vec3 W,float g){ vec3 o=vec3(0.); for(int i=0;i<${NL};i++){ vec3 l=uLP[i].xyz-P; float r=uLP[i].w,d2=dot(l,l); if(d2>r*r) continue; l*=inversesqrt(d2+.0001); float k=1.-d2/(r*r); k*=k; o+=uLC[i]*k*(max(dot(N,l),0.)*.9+.12+g*ggx(N,W,l,.35))/(1.+d2*.12); } return o; }
vec3 lm(vec3 P,vec3 N){ vec3 q=P+N*.7; vec3 l=texture(uLM,q.xz/128.+.5).rgb; return l*l*uLA*mix(1.,.04,smoothstep(3.,12.,P.y))*(.72+.28*N.y+.25*(1.-abs(N.y))); }
vec3 lit(vec3 c,vec3 N,vec3 P,float e,float g){ vec3 W=normalize(cameraPosition-P); float s=max(dot(N,uSun),0.); if(s>0.) s*=shadow(P,N); vec3 a=mix(uAmbG,uAmbS,N.y*.5+.5); vec3 o=c*(uSunC*s+a+lm(P,N)+pts(P,N,W,g)+uFlash*vec3(.8,.9,1.2)*(N.y*.4+.6)); float f=pow(1.-max(dot(N,W),0.),5.); o+=g*(sky0(reflect(-W,N))*(.05+.6*f)*(1.-uIn*.6)+uSunC*s*min(ggx(N,W,uSun,.32),6.)*.5); return o+c*e*3.2; }
#endif
`;
export const ADD={side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
export const mat=(vs,fs,un={},o={})=>new THREE.ShaderMaterial({uniforms:{...U,...un},vertexShader:'#define VTX\n'+COMMON+vs,fragmentShader:COMMON+fs,...o});
// ---- Çokgen malzemesi: aC renk+ışıma, aB kemik/parlaklık/rastgele. uAp 0: dağılmış, 1: bütün ----
export const BN=12; const VS=`attribute vec4 aC; attribute vec3 aB; uniform float uAp; varying vec3 vP,vN; varying vec4 vC; varying float vG,vR,vK;
#ifdef BONES
uniform mat4 uB[${BN}];
#endif
void main(){ mat4 m=modelMatrix;
#ifdef BONES
 m=uB[int(aB.x+.5)];
#endif
#ifdef USE_INSTANCING
 m=m*instanceMatrix;
#endif
 vec4 w=m*vec4(position,1.); vec3 n=normalize(mat3(m)*normal); float r=aB.z; vK=0.; if(uAp<1.){
#ifdef BONES
 float k=1.-smoothstep(r*.55,r*.55+.45,uAp); w.xyz+=(n*1.1+vec3(sin(r*91.),1.2+r,cos(r*57.)))*k*k*1.7; vK=k;
#else
 float dl=clamp(length(w.xz)*.0085+r*.22+max(w.y,0.)*.008,0.,.62); float k=1.-smoothstep(dl,dl+.38,uAp); k*=k; w.xyz+=(n*3.+vec3(sin(r*91.)*9.,14.+r*16.,cos(r*57.)*9.))*k; float a=k*5.*(r-.5); n.xz=rot(a)*n.xz; vK=k;
#endif
 } vP=w.xyz; vN=n; vC=aC; vG=aB.y; vR=r; gl_Position=projectionMatrix*viewMatrix*w;
#ifdef DEPTH
 vec4 q=uSM*w; gl_Position=q;
#endif
}`;
const FS=`uniform vec4 uTi; uniform float uAp; varying vec3 vP,vN; varying vec4 vC; varying float vG,vR,vK; void main(){
#ifdef DEPTH
 if(vK>.4) discard; gl_FragColor=vec4(1.);
#else
 vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 o=lit(vC.rgb,N,vP,vC.a,min(vG,1.)); vec3 W=normalize(cameraPosition-vP); o+=uTi.rgb*(uTi.a+pow(1.-max(dot(N,W),0.),2.5)*step(.001,uTi.a)*1.2); o+=vec3(.25,.9,1.3)*vK*1.6; gl_FragColor=vec4(fog(o,vP),clamp(vG-1.,0.,1.));
#endif
}`;
export const poly=(def={},un={},o={})=>new THREE.ShaderMaterial({defines:def,uniforms:{...U,uAp:U.uBuild,uTi:u(new THREE.Vector4()),...un},vertexShader:'#define VTX\n'+COMMON+VS,fragmentShader:COMMON+FS,...o});
// ---- Tam ekran ----
const qs=new THREE.Scene(), qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1), qg=new THREE.BufferGeometry(); qg.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)); const qm=new THREE.Mesh(qg); qm.frustumCulled=false; qs.add(qm);
export const FV=`varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export const pass=(fs,un={},o={})=>new THREE.ShaderMaterial({uniforms:{...U,...un},vertexShader:FV,fragmentShader:COMMON+'varying vec2 vU;'+fs,depthTest:false,depthWrite:false,...o});
export const draw=(ren,m,rt,layer)=>{ qm.material=m; ren.setRenderTarget(rt,layer); ren.render(qs,qc); };
export const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false,...o});
export function noise3(ren){ const N=48,r=new THREE.WebGL3DRenderTarget(N,N,N,{depthBuffer:false,type:THREE.HalfFloatType}),t=r.texture; t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping; t.minFilter=t.magFilter=THREE.LinearFilter; t.generateMipmaps=false; const m=pass(`uniform float uZ; float hs(ivec3 p,int n){ p=((p%n)+n)%n; uvec3 v=uvec3(p)*1664525u+1013904223u+uint(n); v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; return float(v.x)/4294967295.; } float vn(vec3 p,int n){ p*=float(n); ivec3 i=ivec3(floor(p)); vec3 f=fract(p); f=f*f*(3.-2.*f); float r=0.; for(int k=0;k<8;k++){ ivec3 o=ivec3(k&1,(k>>1)&1,(k>>2)&1); vec3 w=mix(1.-f,f,vec3(o)); r+=hs(i+o,n)*w.x*w.y*w.z; } return r; } void main(){ vec3 p=vec3(vU,uZ); float a=vn(p,4)*.5+vn(p,8)*.27+vn(p,16)*.15+vn(p,24)*.08, b=vn(p+.3,6)*.55+vn(p,12)*.3+vn(p,24)*.15; gl_FragColor=vec4(smoothstep(.2,.8,a),smoothstep(.2,.8,b),vn(p,3),vn(p,16)); }`,{uZ:u(0)}); for(let i=0;i<N;i++){ m.uniforms.uZ.value=(i+.5)/N; draw(ren,m,r,i); } U.uN3.value=t; ren.setRenderTarget(null); }
// ---- Gölge: sabit dünya bir kez, oyuncular her karede ----
export function shadows(ren,low){ const mk=S=>{ const d=new THREE.DepthTexture(S,S,THREE.UnsignedIntType); d.compareFunction=THREE.LessEqualCompare; d.minFilter=d.magFilter=THREE.LinearFilter; return new THREE.WebGLRenderTarget(S,S,{depthTexture:d,depthBuffer:true}); }; const A=mk(low?1536:2560),B=mk(low?1024:1536); U.uS0.value=A.depthTexture; U.uS1.value=B.depthTexture; const cam=new THREE.OrthographicCamera(-50,50,50,-50,1,190), dm=poly({DEPTH:1},{},{side:THREE.DoubleSide,colorWrite:false});
 return {aim(R=46){ cam.left=cam.bottom=-R; cam.right=cam.top=R; cam.position.copy(U.uSun.value).multiplyScalar(95); cam.up.set(0,1,0); cam.lookAt(0,0,0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); U.uSM.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse); },stat(sc){ const b=U.uBuild.value; U.uBuild.value=1; const v=sc.overrideMaterial; sc.overrideMaterial=dm; ren.setRenderTarget(A); ren.clear(); ren.render(sc,cam); sc.overrideMaterial=v; U.uBuild.value=b; ren.setRenderTarget(null); },dyn(sc){ ren.setRenderTarget(B); ren.clear(); ren.render(sc,cam); ren.setRenderTarget(null); }}; }
