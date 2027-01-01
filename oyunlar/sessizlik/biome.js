// Üç bölgenin arazisi, bitkileri, kalıntıları ve kuleler.
import * as THREE from 'three';
import {Kit,M,C,V,R,rnd,reseed,lerp,clamp,smooth,noise,fbm,tex,leafT,bladeT,cityT,dispose,flat,tag} from './kit.js';
export const LEN=170;
export const LOOK=[
  {low:'#a88b45',hi:'#8a5a3c',rock:'#76594a',leaf:['#b9622a','#d08a35','#8f9440'],grass:['#d2b455','#b89a44','#a5a048'],haze:'#f0c79a',amp:9,ridge:'#8a6a60'},
  {low:'#33533f',hi:'#26433f',rock:'#38444c',leaf:['#2c7a68','#3a8f86','#4a6aa0'],grass:['#3f8a62','#2f7568','#57a08a'],haze:'#5f8fa8',amp:13,ridge:'#33506a'},
  {low:'#c9bfa6',hi:'#b3a893',rock:'#8f8a84',leaf:['#e58a7a','#e7b7a0','#8fc0b2'],grass:['#9fc7ae','#7fb5a5','#d8caa0'],haze:'#cfe3e4',amp:7,ridge:'#9fb3bd'}
];
const groundB=new THREE.MeshStandardMaterial({roughness:1});
export const wind={value:0};
function windy(m,k){ tag(m); m.onBeforeCompile=s=>{ s.uniforms.uW=wind; s.vertexShader='uniform float uW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  float wv=sin(uW*1.7+instanceMatrix[3].x*.35+instanceMatrix[3].z*.22)+.5*sin(uW*3.1+instanceMatrix[3].x);transformed.x+=wv*${k}*position.y;transformed.z+=wv*${k}*.5*position.y;
  #endif`); }; return m; }
const leafM=flat(windy(new THREE.MeshStandardMaterial({map:leafT,alphaTest:.45,side:THREE.DoubleSide,roughness:.75,vertexColors:true}),'.012'));
const bladeM=flat(windy(new THREE.MeshStandardMaterial({map:bladeT,alphaTest:.4,side:THREE.DoubleSide,roughness:.85,vertexColors:true}),'.09'));
const groundM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,map:tex.grain,normalMap:tex.grainN,normalScale:new THREE.Vector2(.5,.5)});
// Kamerayla Ada arasına giren bitkiler silikleşir.
export const near={value:40}; const cut=m=>{ const c=tag(m.clone()), own=Object.hasOwn(m,'onBeforeCompile'), f=own?m.onBeforeCompile:null; if(m.color) c.color=m.color; c.onBeforeCompile=(s,r)=>{ f&&f(s,r); s.uniforms.uN=near; s.fragmentShader='uniform float uN;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','{float dz=1./gl_FragCoord.w;float dd=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));if(smoothstep(uN-9.,uN,dz)<dd)discard;}'); }; return c; };
const PM={}; for(const k in M) PM[k]=cut(M[k]); const leafP=cut(leafM);
export const towerM=new THREE.MeshBasicMaterial({color:'#223034'});
const cityM=new THREE.MeshBasicMaterial({map:cityT,fog:false});

export function height(b,x,z){ const P=2*LEN, L=LOOK[b], a=Math.abs(z), u=x/P*32+64, q=z/P*32+64, n=fbm(u,q,32,4), g=smooth(13,46,a), r=smooth(60,125,a), rd=1-Math.abs(2*fbm(u*.5+7,q*.5+(z>0?9:0),16,4)-1);
  const h=g*(n-.36)*L.amp*2+r*Math.pow(rd,2.4)*34+(noise(u*4,q*4,128)-.5)*.35*smooth(8,16,a); return b===2 ? h*.8-1.7-smooth(12,30,a)*1.2 : h; }
