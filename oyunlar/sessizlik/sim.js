// Sırtköy oyun kuralları. Çizimden bağımsızdır, bu yüzden tek başına sınanabilir.
export const HEX = 1.35, DAY = 170, DANGER = 9, GAP = 260;
export const CH = [
  {ad:'Cam Bozkır',    kule:'Şafak Kulesi', L:750,  sun:1,    o:1,   t:1,  y:1,   sil:2.3, need:{e:40,  pop:8,  up:['',1]}},
  {ad:'Işıyan Orman',  kule:'Kök Kulesi',   L:1050, sun:.45,  o:1.4, t:.8, y:1.2, sil:2.9, need:{e:100, pop:14, up:['kalp',2]}},
  {ad:'Ayna Denizi',   kule:'Kaynak',       L:1300, sun:1.25, o:.6,  t:.8, y:.9,  sil:3.5, need:{e:180, pop:20, up:['isik',2]}}
];
export const TYPES = {
  ev:       {ad:'Ev',       kg:3, o:12, t:0,  isci:0, ch:0, ne:'Seviye başına 3 köylü barındırır.'},
  tarla:    {ad:'Tarla',    kg:2, o:8,  t:0,  isci:1, ch:0, ne:'Yemek üretir.'},
  vinc:     {ad:'Vinç',     kg:4, o:10, t:0,  isci:1, ch:0, ne:'Ada yürürken yerden odun ve taş toplar.'},
  gunes:    {ad:'Güneş',    kg:3, o:14, t:10, isci:0, ch:0, ne:'Gündüzleri kıvılcım üretir.'},
  degirmen: {ad:'Değirmen', kg:5, o:16, t:8,  isci:1, ch:0, ne:'Bitişiğindeki tarlaları güçlendirir.'},
  fener:    {ad:'Fener',    kg:1, o:8,  t:6,  isci:0, ch:0, ne:'Geceleri Ada’nın korkusunu giderir.'},
  kristal:  {ad:'Kristal',  kg:6, o:18, t:24, isci:1, ch:1, ne:'Gece gündüz kıvılcım üretir. Ağırdır.'},
  kubbe:    {ad:'Kubbe',    kg:4, o:30, t:30, isci:0, ch:2, ne:'Seviye başına 6 köylü barındırır, biraz yemek yetiştirir.'}
};
export const UPS = {
  adim:  {ad:'Adım',  ne:['Ada %15 hızlanır']},
  kalp:  {ad:'Kalp',  ne:['Daha geç yorulur, 70 kıvılcım daha saklar']},
  kabuk: {ad:'Kabuk', ne:['%22 daha fazla dengesiz yük taşır']},
  isik:  {ad:'Işık',  ne:['Sessizlik %10 yavaşlar, ışık dalgası güçlenir']}
};
export const NAMES = {o:'odun', t:'taş', y:'yemek', e:'kıvılcım'};
const KS = ['o','t','y','e'], DIRS = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
export const key = (q,r) => q + ',' + r;
export const parse = k => k.split(',').map(Number);
export const pos = k => { const [q,r] = parse(k); return {x:HEX*1.5*q, z:HEX*Math.sqrt(3)*(r+q/2)}; };
export const ring = k => { const [q,r] = parse(k); return Math.max(Math.abs(q), Math.abs(r), Math.abs(q+r)); };
export const radius = S => S.grown ? 3 : 2;
export const cells = R => { const a=[]; for(let q=-R;q<=R;q++) for(let r=-R;r<=R;r++) if(Math.abs(q+r)<=R) a.push(key(q,r)); return a; };
export const near = k => { const [q,r]=parse(k); return DIRS.map(d => key(q+d[0], r+d[1])); };
export const chap = S => CH[S.ch%3];

export const fresh = () => ({
  v:2, clock:DAY*.16, ch:0, dist:0, gap:220, res:{o:34,t:12,y:30,e:0}, sat:85, en:90, tr:55, rest:false,
  b:{'0,0':{k:'ev',l:1}}, up:{adim:0,kalp:0,kabuk:0,isik:0}, grown:false, pop:3, popT:0, goal:0, nextEv:110, evN:0, mem:0,
  storm:0, stormZ:1, slideT:0, petT:0, at:false, end:'', seen:{}, fed:0, waves:0, savedAt:0
});
// Eski kayıtları yeni hikâyeye taşır: köy, kaynaklar ve kaplumbağanın durumu korunur.
export function load(s){
  const S=JSON.parse(JSON.stringify(s)), F=fresh();
  if(S.v===1){ const o={...F,...S,v:2,ch:0,dist:0,gap:260,nextEv:110,mem:0,at:false,end:'',seen:{},goal:0,up:F.up,storm:0}; o.res={...F.res,...S.res}; delete o.gates;
    while(o.goal<GOALS.length && GOALS[o.goal].ok(o)) o.goal++; return o; }
  return {...F,...S,res:{...F.res,...S.res},up:{...F.up,...S.up}};
}

