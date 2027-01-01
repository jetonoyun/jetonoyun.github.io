// Yol ağı: kıvrımlı bulvarlar tek kaynaktan hem zemine çizilir, hem araçları taşır, hem de binaları uzak tutar.
import * as THREE from 'three';
import {U,clamp,lerp,smooth} from './gl.js';
// w genişlik (28 tramvaylı, 24 refüjlü, 22 dört şerit, altı iki şerit), c kapalı halka, n araç aralığı (m)
export const ROADS=[
 {w:22,c:1,n:26,p:Array.from({length:20},(_,i)=>[222*Math.cos(i*.31416),222*Math.sin(i*.31416)])},
 {w:28,n:24,tram:1,p:[[228,20],[450,58],[640,92]]},                                                            // Mevlâna Caddesi
 {w:16,c:1,n:34,p:[[648,96],[690,38],[850,12],[1005,40],[1050,150],[1015,262],[850,292],[700,272],[645,190]]}, // müzenin çevresi
 {w:28,n:22,tram:1,p:[[-6,-228],[-30,-560],[-80,-850],[-170,-1050],[-200,-1230],[-208,-1400],[-226,-1636],[-190,-1950],[-80,-2400],[40,-3000],[120,-3900]]}, // stadyum yolu
 {w:18,c:1,n:34,p:Array.from({length:14},(_,i)=>[-451+196*Math.cos(i*.4488),-1636+180*Math.sin(i*.4488)])},      // stadyum halkası
 {w:22,n:30,p:[[-228,12],[-560,110],[-850,280],[-1080,480],[-1240,700],[-1290,900]]},
 {w:20,n:32,p:[[-161,-161],[-420,-450],[-740,-750],[-930,-1010],[-1055,-1185],[-1150,-1268],[-1315,-1308],[-1460,-1403],[-1580,-1543],[-1635,-1625]]}, // Sille yolu
 {w:14,n:60,p:[[-862,-912],[-930,-905],[-978,-907]]},
 {w:20,n:34,p:[[62,220],[120,560],[230,950],[330,1230],[520,1440],[800,1550],[1059,1576]]},                      // Meke yolu
 {w:22,n:36,p:[[161,-161],[480,-340],[850,-450],[1180,-480],[1560,-520],[1820,-560],[2010,-680],[2100,-830]]},   // Tuz Gölü yolu
 {w:22,c:1,n:28,p:[[-980,-670],[-600,-920],[-90,-1010],[450,-985],[960,-757],[1212,-257],[1222,330],[1000,790],[560,1060],[0,1115],[-510,1040],[-930,770],[-1130,310],[-1130,-243]]}, // çevre yolu
 {w:16,n:44,p:[[1045,205],[1180,300],[1330,400],[1460,500],[1540,515],[1700,490],[1900,470],[2059,494]]},         // Çatalhöyük ve obruk yolu
 {w:24,n:28,p:[[400,-992],[500,-1190],[566,-1380],[576,-1560],[628,-1790],[690,-2250],[740,-2800],[780,-3900]]}, // İstanbul yolu
 {w:16,n:44,p:[[-216,-1770],[0,-1850],[320,-1840],[628,-1790]]},
 {w:16,n:48,p:[[-510,1040],[-850,1130],[-1120,1070],[-1290,900]]},
 {w:18,n:32,p:[[-600,-920],[-600,-640],[-590,-120],[-560,110],[-440,560],[-60,870],[230,950]]},
 {w:18,n:32,p:[[450,-985],[530,-700],[480,-340],[560,-120],[690,38]]},
 {w:16,n:36,p:[[850,292],[800,560],[640,860],[560,1060]]},
 {w:14,n:60,p:[[1784,-553],[1824,-499],[1831,-455]]}]; // Zazadin Hanı