function cards(n,rx,ry,rz,size,cols,cy,up=.45){ const p=[],no=[],uv=[],c=[],v=V(),nn=V(); for(let i=0;i<n;i++){ let d; do{ d=V(R(-1,1),R(-1,1),R(-1,1)); }while(d.length()>1||d.length()<.35); const o=V(d.x*rx,cy+d.y*ry,d.z*rz), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(R(-1.1,1.1),R(0,6.3),R(-1,1))), s=size*R(.7,1.25), col=C(cols[i%cols.length]).multiplyScalar(lerp(.45,1.15,(d.y+1)/2)*R(.85,1.1));
    nn.set(d.x,d.y+up,d.z).normalize(); for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){ v.set(a*s,b*s,0).applyQuaternion(q).add(o); p.push(v.x,v.y,v.z); no.push(nn.x,nn.y,nn.z); uv.push((a+1)/2,(b+1)/2); c.push(col.r,col.g,col.b); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); return g; }
function tuft(cols,s=1){ const p=[],no=[],uv=[],c=[]; for(let i=0;i<3;i++){ const a=i*1.05+.3, x=Math.cos(a)*.75*s, z=Math.sin(a)*.75*s, col=C(cols[i%cols.length]); for(const [u,w] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){ p.push(x*u,w*1.05*s-.05,z*u); no.push(0,1,.15); uv.push((u+1)/2,w); const k=lerp(.6,1.1,w); c.push(col.r*k,col.g*k,col.b*k); } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(no,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); return g; }

function props(b){ const L=LOOK[b], k=()=>new Kit(), rockG=(c)=>{ const g=new THREE.IcosahedronGeometry(1,3), p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i), n=.72+.55*fbm(x*1.3+20,z*1.3+y*1.7+20,256,3); p.setXYZ(i,x*n*1.15,y*n*.8,z*n); } g.deleteAttribute('normal'); g.computeVertexNormals(); return k().add(g,c,'m').geos(); };
  const out=[]; const T=(bends,h,r,col,cr)=>{ const q=k(); q.tube([[0,-.4,0],[bends*.4,h*.35,.1],[bends,h*.7,-.1],[bends*.8,h,0]],r,col,'m',12); q.tube([[bends*.7,h*.55,0],[bends+cr*.5,h*.85,cr*.3]],r*.5,col,'m',6).tube([[bends*.7,h*.6,0],[bends-cr*.5,h*.92,-cr*.35]],r*.45,col,'m',6); return q.geos(); };
  if(b===0){ out.push({n:26,a:15,b:85,s:[1,2],y:0,g:T(.3,2.7,.13,'#5a4030',1.3),leaf:cards(80,1.7,.95,1.6,.52,L.leaf,3.1)},{n:20,a:16,b:80,s:[1,1.9],g:T(-.35,3.4,.12,'#6a4c38',1.6),leaf:cards(70,2.2,.4,2,.5,['#a7a648','#8f9a3f','#c0a545'],3.7)},{n:34,a:11,b:90,s:[.4,2.2],g:rockG(L.rock)});
    // cam sivri kayalar: bozkıra adını veren kalıntı camlar
    const q=k(); for(let i=0;i<6;i++){ const a=i*1.2,h=R(1.4,3.6); q.add(new THREE.ConeGeometry(.42,h,5),i%2?'#bff3ff':'#ffd9b8','l',Math.cos(a)*.6,h*.42,Math.sin(a)*.6,Math.sin(a)*.28,0,-Math.cos(a)*.28); } q.ball(.18,'#7fe9ff','g',0,.5,0,1,8); out.push({n:9,a:15,b:60,s:[.8,2],g:q.geos()}); }
  if(b===1){ const cap=(r,h,c,gl)=>{ const q=k(); q.lathe([[.34,-.4],[.2,h*.3],[.15,h*.7],[.26,h]],'#8fa3a0','m',0,0,0,12).lathe([[0,h+r*.42],[r*.5,h+r*.34],[r*.9,h+r*.08],[r,h-r*.12],[r*.92,h-r*.14],[r*.4,h+r*.02],[.2,h-.02]],c,'c',0,0,0,28).ringy(r*.94,.045,gl,'g',0,h-r*.13,0,Math.PI/2,0,0,6.2832,28); for(let i=0;i<9;i++){ const a=i*2.4,e=.3+i%3*.2; q.ball(.075,gl,'g',Math.cos(a)*r*e,h+r*(.42-e*.32)+.02,Math.sin(a)*r*e,1,6); } return q.geos(); };
    out.push({n:16,a:15,b:75,s:[1.4,3],g:cap(1.7,3.8,'#3d5f8f','#66f0ff')},{n:16,a:14,b:70,s:[1,2.4],g:cap(1.2,2.3,'#7a4a8f','#ff8ae0')},{n:26,a:12,b:50,s:[.5,1.2],g:cap(.7,1.1,'#2f7f7a','#8affc0')},{n:34,a:19,b:95,s:[1.6,3.1],g:T(.4,3.9,.2,'#2c3638',1.5),leaf:cards(90,1.9,1.3,1.9,.58,L.leaf,4.1)},{n:26,a:11,b:85,s:[.5,2],g:rockG(L.rock)}); }
  if(b===2){ const q=k(); q.lathe([[.5,-2],[.34,0],[.5,1.2],[.95,1.9],[1.15,2],[.8,1.75],[.3,1.5]],'#e98d7c','c',0,0,0,14).ringy(1.12,.05,'#8ffcf0','g',0,2,0); out.push({n:22,a:16,b:70,s:[.7,1.8],y:.4,g:q.geos()}); const p=k(); p.add(new THREE.CylinderGeometry(1.5,1.35,.12,26),'#5f9f80','c',0,.03,0).ringy(1.46,.07,'#a7e0b0','c',0,.1,0,Math.PI/2,0,0,6.2832,26).ball(.2,'#ffd3e2','g',.3,.3,.1,1,10); out.push({n:36,a:13,b:60,s:[.6,1.9],y:.62,flat:1,g:p.geos()}); out.push({n:24,a:14,b:80,s:[.8,2.8],y:-.2,g:rockG(L.rock)}); }
  // insanlıktan kalanlar
  const w=k(); w.box(3,11,3,'#8b8f8c','m',0,4.6,0,.05,.3,.09).box(2.3,5,2.3,'#6d7577','m',.7,12,0,.05,.3,.13); for(let i=0;i<7;i++) w.box(3.1,.16,3.1,'#4b5a5e','s',.04*i-.2,1+i*1.5,0,.05,.3,.09).box(.6,.32,.06,i%3?'#ffc476':'#8ffcf0','w',-.6+i%3*.6,1.6+i*1.3,1.72,.05,.3,.09); w.tube([[1,13,0],[2,15.5,.4],[2.4,17,.2]],.08,'#7a4a30','s',8); out.push({n:4,a:34,b:80,s:[1,2],y:b===2?-1:0,g:w.geos(),deep:1});
  const a=k(); a.ringy(5,.5,'#9aa3a2','s',0,.8,0,0,0,.3,4,40).ringy(5,.12,'#5ff2dc','g',0,.8,.48,0,0,.5,2.6,30); for(let i=0;i<7;i++) a.box(1.1,.7,1.3,'#6a5648','s',Math.cos(.5+i*.55)*5,.8+Math.sin(.5+i*.55)*5,0,0,0,.5+i*.55); out.push({n:3,a:30,b:62,s:[1,1.8],y:b===2?-1:0,g:a.geos(),deep:1});
  return out; }

