// Arazi: CDLOD ızgarası + zemin malzemesi (kar, yol, yaprak, ot, kaya, asfalt, su birikintisi, buz)
import * as T from 'three'; import {N,O} from './fizik.js'; import {U,G0,CIK,HERK,pay,mal,ARG,ARGU} from './ortak.js';
export function araziDoku(D){ // yükseklik, eğim, yol indeksi, pist verisi
  const h=new T.DataTexture(D.H,N,N,T.RedFormat,T.FloatType); h.internalFormat='R32F'; h.needsUpdate=true; U.uH.value=h;
  const g=new Float32Array(2),e=new Uint16Array(N*N*2),hf=T.DataUtils.toHalfFloat,H=D.H; for(let j=1;j<N-1;j++) for(let i=1;i<N-1;i++){ const p=j*N+i,a=H[p-N-1],b=H[p-N],c=H[p-N+1],d=H[p-1],f=H[p+1],k=H[p+N-1],l=H[p+N],m=H[p+N+1]; e[p*2]=hf(((c-a)+4*(f-d)+(m-k))/12); e[p*2+1]=hf(((k-a)+4*(l-b)+(m-c))/12); }
  const eg=new T.DataTexture(e,N,N,T.RGFormat,T.HalfFloatType); eg.internalFormat='RG16F'; eg.magFilter=T.LinearFilter; eg.minFilter=T.LinearMipmapLinearFilter; eg.generateMipmaps=true; eg.needsUpdate=true; U.uEg.value=eg;
  const I=new Uint16Array(N*N).fill(65535),U2=new Float32Array(N*N).fill(1e9),r=22; for(let q=0;q<D.n;q++){ const x=D.px[q]+O,z=D.pz[q]+O,x0=Math.max(0,Math.ceil(x-r)),x1=Math.min(N-1,x+r|0),z0=Math.max(0,Math.ceil(z-r)),z1=Math.min(N-1,z+r|0); for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++){ const s=(i-x)**2+(j-z)**2,p=j*N+i; if(s<U2[p]&&s<r*r){ U2[p]=s; I[p]=q; } } }
  const pi=new T.DataTexture(I,N,N,T.RedIntegerFormat,T.UnsignedShortType); pi.internalFormat='R16UI'; pi.needsUpdate=true; U.uPI.value=pi;
  const w=256,sat=Math.ceil(D.n*2/w),P=new Float32Array(w*sat*2*4); for(let q=0;q<D.n;q++){ const o=q*8; P[o]=D.px[q]; P[o+1]=D.pz[q]; P[o+2]=D.tx[q]; P[o+3]=D.tz[q]; P[o+4]=D.pw[q]; P[o+5]=D.pk[q]; P[o+6]=D.pgol[q]; P[o+7]=D.pisl[q]; } const pd=new T.DataTexture(P,w,sat*2,T.RGBAFormat,T.FloatType); D.cizK={P,o:w*sat*4,pd}; pd.internalFormat='RGBA32F'; pd.needsUpdate=true; U.uPD.value=pd; U.uL.value=D.L; D.yakinI=I; }
