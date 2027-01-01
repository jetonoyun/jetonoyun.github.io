// Yapılar, kayalar, eşyalar, seyirciler, balonlar: örneklenmiş çizim + pişmiş köşe güneşi + LOD + kırılan parçalar
import * as T from 'three'; import {U,G0,CIK,GOKF,HERK,pay,ARG,ARGU,YRM,mal} from './ortak.js'; import {HA} from './haritalar.js';
export async function esyaVeri(ac,al){ const m=await al(HA.model||'model/esya.bin','b'),jl=new DataView(m).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(m,4,jl))),h=await ac(m.slice(4+jl)); let p=0; const al8=n=>{ const r=h.subarray(p,p+n); p+=n; return r; }; for(const t of J){ const n=t.nv,a=al8(n*3),b=al8(n*3),P=new Float32Array(n*3); for(let k=0;k<3;k++){ let s=0; for(let i=0;i<n;i++){ let q=a[k*n+i]|b[k*n+i]<<8; q=(q>>>1)^-(q&1); s=(s+q)<<16>>16; P[i*3+k]=s/32767*t.b; } } const nn=al8(n*3),N=new Int8Array(n*4); for(let k=0;k<3;k++){ let s=0; for(let i=0;i<n;i++){ s=(s+(nn[k*n+i]<<24>>24))<<24>>24; N[i*4+k]=s; } } const ua=al8(n*2),ub=al8(n*2),Uv=new Float32Array(n*2); for(let k=0;k<2;k++) for(let i=0;i<n;i++) Uv[i*2+k]=((ua[k*n+i]|ub[k*n+i]<<8)<<16>>16)/32767*t.u; const c=al8(n*4),C=new Uint8Array(n*4); for(let k=0;k<4;k++) for(let i=0;i<n;i++) C[i*4+k]=c[k*n+i]; const M=al8(n),A=al8(n),MA=new Uint8Array(n*4); for(let i=0;i<n;i++){ MA[i*4]=M[i]; MA[i*4+1]=A[i]; } const F=t.f.map(s=>{ const x=al8(s),y=al8(s),I=new Uint16Array(s); let v=0; for(let i=0;i<s;i++){ let q=x[i]|y[i]<<8; q=(q>>>1)^-(q&1); v+=q<<16>>16; I[i]=v; } return I; }); t.g={P,N,U:Uv,C,MA,F}; }
  const e=await ac(await al(HA.veri+'esya.bin','b')),dv=new DataView(e.buffer),n=dv.getUint32(0,true),k=dv.getUint32(4,true); let o=8; const al2=s=>{ const r=e.slice(o,o+s); o+=s; return r; }; const V={tur:J,n,ti:al2(n),kar:al2(n),gok:al2(n),tek:al2(n)}; const D=new Float32Array(al2(n*24).buffer); V.x=D.subarray(0,n); V.y=D.subarray(n,2*n); V.z=D.subarray(2*n,3*n); V.yon=D.subarray(3*n,4*n); V.ol=D.subarray(4*n,5*n); V.sd=D.subarray(5*n,6*n); V.yo=new Uint32Array(al2(n*4).buffer); const W=2048,hh=Math.ceil(k/W),L=new Uint8Array(W*hh); for(let i=0;i<k;i++){ const q=e[o+(i>>1)]; L[i]=((i&1)?q>>4:q&15)*17; } V.isik=L; V.iw=W; V.ih=hh; return V; }
