// Ortak ışık, gökyüzü ve gürültü kodu. Bütün malzemeler aynı güneşi, gölgeyi ve havayı paylaşır.
import * as THREE from 'three';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
let seed=42; export const srand=s=>seed=s, rnd=(a=1,b)=>{ seed=(seed*1664525+1013904223)>>>0; const r=seed/4294967296; return b===undefined?r*a:a+(b-a)*r; };
const h2=(x,y)=>{ let n=Math.imul(x,374761393)+Math.imul(y,668265263); n=Math.imul(n^(n>>>13),1274126177); return ((n^(n>>>16))>>>0)/4294967296; };
export const noise=(x,y)=>{ const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j, a=u*u*(3-2*u), b=v*v*(3-2*v); return lerp(lerp(h2(i,j),h2(i+1,j),a),lerp(h2(i,j+1),h2(i+1,j+1),a),b); };
export const fbm=(x,y,n=4)=>{ let s=0,a=.5; for(let i=0;i<n;i++){ s+=a*noise(x,y); a*=.5; const t=x*1.6-y*1.2; y=x*1.2+y*1.6; x=t; } return s; };
export const ridge=(x,y,n=5)=>{ let s=0,a=.5,w=1; for(let i=0;i<n;i++){ let r=1-Math.abs(noise(x,y)*2-1); r*=r*w; w=clamp(r*1.7); s+=a*r; a*=.5; const t=x*1.6-y*1.2; y=x*1.2+y*1.6; x=t; } return s; };
const u=v=>({value:v});
export const U={uT:u(0),uSun:u(V(0,1,0)),uSunC:u(V(1,1,1)),uDisk:u(V(0,1,0)),uAmbS:u(V()),uAmbG:u(V()),uZen:u(V()),uHor:u(V()),uGlow:u(V()),uNight:u(0),uSh:u(null),uShM:u(new THREE.Matrix4()),uN3:u(null),uWave:u(null),uMap:u(null),uMap2:u(null),uRoad:u(null),uPath:u(null),uE:u(V()),uER:u(V(1,0,0)),uEF:u(V(0,0,-1)),uEW:u(1)};
export const COMMON=`
#define PI 3.14159265
uniform float uT,uNight,uEW; uniform vec3 uSun,uSunC,uDisk,uAmbS,uAmbG,uZen,uHor,uGlow,uE,uER,uEF; uniform highp sampler3D uN3; uniform sampler2D uWave,uMap,uMap2,uRoad; uniform highp sampler2D uPath;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
vec2 mapUV(vec2 p){ return (p+4800.)/9600.; }
vec3 sky(vec3 d){ float h=max(d.y,0.), s=max(dot(d,uDisk),0.); vec3 c=mix(uHor,uZen,1.-exp(-h*3.6)); float lo=exp(-h*5.);
  c+=uGlow*(pow(s,5.)*.30*(.35+.65*lo)+pow(s,28.)*.45+pow(s,240.)*.8); return c; }
float cover(vec2 p){ return texture(uN3,vec3(p/6400.+vec2(uT*.0007,0.),.37)).r; }
`;
export const LIT=`
uniform highp sampler2DShadow uSh; uniform mat4 uShM;
float shadow(vec3 P,vec3 N){ vec3 c=(uShM*vec4(P+N*1.3,1.)).xyz; float s=1.;
  vec2 e=abs(c.xy-.5); float edge=smoothstep(.5,.44,max(e.x,e.y)); if(edge>0.&&c.z<1.){ float r=1.1/3072.; c.z-=.0007; s=.25*(texture(uSh,c+vec3(-r,-.4*r,0))+texture(uSh,c+vec3(.4*r,-r,0))+texture(uSh,c+vec3(r,.4*r,0))+texture(uSh,c+vec3(-.4*r,r,0))); s=mix(1.,s,edge); }
  // bulut gölgeleri
  vec2 q=P.xz+uSun.xz/max(uSun.y,.12)*(700.-P.y); s*=1.-.62*smoothstep(.50,.66,cover(q))*smoothstep(.06,.25,uSun.y);
  // kartalın gölgesi
  vec3 o=P-uE; float al=dot(o,uSun); if(al<-4.){ o-=uSun*al; float a=abs(dot(o,uER)),b=dot(o,uEF),bl=1.+al*-.012; float wc=2.3*(1.-pow(min(a/14.,1.),2.)*.75), w=smoothstep(1.2*bl,-.2,abs(b+1.2-a*.05)-wc)*smoothstep(14.5*uEW+bl,11.*uEW-bl,a)+smoothstep(1.2*bl,.0,a-.5)*smoothstep(5.5,3.5,abs(b)); s*=1.-.75*clamp(w,0.,1.)/(1.+max(0.,-al-60.)*.012); }
  return s; }
vec3 lit(vec3 a,vec3 N,float sh,float ao){ float d=max(dot(N,uSun),0.); return a*(uSunC*d*sh+mix(uAmbG,uAmbS,N.y*.5+.5)*ao); }
float ggx(vec3 N,vec3 H,float r){ float a=r*r,a2=a*a,d=max(dot(N,H),0.); d=d*d*(a2-1.)+1.; return a2/(PI*d*d); }
`;
// Her malzemenin bir de gölge haritası için boş kopyası olur.
export function mat(vs,fs,un={},o={}){ const uniforms={...U,...un}, m=new THREE.ShaderMaterial({uniforms,vertexShader:COMMON+vs,fragmentShader:COMMON+LIT+fs,...o}); if(!o.transparent) m.userData.depth=new THREE.ShaderMaterial({uniforms,vertexShader:COMMON+vs,fragmentShader:o.cut||'void main(){ gl_FragColor=vec4(1.); }',side:THREE.DoubleSide}); return m; }
export function textures(){ // 3B bulut gürültüsü: R geniş kümeler, G ince ayrıntı
  const n=48, d=new Uint8Array(n*n*n*2), W=f=>{ const p=new Float32Array(f*f*f*3).map(()=>rnd()); return (x,y,z)=>{ x*=f;y*=f;z*=f; const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z); let m=9; for(let a=-1;a<2;a++) for(let b=-1;b<2;b++) for(let c=-1;c<2;c++){ const I=i+a,J=j+b,K=k+c,q=(((I+f)%f)*f*f+((J+f)%f)*f+(K+f)%f)*3, X=I+p[q]-x,Y=J+p[q+1]-y,Z=K+p[q+2]-z, e=X*X+Y*Y+Z*Z; if(e<m) m=e; } return 1-Math.min(1,Math.sqrt(m)); }; }, a=W(4),b=W(8),c=W(14);
  let q=0; for(let z=0;z<n;z++) for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const X=x/n,Y=y/n,Z=z/n, A=a(X,Y,Z),B=b(X,Y,Z),C=c(X,Y,Z); d[q++]=clamp(A*.68+B*.32)*255; d[q++]=clamp(B*.45+C*.55)*255; }
  const t=new THREE.Data3DTexture(d,n,n,n); t.format=THREE.RGFormat; t.minFilter=t.magFilter=THREE.LinearFilter; t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping; t.unpackAlignment=1; t.needsUpdate=true; U.uN3.value=t;
  // döşenebilir dalga eğimleri
  const N=256, w=new Uint8Array(N*N*4), ws=[]; for(let i=0;i<46;i++){ const k=2+Math.floor(Math.pow(rnd(),1.7)*30), g=rnd(-1.1,1.1); ws.push([Math.round(k*Math.cos(g)),Math.round(k*Math.sin(g)),rnd(6.28),1/Math.pow(k,.95)]); }
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ let dx=0,dy=0,h=0; for(const [a,b,p,m] of ws){ const f=(a*x+b*y)/N*6.2832+p, c=Math.cos(f)*m; dx+=c*a; dy+=c*b; h+=Math.sin(f)*m; } const i=(y*N+x)*4; w[i]=clamp(.5+dx*.035)*255; w[i+1]=clamp(.5+dy*.035)*255; w[i+2]=clamp(.5+h*.22)*255; w[i+3]=255; }
  const wt=new THREE.DataTexture(w,N,N); wt.wrapS=wt.wrapT=THREE.RepeatWrapping; wt.minFilter=THREE.LinearMipmapLinearFilter; wt.magFilter=THREE.LinearFilter; wt.generateMipmaps=true; wt.anisotropy=8; wt.needsUpdate=true; U.uWave.value=wt; }