export function makeBiome(b){
  reseed(31+b*17); const root=new THREE.Group(), L=LOOK[b], chunks=[], LS=props(b), low=C(L.low), hi=C(L.hi), rk=C(L.rock), lt=C(L.grass[0]);
  for(let c=0;c<2;c++){ const g=new THREE.Group(), NX=68,NZ=112,W=300, geo=new THREE.BufferGeometry(), P=[],N=[],K=[],U=[],I=[], n=V(), q=C('#fff');
    for(let j=0;j<=NZ;j++){ const t=j/NZ*2-1, z=Math.sign(t)*Math.pow(Math.abs(t),1.45)*W/2; for(let i=0;i<=NX;i++){ const x=(i/NX-.5)*LEN, X=x+c*LEN, h=height(b,X,z), e=.8; n.set(height(b,X-e,z)-height(b,X+e,z),2*e,height(b,X,z-e)-height(b,X,z+e)).normalize(); P.push(x,h,z); N.push(n.x,n.y,n.z); U.push(x/LEN*22,z/LEN*22);
      const nn=fbm(X/LEN*16+3,z/LEN*16+40,32,3); q.copy(low).lerp(lt,smooth(.4,.62,nn)*.6).lerp(hi,smooth(.52,.3,nn)*.7).lerp(rk,smooth(.9,.68,n.y)); if(b===2) q.lerp(C('#3f6f70'),smooth(.6,-1.6,h)*.6); if(b!==2) q.multiplyScalar(1-.22*Math.exp(-((Math.abs(z)-7)**2)/14)); K.push(q.r,q.g,q.b); } }
    for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ const a=j*(NX+1)+i; I.push(a,a+NX+1,a+1,a+1,a+NX+1,a+NX+2); }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); geo.setIndex(I); const m=new THREE.Mesh(geo,groundM); m.receiveShadow=true; g.add(m);
    const o=new THREE.Object3D(), scatter=(geos,mats,k,p)=>{ const ms=geos.map((x,i)=>{ const im=new THREE.InstancedMesh(x,mats[i],k); im.frustumCulled=false; im.castShadow=!!p.cast; im.receiveShadow=true; g.add(im); return im; }); for(let i=0;i<k;i++){ const s=R(...p.s), z=(p.a+(p.b-p.a)*Math.pow(rnd(),p.pw||1.35))*(rnd()<.5?-1:1), x=R(-LEN/2,LEN/2); o.position.set(x,(p.flat?0:height(b,x+c*LEN,z))+(p.y||0)*(p.flat?1:s)-(p.deep?.8:.08),z); if(p.flat) o.position.y=p.y; o.rotation.set(0,R(0,6.3),0); o.scale.set(s,s*R(.85,1.18),s); o.updateMatrix(); ms.forEach(m=>m.setMatrixAt(i,o.matrix)); } };
    for(const p of LS){ const ks=Object.keys(p.g); scatter([...ks.map(k=>p.g[k]),...(p.leaf?[p.leaf]:[])],[...ks.map(k=>PM[k]),leafP],p.n,p); }
    if(b!==2){ const gg=tuft(L.grass); scatter([gg],[bladeM],b?900:1500,{s:[.6,1.35],a:2.5,b:52,pw:1.25}); if(b===1){ const f=new Kit(); f.ball(.07,'#8affc0','g',0,.5,0,1,6).ball(.05,'#66e0ff','g',.3,.35,.2,1,6); scatter([f.geos().g],[M.g],240,{s:[.7,1.6],a:3,b:50}); } }
    root.add(g); chunks.push(g); }
  const under=new THREE.Mesh(new THREE.RingGeometry(100,560,60,1),groundB); groundB.color.set(L.low).multiplyScalar(.8); under.rotation.x=-Math.PI/2; under.position.y=b===2?-3:-1.2; root.add(under);
  let water=null; if(b===2){ water=new THREE.Mesh(new THREE.CircleGeometry(520,48),new THREE.MeshStandardMaterial({color:'#2a5a66',roughness:.05,metalness:.75,envMapIntensity:1.7,normalMap:tex.waterN.clone(),normalScale:new THREE.Vector2(.13,.13),transparent:true,opacity:.86})); water.material.normalMap.repeat.set(46,46); water.rotation.x=-Math.PI/2; water.position.y=.55; water.receiveShadow=true; root.add(water); }
  // Ufuk: üç kat sıradağ ve sönmüş şehirler
  const far=new THREE.Group(); root.add(far); for(let l=0;l<3;l++){ const n=420,p=[],id=[],co=[],r=205+l*62, top=C(L.ridge).lerp(C(L.haze),.16+l*.24), bot=C(L.ridge).lerp(C(L.haze),.5+l*.18); for(let i=0;i<=n;i++){ const a=i/n*6.2832, h=(16+l*22)*(.3+1.25*Math.pow(1-Math.abs(2*fbm(i/n*(12+l*6)+l*20,l*7+3,12+l*6,6)-1),1.5)); p.push(Math.cos(a)*r,-8,Math.sin(a)*r,Math.cos(a)*(r+14),h,Math.sin(a)*(r+14)); co.push(bot.r,bot.g,bot.b,top.r,top.g,top.b); if(i<n){ const k=i*2; id.push(k,k+1,k+2,k+1,k+3,k+2); } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(co,3)); g.setIndex(id); g.computeVertexNormals(); far.add(new THREE.Mesh(g,ridgeM)); }
  for(let i=0;i<26;i++){ const a=R(0,6.28), r=R(165,235), h=R(20,b===2?95:62), w=R(3.5,9), g=new THREE.BoxGeometry(w,h,w*R(.6,1)); const u=g.attributes.uv; for(let j=0;j<u.count;j++) u.setXY(j,u.getX(j)*w/9,u.getY(j)*h/14); const m=new THREE.Mesh(g,cityM); m.position.set(Math.cos(a)*r,h/2-9,Math.sin(a)*r); m.rotation.set(R(-.09,.09),R(0,3),R(-.12,.12)); far.add(m); }
  return {root,chunks,far,water,b,free(){ dispose(root); }};
}
export const ridgeM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
export {cityM};