export async function engelVeri(ac,al,E,yol='veri/'){ const e=await ac(await al(yol+'engel.bin','b')),dv=new DataView(e.buffer),a=dv.getUint32(0,true),b=dv.getUint32(4,true),f=new Float32Array(e.slice(8).buffer); for(let i=0;i<a;i++) E.ekle({x:f[i],z:f[a+i],r:f[2*a+i],y0:f[3*a+i],y1:f[4*a+i],hafif:f[5*a+i]||0,o:f[6*a+i]}); const q=a*7; for(let i=0;i<b;i++) E.ekle({x1:f[q+i],z1:f[q+b+i],x2:f[q+2*b+i],z2:f[q+3*b+i],k:f[q+4*b+i],y0:f[q+5*b+i],y1:f[q+6*b+i],hafif:f[q+7*b+i]||0,o:f[q+8*b+i]}); }
const VS=/*glsl*/`
in vec3 aN; in vec4 aC,aMA,aP,aQ,aB,aG; uniform sampler2D uIs; uniform vec4 uAk[6]; uniform vec4 uBa; 
out vec3 vP,vN; out vec2 vU; out vec4 vC,vSis; out vec2 vI; flat out int vM; flat out vec3 vS; 
#ifdef BEL
flat out float vBe;
#endif

#ifdef DENIZ
out vec4 vDz;
#endif
vec3 dn(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec3 mont(float s){ int k=int(mod(s*7.13,9.)); return k==0?vec3(.55,.05,.04):k==1?vec3(.75,.22,.03):k==2?vec3(.78,.50,.05):k==3?vec3(.05,.22,.34):k==4?vec3(.03,.06,.16):k==5?vec3(.08,.26,.14):k==6?vec3(.42,.42,.40):k==7?vec3(.30,.05,.20):vec3(.06,.06,.07); }
vec3 bere(float s){ int k=int(mod(s*3.71+2.,6.)); return k==0?vec3(.70,.06,.05):k==1?vec3(.80,.78,.72):k==2?vec3(.04,.10,.24):k==3?vec3(.80,.42,.05):k==4?vec3(.05,.05,.06):vec3(.10,.38,.36); }
#ifdef DENIZ
// tohuma göre renkler: mercan, ışıltı, boya; yazlık giysiler
vec3 mercanR(float s){ int k=int(mod(s*1.37,9.)); return k==0?vec3(.80,.10,.24):k==1?vec3(.88,.30,.05):k==2?vec3(.82,.55,.07):k==3?vec3(.40,.12,.60):k==4?vec3(.05,.42,.42):k==5?vec3(.78,.18,.46):k==6?vec3(.40,.52,.08):k==7?vec3(.80,.58,.46):vec3(.12,.24,.66); }
vec3 isiltiR(float s){ int k=int(mod(s*1.91,4.)); return k==0?vec3(.08,.80,1.):k==1?vec3(.46,.16,1.):k==2?vec3(.10,1.,.55):vec3(.95,.18,.62); }
vec3 boyaR(float s){ int k=int(mod(floor(s*.1),6.)); return k==0?vec3(.03,.20,.50):k==1?vec3(.02,.34,.34):k==2?vec3(.72,.05,.03):k==3?vec3(.86,.55,.04):k==4?vec3(.82,.82,.78):vec3(.05,.30,.11); }
vec3 tisR(float s){ int k=int(mod(s*7.13,9.)); return k==0?vec3(.82,.07,.05):k==1?vec3(.88,.38,.03):k==2?vec3(.90,.68,.06):k==3?vec3(.03,.38,.56):k==4?vec3(.86,.85,.80):k==5?vec3(.08,.48,.24):k==6?vec3(.10,.60,.62):k==7?vec3(.80,.16,.42):vec3(.05,.12,.40); }
vec3 sapR(float s){ int k=int(mod(s*3.71+2.,6.)); return k<=1?vec3(.80,.62,.30):k==2?vec3(.88,.87,.82):k==3?vec3(.10,.06,.04):k==4?vec3(.20,.11,.05):vec3(.70,.08,.06); }
vec3 sortR(float s){ int k=int(mod(s*5.3+1.,5.)); return k==0?vec3(.05,.12,.34):k==1?vec3(.60,.50,.32):k==2?vec3(.75,.74,.70):k==3?vec3(.08,.36,.36):vec3(.10,.10,.12); }
vec3 tenR(float s){ int k=int(mod(s*2.3,4.)); return k==0?vec3(.62,.36,.22):k==1?vec3(.48,.25,.14):k==2?vec3(.30,.14,.07):vec3(.70,.44,.30); }
#endif
vec3 pant(float s){ int k=int(mod(s*5.3+1.,4.)); return k==0?vec3(.035,.05,.10):k==1?vec3(.05,.05,.055):k==2?vec3(.17,.12,.08):vec3(.09,.10,.10); }
void main(){
#ifdef BEL
 vBe=aB.w;
#endif
 int M=int(aMA.x*255.+.5); vec3 q=position,n=aN; float sd=aB.y,s=aP.w; vC=vec4(aC.rgb*2.55,aC.a); vU=uv; vM=M; vec3 K=aP.xyz; int id; if(aB.x<0.) id=int(-aB.x-.5)+int(clamp(q.y/aG.y*3.,0.,2.)); else id=int(aB.x+.5)+gl_VertexID; float g=texelFetch(uIs,ivec2(id&2047,id>>11),0).r; 
#ifdef DENIZ
 bool gri=abs(aC.r-aC.g)+abs(aC.g-aC.b)<.012; if(M==14||M==18||(M==15&&gri)) vC.rgb*=gri?mercanR(sd):vec3(1.); else if(M==17){ if(gri) vC.rgb*=isiltiR(sd); } else if(M!=6&&M!=9&&M!=12&&aC.a>.99) vC.rgb*=boyaR(sd);
 if(M==1) q*=0.;
 if(M==15){ float w=aC.a,f=uZ*1.15+sd*.4+K.x*.06+K.z*.045,A=.075*aG.y*w*w; vec2 r=vec2(sin(f)+.35*sin(f*2.7+q.y*.8),cos(f*.83+1.)*.7+.3*sin(f*2.2+q.y*.6))*A; if(w>.25) for(int i=0;i<6;i++){ vec2 e=K.xz-uAk[i].xz; float l=length(e)+.01; r+=e/l*SM(6.5,1.5,l)*step(abs(K.y-uAk[i].y),4.)*A*4.5; } q.x+=(r.x*aQ.w*aQ.w-r.x*aQ.y*aQ.y-2.*r.y*aQ.y*aQ.w)/s; q.z+=(r.y*aQ.w*aQ.w-r.y*aQ.y*aQ.y+2.*r.x*aQ.y*aQ.w)/s; q.y-=dot(r,r)*.10/max(A*8.,.05); }
 else if(M==21){ float a=uZ*.62+sd,c=cos(a),i=sin(a); vec2 h=q.xy-vec2(0.,6.9); q.xy=vec2(0.,6.9)+vec2(h.x*c-h.y*i,h.x*i+h.y*c); n.xy=vec2(n.x*c-n.y*i,n.x*i+n.y*c); }
#endif
#ifndef KAYALIK
 if(M==1&&aB.z<.30) q*=0.;
 #ifdef DENIZ
 float qy0=q.y;
 #endif
 if(M==11){ float h=0.,yk=99.; vec2 ka=vec2(0.); for(int i=0;i<6;i++){ vec2 d=K.xz-uAk[i].xz; float l=length(d)+.001; yk=min(yk,l); ka+=d/l*max(0.,3.1-l)*step(abs(K.y-uAk[i].y),4.); } float he=SM(75.,18.,yk)*fract(sd*.0137+.3),f=uZ*(5.+fract(sd*.071)*3.)+sd; float w=uv.x; q.y+=max(0.,sin(f))*.09*he*step(.5,he+.2); q.x+=w*sin(f*.9+q.x*2.)*(.05+.13*he); q.z+=w*cos(f*.8)*.05; q.x+=q.y*q.y*.012*sin(uZ*1.1+sd); K.xz+=ka; float p=uv.y; if(p>2.5) vC.rgb=pant(sd); else if(p>1.5) vC.rgb=bere(sd); else if(p>.5) vC.rgb=mont(sd); 
 #ifdef DENIZ
  if(p>2.5) vC.rgb=qy0<.44?tenR(sd):sortR(sd); else if(p>1.5) vC.rgb=sapR(sd); else if(p>.5) vC.rgb=w>.34?tenR(sd):tisR(sd);
 #endif
 }
 if(M==12){ float u=aC.a,f=uZ*6.5+sd; float w=sin(u*6.5-f)*.5+sin(u*3.1-f*.7+q.y*1.3)*.5; q.z+=w*.20*u; q.x-=u*u*.10; q.y-=u*u*.12; n=normalize(n+vec3(-(cos(u*6.5-f)*6.5*.5+cos(u*3.1-f*.7)*3.1*.5)*.20*u/1.8*sign(n.z),0.,0.)); }
 #ifdef BALON
 { float f=sd*.7; K+=vec3(sin(uZ*.021+f)*9.,sin(uZ*.047+f*1.7)*4.,cos(uZ*.017+f*1.3)*9.); if(uBa.x<.004) q*=0.; float y=SM(.80,.90,sin(uZ*.23+f*3.1)); vC.a=max(vC.a*step(float(M),9.5)*step(8.5,float(M)),0.); if(M==9){ q.xz*=y*(.85+.15*sin(uZ*31.+f)); q.y=mix(2.,q.y,y*(.9+.1*sin(uZ*23.))); } vS.z=y; g=1.; }
 #endif
#endif
 vec3 P=K+dn(aQ,q*s); vN=dn(aQ,n); vP=P; vI=vec2(g,aMA.y*aG.x); vS.xy=vec2(sd,aB.z);
#ifndef BALON
 vS.z=0.;
#endif
 vSis=sisAl(P);
#ifdef DENIZ
 pismisUst(P,K.y); vDz=vec4(gIsi,gSu);
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const FS=/*glsl*/`
in highp vec3 vP; in vec3 vN; in highp vec2 vU; in vec4 vC,vSis; in vec2 vI; flat in int vM; flat in highp vec3 vS; layout(location=0) out highp vec4 oC;
#ifdef DENIZ
in vec4 vDz;
#endif
 uniform mediump sampler2DArray uZr,uZn; uniform mediump sampler2D uTab; uniform highp vec4 uBa,uLam;
