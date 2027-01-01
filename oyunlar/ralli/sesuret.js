// Motor ve zemin seslerini oyun başlamadan üretir (ayrı iş parçacığında): dikişsiz döngüler. Oyun sırasında ses hesaplanmaz, yalnız çalınır; bu yüzden tablet zorlanınca çatırdamaz
export const SR=32000, KAT=[850,1350,2100,3200,4700,6600]; // döngülerin kaydedildiği devirler
class Bant{ constructor(hz,q,sr){ this.a=this.b=0; this.f=2*Math.sin(Math.PI*Math.min(.22,hz/sr)); this.q=1/q; } bp(x){ this.a+=this.f*this.b; const h=x-this.a-this.q*this.b; this.b+=this.f*h; return this.b*this.q; } }
const tohum=s=>()=>{ s=s+0x6D2B79F5|0; let r=Math.imul(s^s>>>15,1|s); r=r+Math.imul(r^r>>>7,61|r)^r; return ((r^r>>>14)>>>0)/4294967296; };
// at: ateşleme anları (çevrimin payı), g: güçleri, b: gövde tınısı [hz, keskinlik, rölantide, yükte], koyu: tizlerin sönme hızı, dol: doyma
const M={
 poyraz:{at:[0,.256,.5,.752],g:[1,.80,1.03,.84],b:[[88,1.1,1.5,1.6],[185,1.2,1.2,1.7],[390,1.4,.55,1.25],[860,1.2,.14,.55],[1700,1,.03,.17]],koyu:1500,dol:1.35},
 lodos:{at:[0,.2,.4,.6,.8],g:[1,.86,1.06,.92,.97],b:[[100,1.2,1.4,1.4],[230,1.3,1.2,1.8],[500,1.5,.5,1.35],[1050,1.3,.13,.60],[2000,1,.03,.18]],koyu:1700,dol:1.4},
 karayel:{at:[0,.122,.25,.378,.5,.622,.75,.872],g:[1,.86,.95,1.04,.84,1.01,.92,.89],b:[[64,1,2,2.1],[140,1.2,1.5,1.9],[300,1.3,.5,1.05],[700,1.1,.10,.38],[1400,.9,.02,.10]],koyu:1100,dol:1.2},
 meltem:{at:[0,.25,.5,.75],g:[1,.95,.99,.92],b:[[120,1.3,1,1.1],[280,1.4,1.2,1.7],[620,1.5,.6,1.4],[1300,1.4,.18,.75],[2300,1,.05,.24]],koyu:2000,dol:1.45},
 yildiz:{at:[0,.1667,.3333,.5,.6667,.8333],g:[1,.95,1.01,.96,1,.94],b:[[105,1.2,1.3,1.3],[250,1.3,1.2,1.7],[560,1.6,.6,1.5],[1180,1.4,.16,.75],[2200,1,.04,.23]],koyu:1900,dol:1.4},
 boran:{at:[0,.25,.5,.75],g:[1,.90,1.03,.93],b:[[58,1,2,2.1],[130,1.2,1.6,1.9],[270,1.3,.6,1],[640,1.1,.2,.38],[1300,.9,.06,.12]],koyu:950,dol:1.15}};
