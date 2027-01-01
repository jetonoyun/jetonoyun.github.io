// Parçacıklar: durumsuz (doğuş anındaki konum+hızdan ekran kartında hesaplanır) toz, kar tozu, topak, yaprak, su; kamerayla sarılan yağış
import * as T from 'three'; import {U,G0,CIK,HERK,pay,mal} from './ortak.js';
// türler: 0 kar tozu 1 kar topağı 2 toz 3 çakıl/çamur 4 su damlası 5 su buğusu 6 yaprak 7 egzoz 8 baca dumanı 9 kıvılcım 10 buz kırığı 11 savrulan su (önce perde, sonra damlalara ayrılır)
export const TR={TOZKAR:0,TOPAK:1,TOZ:2,CAMUR:3,DAMLA:4,BUGU:5,YAPRAK:6,EGZOZ:7,DUMAN:8,KIVILCIM:9,BUZ:10,SU:11};
const YUM='#define YUM(t) (t==0||t==2||t==5||t==7||t==8)\n';
const VS=YUM+/*glsl*/`
in vec4 aA,aB,aC,aD; uniform vec3 uKs,uKy; out vec2 vU; out vec3 vP; flat out vec4 vT; flat out vec4 vI; flat out int vTp;
const float DR[12]=float[12](2.6,.55,2.2,.35,.45,2.8,1.7,2.4,.55,.8,.5,1.15); const float GR[12]=float[12](1.0,9.8,.25,9.8,9.8,1.9,1.5,-.55,-.42,9.8,9.8,8.6); const float RZ[12]=float[12](1.,.1,1.,0.,.1,1.,1.2,1.,1.6,0.,0.,.15);
void main(){ gl_Position=vec4(0.,0.,-9.,1.); vU=vec2(0.); vP=vec3(0.); vT=vI=vec4(0.); vTp=0; float t=uZ-aA.w,k=t/max(aB.w,.001); int tp=int(aC.z+.5); if(t<0.||k>=1.||aB.w<=0.||YUM(tp)) return; vTp=tp; float dr=DR[tp],e=(1.-exp(-dr*t))/dr; vec3 p=aA.xyz+aB.xyz*e; p.y-=GR[tp]/dr*(t-e); p.xz+=vec2(.75,.30)*(t-e)*RZ[tp]; vec3 v=aB.xyz*exp(-dr*t); v.y-=GR[tp]/dr*(1.-exp(-dr*t)); float se=aC.w; bool kati=tp==1||tp==3||tp==4||tp==6||tp==9||tp==10; if(kati&&p.y<aD.x+.012){ p.y=aD.x+.012; if(tp==4) return; v*=.0; }
 float s=mix(aC.x,aC.y,1.-(1.-k)*(1.-k)); vec2 q=position.xy; vU=q; vec3 P;
 if(tp==4||tp==9){ vec3 F=normalize(p-uKam); vec3 a=v-F*dot(v,F); float l=length(a); a=l>.01?a/l:uKy; vec3 b=normalize(cross(F,a)); float w=max(s,length(p-uKam)*.0007); P=p+b*q.x*w+a*q.y*(w+l*(tp==9?.016:.0042)); }
 else if(tp==11){ vec3 F=normalize(p-uKam); vec3 a=v-F*dot(v,F); float l=length(a); a=l>.01?a/l:uKy; vec3 b=normalize(cross(F,a)); P=p+(b*q.x*.70+a*q.y*(1.+min(.5,l*.05)))*s; }
 else if(tp==6){ float h=t*(3.+4.*fract(se*7.7))+se*40.; if(p.y<=aD.x+.013) h=se*40.; vec3 a=vec3(cos(h),sin(h*.71)*.9,sin(h)),n=normalize(vec3(sin(h*.83+se*9.),1.1+cos(h*.6),cos(h*1.13))); if(p.y<=aD.x+.013){ n=vec3(0.,1.,0.); a=vec3(cos(se*30.),0.,sin(se*30.)); } a=normalize(a-n*dot(a,n)); vec3 b=cross(n,a); P=p+(a*q.x*.72+b*q.y)*s; p.y+=.01; }
 else { float d=se*6.283+t*(fract(se*5.3)-.5)*(kati?6.:1.1),c=cos(d),i=sin(d); q=vec2(q.x*c-q.y*i,q.x*i+q.y*c); P=p+(uKs*q.x+uKy*q.y)*s; }
 vP=P; vT=vec4(k,se,aD.x,s); vI=vec4(aD.yzw,aC.w); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); if(!kati){ gl_Position.z-=.35*s/ max(1.,gl_Position.w)*gl_Position.w*.02; } }`;
