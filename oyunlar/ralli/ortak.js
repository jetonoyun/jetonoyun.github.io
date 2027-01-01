// Bütün malzemelerin paylaştığı ışık, gölge, sis ve yol koordinatı (GLSL) + uniform kutusu
import * as T from 'three';
export const SUN=new T.Vector3(-.80,.355,.42).normalize();
// açık haritaya göre gölgelendirici tanımları (1. haritada boş) ve bu tanımlarla malzeme
export const DEF={}; export const mal=o=>new T.ShaderMaterial({...o,defines:{...(o.defines||{}),...DEF}});
export const U={ uZ:{value:0}, uS:{value:SUN}, uGunC:{value:new T.Color(3.75,2.95,2.12)}, uGokC:{value:new T.Color(.40,.57,.90)}, uYerC:{value:new T.Color(.36,.36,.40)}, uSisR:{value:new T.Vector4(.00062,.012,30,1)}, uKam:{value:new T.Vector3()},
  uGol:{value:null}, uSer:{value:null}, uPI:{value:null}, uPD:{value:null}, uGur:{value:null}, uH:{value:null}, uEg:{value:null}, uBol:{value:null}, uBulut:{value:null}, uDag:{value:null}, uL:{value:4137.2}, uYag:{value:new T.Vector3(0,0,0)}, uPoz:{value:1}, uCik:{value:1}, uGk:{value:null}, uGb:{value:null}, uHava:{value:new T.Vector4(0,0,0,0)},
  uGd:{value:null}, uGm:{value:new T.Matrix4()}, uAs:{value:0}, uAk:{value:[...Array(6)].map(()=>new T.Vector4(0,-999,0,1))}, uAb:{value:[...Array(6)].map(()=>new T.Vector4(.9,2,0,1))}, uYn:{value:null}, uYb:{value:new T.Vector4(0,0,0,0)}, uCa:{value:new T.Vector4(0,0,0,.002)}, uTit:{value:0},
  uSuC:{value:new T.Color(0,0,0)}, uSiC:{value:new T.Vector4(0,0,0,0)}, uKrn:{value:new T.Vector4(0,0,0,0)}, uFa:{value:[...Array(12)].map(()=>new T.Vector4())}, uFn:{value:0}, uIsC:{value:[new T.Color(),new T.Color()]} };