// Kuleler: ölü bir Gezgin’in kabuğundan yükselir
export function makeTower(b){
  const g=new THREE.Group(), k=new Kit(), rings=[]; const st='#a9aeab', dk='#59666a', cu='#a9683c'; const dome=new THREE.SphereGeometry(15,40,12,0,6.2832,0,1.57); k.add(dome,'#6d6350','m',0,-2.5,0,0,0,0,[1.25,.5,1]); for(let i=0;i<14;i++){ const a=i*.449; k.tube([[Math.cos(a)*18.5,-2,Math.sin(a)*14.5],[Math.cos(a)*12,3.6,Math.sin(a)*9.5],[Math.cos(a)*4,7,Math.sin(a)*3.4]],.42,i%2?dk:cu,'s',14); }
  const H=[74,86,104][b]; if(b===0) for(let i=0;i<3;i++){ const p=[]; for(let j=0;j<=16;j++){ const t=j/16,a=i*2.094+t*2.6,r=lerp(5.6,1.2,Math.pow(t,.7)); p.push([Math.cos(a)*r,3+t*H,Math.sin(a)*r]); } k.tube(p,.95,i===1?cu:st,'s',60); for(let j=1;j<16;j++){ const q=p[j]; k.ringy(1.15,.2,j%3?dk:cu,'s',q[0],q[1],q[2],Math.PI/2,0,0,6.2832,14); if(j%2) k.box(.35,1.1,.35,'#ffc476','w',q[0]*1.13,q[1],q[2]*1.13); } }
  if(b===1) for(let i=0;i<7;i++){ const p=[]; for(let j=0;j<=16;j++){ const t=j/16,a=i*.9+Math.sin(t*4+i)*.5+t*1.2,r=lerp(8,1.4,Math.pow(t,.4))+smooth(.75,1,t)*8; p.push([Math.cos(a)*r,2+t*H*.9,Math.sin(a)*r]); } k.tube(p,.75,i%2?'#5d6b58':dk,i%2?'m':'s',50); }
  if(b===2){ k.lathe([[7,0],[4.2,H*.12],[2.6,H*.4],[2.2,H*.7],[3.6,H*.86],[.6,H]],'#dfe5e2','c',0,3,0,36); for(let i=0;i<7;i++){ const a=i*.8976; k.tube([[Math.cos(a)*17,-2,Math.sin(a)*17],[Math.cos(a)*15,22+i%2*8,Math.sin(a)*15],[Math.cos(a)*3,H*.62,Math.sin(a)*3]],.6,i%2?st:cu,'s',30); } }
  g.add(k.mesh()); const lg=new THREE.Group(), core=new THREE.Mesh(new THREE.CylinderGeometry(.75,1.3,H,14),towerM); core.position.y=H/2+3; lg.add(core); for(let i=0;i<5;i++){ const r=new THREE.Mesh(new THREE.TorusGeometry(lerp(9,3.8,i/4),.3,8,60),towerM); r.position.y=14+i*H*.17; r.rotation.x=Math.PI/2; lg.add(r); rings.push(r); } g.add(lg);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(2.4,1.6,520,20,1,true),new THREE.MeshBasicMaterial({color:'#b9fff4',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false})); beam.position.y=H+255; g.add(beam); g.userData={rings,beam,H}; return g;
}