#ifdef DENIZ
#define YKN 81.
#else
#define YKN 225.
#endif
vec3 teg(vec3 N,highp vec3 P,highp vec2 uv,vec2 n){ highp vec3 a=dFdx(P),b=dFdy(P); highp vec2 c=dFdx(uv),d=dFdy(uv); highp vec3 e=cross(b,N),f=cross(N,a); highp vec3 t=e*c.x+f*d.x,u=e*c.y+f*d.y; highp float m=1./sqrt(max(max(dot(t,t),dot(u,u)),1e-12)); return normalize(N+(t*n.x+u*n.y)*m); }
#ifdef BALON
vec3 rk(float i){ int k=int(mod(i,10.)); return k==0?vec3(.80,.03,.03):k==1?vec3(.95,.26,.01):k==2?vec3(.98,.62,.02):k==3?vec3(.04,.42,.10):k==4?vec3(.01,.45,.48):k==5?vec3(.02,.14,.62):k==6?vec3(.25,.04,.48):k==7?vec3(.85,.08,.32):k==8?vec3(.93,.90,.82):vec3(.10,.55,.85); }
vec3 desen(vec2 u,float s){ int d=int(mod(s,9.)); float a=floor(mod(s*.37,10.)),b=a+3.+floor(mod(s*.11,3.)),c=mod(a+6.,10.); float g=u.x*24.,ig=floor(g),y=u.y; if(d==0) return rk(ig); if(d==1) return mod(ig,2.)<.5?rk(a):rk(8.); if(d==2){ float z=y*9.+abs(fract(u.x*12.)-.5)*1.6; return rk(floor(z)+a); } if(d==3){ float z=floor(y*8.+u.x*8.); return rk(z+a); } if(d==4){ float z=mod(ig+floor(y*12.),2.); return z<.5?rk(a):(mod(floor(y*12.),4.)<2.?rk(b):rk(8.)); } if(d==5){ if(y>.34&&y<.66){ vec2 q=abs(fract(vec2(u.x*12.,(y-.34)/.32))-.5); float r=q.x+q.y; return r<.16?rk(a):r<.30?rk(8.):r<.44?rk(b):rk(c); } return mod(ig,2.)<.5?rk(a):rk(b); } if(d==6){ float z=floor(y*7.); return mod(z,2.)<.5?rk(a+z*.5):rk(8.); } if(d==7) return rk(floor(ig/3.)+floor(y*3.)*3.+a); float z=y*5.+sin(u.x*6.2831853*4.)*.35; return rk(floor(z)*2.+a); }
#endif
#ifdef BEL
flat in float vBe;
#endif
void main(){
#ifdef BEL
 { highp float h=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+uZ*37.1); if(h>vBe) discard; } // yumuşakça belirir: noktalar birikince saydamlık olur