export const store = S => (S.grown ? 220 : 140) + 60*S.ch;
export const storeE = S => 100 + 70*S.up.kalp;
export const weight = c => TYPES[c.k].kg * (1 + (c.l-1)*.6);
export const cap = S => 2 + Object.values(S.b).reduce((n,c) => n + (c.k==='ev' ? 3*c.l : c.k==='kubbe' ? 6*c.l : 0), 0);
export const night = S => { const h = S.clock/DAY; return h>.62 && h<.97; };
export const daylight = S => { const h=S.clock/DAY; return h<.62 ? Math.min(1,.45+Math.sin(Math.PI*h/.62)) : 0; };

// Eğim (derece): x ileri-geri, z sağ-sol. extra ve minus, inşa ve taşıma önizlemesi içindir.
export function tilt(S, extra, minus){
  let x=0, z=0; const cp = (S.grown ? 7 : 4.6)*(1+.22*S.up.kabuk);
  for(const k in S.b) if(k!==minus){ const p=pos(k), w=weight(S.b[k]); x+=p.x*w; z+=p.z*w; }
  if(extra){ const p=pos(extra.at), w=weight(extra); x+=p.x*w; z+=p.z*w; }
  x/=cp; z/=cp;
  if(S.storm>0) z += 4.5*S.stormZ*Math.min(1, S.storm/3);
  const m = Math.hypot(x,z), f = m>18 ? 18/m : 1;
  return {x:x*f, z:z*f, m:m*f};
}
export function cost(S, k, l=1){
  const T=TYPES[k];
  if(l>1) return {o:Math.round((T.o+8)*2*(l-1)**1.6), t:Math.round((T.t+10)*1.4*(l-1)**1.6), e:0};
  const n = Object.values(S.b).filter(c => c.k===k).length;
  return {o:Math.round(T.o*(1+.35*n)), t:Math.round(T.t*(1+.35*n)), e:0};
}
export const upCost = (S,u) => { const l=S.up[u]; return l>2 ? null : {e:[20,45,90][l], o:[15,40,75][l], t:[10,30,60][l]}; };
export const can = (S,c) => S.res.o>=c.o && S.res.t>=c.t && S.res.e>=(c.e||0);
export const pay = (S,c) => { S.res.o-=c.o; S.res.t-=c.t; S.res.e-=c.e||0; };

export function work(S){
  let free=Math.floor(S.pop), need=0; const got={};
  for(const kind of ['tarla','vinc','kristal','degirmen']) for(const k in S.b){
    const c=S.b[k]; if(c.k!==kind) continue;
    need+=c.l; const g=Math.min(free,c.l); free-=g; got[k]=g/c.l;
  }
  return {got, need, free};
}
export function speed(S){
  if(S.rest || S.tr<=5 || S.at) return 0;
  const T=tilt(S).m;
  return 2.2*(1+.15*S.up.adim)*(1-.7*clamp((T-3)/12,0,1))*(.6+.4*clamp(S.en/40,0,1))*(S.sat<15?.6:1)*(S.tr>=70?1.1:1);
}
// Sessizlik uzaktayken hızlanır, yaklaşınca ağırlaşır: kovalamaca hiç kopmaz ama kaçılabilir kalır.
export const hush = S => S.end || S.at || (S.ch===0 && S.dist<90) ? 0 : chap(S).sil*(.72+.6*S.gap/GAP)*(1-.1*S.up.isik);

