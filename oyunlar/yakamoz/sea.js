// Deniz: altı dev dalga hem ekran kartında hem fizikte aynı formülle yürür; köpük ve yakamoz izi ayrı bir haritada yaşar.
import * as THREE from 'three';
import {U,V,clamp,lerp,mat,pass,draw,RT} from './gl.js';
import {now} from './sky.js';
const W=[[ .10,.995,205],[-.34,.94,128],[ .42,.90,79],[-.62,.78,47],[.15,.98,27],[-.85,.52,16]].map(([x,z,l])=>{ const n=Math.hypot(x,z),k=6.2832/l; return {x:x/n,z:z/n,k,w:Math.sqrt(9.81*k)*1.12}; });
const A=new Float32Array(6),Q=new Float32Array(6); W.forEach((w,i)=>U.uW.value[i].set(w.x,w.z,w.k,w.w));
export function setAmp(k=1){ const a=now.amp; [a[0]*.72,a[0]*.42,a[1]*.62,a[1]*.42,a[2]*.6,a[2]*.42].forEach((v,i)=>{ A[i]=v*k; Q[i]=Math.min(v*k*1.1,.15/W[i].k); U.uWA.value[i]=A[i]; U.uWQ.value[i]=Q[i]; }); }
const o={y:0,nx:0,ny:1,nz:0}; export function sea(x,z){ const t=U.uT.value; let px=x,pz=z,y=0,nx=0,nz=0,ny=1; for(let j=0;j<3;j++){ let dx=0,dz=0; y=nx=nz=0; ny=1; for(let i=0;i<6;i++){ const w=W[i],g=.68+.32*Math.sin(px*.0042+pz*.0067+i*2.1),h=w.k*(w.x*px+w.z*pz)-w.w*t,s=Math.sin(h),c=Math.cos(h),a=A[i]*g,q=Q[i]*g; dx+=w.x*q*c; dz+=w.z*q*c; y+=a*s; nx-=w.x*w.k*a*c; nz-=w.z*w.k*a*c; ny-=q*w.k*s; } if(j<2){ px=x-dx; pz=z-dz; } } o.y=y; o.nx=nx; o.ny=ny; o.nz=nz; return o; } export const seaY=(x,z)=>sea(x,z).y;
// ---- İz haritası ----
const NS=14, sa=Array.from({length:NS},()=>new THREE.Vector4()), sb=Array.from({length:NS},()=>new THREE.Vector4()); let nst=0;
export const stamp=(x,z,x2,z2,r,foam,glow)=>{ if(nst<NS){ sa[nst].set(x,z,x2,z2); sb[nst].set(r,foam,glow,0); nst++; } };
export function makeSea(ren,scene,low){ const G=low?512:768; let a=RT(G,G),b=RT(G,G); const un={uP:{value:null},uC0:{value:new THREE.Vector4()},uSA:{value:sa},uSB:{value:sb},uN:{value:0},uDt:{value:.016}};
 const up=pass(`uniform sampler2D uP; uniform vec4 uC0,uSA[${NS}],uSB[${NS}]; uniform int uN; uniform float uDt; void main(){ vec2 w=(vU-.5)*uWakeC.z+uWakeC.xy; vec2 q=(w-uC0.xy)/uC0.z+.5; vec4 c=vec4(0.); if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){ vec2 e=vec2(1./${G}.,0.); c=texture(uP,q)*.6+(texture(uP,q+e.xy)+texture(uP,q-e.xy)+texture(uP,q+e.yx)+texture(uP,q-e.yx))*.1; } c*=exp(-uDt*vec4(.62,1.35,1.,1.)); c=max(c-uDt*.02,0.);
  for(int i=0;i<uN;i++){ vec4 s=uSA[i],k=uSB[i]; vec2 d=s.zw-s.xy; float t=clamp(dot(w-s.xy,d)/max(dot(d,d),1e-4),0.,1.); float l=length(w-s.xy-d*t)/k.x; float f=exp(-l*l*2.2); c.r=max(c.r,min(c.r+f*k.y*.5,f*k.y)); c.g=max(c.g,f*k.z); } gl_FragColor=min(c,vec4(3.)); }`,un);
 const reset=()=>{ for(const r of [a,b]){ ren.setRenderTarget(r); ren.clear(); } ren.setRenderTarget(null); }; reset();
 const wake=(x,z,dt)=>{ const c=U.uWakeC.value, s=c.z/G; un.uC0.value.copy(c); c.x=Math.round(x/s)*s; c.y=Math.round(z/s)*s; un.uP.value=a.texture; un.uN.value=nst; un.uDt.value=dt; draw(ren,up,b); [a,b]=[b,a]; U.uWake.value=a.texture; nst=0; }; U.uWake.value=a.texture;
 // yelpaze ızgara: kameraya yakın sık, ufka doğru seyrek
 const R=low?170:240,S=low?150:220,p=new Float32Array((R+1)*(S+1)*3),id=[]; let c=0; for(let i=0;i<=R;i++) for(let j=0;j<=S;j++){ const r=i===0?0:1.2*Math.pow(9500,i/R), t=(j/S-.5)*3.5; p[c++]=Math.sin(t)*r; p[c++]=r; p[c++]=-Math.cos(t)*r; } for(let i=0;i<R;i++) for(let j=0;j<S;j++){ const q=i*(S+1)+j; id.push(q,q+1,q+S+1,q+1,q+S+2,q+S+1); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setIndex(id);
 const wu={uYaw:{value:0},uSc:{value:Math.max(3.5/S,9.16/R)}};
 const m=new THREE.Mesh(g,mat(`uniform float uYaw,uSc; varying vec3 vP,vN; varying vec2 vQ; varying float vC; void main(){ float r=position.y; vec2 p=rot(uYaw)*position.xz+cameraPosition.xz; vQ=p; vec3 n; vec3 o=wave(p,r*uSc,n); vN=n; vC=o.y; vP=vec3(p.x+o.x,o.y,p.y+o.z); vP.y-=r*r*4e-7; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,`varying vec3 vP,vN; varying vec2 vQ; varying float vC; uniform float uNear,uFar;
 float lin(float z){ return uNear*uFar/(uFar-z*(uFar-uNear)); }
 void main(){ vec3 I=vP-cameraPosition; float dist=length(I); I/=dist; vec2 p=vQ; float t=uT;
  vec4 d1=texture(uDet,p/61.+vec2(.011,.021)*t), d2=texture(uDet,rot(.8)*p/17.3+vec2(-.024,.031)*t), d3=texture(uDet,rot(-.6)*p/5.1+vec2(.05,.03)*t), d4=texture(uDet,rot(2.1)*p/233.+vec2(.004,.006)*t);
  float fa=smoothstep(900.,60.,dist), storm=smoothstep(1.,8.,uWakeC.w); vec2 s=d4.xy*.9+d1.xy*(1.+storm*.7)+d2.xy*.75*mix(.35,1.,fa)+d3.xy*.42*smoothstep(130.,10.,dist);
  vec2 wq=(vP.xz-uWakeC.xy)/uWakeC.z+.5; vec2 we=smoothstep(0.,.06,wq)*smoothstep(1.,.94,wq); vec4 wk=texture(uWake,wq)*we.x*we.y; { vec2 e=vec2(.0035,0.); s+=vec2(texture(uWake,wq+e.xy).r-texture(uWake,wq-e.xy).r,texture(uWake,wq+e.yx).r-texture(uWake,wq-e.yx).r)*we.x*we.y*.55; }
  s*=mix(.16,.5,clamp(uRough*4.,0.,1.))*2.2; vec3 G=normalize(vN); vec3 N=normalize(vec3(vN.x-s.x*vN.y,max(vN.y,.12),vN.z-s.y*vN.y)); float nv=max(dot(N,-I),0.); if(dot(N,I)>-.02) N=normalize(N-I*(dot(N,I)+.03));
  float rg=mix(uRough,uRough*2.6+.05,smoothstep(80.,3000.,dist)); float F=.02+.98*pow(1.-max(dot(N,-I),0.),5.)*mix(1.,.55,rg*2.); F=mix(F,F*.8,smoothstep(300.,4000.,dist));
  vec3 Rr=reflect(I,N); Rr.y=abs(Rr.y)+.01; Rr=normalize(Rr); vec3 rf=skyR(Rr,1.+rg*13.);
  // ekran yansıması: kayalar, buz ve yaratıklar suda görünür
  vec2 uv=gl_FragCoord.xy/uRes; if(dist<1200.){ float st=max(dist*.05,1.4); vec3 q=vP; float hit=0.; vec2 hu=uv; for(int i=0;i<9;i++){ q+=Rr*st; st*=1.45; vec4 h=uVP*vec4(q,1.); if(h.w<.1) break; vec2 k=h.xy/h.w*.5+.5; if(k.x<0.||k.x>1.||k.y>1.||k.y<0.) break; float zb=lin(texture(uDep,k).r), zr=h.w; if(zb<zr&&zr-zb<st*1.6+6.&&zb<uFar*.8){ hit=smoothstep(0.,.08,k.x)*smoothstep(1.,.92,k.x)*smoothstep(1.,.9,k.y); hu=k; break; } } if(hit>0.) rf=mix(rf,texture(uScn,hu).rgb,hit*.85); }
  // kırılma ve derinlik
  float z0=lin(gl_FragCoord.z); vec2 of=N.xz*clamp(16./dist,.0,.10)*vec2(1.,-1.); float zs=lin(texture(uDep,uv+of).r); if(zs<z0) { of=vec2(0.); zs=lin(texture(uDep,uv).r); } float th=max(zs-z0,0.)*dist/z0; vec3 ab=exp(-th*vec3(.30,.085,.070)); vec3 under=texture(uScn,uv+of).rgb*ab*step(zs,uFar*.8);
  float cr=smoothstep(-.2,1.,vC/(1.6+uWakeC.w*.9)); float bk=pow(max(dot(I,normalize(vec3(uSun.x,uSun.y*.3,uSun.z))),0.),3.); vec3 sc=uDeep*(uAmbS*1.6+uSunC*.22+uFlC*uFl.w*.22)*2.2; float lip=clamp(1.-G.y*.0-dot(N,-I),0.,1.); sc+=uSss*(uSunC*.10*bk+uAmbS*.16+uFlC*uFl.w*.05)*cr*(.35+lip); sc+=uSss*uSunC*.05*max(-I.y,0.)*.4;
  vec3 c=mix(sc*(1.-ab.g)+under,rf,F);
  vec3 Vv=-I; float sp=ggx(N,Vv,uSun,rg*.9+.05); c+=uSunC*min(sp,60.)*.55*smoothstep(-.02,.05,uSun.y); vec3 fl=normalize(uFl.xyz-vP); c+=uFlC*uFl.w*min(ggx(N,Vv,fl,rg+.12),30.)*.35;
  // köpük
  float web=texture(uDet,p/13.+s*.02).z*.6+texture(uDet,rot(1.)*p/37.).z*.6, br=texture(uDet,rot(.4)*p/170.).w*18.+.5; float jac=1.-vN.y; float cap=smoothstep(.30,.80,jac*mix(.75,1.3,storm)+cr*.22*storm+(br-.5)*.34)*mix(.25,.95,storm); float streak=storm*smoothstep(.35,.9,texture(uDet,vec2(p.x/23.,p.y/150.)).z)*.35;
  float sh=smoothstep(3.6,0.,th)*step(zs,uFar*.8)*(.6+.4*sin(th*3.-t*2.6)); float fo=max(cap,max(wk.r*1.05,sh*.95)); float f=smoothstep(1.-fo,1.35-fo*.75,web+fo*.35)*clamp(fo*1.6,0.,1.); f=max(f,smoothstep(.75,1.4,fo)*.85); f+=streak*web*(1.-f); f*=mix(1.,.55,smoothstep(300.,2600.,dist)); vec3 fc=light(vec3(.80,.86,.88),normalize(mix(N,vec3(0.,1.,0.),.5)),.95); fc+=uSunC*.05*bk; c=mix(c,fc*(.72+.4*web),clamp(f,0.,1.)*.94);
  // yakamoz: kımıldayan su parlar
  float gl=wk.g*mix(.45,1.,uGlow)*(.22+web*1.6)+uGlow*uGlow*(cap*.35+smoothstep(.55,1.,cr)*.05)*(.3+web*1.4); vec2 sg=p*2.2, si=floor(sg); float spk=step(.965,h1(si))*smoothstep(.3,1.,sin(t*2.+h1(si+7.)*40.))*smoothstep(90.,10.,dist)*smoothstep(.22,.02,length(fract(sg)-.5))*2.; gl+=spk*uGlow*uGlow*.8; c+=mix(vec3(.02,.55,1.),vec3(.12,1.,.80),clamp(wk.g*.6+web*.3,0.,1.))*gl*mix(.5,1.5,uGlow);
  // vatozun ışığı suya vurur
  { vec3 l=uPl+vec3(0.,1.,0.)-vP; float r2=dot(l,l); c+=vec3(.06,.62,.80)*uPlG*(max(dot(N,normalize(l)),0.)*.5+.1)/(1.+r2*.035)*(.4+f); }
  if(uRain>.1){ vec2 k=p*1.6; vec2 i=floor(k),q=fract(k)-.5; float h=h1(i+floor(t*5.+h1(i)*9.)*3.1); float r=length(q)-fract(t*5.+h1(i)*9.)*.45; c+=smoothstep(.06,.0,abs(r))*step(.72,h)*uRain*smoothstep(70.,8.,dist)*(uAmbS*.5+uFlC*uFl.w*.1); }
  { vec2 q=(vP.xz-uPl.xz-uSun.xz/max(uSun.y,.35)*max(uPl.y-vP.y,0.)*.5)*vec2(.22,.42); float h=max(uPl.y-vP.y,0.); c*=1.-.55*exp(-dot(q,q)/(1.+h*.05))/(1.+h*.10)*uPlG; }
  c=fog(c,vP); gl_FragColor=vec4(c,1.); }`,{...wu,uNear:{value:.5},uFar:{value:14000}},{side:THREE.DoubleSide})); m.frustumCulled=false; scene.add(m); return {mesh:m,wake,reset,face(y){ wu.uYaw.value=y; }}; }