const FS=/*glsl*/`
in vec2 vU; in vec3 vP; flat in vec4 vT; flat in vec4 vI; flat in int vTp; uniform vec3 uKs,uKy; layout(location=0) out vec4 oC;
void main(){ float r=length(vU),k=vT.x,se=vT.y; vec3 V=uKam-vP; float D=length(V); V/=D; float on=max(dot(-V,uS),0.); vec3 c; float a; vec3 am=ambi(vec3(0.,.6,0.))*vI.y; 
 if(vTp==1||vTp==3||vTp==10){ if(r>1.) discard; float n=texture(uGur,vU*.3+se*7.).g; a=SM(1.,.72,r+(n-.5)*.9); a*=SM(1.,.75,k)*vI.z; vec3 N=normalize(uKs*vU.x+uKy*vU.y+V*sqrt(max(0.,1.-r*r))); float d=max(dot(N,uS),0.); c=vTp==1?vec3(.88,.91,.96):vTp==10?vec3(.62,.76,.86):
#ifdef DENIZ
 mix(vec3(.34,.25,.14),vec3(.66,.53,.35),fract(se*13.))
#else
 mix(vec3(.15,.10,.06),vec3(.30,.24,.18),fract(se*13.))
#endif
; c*=uGunC*vI.x*(vTp==3?d:d*.8+.22+on*.3)+am*(.6+.4*N.y); if(vTp==10) c+=uGunC*vI.x*pow(max(0.,dot(N,normalize(V+uS))),40.)*2.; }
 else if(vTp==4){ if(r>1.) discard; a=SM(1.,.35,abs(vU.x))*SM(1.,.5,abs(vU.y))*vI.z*SM(1.,.8,k); c=vec3(.55,.62,.68)*am*1.1+uGunC*vI.x*(.10+1.5*pow(on,5.)); }
 else if(vTp==11){ if(r>1.) discard; vec2 q=vU*.095+vec2(se*3.1,se*5.7); float n=texture(uGur,q).g*.42+texture(uGur,q*2.6+.3).g*.34+texture(uGur,q*5.7).g*.24,g=1.-r*r,es=mix(.40,.80,sqrt(k)); a=SM(es,es+.13,n*.80+g*.30)*SM(0.,.25,g)*SM(1.,.55,k)*vI.z; a*=SM(-.02,.05,vP.y-vT.z)*SM(.3,1.2,D); if(a<.004) discard; float pa=SM(es+.10,es+.34,n*.80+g*.30); c=vec3(.60,.67,.72)*am*1.15+uGunC*vI.x*(.13+.16*pa+1.7*pow(on,4.)); a*=mix(.62,.95,pa); }
 else if(vTp==9){ if(r>1.) discard; a=0.; c=vec3(30.,13.,3.5)*SM(1.,.2,abs(vU.x))*(1.-k)*(1.-k); oC=vec4(uCik>.5?srgb(ton(c)):c,0.); return; }
 else if(vTp==6){ vec2 q=vU; float w=.62*(1.-q.y*q.y)*(.75+.25*sin(q.y*9.+se*20.)); if(abs(q.x)>w+.10*step(abs(q.x),.10)) discard; float h=fract(se*17.); c=h<.35?vec3(.62,.16,.03):h<.65?vec3(.70,.36,.04):h<.85?vec3(.46,.07,.03):vec3(.55,.42,.06); c*=.75+.25*SM(.0,.12,abs(q.x)); c*=uGunC*vI.x*(.50+.9*on)+am; a=1.; if(k>.9) a=SM(1.,.9,k); }
 else discard;
 c=sisle(c,vP); vec4 o=CIKIS(c); oC=vec4(o.rgb*a,a); }`;