// ---- Günün saatleri: 0 öğleden sonra ... 6 gün batımı, 8 gece ----
const KEYS=[ // p, yükseklik°, yön°, güneş, tepe, ufuk, gök dolgusu, yer dolgusu, parıltı
 [0,27,48,[3.5,2.75,1.95],[.055,.17,.52],[.50,.63,.80],[.40,.52,.76],[.30,.25,.19],[1.0,.72,.42]],
 [3,17,62,[3.6,2.35,1.35],[.06,.16,.46],[.70,.66,.66],[.38,.45,.64],[.32,.24,.17],[1.3,.75,.38]],
 [5,9,74,[3.5,1.75,.78],[.09,.17,.41],[.88,.58,.40],[.36,.35,.50],[.30,.20,.15],[1.7,.75,.30]],
 [6.5,3.5,83,[3.0,1.05,.36],[.085,.115,.30],[.92,.40,.22],[.32,.25,.38],[.22,.13,.12],[1.9,.60,.20]],
 [7.4,-4,90,[.5,.15,.08],[.03,.045,.14],[.36,.16,.16],[.13,.12,.23],[.07,.05,.07],[.7,.22,.12]],
 [8,-14,94,[.20,.26,.42],[.007,.014,.042],[.028,.042,.085],[.055,.075,.15],[.03,.026,.035],[.02,.03,.05]]];
export function setDay(p){ let i=0; while(i<KEYS.length-2&&p>KEYS[i+1][0]) i++; const a=KEYS[i], b=KEYS[i+1], t=clamp((p-a[0])/(b[0]-a[0])), el=lerp(a[1],b[1],t)*Math.PI/180, az=lerp(a[2],b[2],t)*Math.PI/180, d=(q,e,z)=>q.value.set(-Math.sin(z)*Math.cos(e),Math.sin(e),Math.cos(z)*Math.cos(e));
  d(U.uDisk,el,az); if(p<7.4) d(U.uSun,Math.max(el,.05),az); else U.uSun.value.set(.55,.62,.55).normalize(); [['uSunC',3],['uZen',4],['uHor',5],['uAmbS',6],['uAmbG',7],['uGlow',8]].forEach(([k,j])=>U[k].value.set(...a[j].map((v,q)=>lerp(v,b[j][q],t)))); const g=Math.abs(p-7.4); if(g<.25) U.uSunC.value.multiplyScalar(g/.25); U.uNight.value=smooth(5.9,7.5,p); }