// Saniyelik üretim. one verilirse yalnız o binanınki.
export function rates(S, one){
  const w=work(S).got, v=S.at&&!S.rest ? .8 : speed(S)/2.2, C=chap(S), sun=daylight(S)*C.sun, out={o:0,t:0,y:0,e:0};
  for(const k in S.b){
    if(one && k!==one) continue;
    const c=S.b[k], g=w[k]||0;
    if(c.k==='vinc'){ out.o+=.32*c.l*g*v*C.o; out.t+=.17*c.l*g*v*C.t; }
    if(c.k==='gunes') out.e+=.17*c.l*sun;
    if(c.k==='kristal') out.e+=.15*c.l*g*(S.ch%3===1?1.4:1);
    if(c.k==='kubbe') out.y+=.12*c.l;
    if(c.k==='tarla'){
      let m=1; for(const n of near(k)) if(S.b[n]?.k==='degirmen') m+=.5*S.b[n].l*(w[n]||0);
      out.y+=.26*c.l*g*m*C.y;
    }
  }
  if(!one) out.y -= .05*S.pop;
  return out;
}

// Kulenin istekleri: [metin, tamam mı, şimdiki, gereken]
export function needs(S){
  const n=chap(S).need, u=n.up[0], l=u ? S.up[u] : Math.max(...Object.values(S.up));
  return [
    {ad:'Kıvılcım', now:Math.floor(S.res.e), of:n.e, ip:`${n.e} kıvılcım biriktir`, na:'Güneş ya da Kristal kur.'},
    {ad:'Köylü', now:Math.floor(S.pop), of:n.pop, ip:`${n.pop} köylüye ulaş`, na:'Ev kur ve yemeği bitirme.'},
    {ad:u ? UPS[u].ad+' seviyesi' : 'Ada geliştirmesi', now:l, of:n.up[1], ip:u ? `${UPS[u].ad} gücünü ${n.up[1]}. seviyeye çıkar` : 'Ada’yı bir kez geliştir', na:'Aşağıdaki Geliştir düğmesinden.'}
  ].map(x=>({...x, ok:x.now>=x.of}));
}
export const ready = S => needs(S).every(x=>x.ok);

const count=(S,k)=>Object.values(S.b).filter(c=>c.k===k).length;
export const GOALS = [
  {ad:'Bir vinç kur',        ip:'Odun ve taş onunla gelir.', ok:S=>count(S,'vinc')>0, od:{o:10}},
  {ad:'Bir tarla kur',       ip:'Vincin karşısına koy, Ada yatmasın.', ok:S=>count(S,'tarla')>0, od:{o:14,t:8}},
  {ad:'Güneş çiçeği kur',    ip:'Kıvılcım üretir. Kuleyi o uyandıracak.', ok:S=>count(S,'gunes')>0, od:{e:12,o:8}},
  {ad:'Ada’yı besle',        ip:'Aşağıdaki Besle düğmesine dokun.', ok:S=>S.fed>0, od:{y:12}},
  {ad:'Ada’yı geliştir',     ip:'Geliştir düğmesinden bir güç seç.', ok:S=>Object.values(S.up).some(x=>x>0), od:{o:15,t:10}},
  {ad:'Bir fener yak',       ip:'Gece Ada karanlıktan korkar.', ok:S=>count(S,'fener')>0, od:{e:10}},
  {ad:'Bir ev daha kur',     ip:'Yeni köylü, yeni işçi demek.', ok:S=>cap(S)>5, od:{y:20}}
];
// Ekranda duran hedef: önce öğreten görevler, sonra kulenin eksikleri.
export function aim(S){
  if(S.end) return {ad:'Yol artık senin', ip:'Köyünü istediğin gibi büyüt.'};
  if(S.at) return ready(S) ? {ad:`${chap(S).kule} hazır`, ip:'Dokun ve ışığı yak.', go:1} : {...pick1(S), at:1};
  const G=GOALS[S.goal]; if(G) return G;
  return pick1(S) || {ad:`${chap(S).kule} yolunda ilerle`, ip:'Her şey hazır. Sessizlik’ten önce var.'};
}
function pick1(S){ const n=needs(S).find(x=>!x.ok); return n && {ad:n.ip, ip:`${n.now}/${n.of}. ${n.na}`}; }

