// Yarık denizin suyu: iki yanda duran su duvarları, su tüneli, yukarıdan görünen deniz. Işık camın içine kırılarak girer; dip, yüzeyin altı, ışık demetleri ve derinlik rengi piksel başına hesaplanır
import * as T from 'three'; import {U,G0,CIK,HERK,pay,mal,PROB,PROBU} from './ortak.js'; import {suNormal} from './su.js';
// su duvarının okuduğu canlı katmanı (uCnB: 1/en, 1/boy, açık mı) ve duvara çarpanların köpük halkaları
export const CNU={uCnT:{value:null},uCnB:{value:new T.Vector4(0,0,0,0)},uVur:{value:[...Array(4)].map(()=>new T.Vector4(0,0,0,-99))},uVn:{value:0}};
export const SU0=60; const SUT=25,SIR=14; // parça: 25 sütun, 14 sıra
// su içinin ışığı (duvarda, yüzeyde ve suyun ardındaki canlılarda ortak)
export const SUI=/*glsl*/`
const vec3 SG=vec3(.150,.043,.031),KD=vec3(.105,.0285,.0165),SR0=vec3(.050,.56,.72);
// karanlık (0..1): çukura inerken artar, şehre çıkarken azalır
float karS(float s){ return SM(uKrn.x,uKrn.x+95.,s)*(1.-SM(uKrn.y,uKrn.y+75.,s)); }
vec3 gunSu(){ vec2 a=uS.xz*.75; return vec3(a.x,sqrt(1.-dot(a,a)),a.y); }
// zp derinlikten başlayıp T yönünde d metre: saçılan ışık
vec3 suSac(float zp,float ty,float d){ vec3 a=SG-KD*ty; return SR0*SG*exp(-KD*zp)*(1.-exp(-a*d))/a; }
`;
const VS=/*glsl*/`
in vec4 aO; uniform highp sampler2D uDv; out vec3 vP,vN; out vec4 vA,vB,vSis; flat out int vT;
vec4 al(int i){ return texelFetch(uDv,ivec2(i&255,i>>8),0); }
float dal(float u,float y){ return sin(u*.113+uZ*.62)*.42+sin(u*.291-uZ*.93+y*.21)*.24+sin(u*.047-uZ*.31)*.5; }
void main(){ int r=int(position.y+.5),i=int(position.x+aO.y+.5),n=int(aO.z+.5); vT=int(aO.w+.5); if(vT==1) i%=n; else i=min(i,n-1); int q=int(aO.x+.5)+i*2; vec4 a=al(q),b=al(q+1); vec3 P,N; float s=b.w,v,ku=0.,yb,ya; 
 if(vT<2){ bool ag=s>9000.; if(ag) s-=10000.; yb=b.x; ya=b.y; float H=60.-yb,ol=SAT(H/7.); vec3 n3=vec3(a.z,0.,a.w); float t,o,dy=0.; if(r<9){ float k=r==0?0.:r==1?.10:r==2?.24:r==3?.42:r==4?.60:r==5?.76:r==6?.88:r==7?.952:1.; float y=H*k; t=H-y; float fo=ag?0.:.75*exp(-y/1.1),te=1.55*exp(-t/1.5); o=fo+te; dy=(-fo/1.1+te/1.5)*ol; float w=dal(b.z,y)*SM(0.,5.,y)*(1.-.3*SM(6.,0.,t)); o=(o+w)*ol; P=vec3(a.x,yb+y,a.y)+n3*o; N=normalize(n3-vec3(0.,dy*.55,0.)); v=-t; ku=SM(2.4,0.,t)*.82; }
  else { float k=float(r-9),off=r==9?-.35:r==10?-1.7:r==11?-4.2:r==12?-8.:-14.,yy=r==9?.42:r==10?.46:r==11?.26:r==12?.10:0.; float w=dal(b.z,H)*.7; o=(1.55+w)*SM(-14.,0.,off)+off; o*=mix(1.,ol,SM(-14.,0.,off)); P=vec3(a.x,60.+yy*ol,a.y)+n3*o; N=normalize(n3*(r==9?.75:r==10?.12:-.05)+vec3(0.,1.,0.)); v=-off; ku=r==9?.95:r==10?.74:r==11?.34:r==12?.08:0.; } vA=vec4(b.z,v,P.y-yb,karS(s)); vB=vec4(yb+.9,ya,ku,0.); if(ag) vB.xy=vec2(yb-9.); }
 else { float th=3.14159265*float(r)/13.,c=cos(th),k=sin(th),W=b.y,H=b.z; vec2 tn=vec2(a.w,b.x); float ac=pow(abs(c),.769)*sign(c),w=(sin(s*.21+th*3.+uZ*.7)*.10+sin(s*.083-uZ*.5+th*2.)*.16)*k; float d=(W+w)*ac,y=(H+w)*k-.9*(1.-k); P=vec3(a.x-tn.y*d,a.z+y,a.y+tn.x*d); float gd=2.6*pow(abs(ac),1.6)*sign(c)/W,gy=2.*k/H; N=-normalize(vec3(-tn.y*gd,gy,tn.x*gd)); vA=vec4(s,W*th*1.15,tn.x,karS(s)); vB=vec4(a.z-1.2,a.z+.6,tn.y,0.); }
 vP=P; vN=N; if(P.y<62.){ vec2 bk=pismisUst(P+N*1.4,yb0(vB.x)); vB.w=max(bk.x*(1.-gSu),SM(57.,59.6,P.y)); } vSis=sisAl(P); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`.replace('yb0(vB.x)','vB.x');