// Yumuşak bulutlar (kar tozu, toz, buğu, egzoz, duman): ekranı kat kat kaplar, bu yüzden ayrı ve hafif. Işık, sis ve sönme bulut başına bir kez hesaplanır; piksele yalnız doku ve biçim kalır. Görünmeyecek kadar silikler hiç çizilmez.
const VY=YUM+/*glsl*/`
in vec4 aA,aB,aC,aD; uniform vec3 uKs,uKy; uniform float uEs; out vec2 vQ; out mediump vec4 vU,vG,vC,vV,vF; // bulut başına aynı kalanlar da ara değerlenir (yarım hassasiyette düz okumadan ucuz)
const float DR[9]=float[9](2.6,1.,2.2,1.,1.,2.8,1.,2.4,.55); const float GR[9]=float[9](1.0,1.,.25,1.,1.,1.9,1.,-.55,-.42); const float RZ[9]=float[9](1.,0.,1.,0.,0.,1.,0.,1.,1.6);
void main(){ gl_Position=vec4(0.,0.,-9.,1.); vQ=vec2(0.); vU=vV=vG=vC=vF=vec4(0.); float t=uZ-aA.w,k=t/max(aB.w,.001); int tp=int(aC.z+.5); if(t<0.||k>=1.||aB.w<=0.||!YUM(tp)) return;
 float dr=DR[tp],e=(1.-exp(-dr*t))/dr; vec3 p=aA.xyz+aB.xyz*e; p.y-=GR[tp]/dr*(t-e); p.xz+=vec2(.75,.30)*(t-e)*RZ[tp]; float se=aC.w,s=mix(aC.x,aC.y,1.-(1.-k)*(1.-k)); vec3 V=uKam-p; float D=length(V),De=sqrt(D*D+.3*s*s); V/=max(D,.01);
 float al=aD.w*SM(0.,.07,k)*pow(1.-k,1.35)*SM(.35,1.9,De)*(tp==8?1.:mix(.42,1.,SM(3.,9.5,De))); if(al<.010) return;
 vec2 q=position.xy; float d=se*6.283+t*(fract(se*5.3)-.5)*1.1,c=cos(d),i=sin(d); vec3 P=p+(uKs*(q.x*c-q.y*i)+uKy*(q.x*i+q.y*c))*s; vec4 gp=projectionMatrix*viewMatrix*vec4(P,1.);
#ifdef KAT
 if(gp.w>=uEs) return;
#else
 if(gp.w<uEs) return; // arabadan yakındakiler yarım boy katmanda
#endif
 gp.z-=.007*s/max(1.,gp.w)*gp.w; gl_Position=gp;
 vU=vec4(q,dot(normalize(P-uKam),uS),(P.y-aD.x+.04)/(.42*s+.04)); vQ=q*.17+fract(vec2(se*3.1,se*5.7))+k*.03; float kay=k*-.131+se*7.3; // ikinci kat bulutun içinde ters yöne akar
 vec3 r=tp==0?vec3(.91,.93,.98):tp==2?
#ifdef DENIZ
 vec3(.80,.66,.45)
#else
 vec3(.40,.285,.175)
#endif
 :tp==5?vec3(.80,.85,.90):tp==7?vec3(.66,.68,.72):vec3(.57,.62,.71),G=r*uGunC*aD.y,A=r*ambi(vec3(0.,.6,0.))*aD.z*1.05; if(tp==0){ const vec3 w=vec3(.3,.5,.2); G=mix(G,vec3(dot(G,w)),.35)*1.22; A=mix(A,vec3(dot(A,w)),.35)*1.22; }
 vec4 f=sisAl(p); vG=vec4(G*(1.-f.a),al); vC=vec4(A*(1.-f.a),tp==2?.35:tp==5?1.1:.75); vF=vec4(f.rgb*f.a,fract(kay)); vV=vec4(dot(V,uS),V.y,dot(uKs,V),dot(uKy,V)); }`;