const give=(S,o)=>{ for(const r in o) S.res[r]=clamp(S.res[r]+o[r],0,Math.max(S.res[r],r==='e'?storeE(S):9999)); };
export const EVENTS = [
  {ad:'Yolda bir aile', yazi:'Kum gözlüklü üç kişi el sallıyor. Köyleri dün Sessizlik’in içinde kalmış.',
    a:['Yukarı al','+3 köylü, −10 yemek', S=>{S.pop+=3; give(S,{y:-10});}], b:['Yemek ver, uğurla','−6 yemek, +10 güven', S=>{give(S,{y:-6}); S.tr+=10;}]},
  {ad:'Düşmüş uydu', yazi:'Gövdesi hâlâ ılık. Panellerinin altında mavi bir ışık atıyor.',
    a:['Hücresini sök','+22 kıvılcım, −12 dinçlik', S=>{give(S,{e:22}); S.en-=12;}], b:['Parçalarını yükle','+14 odun, +18 taş', S=>give(S,{o:14,t:18})]},
  {ad:'Yan rüzgâr', yazi:'Ufukta toz kalkıyor. Rüzgâr kabuğu bir yana bastıracak.',
    a:['İçinden geç','35 saniye yan rüzgâr, +60 m fark', S=>{S.storm=35; S.stormZ=tilt(S).z>0?-1:1; S.gap+=60;}], b:['Çök ve bekle','−40 m fark, +20 dinçlik', S=>{S.gap=Math.max(15,S.gap-40); S.en+=20;}]},
  {ad:'Yabani meyvelik', yazi:'Terk edilmiş bir sera patlamış, dallar yola taşmış.',
    a:['Ada yesin','+35 tokluk, +8 güven', S=>{S.sat+=35; S.tr+=8;}], b:['Ambara topla','+30 yemek', S=>give(S,{y:30})]},
  {ad:'Kabuktaki diken', yazi:'Ada huzursuz. Kabuğunun kenarına paslı bir metal parçası saplanmış.',
    a:['Çıkar ve sar','−8 odun, +16 güven', S=>{give(S,{o:-8}); S.tr+=16;}], b:['Erit, kullan','+16 taş, −10 güven', S=>{give(S,{t:16}); S.tr-=10;}]},
  {ad:'Gezgin tüccar', yazi:'Tek tekerlekli bir robot yolu kesiyor: “Takas? Takas!”',
    a:['20 yemek ver','+25 kıvılcım', S=>{ if(S.res.y>=20) give(S,{y:-20,e:25}); }, S=>S.res.y>=20], b:['20 taş ver','+35 odun', S=>{ if(S.res.t>=20) give(S,{t:-20,o:35}); }, S=>S.res.t>=20]}
];

// Eğim tehlikeliyken aşağıdaki en uç bina bir kare kayar, kenardaysa düşer.
export function slide(S){
  const T=tilt(S), l=T.m||1, d=k=>{const p=pos(k); return (p.x*T.x+p.z*T.z)/l;};
  const R=radius(S), order=Object.keys(S.b).filter(k=>d(k)>.5).sort((a,b)=>d(b)-d(a));
  for(const k of order){
    const down=near(k).filter(n=>d(n)>d(k)+.6).sort((a,b)=>d(b)-d(a)), open=down.find(n=>ring(n)<=R && !S.b[n]);
    if(open){ S.b[open]=S.b[k]; delete S.b[k]; return {t:'kaydi', from:k, to:open, k:S.b[open].k}; }
    if(down.some(n=>ring(n)>R)){ const c=S.b[k]; delete S.b[k]; S.res.o+=Math.round(TYPES[c.k].o*.4); return {t:'dustu', from:k, k:c.k}; }
  }
  return null;
}
export const MEM=[.2,.5,.8];

