// Arabaların çizimi: tek parça örgü (gövde + dönen/dönen dingil), boya + vernik, kar/çamur, yansıma noktaları, güneş gölgesi
import * as T from 'three'; import {U,G0,CIK,HERK,pay,ARG,ARGU,PROB,PROBU,SUN,mal} from './ortak.js'; import {boya,RENK,JANT,ORAN} from './boya.js'; import {OA} from './oyunadi.js';
export const TK=OA.id==='deniz'?{TAKIM:1}:{}; // Yarık Deniz: arabada takılı parçalar var
export async function arabaVeri(ac,al,ad){ const m=await al(`model/araba-${ad}.bin`,'b'),jl=new DataView(m).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(m,4,jl))),h=await ac(m.slice(4+jl)),n=J.n; let p=0; const al8=k=>{ const r=h.subarray(p,p+k); p+=k; return r; },uz=q=>(q>>>1)^-(q&1); const P=new Int16Array(n*4),N=new Int8Array(n*4),Uv=new Uint16Array(n*2),K=new Uint8Array(n*4); for(let c=0;c<3;c++){ const a=al8(n),b=al8(n); let s=0; for(let i=0;i<n;i++){ s=(s+uz(a[i]|b[i]<<8))<<16>>16; P[i*4+c]=s; } } for(let c=0;c<3;c++){ const a=al8(n); let s=0; for(let i=0;i<n;i++){ s=(s+uz(a[i]))<<24>>24; N[i*4+c]=s; } } for(let c=0;c<2;c++){ const a=al8(n),b=al8(n); let s=0; for(let i=0;i<n;i++){ s=(s+uz(a[i]|b[i]<<8))&65535; Uv[i*2+c]=s; } } { const a=al8(n); let s=0; for(let i=0;i<n;i++){ s=(s+uz(a[i]))&255; K[i*4+2]=s; } } { const a=al8(n),b=al8(n); for(let i=0;i<n;i++){ K[i*4]=a[i]; K[i*4+1]=b[i]; } } const I=J.l.map(k=>{ const a=al8(k),b=al8(k),c=al8(k),o=n<65536?new Uint16Array(k):new Uint32Array(k); let s=0; for(let i=0;i<k;i++){ s+=uz(a[i]|b[i]<<8|c[i]<<16); o[i]=s; } return new T.BufferAttribute(o,1); }); const A={position:new T.BufferAttribute(P,4,true),aN:new T.BufferAttribute(N,4,true),uv:new T.BufferAttribute(Uv,2,true),aK:new T.BufferAttribute(K,4,false)}; const g=I.map(ix=>{ const g=new T.BufferGeometry(); for(const k in A) g.setAttribute(k,A[k]); g.setIndex(ix); g.boundingSphere=new T.Sphere(new T.Vector3(),1e5); return g; }); return {g,b:J.b,hub:J.hub}; }
const VB=/*glsl*/`
in vec4 aN,aK; uniform mat4 uM; uniform float uOlc,uZem; uniform vec4 uTk[4],uTd[4];
#ifdef TAKIM
uniform vec4 uPv,uPw; // pervane: x,y, açı, adet; sallanan parçalar: iki asılma yüksekliği, yana ve öne açılma
#endif
#ifdef YOLCU
in vec4 aB,aW; uniform mat4 uKm[8]; mat3 yM; // yolcu canlı: kemikli örgü
void yerles(out vec3 q,out vec3 n,out vec3 o){ mat4 m=uKm[int(aB.x+.5)]*aW.x; if(aW.y>0.) m+=uKm[int(aB.y+.5)]*aW.y; if(aW.z>0.) m+=uKm[int(aB.z+.5)]*aW.z; if(aW.w>0.) m+=uKm[int(aB.w+.5)]*aW.w; m/=aW.x+aW.y+aW.z+aW.w; q=(m*vec4(position.xyz,1.)).xyz; yM=mat3(normalize(m[0].xyz),normalize(m[1].xyz),normalize(m[2].xyz)); n=yM*aN.xyz; o=q; }
#else
void yerles(out vec3 q,out vec3 n,out vec3 o){ q=position.xyz*uOlc; n=aN.xyz; o=q; int pr=int(aK.y+.5);
#ifdef TAKIM
 if(pr>8){ if(pr==9){ bool iki=uPv.w>1.5&&q.x<0.; float x0=iki?-uPv.x:uPv.x,a=iki?-uPv.z:uPv.z; float c=cos(a),s=sin(a); vec2 r=q.xy-vec2(x0,uPv.y); q.xy=vec2(x0,uPv.y)+vec2(r.x*c-r.y*s,r.x*s+r.y*c); n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); } else { float h=max(0.,(pr==10?uPw.x:uPw.y)-q.y),y=q.x>0.?1.:-1.; q.x+=h*y*max(0.,uPw.z*y); q.z+=h*uPw.w; } return; }
#endif
 if(pr>0){ int i=(pr-1)&3; vec4 a=uTk[i],b=uTd[i]; if(pr<5){ float c=cos(b.x),s=sin(b.x); q.yz=vec2(q.y*c-q.z*s,q.y*s+q.z*c); n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c); } { float c=cos(b.y),s=sin(b.y); q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c); n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); } { float c=cos(a.w),s=sin(a.w); q.xz=vec2(q.x*c+q.z*s,-q.x*s+q.z*c); n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c); } q+=a.xyz; } }
#endif
`;
export const VS=VB+/*glsl*/`
out vec3 vP,vN,vL,vQ,vH; out vec2 vU; out vec3 vG; out vec4 vSis; flat out int vM;
#ifdef DENIZ
out vec4 vDz;
#endif
#ifdef GARAJ
out vec3 vI;
#endif
void main(){ vec3 q,n,o; yerles(q,n,o); vec4 w=uM*vec4(q,1.); vP=w.xyz; vN=mat3(uM)*n; vU=uv;
#ifdef YOLCU
 mat3 r=mat3(uM)*yM; vL=r[0]; vQ=r[1]; vH=r[2]; vM=0;
#define aK vec4(0.,0.,255.,0.)
#else
 vL=q; vQ=o; vH=n; vM=int(aK.x+.5);
#endif
#ifdef GARAJ
 vSis=vec4(0.); vG=vec3(0.,1.,aK.z/255.); vI=gIsin(vP,normalize(vN));
#else
 vG=vec3(pismisUst(vP,uZem),aK.z/255.); vSis=sisAl(vP);
#ifdef DENIZ
 vDz=vec4(gIsi,gSu);
#endif
#endif
 gl_Position=projectionMatrix*viewMatrix*w; }`;