#endif
 highp vec3 P=vP,Vh=uKam-P; highp float D=length(Vh); vec3 V=Vh/D,N=normalize(vN); int M=vM; vec3 c=vC.rgb,em=vec3(0.); float pur=.85,met=0.,kr=SM(.30,.70,vS.y),ks=0.,sar=0.;
#ifdef DENIZ
 kr=0.;
#endif
 vec4 n2=texture(uGur,P.xz*.11+P.y*.07); 
#ifdef DENIZ
 gGun=mix(uGunC,uSuC*kostik(P),vDz.w); vec3 ab=abs(N); highp vec2 qy=ab.y>.62?P.xz:ab.x>ab.z?P.zy:P.xy; float yk=SM(26.,7.,D);
#endif
 if(M==0){ vec3 b=pow(abs(N),vec3(4.)); b/=b.x+b.y+b.z; vec3 cc=vec3(0.),nn=vec3(0.); float h=0.; const float S=.155; float yk=SM(26.,8.,D); if(b.x>.02){ highp vec3 u=vec3(P.z*S+.37,P.y*S,5.); vec3 t=texture(uZn,u).rgb; cc+=texture(uZr,u).rgb*b.x; nn+=vec3(0.,1.-t.y*2.,t.x*2.-1.)*b.x; h+=t.z*b.x; if(yk>.0){ vec3 k=texture(uZn,vec3(u.xy*3.7,5.)).rgb; nn+=vec3(0.,1.-k.y*2.,k.x*2.-1.)*b.x*yk*.7; h+=(k.z-.5)*.5*yk*b.x; } } if(b.y>.02){ highp vec3 u=vec3(P.xz*S,5.); vec3 t=texture(uZn,u).rgb; cc+=texture(uZr,u).rgb*b.y; nn+=vec3(t.x*2.-1.,0.,1.-t.y*2.)*b.y; h+=t.z*b.y; } if(b.z>.02){ highp vec3 u=vec3(P.x*S,P.y*S,5.); vec3 t=texture(uZn,u).rgb; cc+=texture(uZr,u).rgb*b.z; nn+=vec3(t.x*2.-1.,1.-t.y*2.,0.)*b.z; h+=t.z*b.z; if(yk>.0){ vec3 k=texture(uZn,vec3(u.xy*3.7,5.)).rgb; nn+=vec3(k.x*2.-1.,1.-k.y*2.,0.)*b.z*yk*.7; h+=(k.z-.5)*.5*yk*b.z; } }
  vec3 N1=normalize(N+nn*.75); ks=SM(.34,.66,N.y*.75+N1.y*.35+(n2.g-.5)*.34+(1.-h)*.10-.05)*kr; c*=cc*mix(.80,1.12,h); N=normalize(mix(N1,N,ks*.7)); pur=.92; }
