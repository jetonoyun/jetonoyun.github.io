// Konya’nın sıkıştırılmış haritası: ova batıda dağlara dayanır. Meke, Tuz Gölü ve Çatalhöyük oyunda şehre yaklaştırıldı.
import * as THREE from 'three';
import {U,V,clamp,lerp,smooth,noise,fbm,ridge,rnd,mat} from './gl.js';
import {ROADS,roadD,layout,grade,paths} from './roads.js';
export const P={ala:[0,0],mev:[900,150],kule:[-55,-1154],sille:[-1310,-1413],takke:[-2138,-559],loras:[-2750,1480],meke:[1614,1711],tuz:[3047,-2542],catal:[1564,655],stad:[-451,-1636],meram:[-1260,878],bilim:[766,-1518],kele:[-1111,-892],kyoto:[262,-1269],kultur:[1123,104],zaza:[1799,-379],obruk:[2229,654]};
// Düz yapı alanları ve köyler
export const SITES=[[...P.mev,165],[P.kule[0],P.kule[1],78],[...P.stad,178],[...P.bilim,150],[...P.kele,118],[...P.kyoto,92],[...P.kultur,64],[...P.zaza,70],[-285,-60,36],[70,-285,34],[P.catal[0],P.catal[1],150],[P.sille[0]+10,P.sille[1]+30,40]];
export const VIL=[[-1067,-1172,170],[1376,-673,180],[813,1532,180],[1979,382,140],[314,1569,170],[2250,1150,170],[212,-2152,220],[930,-2072,190],[-443,1360,190],[2095,-372,130],[-1475,1064,160],[1603,90,150],[-545,-2027,180]];
const D=(x,z,p)=>Math.hypot(x-p[0],z-p[1]), seg=(x,z,a,b)=>{ const X=b[0]-a[0],Z=b[1]-a[1],t=clamp(((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z)); return Math.hypot(x-a[0]-X*t,z-a[1]-Z*t); };
const DAM=[[-1740,-1743],[-1970,-1983],[-2310,-2063]], VAL=[[-900,-1200],[-1310,-1413],[-1740,-1743],[-2310,-2063]];
const chain=(x,z,c)=>{ let m=1e9; for(let i=1;i<c.length;i++) m=Math.min(m,seg(x,z,c[i-1],c[i])); return m; };
export {ROADS,roadD};
export const shore=(x,z)=>{ const t=D(x,z,P.tuz)-1850-330*(noise(x/700+9,z/700)-.5)-70*(noise(x/160,z/160)-.5); const d=D(x,z,P.meke), m=Math.max(d-335-34*(noise(x/120,z/120)-.5),-(d-150-24*(noise(x/60+5,z/60)-.5))); return Math.min(t,m,D(x,z,P.obruk)-88-14*(noise(x/40,z/40)-.5),chain(x,z,DAM)-105-50*(noise(x/110,z/110)-.5)); };
export function height(x,z){ const s=shore(x,z); if(s<-70) return -12; const n=fbm(x/900+3,z/900,4), r=ridge(x/1500+7,z/1500+2,5), cx=x+700*(noise(z/1300,4)-.5), e0=Math.hypot(x,z+250); let h=2+44*Math.pow(fbm(x/1250+5,z/1250+9,3),1.35); h+=smooth(1050,1700,e0)*smooth(.50,.72,noise(x/1350+11,z/1350+5))*(26+95*ridge(x/900+3,z/900,4));
  const m=smooth(-1300,-2900,cx); h+=m*(70+520*r*r+130*n); const sd=D(x,z,P.sille); h+=(1-m)*Math.exp(-((sd/820)**2))*(60+150*r)*smooth(-750,-1150,x);
  h=lerp(8+7*n,h,smooth(70,430,chain(x,z,VAL)));
  const t=D(x,z,P.takke), g=1+.16*(noise(x/90,z/90)-.5); if(t*g<780) h=Math.max(h,lerp(h,60,smooth(780,600,t*g))+395*Math.pow(smooth(780,70,t*g),1.35)*(.86+.28*r)+46*smooth(128,98,t*g)); if(t<80) h=lerp(h,h*.0+495,smooth(80,40,t));
  const l=D(x,z,P.loras); h+=420*Math.exp(-((l/900)**2))*(.45+.95*r);
  h+=26*smooth(205,92,D(x,z,P.ala)); h+=17*smooth(190,60,D(x,z,P.catal)); const k=D(x,z,P.meke); h+=58*Math.exp(-(((k-450)/78)**2))*(.75+.5*noise(x/140,z/140)); if(k<160) h=3+66*smooth(150,16,k)-12*smooth(20,2,k);
  const e=Math.hypot(x,z); h+=smooth(4700,9500,e)*420*r*(x>1500&&z<0?.35:1); return lerp(1.3,h,smooth(0,D(x,z,P.obruk)<200?42:170,s)); }
export const city=(x,z)=>{ const e=Math.hypot(x*.92,(z+280)*.8), n=300*(noise(x/420+2,z/420)-.5); return clamp(Math.max(smooth(1370,1040,e+n),smooth(340,240,D(x,z,P.sille)+n*.2)*.9,smooth(520,320,D(x,z,P.meram)+n*.5)*.55,smooth(480,390,D(x,z,P.stad)+n*.4),smooth(410,330,D(x,z,P.bilim)+n*.4)*.9,...VIL.map(v=>smooth(v[2],v[2]*.62,D(x,z,v)+n*.15)*.62))); };
export const village=(x,z)=>VIL.some(v=>D(x,z,v)<v[2]+40);
export const green=(x,z)=>{ const a=D(x,z,P.ala); return clamp(Math.max(smooth(150,120,D(x,z,P.kele))*smooth(44,60,D(x,z,P.kele)),smooth(96,84,D(x,z,P.kyoto)),smooth(165,150,D(x,z,P.bilim))*smooth(64,76,D(x,z,P.bilim))*.9,smooth(200,170,a)*smooth(30,60,a),smooth(850,400,D(x,z,P.meram))*.9*smooth(.32,.5,noise(x/170,z/170)+.18), smooth(.73,.78,noise(x/260+31,z/260+8))*smooth(1700,1100,Math.hypot(x,z)),smooth(70,30,Math.abs(chain(x,z,VAL)-25))*smooth(-950,-1100,x)*.8)); };
const N=768; let H, S; export const smp=(A,x,z)=>{ const u=clamp((x+4800)/9600*N-.5,0,N-1.01), v=clamp((z+4800)/9600*N-.5,0,N-1.01), i=u|0, j=v|0, a=u-i, b=v-j, q=j*N+i; return lerp(lerp(A[q],A[q+1],a),lerp(A[q+N],A[q+N+1],a),b); };
export const ground=(x,z)=>Math.abs(x)<4790&&Math.abs(z)<4790?smp(H,x,z):height(x,z), shoreAt=(x,z)=>smp(S,x,z);
export async function build(scene,tick){ H=new Float32Array(N*N); S=new Float32Array(N*N); const h=THREE.DataUtils.toHalfFloat, a=new Uint16Array(N*N*4), b=new Uint16Array(N*N*4), px=9600/N;
  for(let j=0;j<N;j++){ if(j%96===0) await tick(j/N); for(let i=0;i<N;i++){ const x=(i+.5)*px-4800, z=(j+.5)*px-4800, q=j*N+i; S[q]=shore(x,z); H[q]=height(x,z); } }
  for(const [cx,cz,r] of SITES){ const y=smp(H,cx,cz); if(cx===P.catal[0]||cx===P.sille[0]+10) continue; for(let j=Math.floor((cz-r-130+4800)/px);j<(cz+r+130+4800)/px;j++) for(let i=Math.floor((cx-r-130+4800)/px);i<(cx+r+130+4800)/px;i++){ const q=j*N+i; H[q]=lerp(y,H[q],smooth(r,r+120,Math.hypot((i+.5)*px-4800-cx,(j+.5)*px-4800-cz))); } }
  layout((x,z)=>smp(H,x,z)); grade(H,S,N);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=(i+.5)*px-4800, z=(j+.5)*px-4800, q=j*N+i, e=i<N-1?1:0, f=j<N-1?N:0, dx=(H[q+e]-H[q-(i?1:0)])/(px*2), dz=(H[q+f]-H[q-(j?N:0)])/(px*2), o=q*4; a[o]=h(S[q]); a[o+1]=h(H[q]); a[o+2]=h(green(x,z)); a[o+3]=0; b[o]=h(city(x,z)); b[o+1]=h(0); b[o+2]=h(-dx); b[o+3]=h(-dz); }
  for(const [k,d] of [['uMap',a],['uMap2',b]]){ const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat,THREE.HalfFloatType); t.minFilter=t.magFilter=THREE.LinearFilter; t.needsUpdate=true; U[k].value=t; }
  // Izgara: içeride sık, ufka doğru seyrek
  const G=360, ax=Array.from({length:G+1},(_,i)=>{ const t=i/G*2-1, k=Math.abs(t); return Math.sign(t)*(k<.86?k/.86*4800:4800+Math.pow((k-.86)/.14,1.7)*9000); }), pos=new Float32Array((G+1)**2*3), idx=[]; let c=0; for(const z of ax) for(const x of ax){ pos[c++]=x; pos[c++]=Math.abs(x)<4700&&Math.abs(z)<4700?ground(x,z):height(x,z); pos[c++]=z; } await tick(1);
  for(let j=0;j<G;j++) for(let i=0;i<G;i++){ const p=j*(G+1)+i, y=k=>pos[k*3+1]; if(y(p)<-11&&y(p+1)<-11&&y(p+G+1)<-11&&y(p+G+2)<-11) continue; idx.push(p,p+G+1,p+1,p+1,p+G+1,p+G+2); }
  const st=2/G/.86*4800, i0=G*.07; meshH=(x,z)=>{ const u=(x+4800)/st+i0, v=(z+4800)/st+i0, i=Math.floor(u), j=Math.floor(v), a=u-i, b=v-j, y=(I,J)=>pos[(J*(G+1)+I)*3+1]; if(i<i0||j<i0||i>=G-i0||j>=G-i0) return ground(x,z); return a+b<1?y(i,j)+(y(i+1,j)-y(i,j))*a+(y(i,j+1)-y(i,j))*b:y(i+1,j+1)+(y(i,j+1)-y(i+1,j+1))*(1-a)+(y(i+1,j)-y(i+1,j+1))*(1-b); }; paths(meshH);
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setIndex(idx); const m=new THREE.Mesh(g,mat(`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,GROUND)); m.frustumCulled=false; m.receiveShadow=true; scene.add(m);
  const wg=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2); for(const [x,z,w,d] of [[P.tuz[0]+1500,P.tuz[1]-1500,8200,8200],[P.meke[0],P.meke[1],760,760],[-2010,-1923,900,700],[P.obruk[0],P.obruk[1],230,230]]){ const w1=new THREE.Mesh(wg,WM??=mat(`varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,WATER)); w1.position.set(x,0,z); w1.scale.set(w,1,d); w1.userData.noShadow=true; scene.add(w1); } }