const FS=/*glsl*/`
in vec3 vP,vN; in vec4 vA,vB,vSis; flat in int vT; layout(location=0) out vec4 oC; uniform sampler2D uSn;
#ifdef YUZ
uniform highp sampler2D uH; uniform sampler2D uFa1;
#else
uniform sampler2D uCnT; uniform vec4 uCnB,uVur[4]; uniform int uVn;
#endif
vec3 Sw;
#ifndef HZ
// suyun içindeki resif tepeleri (m): duvarın ardında dekor, uzakta silüet
float res(vec2 q,float l){ vec2 a=textureLod(uGur,q*.0112,l).rg; float h=SM(.40,.86,a.r*.72+a.g*.28); return h*h*15.; }
// kırılan ışının sudaki yolculuğu. tb: duvar dibinde ve 7 m arkada taban yüksekliği
vec3 suIci(vec3 P,vec3 T,vec3 Ng,vec2 tb,float kr,float D){ float zp=max(60.-P.y,0.),ty=T.y,d=130.; vec3 so=vec3(0.),tr=vec3(0.); float m=max(dot(T,Sw),0.),vr=0.;
#ifdef YUZ
 d=min((P.y-tb.x)/max(-ty,.02),130.); vr=1.; vec3 Q=P+T*d; float rh=0.;
#else
 float l=clamp(log2(D*.018),0.,4.),c=max(-dot(T,Ng),.05),o0=P.y-tb.x,t0=0.,rh=0.; vec3 Q=P; if(P.y-tb.y<15.5||ty<-.12) for(int i=0;i<6;i++){ float t=i==0?2.4:i==1?6.:i==2?11.:i==3?18.:i==4?27.:39.; Q=P+T*t; float w=t*c; rh=res(Q.xz,l)*SM(1.,12.,w); float o1=Q.y-mix(tb.x,tb.y,SAT(w/7.))-rh; if(o1<0.){ d=max(.05,mix(t0,t,clamp(o0/max(o0-o1,.001),0.,1.))); vr=1.; break; } t0=t; o0=o1; }
 if(vr<.5&&ty<-.02){ float e=(P.y-tb.y)/-ty; if(e<130.){ d=max(e,39.); vr=1.; } }
#endif
 if(vr>.5){ tr=exp(-SG*d); if(tr.g>.012){ Q=P+T*d; float zq=60.-Q.y; vec4 n=texture(uGur,Q.xz*.043),n2=texture(uGur,Q.xz*.19); float l2=SM(.45,.66,n.r*.5+n.g*.3+n2.g*.2+rh*.05); vec3 ka=mix(vec3(.12,.13,.075),mix(vec3(.36,.17,.19),vec3(.40,.27,.12),SM(.40,.62,n.b*.3+n.g*.7)),SM(.46,.66,n2.r*.7+n.a*.3)),al=mix(vec3(.60,.52,.37),ka,l2)*(.62+.7*n2.g); 
#ifdef YUZ
   float gl=1.;
#else
   float gl=rh>.05?clamp(.85-(res(Q.xz+Sw.xz*2.2,0.)-res(Q.xz,0.))*.42,.12,1.5):1.;
#endif
   so=al*(uSuC*exp(-KD*zq*.9)*mix(1.,kostik(Q),SM(160.,50.,D+d))*.62*gl+vec3(.05,.42,.52)*exp(-KD*zq)*.75); } }
 else if(ty>0.){ d=min(zp/max(ty,.004),130.); tr=exp(-SG*d); if(tr.g>.012){ vec2 S=P.xz+T.xz*d; vec2 e=texture(uSn,S*.041+uZ*vec2(.016,.010)).rg+texture(uSn,S.yx*.117-uZ*vec2(.019,.026)).rg-1.; vec2 k=T.xz*1.333+e*(.13+.05*ty); float s2=dot(k,k),pn=SM(1.04,.88,s2); vec3 ay=SR0*exp(-KD*(zp*.4+7.))*.80,g=vec3(0.); if(pn>0.){ vec3 r=normalize(vec3(k.x,sqrt(max(1.-s2,.001)),k.y)); float sn=max(dot(r,uS),0.); g=gokR(r)*(.92+.5*dot(e,vec2(.5)))+uGunC*(pow(sn,260.)*14.+pow(sn,28.)*.55); } so=mix(ay,g,pn); } }
 float g=0.,wt=0.; for(int i=0;i<3;i++){ float t=i==0?2.5:i==1?8.:19.; t=min(t,d*.8); vec3 q=P+T*t; vec2 e=q.xz+Sw.xz/Sw.y*(60.-q.y); float w=exp(-SG.b*t-(60.-q.y)*.012); g+=w*SM(.40,.84,texture(uGur,e*.0135+uZ*vec2(.0035,.002)).g*.60+texture(uGur,e*.047-uZ*vec2(.006,.004)).r*.40); wt+=w; } g/=wt;
 vec3 L=suSac(zp,ty,d)*(.80+1.9*m*m*m*m)*(.50+1.25*g);
 vec3 c2=L+so*tr; if(kr>.01){ c2*=mix(1.,.010,kr); vec3 q=P+T*6.; vec2 u=vec2(dot(q.xz,vec2(.8,.6)),q.y)*.55+uZ*vec2(.03,-.02); float b=SM(.83,.97,texture(uGur,u*.19).b*texture(uGur,u*.05).g*1.5); c2+=kr*(vec3(.004,.022,.040)*(1.+.6*T.y)+vec3(.05,.55,.70)*b*.35*(.5+.5*sin(uZ*1.3+u.x*9.))); } return c2; }
#endif
vec3 cev(vec3 r,float l,float kr){ if(uYb.w>.5) return prob(r,l); vec3 su=SR0*mix(.95,.55,SAT(-r.y*2.+.3)); return mix(su,gokR(r),SM(.18,.60,r.y)*float(vT<2))*mix(1.,.02,kr); }
void main(){ vec3 P=vP,V=uKam-P; float D=length(V); V/=D; vec3 N0=normalize(vN); Sw=gunSu(); float uz=SM(380.,25.,D),kr=vA.w,t=60.-P.y; 
#ifdef YUZ
 vec2 p=P.xz,uf=(p+768.)/1536.; float F=99.; if(max(abs(p.x),abs(p.y))<764.) F=texture(uFa1,uf).r*127./4.; if(F<12.6) discard;
 vec2 e=(texture(uSn,p*.021+uZ*vec2(.010,.006)).rg*2.-1.)*.16; e+=(texture(uSn,p.yx*.083-uZ*vec2(.022,.017)).rg*2.-1.)*.17*SM(900.,60.,D); e+=(texture(uSn,p*.31+uZ*vec2(.045,.061)).rg*2.-1.)*.12*SM(160.,12.,D); vec3 N=normalize(vec3(-e.x,1.,-e.y)); float yb=10.; if(max(abs(p.x),abs(p.y))<764.) yb=texelFetch(uH,ivec2(p+768.5),0).r; yb=min(yb,59.7); vec2 tb=vec2(yb); float kop=SM(.80,.98,texture(uGur,p*.017+uZ*.004).g*.6+texture(uGur,p*.13+uZ*vec2(.012,.02)).g*.52)*.7*SM(1200.,200.,D);
#else
 vec2 uv=vA.xy; vec3 Tu=vT==2?normalize(vec3(vA.z,0.,vB.z)):normalize(vec3(-N0.z,0.,N0.x)+vec3(0.,0.,1e-4)),Tv=cross(N0,Tu); if(vT==2||Tv.y<0.) Tv=-Tv; float uf=uZ;
 vec2 e=(texture(uSn,vec2(uv.x*.031,uv.y*.026+uf*.034)).rg*2.-1.)*.20; e+=(texture(uSn,vec2(uv.x*.093+.3,uv.y*.070+uf*.095)).rg*2.-1.)*.20*(.35+.65*uz); vec2 ek=e;
#ifdef IC
 { vec3 N=normalize(N0-Tu*e.x-Tv*e.y); if(dot(N,V)<.02) N=normalize(N+V*(.02-dot(N,V))); oC=vec4(temiz(suIci(P,refract(-V,N,.7502),N0,vB.xy,kr,D)),1.); return; }
#endif
 if(D<90.) e+=(texture(uSn,vec2(uv.x*.29,uv.y*.17+uf*.26)).rg*2.-1.)*.13*SM(90.,12.,D); vec3 N=normalize(N0-Tu*e.x-Tv*e.y); vec2 tb=vB.xy;
 float a1=texture(uGur,vec2(uv.x*.047,uv.y*.0085+uf*.062)).g,a2=texture(uGur,vec2(uv.x*.19+.4,uv.y*.024+uf*.19)).r,a3=texture(uGur,vec2(uv.x*.61,uv.y*.083+uf*.55)).g,fk=a1*.42+a2*.33+a3*.25,kop=0.,ince=1.;
 if(vT<2){ vec2 tq=vec2(uv.x*.23,uv.y*.23+uf*.16); vec4 q1=texture(uGur,tq),q2=texture(uGur,tq*2.7+vec2(.3,uf*.21)); float tb2=q1.g*.55+q2.g*.45; float kv=tb2*.62+fk*.38; kop=SM(1.00-.98*vB.z,1.30-.66*vB.z,kv); ince=.52+.62*SM(.30,.66,q2.g*.55+q1.g*.45)+.16*(kop-.5); kop+=SM(.62,.84,fk)*.24*SM(26.,2.,t); float y=vA.z; if(tb.x>vB.y-60.&&y<7.){ float k=y+1.6*(q1.r-.5)+1.3*(q2.g-.5)+.5*sin(uf*.9+uv.x*.21); kop=max(kop,SM(2.5,.2,k)*SM(.26,.60,tb2+.22*SM(1.6,.0,k))); } } else kop=SM(.68,.88,fk)*.18;
 for(int i=0;i<uVn;i++){ float a=uZ-uVur[i].w; if(uVur[i].w<0.&&uVur[i].w>-50.){ kop=max(kop,SM(2.9,1.1,length((P-uVur[i].xyz)*vec3(1.,.8,1.)))*(.15+1.15*fk)); continue; } if(a<0.||a>2.8) continue; float q=length(P-uVur[i].xyz),r=1.1+6.2*sqrt(a),h=(q-r)/(.45+.9*a); kop=max(kop,exp(-h*h)*(1.-a/2.8)*(.35+1.1*fk)+SM(1.5+1.4*a,.2,q)*exp(-a*1.5)*1.2); } kop=SAT(kop);
#endif
 float nv=max(dot(N,V),.02),fr=us5(1.-nv),F0=.02+.98*fr; vec3 R=reflect(-V,N),T1=refract(-V,N,.7502); 
#ifdef YUZ
 R.y=abs(R.y)+.01; vec3 yn=gokR(normalize(R)); float gv=1.;
#else
 vec3 yn=cev(normalize(R),1.5+2.*SM(60.,300.,D),kr); float gv=vB.w;
#endif
#ifdef HZ
 // suyun içi (kırılan görüntü, ışık demetleri, canlılar) önceden küçük boyda çizildi: buradan dalga kadar kayarak okunur
 vec3 c=vec3(0.); if(kop<.97){ vec4 k=texture(uCnT,gl_FragCoord.xy*uCnB.xy+e*vec2(1.,-1.)*min(1.0/D,.022)); c=k.a>.05?k.rgb/k.a:suSac(max(t,0.),T1.y,60.); }
#else
 vec3 c=kop>.97?vec3(0.):suIci(P,T1,N0,tb,kr,D); 
#endif
#ifndef YUZ
#ifndef HZ
 if(uCnB.z>.5&&kop<.97){ vec4 k=texture(uCnT,gl_FragCoord.xy*uCnB.xy+ek*vec2(1.,-1.)*min(1.0/D,.022)); c=c*(1.-k.a)+k.rgb; }
#endif
 { float m=dot(e-ek*.72,vec2(dot(Tu,uS)*.6,1.)); m=max(m,-.5*m); c*=1.+min(m*3.4*SM(150.,15.,D),.9)*(1.-.8*kr); }
 if(vT<2){ float ar=SAT(-dot(N0,uS)+.35); c+=vec3(.16,.80,.72)*exp(-max(t,0.)*.50)*(.25+1.1*ar)*(1.-kr)*.50; }
#endif
 c=c*(1.-F0)+yn*F0; vec3 Hh=normalize(V+uS); float nh=max(dot(N,Hh),0.),al=.0125; vec3 kc=cross(N,Hh); float pd=al/max(al*al*nh*nh+dot(kc,kc),1e-6); c+=uGunC*gv*(min(pd*pd*.0796/max(nv,.25),90.)*(.02+.98*us5(1.-max(dot(V,Hh),0.)))*step(0.,dot(N,uS)));
 vec3 ko=(uGunC*(gv*(.26+.42*max(dot(N0,uS),0.))+.09)+uGokC*.80)*mix(1.,.03,kr)*vec3(.88,.91,.92);
#ifndef YUZ
 ko+=SR0*exp(-KD*max(t,0.))*(.55*(1.-gv))*(1.-kr*.97); ko*=mix(vec3(.70,.90,1.)*ince,vec3(ince),SAT(ince));
#endif
 c=mix(c,ko,kop*.94);
 oC=CIKIS(mix(c,vSis.rgb,vSis.a)); }`;
