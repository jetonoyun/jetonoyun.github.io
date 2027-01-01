// Malzemeler, dokular ve parça birleştirici. Bütün dokular burada, kodla çizilir.
import * as THREE from 'three';
export const C=h=>new THREE.Color(h), V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=11; export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, R=(a,b)=>a+rnd()*(b-a), reseed=n=>{seed=n;};
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), smooth=(a,b,x)=>{ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };
// Kenarları birbirine uyan gürültü
const lat=(()=>{ const a=new Float32Array(65536); let s=77; for(let i=0;i<65536;i++){ s=(s*48271)%2147483647; a[i]=s/2147483647; } return a; })();
export function noise(x,y,px=256,py=256){ const xi=Math.floor(x), yi=Math.floor(y), f=x-xi, g=y-yi, u=f*f*(3-2*f), v=g*g*(3-2*g), h=(i,j)=>lat[(((i%px)+px)%px)+(((j%py)+py)%py)*256];
  return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v); }
export const fbm=(x,y,p=256,o=4)=>{ let s=0,a=.5,q=p; for(let i=0;i<o;i++){ s+=a*noise(x,y,Math.min(256,q),Math.min(256,q)); x*=2; y*=2; q*=2; a*=.5; } return s; };
function canvasTex(n,f,srgb){ const c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d'), d=x.createImageData(n,n); f(d.data,n); x.putImageData(d,0,0); return wrap(new THREE.CanvasTexture(c),srgb); }
function wrap(t,srgb){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; if(srgb) t.colorSpace=THREE.SRGBColorSpace; return t; }
// Yükseklikten normal haritası
function normals(n,h,k){ return canvasTex(n,d=>{ for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const a=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n], b=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x], l=Math.hypot(a*k,b*k,1), i=(y*n+x)*4; d[i]=127-a*k/l*127; d[i+1]=127+b*k/l*127; d[i+2]=127+127/l; d[i+3]=255; } }); }
function cellsH(n,g){ const p=[]; for(let j=0;j<g;j++) for(let i=0;i<g;i++) p.push([(i+R(.15,.85))/g,(j+R(.15,.85))/g]); const h=new Float32Array(n*n);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const u=x/n,v=y/n,ci=Math.floor(u*g),cj=Math.floor(v*g); let a=9,b=9; for(let dj=-1;dj<2;dj++) for(let di=-1;di<2;di++){ const q=p[((cj+dj+g)%g)*g+(ci+di+g)%g]; let ex=Math.abs(q[0]-u), ey=Math.abs(q[1]-v); if(ex>.5) ex=1-ex; if(ey>.5) ey=1-ey; const e=Math.hypot(ex,ey)*g; if(e<a){ b=a; a=e; } else if(e<b) b=e; } h[y*n+x]=smooth(0,.35,b-a)*(1-.35*a); } return h; }
const N=256; const sc=cellsH(N,13), gr=new Float32Array(N*N), wa=new Float32Array(N*N);
for(let y=0;y<N;y++) for(let x=0;x<N;x++){ gr[y*N+x]=fbm(x/8,y/8,32,4); wa[y*N+x]=fbm(x/32,y/20.0*20/32,8,4); }
export const tex={
  scaleN:normals(N,sc,2.4), grainN:normals(N,gr,5), waterN:normals(N,wa,14),
  scale:canvasTex(N,d=>{ for(let i=0;i<N*N;i++){ const m=.6+.3*sc[i]+.25*(fbm((i%N)/32,(i/N|0)/32,8,3)-.5), v=clamp(m*255,0,255); d[i*4]=v; d[i*4+1]=v; d[i*4+2]=v*.95; d[i*4+3]=255; } },1),
  grain:canvasTex(N,d=>{ for(let i=0;i<N*N;i++){ const v=clamp((.76+.42*(gr[i]-.4))*255,0,255); d[i*4]=d[i*4+1]=d[i*4+2]=v; d[i*4+3]=255; } },1)
};
function draw(n,f,srgb=1){ const c=document.createElement('canvas'); c.width=c.height=n; f(c.getContext('2d'),n); const t=new THREE.CanvasTexture(c); if(srgb) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
export const halo=draw(64,x=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(.3,'rgba(255,255,255,.3)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); });
export const leafT=draw(256,(x,n)=>{ for(let i=0;i<150;i++){ const a=R(0,6.28), r=Math.sqrt(rnd())*n*.4, l=R(16,32), b=R(150,255)|0; x.save(); x.translate(n/2+Math.cos(a)*r,n/2+Math.sin(a)*r*.85); x.rotate(R(0,6.28)); x.fillStyle=`rgb(${b*.92|0},${b},${b*.72|0})`; x.beginPath(); x.moveTo(-l/2,0); x.quadraticCurveTo(0,-l*.36,l/2,0); x.quadraticCurveTo(0,l*.36,-l/2,0); x.fill(); x.strokeStyle='rgba(0,0,0,.16)'; x.beginPath(); x.moveTo(-l/2,0); x.lineTo(l/2,0); x.stroke(); x.restore(); } });
export const bladeT=draw(128,(x,n)=>{ for(let i=0;i<30;i++){ const b=n*R(.12,.88), h=n*R(.45,.97), k=R(-20,20), w=R(2.4,5), v=R(150,255)|0, g=x.createLinearGradient(0,n,0,n-h); g.addColorStop(0,`rgb(${v*.5|0},${v*.5|0},${v*.4|0})`); g.addColorStop(1,`rgb(${v},${v},${v*.82|0})`); x.fillStyle=g; x.beginPath(); x.moveTo(b-w,n); x.quadraticCurveTo(b,n-h*.6,b+k,n-h); x.quadraticCurveTo(b+w,n-h*.5,b+w,n); x.fill(); } });
export const cityT=draw(128,(x,n)=>{ x.fillStyle='#7d8288'; x.fillRect(0,0,n,n); for(let j=0;j<16;j++) for(let i=0;i<8;i++) if(rnd()<.4){ x.fillStyle=['#ffd9a0','#bff4ff','#ffb27a'][Math.floor(rnd()*3)]; x.globalAlpha=R(.25,1); x.fillRect(i*16+4,j*8+2,8,3.4); } }); cityT.wrapS=cityT.wrapT=THREE.RepeatWrapping;

const std=(o)=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
export const M={
  m:std({roughness:.82,map:tex.grain,normalMap:tex.grainN,normalScale:new THREE.Vector2(.35,.35)}),   // mat: sıva, toprak, ahşap
  c:std({roughness:.34,metalness:.05,envMapIntensity:1.1}),                                           // seramik
  s:std({roughness:.32,metalness:.9}),                                                                // metal
  l:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.06,metalness:0,transparent:true,opacity:.34,envMapIntensity:2,side:THREE.DoubleSide,depthWrite:false}), // cam
  g:new THREE.MeshBasicMaterial({vertexColors:true}),                                                 // hep parlayan
  w:new THREE.MeshBasicMaterial({vertexColors:true}),                                                 // pencere: gece parlar
  k:std({roughness:.72,map:tex.scale,normalMap:tex.scaleN,normalScale:new THREE.Vector2(.55,.55)})      // deri
};
export class Kit{
  constructor(){ this.b={}; }
  add(geo,color,kind='c',x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){ const g=geo.index?geo.toNonIndexed():geo; const S=Array.isArray(s)?V(...s):V(s,s,s);
    g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),S)); if(!g.attributes.normal) g.computeVertexNormals(); (this.b[kind]??=[]).push([g,C(color)]); return this; }
  box(w,h,d,c,k,x,y,z,rx,ry,rz){ return this.add(new THREE.BoxGeometry(w,h,d),c,k,x,y,z,rx,ry,rz); }
  cyl(a,b,h,n,c,k,x,y,z,rx,ry,rz){ return this.add(new THREE.CylinderGeometry(a,b,h,n),c,k,x,y,z,rx,ry,rz); }
  ball(r,c,k,x,y,z,s,n=14){ return this.add(new THREE.SphereGeometry(r,n,Math.max(6,n*.7|0)),c,k,x,y,z,0,0,0,s||1); }
  ringy(r,t,c,k,x,y,z,rx=Math.PI/2,ry=0,rz=0,arc=6.2832,n=36){ return this.add(new THREE.TorusGeometry(r,t,8,n,arc),c,k,x,y,z,rx,ry,rz); }
  lathe(p,c,k,x,y,z,n=20){ return this.add(new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),n),c,k,x,y,z); }
  tube(p,r,c,k,n=20){ return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(a=>V(...a))),n,r,8),c,k); }
  geos(){ const o={}; for(const k in this.b){ let n=0; for(const [g] of this.b[k]) n+=g.attributes.position.count; const p=new Float32Array(n*3),q=new Float32Array(n*3),c=new Float32Array(n*3),u=new Float32Array(n*2); let i=0;
      for(const [g,col] of this.b[k]){ const m=g.attributes.position.count; p.set(g.attributes.position.array,i*3); q.set(g.attributes.normal.array,i*3); if(g.attributes.uv) u.set(g.attributes.uv.array,i*2); if(g.attributes.color) c.set(g.attributes.color.array,i*3); else for(let j=0;j<m;j++) col.toArray(c,(i+j)*3); i+=m; g.dispose(); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(q,3)); g.setAttribute('color',new THREE.BufferAttribute(c,3)); g.setAttribute('uv',new THREE.BufferAttribute(u,2)); o[k]=g; } return o; }
  mesh(shadow=true){ const o=new THREE.Group(), g=this.geos(); for(const k in g){ const m=new THREE.Mesh(g[k],M[k]); m.castShadow=shadow&&!'glw'.includes(k); m.receiveShadow=!'gw'.includes(k); if(k==='l') m.renderOrder=3; o.add(m); } return o; }
}

