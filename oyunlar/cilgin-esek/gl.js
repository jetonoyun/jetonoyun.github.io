// Çizim takımı: bütün modeller burada, köşe renkli tek parça geometriler olarak kurulur. Dosya ya da resim indirilmez.
import * as THREE from 'three';
export const TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); },damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const R=320,TUR=TAU*R; // tepenin çevresindeki yolun yarıçapı: geniş olsun ki viraj yumuşak kalsın
export const tohum=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
// s: yol boyunca uzaklık, d: yolun ortasından dışa doğru kayma, y: yükseklik. Nesnelerin önü -z'ye bakar.
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz));
export const yer=(o,s,d,y=0,ry=0)=>{ const a=s/R; o.position.set((R+d)*Math.cos(a),y,-(R+d)*Math.sin(a)); o.rotation.y=a+ry; };
export const halka=(s,d,y=0,ry=0)=>{ const a=s/R; return M((R+d)*Math.cos(a),y,-(R+d)*Math.sin(a),0,a+ry,0); };
const hazir=new Map(),G=(k,f)=>{ let g=hazir.get(k); if(!g){ g=f(); if(g.index) g=g.toNonIndexed(); hazir.set(k,g); } return g; };
const col=new THREE.Color(),v=new THREE.Vector3(),nm=new THREE.Matrix3(),tm=new THREE.Matrix4();
export class Yapi{
  constructor(uv){ this.P=[]; this.N=[]; this.C=[]; this.U=uv?[]:null; this.baz=new THREE.Matrix4(); }
  // alt: gövdenin dibi bu oranda koyulaşır (yere yakın gölge hissi)
  ekle(g,m,c,alt=1){ tm.multiplyMatrices(this.baz,m); nm.getNormalMatrix(tm); const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv; col.set(c); const r=col.r,gg=col.g,b=col.b; if(alt!==1&&!g.boundingBox) g.computeBoundingBox(); const y0=alt!==1?g.boundingBox.min.y:0,yh=alt!==1?g.boundingBox.max.y-y0:1;
    for(let i=0;i<p.count;i++){ const k=alt===1?1:lerp(alt,1,(p.getY(i)-y0)/yh); v.fromBufferAttribute(p,i).applyMatrix4(tm); this.P.push(v.x,v.y,v.z); v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize(); this.N.push(v.x,v.y,v.z); this.C.push(r*k,gg*k,b*k); if(this.U) this.U.push(u.getX(i),u.getY(i)); } return this; }
  kutu(w,h,d,x,y,z,c,rx=0,ry=0,rz=0,alt=1){ return this.ekle(G('k',()=>new THREE.BoxGeometry(1,1,1)),M(x,y,z,rx,ry,rz,w,h,d),c,alt); }
  // köşeleri yumuşak kutu
  yum(w,h,d,r,x,y,z,c,rx=0,ry=0,rz=0,alt=1){ return this.ekle(G(`y${w},${h},${d},${r}`,()=>{ const s=new THREE.Shape(),a=w/2-r,b=h/2-r; s.absarc(a,b,r,0,Math.PI/2); s.absarc(-a,b,r,Math.PI/2,Math.PI); s.absarc(-a,-b,r,Math.PI,Math.PI*1.5); s.absarc(a,-b,r,Math.PI*1.5,TAU); const q=Math.min(r,.12,d/3),e=new THREE.ExtrudeGeometry(s,{depth:d-q*2,bevelEnabled:true,bevelThickness:q,bevelSize:q*.8,bevelOffset:-q*.8,bevelSegments:2,curveSegments:4}); e.translate(0,0,-(d-q*2)/2); return e; }),M(x,y,z,rx,ry,rz),c,alt); }
  kure(rx,ry,rz,x,y,z,c,ax=0,ay=0,az=0,k=14){ return this.ekle(G('s'+k,()=>new THREE.SphereGeometry(1,k,Math.ceil(k*.7))),M(x,y,z,ax,ay,az,rx,ry,rz),c); }
  sil(r1,r2,h,x,y,z,c,rx=0,ry=0,rz=0,k=12,alt=1){ return this.ekle(G(`c${(r1/(r2||1)).toFixed(3)},${k},${r2?1:0}`,()=>new THREE.CylinderGeometry(r2?r1/r2:1,r2?1:0,1,k)),M(x,y,z,rx,ry,rz,r2||r1,h,r2||r1),c,alt); }
  kap(r,l,x,y,z,c,rx=0,ry=0,rz=0){ return this.ekle(G(`p${r},${l}`,()=>new THREE.CapsuleGeometry(r,l,5,12)),M(x,y,z,rx,ry,rz),c); }
  tor(r,t,x,y,z,c,rx=0,ry=0,rz=0,yay=TAU,k=18){ return this.ekle(G(`t${(t/r).toFixed(3)},${yay.toFixed(2)},${k}`,()=>new THREE.TorusGeometry(1,t/r,7,k,yay)),M(x,y,z,rx,ry,rz,r),c); }
  dort(a,b,c,d,r,uv){ // dört köşe, saat yönünün tersine
    const A=[a,b,c,a,c,d].map(q=>v.set(...q).clone().applyMatrix4(this.baz)),n=A[1].clone().sub(A[0]).cross(A[2].clone().sub(A[0])).normalize(); const W=uv&&[0,1,2,0,2,3]; A.forEach((q,i)=>{ this.P.push(q.x,q.y,q.z); this.N.push(n.x,n.y,n.z); col.set(Array.isArray(r)?r[[0,1,2,0,2,3][i]]:r); this.C.push(col.r,col.g,col.b); if(this.U) this.U.push(...(uv?uv[W[i]]:[0,0])); }); return this; }
  geo(){ const g=new THREE.BufferGeometry(),n=this.P.length,N=new Int8Array(n),C=new Uint8Array(n); for(let i=0;i<n;i++){ N[i]=Math.round(this.N[i]*127); C[i]=Math.round(clamp(this.C[i],0,1)*255); } g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.P),3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); g.setAttribute('color',new THREE.BufferAttribute(C,3,true)); if(this.U) g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.U),2)); g.computeBoundingSphere(); return g; }
  ag(mat,golge=true,alir=true){ const m=new THREE.Mesh(this.geo(),mat); m.castShadow=golge; m.receiveShadow=alir; return m; }
}
// ---- malzemeler: kar üst yüzlere yağar, canlıların kenarına gök ışığı vurur ----
export const ortak={uKar:{value:0},uKenar:{value:new THREE.Color('#9fc4ff')}};
const yama=(m,tur)=>{ m.onBeforeCompile=s=>{ Object.assign(s.uniforms,ortak); if(tur==='dunya'){ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vKr;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 nk=normal; vec4 pk=vec4(position,1.);
 #ifdef USE_INSTANCING
 nk=mat3(instanceMatrix)*nk; pk=instanceMatrix*pk;
 #endif
 nk=normalize(mat3(modelMatrix)*nk); pk=modelMatrix*pk; vKr=vec2(nk.y,pk.y);`); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vKr; uniform float uKar;').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.98),smoothstep(.35,.8,vKr.x)*uKar*(vKr.y<.06?.22:.94));'); }
 else s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uKenar;').replace('#include <opaque_fragment>','outgoingLight+=uKenar*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.)*.5;\n#include <opaque_fragment>'); }; m.customProgramCacheKey=()=>tur; return m; };
export const MAT={ dunya:yama(new THREE.MeshLambertMaterial({vertexColors:true}),'dunya'), yaprak:yama(new THREE.MeshLambertMaterial({vertexColors:true}),'dunya'), canli:yama(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78}),'canli'), parlak:yama(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}),'canli'), cam:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.2,emissive:'#ffc46b',emissiveIntensity:0}), isik:new THREE.MeshBasicMaterial({vertexColors:true}) };
export const tuvalDoku=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