export const pay=(...k)=>{ const o={}; for(const a of k) o[a]=U[a]; return o; };
export const HERK=['uZ','uS','uGunC','uGokC','uYerC','uSisR','uKam','uGol','uSer','uPI','uPD','uGur','uL','uPoz','uHava','uCik','uGk','uGb','uDag','uCa','uTit','uSuC','uSiC','uKrn','uFa','uFn','uIsC'];
// GLSL3 ortak parça
export const G0=/*glsl*/`
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2DArray;
uniform float uZ,uL,uPoz,uCik,uTit; uniform vec3 uS,uGunC,uGokC,uYerC,uKam; uniform vec4 uSisR,uHava,uCa; uniform usampler2D uPI;
#ifdef DENIZ
uniform highp sampler2D uPD; uniform mediump sampler2D uGol,uSer,uGur; // ışık ve gürültü 8 bitlik: yarım hassasiyette okunur
#else
uniform sampler2D uGol,uSer,uPD,uGur;
#endif
float sMt(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } vec2 sMt(vec2 a,vec2 b,vec2 x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } vec3 sMt(vec3 a,vec3 b,vec3 x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } vec2 sMt(float a,float b,vec2 x){ return sMt(vec2(a),vec2(b),x); } vec3 sMt(float a,float b,vec3 x){ return sMt(vec3(a),vec3(b),x); }
#define SM(a,b,x) sMt(a,b,x)
#define SAT(x) clamp(x,0.,1.)
#ifndef YN
#define YN 4137.
#endif
#ifndef DENIZ
#define GC uGunC
#define CZP (uGunC.g*.25+uGokC.g)
#else
#define CZP uKrn.w
#endif
struct Yol{ float s,d,w,k,gol,isl; vec2 t; float var; };
Yol yolKoor(vec2 p){ Yol y; y.var=0.; y.s=y.k=y.gol=y.isl=0.; y.d=99.; y.w=4.; y.t=vec2(0.,1.); ivec2 c=ivec2(floor(p+768.5)); if(c.x<0||c.y<0||c.x>1535||c.y>1535) return y; uint i=texelFetch(uPI,c,0).r; if(i>60000u) return y; int q=int(i)*2; ivec2 e=ivec2(q&255,q>>8); vec4 a=texelFetch(uPD,e,0),b=texelFetch(uPD,e+ivec2(1,0),0); vec2 v=p-a.xy; y.t=a.zw; float al=dot(v,a.zw); y.d=dot(v,vec2(-a.w,a.z)); y.k=b.y; al/=max(.3,1.-b.y*y.d); y.s=float(i)*(uL/YN)+al; y.w=b.x; y.gol=b.z; y.isl=b.w; y.var=1.; return y; }
#ifndef DENIZ
// pişmiş ışık: x güneş görünürlüğü, y gök açıklığı
vec2 pismis(vec2 p,Yol y){ float a=abs(y.d); bool ic=y.var>.5&&a<18.; vec2 g=vec2(0.); if(!ic||a>15.) g=texture(uGol,(p+768.)/1536.).rg; if(ic){ float s=mod(y.s,uL),r=floor(s/400.); vec2 uv=vec2((s-r*400.+4.8)/409.6,(r*372.+186.+clamp(y.d,-18.4,18.4)*10.)/4096.); vec2 q=texture(uSer,uv).rg; g=mix(q,g,SM(15.,18.,a)); } return g; }
#else
// Deniz: güneş iki parça gelir (açık havadan ve sudan süzülerek), karanlık çukurda ise lav ve canlı ışığı. pismis() toplamı döndürür, rengi GC'ye, ışıltıyı gIsi'ye yazar
uniform vec3 uSuC,uIsC[2]; uniform vec4 uSiC,uKrn,uFa[12]; uniform int uFn; vec3 gGun=vec3(0.),gIsi=vec3(0.); float gSu=0.;
#define GC gGun
bool cukur(vec2 p){ return p.x<-190.&&p.y<-90.&&(p.y>-372.||dot(p-CK0.xy,CK0.zw)>0.)&&(p.y<-200.||dot(p-CK1.xy,CK1.zw)<0.); }
// su yüzeyinin yere düşürdüğü ışık ağı; güneş yönünde izdüşüm: duvarda, arabada, yerde aynı ağ sürer
float kostik(vec3 P){ vec2 q=P.xz-uS.xz/uS.y*P.y; float a=texture(uGur,q*.155+uZ*vec2(.019,.011)).a,b=texture(uGur,q.yx*.131-uZ*vec2(.013,.021)+.37).a,k=min(a,b); return .22+11.*k*k+.9*k; }
vec2 pismis(vec2 p,Yol y){ float a=abs(y.d); bool ic=y.var>.5&&a<18.; vec3 g=vec3(0.); if(!ic||a>15.) g=texture(uGol,(p+768.)/1536.).rgb; if(ic){ float s=mod(y.s,uL),r=floor(s/400.); vec2 uv=vec2((s-r*400.+4.8)/409.6,(r*372.+186.+clamp(y.d,-18.4,18.4)*10.)/4096.); vec3 q=texture(uSer,uv).rgb; g=mix(q,g,SM(15.,18.,a)); } if(cukur(p)){ gIsi=(uIsC[0]*g.r*g.r+uIsC[1]*g.b*g.b)*(.9+.1*sin(uZ*1.7+p.x*.05)); gGun=vec3(0.); gSu=0.; return vec2(0.,g.g); } gIsi=vec3(0.); float t=g.r+g.b; gSu=g.b/max(t,.004); gGun=mix(uGunC,uSuC,gSu); return vec2(t,g.g); }
// araba farları (yalnız karanlıkta): uFa çiftleri konum+güç, yön+açıklık
vec3 farIsik(vec3 P,vec3 N){ vec3 o=vec3(0.); for(int i=0;i<uFn;i++){ vec3 L=uFa[i*2].xyz-P; float d2=dot(L,L); if(d2>6400.) continue; float d=sqrt(d2); L/=max(d,.1); float c=dot(-L,uFa[i*2+1].xyz),k=SM(uFa[i*2+1].w,uFa[i*2+1].w+.16,c); if(k<=0.) continue; o+=vec3(1.,.93,.80)*(uFa[i*2].w*k*(.35+.65*k)*max(0.,dot(N,L)*.72+.28)*(.16+.84*SM(3.,17.,d))/(1.+d2*.0085)); } return o; }
#endif
vec2 pismisUst(vec3 P,float zem){ vec2 p=P.xz-uS.xz*(max(0.,P.y-zem)/uS.y); return pismis(p,yolKoor(p)); }
#ifndef DENIZ
vec3 gokR(vec3 d){ float y=max(d.y,0.),m=max(dot(d,uS),0.),m2=m*m,m4=m2*m2,m8=m4*m4,m16=m8*m8; vec3 c=mix(vec3(.70,.80,.93),vec3(.115,.27,.60),1.-exp(-y*3.4)); c=mix(c,vec3(.98,.80,.60),exp(-y*9.)*(.30+.55*m2)); c+=vec3(1.,.72,.42)*(m4*m2*.22+m16*m16*m8*.35)*(1.-uHava.x*.7); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.93,.98,1.05),uHava.x*.75); return c*1.06; }
#else
vec3 gokR(vec3 d){ float y=max(d.y,0.),m=max(dot(d,uS),0.),m2=m*m,m4=m2*m2,m8=m4*m4,m16=m8*m8; vec3 c=mix(vec3(.022,.150,.60),vec3(.33,.70,1.02),exp(-y*3.3)); c=mix(c,vec3(.74,.93,1.02),exp(-y*11.)*.60); c+=vec3(1.,.93,.80)*(m4*m2*.12+m16*m16*m8*.42); return c; }
#endif
// sis: rgb renk, a oran. Yavaş değişir; küçük ya da uzak yüzeylerde köşede bir kez hesaplanması yeter
vec4 sisAl(vec3 P){ vec3 v=P-uKam; float D=length(v); vec3 d=v/max(D,.01); float hy=max(0.,min(P.y,uKam.y)-uSisR.z); float yog=uSisR.x*(1.+uHava.y*3.)*mix(1.,.55,SAT(hy/90.)),q=D*yog; float f=1.-exp(-q-q*q*.486); 
#ifdef DENIZ
 return vec4(mix(gokR(normalize(vec3(d.x,max(d.y,.0)*.5+.02,d.z)))*.86,uSiC.rgb,uSiC.a),f*uSisR.w);
#else
 return vec4(gokR(normalize(vec3(d.x,max(d.y,.0)*.5+.02,d.z))),f*uSisR.w);
#endif
}
vec3 sisle(vec3 c,vec3 P){ vec4 s=sisAl(P); return mix(c,s.rgb,s.a); }
vec3 ton(vec3 x){ x*=uPoz; x=max(vec3(0.),x); const mat3 a=mat3(.842479062,.0423282423,.0423756549,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974); const mat3 b=mat3(1.19687900512,-.0528968517574,-.0529716355144,-.0980208811401,1.15190312990,-.0980434501171,-.0990297440797,-.0989611768448,1.15107367264); x=a*x; x=clamp((log2(max(x,vec3(1e-6)))+12.47393)/16.5,0.,1.); vec3 x2=x*x,x4=x2*x2; x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; float l=dot(x,vec3(.2126,.7152,.0722)); x=pow(max(x,vec3(0.)),vec3(1.12)); x=mix(vec3(l),x,1.28); x=b*x; x=pow(max(x,vec3(0.)),vec3(2.2)); return x; }
vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
float us5(float x){ float q=x*x; return q*q*x; }
vec3 ambi(vec3 n){ return mix(uYerC,uGokC,n.y*.5+.5); }
float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// yerdeki silik yol çizgisi: yeşil = gazla, pembe = yavaşla (her zeminde en iyi seçilen iki renk). uCa: güç, oyuncunun hızı, oyuncunun s'i, piksel açısı. Veri: x yanal yer, y çıkılabilecek hız, z fren bölgesi
vec3 cizVeri(float s){ float u=mod(s*YN/uL,YN),f=floor(u); int q=int(f)*2; ivec2 e=ivec2(q&255,(q>>8)+(textureSize(uPD,0).y>>1)); return mix(texelFetch(uPD,e,0).xyz,texelFetch(uPD,e+ivec2(1,0),0).xyz,u-f); }
vec4 cizgi(Yol y,float D,float Vy,float kr,float is){ if(uCa.x<.004||abs(y.d)>y.w) return vec4(0.); float il=y.s-uCa.z; il-=uL*floor(il/uL+.5); float g=uCa.x*SM(0.,6.,il)*SM(200.,120.,il); if(g<.003) return vec4(0.);
 vec3 q=cizVeri(y.s); float l=abs(y.d-q.x),px=D*uCa.w,w=max(.25,px*1.15),a=1.-SM(w-min(w*.7,max(px*.8,.05)),w+max(px*.6,.03),l); if(a<=0.) return vec4(0.);
 float T=4.2,fl=px/max(Vy,.05)/T,e=clamp(fl,.015,.3),u=fract((y.s+l*1.35)/T),k=SM(0.,e,u)*SM(.78+e*.5,.78-e*.5,u); k=mix(k,.80,SM(.20,.50,fl)); a*=k; kr=max(kr,SM(.42,.72,is/CZP));
 float f=q.z*SM(-.5,5.,uCa.y-q.y); vec3 c=mix(vec3(.30,1.,.36),vec3(0.,.31,.06),kr); c=mix(c,mix(vec3(1.,.16,.60),vec3(.66,0.,.30),kr),SM(.16,.34,f)); return vec4(c*max(is*mix(2.2,.95,kr),mix(1.,.34,kr)*CZP),SAT(a*g*(1.+.35*f)*mix(1.,1.6,kr))); }
`;
// renk çıkışı: uCik=1 ekrana (ton eşlemeli), 0 doğrusal (yansıma, sonişlem)
export const GOKF=/*glsl*/`
uniform sampler2D uGk,uGb,uDag;
vec3 gokTam(vec3 d){ vec3 c=gokR(d); float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,d.z)/6.2831853; az=fract(az+1.); float m=max(dot(d,uS),0.); vec2 g=vec2(0.); 
 c+=vec3(1.,.80,.55)*(pow(m,900.)*5.+pow(m,90.)*.55)*(1.-uHava.x*.85); c+=vec3(75.,58.,38.)*smoothstep(.99988,.99996,m)*(1.-uHava.x*.97);
 if(d.y>0.){ float v=1.-pow(el/1.5707963,1./1.55); float u=az+uZ*.00006; vec2 a=dFdx(vec2(az,v)),b=dFdy(vec2(az,v)); a.x-=round(a.x); b.x-=round(b.x); vec4 k=textureGrad(uGk,vec2(u,v),a,b); vec3 kr=k.rgb*k.rgb*6.; c=mix(c,kr,k.a*(1.-uHava.x)); if(uHava.x>.01){ vec4 q=textureGrad(uGb,vec2(u,v),a,b); vec3 r=q.rgb*q.rgb*6.*vec3(.60,.63,.70); float kp=uHava.x*q.a; vec3 al=mix(c,vec3(.50,.55,.62),uHava.x*.55*SM(.5,.0,d.y)); c=mix(al,r,kp); } }
 float dv=(el+.0436332)/.2792527; if(dv<1.){ vec4 k=texture(uDag,vec2(az,1.-max(dv,.004))); vec3 kr=k.rgb*k.rgb*6.; float ag=(1.-uHava.y*.9)*(1.-uHava.x*.35); kr*=mix(vec3(1.),vec3(.60,.66,.76),uHava.x); c=mix(c,kr,k.a*ag*SM(1.,.97,dv)*SM(.0,.10,dv)); }
 if(uHava.w>.01){ float q=acos(clamp(-dot(d,uS),-1.,1.))*57.29578; float t=(q-40.2)/2.4; vec3 r=vec3(exp(-pow((t-.86)/.20,2.)),exp(-pow((t-.55)/.20,2.)),exp(-pow((t-.24)/.22,2.)))+.35*vec3(exp(-pow((t-.02)/.14,2.)),0.,exp(-pow((t-.02)/.14,2.)))*.5; float ic=SM(1.05,.2,(q-34.)/8.)*step(q,42.)*.05; c+=(r*.42+ic)*uHava.w*SM(-.02,.06,d.y); }
 return c; }
`;
export const CIK=/*glsl*/`
// kenar örneklerinde dışa taşan ara değerler eksi olabilir: temizle
vec3 temiz(vec3 c){ float s=c.r+c.g+c.b; return s>=0.&&s<1e6?clamp(c,vec3(0.),vec3(60.)):vec3(.3,.32,.35); }
vec4 cikis(vec3 c){ c=temiz(c); if(uCik>.5) return vec4(srgb(ton(c)),1.); if(uTit>.5) c*=1.+(hs(gl_FragCoord.xy)-.5)*vec3(.014,.014,.028); return vec4(c,1.); }
#define CIKIS(c) cikis(c)
`;
// Yarım hassasiyetli gölgelendirme takımı: renk, eğim ve ışık hesabı için (konumlar hep tam hassasiyette kalır). G0+CIK'ten sonra, ana işlevin önünde kullanılır
export const YRM=/*glsl*/`
precision mediump float;
#undef SM
#define SM(a,b,x) yMt(a,b,x)
float yMt(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
float kar2(float x){ return x*x; }
vec3 ambM(vec3 n){ vec3 a=uYerC,b=uGokC; return mix(a,b,n.y*.5+.5); }
#ifndef DENIZ
vec3 gokM(vec3 d){ vec3 S=uS; float h=uHava.x,y=max(d.y,0.),m=max(dot(d,S),0.),m2=m*m,m4=m2*m2,m8=m4*m4,m16=m8*m8; vec3 c=mix(vec3(.70,.80,.93),vec3(.115,.27,.60),1.-exp(-y*3.4)); c=mix(c,vec3(.98,.80,.60),exp(-y*9.)*(.30+.55*m2)); c+=vec3(1.,.72,.42)*((m4*m2*.22+m16*m16*m8*.35)*(1.-h*.7)); c=mix(c,vec3(.93,.98,1.05)*dot(c,vec3(.33)),h*.75); return c*1.06; }
#else
vec3 gokM(vec3 d){ return gokR(d); }
#endif
// GGX payı: 1-(N.H)^2 çapraz çarpımdan gelir, yarım hassasiyette de parlak noktada bozulmaz
float parM(vec3 N,vec3 H,float pur,float nv,float alt){ float nh=max(dot(N,H),0.),a=pur*pur; vec3 k=cross(N,H); a/=max(a*a*nh*nh+dot(k,k),1e-4); return a*a*.0796/max(alt,nv*.5+.5); }
highp vec4 cikM(vec3 c){ float s=c.r+c.g+c.b; c=s>=0.&&s<3e4?clamp(c,vec3(0.),vec3(60.)):vec3(.3,.32,.35); if(uCik>.5) return vec4(srgb(ton(c)),1.); if(uTit>.5){ highp float h=hs(gl_FragCoord.xy)-.5; return vec4(c*(1.+h*vec3(.014,.014,.028)),1.); } return vec4(c,1.); }
#undef CIKIS
#define CIKIS(c) cikM(c)
`;
export function gurultuDoku(n=256){ // döngüsel: R yumuşak, G orta, B beyaz, A benek
  const r=(()=>{ let s=12345; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; })(); const kat=(k,t)=>{ const g=new Float32Array(k*k).map(()=>r()); return (x,y)=>{ const u=x*k/n,v=y*k/n,i=u|0,j=v|0,a=u-i,b=v-j,A=a*a*(3-2*a),B=b*b*(3-2*b),i2=(i+1)%k,j2=(j+1)%k; return (g[j*k+i]*(1-A)+g[j*k+i2]*A)*(1-B)+(g[j2*k+i]*(1-A)+g[j2*k+i2]*A)*B; }; };
  const f=L=>{ const K=L.map(([k])=>kat(k)),t=L.reduce((a,b)=>a+b[1],0); return (x,y)=>{ let s=0; L.forEach(([,w],q)=>s+=K[q](x,y)*w); return s/t; }; }; const F=[f([[4,1],[8,.6],[16,.36],[32,.2],[64,.1]]),f([[16,1],[32,.7],[64,.5],[128,.3]]),()=>r(),f([[32,1],[64,1]])]; const V=F.map(q=>{ const a=new Float32Array(n*n); let lo=9,hi=-9; for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const v=q(x,y); a[y*n+x]=v; if(v<lo) lo=v; if(v>hi) hi=v; } return a.map(v=>(v-lo)/(hi-lo)*255); });
  const d=new Uint8Array(n*n*4); for(let i=0;i<n*n;i++) for(let c=0;c<4;c++) d[i*4+c]=V[c][i]; const t=new T.DataTexture(d,n,n); t.wrapS=t.wrapT=T.RepeatWrapping; t.magFilter=T.LinearFilter; t.minFilter=T.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t; }

