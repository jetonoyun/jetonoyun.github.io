// veri dosyalarını açar (tarayıcı ve Node ortak)
import {N} from './fizik.js';
export function yerCoz(b){ const n=N*N,H=new Float32Array(n),q=new Uint16Array(n); for(let i=0;i<n;i++){ const r=b[i]|(b[i+n]<<8); q[i]=(r>>>1)^-(r&1); } for(let j=0;j<N;j++) for(let i=0,p=j*N;i<N;i++,p++){ if(i&&j) q[p]+=q[p-N]+q[p-1]-q[p-N-1]; else if(i) q[p]+=q[p-1]; else if(j) q[p]+=q[p-N]; H[p]=q[p]/256; } return H; }
export function pistCoz(a){ const d=new DataView(a),n=d.getUint32(0,true),k=d.getUint32(4,true),L=d.getFloat32(8,true); return {n,k,L,v:new Float32Array(a.slice(12))}; }
