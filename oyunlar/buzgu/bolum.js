import { uret,Harita,rast,parca,X,Z } from './mantik.js';
// [zorluk, tohum, ek ip, fermuar, kirpi]
const EL=[ {kara:1,L:2.5,ts:2,su:[[-7,.3,-2.6,-.5,.62],[-2.6,-.5,1.4,.5,.62],[1.4,.5,7,-.3,.62]],ev:[],pul:[[-2.4,2.4],[2.3,-2.4],[-2.2,-4.4]],bas:[1.6,4.2],hedef:[.6,-3.9]},
 {kara:1,L:2.3,ts:5,su:[[-7,2.1,-1,1.5,.55],[-1,1.5,7,2.3,.55],[-7,-1.9,0,-2.4,.6],[0,-2.4,7,-1.5,.6]],ev:[],pul:[[2.6,4.5],[-2.6,-.3],[2.5,-4.3]],bas:[-1.8,4.6],hedef:[-1.4,-4.6]} ];
const L=[0,1,[1,855],[1,47],[1,433,.25],[1,508,.25], [2,125],[2,991,.25],[1,179,.25,{n:1}],[1,664,0,0,1],[1,108,.25],[2,505,0,0,1], [2,567,.25],[2,296,0,0,1],[1,1235,.25,{n:0}],[2,804,.25],[3,180,0,0,1],[3,391,.2], [1,926,.05,{n:4}],[2,267,.25,0,1],[3,6],[3,1169,.2,0,1],[1,63,.25,{n:0}],[3,130,.2] ];
export const SAYI=L.length;
export function fermuar(B,t,z){ const M=new Harita(B),r=rast(t+5),aday=[]; for(let k=0;k<5;k++){ const an=r()*3.14,d=.62+r()*.25,h=B.hedef,x=h[0]+Math.cos(an)*d,y=h[1]+Math.sin(an)*d,dx=-Math.sin(an),dy=Math.cos(an); let p=0,q=0; while(p<3&&M.sd(x+dx*p,y+dy*p)>0) p+=.05; while(q<3&&M.sd(x-dx*q,y-dy*q)>0) q+=.05; if(p>2.2||q>2.2||p+q<.9) continue; const F={c:[x+dx*p,y+dy*p,x-dx*q,y-dy*q].map(v=>+v.toFixed(2))}; let e=null; for(let i=0;i<60&&!e;i++){ const ad=B.ada[r()*B.ada.length|0],u=ad[0]+(r()-.5)*ad[2],v=ad[1]+(r()-.5)*ad[2]; if(M.sd(u,v)>.35&&[...B.ev,...B.pul,B.bas,B.hedef].every(o=>Math.hypot(o[0]-u,o[1]-v)>.95)&&parca(u,v,F.c)>.7) e=[+u.toFixed(2),+v.toFixed(2)]; } if(!e||[...B.ev,...B.pul,B.bas].some(o=>parca(o[0],o[1],F.c)<.45)) continue; F.k=e; aday.push(F); } return aday; }
function kirpiler(B,n){ const M=new Harita(B),r=rast(77+(B.ts*9|0)); B.kirpi=[]; for(let i=0;i<900&&B.kirpi.length<n;i++){ const p=[B.hedef,...B.pul][r()*4|0],a=r()*6.28,l=1.3+r()*1.3,x=p[0]+(r()-.5)*1.7,y=p[1]+(r()-.5)*1.7,u=x+Math.cos(a)*l,v=y+Math.sin(a)*l,c=[x,y,u,v].map(q=>+q.toFixed(2)); let ok=Math.abs(u)<X-.6&&Math.abs(v)<Z-.6; for(let t=0;t<=1&&ok;t+=.1) if(M.sd(x+(u-x)*t,y+(v-y)*t)<.3) ok=false; if(!ok||parca(...B.bas,c)<1.5||parca(...B.hedef,c)<.85||B.pul.some(q=>parca(...q,c)<.3)||B.ev.some(q=>parca(...q,c)<.72)||B.kirpi.length) continue; B.kirpi.push(c); } return B; }
export function yapB([z,t,ek=0,fer,kir],tema=0){ const B=uret(t,z,tema); B.L=+(B.L+ek).toFixed(2); if(fer) B.fer=fermuar(B,t,z)[fer.n]; if(kir) kirpiler(B,1); return B; }
export function bolum(i){ const s=L[i],tema=i/6|0; if(typeof s==='number') return {...structuredClone(EL[s]),t:tema,kirpi:[]}; return yapB(s,tema); }
export const LISTE=L;
// günün kumaşı: çözüldüğü denenmiş tohumlar
const GUN=[[2,60],[1,734],[2,74],[2,305],[2,366],[2,1076],[1,1020],[1,10],[2,1025],[2,1039],[3,1063],[3,815],[3,1083],[3,1110],[2,96],[1,188],[1,312],[1,548],[1,381],[2,430,.25],[2,591,.25],[2,718,.25],[1,678,.25],[1,1082,.25],[1,583,.25]];
export const gunun=g=>yapB(GUN[(g*7)%GUN.length],g%4);
export const GUNSAY=GUN.length;