const FY=/*glsl*/`precision mediump float; in highp vec2 vQ; in vec4 vU,vG,vC,vV,vF; uniform mediump sampler2D uGy; uniform mediump vec4 uYn2; layout(location=0) out vec4 oC; // uYn2: ekran eksenlerinin güneşe ve yukarıya bakışı
void main(){ vec2 u=vU.xy; float r=dot(u,u); if(r>1.) discard;
 float g=1.-r,n=texture(uGy,vQ).g*.60+texture(uGy,vQ*2.7+vF.w).g*.28+texture(uGy,vQ*.6).r*.25,t=clamp((g*1.18+n*1.15-.944)*1.33333,0.,1.),h=clamp(vU.w,0.,1.),a=t*t*(3.-2.*t)*g*vG.w*h*h*(3.-2.*h); if(a<.003) discard;
 float z=.35+.8*g,l=inversesqrt(max(r+z*z+2.*z*dot(u,vV.zw),.05)),d=dot(vec3(u,z),vec3(uYn2.xy,vV.x))*l*.5+.5,y=(dot(u,uYn2.zw)+z*vV.y)*l,o=max(vU.z,0.); o*=o; oC=vec4((vG.rgb*(.10+.46*d*d+vC.w*o*o*(1.-.4*a))+vC.rgb*(.62+.38*y)+vF.rgb)*a,a); }`;