// Bir adım. Olan bitenleri liste olarak döndürür.
export function step(S, dt){
  const ev=[], r=rates(S), v=speed(S), T=tilt(S), C=chap(S), was=night(S), gap0=S.gap;
  S.clock=(S.clock+dt)%DAY; const dark=night(S);
  if(dark!==was) ev.push({t:dark?'gece':'sabah'});
  for(const k of KS) S.res[k]=clamp(S.res[k]+r[k]*dt,0,Math.max(k==='e'?storeE(S):store(S),S.res[k]));
  S.dist+=v*dt; S.petT=Math.max(0,S.petT-dt); S.storm=Math.max(0,S.storm-dt);
  const load=Object.values(S.b).reduce((n,c)=>n+weight(c),0);
  S.sat-=.19*dt;
  if(v>0) S.en-=(.26+load*.0022)*(1-.17*S.up.kalp)*(dark?1.3:1)*dt; else S.en+=2.8*dt;
  if(S.en<=0 && !S.rest){ S.rest=true; S.tr-=6; ev.push({t:'yoruldu'}); }
  if(S.rest && S.en>=100){ S.rest=false; ev.push({t:'kalkti'}); }
  const lamps=Object.values(S.b).reduce((n,c)=>n+(c.k==='fener'?c.l:0),0)+S.up.isik;
  let g=(50-S.tr)*.0016;
  if(S.sat<25) g-=.22; if(S.en<20 && !S.rest) g-=.12; if(T.m>DANGER) g-=.3; else if(T.m<3) g+=.05;
  if(dark) g+= lamps ? .05*Math.min(3,lamps) : -.16;
  if(S.res.y<=0) g-=.05;
  const tr0=S.tr; S.tr+=g*dt;
  S.sat=clamp(S.sat,0,100); S.en=clamp(S.en,0,100); S.tr=clamp(S.tr,0,100);
  if(tr0>5 && S.tr<=5) ev.push({t:'kustu'});
  const K=cap(S);
  if(S.res.y<=0){ S.popT-=dt; if(S.popT<-25 && S.pop>2){ S.pop--; S.popT=0; ev.push({t:'gitti'}); } }
  else if(S.pop<K){ S.popT+=dt; if(S.popT>11){ S.pop++; S.popT=0; ev.push({t:'geldi'}); } } else S.popT=0;
  if(T.m>DANGER){ S.slideT+=dt; if(S.slideT>12){ S.slideT=6; const x=slide(S); if(x) ev.push(x); } } else S.slideT=Math.max(0,S.slideT-dt*2);
  if(!S.grown && S.tr>=60 && (S.ch>0 || S.dist>=330)){ S.grown=true; ev.push({t:'buyudu'}); }
  // Sessizlik
  const h=hush(S); if(h) S.gap=Math.min(GAP,S.gap+(v-h)*dt); else if(!S.end) S.gap=Math.min(GAP,S.gap+(S.at?6*dt:0));
  if(gap0>=90 && S.gap<90) ev.push({t:'yakin'});
  if(S.gap<=0){ S.gap=170; for(const k of KS) S.res[k]*=.7; S.tr=Math.max(12,S.tr-15); S.rest=false; S.en=Math.max(S.en,45); ev.push({t:'yakaladi'}); }
  // Yol
  if(!S.end && S.mem<S.ch*3+3 && S.dist>=C.L*MEM[S.mem-S.ch*3]) ev.push({t:'ani', i:S.mem++});
  else if(S.dist>=S.nextEv && !S.at){ S.nextEv=S.dist+150; if(S.dist<C.L-60) ev.push({t:'olay', i:S.evN++%EVENTS.length}); }
  if(!S.at && S.dist>=C.L){ if(S.end){ S.ch++; S.dist=0; S.nextEv=110; ev.push({t:'bolum'}); } else { S.dist=C.L; S.at=true; ev.push({t:'vardi'}); } }
  const G=GOALS[S.goal]; if(G && G.ok(S)){ S.goal++; give(S,G.od); ev.push({t:'gorev', g:G}); }
  return ev;
}
export function light(S){ if(!S.at||!ready(S)) return false; S.res.e-=chap(S).need.e; S.tr=Math.min(100,S.tr+20); return true; }
export function onward(S){ S.ch++; S.dist=0; S.at=false; S.gap=280; S.nextEv=110; S.en=100; S.rest=false; }
export function feed(S){ if(S.res.y<12 || S.sat>=99) return false; S.res.y-=12; S.sat=Math.min(100,S.sat+30); S.tr=Math.min(100,S.tr+3); S.fed++; return true; }
export function pet(S){ if(S.petT>0) return false; S.petT=35; S.tr=Math.min(100,S.tr+4); return true; }
export const WAVE=15;
export function wave(S){ if(S.res.e<WAVE || S.end) return 0; S.res.e-=WAVE; const n=60+25*S.up.isik; S.gap=Math.min(GAP,S.gap+n); S.waves++; return n; }
export function upgrade(S,u){ const c=upCost(S,u); if(!c||!can(S,c)) return false; pay(S,c); S.up[u]++; return true; }
export function choose(S,i,yes){ EVENTS[i][yes?'a':'b'][2](S); for(const k of ['sat','en','tr']) S[k]=clamp(S[k],0,100); S.gap=Math.min(GAP,S.gap); }
// Oyuncu yokken: iki saate kadar, üretimin dörtte biri. Sessizlik o sırada ilerlemez.
export function away(S, sec){
  const s=Math.min(7200,sec)*.25, r=rates({...S,rest:false}), o={};
  for(const k of KS){ o[k]=Math.floor(Math.min(k==='e'?30:120,Math.max(0,r[k]*s))); give(S,{[k]:o[k]}); }
  S.en=Math.min(100,S.en+sec*.2); return o;
}