// ---- Köy yapıları: beyaz seramik, bakır ve ışık ----
const W='#f2ede2', W2='#ded6c6', CU='#c9783f', DK='#4b5a5e', AQ='#5ff2dc', WIN='#ffc476';
const pod=(k,x,z,r,h,y=0)=>{ k.lathe([[r*.72,0],[r*.98,h*.18],[r,h*.5],[r*.9,h*.86],[r*.8,h]],W,'c',x,y,z).lathe([[r*.92,0],[r*.86,h*.06],[r*.62,r*.42],[r*.2,r*.6],[0,r*.62]],CU,'s',x,y+h,z).ringy(r*.99,.035,CU,'s',x,y+h*.2,z);
  for(let i=0;i<6;i++){ const a=i*1.047+.3; k.add(new THREE.CapsuleGeometry(.075,h*.24,3,8),WIN,'w',x+Math.cos(a)*r*.955,y+h*.55,z+Math.sin(a)*r*.955); } };
export const MAKE={
  ev(l){ const k=new Kit(); k.cyl(1,1.06,.1,24,W2,'m',0,.05,0); if(l===1) pod(k,0,0,.62,.85,.1);
    if(l>1){ pod(k,-.28,.05,.58,1.35,.1); pod(k,.52,.32,.4,.6,.1); k.tube([[-.1,1.1,.2],[.2,1.15,.35],[.5,.75,.32]],.05,DK,'s'); }
    if(l>2){ pod(k,-.28,.05,.42,.8,1.75); pod(k,.3,-.6,.4,1.05,.1); k.cyl(.012,.02,.9,5,DK,'s',-.28,3.15,.05).ball(.06,AQ,'g',-.28,3.6,.05); }
    k.cyl(.1,.14,.16,8,W2,'m',.75,.15,-.25).ball(.2,'#5d8f3c','m',.75,.36,-.25,[1,1.1,1],8); return k.mesh(); },
  tarla(l){ const k=new Kit(), top=['#dfb83a','#8fbf3f','#e2703a'][l-1]; k.cyl(1.08,1.14,.16,6,W2,'c',0,.08,0,0,Math.PI/2).cyl(.98,.98,.04,6,'#4a3222','m',0,.17,0,0,Math.PI/2);
    for(let i=-2;i<=2;i++) for(let j=0;j<6;j++){ const x=(j-2.5)*(.3-Math.abs(i)*.045), z=i*.33; k.cyl(.008,.012,.36,4,'#7fa03c','m',x,.35,z); k.add(new THREE.SphereGeometry(.055,6,5),j%2?top:'#a7bf4d','m',x,.52+l*.04,z,0,0,0,[1,2,1]); }
    k.tube([[-.9,.2,0],[-.8,.95,0],[0,1.2,0],[.8,.95,0],[.9,.2,0]],.025,DK,'s').ball(.05,AQ,'g',0,1.14,0); if(l>1) k.add(new THREE.SphereGeometry(.98,20,10,0,6.2832,0,1.5),'#c9fff2','l',0,.2,0,0,0,0,[1,.95,1]); return k.mesh(); },
  vinc(l){ const k=new Kit(), h=1+l*.45; k.cyl(.7,.85,.2,20,DK,'s',0,.1,0).lathe([[.34,0],[.22,h*.4],[.2,h*.8],[.32,h]],W,'c',0,.2,0).ringy(.26,.03,AQ,'g',0,.2+h*.5,0); k.box(.4,.3,.34,'#a8744a','m',-.62,.35,.42,0,.4).ball(.2,'#9aa09c','m',.6,.32,.42,1,8).ball(.14,'#b9bdb8','m',.74,.28,.12,1,8);
    const m=k.mesh(), a=new Kit(); a.ball(.3,CU,'s',0,.12,0).tube([[0,.15,0],[.5,.75,0],[1.15,.95,0],[1.85,.55,0]],.085,W,'c',26).cyl(.12,.12,.3,10,DK,'s',.95,.93,0,Math.PI/2).cyl(.17,.08,.2,10,CU,'s',1.88,.44,0).cyl(.015,.3,2.1,14,'#1e6b63','l',1.88,-.7,0).ball(.07,AQ,'g',1.88,.33,0).box(.4,.3,.3,DK,'s',-.38,.14,0);
    const arm=a.mesh(); arm.position.y=h+.2; m.add(arm); m.userData.arm=arm; return m; },
  gunes(l){ const k=new Kit(), h=.7+l*.25; k.cyl(.5,.65,.16,20,W2,'c',0,.08,0).tube([[0,.1,0],[.06,h*.5,.05],[0,h,0]],.07,'#7a9a5a','c'); const m=k.mesh(), f=new THREE.Group(); f.position.y=h; const n=6+l*2, L=.62+l*.16; f.userData.p=[];
    const c=new Kit(); c.ball(.15,'#ffe08a','g',0,.05,0).ringy(.2,.03,CU,'s',0,.02,0); f.add(c.mesh());
    for(let i=0;i<n;i++){ const q=new Kit(), s=new THREE.Shape(); s.moveTo(0,0); s.quadraticCurveTo(.24,L*.5,0,L); s.quadraticCurveTo(-.24,L*.5,0,0); const g=new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false,curveSegments:6}); q.add(g,i%2?'#2b4f8c':'#24427a','s').box(.012,L*.86,.012,AQ,'g',0,L*.48,.03); const p=new THREE.Group(); p.rotation.y=i/n*6.2832; const pm=q.mesh(); pm.rotation.x=1; p.add(pm); f.add(p); f.userData.p.push(pm); }
    m.add(f); m.userData.flower=f; return m; },
  degirmen(l){ const k=new Kit(), h=1.7+l*.5; k.cyl(.55,.7,.24,20,W2,'c',0,.12,0).cyl(.05,.09,h+.3,10,DK,'s',0,h/2+.2,0).lathe([[.42,0],[.34,.28],[.16,.42]],W,'c',0,.24,0).ringy(.38,.025,AQ,'g',0,.34,0); const m=k.mesh(), s=new Kit();
    for(let b=0;b<3;b++){ const p=[],n=14, g=new THREE.BufferGeometry(), v=[]; for(let i=0;i<=n;i++){ const t=i/n,a=b*2.094+t*2.4,r=.62*Math.sin(Math.PI*(.12+t*.76)); p.push([Math.cos(a)*r,t*h*.86,Math.sin(a)*r,Math.cos(a+.42)*r,t*h*.86,Math.sin(a+.42)*r]); } for(let i=0;i<n;i++){ const A=p[i],B=p[i+1]; v.push(A[0],A[1],A[2],A[3],A[4],A[5],B[0],B[1],B[2],A[3],A[4],A[5],B[3],B[4],B[5],B[0],B[1],B[2]); v.push(A[0],A[1],A[2],B[0],B[1],B[2],A[3],A[4],A[5],A[3],A[4],A[5],B[0],B[1],B[2],B[3],B[4],B[5]); } g.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); g.computeVertexNormals(); s.add(g,b?W:'#e88a4a','c'); }
    s.ringy(.2,.03,CU,'s',0,0,0).ringy(.2,.03,CU,'s',0,h*.86,0); const w=s.mesh(); w.position.y=.55; m.add(w); m.userData.sail=w; return m; },
  fener(l){ const k=new Kit(), h=1+l*.4; k.cyl(.38,.5,.16,16,W2,'c',0,.08,0); for(let i=0;i<3;i++){ const a=i*2.094; k.tube([[Math.cos(a)*.3,.1,Math.sin(a)*.3],[Math.cos(a)*.12,h*.55,Math.sin(a)*.12],[Math.cos(a)*.34,h*.95,Math.sin(a)*.34],[Math.cos(a)*.16,h*1.35,Math.sin(a)*.16]],.035,CU,'s'); } const m=k.mesh(), o=new Kit(); o.ball(.2+l*.03,'#ffd9a0','g',0,0,0,1,18); const b=o.mesh(); b.position.y=h; m.add(b); m.userData.orb=b;
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:'#ffb060',blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0})); s.scale.setScalar(4+l); s.position.y=h; m.add(s); m.userData.halo=s; return m; },
  kristal(l){ const k=new Kit(); k.cyl(.78,.92,.22,8,DK,'s',0,.11,0).ringy(.8,.045,CU,'s',0,.24,0); for(let i=0;i<5+l*2;i++){ const a=i*2.4, r=i?.18+i*.05:0, h=(i?R(.5,.95):1.25)*(1+l*.16); k.add(new THREE.CylinderGeometry(.02,.15,h*.35,6),'#ff7ad0','g',Math.cos(a)*r*1.12,.2+h*.8,Math.sin(a)*r*1.12,Math.sin(a)*r*.6,0,-Math.cos(a)*r*.6).add(new THREE.CylinderGeometry(.15,.12,h*.7,6),'#d96ad0','l',Math.cos(a)*r,.2+h*.32,Math.sin(a)*r,Math.sin(a)*r*.6,0,-Math.cos(a)*r*.6).add(new THREE.CylinderGeometry(.09,.09,h*.66,6),'#a03aa8','s',Math.cos(a)*r,.2+h*.32,Math.sin(a)*r,Math.sin(a)*r*.6,0,-Math.cos(a)*r*.6); } return k.mesh(); },
  kubbe(l){ const k=new Kit(), r=.98; k.cyl(1.04,1.1,.24,28,W,'c',0,.12,0).ringy(1.02,.03,AQ,'g',0,.25,0).cyl(.92,.92,.03,24,'#557f35','m',0,.25,0).cyl(.05,.08,.5,7,'#6b4a34','m',0,.48,0).ball(.36,'#6fa544','m',0,.88,0,[1,.8,1],10).ball(.22,'#86ba52','m',.25,.72,.1,1,8); for(let i=0;i<4+l;i++){ const a=i*1.35; k.lathe([[.17,0],[.18,.2],[.12,.34],[0,.4]],W,'c',Math.cos(a)*.62,.26,Math.sin(a)*.62,10).ball(.05,WIN,'w',Math.cos(a)*.79,.4,Math.sin(a)*.79,1,8); }
    k.add(new THREE.SphereGeometry(r,26,12,0,6.2832,0,1.57),'#d4fff6','l',0,.25,0,0,0,0,[1,1+l*.12,1]); for(let i=0;i<4;i++) k.ringy(r,.02,CU,'s',0,.25,0,0,i*Math.PI/4,0,Math.PI,24); return k.mesh(); }
};
// Yaprak ve ot iki yüzden de aynı ışığı alır, yoksa arkası kararır.
let fid=0; const tag=m=>{ const n='s'+(++fid); m.customProgramCacheKey=()=>n; return m; };
export {tag};
export const flat=m=>{ tag(m); const f=m.onBeforeCompile; m.onBeforeCompile=(s,r)=>{ f&&f(s,r); s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); }; return m; };
export function dispose(o){ o.traverse(x=>{ if(x.isMesh||x.isInstancedMesh) x.geometry.dispose(); }); o.removeFromParent(); }