// araçların yere düşen gölgesi: güneş derinlik haritası + araç altı temas karartması
export const ARG=/*glsl*/`
precision highp sampler2DShadow; uniform sampler2DShadow uGd; uniform mat4 uGm; uniform int uAs; uniform vec4 uAk[6],uAb[6];
float aracHar(vec3 P){ vec3 q=(uGm*vec4(P,1.)).xyz; float e=max(abs(q.x-.5),abs(q.y-.5)); if(e>.49||q.z>1.||q.z<0.) return 1.; float r=1.2/1024.; return (texture(uGd,q+vec3(-r,-r*.4,0.))+texture(uGd,q+vec3(r*.7,-r*.5,0.))+texture(uGd,q+vec3(0.,r,0.)))/3.; }
// harita dışındaki arabalar için kaba kutu gölgesi
float aracUz(vec3 P){ float g=0.; for(int i=0;i<uAs;i++){ vec2 d=P.xz-uAk[i].xz; if(dot(d,d)>34.) continue; float s=uAb[i].z,c=uAb[i].w; vec2 L=uS.xz/uS.y; float y0=P.y-uAk[i].y; for(int k=0;k<3;k++){ float h=k==0?.42:k==1?.85:1.25; if(h<y0) continue; vec2 e=d+L*(h-y0); vec2 q=abs(vec2(e.x*c-e.y*s,e.x*s+e.y*c))-uAb[i].xy*(k==2?vec2(.72,.46):vec2(.94,.96))+.25; float m=length(max(q,0.))+min(max(q.x,q.y),0.)-.25; g=max(g,smoothstep(.22,-.16,m)); } } return 1.-g*.96; }
float aracGol(vec3 P){ vec3 q=(uGm*vec4(P,1.)).xyz; float e=max(abs(q.x-.5),abs(q.y-.5)); float u=q.z>1.||q.z<0.?1.:smoothstep(.44,.49,e),g=1.; if(u<1.){ float r=1.35/1024.; g=dot(vec4(texture(uGd,q+vec3(-r,-r*.4,0.)),texture(uGd,q+vec3(r*.4,-r,0.)),texture(uGd,q+vec3(r,r*.4,0.)),texture(uGd,q+vec3(-r*.4,r,0.))),vec4(.25)); } if(u>0.) g=mix(g,aracUz(P),u); return g; }
// uAk: x,y(zemin),z,0  uAb: yarım en, yarım boy, sin, cos
float aracAO(vec3 P){ float o=1.; for(int i=0;i<uAs;i++){ vec2 d=P.xz-uAk[i].xz; if(dot(d,d)>16.) continue; float s=uAb[i].z,c=uAb[i].w; vec2 q=abs(vec2(d.x*c-d.y*s,d.x*s+d.y*c))-uAb[i].xy+.30; float m=length(max(q,0.))+min(max(q.x,q.y),0.)-.30; float h=max(0.,uAk[i].y-P.y+uAk[i].w); o*=mix(1.,mix(.20,1.,smoothstep(-.55,.50,m)),SAT(1.-h*1.1)); } return o; }
`;
export const ARGU=['uGd','uGm','uAs','uAk','uAb'];
// yol boyu yansıma noktaları: sekizyüzlü kareler (128 px) 16'lı ızgara, sqrt(renk/6)
export const PROB=/*glsl*/`
uniform sampler2D uYn; uniform vec4 uYb;
vec2 okta(vec3 d){ d/=abs(d.x)+abs(d.y)+abs(d.z); vec2 p=d.xz; if(d.y<0.) p=(1.-abs(p.yx))*vec2(p.x>=0.?1.:-1.,p.y>=0.?1.:-1.); return p*.5+.5; }
vec3 prob(vec3 d,float l){ if(uYb.w<.5) return gokR(d); vec2 u=(okta(d)*116.+6.)/128.; vec2 a=vec2(mod(uYb.x,16.),floor(uYb.x/16.)),b=vec2(mod(uYb.y,16.),floor(uYb.y/16.)); vec2 g=vec2(16.,8.); vec3 x=textureLod(uYn,(a+u)/g,l).rgb,y=textureLod(uYn,(b+u)/g,l).rgb; x=mix(x,y,uYb.z); return x*x*6.; }
`;
export const PROBU=['uYn','uYb'];
// s boyunca hava: x kapalılık, y sis, z kar, w çisenti
const HV0=[[0,.02,.0,.10,0],[830,.05,.05,.12,0],[950,.0,.12,.05,0],[1130,.10,.10,.10,0],[1400,.30,.20,.42,0],[1620,.18,.10,.06,0],[1720,.0,.0,0,0],[2400,.05,.0,0,0],[2520,.62,.16,0,.35],[2700,.78,.22,0,.55],[2900,.70,.30,0,.40],[3060,.55,.45,.05,.06],[3260,.45,.45,.35,0],[3500,.40,.38,.80,0],[3850,.34,.30,.85,0],[4010,.10,.08,.35,0],[4137.2,.02,.0,.10,0]];
export const HK={hv:null,uyg:null}; // açık haritanın hava tablosu ve ışık kuralı (boşsa 1. harita)
export function havaAl(s,o){ const HV=HK.hv||HV0; let i=1; while(i<HV.length-1&&HV[i][0]<s) i++; const a=HV[i-1],b=HV[i],t=Math.min(1,Math.max(0,(s-a[0])/(b[0]-a[0]))),k=t*t*(3-2*t); return o.set(a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k,a[4]+(b[4]-a[4])*k); }
const G1=[3.75,2.95,2.12],K1=[.40,.57,.90],K2=[.66,.72,.82],Y1=[.36,.36,.40];
export function havaUygula(){ if(HK.uyg) return HK.uyg(); const h=U.uHava.value,x=h.x,g=1-.80*x; U.uGunC.value.setRGB(G1[0]*g*(1-.04*x),G1[1]*g,G1[2]*g*(1+.10*x)); U.uGokC.value.setRGB(...K1.map((a,i)=>a+(K2[i]*1.12-a)*x)); U.uYerC.value.setRGB(...Y1.map(a=>a*(1+.15*x))); }
