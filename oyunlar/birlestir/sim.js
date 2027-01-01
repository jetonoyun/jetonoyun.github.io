// Sırtköy kuralları: kutu aç, aynıları birleştir, renkleri geri getir. Çizimden bağımsızdır.
export const HEX=1.25, MAX=8;
export const KIND={
  ev:   {ad:'Yuva',  ch:0, xp:0,  l:['Çadır','Kulübe','Kırmızı Ev','Konak','Apartman','Saat Kulesi','Gökdelen','Bulut Sarayı']},
  bahce:{ad:'Bahçe', ch:0, xp:30, l:['Filiz','Çalı','Ağaç','Meyvelik','Çiftlik','Yel Değirmeni','Cam Sera','Yaşam Ağacı']},
  isik: {ad:'Işık',  ch:2, xp:0,  l:['Mum','Fener','Sokak Lambası','Kamp Ateşi','Deniz Feneri','Sıcak Hava Balonu','Dönme Dolap','Yıldız Kapısı']}
};
export const REG=[
  {ad:'Uyuyan Çayır', kule:'Şafak Kulesi',  xp:150},
  {ad:'Mantar Ormanı',kule:'Kök Kulesi',    xp:600},
  {ad:'Mercan Kıyısı',kule:'Dalga Kulesi',  xp:1500},
  {ad:'Kar Tepeleri', kule:'Buz Kulesi',    xp:3200},
  {ad:'Yıldız Vadisi',kule:'Kaynak',        xp:5000}
];
export const UPS={
  kalite:{ad:'İyi Kutular', ne:n=>`Kutuların %${n*18} kadarı bir seviye üstün çıkar`, c:60, m:2.3, max:5},
  hiz:   {ad:'Hızlı Kargo', ne:n=>`Yeni kutu ${boxTime({up:{hiz:n}}).toFixed(1).replace('.',',')} saniyede gelir`, c:40, m:2, max:6},
  depo:  {ad:'Büyük Depo',  ne:n=>`Depoda ${20+n*6} kutu birikir`, c:50, m:2, max:5},
  sans:  {ad:'Altın Kutu',  ne:n=>`Kutuların %${3+n*3} kadarı altın çıkar`, c:90, m:2.4, max:5}
};
const XP=[0,0,2,4,8,15,28,52,95,190], GAIN=[0,.12,.3,.7,1.6,3.6,8,18,40], POP=[0,1,3,7,16,36,80,180,400];
const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
export const parse=k=>k.split(',').map(Number), pos=k=>{ const [q,r]=parse(k); return {x:HEX*1.5*q,z:HEX*Math.sqrt(3)*(r+q/2)}; };
export const ring=k=>{ const [q,r]=parse(k); return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r)); };
export const cells=R=>{ const a=[]; for(let q=-R;q<=R;q++) for(let r=-R;r<=R;r++) if(Math.abs(q+r)<=R) a.push(q+','+r); return a.sort((a,b)=>ring(a)-ring(b)); };
export const near=k=>{ const [q,r]=parse(k); return DIRS.map(d=>(q+d[0])+','+(r+d[1])); };
export const radius=S=>S.ch>=2?3:2, reg=S=>REG[S.ch%5], goal=S=>S.ch<5?REG[S.ch].xp:6500+1500*(S.ch-5);
export const boxTime=S=>2.4*Math.pow(.84,S.up.hiz), boxCap=S=>20+S.up.depo*6;
export const kinds=S=>Object.keys(KIND).filter(k=>S.ch>KIND[k].ch||(S.ch===KIND[k].ch&&S.xp>=KIND[k].xp));
export const pop=S=>Object.values(S.b).reduce((n,c)=>n+(POP[c.l]||0),0), income=S=>Object.values(S.b).reduce((n,c)=>n+(GAIN[c.l]||0),0);
export const open=S=>cells(radius(S)).filter(c=>!S.b[c]&&!S.rock[c]);
export const gain=(l,combo=1)=>({xp:Math.round(XP[l]*(1+.15*Math.min(8,combo-1))),coin:Math.round(XP[l]*1.5*combo)});
export const upCost=(S,u)=>S.up[u]>=UPS[u].max?null:Math.round(UPS[u].c*Math.pow(UPS[u].m,S.up[u])/5)*5;

export function fresh(){ const S={v:3,ch:0,xp:0,coin:0,box:12,boxT:0,b:{'0,0':{k:'ev',l:1},'1,0':{k:'ev',l:1}},rock:{},best:{ev:1,bahce:0,isik:0},wish:[],up:{kalite:0,hiz:0,depo:0,sans:0},won:false,end:false,merges:0,opened:0,mem:0,balT:40,savedAt:0};
  for(const c of cells(2)) if(ring(c)===2&&!['2,0','2,-1','0,2'].includes(c)) S.rock[c]=1; wishes(S); return S; }
export const load=s=>{ const F=fresh(); return {...F,...JSON.parse(JSON.stringify(s)),up:{...F.up,...s.up},best:{...F.best,...s.best}}; };

