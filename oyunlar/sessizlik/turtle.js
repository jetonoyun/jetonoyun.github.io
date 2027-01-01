// Ada: yarı canlı, yarı makine dev kaplumbağa.
import * as THREE from 'three';
import {Kit,M,C,V,R,rnd,lerp,clamp,smooth,noise,fbm,tex} from './kit.js';
export const SR=12.2, SH=5, SZ=.86;
export const yAt=(x,z)=>SH*Math.sqrt(Math.max(.02,1-(x*x+z*z/(SZ*SZ))/(SR*SR)));
const gauss=(p,c,s)=>Math.exp(-((p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2)/(s*s));
export const glow={value:C('#4af0d8')}, power={value:.6}, time={value:0};
function sculpt(geo,f){ const p=geo.attributes.position, c=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const o=f(p.getX(i),p.getY(i),p.getZ(i),i); p.setXYZ(i,o[0],o[1],o[2]); const q=o[3]||[1,1,1]; c.set(q,i*3); } geo.setAttribute('color',new THREE.BufferAttribute(c,3)); geo.computeVertexNormals(); return geo; }
const rgb=h=>C(h).toArray(), mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1));
const rep=(g,a,b)=>{ const u=g.attributes.uv; for(let i=0;i<u.count;i++) u.setXY(i,u.getX(i)*a,u.getY(i)*b); };
const S0=rgb('#a3a06c'), S1=rgb('#6d7150'), S2=rgb('#c9b987'), HORN=rgb('#8d7a56'), DARK=rgb('#2f2a22');
const mott=(x,y,z)=>mix(mix(S1,S0,fbm(x*.9+20,z*.9+y*.8+20)*1.7-.25),S2,smooth(.55,.8,noise(x*1.7+40,y*1.7+z+40))*.5);