#ifndef KAYALIK
 else if(M==1){ ks=1.; }
 else if(M==2){ highp vec2 u=vU/3.2; vec3 t=texture(uZn,vec3(u,9.)).rgb; c*=texture(uZr,vec3(u,9.)).rgb; vec3 N1=teg(N,P,vU,(t.xy*2.-1.)*vec2(1.,-1.)*.9); ks=SM(.55,.80,N.y+(n2.g-.5)*.35)*kr; N=mix(N1,N,ks); c*=mix(.82,1.08,t.z); }
 else if(M==3){ highp vec2 u=vU/2.; vec3 t=texture(uZn,vec3(u,10.)).rgb; c*=texture(uZr,vec3(u,10.)).rgb*2.2; N=teg(N,P,vU,(t.xy*2.-1.)*vec2(1.,-1.)*.8); ks=SM(.72,.92,N.y+(n2.g-.5)*.5)*kr*.9; pur=.75; }
 else if(M==4){ pur=.45; ks=SM(.80,.95,N.y+(n2.g-.5)*.4)*kr*.8; }
 else if(M==5){ pur=.36; met=.75; ks=SM(.80,.95,N.y+(n2.g-.5)*.4)*kr*.7; }
 else if(M==6){ em=vec3(1.,.55,.20)*vC.a*vC.a*1.7*(.75+.5*n2.b); c=vec3(.02,.025,.03); pur=.06; met=-1.; }
 else if(M==7){ vec4 t=texture(uTab,vU); c*=t.rgb*t.rgb*.92; pur=.7; sar=.35; }
 else if(M==8){ highp vec2 u=vU/2.8; vec3 t=texture(uZn,vec3(u,2.)).rgb,r=texture(uZr,vec3(u,2.)).rgb; highp vec2 v=vU/2.4; vec3 t2=texture(uZn,vec3(v,3.)).rgb; float k=SM(.0,.3,SM(.35,.7,n2.g*.6+n2.r*.4)*(1.-.75*exp(-pow((abs(vU.x)-.9)/.5,2.)))*1.3-(1.-t2.z)*.8); c=mix(r,texture(uZr,vec3(v,3.)).rgb,k); t=mix(t,t2,k); N=teg(N,P,vU,(t.xy*2.-1.)*vec2(1.,-1.)); }
 else if(M==9){ float l=vC.a; if(l<.02) em=c*c*3.2; else if(l<.8){ int k=int(l*10.+.5); vec3 r=uLam.y>.5?vec3(.05,2.6,.35):vec3(3.4,.10,.04); em=float(k)<=uLam.x+.5?r*(1.+.6*pow(max(0.,dot(N,V)),4.)):vec3(.02); } else em=vec3(5.,1.9,.45)*(1.+.6*n2.b); c=vec3(.02); }
 else if(M==10){ float a=texture(uGur,vec2(vU.x*.21,vU.y*2.6)).g,b=texture(uGur,vec2(vU.x*1.3+.4,vU.y*9.)).b,d=texture(uGur,vU*.7).r; c=mix(vec3(.30,.19,.065),vec3(.78,.57,.24),a*.65+b*.35)*(.75+.4*d)*c; N=normalize(N+(vec3(b,a,d)-.5)*.35); ks=SM(.75,.95,N.y+(n2.g-.5)*.5)*kr; sar=.15; }
 else if(M==11){ sar=.15; c*=.85+.3*n2.g; }
 else if(M==12){ vec4 t=texture(uTab,vU); c=t.rgb*t.rgb*.95; sar=.55; pur=.7; if(dot(N,V)<0.) N=-N; }
#ifdef DENIZ
 else if(M==14){ vec4 g=texture(uGur,qy*2.3),h=texture(uGur,qy*.41); c*=(.55+.80*g.a+.25*(g.g-.5))*(.82+.36*h.r); c=mix(c,c*.45+vec3(.60,.55,.48)*.62,vC.a*.8); N=normalize(N+(g.rgb-.5)*1.05*yk); pur=.46; sar=.26; }
 else if(M==15){ if(dot(N,V)<0.) N=-N; c*=.80+.4*n2.g; float g=texture(uGur,vec2(vU.x*3.1,vU.y*.45)).g; c*=.72+.56*g; c*=mix(vec3(1.),vec3(1.34,1.20,.46),SM(.05,-.6,dot(N,uS))); pur=.42; sar=1.05; }
 else if(M==16){ vec4 g=texture(uGur,qy*.43),h=texture(uGur,qy*2.1); c*=vec3(1.30,1.17,.94)*(.80+.36*g.g+.20*(h.r-.5)); c=mix(c,vec3(.30,.27,.15),SM(.56,.84,g.r+.20*(.6-ab.y))*.42); N=normalize(N+(h.rgb-.5)*.42*yk); pur=.68; sar=.12; }
 else if(M==17){ float nb=1.-vC.a*(.5+.5*sin(uZ*1.25+vS.x*.4)),fr=1.-abs(dot(N,V)); em=c*c*(1.1+2.2*fr*fr)*nb*1.35; c*=.22; pur=.14; met=-1.; }
 else if(M==18){ vec4 g=texture(uGur,qy*.62); float l=abs(fract(g.g*5.+g.r*3.)-.5)*2.,k=SM(.22,.78,l); c*=mix(.40,1.12,k); N=normalize(N+(g.brg-.5)*.6*yk); pur=.52; sar=.18; }
 else if(M==19){ highp vec2 u=vU/2.3; vec3 t=texture(uZn,vec3(u,8.)).rgb; c*=texture(uZr,vec3(u,8.)).rgb*1.25*mix(.70,1.12,t.z); N=teg(N,P,vU,(t.xy*2.-1.)*vec2(1.,-1.)*.9); pur=.50; }
 else if(M==20){ vec4 g=texture(uGur,qy*.19),h=texture(uGur,qy*1.3); c*=(.89+.18*g.g)*(.95+.10*h.r); N=normalize(N+(h.rgb-.5)*.17*yk); pur=.90; }
 else if(M==21){ c*=.85+.3*n2.g; pur=.75; sar=.3; }
 else if(M==22){ if(dot(N,V)<0.) N=-N; c*=.90+.2*n2.g; pur=.88; sar=.60; }
 if(vS.y>.02&&M!=15&&M!=17&&M!=7&&M!=9&&M!=12&&M!=6){ vec4 g=texture(uGur,qy*.27+.31); float u=SM(.10,.75,N.y+(g.g-.5)*.8),k=vS.y*max(u,.62*SM(.50,.72,g.r))*(M==16?.28:1.); vec3 a=mix(vec3(.46,.38,.25),vec3(.085,.125,.030),SM(.36,.58,g.b+.25*(1.-u))); c=mix(c,a*(.7+.6*n2.g),k*.88); pur=mix(pur,.9,k); met*=1.-k; }