export const FS=/*glsl*/`
#ifdef GARAJ
in vec3 vI;
#endif
in vec3 vP,vN,vL,vQ,vH; in vec2 vU; in vec3 vG; in vec4 vSis; flat in int vM; layout(location=0) out vec4 oC;
#ifdef DENIZ
in vec4 vDz;
#endif
 uniform sampler2D uBy; uniform vec4 uBp,uJn,uKir,uIsk; uniform vec3 uPc; uniform float uJr,uHy;
#ifdef YOLCU
uniform sampler2D uYr,uYe;
#endif
#ifdef TAKIM
const vec4 MK[24]=vec4[24](vec4(1.,1.,1.,.32),vec4(.018,.019,.021,.55),vec4(.004,.0045,.005,.8),vec4(.76,.78,.82,.10),vec4(.36,.38,.41,.34),vec4(.01,.014,.02,.02),vec4(.8,.8,.8,.02),vec4(.016,.016,.017,.80),vec4(.6,.6,.6,.3),vec4(.75,.75,.72,.12),vec4(.42,.012,.008,.16),vec4(.75,.20,.02,.2),vec4(.024,.025,.030,.8),vec4(.04,.043,.055,.95),vec4(.50,.018,.012,.42),vec4(.55,.56,.60,.35),vec4(.013,.0135,.015,.26),vec4(.80,.82,.84,.03),vec4(.5,.02,.01,.55),vec4(1.,1.,1.,.78),vec4(1.,1.,1.,.40),vec4(.80,.52,.20,.24),vec4(.9,.9,.9,.2),vec4(.02,.07,.06,.8));
const float MMe[24]=float[24](0.,0.,0.,1.,1.,0.,0.,0.,.85,.3,0.,0.,0.,0.,0.,0.,0.,1.,0.,0.,0.,1.,0.,0.);
#else
const vec4 MK[19]=vec4[19](vec4(1.,1.,1.,.32),vec4(.018,.019,.021,.55),vec4(.004,.0045,.005,.8),vec4(.76,.78,.82,.10),vec4(.36,.38,.41,.34),vec4(.01,.014,.02,.02),vec4(.8,.8,.8,.02),vec4(.016,.016,.017,.80),vec4(.6,.6,.6,.3),vec4(.75,.75,.72,.12),vec4(.42,.012,.008,.16),vec4(.75,.20,.02,.2),vec4(.024,.025,.030,.8),vec4(.04,.043,.055,.95),vec4(.50,.018,.012,.42),vec4(.55,.56,.60,.35),vec4(.013,.0135,.015,.26),vec4(.80,.82,.84,.03),vec4(.5,.02,.01,.55));
const float MMe[19]=float[19](0.,0.,0.,1.,1.,0.,0.,0.,.85,.3,0.,0.,0.,0.,0.,0.,0.,1.,0.);
#endif
void main(){
#ifdef HY
 if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<uHy) discard;
#endif
 vec3 P=vP,V=uKam-P; float D=length(V); V/=D; vec3 N=normalize(vN); int M=vM; vec3 nl0=normalize(vH); 
#ifdef DENIZ
 gGun=mix(uGunC,uSuC*kostik(P),vDz.w);
#endif
#ifndef CAMLI
 if(!gl_FrontFacing&&M==18) N=-N;
#endif
 vec4 k=MK[M]; vec3 c=k.rgb,em=vec3(0.); float pur=k.a,met=MMe[M],vr=0.,ao=vG.z; 
#ifdef YOLCU
 { vec4 yr=texture(uYr,vU),ye=texture(uYe,vU); c=yr.rgb*yr.rgb*1.12; pur=max(.03,yr.a); met=0.; ao=ye.a; N=normalize(mat3(vL,vQ,vH)*(ye.rgb*2.-1.)); if(pur<.8) pur*=1.-.35*uKir.z; }
#else
 if(M==0){ vec3 t=texture(uBy,vU).rgb; c=t*t; c=max(mix(vec3(dot(c,vec3(.25,.65,.10))),c,1.24),vec3(.003)); { float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)); c*=mix(.88,.56,SAT((mx-mn)/(mx+.001))); } pur=uBp.x; vr=uBp.y; met=uBp.z; if(met>.1){ float f=hs(floor(vQ.zy*900.)+floor(vQ.xx*900.)); N=normalize(N+(vec3(f,hs(vec2(f,3.)),hs(vec2(f,7.)))-.5)*.09*SM(9.,2.,D)); } }

#ifdef TAKIM
 else if(M==19||M==20){ vec3 t=texture(uBy,vU).rgb; c=max(t*t*.88,vec3(.003)); if(M==20) vr=.45; }
 else if(M==22){ em=vec3(.84,.94,1.)*uIsk.y*(1.5+3.2*pow(max(0.,dot(N,V)),4.)); }
 else if(M==23){ vec2 q=vU*64.,e=abs(fract(q)-.5); float f=max(fwidth(q.x),fwidth(q.y)),a=SM(.40-f*.7,.40+f*.7,max(e.x,e.y)); a=mix(a,.36,SAT(f*1.6-.5)); if(a<hs(gl_FragCoord.xy)*.98+.01) discard; }
#endif
 else if(M==8){ c=uJn.rgb; met=uJn.a; pur=uJr; } else if(M==18) c=uPc;
 else if(M==10){ float y=uIsk.x; em=vec3(1.,.025,.012)*(.10+y*3.2); } else if(M==9){ em=vec3(1.,.93,.78)*uIsk.y*(1.6+2.6*pow(max(0.,dot(N,V)),6.)); } else if(M==11){ em=vec3(1.,.36,.02)*uIsk.z*2.; }
#endif
#ifdef CAMLI
 vec3 r=reflect(-V,N); float nv=abs(dot(N,V)),fr=pow(1.-nv,5.),F=M==5?.05+.95*fr:.04+.9*fr; float gg=vG.x*aracHar(P+N*.03); vec3 H=normalize(V+uS); float nh=max(dot(N,H),0.); vec3 s=prob(r,0.)*F*min(1.,vG.y+.25)+GC*gg*min(60.,pow(nh,1400.)*90.)*(.05+F); float al=M==5?mix(.62,.95,fr):mix(.10,.8,fr); vec3 b=M==5?vec3(.010,.014,.018)*(ambi(N)*vG.y+GC*.25*gg):vec3(.02); float kz=SM(.52,.80,N.y+(texture(uGur,vL.xz*.9).g-.5)*.5)*uKir.x*.6+uKir.y*.35*texture(uGur,vL.zy*.7).a; if(M==5&&kz>.01){ vec3 kc=mix(vec3(.86,.90,.96),vec3(.17,.115,.07),SAT(uKir.y/(uKir.x+uKir.y+.01))); kz=min(kz,.85); b=mix(b,kc*(GC*max(0.,dot(N,uS))*gg+ambi(N)*vG.y),kz); al=mix(al,1.,kz); s*=1.-kz; } vec3 q=b*al+s;
#ifdef DENIZ
 if(M==6&&nl0.z>.25){ float yk=max(0.,uIsk.y-.55)*(.10+.95*pow(nv,3.)); q+=vec3(1.,.90,.70)*yk; al=min(1.,al+yk*.5); } // karanlıkta yanan farın camı
#endif
 q=mix(q/max(al,.001),vSis.rgb,vSis.a); 
 oC=vec4(CIKIS(q).rgb*al,al);
#else
#ifndef YOLCU
 // --- kar, çamur, ıslaklık: birikim arttıkça yatkın yerlerden başlayıp yayılır
 float n=texture(uGur,vQ.zy*.55+vQ.x*.13).g*.6+texture(uGur,vQ.xz*2.3+vQ.y*.7).g*.4,al=SM(1.05,.10,vL.y),ar=SM(.25,.95,-nl0.z); float yk=max(max(SM(.45,.95,nl0.y)*.92,al*.95),ar*SM(1.7,.5,vL.y)*1.05); float n3=texture(uGur,vQ.zy*3.1+vQ.x*2.7).g; float kar=SM(1.0-uKir.x,1.36-uKir.x,yk*.70+n*.42+n3*.14)*(.80+.20*n3); float cam=SM(1.0-uKir.y,1.36-uKir.y,max(al*1.05,ar*.85)*.70+n*.42+n3*.16)*(.75+.25*n3); cam=max(cam,uKir.y*SM(.72,.78,texture(uGur,vQ.zy*1.7+.3).b*.35+n*.80)*SM(1.5,.3,vL.y)*.8); if(M==7){ kar=SM(1.05-uKir.x,1.4-uKir.x,.55+n*.5); cam=SM(1.05-uKir.y,1.4-uKir.y,.60+n*.5); } if(M==9||M==10||M==11){ kar*=.35; cam*=.3; } if(M==12||M==13||M==14) kar*=.2; kar=SAT(kar); cam=SAT(cam)*(1.-kar*.6); float kk=max(kar,cam); c=mix(c,mix(vec3(.17,.11,.065)*(.75+n*.5)*mix(1.,.55,uKir.z),vec3(.87,.90,.96),SAT(kar/(kk+.001)-.25*cam)),kk); em*=1.-kk*.75; pur=mix(pur,.88,kk); met*=1.-kk; vr*=1.-kk; pur=mix(pur,pur*.55,uKir.z*(1.-kar)); 
#endif
 float nd=dot(N,uS),g=vG.x; if(nd>-.2) g*=aracHar(P+N*.035+uS*.02);
#ifdef YOLCU
 float ty=SM(.60,.90,pur); vec3 I=GC*mix(max(nd,0.),SAT((nd+.35)/1.35),ty)*g*mix(ao,1.,.55)+ambi(N)*vG.y*ao; I*=1.10+ty*.55*pow(1.-max(dot(N,V),0.),2.5); // kürk ve tüyde yumuşak kenar ışığı
#else
 vec3 I=GC*max(nd,0.)*g+ambi(N)*vG.y*ao;
#endif
 I+=GC*vec3(.95,.9,.85)*.09*SAT(.5-N.y)*vG.y*ao*g; 
#ifdef DENIZ
 I+=vDz.xyz*(.55+.45*N.y)*ao+ambi(N)*vG.y*ao*vDz.w*.6+vec3(.09,.21,.28)*uKrn.z*(.6+.4*N.y)*ao; if(uFn>0) I+=farIsik(P,N); // su altında her yandan saçılan ışık
#endif
 vec3 o=c*(1.-met)*I;
 vec3 H=normalize(V+uS),r=reflect(-V,N); float nh=max(dot(N,H),0.),nv=max(dot(N,V),.03),fr=pow(1.-nv,5.),a2=pur*pur; a2*=a2; float dd=nh*nh*(a2-1.)+1.,sp=min(a2/(3.1416*dd*dd)*.25/max(.12,mix(nv,1.,.5)),40.); vec3 F0=mix(vec3(.04),c,met),F=F0+(max(vec3(1.-pur),F0)-F0)*fr; float ro=min(1.,ao*1.25)*min(1.,vG.y+.2); o+=GC*g*max(nd,0.)*sp*F; if(pur<.75) o+=prob(r,min(4.2,pur*6.))*F*ro*(1.-pur*pur); 
 if(vr>.01){ vec3 N2=normalize(vN),r2=reflect(-V,N2); float n2=max(dot(N2,V),.03),f2=.04+.96*pow(1.-n2,5.),h2=max(dot(N2,H),0.); o=o*(1.-f2*vr)+prob(r2,.4)*f2*vr*ro+GC*g*max(dot(N2,uS),0.)*min(55.,pow(h2,1800.)*120.)*vr*.09; }
 oC=CIKIS(mix(o+em,vSis.rgb,vSis.a));
#endif
}`;
export const BOYUT=1024;
const AGSIZ='\n#ifdef TAKIM\n if(aK.x>22.5) gl_Position=vec4(9.,9.,9.,1.);\n#endif\n'; // delikli ağ derinliğe ve gölgeye girmez
// pervane döner, usturmaçalar ve şamandıralar ivmeyle sallanır
export function takimOyna(a,f){ const u=a.uni,z=U.uZ.value,dt=Math.min(.05,Math.max(0,z-(a.tz??z))); a.tz=z; a.ydt=dt; if(!dt) return; const v=f.v,R=f.R,o=a.tv??=[...v],s=a.ts??=[0,0,0,0],ix=(v[0]-o[0])/dt,iy=(v[1]-o[1])/dt,iz=(v[2]-o[2])/dt,k=q=>Math.max(-13,Math.min(13,q)); for(let i=0;i<3;i++) o[i]=v[i]; const y=k(ix*R[0]+iy*R[3]+iz*R[6]),i2=k(ix*R[2]+iy*R[5]+iz*R[8]); s[1]+=(-y*1.6-s[0]*30-s[1]*3.2)*dt; s[0]+=s[1]*dt; s[3]+=(-i2*1.6-s[2]*30-s[3]*2.6)*dt; s[2]+=s[3]*dt; const e=q=>Math.max(-.42,Math.min(.42,q)); u.uPw.value.z=e(s[0]); u.uPw.value.w=e(s[2]); const h=Math.hypot(v[0],v[2]); a.pr=(a.pr||0)+(Math.min(24,h*.55+(f.gaz||0)*4+(f.su>.02?14:0))-(a.pr||0))*Math.min(1,dt*2.5); u.uPv.value.z=(u.uPv.value.z+a.pr*dt)%6.2831853; }
export class Arabalar{
  constructor(R,o={}){ this.R=R; this.o=o; this.M=[]; this.grup=new T.Group(); this.sg=new T.Scene(); this.L=[]; this.kg=new T.OrthographicCamera(-15,15,15,-15,1,90); const b=o.golge??1024; this.rt=new T.WebGLRenderTarget(b,b,{format:T.RedFormat,type:T.UnsignedByteType,generateMipmaps:false}); const d=this.rt.depthTexture=new T.DepthTexture(b,b,T.UnsignedIntType); d.compareFunction=T.LessEqualCompare; d.minFilter=d.magFilter=T.LinearFilter; R.setRenderTarget(this.rt); R.clear(); R.setRenderTarget(null); U.uGd.value=d; this.mb=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1); this.ob=new T.Vector3(); }
  ekle(tip,V,Vt,o={}){ // V hafif paket, Vt ayrıntılı (varsa)
    const uni={...pay(...HERK,...ARGU,...PROBU),uM:{value:new T.Matrix4()},uOlc:{value:V.b},uZem:{value:0},...(TK.TAKIM?{uKm:{value:new Float32Array(128)},uYr:{value:null},uYe:{value:null}}:{}),uTk:{value:[0,1,2,3].map(i=>new T.Vector4(...V.hub[i],0))},uTd:{value:[0,1,2,3].map(()=>new T.Vector4())},uBy:{value:null},uBp:{value:new T.Vector4(.35,1,0,0)},uJn:{value:new T.Vector4(.6,.6,.6,.85)},uJr:{value:.3},uKir:{value:new T.Vector4()},uHy:{value:0},uIsk:{value:new T.Vector4(0,.35,0,0)},uPc:{value:new T.Color(.5,.02,.01)},...(TK.TAKIM?{uPv:{value:new T.Vector4()},uPw:{value:new T.Vector4()}}:{})}; const mk=o.mk=(d,x)=>mal({glslVersion:T.GLSL3,uniforms:uni,defines:{...d,...TK},vertexShader:G0+VS,fragmentShader:G0+CIK+ARG+PROB+FS,...x}); const mo=mk({},{side:T.DoubleSide}),mh=mk({HY:1},{side:T.DoubleSide}),mc=mk({CAMLI:1},{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,side:T.FrontSide}); const mg=mal({glslVersion:T.GLSL3,uniforms:uni,defines:{...TK},side:T.DoubleSide,vertexShader:G0+VB+'void main(){ vec3 q,n,o; yerles(q,n,o); gl_Position=projectionMatrix*viewMatrix*uM*vec4(q,1.);'+AGSIZ+' }',fragmentShader:'precision mediump float; layout(location=0) out vec4 oC; void main(){ oC=vec4(1.); }',polygonOffset:true,polygonOffsetFactor:2.2,polygonOffsetUnits:3});
    // önce yalnız derinlik (bir tık geriye): gövdenin içi, altı ve arkada kalan parçaları hiç boyanmaz
    const dm=d=>mal({glslVersion:T.GLSL3,uniforms:uni,defines:{...d,...TK},side:T.DoubleSide,colorWrite:false,vertexShader:G0+VB+'void main(){ vec3 q,n,o; yerles(q,n,o); vec4 w=uM*vec4(q,1.); gl_Position=projectionMatrix*viewMatrix*w;'+AGSIZ+' }',fragmentShader:'precision mediump float; layout(location=0) out vec4 oC;\n#ifdef HY\nuniform highp float uHy;\n#endif\nvoid main(){\n#ifdef HY\n if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<uHy) discard;\n#endif\n oC=vec4(0.); }',polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:4}),md=dm({}),mdh=dm({HY:1});
    this.M.push(mo,mh,mc,md,mdh); const a={mk,mg,tip,uni,V,Vt,mo,mh,md,mdh,d:new T.Mesh(V.g[0],md),g:new T.Mesh(V.g[0],mo),c:new T.Mesh(V.g[1],mc),s:new T.Mesh(V.g[2],mg),kir:[0,0,0,0]}; for(const m of [a.g,a.c,a.s,a.d]){ m.frustumCulled=false; m.matrixAutoUpdate=false; } a.d.renderOrder=-3.5; a.g.renderOrder=-3; a.c.renderOrder=6; a.g.layers.enable(1); this.grup.add(a.d,a.g,a.c); this.sg.add(a.s); this.L.push(a); return a; }
  // yolcu canlının örgüleri arabanınkilere bağlıdır: araba nereye taşınırsa (garaj, gölge) onunla gider
  yolcuKur(a,Y){ a.uni.uYr.value=Y.r; a.uni.uYe.value=Y.n; a.ym=a.mk({YOLCU:1},{side:T.FrontSide}); a.ymh=a.mk({YOLCU:1,HY:1},{side:T.FrontSide}); const g=a.mg.clone(); g.uniforms=a.uni; g.defines={...a.mg.defines,YOLCU:1}; this.M.push(a.ym,a.ymh,g); const m=(q,k)=>{ const r=new T.Mesh(a.g.geometry,q); r.frustumCulled=false; r.matrixAutoUpdate=false; r.renderOrder=k; return r; }; a.yo=m(a.ym,-3); a.yo.layers.enable(1); a.g.add(a.yo); a.ys=m(g,0); a.s.add(a.ys); }
  // harita değişince: kalıcı malzemeler yeni haritanın tanımlarıyla yeniden derlenir
  tanim(eski,yeni){ for(const m of this.M){ for(const k in eski) delete m.defines[k]; Object.assign(m.defines,yeni); m.needsUpdate=true; } this.is=false; }
  // hayalet malzemesi yarış başlarken derlenir ki ilk gerektiğinde oyun takılmasın
  isit(K,S){ const a=this.L[0]; if(!a||this.is) return; this.is=true; const H=new T.Scene(); for(const m of [a.mh,a.mdh]) H.add(new T.Mesh(a.g.geometry,m)); for(const q of this.L) if(q.ymh&&q.yc){ H.add(new T.Mesh(q.yc.C.g[0],q.ymh)); break; } this.R.compile(H,K,S); }
  // hayalet görünüm: yalnız gerektiğinde delikli malzeme (delme, derinlik elemesini yavaşlatır)
  solgun(a,v){ a.uni.uHy.value=v; const m=v>.004?a.mh:a.mo; if(a.g.material===a.mo||a.g.material===a.mh){ a.g.material=m; a.d.material=v>.004?a.mdh:a.md; if(a.yo) a.yo.material=v>.004?a.ymh:a.ym; } }
  // boya: [renk,desen,çıkartma,kaplama,jant], no
  boyala(a,b,no,px=1024){ const [r,d,k,kp,j]=b; const cv=this.cv??=document.createElement('canvas'); boya(cv,a.tip,r,d,k,no); let c2=a.kv??=document.createElement('canvas'); c2.width=px; c2.height=px*ORAN; const g=c2.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(cv,0,0,px,px*ORAN); if(!a.doku||a.px!==px){ a.doku?.dispose(); a.doku=new T.CanvasTexture(c2); a.doku.flipY=false; a.doku.anisotropy=6; a.doku.colorSpace=T.NoColorSpace; a.px=px; } a.doku.needsUpdate=true; const u=a.uni; u.uBy.value=a.doku; u.uBp.value.set(...(kp===1?[.62,.0,0,0]:kp===2?[.30,1,.55,0]:[.36,1,0,0])); const J=JANT[j],q=new T.Color(J[1]); u.uJn.value.set(q.r,q.g,q.b,J[2]); u.uJr.value=J[3]; u.uPc.value.set(RENK[r].r[2]); }
  // fizik durumundan çizime; ek: ileri kestirim süresi
  koy(a,f,ek,D){ const R=f.R,u=a.uni,t=f.t,e=u.uM.value.elements,x=f.p[0]+f.v[0]*ek,y=f.p[1]+f.v[1]*ek,z=f.p[2]+f.v[2]*ek,oy=-t.agh,oz=-f.zcg; e[0]=R[0]; e[1]=R[3]; e[2]=R[6]; e[4]=R[1]; e[5]=R[4]; e[6]=R[7]; e[8]=R[2]; e[9]=R[5]; e[10]=R[8]; e[12]=x+R[1]*oy+R[2]*oz; e[13]=y+R[4]*oy+R[5]*oz; e[14]=z+R[7]*oy+R[8]*oz; for(let i=0;i<4;i++){ const k=f.tek[i],h=a.V.hub[i],q=u.uTk.value[i],w=u.uTd.value[i]; q.set(h[0],k.R+Math.max(-t.yol*.6,Math.min(t.yol*.6,k.kom-k.st)),h[2],i<2?f.dv:0); w.x=k.ac%6.2831853; w.y=(k.kom-k.st)*(i<2?.10:.16)*(i%2?-1:1); } a.x=e[12]; a.y=e[13]; a.z=e[14]; u.uZem.value=a.y; if(TK.TAKIM){ takimOyna(a,f); this.yol?.(a,f); } }
  // su yansıması için hafif örgü
  yans(ac){ for(const a of this.L){ if(ac){ a._g=a.g.geometry; a._o=a.uni.uOlc.value; a.g.geometry=a.V.g[a.uz<16?2:3]; a.uni.uOlc.value=a.V.b; } else if(a._g){ a.g.geometry=a._g; a.uni.uOlc.value=a._o; a._g=null; } } }
  // LOD, gölge haritası, temas kutuları
  guncelle(K,odak){ const P=K.position; let n=0; const s=[]; for(const a of this.L){ const e=a.uni.uM.value.elements,d=Math.hypot(e[12]-P.x,e[13]-P.y,e[14]-P.z); a.uz=d; const tm=a.Vt&&this.o.tam&&d<30; a.g.geometry=tm?a.Vt.g[0]:d<(this.o.h0??24)?a.V.g[0]:d<(this.o.h1??75)?a.V.g[2]:a.V.g[3]; a.c.geometry=tm?a.Vt.g[1]:a.V.g[1]; a.g.material.uniforms.uOlc.value=a.g.geometry===a.Vt?.g[0]?a.Vt.b:a.V.b; a.g.visible=d<900&&!a.gizli; a.c.visible=d<220&&!a.gizli; if(a.yc){ a.yo.visible=d<90&&!a.gizli; a.yo.geometry=a.yc.C.g[d<(this.o.h0??24)*.42?0:d<(this.o.h0??24)*1.3?1:2]; } a.d.geometry=a.g.geometry; a.d.visible=a.g.visible&&d<70&&(a.g.material===a.mo||a.g.material===a.mh); s.push(a); } 
    s.sort((a,b)=>a.uz-b.uz); for(const a of s){ if(a.uz>110||n>5) break; const e=a.uni.uM.value.elements,l=Math.hypot(e[8],e[10])||1,t=a.f?.t; U.uAk.value[n].set(e[12],e[13],e[14],0); U.uAb.value[n].set((t?.hw??.92)-.02,(t?.hl??2.1)-.05,e[8]/l,e[10]/l); n++; } for(let i=n;i<6;i++) U.uAk.value[i].set(0,-999,0,0); U.uAs.value=n; }
  golgele(ox,oy,oz){ const k=this.kg,R=this.R,yr=14.5; if(k.right!==yr){ k.left=k.bottom=-yr; k.right=k.top=yr; k.updateProjectionMatrix(); } const o=this.ob.set(ox,oy,oz); k.position.copy(o).addScaledVector(SUN,42); k.up.set(0,1,0); k.lookAt(o); k.updateMatrixWorld(); // doku adımına oturt
    const px=2*yr/this.rt.width,m=k.matrixWorld.elements,X=o.x*m[0]+o.y*m[1]+o.z*m[2],Y=o.x*m[4]+o.y*m[5]+o.z*m[6],dx=Math.round(X/px)*px-X,dy=Math.round(Y/px)*px-Y; k.position.x+=m[0]*dx+m[4]*dy; k.position.y+=m[1]*dx+m[5]*dy; k.position.z+=m[2]*dx+m[6]*dy; k.updateMatrixWorld(); k.matrixWorldInverse.copy(k.matrixWorld).invert(); U.uGm.value.copy(this.mb).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse); for(const a of this.L){ const d=Math.hypot(a.x-ox,a.z-oz); a.s.visible=d<yr+4; a.s.geometry=a.V.g[d<8?2:3]; if(a.yc) a.ys.geometry=a.yc.C.g[d<8?1:2]; } const g=U.uGd.value; U.uGd.value=null; R.setRenderTarget(this.rt); R.clear(); R.render(this.sg,k); R.setRenderTarget(null); U.uGd.value=g; }
}