// yol çizgisinin verisi (uPD'nin alt yarısı): yanal yer, çıkılabilecek hız, fren bölgesi
export function cizgiYaz(D,V){ const {P,o,pd}=D.cizK,n=D.n,A=new Float32Array(n*3); for(let i=0;i<n;i++){ const a=(i-4+n)%n,b=(i+4)%n,iv=(V[b]*V[b]-V[a]*V[a])/(16*D.ds),t=Math.min(1,Math.max(0,(-iv-1.1)/2.2)); A[i*3]=D.pcz[i]*.86; A[i*3+1]=V[i]*.95; A[i*3+2]=t*t*(3-2*t); } for(let i=0;i<n;i++) for(let k=0;k<2;k++){ const j=(i+k)%n; for(let c=0;c<3;c++) P[o+(i*2+k)*4+c]=A[j*3+c]; } pd.needsUpdate=true; }
export const YUK=/*glsl*/`
uniform sampler2D uH;
#ifdef DENIZ
uniform sampler2DArray uBol; // 0: gevşek kum, yosun, ıslak, su duvarına uzaklık; 1: bazalt, taş döşeme, mercan, kuru
#else
uniform sampler2D uBol; 
#endif
vec4 bsp(float u){ float u2=u*u,u3=u2*u; return vec4(1.-3.*u+3.*u2-u3,3.*u3-6.*u2+4.,-3.*u3+3.*u2+3.*u+1.,u3)/6.; }
float yuk(vec2 p){ vec2 f=clamp(p+768.,2.,1531.); ivec2 i=ivec2(floor(f)); vec2 u=f-vec2(i); vec4 a=bsp(u.x),b=bsp(u.y); float h=0.; for(int j=0;j<4;j++){ ivec2 q=i+ivec2(-1,j-1); h+=b[j]*dot(a,vec4(texelFetch(uH,q,0).r,texelFetch(uH,q+ivec2(1,0),0).r,texelFetch(uH,q+ivec2(2,0),0).r,texelFetch(uH,q+ivec2(3,0),0).r)); } return h; }
#ifdef DENIZ
vec3 bolge(vec2 p){ return textureLod(uBol,vec3((p+768.5)/1536.,0.),0.).rgb; }
// yol kenarına yığılmış kum: x yükseklik, y yanal eğim, z güneş payı, w dip karanlığı
vec4 kumbet(vec2 p,Yol y,float kar){ float e=abs(y.d)-y.w; if(y.var<.5||e<-.6||e>3.5) return vec4(0.,0.,1.,1.); float ya=y.d<0.?-1.:1.,t=y.s*6.2831853/uL,b=.5+.5*sin(t*511.+ya*1.9)*sin(t*187.+ya*.7),c=.5+.5*sin(t*1297.+ya); float m=.62+(b-.5)*.36,h=(.085+.075*b+.03*c)*SM(.40,.80,kar); if(h<.004) return vec4(0.,0.,1.,1.); float gi=.29+.07*c,gd=.86,g=e<m?gi:gd,u=(e-m)/g; if(abs(u)>3.) return vec4(0.,0.,1.,1.); float k=h*exp(-u*u); vec2 L=normalize(uS.xz); float th=uS.y/length(uS.xz),sl=dot(L,vec2(-y.t.y,y.t.x)),s=0.; for(int i=1;i<3;i++){ float q=float(i)*.16,v=abs(y.d+sl*q)-y.w-m; v/=v<0.?gi:gd; s=max(s,h*exp(-v*v)-k-q*th); } float ic=(e-m+gi*1.3)/.26; return vec4(k,-2.*u/g*k*ya,1.-SAT(s*20.)*.8,1.-.16*exp(-ic*ic)*SAT(h*9.)); }
// görünen gevşek kum kalınlığı (m)
float karKal(vec2 p,Yol y,float kar){ float e=abs(y.d)-y.w,k=mix(.050,.13,SM(-.6,2.2,e)); return k*SM(.25,.70,kar)+kumbet(p,y,kar).x; }
#else
vec3 bolge(vec2 p){ return textureLod(uBol,(p+768.5)/1536.,0.).rgb; }
float golSin(vec2 p){ vec2 e=p-vec2(486.,-296.); float a=atan(e.y,e.x); return length(e)-(112.+16.*sin(a*2.+.6)+9.*sin(a*3.+2.)+7.*sin(a*5.)); }
// yol kenarına kürünmüş kar: x yükseklik, y yanal eğim, z güneş payı, w dip karanlığı
vec4 kumbet(vec2 p,Yol y,float kar){ float e=abs(y.d)-y.w; if(y.var<.5||e<-.6||e>3.5) return vec4(0.,0.,1.,1.); float gl=(p.x>300.&&p.y<-160.)?SM(1.,-3.,golSin(p)):0.,ya=y.d<0.?-1.:1.,t=y.s*6.2831853/uL,b=.5+.5*sin(t*511.+ya*1.9)*sin(t*187.+ya*.7),c=.5+.5*sin(t*1297.+ya); float m=mix(.62,.90,gl)+(b-.5)*.36,h=(.15+.11*b+.045*c)*mix(SM(.45,.85,kar),.58,gl); if(h<.004) return vec4(0.,0.,1.,1.); float gi=.27+.07*c,gd=.80,g=e<m?gi:gd,u=(e-m)/g; if(abs(u)>3.) return vec4(0.,0.,1.,1.); float k=h*exp(-u*u); vec2 L=normalize(uS.xz); float th=uS.y/length(uS.xz),sl=dot(L,vec2(-y.t.y,y.t.x)),s=0.; for(int i=1;i<3;i++){ float q=float(i)*.30,v=abs(y.d+sl*q)-y.w-m; v/=v<0.?gi:gd; s=max(s,h*exp(-v*v)-k-q*th); } float ic=(e-m+gi*1.3)/.26; return vec4(k,-2.*u/g*k*ya,1.-SAT(s*16.)*.8,1.-.20*exp(-ic*ic)*SAT(h*7.)); }
// görünen kar kalınlığı (m): yolda ince, dışarıda kalın
float karKal(vec2 p,Yol y,float kar){ float e=abs(y.d)-y.w,k=mix(.055,.20,SM(-.6,2.2,e)); if(y.gol>.5||(p.x>300.&&p.y<-160.)) k=mix(.012,k,SM(-2.,5.,golSin(p))); return k*SM(.30,.72,kar)+kumbet(p,y,kar).x; }
#endif
`;
const VS=/*glsl*/`
in vec4 aD; out vec3 vP; out float vKal; out vec4 vSis;
#ifdef IZ
out float vIz;
#endif

uniform vec2 uMor[10]; uniform float uNg; uniform vec3 uGz;
void main(){ int L=int(aD.w+.5); vec2 g=position.xz; vec2 p=aD.xy+g/uNg*aD.z; float D=distance(uGz,vec3(p.x,uGz.y*.5+.5*uGz.y,p.y)); float k=SAT((D-uMor[L].x)*uMor[L].y); vec2 f=fract(g*.5)*2.; p-=f*k*(aD.z/uNg); float h=yuk(p); Yol y=yolKoor(p); float kar=bolge(p).r; vKal=karKal(p,y,kar); vec3 P=vec3(p.x,h+vKal,p.y); 
#ifdef IZ
 vIz=izYuk(p,vKal,distance(uGz,vec3(p.x,uGz.y*.5+.5*uGz.y,p.y))); P.y+=vIz;
#endif
 vP=P; vSis=sisAl(P); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }
`;
const FS=/*glsl*/`
in vec3 vP; in float vKal; in vec4 vSis; layout(location=0) out vec4 oC;
#ifdef IZ
in float vIz;
#endif
uniform sampler2D uEg; uniform sampler2DArray uZr,uZn; uniform float uYan; 
vec4 R(int k,vec2 uv){ return texture(uZr,vec3(uv,float(k))); } 
vec3 Nn(int k,vec2 uv){ return texture(uZn,vec3(uv,float(k))).rgb; }
const float TT[9]=float[9](4.,4.,2.8,2.4,2.4,8.,4.,2.8,10.);
struct Mz{ vec3 c; vec2 n; float h; }; // renk, eğim (u,v), yükseklik
Mz al(int k,vec2 p){ vec2 uv=p/TT[k]; Mz m; m.c=R(k,uv).rgb; vec3 n=Nn(k,uv); m.n=(n.xy*2.-1.)*vec2(1.,-1.); m.h=n.z; return m; }
float gUz=0.;
Mz al2(int k,vec2 p,float g){ Mz a=al(k,p); if(uYan>.5){ g=max(g*.7,gUz); Mz b=al(k,p.yx*vec2(.23,-.23)+3.1); a.c=mix(a.c,b.c,g); a.n=mix(a.n,b.n*.7,g); a.h=mix(a.h,b.h,g); } return a; }
Mz kar(Mz a,Mz b,float t){ Mz m; m.c=mix(a.c,b.c,t); m.n=mix(a.n,b.n,t); m.h=mix(a.h,b.h,t); return m; }
void main(){
  vec3 P=vP,V=uKam-P; float D=length(V); V/=D; vec2 p=P.xz;
#ifdef IZ
  p=izKay(p,V,D,vIz,vKal);
#endif
  vec2 uv0=(p+768.5)/1536.; vec2 g=texture(uEg,uv0).rg; float eg=length(g); vec3 z=texture(uBol,uv0).rgb; vec4 n1=texture(uGur,p*.0061),n2=texture(uGur,p*.047+.3),n3=texture(uGur,p*.31); Yol y=yolKoor(p); gUz=SM(14.,55.,D)*.8; vec4 kb=kumbet(p,y,z.r); g+=vec2(-y.t.y,y.t.x)*kb.y; vec3 N0=normalize(vec3(-g.x,1.,-g.y));
  float ed=abs(y.d)-y.w+(n2.g-.5)*1.3+(n3.g-.5)*.5; float yol=y.var*(1.-SM(-.35,.35,ed)); vec2 sd=vec2(y.d,y.s); 
  float kaya=SM(.62,.98,eg+(n2.r-.5)*.35)*(1.-yol); float gol=0.; if(p.x>300.&&p.y<-160.) gol=SM(1.2,-1.2,golSin(p)+(n2.g-.5)*2.);
  // --- kar örtüsü önce: tam örten yerde alttaki dokular okunmaz (sonuç aynı, iş yarıya iner)
  float kr=z.r; float ks=SM(.30,.68,kr+(n2.g-.5)*.34+(n1.r-.5)*.2); ks*=1.-SM(.75,1.15,eg+(n3.r-.5)*.3)*.9; float ko=ks; if(gol>.01){ float o=SM(.40,.62,n1.g*.5+n2.r*.35+n3.g*.15); if(y.var>.5){ float sr=abs(y.d)-y.w+(n2.g-.5)*1.4,ic=SM(-.2,-1.8,sr); o=mix(mix(o,SAT(o*.7+.5),SM(.2,1.6,sr)*SM(21.,13.,abs(y.d))),o*.45,ic); o=max(o,SM(.03,.09,kb.x)*1.1); } ko=mix(ko,o*.9*ks,gol); }
  // --- alt zemin
  Mz m=Mz(vec3(.5),vec2(0.),.5); vec3 nd=vec3(0.); float pur=.92,isl=z.b; if(ko<.58){ if(gol>=.999) m.h=yol>.44?Nn(2,sd/2.8).b:Nn(4,p/2.4).b;
  float dere=(p.x>-240.&&p.y>150.)?SM(11.6,10.4,P.y+(n2.g-.5)*.8):0.; dere*=1.-SM(.45,.55,y.isl*yol); dere*=1.-SM(.2,.6,isl);
  if(yol<.44&&gol<.999){ float t=SM(.42,.60,n1.g*.55+n2.r*.45+.10*z.g); m=al2(4,p,n1.r); m.c*=mix(vec3(1.),vec3(.93,.86,.74),n1.r); if(t>.01){ Mz q=al(2,p*1.13); q.c*=vec3(.92,.88,.84); m=kar(m,q,SM(.0,.35,t*1.35-m.h*.4)); }
   if(dere>.01){ Mz q=al(7,p); m=kar(m,q,SM(.1,.5,dere*1.4-m.h*.3)); } }
  if(yol>.005&&gol<.999){ Mz q; float as=y.isl; if(as>.5){ q=al(6,sd); q.c*=1.; } else { q=al2(2,sd,.35*n1.g); float te=exp(-pow((abs(y.d+.25*sin(y.s*.021))-.85)/.38,2.)); q.c*=mix(vec3(1.),vec3(.80,.78,.76),te*.55); q.n*=1.-.45*te; } if(dere>.2&&as<.5) q=kar(q,al(7,sd),.5*SM(.2,.8,dere)); m=kar(m,q,SM(.08,.42,yol*1.25-m.h*.22*(1.-yol))); } // nd: dünya uzayında normal sapması
  { vec3 du=vec3(-y.t.y,0.,y.t.x),dv=vec3(y.t.x,0.,y.t.y); float q=step(.5,yol); nd=mix(vec3(m.n.x,0.,m.n.y),du*m.n.x+dv*m.n.y,q); }
  if(kaya>.01){ vec3 b=abs(N0); b.y=0.; b=pow(b,vec3(3.)); b/=b.x+b.z+1e-4; vec3 c=vec3(0.),nn=vec3(0.); float h=0.; if(b.z>.02){ Mz a=al(5,vec2(p.x,P.y)*.8); c+=a.c*b.z; nn+=vec3(a.n.x,a.n.y,0.)*b.z; h+=a.h*b.z; } if(b.x>.02){ Mz a=al(5,vec2(p.y+3.3,P.y)*.8); c+=a.c*b.x; nn+=vec3(0.,a.n.y,a.n.x)*b.x; h+=a.h*b.x; } float t=SM(.15,.6,kaya*1.3-m.h*.3); c*=mix(vec3(1.),vec3(.95,.84,.76),n1.g*.8); m.c=mix(m.c,c,t); nd=mix(nd,nn*1.1,t); m.h=mix(m.h,h,t); }
  // --- yapraklar
  float yp=z.g*(1.-kaya*.8); if(yp>.02){ float o=SM(.30,.75,n1.g*.6+n2.r*.5); float c=yp*(.62+.55*o); float iz2=y.var*yol*(.46+.54*exp(-pow((abs(y.d+.25*sin(y.s*.021))-.95)/.60,2.))); c*=1.-.84*iz2*(1.-.42*SM(.45,.7,n2.g)); c+=yp*y.var*.30*exp(-pow((ed-.35)/.55,2.)); c*=1.-y.isl*.6; Mz q=al2(3,p,.5*n1.r); float t=SM(.0,.22,c*1.5-(1.-q.h)*.95-m.h*.12); m.c=mix(m.c,q.c,t); nd=mix(nd,vec3(q.n.x,0.,q.n.y),t); pur=mix(pur,.70,t); }
  // --- buz
  if(gol>.01){ vec2 q=p-V.xz/max(V.y,.12)*.10; Mz a=al(8,p),b=al(8,q*1.0+4.); vec3 c=mix(b.c*.75,a.c,.55); m.c=mix(m.c,c,gol); nd=mix(nd,vec3(a.n.x,0.,a.n.y),gol); pur=mix(pur,.10,gol); }
  }
  // --- kar
  float ezik=0.; vec3 kc=vec3(.90,.93,.985);
  if(ko>.01){ Mz q=al2(0,p,.5); vec3 kn=vec3(q.n.x,0.,q.n.y); kc=q.c; float ye=y.var*(1.-SM(-1.1,.5,ed))*(1.-gol); if(ye>.01){ Mz e=al(1,sd); vec3 du=vec3(-y.t.y,0.,y.t.x),dv=vec3(y.t.x,0.,y.t.y); float t=SM(0.,.5,ye*1.3-q.h*.3); kc=mix(kc,e.c*mix(1.,.93,n2.r),t); kn=mix(kn,(du*e.n.x+dv*e.n.y),t); ezik=t; float te=exp(-pow((abs(y.d+.3*sin(y.s*.017))-.82)/.30,2.))*SM(.35,.62,n2.r*.6+n1.g*.4); kc=mix(kc,vec3(.42,.36,.30),te*.30*t); }
    float t=SM(-.05,.28,ko*1.35-m.h*.42-.08); m.c=mix(m.c,kc,t); nd=mix(nd,kn,t); pur=mix(pur,mix(.62,.42,ezik),t); ko=t; }
#ifdef IZ
  vec2 izn; float izg; vec4 iz=izOku(p,D,vKal,izn,izg); float ck=SM(.004,.026,iz.x)*(1.-gol*.4),asn=SAT(iz.w*1.15);
  { float ac=ck*asn*yol*(1.-gol); // yolda çok geçilen yer: alt zemin görünür
    vec3 alt=mix(vec3(.40,.35,.29),vec3(.60,.60,.62),n3.g); vec3 sk=mix(m.c*vec3(.80,.86,.95),alt,SAT(ac*1.15-.18-n2.g*.25)*.75); m.c=mix(m.c,sk,ck*ko); pur=mix(pur,.40,ck*ko*.8); 
    if(gol>.01&&ck>0.){ float si=ck*gol; Mz a=al(8,p); m.c=mix(m.c,mix(a.c*.8,vec3(.75,.82,.88),iz.z*.35),si*.85); ko*=1.-si*.9; pur=mix(pur,.12,si); }
    if(ko<.5&&yol+z.g>.05){ float k2=ck*(1.-ko); vec3 tp=mix(vec3(.20,.125,.07),vec3(.05),y.isl*yol); m.c=mix(m.c,tp*(1.+.35*iz.z),k2*(.62+.3*asn)*(1.-.75*y.isl*yol)); }
    float gu=mix(1.,.25,y.isl*yol)*mix(1.,.35,gol); nd=nd*(1.-ck*.55)+vec3(izn.x,0.,izn.y)*gu; m.c=mix(m.c,m.c*1.04,SM(.004,.02,iz.y)*ko); }
#endif
  // --- ıslaklık ve su birikintisi
  float su=0.,film=0.; if(isl>.02){ film=SM(.15,.75,isl)*(1.-ko); float hz=P.y-10.6; su=film*SM(.004,-.012,hz+(m.h-.5)*.010)*SM(.35,.05,eg); { float cu=SM(.47,.60,n1.g*.5+n2.g*.5)*(1.-yol)*SM(.16,.05,eg)*SM(.4,.85,isl); su=max(su,film*SM(.05,.30,cu*1.15-m.h*.42)); } m.c*=mix(1.,.55,film*(1.-.4*yol)); pur=mix(pur,.38,film); }
  if(P.y<10.35&&p.x>-240.&&p.y>150.&&isl<.5){ float q=SM(10.35,10.05,P.y); m.c*=mix(1.,.5,q); pur=mix(pur,.35,q); }
  float yn=SM(160.,20.,D)*.75+.25; vec3 N=normalize(N0+nd*vec3(1.,.6,1.)*yn*(1.-su)); 
  vec2 b=pismis(p,y)*mix(vec2(1.),kb.zw,ko); float ndl=dot(N,uS); float di=mix(max(ndl,0.),SAT((ndl+.28)/1.28)*.92,ko*.75); 
#ifdef IZ
  b.x*=mix(1.,izg,1.-y.isl*yol*.8); b.y*=1.-ck*.28;
#endif
  if(uAs>0&&D<75.){ bool yk=false; for(int i=0;i<uAs;i++){ vec2 q=P.xz-uAk[i].xz; yk=yk||dot(q,q)<81.; } if(yk){ b.x*=aracGol(P+vec3(0.,.01,0.)); b.y*=aracAO(P); } }
  vec3 I=uGunC*di*b.x+ambi(N)*b.y; I+=uGunC*vec3(1.,.9,.8)*.07*b.y*ko; vec3 c=m.c*I;
  // --- yansıma / parlaklık
  vec3 Hh=normalize(V+uS); float nh=max(dot(N,Hh),0.),nv=max(dot(N,V),.03),fr=us5(1.-nv); float a2=pur*pur; a2*=a2; float dd=nh*nh*(a2-1.)+1.; float sp=a2/(3.1416*dd*dd)*.25/max(.1,mix(nv,1.,.5)); float F0=mix(.035,.02,ko); vec3 r=reflect(-V,N); r.y=abs(r.y)+.02; 
  c+=uGunC*b.x*max(ndl,0.)*min(sp,24.)*(F0+(1.-F0)*fr*.5); float yg=(1.-pur)*(1.-pur); c+=gokR(normalize(r))*(F0+(1.-F0)*fr)*yg*b.y; 
#ifdef PARILTI
  if(ko>.3&&D<16.){ vec2 q=floor(p*190.); float e=hs(q),e2=hs(q+17.3); vec3 rn=normalize(vec3(e-.5,.55,e2-.5)); float s=SM(.990,1.,dot(rn,Hh)); c+=uGunC*b.x*s*2.6*SM(16.,3.,D)*ko*(1.-ezik*.5); }
#endif
#ifdef YANS
  { float fl=film*(1.-kaya)*mix(.35,1.,y.isl*yol); if(max(fl,su)>.01||gol>.01) c=yansit(c,P,V,N,su,fl,gol*(1.-ko),b,D); }
#endif
  { vec4 q=cizgi(y,D,V.y,ko,dot(c,vec3(.2126,.7152,.0722))); c=mix(c,q.rgb,q.a); }
  oC=CIKIS(mix(c,vSis.rgb,vSis.a)); }
`;
const FSY=/*glsl*/`
in vec3 vP; in float vKal; in vec4 vSis; layout(location=0) out vec4 oC;
uniform sampler2D uEg; uniform sampler2DArray uZr,uZn;
void main(){ vec3 P=vP; vec2 p=P.xz,uv0=(p+768.5)/1536.; vec2 g=texture(uEg,uv0).rg; float eg=length(g); vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec3 z=texture(uBol,uv0).rgb; vec4 n2=texture(uGur,p*.047+.3); Yol y=yolKoor(p); float yol=y.var*(1.-SM(-.35,.35,abs(y.d)-y.w)); float kaya=SM(.62,.98,eg+(n2.r-.5)*.35)*(1.-yol);
 vec3 c=mix(vec3(.20,.17,.085),vec3(.30,.27,.22),n2.r); c=mix(c,mix(vec3(.30,.27,.24),vec3(.05),y.isl),yol); if(kaya>.01){ vec3 b=abs(N); vec3 k=texture(uZr,vec3((b.x>b.z?vec2(p.y,P.y):vec2(p.x,P.y))*.1,5.)).rgb; c=mix(c,k,kaya); } c=mix(c,vec3(.44,.185,.045)*(.7+.6*n2.g),z.g*(1.-kaya)*.8*(1.-yol*.5)); float ks=SM(.30,.68,z.r+(n2.g-.5)*.34)*(1.-SM(.75,1.15,eg)*.9); if(p.x>300.&&p.y<-160.) ks*=mix(1.,.5,SM(1.,-1.,golSin(p))); c=mix(c,vec3(.88,.91,.96),ks); vec2 b=pismis(p,y); oC=CIKIS(mix(c*(uGunC*max(0.,dot(N,uS))*b.x+ambi(N)*b.y),vSis.rgb,vSis.a)); }
`;
export class Arazi{
  constructor(D,ops){ this.D=D; const ng=this.ng=ops.ng??32; this.enk=ops.enk??8; const g=new T.InstancedBufferGeometry(),v=[],ix=[]; for(let j=0;j<=ng;j++) for(let i=0;i<=ng;i++) v.push(i,0,j); for(let j=0;j<ng;j++) for(let i=0;i<ng;i++){ const a=j*(ng+1)+i,b=a+1,c=a+ng+1,d=c+1; if((i+j)&1) ix.push(a,c,b,b,c,d); else ix.push(a,c,d,a,d,b); } g.setAttribute('position',new T.Float32BufferAttribute(v,3)); g.setIndex(ix); this.mx=700; this.a=new T.InstancedBufferAttribute(new Float32Array(this.mx*4),4); this.a.setUsage(T.DynamicDrawUsage); g.setAttribute('aD',this.a); g.instanceCount=0; g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);
    this.lv=[]; for(let s=this.enk;s<=512;s*=2) this.lv.push(s); const mor=[...Array(10)].map(()=>new T.Vector2(1e6,1)); this.mor=mor; this.menzil(ops.men??2.6); this.gz=new T.Vector3();
    this.m=mal({glslVersion:T.GLSL3,defines:{...(ops.def||{})},uniforms:{...pay(...HERK,...ARGU,'uH','uEg','uBol'),uZr:{value:null},uZn:{value:null},uYan:{value:ops.yan??1},uMor:{value:mor},uNg:{value:ng},uGz:{value:this.gz},...(ops.uni||{})},vertexShader:G0+YUK+(ops.izV||'')+VS,fragmentShader:G0+CIK+YUK+(ops.yalin?'':ARG)+(ops.izF||'')+(ops.yanF||'')+(ops.fs||(ops.yalin?FSY:FS))}); this.mesh=new T.Mesh(g,this.m); this.mesh.frustumCulled=false; this.mesh.matrixAutoUpdate=false; this.piramit(); this.fr=new T.Frustum(); this.mt=new T.Matrix4(); this.kutu=new T.Box3(); this.L=[]; }
  menzil(k){ this.men=this.lv.map(s=>s*k); this.men[this.men.length-1]=1e6; this.men.forEach((R,i)=>{ const a=R*.72; this.mor[i].set(a,1/(R*.98-a)); }); } // ayrıntı uzaklığı
  // yalnız görülebilen hücreler (deniz: su duvarının arkasında kalan taban çizilmez). K: 256² alan, <0 hava
  gorunur(K,pay){ const n=N/8,A=this.gz8=new Uint8Array(n*n); for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const x0=i*8/6|0,z0=j*8/6|0,x1=Math.min(255,((i+1)*8-1)/6|0),z1=Math.min(255,((j+1)*8-1)/6|0); let v=0; for(let b=z0;b<=z1;b++) for(let a=x0;a<=x1;a++) if(K[b*256+a]<pay*4) v=1; if(this.pir[8].hi[j*n+i]>58.6) v=1; A[j*n+i]=v; } this.gp={8:A}; let s=8,m=n,l=A; while(s<512){ const k=m/2,o=new Uint8Array(k*k); for(let j=0;j<k;j++) for(let i=0;i<k;i++){ const a=j*2*m+i*2; o[j*k+i]=l[a]|l[a+1]|l[a+m]|l[a+m+1]; } l=o; m=k; s*=2; this.gp[s]=o; } }
  piramit(){ const b=8,n=N/b,H=this.D.H; let lo=new Float32Array(n*n).fill(1e9),hi=new Float32Array(n*n).fill(-1e9); for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const q=(j/b|0)*n+(i/b|0),h=H[j*N+i]; if(h<lo[q]) lo[q]=h; if(h>hi[q]) hi[q]=h; } this.pir={}; this.pir[8]={n,lo,hi}; let s=8,m=n; while(s<512){ const k=m/2,l2=new Float32Array(k*k),h2=new Float32Array(k*k); for(let j=0;j<k;j++) for(let i=0;i<k;i++){ const a=j*2*m+i*2; l2[j*k+i]=Math.min(lo[a],lo[a+1],lo[a+m],lo[a+m+1]); h2[j*k+i]=Math.max(hi[a],hi[a+1],hi[a+m],hi[a+m+1]); } lo=l2; hi=h2; m=k; s*=2; this.pir[s]={n:m,lo,hi}; } }
  guncelle(kam){ this.gz.copy(kam.position); this.mt.multiplyMatrices(kam.projectionMatrix,kam.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.mt); this.L.length=0; const s=512; for(let z=-768;z<768;z+=s) for(let x=-768;x<768;x+=s) this.sec(x,z,this.lv.length-1); this.L.sort((a,b)=>a[4]-b[4]); const n=Math.min(this.L.length,this.mx),A=this.a.array; for(let i=0;i<n;i++){ const q=this.L[i]; A[i*4]=q[0]; A[i*4+1]=q[1]; A[i*4+2]=q[2]; A[i*4+3]=q[3]; } this.a.needsUpdate=true; this.mesh.geometry.instanceCount=n; }
  sec(x,z,L){ const s=this.lv[L],q=this.pir[Math.max(8,s)],b=Math.max(8,s),k=((z+768)/b|0)*q.n+((x+768)/b|0); if(this.gp&&!this.gp[b][k]) return; const lo=q.lo[k]-.5,hi=q.hi[k]+.6,K=this.kutu; K.min.set(x,lo,z); K.max.set(x+s,hi,z+s); if(!this.fr.intersectsBox(K)) return; const c=this.gz,dx=Math.max(x-c.x,0,c.x-x-s),dz=Math.max(z-c.z,0,c.z-z-s),d=Math.hypot(dx,dz); if(L===0||d>this.men[L-1]){ this.L.push([x,z,s,L,d]); return; } const y=s/2; this.sec(x,z,L-1); this.sec(x+y,z,L-1); this.sec(x,z+y,L-1); this.sec(x+y,z+y,L-1); }
}