export class Parcacik{
  constructor(n){ this.n=n; this.i=0; this.sonT=-1; this.F=new Float32Array(n*16); this.b=new T.InstancedInterleavedBuffer(this.F,16); this.b.setUsage(T.DynamicDrawUsage); const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]); ['aA','aB','aC','aD'].forEach((k,i)=>g.setAttribute(k,new T.InterleavedBufferAttribute(this.b,4,i*4))); g.instanceCount=n; this.a0=1e9; this.a1=-1; this.uni={...pay(...HERK),uGy:U.uGur,uKs:{value:new T.Vector3(1,0,0)},uKy:{value:new T.Vector3(0,1,0)},uYn2:{value:new T.Vector4()},uEs:{value:0}}; const g2=new T.InstancedBufferGeometry(),sg=[],si=[]; for(let i=0;i<8;i++){ const a=(i+.5)*Math.PI/4; sg.push(Math.cos(a)*1.0066,Math.sin(a)*1.0066,0); if(i>1) si.push(0,i-1,i); } g2.setAttribute('position',new T.Float32BufferAttribute(sg,3)); g2.setIndex(si); for(const k of ['aA','aB','aC','aD']) g2.setAttribute(k,g.attributes[k]); g2.instanceCount=n; const mk=(g,v,f,s,df={})=>{ const m=new T.Mesh(g,mal({glslVersion:T.GLSL3,defines:df,uniforms:this.uni,vertexShader:G0+v,fragmentShader:f,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})); m.frustumCulled=false; m.matrixAutoUpdate=false; m.renderOrder=s; return m; }; this.mesh=new T.Group(); this.mesh.matrixAutoUpdate=false; this.yum=mk(g2,VY,FY,8); this.mesh.add(this.yum,mk(g,VS,G0+CIK+FS,8.1)); this.yak=mk(g2,VY,FY,8,{KAT:1}); this.yak.material.depthTest=false; this.yakS=new T.Scene(); this.yakS.matrixWorldAutoUpdate=false; this.yakS.add(this.yak); this.sar=false; }
  at(tp,x,y,z,vx,vy,vz,om,s0,s1,al,gy,gun=1,gok=1){ if(tp===0||tp===2||tp===5||tp===7||tp===8) this.sonT=Math.max(this.sonT,U.uZ.value+om); const i=this.i,F=this.F,o=i*16; F[o]=x; F[o+1]=y; F[o+2]=z; F[o+3]=U.uZ.value; F[o+4]=vx; F[o+5]=vy; F[o+6]=vz; F[o+7]=om; F[o+8]=s0; F[o+9]=s1; F[o+10]=tp; F[o+11]=Math.random(); F[o+12]=gy; F[o+13]=gun; F[o+14]=gok; F[o+15]=al; if(i<this.a0) this.a0=i; if(i>this.a1) this.a1=i; this.i=i+1; if(this.i>=this.n){ this.i=0; this.sar=true; } }
  guncelle(K){ const e=K.matrixWorld.elements; this.uni.uKs.value.set(e[0],e[1],e[2]); this.uni.uKy.value.set(e[4],e[5],e[6]); { const S=U.uS.value; this.uni.uYn2.value.set(e[0]*S.x+e[1]*S.y+e[2]*S.z,e[4]*S.x+e[5]*S.y+e[6]*S.z,e[1],e[5]); } if(this.a1>=0){ this.b.clearUpdateRanges(); this.b.addUpdateRange(this.a0*16,(this.a1-this.a0+1)*16); this.b.needsUpdate=true; this.a0=1e9; this.a1=-1; } }
  canli(){ return U.uZ.value<this.sonT; } // görünür bulut kaldı mı
  sil(){ this.sonT=-1; this.F.fill(0); this.b.clearUpdateRanges(); this.b.needsUpdate=true; this.i=0; this.a0=1e9; this.a1=-1; }
}
// Kamerayla sarılan yağış: 0 kar, 1 çisenti, 2 dökülen yaprak
const YV=/*glsl*/`
in vec4 aS; uniform vec3 uHv,uKs,uKy; uniform vec4 uBx; uniform float uMk; out vec2 vU; out vec4 vC; flat out float vSe;
void main(){ vec3 B=uBx.xyz; int tp=int(uBx.w+.5); float se=aS.w; vec3 v=tp==0?
#ifdef DENIZ
 vec3(.45+.3*sin(se*40.),mix(-.06+.10*fract(se*7.),.35+.5*fract(se*13.),uKrn.z),.22+.3*cos(se*31.))
#else
 vec3(.85+.5*sin(se*40.),-1.15-.5*se,.35+.4*cos(se*31.))
#endif
 :tp==1?vec3(.7,-7.6-se*1.4,.3):vec3(.55+.3*sin(se*50.),-.75-.45*se,.2); vec3 p=aS.xyz*B+v*uZ; if(tp!=1) p+=vec3(sin(uZ*(.9+se)+se*50.),0.,cos(uZ*(.7+se*.8)+se*90.))*(tp==2?.55:.28); vec3 r=mod(p-uKam+B*.5,B)-B*.5; vec3 P=uKam+r; float D=length(r); float a=SM(.5,.36,max(max(abs(r.x)/B.x,abs(r.z)/B.z),abs(r.y)/B.y))*SM(.5,1.6,D); vU=position.xy; vSe=se; vC=vec4(0.); gl_Position=vec4(0.,0.,-9.,1.); if(a<=0.) return; vec3 F=r/D; vec3 Q;
 if(tp<2){ vec3 d=(v-uHv)*(tp==1?.020:.0125); float dl=length(d); float mx=tp==1?.42:.30; if(dl>mx) d*=mx/dl; vec3 e=d-F*dot(d,F); float l=length(e); float s=tp==1?.0011:mix(.0055,.0125,fract(se*9.7)); float w=max(s,D*(tp==1?.00045:.00062)); vec3 A=l>.0005?e/l:uKy,W=normalize(cross(F,A)); Q=P+W*position.x*w+A*position.y*(w+l*.5); a*=tp==1?.13*min(1.,s/w*1.6):mix(1.,.34,SAT(l*4.5))*min(1.,s/w*1.4+.25); }
 else { float h=uZ*(2.6+3.*se)+se*60.; vec3 n=normalize(vec3(sin(h*.83),1.1+cos(h*.6),cos(h*1.13))),A=vec3(cos(h),sin(h*.7)*.8,sin(h)); A=normalize(A-n*dot(A,n)); vec3 W=cross(n,A); Q=P+(A*position.x*.72+W*position.y)*mix(.026,.048,fract(se*9.7)); }
 float on=max(dot(F,uS),0.); vec3 I=uGunC*uMk*(tp==2?.5+.9*on:.30+1.3*pow(on,4.))+ambi(vec3(0.,.5,0.)); vec3 c=tp==0?vec3(.93,.95,1.):tp==1?vec3(.80,.85,.90):(fract(se*17.)<.4?vec3(.62,.16,.03):fract(se*17.)<.75?vec3(.72,.38,.04):vec3(.48,.07,.03)); vC=vec4(c*I,a);
#ifdef DENIZ
 if(tp==0){ float kr=uKrn.z,g=.55+.45*sin(uZ*(1.3+2.*se)+se*70.); vC.rgb=mix(vC.rgb,(fract(se*23.)<.62?vec3(.10,1.25,1.55):vec3(2.4,.62,.10))*g*1.7,kr); vC.a*=mix(.75*mix(SM(1.6,-.4,P.y-uKam.y),1.,SM(.4,.9,uSiC.a)),g,kr); }
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(Q,1.); }`;
const YF=/*glsl*/`in vec2 vU; in vec4 vC; flat in float vSe; uniform vec4 uBx; layout(location=0) out vec4 oC; void main(){ float a=vC.a; if(uBx.w>1.5){ float w=.62*(1.-vU.y*vU.y); if(abs(vU.x)>w) discard; } else { float r=length(vU); a*=SM(1.,.25,r); } vec4 o=CIKIS(vC.rgb); oC=vec4(o.rgb*a,a); }`;
export class Yagis{
  constructor(tp,n,B){ this.n=n; const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]); const S=new Float32Array(n*4); for(let i=0;i<n*4;i++) S[i]=Math.random(); g.setAttribute('aS',new T.InstancedBufferAttribute(S,4)); g.instanceCount=0; this.g=g; this.uni={...pay(...HERK),uHv:{value:new T.Vector3()},uKs:{value:new T.Vector3(1,0,0)},uKy:{value:new T.Vector3(0,1,0)},uBx:{value:new T.Vector4(...B,tp)},uMk:{value:.7}}; this.mesh=new T.Mesh(g,mal({glslVersion:T.GLSL3,uniforms:this.uni,vertexShader:G0+YV,fragmentShader:G0+CIK+YF,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})); this.mesh.frustumCulled=false; this.mesh.matrixAutoUpdate=false; this.mesh.renderOrder=9; }
  guncelle(K,m,hv,gun=.7){ const c=Math.round(this.n*Math.min(1,Math.max(0,m))); this.g.instanceCount=c; this.mesh.visible=c>0; if(!c) return; const e=K.matrixWorld.elements; this.uni.uKs.value.set(e[0],e[1],e[2]); this.uni.uKy.value.set(e[4],e[5],e[6]); this.uni.uHv.value.copy(hv); this.uni.uMk.value=gun; }
}
// Kuş sürüleri: kanat çırpan ince örgü, büyük halkalar çizer
export class Kuslar{
  constructor(L){ // L: [[x,y,z,yarıçap,adet],…]
    const P=[0,0,.16,0,0,-.16,.30,0,.02,.62,0,-.10, 0,0,.16,0,0,-.16,-.30,0,.02,-.62,0,-.10, 0,0,-.12,.06,0,-.30,-.06,0,-.30],I=[0,1,2,1,3,2,4,6,5,5,6,7,8,9,10]; const g=new T.InstancedBufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setIndex(I); const A=[],B=[]; for(const [x,y,z,r,n] of L) for(let i=0;i<n;i++){ const a=Math.random(); A.push(x,y+(Math.random()-.5)*9,z,r*(.8+.4*Math.random())); B.push(a*.35+Math.floor(a*3)*.33,Math.random(),(Math.random()-.5)*10,.8+Math.random()*.5); } g.setAttribute('aA',new T.InstancedBufferAttribute(new Float32Array(A),4)); g.setAttribute('aB',new T.InstancedBufferAttribute(new Float32Array(B),4)); g.instanceCount=A.length/4; this.mesh=new T.Mesh(g,mal({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:pay(...HERK),vertexShader:G0+/*glsl*/`in vec4 aA,aB; out vec3 vP; void main(){ float hz=.085*aB.w,a=(aB.x+uZ*hz/6.283)*6.283; vec2 d=vec2(cos(a),sin(a)); float r=aA.w+aB.z; vec3 c=vec3(aA.x+d.x*r,aA.y+sin(uZ*.23+aB.y*20.)*3.,aA.z+d.y*r); float ka=sin(uZ*(7.+aB.y*3.)+aB.y*30.)*SM(-.35,.3,sin(uZ*.7+aB.y*50.)); vec3 q=position*1.25; q.y+=abs(q.x)*ka*.75; q.x*=1.-.25*abs(ka); vec3 f=vec3(-d.y,0.,d.x),l=vec3(d.x,.30,d.y); l=normalize(l); vec3 u=cross(f,l); vP=c+l*q.x+u*q.y*(u.y<0.?-1.:1.)+f*q.z; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,fragmentShader:G0+CIK+'in vec3 vP; layout(location=0) out vec4 oC; void main(){ oC=CIKIS(sisle(vec3(.035,.038,.045)*3.,vP)); }'})); this.mesh.frustumCulled=false; this.mesh.matrixAutoUpdate=false; }
}