function shellMaterial(gl){
  const seeds=[]; for(let i=0;i<5;i++) seeds.push([(i-2)*4.5,0]); for(let i=0;i<4;i++) for(const s of [-1,1]) seeds.push([(i-1.5)*4.9,s*6]);
  for(let i=0;i<24;i++){ const a=(i+.5)/24*Math.PI*2; seeds.push([Math.cos(a)*11.9,Math.sin(a)*10.3]); }
  // Desen bir kez dokuya çizilir: her karede hesaplanmaz, uzaktan da titremez.
  const GL=`const vec2 SD[${seeds.length}]=vec2[](${seeds.map(a=>`vec2(${a[0].toFixed(2)},${a[1].toFixed(2)})`).join(',')});
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    vec4 sh(vec2 p){float a=99.,b=99.;vec2 c=vec2(0);p+=.22*vec2(ns(p*1.1),ns(p*1.1+9.));for(int i=0;i<${seeds.length};i++){vec2 q=p-SD[i];float w=i<13?1.:1.32;float d=length(q*vec2(1.,.92))*w;if(d<a){b=a;a=d;c=q;}else if(d<b)b=d;}return vec4(a,b,c);}
    float rg(vec2 p,float d){return sin(d*8.+ns(p*2.)*2.5);}
    float hg(vec2 p){vec4 k=sh(p);float gv=smoothstep(0.,.62,k.y-k.x);return gv*.42+rg(p,k.x)*.022*gv+ns(p*6.)*.03+(1.-smoothstep(0.,2.6,k.x))*.16;}`;
  const bake=(body)=>{ const n=1024, rt=new THREE.WebGLRenderTarget(n,n,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,anisotropy:8,depthBuffer:false}), q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;${GL}void main(){vec2 p=(u-.5)*28.;${body}}`,depthTest:false})), s=new THREE.Scene(); s.add(q); gl.setRenderTarget(rt); gl.render(s,new THREE.Camera()); gl.setRenderTarget(null); q.geometry.dispose(); q.material.dispose(); return rt.texture; };
  const col=bake(`vec4 k=sh(p);float ed=k.y-k.x,gv=smoothstep(0.,.62,ed),an=atan(k.w,k.z);float ray=ns(vec2(an*5.+k.x*.15,k.x*.5))*.65+ns(vec2(an*13.,k.x*1.4))*.35;
    vec3 cc=mix(vec3(.50,.27,.085),vec3(.055,.038,.024),smoothstep(.2,2.5,k.x+ray*.9-.2));cc=mix(cc,vec3(.13,.16,.10),.35*ns(p*.7+4.));cc*=.82+.18*rg(p,k.x);cc*=mix(.28,1.,gv);cc=mix(cc,vec3(.075,.13,.045),smoothstep(.56,.8,ns(p*.45+30.)*.75+ns(p*3.)*.25)*.75);
    gl_FragColor=vec4(sqrt(cc),1.-smoothstep(.02,.16,ed));`), nor=bake(`float e=.03,h=hg(p);gl_FragColor=vec4(clamp((hg(p+vec2(e,0))-h)/e*.25+.5,0.,1.),clamp((hg(p+vec2(0,e))-h)/e*.25+.5,0.,1.),h,1.);`);
  const m=new THREE.MeshStandardMaterial({roughness:.46,metalness:.02,side:THREE.DoubleSide}); m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{uG:glow,uP:power,uT:time,tC:{value:col},tN:{value:nor}});
    s.vertexShader='varying vec3 vO,vX,vZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vX=normalize(normalMatrix*vec3(1,0,0));vZ=normalize(normalMatrix*vec3(0,0,1));');
    s.fragmentShader='varying vec3 vO,vX,vZ;uniform vec3 uG;uniform float uP,uT;uniform sampler2D tC,tN;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 su=vO.xz/28.+.5;vec4 sc=texture2D(tC,su);diffuseColor.rgb=sc.rgb*sc.rgb;')
      .replace('#include <normal_fragment_maps>','{vec2 dh=(texture2D(tN,su).rg-.5)*4.;normal=normalize(normal-faceDirection*.62*(dh.x*(vX-normal*dot(vX,normal))+dh.y*(vZ-normal*dot(vZ,normal))));}')
      .replace('#include <emissivemap_fragment>','float pl=.55+.45*sin(length(vO.xz)*.55-uT*1.6);totalEmissiveRadiance+=uG*sc.a*uP*pl*smoothstep(3.,8.5,length(vO.xz))*1.9;'); };
  return m;
}
export function makeTurtle(gl){
  const root=new THREE.Group(), back=new THREE.Group(), head=new THREE.Group(); root.add(back,head); root.scale.setScalar(1);
  { // kabuk
    const g=new THREE.SphereGeometry(1,120,40,0,Math.PI*2,0,Math.PI/2); sculpt(g,(x,y,z)=>{ const r=Math.hypot(x,z), low=smooth(.82,1,r), a=Math.atan2(z,x), wav=Math.cos(a*24+Math.PI)*.5+.5, f=1+low*(.055+.035*wav); return [x*SR*f,y*SH+low*.18*wav-.05,z*SR*SZ*f]; });
    const shell=new THREE.Mesh(g,shellMaterial(gl)); shell.castShadow=shell.receiveShadow=true; back.add(shell);
    const k=new Kit(), rim=[],n=72, at=(a,e,y)=>[Math.cos(a)*SR*e,y,Math.sin(a)*SR*SZ*e];
    k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(n)].map((_,i)=>V(...at(i/n*6.2832,1.035,-.34))),true),110,.34,9,true),'#8b8f8c','s').add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(n)].map((_,i)=>V(...at(i/n*6.2832,1.062,-.36))),true),110,.085,6,true),'#5ff2dc','g');
    for(let i=0;i<24;i++){ const a=(i+.02)/24*6.2832, p=at(a,1.05,-.36); k.add(new THREE.CapsuleGeometry(.2,.42,4,10),'#c9783f','s',p[0],p[1],p[2],0,-a,Math.PI/2*0+.0); }
    const pl=new THREE.SphereGeometry(1,40,12,0,6.2832,Math.PI/2,Math.PI/2); sculpt(pl,(x,y,z)=>[x*SR*.97,y*1.9-.4,z*SR*SZ*.95,mix(rgb('#b79a63'),rgb('#6e5c3d'),noise(x*7+20,z*7+20))]); k.add(pl,'#fff','k');
    back.add(k.mesh()); }
  // kalp: ön tarafta, kabuğun altında
  const core=new THREE.Group(); { const k=new Kit(); k.ball(.62,'#8ffff0','g',0,0,0,1,20); const b=k.mesh(); const r=new Kit(); r.ringy(1.02,.09,'#c9783f','s',0,0,0,0,Math.PI/2).ringy(.86,.03,'#5ff2dc','g',0,0,0,0,Math.PI/2); for(let i=0;i<6;i++) r.box(.24,.34,.2,'#8b8f8c','s',0,Math.cos(i*1.047)*1.06,Math.sin(i*1.047)*1.06,i*1.047); core.add(b,r.mesh()); core.position.set(12.3,1.35,0); back.add(core); core.userData={b,r:core.children[1]}; }
  // boyun ve baş
  head.position.set(9.6,5.2,0);
  { const g=new THREE.CylinderGeometry(1,1,1,40,46,true), neck=(t)=>V(lerp(-2.4,6.1,t),lerp(-.5,2.35,smooth(0,1,t))+Math.sin(t*3.14)*-.25,0);
    sculpt(g,(x,y,z)=>{ const t=y+.5, c=neck(t), d=neck(Math.min(1,t+.02)).sub(neck(Math.max(0,t-.02))).normalize(), r=lerp(2.15,1.42,smooth(0,.85,t))*(1+.035*Math.sin(t*62)+.05*(noise(x*2+z*2+9,t*14)-.5)), up=V(-d.y,d.x,0); const loose=y<0?.0:0; const vy=x*r*1.02, vz=z*r*.94; const sag=x<0?-x*.12*(1-t):0; return [c.x+up.x*vy,c.y+up.y*vy-sag,vz,mix(mott(c.x,vy,vz),DARK,.32*smooth(.2,1,Math.sin(t*62)*-1))]; });
    const k=new Kit(); rep(g,3,4); k.add(g,'#fff','k');
    const h=new THREE.SphereGeometry(1,96,72), Z=s=>[.47,.5,.68*s];
    sculpt(h,(x,y,z)=>{ const p=[x,y,z], f=smooth(.05,1,x); let X=x*2.75,Y=y*1.62,W=z*1.62; W*=1-.46*f+.12*smooth(0,-.8,x); Y*=1-.32*f; Y-=.3*f*f; if(x>.86) Y-=(x-.86)*2.2; let o=1;
      for(const s of [-1,1]){ o+=.2*gauss(p,Z(s),.24)-.3*gauss(p,[.6,.2,.76*s],.17)+.1*gauss(p,[.12,-.36,.8*s],.34)+.05*gauss(p,[.93,.22,.16*s],.08); }
      const line=-.2+.13*Math.sin(x*3.2)-.02, mouth=Math.exp(-(((y-line)/.032)**2))*smooth(.22,.36,x); o-=.075*mouth; const rough=.018*(noise(x*9+30,y*9+z*9+30)-.5); o+=rough;
      let c=mott(X,Y,W); c=mix(c,HORN,smooth(.72,.9,x)); c=mix(c,S2,smooth(-.1,-.7,y)*.55); c=mix(c,DARK,mouth*.9); for(const s of [-1,1]){ c=mix(c,DARK,gauss(p,[.6,.2,.76*s],.15)*.75); c=mix(c,DARK,gauss(p,[.95,.2,.15*s],.035)); }
      return [X*o,Y*o,W*o,c]; });
    const uv=h.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*3,uv.getY(i)*1.9); h.translate(7.6,3.15,0); k.add(h,'#fff','k');
    // yarı makine: ense plakası, ışık hattı
    k.add(new THREE.SphereGeometry(1.3,22,10,0,6.2832,0,1.05),'#8b8f8c','s',6.35,3.42,0,0,0,.28,[1.15,1.16,1.02]).ringy(.5,.05,'#5ff2dc','g',6.02,4.88,0,Math.PI/2-.0,.28,0); for(const s of [-1,1]) k.tube([[-.4,1.5,s*1.4],[2.2,2.35,s*1.35],[4.2,3.4,s*1.1],[5.6,4.05,s*.95]],.13,'#4b5a5e','s',24).tube([[-.4,1.68,s*1.36],[2.2,2.52,s*1.31],[4.2,3.55,s*1.06],[5.6,4.19,s*.9]],.045,'#5ff2dc','g',24);
    head.add(k.mesh()); }
  const eyes=[]; for(const s of [-1,1]){ const e=new THREE.Group(), k=new Kit(); k.ball(.42,'#1a130c','c',0,0,0,1,20); const b=k.mesh(); b.children[0].material=new THREE.MeshPhysicalMaterial({color:'#2a1a0c',roughness:.04,clearcoat:1,envMapIntensity:2.4}); const i=new Kit(); i.add(new THREE.CircleGeometry(.24,24),'#d98a22','c',0,0,.385*s,0,s<0?Math.PI:0).add(new THREE.CircleGeometry(.12,20),'#0b0806','c',0,0,.4*s,0,s<0?Math.PI:0).ringy(.25,.018,'#ffb84a','g',0,0,.38*s,0,0,0,6.2832,24).ball(.045,'#ffffff','g',.08,.12,.4*s,1,8); e.add(b,i.mesh()); e.position.set(9.02,3.42,s*1.0); e.rotation.y=.42*s;
    const lid=new THREE.Mesh(sculpt(new THREE.SphereGeometry(.49,20,12,0,6.2832,0,1.6),(x,y,z)=>[x,y,z,mix(S1,S0,.4)]),M.k); lid.castShadow=true; const lo=lid.clone(); lo.rotation.x=Math.PI; e.add(lid,lo); e.userData={lid,lo,s}; head.add(e); eyes.push(e); }
  // bacaklar
  const legs=[]; for(const [x,z,f] of [[7.4,7.6,1],[7.4,-7.6,1],[-7.6,7.4,0],[-7.6,-7.4,0]]){
    const hip=new THREE.Group(); hip.position.set(x,5.3,z*.93); const th=new THREE.SphereGeometry(1,36,26); sculpt(th,(a,b,c)=>[a*2.2,b*2.3-1.05,c*1.95,mott(a*2+x,b*2,c*2+z)]); rep(th,2.6,1.8); const k=new Kit(); k.add(th,'#fff','k'); hip.add(k.mesh());
    const knee=new THREE.Group(); knee.position.set(f?.5:-.35,-2.5,0); hip.add(knee); const sh=new THREE.CylinderGeometry(1,1,1,40,22), k2=new Kit();
    sculpt(sh,(a,b,c)=>{ const t=.5-b, r=lerp(1.15,1.62,smooth(0,.28,t))-.12*smooth(.35,.6,t)+.42*smooth(.7,1,t), n=1+.05*(noise(a*4+c*4+50,t*9+50)-.5)+.02*Math.sin(t*44)*smooth(.1,.3,t); const cap=Math.hypot(a,c); return [a*r*n*1.05+(t>.75?(a>0?a*.5*(t-.75)*4:0):0),.35-t*3.45,c*r*n,mix(mott(a*3+x,t*5,c*3+z),DARK,cap<.9?.3:.12*t)]; }); rep(sh,3,1.7); k2.add(sh,'#fff','k');
    for(let i=-2;i<=2;i++) k2.add(new THREE.SphereGeometry(.33,12,8),'#b8a67c','c',2.35-Math.abs(i)*.22,-2.85,i*.62,0,-i*.18,0,[1.35,.85,.8]);
    k2.ringy(1.62,.17,'#8b8f8c','s',0,-.75,0).ringy(1.74,.05,'#5ff2dc','g',0,-.75,0).ringy(1.6,.1,'#c9783f','s',0,-1.12,0); for(let i=0;i<9;i++) k2.ball(.2,'#9a9168','k',Math.cos(i*2.4)*1.6,-.2-(i%4)*.55-1.2*(i%2),Math.sin(i*2.4)*1.6,[1,1,1],8); knee.add(k2.mesh()); root.add(hip); legs.push({hip,knee,x,z,f}); }
  const tk=new Kit(), tg=new THREE.CylinderGeometry(1,1,1,20,16); sculpt(tg,(a,b,c)=>{ const t=b+.5, r=lerp(1.15,.1,t)*(1+.05*Math.sin(t*50)); return [-t*4.6,a*r-t*t*1.7,c*r,mott(t*5,a,c)]; }); tk.add(tg,'#fff','k'); const tail=tk.mesh(); tail.position.set(-11,5,0); root.add(tail);
  // geliştirme parçaları: adım zırhı, kalp halkası, kabuk kaburgaları, ışık antenleri
  const parts={adim:[],kalp:[],kabuk:[],isik:[]};
  for(let l=0;l<3;l++){ const a=[]; for(const L of legs){ const k=new Kit(); if(l===0) k.add(new THREE.CylinderGeometry(1.78,1.9,1,20,1,true,.3,2.5),'#e6e0d2','c',0,-1.75,0).box(.08,.7,.7,'#5ff2dc','g',1.9,-1.75,0); if(l===1) k.add(new THREE.SphereGeometry(1,20,10,0,6.2832,0,1.2),'#c9783f','s',1.05,.05,0,0,0,-1.3,[1.1,.75,1.2]); if(l===2) k.ringy(2.02,.1,'#ffb84a','g',0,-2.3,0).ringy(1.95,.14,'#8b8f8c','s',0,-2.05,0); const m=k.mesh(); L.knee.add(m); a.push(m); } parts.adim.push(a);
    const h=new Kit(); h.ringy(1.35+l*.42,.05+l*.01,l===1?'#ffb84a':'#5ff2dc','g',0,0,0,0,Math.PI/2).ringy(1.35+l*.42,.09,'#8b8f8c','s',-.12,0,0,0,Math.PI/2,0,4.2); const hm=h.mesh(false); core.add(hm); hm.userData.spin=(l%2?-1:1)*(.4+l*.2); parts.kalp.push([hm]);
    const kb=new Kit(); for(const s of [-1,1]) for(const q of [0,1]){ const x0=(l-1)*5.2+(q-.5)*1.5, pt=[]; for(let i=0;i<=8;i++){ const z=s*lerp(7.4,10.3,i/8); pt.push([x0*(1-.1*i/8),yAt(x0*(1-.1*i/8),z)+.12-(i===8?.3:0),z]); } kb.tube(pt,.16,q?'#c9783f':'#e6e0d2',q?'s':'c',16); } const km=kb.mesh(); back.add(km); parts.kabuk.push([km]);
    const an=new Kit(), H=2.6+l*.9; for(const s of [-1,1]){ const X=-8.6-l*.5, Zz=s*(3+l*1.7), y=yAt(X,Zz)-.2; an.tube([[X,y,Zz],[X-.7,y+H*.6,Zz*1.05],[X-.3,y+H,Zz*1.1]],.09,'#e6e0d2','c',14).ball(.2,'#5ff2dc','g',X-.3,y+H+.1,Zz*1.1,1,12); } const am=an.mesh(); back.add(am); parts.isik.push([am]); }
  return {root,back,head,core,eyes,legs,tail,parts};
}