export let meshH; let WM;
const GROUND=`varying vec3 vP;
vec3 field(vec2 p,out float bump){ vec2 rg=floor(p/980.); float a=(h1(rg)-.5)*1.3; vec2 q=rot(a)*p; bump=0.;
  vec2 pc=floor(q/430.), pf=fract(q/430.)-.5; float ph=h1(pc+7.); float r=length(pf)*430.;
  float row=floor(q.y/68.); vec2 c=vec2(floor(q.x/210.+h1(vec2(row,3.))*2.),row), f=vec2(fract(q.x/210.+h1(vec2(row,3.))*2.)*210.,fract(q.y/68.)*68.); float k=h1(c+rg*13.);
  vec3 col=k<.30?vec3(.66,.47,.19):k<.46?vec3(.55,.43,.25):k<.60?vec3(.20,.245,.095):k<.74?vec3(.30,.195,.12):k<.88?vec3(.115,.17,.065):k<.915?vec3(.58,.44,.10):vec3(.44,.37,.22);
  float ln=q.y, e=min(min(f.x,210.-f.x),min(f.y,68.-f.y));
  if(ph>.70&&r<200.){ float w=atan(pf.y,pf.x); float s=step(.35,fract(w/6.2832+ph*3.)); col=mix(vec3(.60,.44,.19),mix(vec3(.10,.175,.06),vec3(.19,.26,.09),h1(pc)),s); ln=r; e=200.-r; col*=.94+.06*sin(r*.35); }
  float fw=fwidth(ln); bump=sin(ln*2.1)*smoothstep(1.4,.35,fw); col*=1.+.13*bump; col=mix(vec3(.45,.36,.24),col,smoothstep(1.2,3.2+fwidth(e),e)); return col*(.88+.24*vn(p/26.)); }
void main(){ vec2 uv=mapUV(vP.xz); vec4 M=texture(uMap,uv), M2=texture(uMap2,uv); if(M.r<0.) discard; float dist=length(cameraPosition-vP);
  vec3 N=normalize(vec3(M2.b,1.,M2.a)); bool outer=max(abs(vP.x),abs(vP.z))>4750.; if(outer) N=normalize(cross(dFdy(vP),dFdx(vP))*vec3(1.,1.,1.)); if(N.y<0.) N=-N;
  float n1=vn(vP.xz/7.)*.5+vn(vP.xz/2.1)*.5, n2=vn(vP.xz/90.)*.6+vn(vP.xz/31.)*.4; float det=smoothstep(900.,60.,dist);
  // bozkır, tarla, kaya
  vec3 st=mix(vec3(.46,.355,.195),vec3(.33,.285,.15),n2); st=mix(st,vec3(.29,.30,.12),.5*smoothstep(.5,.8,vn(vP.xz/210.))); float bump; vec3 fl=field(vP.xz,bump);
  float flat1=smoothstep(.968,.988,N.y)*smoothstep(-1200.,-950.,vP.x)*(1.-smoothstep(62.,95.,vP.y)); vec3 c=mix(st,fl,flat1);
  float strat=vn(vec2(vP.y*.16+n2*3.,vP.x*.01)); vec3 rock=mix(vec3(.40,.31,.225),vec3(.27,.235,.21),strat); float rk=smoothstep(.93,.74,N.y+(n1-.5)*.10); c=mix(c,rock,rk*(1.-flat1));
  c=mix(c,vec3(.17,.20,.085),(1.-rk)*(1.-flat1)*smoothstep(.52,.70,vn(vP.xz/64.)+.25*vn(vP.xz/13.)-.1)*.75*smoothstep(-1000.,-1350.,vP.x));
  c=mix(c,vec3(.74,.74,.78),smoothstep(455.,600.,vP.y+n2*150.)*smoothstep(.62,.86,N.y)*.8);
  // tuz ve yanık kül
  float dt=length(vP.xz-vec2(${P.tuz}))-1850.; float salt=smoothstep(330.,40.,dt+n2*170.); c=mix(c,vec3(.80,.77,.75)*(.9+.12*n1),salt);
  float dk=length(vP.xz-vec2(${P.meke})); float ash=smoothstep(760.,430.,dk+n2*90.); c=mix(c,mix(vec3(.105,.082,.072),vec3(.25,.115,.075),smoothstep(.35,.8,n2)*smoothstep(150.,60.,dk)+.35*n2),ash); c=mix(c,vec3(.62,.58,.5),ash*smoothstep(12.,2.,M.r)*.7);
  // yeşillik, şehir zemini, yollar
  float gr=M.b*(1.-ash); c=mix(c,mix(vec3(.12,.19,.055),vec3(.21,.27,.085),n1),gr*.92);
  float ct=M2.r*(1.-gr); vec3 pv=mix(vec3(.36,.325,.285),vec3(.25,.235,.215),n2)*(.85+.3*n1); c=mix(c,pv,smoothstep(.15,.6,ct)*.95);
  vec4 Q=texture(uRoad,uv); float rd=Q.r*63.75-16., hw=Q.a*31.875, lat=abs(Q.g*63.75-32.), w=fwidth(rd)+.35; bool ot=outer; if(ot) rd=48.; float road=smoothstep(w,-w,rd); vec3 as=vec3(.088,.088,.094)*(.88+.24*n1); c=mix(c,vec3(.44,.41,.37),smoothstep(4.6+w,4.6-w,rd)*.9); c=mix(c,vec3(.36,.14,.10),smoothstep(2.6+w,2.6-w,rd)*step(8.5,hw)*smoothstep(.3,.7,ct)*.75);
  { float lw=fwidth(lat)*.7, vis=smoothstep(900.,250.,dist), ln=0.; bool med=hw>11.5, trm=hw>13.5; float dash=step(.5,Q.b); ln=smoothstep(.16+lw,.06,abs(rd+1.)); float mid=(hw+(med?2.4:0.))*.5; if(hw>9.5) ln=max(ln,smoothstep(.15+lw,.05,abs(lat-mid))*dash); if(!med) ln=max(ln,smoothstep(.17+lw,.06,abs(lat-(hw>9.5?.3:0.)))*(hw>9.5?1.:dash)); as=mix(as,vec3(.62),ln*vis*.85*step(3.,hw));
    if(trm){ float t=smoothstep(3.4+lw,3.4-lw,lat); as=mix(as,vec3(.30,.285,.26)*(.8+.4*n1),t); as=mix(as,vec3(.46,.46,.48),smoothstep(.13+lw,.05,abs(abs(lat-1.6)-.72))*vis*.9); } else if(med){ as=mix(as,mix(vec3(.13,.21,.06),vec3(.5),smoothstep(1.3,1.5,lat)),smoothstep(1.8+lw,1.8-lw,lat)); } }
  c=mix(c,as,road);
  c*=mix(1.,.80+.4*n1,det*(1.-road)); N=normalize(N+vec3(vn(vP.xz/5.)-.5,0.,vn(vP.xz/5.+40.)-.5)*.34*det*(1.-ct)*(.35+rk)); c=mix(c,vec3(.55,.5,.42),smoothstep(3.,0.,M.r)*(1.-salt)*.5);
  if(salt>.01){ vec2 g=vP.xz/9.; vec2 i=floor(g),f=fract(g); float a=9.,b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(x,y); o+=vec2(h1(i+o),h1(i+o+31.)); float e=length(o-f); if(e<a){ b=a; a=e; } else b=min(b,e); } float cr=smoothstep(.10,.0,b-a)*smoothstep(700.,90.,dist); c+=vec3(.14,.13,.12)*cr*salt; c*=1.-.16*salt*smoothstep(.3,.7,vn(vP.xz/38.)); }
  float sh=shadow(vP,N); vec3 o=lit(c,N,sh,mix(1.,.72,ct*(1.-road)));
  // gece: bulvar lambaları
  float lamp=exp(-abs(rd)*.09)*(.35+.65*smoothstep(.3,1.,sin(vP.x*.19)*sin(vP.z*.19)*.5+.5)); o+=uNight*vec3(1.,.55,.20)*(lamp*step(rd,47.)*1.15*smoothstep(.02,.4,ct+road)+ct*.16)*(c+.12);
  gl_FragColor=vec4(o,1.); }`;