#endif
#endif
#ifdef BALON
 else if(M==13){ float g=vU.x*24.,f=fract(g)-.5; c=vU.y<0.?rk(floor(mod(vS.x*.37,10.))):desen(vec2(vU.x,vU.y),vS.x); vec3 t=normalize(vec3(-N.z,0.,N.x)); N=normalize(N+t*f*.62*SM(1.,.9,vU.y)); float di=1.-.45*exp(-pow((.5-abs(f))/.035,2.)); c*=di; { float l=dot(c,vec3(.3,.5,.2)); c=max(vec3(0.),mix(vec3(l),c,1.22))*.60; } pur=.5; sar=.55; em=c*vec3(1.,.62,.30)*vS.z*(1.4*SM(.95,.0,vU.y)); }
#endif
 if(ks>.01){ vec3 q=vec3(.90,.93,.985)*(.96+.08*n2.r); c=mix(c,q,ks); pur=mix(pur,.6,ks); if(M==1){ vec3 t=texture(uZn,vec3(P.xz/4.,0.)).rgb; N=normalize(N+vec3(t.x*2.-1.,0.,1.-t.y*2.)*.5); } }
 vec2 vJ=vI;
#ifndef BALON
 if(uAs>0&&D<60.){ 
#ifdef YARIM
 bool yk=false; for(int i=0;i<uAs;i++){ highp vec2 q=P.xz-uAk[i].xz; yk=yk||dot(q,q)<YKN; } if(yk) // arabadan uzak nesnede gölge aranmaz
#endif
 { vJ.x*=aracGol(P+N*.04); if(N.y>.5) vJ.y*=aracAO(P); } }
#endif
 float nl=dot(N,uS),di=mix(max(nl,0.),SAT((nl+.28)/1.28)*.92,ks*.75); if(sar>0.) di+=sar*max(0.,-nl); vec3 I=GC*di*vJ.x+ambi(N)*vJ.y*(1.+.12*kr*max(0.,-N.y)); I+=GC*vec3(.95,.90,.85)*.10*SAT(.6-N.y)*vJ.y*(.35+.65*kr)*vJ.x; 
#ifdef DENIZ
 I+=(uGunC*.30*(1.-.75*vDz.w)*(1.-uSiC.a)+uSuC*.16*vDz.w)*vec3(.26,.22,.155)*SAT(.75-N.y)*vJ.y;
 I+=vDz.xyz*(.62+.38*abs(N.y)); if(uFn>0) I+=farIsik(P,N);
#endif
 vec3 k=c*(met>0.?1.-met:1.)*I; 
 vec3 H=normalize(V+uS); float nh=max(dot(N,H),0.),nv=max(dot(N,V),.03),fr=us5(1.-nv),a2=pur*pur; a2*=a2; float dd=nh*nh*(a2-1.)+1.,
#ifdef YARIM
 sp=min(parM(N,H,pur,nv,.1),30.);
#else
 sp=min(a2/(3.1416*dd*dd)*.25/max(.1,mix(nv,1.,.5)),30.);
#endif
 vec3 F0=met>0.?mix(vec3(.04),c,met):vec3(met<0.?.05:.035); vec3 F=F0+(1.-F0)*fr*(1.-pur*.7); k+=GC*vJ.x*max(nl,0.)*sp*F; float yg=(1.-pur)*(1.-pur); if(yg>.02){ vec3 r=reflect(-V,N); float ya=SM(-.25,.10,r.y); vec3 e=mix(vec3(.30,.28,.27),gokR(normalize(vec3(r.x,abs(r.y)+.02,r.z))),ya); k+=e*F*yg*vJ.y*(met<0.?1.5:1.); }
 k+=em;
#ifndef KAYALIK
 if(M==8){ vec4 q=cizgi(yolKoor(P.xz),D,V.y,0.,dot(k,vec3(.2126,.7152,.0722))); k=mix(k,q.rgb,q.a); }
#endif
 vec3 s=mix(k,vSis.rgb,vSis.a);
#ifdef BALON
 if(uBa.x<.996){ vec3 d=-V; s=mix(gokTam(d),s,uBa.x); }