export const MOTORLAR=Object.keys(M);
// bir devirde, tam sayıda çevrim süren döngü. Isınma turundan sonra çıkış aynen yinelenir: dikiş yok
export function motorDongu(tip,devir,yuk){ const m=M[tip]||M.poyraz,cv=SR*120/devir,ad=Math.max(4,Math.round(SR*.85/cv)),n=Math.round(cv*ad),r=tohum(devir*7+(yuk?3:1)),im=new Float32Array(n),hv=new Float32Array(n);
  // ateşleme: yumuşak basınç darbesi (yükseliş ~.5 ms, sönüş ~2.4 ms), çevrimden çevrime çok az oynar
  for(let c=0;c<ad;c++) m.at.forEach((a,i)=>{ const t0=(c+a)*n/ad,g=m.g[i]*(.50+.50*yuk)*(1+(r()-.5)*(devir<1100?.10:.05)); for(let k=0,L=SR*.016;k<L;k++){ const t=k/SR,y=1-Math.exp(-t/.00045); im[Math.floor(t0+k)%n]+=g*y*y*Math.exp(-t/.0024); } });
  let l=0; const gn=new Float32Array(n); for(let i=0;i<n;i++) gn[i]=r()*2-1; for(let q=0;q<2;q++) for(let i=0;i<n;i++){ l+=(gn[i]-l)*.16; hv[i]=l; } // emiş havası: kalın, çok kısık
  let ort=0; for(const v of im) ort+=v; ort/=n; const B=m.b.map(b=>new Bant(b[0],b[1],SR)),rr=Math.min(1,devir/7000),kz=m.b.map(b=>b[2]+(b[3]-b[2])*(yuk*.75+rr*.25)),kk=1-Math.exp(-2*Math.PI*(m.koyu*(.55+.75*yuk+.35*rr))/SR); const o=new Float32Array(n),bo=new Float32Array(Math.round(SR*.0062)); let p=0,s1=0,s2=0,dc=0,bi=0,bl=0;
  for(let tur=0;tur<3;tur++) for(let i=0;i<n;i++){ let x=im[i]-ort+hv[i]*(.05+.10*yuk)*(im[i]+.15); const y=bo[bi]; bl+=(y-bl)*.45; x-=.42*bl; bo[bi]=x; if(++bi>=bo.length) bi=0; let s=0; for(let q=0;q<B.length;q++) s+=B[q].bp(x)*kz[q]; s=Math.tanh(s*m.dol*(.75+.35*yuk)); s1+=(s-s1)*kk; s2+=(s1-s2)*kk; dc+=(s2-dc)*.002; if(tur===2) o[i]=s2-dc; }
  // son yirmi milisaniye başa karıştırılır (kalan küçük fark da kapansın), sonra ses düzeyi eşitlenir
  let e=0; for(const v of o) e+=v*v; e=Math.sqrt(e/n); const hd=(.115+.075*yuk)*(1+.18*rr)/Math.max(e,1e-4); let tp=0; for(let i=0;i<n;i++){ o[i]*=hd; tp=Math.max(tp,Math.abs(o[i])); } if(tp>.82) for(let i=0;i<n;i++) o[i]*=.82/tp; return {d:o,ad,n}; }
// zemin: yumuşak hışırtı; taneler çıtırtı değil, dolgun bir kum/kar sesi. [kalın hz, kazanç, ince hz, kazanç, tane/s, tane sönüşü ms, tane hz, tane kazancı]; kayma: [hz, keskinlik, kazanç]
const Z={kar:[210,.50,850,.17,260,7,900,.16],buz:[180,.26,1700,.10,60,5,1500,.10],toprak:[150,.62,900,.17,300,6,1050,.18],yaprak:[165,.48,1700,.10,220,7,1700,.12],asfalt:[150,.42,1100,.20,0,1,1000,0],su:[260,.62,1100,.24,180,10,800,.16]},KY={kar:[900,.7,.40],buz:[1500,1.2,.34],toprak:[720,.8,.42],yaprak:[950,.8,.32],asfalt:[900,2.2,.24],su:[700,.7,.26]};
export const ZEMIN=Object.keys(Z);
export function zeminDongu(y,kay){ const n=Math.round(SR*2.2),g=Math.round(SR*.35),N=n+g,r=tohum(y.length*91+y.charCodeAt(0)+(kay?7:0)),K=[0,1].map(()=>new Float32Array(N)),z=Z[y],k=KY[y]; for(const o of K){ if(kay){ const A=new Bant(k[0],k[1],SR),B=new Bant(k[0]*.42,.8,SR); let m=1,h=1; for(let i=0;i<N;i++){ if(i%1400===0) h=.75+r()*.5; m+=(h-m)*.0015; const w=r()*2-1; o[i]=(A.bp(w)*.8+B.bp(w)*.7)*k[2]*m; } } else { const A=new Bant(z[0],.7,SR),B=new Bant(z[2],.6,SR),C=new Bant(z[6],.9,SR),sn=Math.exp(-1/(SR*z[5]*.001)); let e=0,e2=0,m=1,h=1; for(let i=0;i<N;i++){ if(i%1100===0) h=.78+r()*.44; m+=(h-m)*.0012; if(r()<z[4]/SR) e+=.4+.6*r(); e*=sn; e2+=(e-e2)*.02; o[i]=(A.bp(r()*2-1)*z[1]*1.5+B.bp(r()*2-1)*z[3]+C.bp(r()*2-1)*Math.min(1.6,e2)*z[7])*m; } } let l=0; for(let i=0;i<N;i++){ l+=(o[i]-l)*.55; o[i]=l; } }
  return K.map(o=>{ const d=o.slice(0,n); for(let i=0;i<g;i++){ const t=i/g; d[i]=o[i]*Math.sqrt(t)+o[n+i]*Math.sqrt(1-t); } return d; }); }
// ayrı iş parçacığında çalışırken: istenen paketi üretip yolla
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope) self.onmessage=e=>{ const q=e.data; if(q.z) for(const y of ZEMIN) for(const k of [0,1]){ const d=zeminDongu(y,k); postMessage({z:y,k,d},d.map(x=>x.buffer)); } else { const L=q.kat.map(([dv,yk])=>motorDongu(q.m,dv,yk)); postMessage({m:q.m,no:q.no,L},L.map(x=>x.d.buffer)); } };