const N=2048, px=9600/N; let R; const enc=d=>clamp((d+16)*4,0,255);
export const roadD=(x,z)=>{ const u=clamp((x+4800)/px-.5,0,N-1.01), v=clamp((z+4800)/px-.5,0,N-1.01), i=u|0, j=v|0, a=u-i, b=v-j, q=(j*N+i)*4; return lerp(lerp(R[q],R[q+4],a),lerp(R[q+N*4],R[q+N*4+4],a),b)/4-16; };
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export function layout(height){ for(const r of ROADS){ const p=r.p, n=p.length, q=[], at=i=>r.c?p[(i+n)%n]:i<0?[2*p[0][0]-p[1][0],2*p[0][1]-p[1][1]]:i>=n?[2*p[n-1][0]-p[n-2][0],2*p[n-1][1]-p[n-2][1]]:p[i]; for(let i=0;i<(r.c?n:n-1);i++) for(let k=0;k<24;k++) q.push([cr(at(i-1)[0],at(i)[0],at(i+1)[0],at(i+2)[0],k/24),cr(at(i-1)[1],at(i)[1],at(i+1)[1],at(i+2)[1],k/24)]); q.push(r.c?q[0].slice():p[n-1].slice());
   const L=[0]; for(let i=1;i<q.length;i++) L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])); r.len=L.at(-1); const m=Math.round(r.len/8); r.q=[]; let j=0; for(let i=0;i<=m;i++){ const s=i/m*r.len; while(j<L.length-2&&L[j+1]<s) j++; const t=(s-L[j])/(L[j+1]-L[j]||1); r.q.push([lerp(q[j][0],q[j+1][0],t),lerp(q[j][1],q[j+1][1],t)]); }
   r.q.forEach((e,i)=>{ const a=r.q[r.c?(i-1+m)%m:Math.max(0,i-1)], b=r.q[r.c?(i+1)%m:Math.min(m,i+1)], l=Math.hypot(b[0]-a[0],b[1]-a[1]); e[2]=(b[0]-a[0])/l; e[3]=(b[1]-a[1])/l; }); const y=r.q.map(e=>height(e[0],e[1])), W=22, sm=()=>r.q.map((_,i)=>{ let s=0,c=0; for(let k=-W;k<=W;k++){ const o=r.c?(i+k+m*2)%m:i+k; if(o>=0&&o<=m){ const w=Math.exp(-k*k/160); s+=y[o]*w; c+=w; } } return s/c; }), g=sm(), old=ROADS.slice(0,ROADS.indexOf(r));
   // kavşak: önceki yola değen noktalar onun yüksekliğini alır, fark uzaklaştıkça söner
   const fix=r.q.map(e=>{ let d=1e9,v=0; for(const o of old) for(const p of o.q){ const D=Math.hypot(p[0]-e[0],p[1]-e[1])-o.w/2-r.w/2; if(D<d){ d=D; v=p[4]; } } return d<8?v:null; }); r.q.forEach((e,i)=>{ let s=0,c=0,n=0; for(let k=-60;k<=60;k++){ const o=r.c?(i+k+m*2)%m:i+k; if(o<0||o>m||fix[o]===null) continue; const w=1/(k*k*k*k+.01); s+=(fix[o]-g[o])*w; c+=w; n=Math.max(n,1-smooth(8,60,Math.abs(k))); } e[4]=g[i]+(c?s/c*n:0); });
   // eğim sınırı: yüzde 13
   for(let t=0;t<60;t++) for(let i=1;i<=m;i++){ const p=r.q[i-1],q=r.q[i],l=1.05,d=q[4]-p[4]; if(Math.abs(d)>l){ const x=(Math.abs(d)-l)*Math.sign(d), A=fix[i-1]!==null, B=fix[i]!==null; if(A&&B) continue; p[4]+=x*(A?0:B?1:.5); q[4]-=x*(B?0:A?1:.5); } } }
  // mesafe haritası: R kenara uzaklık, G işaretli yanal konum, B kesik çizgi, A yarım genişlik
  R=new Uint8Array(N*N*4); for(let i=0;i<N*N*4;i+=4){ R[i]=255; } const D=new Float32Array(N*N).fill(99); for(const r of ROADS){ const hw=r.w/2, rad=hw+49; for(let k=0;k<r.q.length-1;k++){ const a=r.q[k], b=r.q[k+1], X=b[0]-a[0], Z=b[1]-a[1], l2=X*X+Z*Z, l=Math.sqrt(l2), i0=Math.max(0,Math.floor((Math.min(a[0],b[0])-rad+4800)/px)), i1=Math.min(N-1,Math.ceil((Math.max(a[0],b[0])+rad+4800)/px)), j0=Math.max(0,Math.floor((Math.min(a[1],b[1])-rad+4800)/px)), j1=Math.min(N-1,Math.ceil((Math.max(a[1],b[1])+rad+4800)/px));
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const x=(i+.5)*px-4800-a[0], z=(j+.5)*px-4800-a[1], t=clamp((x*X+z*Z)/l2), dx=x-X*t, dz=z-Z*t, d=Math.sqrt(dx*dx+dz*dz)-hw, q=j*N+i; if(d<D[q]){ D[q]=d; const s=(X*z-Z*x)/l; R[q*4]=enc(d); R[q*4+1]=clamp((s+32)*4,0,255); R[q*4+2]=127+127*Math.sin((k*8+t*l)*.4189); R[q*4+3]=hw*8; } } } }
  const t=new THREE.DataTexture(R,N,N); t.minFilter=THREE.LinearFilter; t.magFilter=THREE.LinearFilter; t.needsUpdate=true; U.uRoad.value=t; }
// Yol gövdesi: arazi yolun altında düzlenir
export function grade(H,S,n){ const p=9600/n, best=new Float32Array(n*n).fill(1e9), y=new Float32Array(n*n), w=new Float32Array(n*n); for(const r of ROADS) for(const e of r.q){ const rad=r.w/2+95, i0=Math.max(0,Math.floor((e[0]-rad+4800)/p)), i1=Math.min(n-1,(e[0]+rad+4800)/p), j0=Math.max(0,Math.floor((e[1]-rad+4800)/p)), j1=Math.min(n-1,(e[1]+rad+4800)/p); for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const d=Math.hypot((i+.5)*p-4800-e[0],(j+.5)*p-4800-e[1])-r.w/2, q=j*n+i; if(d<best[q]){ best[q]=d; y[q]=e[4]; } } } for(let q=0;q<n*n;q++) if(best[q]<95&&S[q]>0) H[q]=lerp(y[q],H[q],smooth(14,95,best[q])); }
// Araç yolları: her satır bir yol; x, z, sol ve sağ şeridin yüksekliği
export function paths(meshH){ const W=256, d=new Float32Array(W*ROADS.length*4); ROADS.forEach((r,k)=>{ for(let i=0;i<W;i++){ const u=i/(W-1)*(r.q.length-1), j=Math.min(r.q.length-2,u|0), t=u-j, a=r.q[j], b=r.q[j+1], x=lerp(a[0],b[0],t), z=lerp(a[1],b[1],t), o=r.w*.27, nx=-lerp(a[3],b[3],t), nz=lerp(a[2],b[2],t); d.set([x,z,meshH(x-nx*o,z-nz*o),meshH(x+nx*o,z+nz*o)],(k*W+i)*4); } }); const t=new THREE.DataTexture(d,W,ROADS.length,THREE.RGBAFormat,THREE.FloatType); t.needsUpdate=true; U.uPath.value=t; }
