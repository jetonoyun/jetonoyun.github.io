// Sırtköy: arayüz, hikâye akışı, kayıt ve oyun döngüsü.
import * as G from './sim.js';
import * as T from './story.js'; import {tuslar} from './tuslar.js';
import {play,tick,wake,sleep,setOn} from './audio.js';
const $=i=>document.getElementById(i), ic=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`, KEY='sirtkoy-1', tr1=n=>(Math.round(n*10)/10).toLocaleString('tr-TR',{maximumFractionDigits:1});
let S, world, live=false, pickK=null, at=null, moving=null, sel=null, mult=1, paused=0, snd={muzik:1,ses:1}, gfx='oto', camUp=false;
const say=(n,...a)=>{ try{ play[n]?.(...a); }catch(e){ console.warn(e); } };

// ---- Kayıt: önce bu cihaz, sonra varsa oyuncunun hesabı ----
let cloud=null, cloudPath='', cloudT=0, played=0, sending=false;
const ok=s=>s&&(s.v===1||s.v===2)&&s.b&&s.res&&Number.isFinite(s.dist);
const readLocal=()=>{ try{ const s=JSON.parse(localStorage.getItem(KEY)); return ok(s)?s:null; }catch{ return null; } };
const keep=(k,v)=>{ try{ localStorage.setItem(KEY+k,v); }catch{} };
function save(now){ if(!live) return; S.savedAt=Date.now(); keep('',JSON.stringify(S)); if(cloud&&!sending&&(now||Date.now()-cloudT>30000)){ cloudT=Date.now(); sending=true; cloud.doc(cloudPath).set({json:JSON.stringify(S),savedAt:S.savedAt}).catch(()=>{}).finally(()=>sending=false); } }
async function connect(bootAt){ try{
  const [db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]); if(!db||!user) return; const id=await user.id(); if(!id) return;
  const path='data/users/'+id+'/sirtkoy', snap=await db.doc(path).get(); if(snap.metadata?.fromCache) return; const link=()=>{ cloud=db; cloudPath=path; };
  if(snap.exists){ const d=snap.data(), s=JSON.parse(d.json); if(ok(s)&&d.savedAt>bootAt+5000){ const take=()=>{ S=G.load(s); clear(); world.sync(S,true); resume(); };
    return ask({t:'Daha yeni bir köy bulundu',p:'Hesabında, başka bir cihazda oynadığın daha yeni bir kayıt var. Hangisiyle devam edelim?'},[['Yeni kayıtla devam et','',()=>{ take(); link(); },1],['Bu cihazdaki köyle devam et','Hesaptaki kaydın üzerine yazılır',link]]); } }
  link(); }catch{} }

// ---- Bildirim ve pencereler ----
let toastT; const queue=[];
function toast(t,bad){ const e=$('toast'); e.textContent=t; e.className='on'+(bad?' bad':''); clearTimeout(toastT); toastT=setTimeout(()=>e.className='',bad?3800:2600); }
function ask(o,btns){ if(paused||world?.filming){ queue.push([o,btns]); return; } paused=1; $('modal').className=o.w!==undefined?'say':''; $('mW').innerHTML=o.w?ic('w-'+o.w)+T.WHO[o.w]:''; $('mT').textContent=o.t; $('mP').textContent=o.p||''; const x=$('mX'); x.textContent=''; o.x?.(x); const box=$('mB'); box.textContent='';
  for(const [l,s,f,go,dis] of btns){ const b=document.createElement('button'); b.textContent=l; if(go) b.className='go'; b.disabled=!!dis; if(s){ const m=document.createElement('small'); m.textContent=s; b.append(m); } b.onclick=()=>{ wake(); say(go?'tap':'back'); close(); f&&f(); save(); flush(); }; box.append(b); }
  $('modal').hidden=false; $('modal').firstElementChild.scrollTop=0; ($('mB').querySelector('.go')||box.firstChild)?.focus({preventScroll:true}); }
const close=()=>{ $('modal').hidden=true; paused=0; }, flush=()=>{ if(queue.length&&!paused&&!world.filming) ask(...queue.shift()); };
function tale(pages,end,last='Devam'){ let i=0; const go=()=>{ const [w,t,p]=pages[i], fin=++i>=pages.length; ask({w,t,p},[[fin?last:'Devam','',()=>fin?end?.():go(),1]]); }; go(); }
// Kule ve bölüm sahneleri
function cine(sec,small,title,f){ clear(); $('fS').textContent=small; $('fT').textContent=title; $('film').hidden=false; document.body.classList.add('cine'); world.film(sec,()=>{ $('film').hidden=true; document.body.classList.remove('cine'); f?.(); flush(); }); }
$('fX').onclick=()=>world.skip();

// ---- Köy kurma ----
const costH=c=>`<span class="cost">${['o','t','e'].filter(k=>c[k]).map(k=>`<span>${ic('i-'+k)}${c[k]}</span>`).join('')}</span>`;
function clear(){ pickK=at=moving=sel=null; world.setGhost(null); world.mark(S,false,null); $('panel').hidden=true; $('acts').hidden=false; $('dock').hidden=false; if(!world.filming) world.look(camUp?'kur':'gez'); }
function panel(h){ $('panel').innerHTML=h; $('panel').hidden=false; $('acts').hidden=true; }
const lean=t=>t.m<3?'Denge iyi kalır':t.m<G.DANGER?`${Math.round(t.m)}° yana yatar, Ada yavaşlar`:`${Math.round(t.m)}° yatar, binalar kayar!`;
function choose(k){ if(pickK===k){ say('back'); clear(); return; } clear(); say('tap'); pickK=k; S.seen[k]=1; world.look('kur'); const t=G.TYPES[k], c=G.cost(S,k); world.mark(S,true,null);
  panel(`<h3>${t.ad}</h3><p>${t.ne} Ağırlığı ${t.kg}${t.isci?', 1 işçi ister':''}. ${G.can(S,c)?'Parlayan karelerden birine dokun.':'Malzemen henüz yetmiyor.'}</p><div class="row"><button data-a="x">Vazgeç</button></div>`); draw(); }
function preview(cell){ at=cell; say('tile'); const c=moving?S.b[moving]:{k:pickK,l:1}; world.setGhost(cell,c.k,c.l); world.mark(S,true,cell); const t=G.tilt(S,{at:cell,...c},moving), can=moving||G.can(S,G.cost(S,pickK)), boost=c.k==='tarla'||c.k==='degirmen'?G.near(cell).filter(n=>n!==moving&&S.b[n]?.k===(c.k==='tarla'?'degirmen':'tarla')).length:0;
  panel(`<h3>${G.TYPES[c.k].ad}</h3><p>${lean(t)}.${boost?(c.k==='tarla'?' Değirmenin yanında, daha verimli.':` ${boost} tarlayı güçlendirir.`):c.k==='degirmen'?' Bitişiğinde tarla yok.':''}</p><div class="row"><button data-a="x">Vazgeç</button><button class="go" data-a="${moving?'putm':'put'}" ${can?'':'disabled'}>${moving?'Buraya taşı':'Kur '+costH(G.cost(S,pickK))}</button></div>`); }
function inspect(cell){ clear(); sel=cell; world.look('kur'); const c=S.b[cell], t=G.TYPES[c.k], r=G.rates(S,cell), w=G.work(S).got[cell]; world.mark(S,false,cell); const out=['o','t','y','e'].filter(k=>r[k]>0).map(k=>`dakikada ${Math.round(r[k]*60)} ${G.NAMES[k]}`).join(', '), up=c.l<3&&G.cost(S,c.k,c.l+1);
  const p=c.k==='ev'?`${c.l*3} köylü barındırıyor.`:c.k==='kubbe'?`${c.l*6} köylü barındırıyor, ${out}.`:c.k==='fener'?(G.night(S)?'Yanıyor. Ada huzurlu.':'Hava kararınca yanacak.'):w<1?`${c.l} işçi istiyor, köylün yetmiyor. Ev kur.`:out?`Üretim: ${out}.`:c.k==='vinc'?'Ada durunca toplayamaz.':c.k==='gunes'?'Yaprakları kapandı, sabahı bekliyor.':t.ne;
  panel(`<h3>${t.ad} <small>${c.l}. seviye, ağırlık ${tr1(G.weight(c))}</small></h3><p>${p}</p><div class="row"><button data-a="x">Kapat</button><button data-a="move">Taşı</button><button data-a="del">Yık</button>${up?`<button class="go" data-a="up" ${G.can(S,up)?'':'disabled'}>Yükselt ${costH(up)}</button>`:''}</div>`); }
$('panel').onclick=e=>{ const a=e.target.closest('button')?.dataset.a; if(!a) return; wake();
  if(a==='x'){ say('back'); clear(); }
  if(a==='put'&&at){ const k=pickK, c=G.cost(S,k), n=at; if(!G.can(S,c)||S.b[n]) return say('no'); G.pay(S,c); S.b[n]={k,l:1}; clear(); world.sync(S); world.dust(n); say('kur',k); save(); }
  if(a==='putm'&&at&&S.b[moving]){ const n=at; S.b[n]=S.b[moving]; delete S.b[moving]; clear(); world.sync(S); world.dust(n); say('tasi'); save(); }
  if(a==='up'&&S.b[sel]){ const n=sel, b=S.b[n], c=G.cost(S,b.k,b.l+1); if(!G.can(S,c)) return say('no'); G.pay(S,c); b.l++; world.sync(S); world.dust(n); say('yukselt'); inspect(n); save(); }
  if(a==='move'){ const m=sel; say('tap'); clear(); moving=m; world.look('kur'); world.mark(S,true,m); panel(`<h3>${G.TYPES[S.b[m].k].ad} taşınıyor</h3><p>Yeni yeri için parlayan bir kareye dokun.</p><div class="row"><button data-a="x">Vazgeç</button></div>`); }
  if(a==='del'){ const m=sel; ask({t:'Bina yıkılsın mı?',p:'Odununun yarısı geri gelir.'},[['Yık','',()=>{ const b=S.b[m]; if(b){ S.res.o+=Math.round(G.TYPES[b.k].o*.5*b.l); delete S.b[m]; } clear(); world.sync(S); say('yik'); },1],['Vazgeç','']]); } };
$('dock').innerHTML=Object.entries(G.TYPES).map(([k,t])=>`<button id="d-${k}" data-k="${k}">${ic('b-'+k)}${t.ad}<span></span></button>`).join('');
$('dock').onclick=e=>{ const b=e.target.closest('button'); if(b){ wake(); choose(b.dataset.k); } };

// ---- Ada’ya bakım ----
$('feed').onclick=()=>{ wake(); if(G.feed(S)){ world.crumbs(); say('ye'); } else { say('no'); toast(S.sat>=99?'Ada’nın karnı tok':'Beslemek için 12 yemek gerekli'); } };
$('rest').onclick=()=>{ wake(); S.rest=!S.rest; say(S.rest?'dinlen':'kalk'); toast(S.rest?(S.at||S.end?'Ada çöktü, dinleniyor':'Ada dinleniyor. Sessizlik yaklaşıyor'):'Ada ayağa kalktı'); };
function love(){ wake(); if(G.pet(S)){ world.hearts(); say('sev'); } else toast(`Biraz sonra yine sev (${Math.ceil(S.petT)} sn)`); }
$('pet').onclick=love;
$('wave').onclick=()=>{ wake(); if(S.end) return toast('Sessizlik bitti. Buna artık gerek yok'); const g0=S.gap; if(S.res.e>=G.WAVE&&S.gap>=G.GAP-5){ say('no'); return toast('Sessizlik zaten çok uzakta'); } if(G.wave(S)){ world.wave(); say('dalga'); toast(`Sessizlik ${Math.round(S.gap-g0)} m geri itildi`); save(); } else { say('no'); toast(`Işık dalgası ${G.WAVE} kıvılcım ister`); } };
function sheet(){ clear(); ask({t:'Ada’yı geliştir',p:'',x(el){ const n=G.chap(S).need.up[0]; for(const u in G.UPS){ const l=S.up[u], c=G.upCost(S,u), want=!S.end&&n===u&&l<G.chap(S).need.up[1], d=document.createElement('div'); d.className='up'; d.innerHTML=`${ic('u-'+u)}<div><b>${G.UPS[u].ad}</b><span class="pip">${[0,1,2].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</span><p>${G.UPS[u].ne[0]}${want?`<br><span class="ask">${G.chap(S).kule} bunu istiyor</span>`:''}</p></div><button class="go" ${c&&G.can(S,c)?'':'disabled'}>${c?'Yükselt'+costH(c):'Tamam'}</button>`;
    d.lastChild.onclick=()=>{ if(!G.upgrade(S,u)) return say('no'); close(); world.sync(S); world.grow(u); world.look('gez'); say('guc',u); toast(`${G.UPS[u].ad} ${S.up[u]}. seviye oldu`); save(); flush(); }; el.append(d); } }},[['Kapat','']]); }
$('upg').onclick=()=>{ wake(); say('tap'); sheet(); };
$('camB').onclick=()=>{ wake(); say('tap'); camUp=!camUp; if($('panel').hidden) world.look(camUp?'kur':'gez'); };

// ---- Yolculuk ----
function journey(){ clear(); const C=G.chap(S); ask({t:S.end?'Yol artık senin':C.kule,p:S.end?'Kuleler yanıyor. Ada artık merak ettiği için yürüyor.':S.at?'Kulenin dibindesiniz. İstediklerini tamamla ve ışığı yak.':'Ada kuleye varmadan bunları hazırla. Sessizlik yetişirse Ada’nın güveni ve ambarın %30’u gider.',x(el){
    if(!S.end) for(const n of G.needs(S)){ const d=document.createElement('div'); d.className='need'+(n.ok?' ok':''); d.innerHTML=`<em></em><div>${n.ip}${n.ok?'':`<small>${n.na}</small>`}</div><span>${Math.min(n.now,n.of)}/${n.of}</span>`; el.append(d); }
    if(!S.end&&S.ch<3){ const p=document.createElement('p'); p.className='next'; p.innerHTML='Kule yanınca: <b></b>'; p.lastChild.textContent=['Gündüz bile parlayan bir orman ve Kristal','Suyun altında uyuyan bir şehir ve Kubbe','Sessizlik’in sırrı ve son karar'][S.ch]; el.append(p); }
    if(S.mem){ const p=document.createElement('p'); p.className='next'; p.textContent=`Toplanan anılar ${S.mem}/${T.MEMORY.length}`; el.append(p); for(let i=S.mem;i--;){ const m=T.MEMORY[i], b=document.createElement('button'); b.className='mem'; b.textContent=m[1]; const s=document.createElement('small'); s.textContent=T.WHO[m[0]]||'Yol'; b.append(s); b.onclick=()=>{ say('tap'); close(); ask({w:m[0],t:m[1],p:m[2]},[['Geri dön','',journey,1]]); }; el.append(b); } } }},
  [...(S.at&&!S.end?[['Kuleyi uyandır',G.ready(S)?'':'Önce eksikleri tamamla',ignite,1,!G.ready(S)]]:[]),['Köye dön','',null,!S.at]]); }
$('road').onclick=()=>{ wake(); say('tap'); journey(); };
$('goal').onclick=()=>{ wake(); say('tap'); G.aim(S).go?ignite():/geliştir|gücünü/i.test(G.aim(S).ad)?sheet():journey(); };
function ignite(){ if(!S.at||!G.ready(S)) return; if(S.ch>=2) return ask({w:T.LAST[0],t:T.LAST[1],p:T.LAST[2]},[['Ada’nın kalbini Kaynak’a ver','Dünya uyanır, Ada uyur',()=>finale('kaynak'),1],['Kalbi köyle paylaş',S.tr>=80?'Herkes ışığın bir parçasını taşır':`Ada’nın güveni en az 80 olmalı (şimdi ${Math.floor(S.tr)})`,()=>finale('koy'),1,S.tr<80],['Biraz daha düşün','']]);
  if(!G.light(S)) return; const t=T.TOWER[S.ch], C=G.CH[S.ch]; say('kule'); setTimeout(()=>world.wake(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:2600); cine(8.5,C.ad,t.ad,()=>tale([[t.kim,t.ad,t.yazi],['M','Yeni yol',t.son+'\n\n'+t.yeni]],()=>{ G.onward(S); world.sync(S); save(1); opening(); },t.git)); }
function finale(e){ G.light(S); say('kule'); setTimeout(()=>world.wake(),2600); cine(10,'Kaynak',T.ENDS[e][1],()=>tale([T.ENDS[e],['','Sırtköy','Hikâye bitti, köy yaşamaya devam ediyor. Bölgeler artık Sessizlik olmadan dönüyor.\n\nDiğer sonu görmek istersen menüden baştan başlayabilirsin.']],()=>{ S.end=e; S.at=false; S.ch++; S.dist=0; S.nextEv=110; S.gap=G.GAP; world.sync(S); save(1); },'Yola devam')); }
const opening=()=>{ const C=G.chap(S); say('sabah'); cine(5.5,`${S.ch%3+1}. bölüm`,C.ad,()=>toast(`${C.kule} ${C.L} m ileride`)); };
const intro=()=>tale(T.INTRO,opening,'Yola çık');
// Kule yandıktan sonra sayfa kapandıysa oyuncu kulede kalır, ışığı yeniden yakabilir.
const resume=()=>toast(S.at?`${G.chap(S).kule} seni bekliyor`:'Köyün kaldığı yerden devam ediyor');

// ---- Menü ----
const HELP='Amacın üç Işık Kulesi’ni uyandırmak. Üstteki çubuk yolu gösterir: beyaz nokta Ada, gri kısım arkadan gelen Sessizlik.\n\nÇubuğa dokununca kulenin ne istediğini görürsün.\n\nAğır binaları karşılıklı koy, yoksa Ada yan yatar, yavaşlar ve binalar kayar.\n\nVinç yalnız Ada yürürken toplar. Ada’yı besle, dinlendir ve sev.\n\nSessizlik yaklaşırsa Dalga ile geri it.\n\n'+(matchMedia('(pointer:coarse)').matches?'Tek parmakla çevir, iki parmakla yakınlaştır.':'Sürükleyerek çevir, tekerlekle yakınlaştır. Bütün tuşlar T’de.');
function menu(){ clear(); ask({t:'Sırtköy',p:'Köyün otomatik kaydediliyor.'},[['Oyuna dön','',null,1],['Tuşlar','',()=>{ tusM=1; TUS.ac(); }],[mult===1?'Oyunu hızlandır':'Normal hıza dön',mult===1?'Zaman iki kat hızlı akar':'',()=>{ mult=3-mult; }],
  [snd.muzik?'Müziği kapat':'Müziği aç','',()=>{ snd.muzik=+!snd.muzik; setOn(snd); keep('-ses2',JSON.stringify(snd)); menu(); }],[snd.ses?'Efektleri kapat':'Efektleri aç','',()=>{ snd.ses=+!snd.ses; setOn(snd); keep('-ses2',JSON.stringify(snd)); menu(); }],
  [gfx==='oto'?'Hafif grafiğe geç':'Tam grafiğe geç',gfx==='oto'?'Telefon ısınıyor ya da takılıyorsa':'Işıltı ve keskin gölgeler açılır',()=>{ keep('-grafik',gfx==='oto'?'hafif':'oto'); save(1); location.reload(); }],...(parent!==window?[['Oyunlara dön','Köyün kaydedilir',()=>{ save(1); sleep(); parent.postMessage('oyunlar','*'); }]]:[]),['Nasıl oynanır?','',()=>ask({t:'Nasıl oynanır?',p:HELP},[['Anladım','',null,1]])],
  ['Baştan başla','',()=>ask({t:'Köy silinsin mi?',p:'Bütün ilerlemen kalıcı olarak silinir.'},[['Vazgeç','',null,1],['Sil ve baştan başla','',()=>{ S=G.fresh(); queue.length=0; clear(); world.sync(S,true); save(1); intro(); }]])]]); }
$('menuB').onclick=()=>{ wake(); say('tap'); menu(); };

// ---- Dokunma ----
const c=$('c'), fingers=new Map(); let drag=0, pinch=0;
c.onpointerdown=e=>{ wake(); if(world) gizle(); try{ c.setPointerCapture(e.pointerId); }catch{} fingers.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(fingers.size===1) drag=0; else { drag=99; pinch=0; } };
c.onpointermove=e=>{ const f=fingers.get(e.pointerId); if(!f||!world) return; const dx=e.clientX-f.x, dy=e.clientY-f.y; f.x=e.clientX; f.y=e.clientY; if(fingers.size===1){ drag+=Math.hypot(dx,dy); if(drag>9) world.turn(dx,dy); } else { const [a,b]=[...fingers.values()], d=Math.hypot(a.x-b.x,a.y-b.y); if(pinch) world.zoom(pinch/d); pinch=d; world.turn(dx/2,dy/2); } };
c.onpointercancel=e=>{ fingers.delete(e.pointerId); };
c.onpointerup=e=>{ fingers.delete(e.pointerId); pinch=0; if(drag>9||paused||!live||world.filming) return; const h=world.pick(e.clientX,e.clientY,!!(pickK||moving)); if(!h){ if(sel){ say('back'); clear(); } return; } if(h.head) return love(); const k=h.cell; if((pickK||moving)&&!S.b[k]) return preview(k); if(moving) return; if(S.b[k]){ say('tap'); return inspect(k); } if(pickK) return; clear(); toast('Önce aşağıdan bir bina seç'); };
c.onwheel=e=>{ e.preventDefault(); world?.zoom(Math.exp(e.deltaY*.0011)); };

// ---- Klavye: oklar kareler arasında gezer, Enter seçer ve kurar, harfler Ada’ya bakar ----
let sec=null, tusM=0, durK=0, gizT=0; const KY=new Set(), im=document.createElement('div'); im.className='tusim'; document.body.append(im); const bosta=()=>!pickK&&!moving&&!sel, gizle=()=>{ if(!im.classList.contains('gor')) return; clearTimeout(gizT); im.classList.remove('gor'); if(bosta()&&!world.filming) world.look(camUp?'kur':'gez'); }, goz=()=>{ im.classList.add('gor'); clearTimeout(gizT); gizT=setTimeout(()=>bosta()?gizle():goz(),9000); }, imCiz=()=>{ if(!sec) return; if(G.ring(sec)>G.radius(S)) sec='0,0'; const p=world.screen(sec,.3); im.style.transform=`translate(${p.x}px,${p.y}px)`; };
function gezK(dx,dy){ wake(); const ilk=!im.classList.contains('gor'); sec??='0,0'; if(!ilk){ const A=world.screen(sec,0); let b=null, m=1e9; for(const k of G.cells(G.radius(S))){ if(k===sec) continue; const B=world.screen(k,0), x=B.x-A.x, y=(B.y-A.y)*1.35, u=x*dx+y*dy, v=Math.abs(x*dy-y*dx); if(u<6||v>u*1.75) continue; const q=u+v*1.1; if(q<m){ m=q; b=k; } } if(b) sec=b; } goz(); if(bosta()) world.look('kur'); imCiz(); if((pickK||moving)&&!S.b[sec]) preview(sec); else if(sel&&sel!==sec) clear(), goz(), world.look('kur'); }
function enterK(){ wake(); const p=$('panel'), g=!p.hidden&&p.querySelector('.go'); if(g&&(at||sel===sec||!im.classList.contains('gor'))){ if(g.disabled){ say('no'); toast('Malzemen henüz yetmiyor',1); } else g.click(); return; } if(!sec||!im.classList.contains('gor')) return gezK(0,0); goz(); if(pickK||moving){ if(!S.b[sec]) preview(sec); else say('no'); } else if(S.b[sec]){ if(sel===sec) return; say('tap'); inspect(sec); } else toast('Önce 1 ile 8 arasından bir bina seç'); }
const OK={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}, DGM={KeyB:'feed',KeyR:'rest',KeyS:'pet',KeyW:'wave',KeyG:'upg',KeyC:'camB',KeyY:'road'}, kamK=dt=>{ if(!KY.size) return; const v=k=>KY.has(k)?1:0, d=v('KeyQ')-v('KeyE'), z=v('-')-v('+'); if(d) world.turn(d*dt*240,0); if(z) world.zoom(Math.exp(z*dt*1.1)); };
addEventListener('keydown',e=>{ const k=e.code; if(!live||e.ctrlKey||e.metaKey||e.altKey) return; if(world.filming){ if(!e.repeat&&/^(Escape|Enter|NumpadEnter|Space)$/.test(k)){ e.preventDefault(); world.skip(); } return; } if(!$('modal').hidden){ if(k==='Escape'&&!e.repeat) [...$('mB').children].find(b=>/^(Oyuna dön|Köye dön|Kapat|Geri dön|Vazgeç|Anladım|Biraz daha düşün)/.test(b.firstChild.textContent))?.click(); return; }
  if(k==='KeyQ'||k==='KeyE'){ KY.add(k); return; } if(e.key==='+'||e.key==='-'){ KY.add(e.key); return; } if(OK[k]){ e.preventDefault(); gezK(...OK[k]); return; } if(k==='Enter'||k==='NumpadEnter'){ e.preventDefault(); if(!e.repeat) enterK(); return; } if(k==='Space') e.preventDefault(); if(e.repeat) return;
  if(k==='KeyM'||k==='KeyN'){ const q=k==='KeyM'?'muzik':'ses'; wake(); snd[q]=+!snd[q]; setOn(snd); keep('-ses2',JSON.stringify(snd)); toast((q==='muzik'?'Müzik ':'Efektler ')+(snd[q]?'açık':'kapalı')); return; } if(paused) return; const n='12345678'.indexOf(e.key);
  if(n>=0){ const b=$('dock').children[n]; if(b&&!b.hidden){ wake(); b.scrollIntoView({block:'nearest',inline:'nearest'}); choose(b.dataset.k); if(pickK&&im.classList.contains('gor')) goz(); } } else if(DGM[k]) $(DGM[k]).click(); else if(k==='KeyH'){ mult=3-mult; say('tap'); toast(mult===2?'Zaman iki kat hızlı akıyor':'Zaman normal hızda'); } else if(k==='KeyX'){ const b=sel&&$('panel').querySelector('[data-a=move]'); if(b) b.click(); else toast('Önce Enter ile bir bina seç'); } else if(k==='Backspace'||k==='Delete'){ const b=sel&&$('panel').querySelector('[data-a=del]'); if(b) b.click(); else toast('Önce Enter ile bir bina seç'); } else if(k==='Escape'){ if(!bosta()){ say('back'); clear(); gizle(); } else $('menuB').click(); } });
addEventListener('keyup',e=>{ KY.delete(e.code); KY.delete('+'); KY.delete('-'); }); addEventListener('blur',()=>KY.clear());
const TUS=tuslar({oyun:'sessizlik',ana:'.go',izin:()=>live&&!world.filming,gez:()=>$('modal').hidden?null:$('modal'),ac:()=>{ KY.clear(); durK=paused; paused=1; },kapat:()=>{ paused=durK; if(tusM){ tusM=0; menu(); } else flush(); },dugme:[['#menuB','beforebegin','sq fareli','']],renk:{zemin:'#0e333d',yazi:'#eefaf7',vurgu:'#5ff2dc',vyazi:'#06262b',cizgi:'#8fd8d22b',soluk:'#a5c6c6',tus:'#eefaf7',tusyazi:'#0b2a33',tusalt:'#9fbdbd',yuvar:'22px',bboy:'28px',imlec:'#5ff2dc'},grup:[
 ['Köyü kur',['1-8','Bina seç'],['Sol Sağ Yukarı Aşağı','Kareler arasında gez'],['Enter|tıkla','Kur, binayı seç, yükselt'],['X','Seçtiğin binayı taşı'],['Sil','Seçtiğin binayı yık']],
 ['Kamera',['Q E|sürükle','Çevir'],['+ -|tekerlek','Yaklaş, uzaklaş'],['C','Kamera açısını değiştir']],
 ['Ada',['B','Besle'],['R','Dinlendir, kaldır'],['S','Sev'],['W','Işık dalgası yolla'],['G','Ada’yı geliştir'],['Y','Yolculuk ve kulenin istekleri']],
 ['Genel',['Enter','Pencerede seç, devam et'],['Esc','Vazgeç, menüyü aç, sahneyi geç'],['H','Zamanı hızlandır, yavaşlat'],['M','Müziği aç, kapat'],['N','Efektleri aç, kapat'],['T','Bu kataloğu aç, kapat']]]});

// ---- Göstergeler ----
$('res').innerHTML=['o','t','y','e','p'].map(k=>`<div id="r-${k}" title="${G.NAMES[k]||'köylü'}">${ic('i-'+k)}<span><b></b><small></small></span></div>`).join('');
$('beast').innerHTML=[['sat','Tokluk','#8fd05a'],['en','Dinçlik','#5cc4ff'],['tr','Güven','#ff7a5a']].map(([k,n,col])=>`<div id="m-${k}" role="img" aria-label="${n}" title="${n}">${ic('i-'+k)}<u><i style="background:${col}"></i></u></div>`).join('');
const put=(e,t)=>{ if(e.textContent!==t) e.textContent=t; }, cls=(e,c)=>{ if(e.className!==c) e.className=c; }, dots=[...document.querySelectorAll('.m')]; let wonT=0, aimK=null;
function draw(){
  const r=G.rates(S), w=G.work(S), C=G.chap(S), pop=Math.floor(S.pop); let full=false;
  for(const k of ['o','t','y','e']){ const e=$('r-'+k), m=Math.round(r[k]*60), f=S.res[k]>=(k==='e'?G.storeE(S):G.store(S)); put(e.querySelector('b'),String(Math.floor(S.res[k]))); const s=e.querySelector('small'); put(s,f?'dolu':(m>0?'+':m<0?'−':'')+Math.abs(m)); cls(s,m<0?'neg':''); cls(e,f?'full':''); full||=f; }
  put($('r-p').querySelector('b'),`${pop}/${G.cap(S)}`); const ps=$('r-p').querySelector('small'); put(ps,w.need>pop?`${w.need-pop} eksik`:`${w.free} boş`); cls(ps,w.need>pop?'neg':'');
  for(const k of ['sat','en','tr']){ const e=$('m-'+k); e.querySelector('i').style.width=S[k]+'%'; cls(e,S[k]<25?'low':''); }
  const p=Math.min(1,S.dist/C.L), g=S.end?0:Math.max(0,p-S.gap/C.L), near=!S.end&&!S.at&&S.gap<90; $('done').style.width=$('ada').style.left=p*100+'%'; $('gray').style.width=g*100+'%'; dots.forEach((d,i)=>cls(d,'m'+(S.end||S.mem>S.ch*3+i?' got':''))); cls($('tow'),S.at&&G.ready(S)?'on':''); cls($('road'),near?'near':'');
  put($('rL'),S.end?C.ad:near?`Sessizlik ${Math.ceil(S.gap)} m arkada`:C.kule); put($('rR'),S.end?`${Math.ceil(C.L-S.dist)} m`:S.at?'Kuledesiniz':`${Math.ceil(C.L-S.dist)} m kaldı`);
  if(performance.now()>wonT){ const a=G.aim(S); put($('gT'),a.ad); put($('gH'),a.ip); cls($('goal'),a.go?'go':''); }
  for(const k in G.TYPES){ const b=$('d-'+k), c=G.cost(S,k), T0=G.TYPES[k]; b.hidden=T0.ch>S.ch; cls(b,(pickK===k?'on ':'')+(G.can(S,c)?'':'poor ')+((T0.ch&&!S.seen[k])||k===aimK?'new':'')); const id=c.o+'/'+c.t; if(b.dataset.c!==id){ b.dataset.c=id; b.lastChild.innerHTML=costH(c); } }
  { const k=!S.end&&!S.at&&['vinc','tarla','gunes',,,'fener','ev'][S.goal]; if(k){ if(aimK!==k){ const D=$('dock'), b=$('d-'+k); D.scrollLeft=b.offsetLeft-D.offsetLeft-D.clientWidth/2+b.offsetWidth/2; } } aimK=k; }
  const sm=i=>$(i).querySelector('small'); put(sm('feed'),'12 yemek'); put($('rest').querySelector('span'),S.rest?'Kaldır':'Dinlen'); put(sm('rest'),`%${Math.round(S.en)}`); put(sm('pet'),S.petT>0?Math.ceil(S.petT)+' sn':'güven'); put(sm('wave'),G.WAVE+' kıv.');
  const upN=Object.keys(G.UPS).filter(u=>{ const c=G.upCost(S,u); return c&&G.can(S,c); }).length; put(sm('upg'),upN?`${upN} hazır`:'güçler'); cls($('upg'),upN?'hint':''); cls($('feed'),S.res.y<12?'off':S.sat<35?'hint':''); cls($('rest'),S.en<20&&!S.rest?'hint':''); cls($('pet'),S.petT>0?'off':S.tr<30?'hint':''); cls($('wave'),S.res.e<G.WAVE||S.end?'off':near?'hint':'');
  const go=$('panel').querySelector('[data-a=up],[data-a=put]'); if(go&&!$('panel').hidden){ const b=S.b[sel]; go.disabled=!G.can(S,go.dataset.a==='put'?G.cost(S,pickK):b?G.cost(S,b.k,b.l+1):{o:1e9,t:0}); }
  $('veil').style.opacity=S.end||S.at?0:Math.max(0,Math.min(.9,(95-S.gap)/80));
  { const a=Math.sin(world.az), b=Math.cos(world.az); $('gr').setAttribute('transform',`matrix(${a} ${b} ${-b} ${a} 0 0)`); }
  const t=G.tilt(S), q=41/18, bad=t.m>G.DANGER, P=at?G.tilt(S,{at,...(moving?S.b[moving]:{k:pickK,l:1})},moving):null; $('gd').setAttribute('cx',t.x*q); $('gd').setAttribute('cy',t.z*q); $('gd').setAttribute('fill',bad?'#ff7a5a':'#fff'); $('gp').style.display=$('gl').style.display=P?'':'none';
  if(P){ $('gp').setAttribute('cx',P.x*q); $('gp').setAttribute('cy',P.z*q); for(const [a,v] of [['x1',t.x],['y1',t.z],['x2',P.x],['y2',P.z]]) $('gl').setAttribute(a,v*q); }
  cls($('bal'),bad?'bad':''); put($('balT'),bad?`Kayıyor! ${Math.max(0,Math.ceil(12-S.slideT))}`:S.storm>0?`Rüzgâr ${Math.ceil(S.storm)} sn`:t.m<3?'Dengede':`${Math.round(t.m)}° yatık`); return full;
}
function happen(e){ const lamp=Object.values(S.b).some(b=>b.k==='fener')||S.up.isik>0;
  if(e.t==='gorev'){ $('gT').textContent='Tamam: '+e.g.ad; $('gH').textContent='Ödül: '+Object.entries(e.g.od).map(([k,n])=>`${n} ${G.NAMES[k]}`).join(', '); $('goal').className='won'; wonT=performance.now()+2600; say('gorev'); save(); }
  if(e.t==='olay'){ const o=G.EVENTS[e.i], can=x=>!x[3]||x[3](S); clear(); say('olay'); const go=y=>()=>{ G.choose(S,e.i,y); draw(); }; ask({t:o.ad,p:o.yazi},[[o.a[0],o.a[1],go(true),1,!can(o.a)],[o.b[0],o.b[1],go(false),0,!can(o.b)],...(can(o.a)||can(o.b)?[]:[['Yola devam et','']])]); }
  if(e.t==='ani'){ const m=T.MEMORY[e.i]; clear(); say('ani'); ask({w:m[0],t:m[1],p:m[2]},[['Devam','',null,1]]); }
  if(e.t==='gece'){ say('gece'); toast(lamp?'Hava karardı, köy ışıdı':'Hava karardı. Fener olmadan Ada korkar',!lamp); } if(e.t==='sabah'){ say('sabah'); toast('Gün doğdu'); }
  if(e.t==='yoruldu'){ say('dinlen'); toast('Ada çok yoruldu ve çöktü',1); } if(e.t==='kalkti'){ say('kalk'); toast('Ada dinlendi'); } if(e.t==='kustu'){ say('no'); toast('Ada küstü ve durdu. Besle ve sev',1); }
  if(e.t==='gitti'){ say('gitti'); toast('Yemek yok, bir köylü ayrıldı',1); } if(e.t==='geldi') say('geldi');
  if(e.t==='yakin'){ say('yakin'); toast(S.res.e>=G.WAVE?'Sessizlik yetişiyor! Dalga ile geri it':'Sessizlik yetişiyor! Ada’yı hızlandır',1); }
  if(e.t==='yakaladi'){ clear(); say('yakaladi'); world.caught(); ask({w:'M',t:'Sessizlik bizi yakaladı',p:'Bir an her şey griydi. Ada son gücüyle silkinip çıktı, ama ambarın %30’u ve güveninin bir kısmı içeride kaldı.\n\nDengeyi koru, dinlenmeyi güvenli bir anda yap ve kıvılcımını Dalga için sakla.'},[['Yola devam','',null,1]]); save(); }
  if(e.t==='kaydi'||e.t==='dustu'){ if(moving||sel||at) clear(); world.moved(e); say(e.t==='kaydi'?'kay':'dus'); toast(G.TYPES[e.k].ad+(e.t==='kaydi'?' aşağı kaydı! Karşı tarafa ağırlık koy':' kabuktan düştü! Dengeyi düzelt'),1); save(); }
  if(e.t==='buyudu'){ clear(); world.sync(S); world.look('kur'); say('buyu'); ask({w:'A',t:'Kabuk büyüdü',p:'Ada sana güveniyor. Sırtında 18 yeni kare açıldı, artık çok daha fazla yük taşıyor.'},[['Harika','',()=>world.look(camUp?'kur':'gez'),1]]); save(); }
  if(e.t==='vardi'){ say('vardi'); const C=G.chap(S); cine(6,C.ad,C.kule,()=>G.ready(S)?0:ask({w:'K',t:'Kule uyuyor',p:'Uyandırmak için hâlâ eksiğimiz var:\n'+G.needs(S).filter(x=>!x.ok).map(x=>`${x.ip} (${x.now}/${x.of})`).join('\n')+'\n\nSessizlik kulenin dibine sokulamaz. Burada güvendeyiz.'},[['Hazırlanalım','',null,1]])); save(1); }
  if(e.t==='bolum'){ world.sync(S); opening(); }
}

// ---- Döngü ----
let last=0, uiT=0, saveT=0, wasFull=false;
function loop(t){ requestAnimationFrame(loop); const real=(t-last)/1000||0, dt=Math.min(.06,real); last=t; if(document.hidden) return; const on=!paused&&!world.filming;
  if(on){ played+=dt; for(let i=0;i<mult&&!paused&&!world.filming;i++) for(const e of G.step(S,dt)) happen(e); }
  kamK(Math.min(.05,real)); world.frame(S,dt*(on?mult:1),on,Math.min(.25,real)); imCiz(); uiT-=dt; if(uiT<0){ uiT=.15; const f=draw(); if(f&&!wasFull) say('dolu'); wasFull=f; }
  const v=on?G.speed(S):0; tick({b:S.ch%3,dark:G.night(S),danger:S.end||S.at?0:Math.max(0,Math.min(1,(110-S.gap)/95)),move:v>.3?1:0,storm:Math.min(1,S.storm/3),turb:Object.values(S.b).filter(b=>b.k==='degirmen').length,crane:Object.values(S.b).some(b=>b.k==='vinc'),at:S.at,end:S.end}); saveT+=dt; if(saveT>5){ saveT=0; save(); } }
addEventListener('visibilitychange',()=>{ if(document.hidden){ save(1); sleep(); } else { last=performance.now(); if(live) wake(); } });
addEventListener('pagehide',()=>save(1));

async function start(hot){
  try{ snd={...snd,...JSON.parse(localStorage.getItem(KEY+'-ses2')||(localStorage.getItem(KEY+'-ses')==='0'?'{"muzik":0,"ses":0}':'{}'))}; gfx=localStorage.getItem(KEY+'-grafik')||'oto'; }catch{} setOn(snd);
  const l=readLocal(), h=ok(hot)?hot:null, old=h&&(!l||h.savedAt>=l.savedAt)?h:l, v1=old?.v===1; S=old?G.load(old):G.fresh();
  try{ const W=await import('./world.js'); world=W.createWorld($('c'),gfx); }catch(e){ console.error(e); $('loadT').textContent='3D görüntü açılamadı. Sayfayı yenile ya da başka bir tarayıcıda dene.'; return; }
  world.onstep=(b,p)=>say('adim',b,p); const gone=old?.savedAt?(Date.now()-old.savedAt)/1000:0, got=gone>120&&!v1?G.away(S,gone):null;
  world.sync(S,!!old); live=true; draw(); requestAnimationFrame(t=>{ last=t; loop(t); setTimeout(()=>{ $('load').className='off'; TUS.ipucu(10); },60); });
  if(!old||v1) intro(); else if(got&&Object.values(got).some(x=>x)) ask({t:'Yeniden hoş geldin',p:`Sen yokken köylüler çalıştı: ${['o','t','y','e'].filter(k=>got[k]).map(k=>`${got[k]} ${G.NAMES[k]}`).join(', ')}.`},[['Köye dön','',null,1]]); else resume();
  window.claude?.hot?.snapshot?.(()=>{ S.savedAt=Date.now(); return S; }); window.sirtkoy={get S(){return S;},world,G,clear}; connect(old?.savedAt||0);
}
if(window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