// Köylü dilekleri: elindekinden bir adım ilerisi
export function wishes(S,r=Math.random){ const ks=kinds(S); while(S.wish.length<2){ const o=S.wish[0], k=ks.filter(k=>ks.length<2||k!==o?.k)[Math.floor(r()*Math.max(1,ks.length-(o&&ks.length>1?1:0)))]||'ev', b=S.best[k]||1; let l=Math.min(MAX,Math.max(2,b+(r()<.45?1:r()<.5?0:-1))); if(o&&o.k===k&&o.l===l) l=l<MAX?l+1:l-1; S.wish.push({k,l,w:Math.floor(r()*4),box:4+l,coin:Math.round(XP[l]*6)}); } }
function grant(S,l,combo){ const g=gain(l,combo); if(!S.won) S.xp=Math.min(goal(S),S.xp+g.xp); S.coin+=g.coin; return g; }

export function drop(S,r=Math.random){ if(S.box<1) return {no:'kutu'}; const o=open(S); if(!o.length) return {no:'yer'}; S.box--; S.opened++; const ks=kinds(S);
  // Tek kalan parçaların eşi biraz daha sık gelir: oyun tıkanmaz.
  const cnt={}; for(const c of Object.values(S.b)) cnt[c.k+c.l]=(cnt[c.k+c.l]||0)+1; let k=ks[Math.floor(r()*ks.length)], l=1; if(r()<.4){ const lone=ks.filter(k=>cnt[k+1]%2===1); if(lone.length) k=lone[Math.floor(r()*lone.length)]; }
  for(let i=0;i<2;i++) if(r()<S.up.kalite*.18*(i?.4:1)) l++; let gold=false; if(S.opened>6&&r()<.03+.03*S.up.sans){ gold=true; l+=2; } l=Math.min(l,Math.max(2,(S.best[k]||1))); if(gold&&r()<.35){ k='joker'; l=1; }
  const at=o[Math.floor(r()*Math.min(o.length,7))]; S.b[at]={k,l}; const isNew=k!=='joker'&&l>(S.best[k]||0); if(isNew) S.best[k]=l; return {at,k,l,gold,isNew}; }

export const fits=(a,b)=>!!a&&!!b&&(a.k==='joker'?b.k!=='joker'&&b.l<MAX:b.k==='joker'?a.l<MAX:a.k===b.k&&a.l===b.l);
// from üstüne to: birleştir, yer değiştir ya da taşı
export function move(S,from,to,combo=1){ const a=S.b[from], b=S.b[to]; if(!a||from===to||S.rock[to]||ring(to)>radius(S)) return {t:'geri'};
  if(!b){ delete S.b[from]; S.b[to]=a; return {t:'tasi',from,to}; }
  if(!fits(a,b)){ S.b[to]=a; S.b[from]=b; return {t:'degis',from,to}; }
  const c=a.k==='joker'?b:a, top=c.l>=MAX, n={k:c.k,l:Math.min(MAX,c.l+1)}; delete S.b[from]; S.b[to]=n; S.merges++; const out={t:'birles',from,to,...n,...grant(S,top?MAX+1:n.l,combo),top,rocks:[],isNew:n.l>(S.best[n.k]||0)};
  if(out.isNew){ S.best[n.k]=n.l; S.box+=3; }
  if(top) S.box+=12;
  for(const r of near(to)) if(S.rock[r]){ if(--S.rock[r]<=0) delete S.rock[r]; out.rocks.push([r,!S.rock[r]]); }
  const w=top?-1:S.wish.findIndex(w=>w.k===n.k&&w.l===n.l); if(w>=0){ out.wish=S.wish[w]; S.wish.splice(w,1); S.box+=out.wish.box; S.coin+=out.wish.coin; wishes(S); }
  if(!S.won&&S.xp>=goal(S)){ S.won=true; out.won=true; }
  return out; }
// Birleşen binanın yanında bir eşi daha varsa kendiliğinden atlar
export const chain=(S,at)=>{ const a=S.b[at]; return a&&a.k!=='joker'&&near(at).find(n=>S.b[n]&&S.b[n].k!=='joker'&&fits(S.b[n],a)); };
export function pair(S){ const m={}; for(const c in S.b){ const b=S.b[c]; if(b.k==='joker') continue; const i=b.k+b.l; if(m[i]) return [m[i],c]; m[i]=c; } return null; }
export function sell(S,at){ const c=S.b[at]; if(!c) return 0; const n=c.k==='joker'?10:Math.round(3*Math.pow(1.9,c.l)); delete S.b[at]; S.coin+=n; return n; }
export function upgrade(S,u){ const c=upCost(S,u); if(c===null||S.coin<c) return false; S.coin-=c; S.up[u]++; if(u==='depo') S.box=Math.max(S.box,boxCap(S)); return true; }
export function step(S,dt){ S.coin+=income(S)*dt; if(S.box<boxCap(S)){ S.boxT+=dt/boxTime(S); if(S.boxT>=1){ S.boxT-=1; S.box++; } } else S.boxT=0; S.balT-=dt; if(S.balT<0){ S.balT=70; return 'balon'; } }
export function balloon(S,r=Math.random){ if(r()<.6){ S.box+=10; return '10 kutu'; } const c=Math.round(30+income(S)*40); S.coin+=c; return c+' altın'; }
export function onward(S){ S.ch++; S.xp=0; S.won=false; S.box=Math.max(S.box,boxCap(S)); if(S.ch===2) for(const c of cells(3)) if(ring(c)===3) S.rock[c]=1; if(S.ch>=5) S.end=true; wishes(S); }
export function away(S,sec){ const s=Math.min(14400,sec), c=Math.round(income(S)*s*.2); S.coin+=c; S.box=Math.max(S.box,Math.min(boxCap(S),Math.floor(S.box+s/boxTime(S)))); return c; }