const WATER=`varying vec3 vP;
void main(){ vec2 uv=mapUV(vP.xz); bool in1=max(abs(vP.x),abs(vP.z))<4790.; float sd=in1?-texture(uMap,uv).r:400.; if(sd<-14.) discard; vec3 I=vP-cameraPosition; float dist=length(I); I/=dist;
  float salt=smoothstep(2700.,2200.,length(vP.xz-vec2(${P.tuz}))); float calm=mix(1.,.13,salt);
  vec2 p=vP.xz; vec2 s=(texture(uWave,p/61.+uT*vec2(.017,.009)).rg-.5)*1.1+(texture(uWave,(rot(.9)*p)/23.-uT*vec2(.03,.013)).rg-.5)*.8+(texture(uWave,(rot(2.2)*p)/173.+uT*vec2(.006,.01)).rg-.5)*1.2; float gust=.45+.9*vn(p/170.+uT*.05);
  s*=calm*gust*.42*smoothstep(-2.,60.,sd+15.); float rough=mix(.05,.24,smoothstep(20.,2600.,dist))*mix(1.,.7,salt); s*=mix(1.,.42,smoothstep(200.,2500.,dist)); vec3 N=normalize(vec3(-s.x,1.,-s.y)); vec3 R=reflect(I,N); R.y=abs(R.y); vec3 Rs=reflect(I,normalize(vec3(-s.x*.3,1.,-s.y*.3))); Rs.y=abs(Rs.y);
  float nv=max(dot(N,-I),.0), F=.02+.98*pow(1.-nv,5.); F=mix(F,min(1.,F*1.2+.16),salt); vec3 rf=sky(normalize(R+vec3(0.,.012,0.)));
  // bulut yansıması
  vec2 cp=vP.xz+mix(R,Rs,.5+.5*salt).xz/max(mix(R.y,Rs.y,.5),.05)*760.; float cv=smoothstep(.50,.68,cover(cp)+.05*(texture(uN3,vec3(cp/900.,.6)).r-.5)); vec3 cc=mix(uAmbS*.9,uSunC*.42+uAmbS*.6,.55); rf=mix(rf,cc,cv*.72*smoothstep(.02,.14,R.y));
  // kıyı ve dağ yansıması
  if(in1&&Rs.y<.55){ float hit=0.; for(int i=1;i<7;i++){ float t=float(i*i)*22.; vec3 q=vP+Rs*t; vec4 m=texture(uMap,mapUV(q.xz)); if(m.g>q.y&&m.r>0.){ hit=1.; break; } } vec3 rc=mix(vec3(.36,.27,.17),vec3(.10,.085,.075),smoothstep(900.,500.,length(vP.xz-vec2(${P.meke})))); rf=mix(rf,rc*(uSunC*.33+uAmbS*.8),hit*.85); }
  float sh=shadow(vP,vec3(0,1,0)); float dp=1.-exp(-max(sd,0.)/mix(26.,150.,salt)); vec3 deep=mix(vec3(.006,.055,.062),mix(vec3(.42,.20,.22),vec3(.30,.27,.28),smoothstep(.3,.7,vn(p/420.))),salt), sw=mix(vec3(.10,.27,.22),mix(vec3(.62,.36,.36),vec3(.55,.50,.47),vn(p/210.)),salt); vec3 body=mix(sw,deep,dp)*(uSunC*(.25+.5*max(uSun.y,0.))*sh+uAmbS*.75);
  vec3 H=normalize(uSun-I); float sp=ggx(N,H,sqrt(rough)*.62)*(.02+.98*pow(1.-max(dot(H,-I),0.),5.))*.9; vec3 o=mix(body,rf,F)+uSunC*min(sp,24.)*sh*max(dot(N,uSun),0.)*3.;
  float fo=smoothstep(7.,0.,sd+3.*sin(uT*.8+vn(p/9.)*6.))*smoothstep(.35,.7,vn(p/2.3+uT*.2)); o=mix(o,vec3(.8)*(uSunC*.4*sh+uAmbS),fo*.6*(1.-salt)); gl_FragColor=vec4(o,1.); }`;