const YVS=/*glsl*/`out vec3 vP,vN; out vec4 vA,vB,vSis; flat out int vT; uniform vec2 uMk; void main(){ vec3 P=vec3(position.x+uMk.x,60.,position.z+uMk.y); vP=P; vN=vec3(0.,1.,0.); vA=vec4(P.xz,0.,0.); vB=vec4(10.,10.,0.,1.); vT=3; vSis=sisAl(P); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
export class Su{
  constructor(b,ops={}){ const dv=new DataView(b.buffer,b.byteOffset),np=dv.getUint32(0,true),nt=dv.getUint32(4,true); let o=8; const P=[]; let top=0; for(let k=0;k<np;k++){ const n=dv.getUint32(o,true),kp=dv.getUint32(o+4,true); o+=8; const v=new Float32Array(b.slice(o,o+n*32).buffer); o+=n*32; P.push({n,kp,v,o:top}); top+=n*2; } const tv=new Float32Array(b.slice(o,o+nt*32).buffer); o+=nt*32; const tup={n:nt,v:tv,o:top}; top+=nt*2; this.P=P; this.tup=tup; this.F=new Int8Array(b.slice(o,o+65536).buffer); o+=65536; this.K=new Int8Array(b.slice(o,o+65536).buffer);
    const sat=Math.ceil(top/256),d=new Float32Array(256*sat*4); for(const p of P) d.set(p.v,p.o*4); d.set(tv,tup.o*4); const t=new T.DataTexture(d,256,sat,T.RGBAFormat,T.FloatType); t.internalFormat='RGBA32F'; t.needsUpdate=true; this.dv=t;
    // parçalar: sınır küresi ve örnek verisi
    const L=this.L=[],adim=SUT-1; for(const p of P){ const son=p.kp?p.n:p.n-1; for(let i=0;i<son;i+=adim){ let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9; for(let k=0;k<=adim;k++){ const j=(p.kp?(i+k)%p.n:Math.min(i+k,p.n-1))*8,x=p.v[j],z=p.v[j+1]; x0=Math.min(x0,x-14*Math.abs(p.v[j+2])-2); x1=Math.max(x1,x+14*Math.abs(p.v[j+2])+2); z0=Math.min(z0,z-14*Math.abs(p.v[j+3])-2); z1=Math.max(z1,z+14*Math.abs(p.v[j+3])+2); y0=Math.min(y0,p.v[j+4]); } L.push({b:new T.Box3(new T.Vector3(x0,y0-1,z0),new T.Vector3(x1,61.5,z1)),a:[p.o,i,p.n,p.kp],d:0}); } } for(let i=0;i<nt-1;i+=adim){ const B=new T.Box3(); for(let k=0;k<=adim;k++){ const j=Math.min(i+k,nt-1)*8,W=tv[j+5]+1; B.expandByPoint(new T.Vector3(tv[j]-W,tv[j+2]-1.5,tv[j+1]-W)); B.expandByPoint(new T.Vector3(tv[j]+W,tv[j+2]+tv[j+6]+1,tv[j+1]+W)); } L.push({b:B,a:[tup.o,i,nt,2],d:0}); }
    const g=new T.InstancedBufferGeometry(),v=[],ix=[]; for(let r=0;r<SIR;r++) for(let c=0;c<SUT;c++) v.push(c,r,0); for(let r=0;r<SIR-1;r++) for(let c=0;c<SUT-1;c++){ const a=r*SUT+c,b2=a+1,e=a+SUT,f=e+1; ix.push(a,e,b2,b2,e,f); } g.setAttribute('position',new T.Float32BufferAttribute(v,3)); g.setIndex(ix); this.a=new T.InstancedBufferAttribute(new Float32Array(L.length*4),4); this.a.setUsage(T.DynamicDrawUsage); g.setAttribute('aO',this.a); g.instanceCount=0; g.boundingSphere=new T.Sphere(new T.Vector3(),1e5);
    const uni={...pay(...HERK,...PROBU),...CNU,uSn:{value:suNormal()},uDv:{value:t}}; const mk=df=>mal({glslVersion:T.GLSL3,defines:df,uniforms:uni,side:T.DoubleSide,vertexShader:G0+SUI+VS,fragmentShader:G0+CIK+PROB+SUI+FS}); this.m=mk({HZ:1}); this.mTam=mk({}); /* mTam: yansımada ve ara görüntülerde; ic: suyun içi, küçük boy katmana */ this.mesh=new T.Mesh(g,this.m); const ic=this.ic=new T.Mesh(g,mk({IC:1})); ic.frustumCulled=false; ic.matrixAutoUpdate=false; ic.renderOrder=-9; ic.onAfterRender=R=>R.clearDepth(); const yd=new T.Mesh(g,this.mTam); yd.layers.mask=0; yd.matrixAutoUpdate=false; this.yedek=yd; this.mesh.frustumCulled=false; this.mesh.matrixAutoUpdate=false; this.mesh.renderOrder=-.5; this.mesh.layers.enable(1);
    // deniz yüzeyi: kamera çevresinde halkalar
    const fa=new T.DataTexture(this.F,256,256,T.RedFormat,T.ByteType); fa.internalFormat='R8_SNORM'; fa.minFilter=fa.magFilter=T.LinearFilter; fa.needsUpdate=true; this.fa=fa; const rr=[0,6,14,26,44,70,110,170,260,400,620,950,1500,2400,4200],V=[],I=[]; rr.forEach((r,j)=>{ for(let k=0;k<64;k++){ const a=k/64*Math.PI*2; V.push(Math.cos(a)*r,0,Math.sin(a)*r); } if(j) for(let k=0;k<64;k++){ const a=(j-1)*64+k,b2=(j-1)*64+(k+1)%64,c=a+64,e=b2+64; I.push(a,b2,c,b2,e,c); } }); const yg=new T.BufferGeometry(); yg.setAttribute('position',new T.Float32BufferAttribute(V,3)); yg.setIndex(I); this.mk=new T.Vector2(); this.ym=mal({glslVersion:T.GLSL3,defines:{YUZ:1},uniforms:{...pay(...HERK,...PROBU,'uH'),uSn:{value:suNormal()},uFa1:{value:fa},uMk:{value:this.mk}},side:T.DoubleSide,vertexShader:G0+YVS,fragmentShader:G0+CIK+PROB+SUI+FS}); this.yuz=new T.Mesh(yg,this.ym); this.yuz.frustumCulled=false; this.yuz.matrixAutoUpdate=false; this.yuz.renderOrder=1.5; this.grup=new T.Group(); this.grup.add(this.mesh,this.yuz,yd); this.fr=new T.Frustum(); this.mt=new T.Matrix4(); this.S=[]; }
  guncelle(K){ const k=K.position,L=this.S; L.length=0; this.fr.setFromProjectionMatrix(this.mt.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse)); for(const q of this.L) if(this.fr.intersectsBox(q.b)){ q.d=q.b.distanceToPoint(k); L.push(q); } L.sort((a,b)=>a.d-b.d); const A=this.a.array; L.forEach((q,i)=>A.set(q.a,i*4)); this.a.needsUpdate=true; this.mesh.geometry.instanceCount=L.length; this.yuz.visible=k.y>59.2; this.mk.set(k.x,k.z); return L.length; }
  // duvara uzaklık haritası (2 m): dip köpüğü ve ıslak kum için. 0..9 m -> 0..255
  uzak(n=768){ const o=new Uint8Array(n*n).fill(255),r=9,parca=(ax,az,bx,bz)=>{ const x0=Math.max(0,Math.floor((Math.min(ax,bx)-r+768)/2)),x1=Math.min(n-1,Math.ceil((Math.max(ax,bx)+r+768)/2)),z0=Math.max(0,Math.floor((Math.min(az,bz)-r+768)/2)),z1=Math.min(n-1,Math.ceil((Math.max(az,bz)+r+768)/2)),dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1; for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++){ const px=i*2+1-768-ax,pz=j*2+1-768-az,t=Math.min(1,Math.max(0,(px*dx+pz*dz)/l2)),d=Math.hypot(px-dx*t,pz-dz*t)/r*255; if(d<o[j*n+i]) o[j*n+i]=d; } }; for(const p of this.P){ const m=p.kp?p.n:p.n-1,v=p.v; for(let i=0;i<m;i++){ const a=i*8,b=(i+1)%p.n*8; if(v[a+7]>9000||v[b+7]>9000) continue; parca(v[a]+v[a+2]*.7,v[a+1]+v[a+3]*.7,v[b]+v[b+2]*.7,v[b+1]+v[b+3]*.7); } } const v=this.tup.v; for(let i=0;i<this.tup.n-1;i++) for(const y of [-1,1]){ const a=i*8,b=a+8; parca(v[a]-v[a+4]*v[a+5]*y,v[a+1]+v[a+3]*v[a+5]*y,v[b]-v[b+4]*v[b+5]*y,v[b+1]+v[b+3]*v[b+5]*y); } return o; }
  sil(){ this.dv.dispose(); this.fa.dispose(); }
}