#endif
 oC=CIKIS(s); }`;
export class Esya{
  constructor(V,tx,ops={}){ this.V=V; this.kal=ops.kal??1; this.kuz=ops.kuz??Math.max(.8,this.kal); const L=new T.DataTexture(V.isik,V.iw,V.ih,T.RedFormat); L.needsUpdate=true; this.uni={...pay(...HERK,...ARGU),uIs:{value:L},uZr:{value:tx.zr},uZn:{value:tx.zn},uTab:{value:tx.tab},uBa:{value:new T.Vector4(1,0,0,0)},uLam:{value:new T.Vector4(0,0,0,0)}}; const mk=d=>mal({glslVersion:T.GLSL3,uniforms:this.uni,defines:d,side:T.DoubleSide,vertexShader:G0+VS,fragmentShader:G0+CIK+ARG+(d.BALON?GOKF:'#define YARIM\n'+YRM)+FS}); this.m={k:mk({KAYALIK:1}),g:mk({}),b:mk({BALON:1}),kf:mk({KAYALIK:1,BEL:1}),gf:mk({BEL:1})}; this.bel=new Float32Array(V.n).fill(1); this.ez=0;
    this.grup=new T.Group(); this.q=new Float32Array(V.n*4); this.say=new Int32Array(V.tur.length); this.bas=new Int32Array(V.tur.length+1); for(let i=0;i<V.n;i++){ this.q[i*4+1]=Math.sin(V.yon[i]/2); this.q[i*4+3]=Math.cos(V.yon[i]/2); this.say[V.ti[i]]++; } for(let t=0;t<V.tur.length;t++) this.bas[t+1]=this.bas[t]+this.say[t]; this.giz=new Uint8Array(V.n); this.uc=[];
    this.tm=V.tur.map((t,ti)=>{ const g=t.g,A={position:new T.BufferAttribute(g.P,3),aN:new T.BufferAttribute(g.N,4,true),uv:new T.BufferAttribute(g.U,2),aC:new T.BufferAttribute(g.C,4,true),aMA:new T.BufferAttribute(g.MA,4,true)},I=g.F.map(f=>new T.BufferAttribute(f,1)); const n=this.say[ti]; const yap=(l,kat,bel)=>{ const q=new T.InstancedBufferGeometry(); for(const k in A) q.setAttribute(k,A[k]); q.setIndex(I[t.l[l]]); const b=new T.InstancedInterleavedBuffer(new Float32Array(n*16),16); b.setUsage(T.DynamicDrawUsage); ['aP','aQ','aB','aG'].forEach((k,i)=>q.setAttribute(k,new T.InterleavedBufferAttribute(b,4,i*4))); q.instanceCount=0; const m=new T.Mesh(q,t.ad==='balon'?this.m.b:t.m.length===1&&t.m[0]===0?(bel?this.m.kf:this.m.k):bel?this.m.gf:this.m.g); m.frustumCulled=false; m.matrixAutoUpdate=false; m.layers.set(kat); m.visible=false; this.grup.add(m); return {m,b,n:0}; }; const r=t.r,ins=t.ad.startsWith('ins'),bal=t.ad==='balon'; return {t,ti,r,ins,bal,L:[...[0,1,2,3].map(l=>yap(l,0)),yap(2,0,1)],Y:yap(bal?0:2,1),e:ins?[9,20,46]:bal?[90,260,400]:HA.uzk?.(t.ad,r)||[r*7,r*20,r*(t.ad.startsWith('peri')?46:52)],uz:ins?320:bal?3000:Math.max(150,r*150)}; }); this.fr=new T.Frustum(); this.mt=new T.Matrix4(); this.s=new T.Sphere(); this.c4=new T.Vector3(); }
  _yaz(h,i,t){ const V=this.V,a=h.b.array,o=h.n++*16; a[o]=V.x[i]; a[o+1]=V.y[i]; a[o+2]=V.z[i]; a[o+3]=V.ol[i]; a[o+4]=this.q[i*4]; a[o+5]=this.q[i*4+1]; a[o+6]=this.q[i*4+2]; a[o+7]=this.q[i*4+3]; a[o+8]=V.tek[i]?-V.yo[i]-1:V.yo[i]; a[o+9]=V.sd[i]; a[o+10]=V.kar[i]/255; a[o+11]=this.bel[i]; a[o+12]=V.gok[i]/255; a[o+13]=t.t.hi[1]; }
  // yolun her 20 metresinden hangi nesne görünüyor: tepelerin ve su duvarlarının arkasında kalanlar hiç çizilmez (kamera yolun üstündeyken)
  gorus(b,D){ const w=new DataView(b.buffer,b.byteOffset).getUint32(0,true); if(w===this.V.n) this.gor={D,i:-1,pr:new DataView(b.buffer,b.byteOffset).getUint32(8,true),B:b.subarray(12)}; }
  _gor(P){ const g=this.gor; this.gb=-1; this.dis=false; if(!g) return; const D=g.D,i=g.i=D.yakin(P.x,P.z,g.i),ex=P.x-D.px[i],ez=P.z-D.pz[i],h=P.y-D.py[i]; if(ex*ex+ez*ez>400){ g.i=-1; return; } const k=Math.floor(i*D.ds/g.pr); this.gb=(k>>3)*this.V.n; this.gm=1<<(k&7); this.dis=!(Math.abs(ez*D.tx[i]-ex*D.tz[i])<D.pw[i]+1&&h>.5&&h<4.8); /* yoldan taşınca ya da yükselince: tablodakiler tam uzaklıkta, kalanlar yalnız yakında */ }
  guncelle(K,k2){ const V=this.V,P=K.position; this._gor(P); const gb=this.gb,gm=this.gm,GB=this.gor?.B,dis=this.dis; this.mt.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.mt); let uc=0,ci=0; const f2=this.f2??=new T.Frustum(); if(k2){ this.mt.multiplyMatrices(k2.projectionMatrix,k2.matrixWorldInverse); f2.setFromProjectionMatrix(this.mt); } const BE=this.bel,db=Math.min(.12,Math.max(0,U.uZ.value-this.ez)),hm=db<=0||Math.hypot(P.x-(this.ex??1e9),P.z-this.eyz)>14; this.ez=U.uZ.value; this.ex=P.x; this.eyz=P.z; /* bel: nesnenin belirme payı; kamera sıçrarsa hepsi hemen görünür */ const kd=this.kal,ku=this.kuz,bg=this.uni.uBa.value.x>.004; for(const t of this.tm){ for(const h of t.L) h.n=0; t.Y.n=0; if(!t.bal||bg) for(let i=this.bas[t.ti];i<this.bas[t.ti+1];i++){ if(this.giz[i]) continue; const tb=gb<0||(GB[gb+i]&gm)!==0; if(!tb&&!dis){ BE[i]=0; continue; } const x=V.x[i],y=V.y[i],z=V.z[i],o=V.ol[i],d=Math.hypot(x-P.x,z-P.z),R=t.r*o; if(!tb&&d-R>t.uz*.8||d-R>(t.bal?t.uz:t.ins?t.uz*Math.max(.85,ku):Math.max(t.uz,Math.min(R*360,640))*Math.max(.85,Math.min(1,ku)))){ BE[i]=0; continue; } if(BE[i]<1) BE[i]=hm?1:Math.min(1,BE[i]+db*2.2); this.s.center.set(x,y+(t.bal?14:0),z); this.s.radius=R+(t.bal?14:t.ins?1.5:.3); if(k2&&d<340&&f2.intersectsSphere(this.s)) this._yaz(t.Y,i,t); if(!this.fr.intersectsSphere(this.s)) continue; const e=d/(o*kd); this._yaz(t.L[BE[i]<1&&!t.bal?4:e<t.e[0]?0:e<t.e[1]?1:e<t.e[2]?2:3],i,t); } for(const h of [...t.L,t.Y]){ const g=h.m.geometry; g.instanceCount=h.n; h.m.visible=h.n>0; if(h.n){ h.b.clearUpdateRanges(); h.b.addUpdateRange(0,h.n*16); h.b.needsUpdate=true; if(h!==t.Y){ uc+=g.index.count/3*h.n; ci++; } } } } return [uc|0,ci]; }
  // kırılabilen parçalar: savrulup yere düşer
  kir(i,vx,vy,vz,g=1){ if(this.uc.some(u=>u.i===i)||i==null) return; const V=this.V,t=V.tur[V.ti[i]],r=()=>Math.random()-.5; if(!V.y0) V.y0=V.y.slice(); this.uc.push({i,h:t.hi[1]*V.ol[i],v:[vx*.75+r()*1.5,Math.max(1.4,vy)+Math.random()*1.6*g,vz*.75+r()*1.5],w:[vz*.35+r()*2,r()*4,-vx*.35+r()*2],t:0,q0:this.q.slice(i*4,i*4+4),p0:[V.x[i],V.y[i],V.z[i]]}); if(this.uc.length>40){ const u=this.uc.shift(); this.giz[u.i]=1; } }
  adim(dt,D){ const V=this.V,q=this.q; for(const u of this.uc){ if(u.son) continue; u.t+=dt; const i=u.i,k=i*4; u.v[1]-=9.8*dt; V.x[i]+=u.v[0]*dt; V.y[i]+=u.v[1]*dt; V.z[i]+=u.v[2]*dt; const [wx,wy,wz]=u.w,ax=q[k],ay=q[k+1],az=q[k+2],aw=q[k+3],h=dt*.5; let bx=ax+h*(wx*aw+wy*az-wz*ay),by=ay+h*(wy*aw+wz*ax-wx*az),bz=az+h*(wz*aw+wx*ay-wy*ax),bw=aw-h*(wx*ax+wy*ay+wz*az); const l=1/Math.hypot(bx,by,bz,bw); q[k]=bx*l; q[k+1]=by*l; q[k+2]=bz*l; q[k+3]=bw*l; const zy=D.yukseklik(V.x[i],V.z[i])+.05,uy=1-2*(q[k]*q[k]+q[k+2]*q[k+2]),tx=2*(q[k]*q[k+1]-q[k+2]*q[k+3]),tz=2*(q[k+1]*q[k+2]+q[k]*q[k+3]); const ty=V.y[i]+uy*u.h; // tepe ve taban yere değmesin
      if(V.y[i]<zy){ V.y[i]=zy; if(u.v[1]<0) u.v[1]*=-.25; const f=Math.exp(-dt*5); u.v[0]*=f; u.v[2]*=f; u.w[1]*=f; } const hx=V.x[i]+tx*u.h,hz=V.z[i]+tz*u.h,hy=D.yukseklik(hx,hz)+.05; if(ty<hy){ const e=(hy-ty)/u.h; u.w[0]*=-.2; u.w[2]*=-.2; u.w[0]+=tz*e*12; u.w[2]-=tx*e*12; const f=Math.exp(-dt*6); u.v[0]*=f; u.v[2]*=f; u.w[1]*=f; } if(u.t>1.2&&Math.hypot(...u.v)<.5&&Math.abs(uy)<.5||u.t>6) u.son=1; } }
  sifirla(){ const V=this.V; for(const u of this.uc){ this.q.set(u.q0,u.i*4); [V.x[u.i],V.y[u.i],V.z[u.i]]=u.p0; } this.uc.length=0; this.giz.fill(0); }
}
