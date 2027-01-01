// Yarık Deniz'in hikâyesi: yedi bölüm, her bölümün yarıştan önce ve sonra birer kısa sahnesi. Yarışın içine karışmaz, her sahne "Atla" ile geçilir.
import {$} from './arayuz.js'; import {ARABA} from './arabalar.js'; import {OA} from './oyunadi.js';
const G='g'; // gece
// satır: [kim, söz, resim, olay, gece]  kim boşsa anlatan
export const B=[
{ad:'Deniz nefesini tuttu',yer:'Liman',res:'1a',nk:'Martı',n:62,once:[
 ['','Deniz salı sabahı ikiye ayrıldı. Gürültü olmadı. Kimse ıslanmadı.','1a'],
 ['','Çarşamba bilim insanları geldi. Perşembe balıkçılar. Cuma günü ralliciler.','1b'],
 ['meltem','Yol dümdüz denizin dibine iniyor! Buna bakıp da araba sürmeyen insan mıdır?'],
 ['fener','Burası fener. Yarışacaksanız telsizi açık tutun.','fener'],
 ['fener','Kırk yıldır bu denizi dinlerim. Fırtınada da konuşur, uykusunda da. Üç gündür tek kelime etmiyor.'],
 ['fener','Susan denizden korkarım. Bir yarış çıkar, sonra bana ne duyduğunu anlat.']],
sonra:[
 ['fener','Geldin mi? Telsizin açık kalmış, bütün yarışı dinledim.','fener'],
 ['fener','Motorunun altında başka bir ses vardı. İncecik. Sen hızlandıkça kayboldu, yavaşlayınca geri geldi.'],
 ['meltem','Rüzgârdır o.'],
 ['fener','İki yanın sudan duvar. Rüzgâr nereden girecek?'],
 ['','Martı o sesi mırıldanmayı denedi. Seyir defterine ilk nota böyle yazıldı.','1a','nota']]},
{ad:'Küçük bir soru',yer:'Yosun ormanı',res:'2b',nk:'İnci',n:66,once:[
 ['yildiz','Merhaba, ben İnci. Deniz sesi biriktiririm. Karidesin çıtırtısı var bende, mercanın gerinmesi var.','2a'],
 ['yildiz','O ince sesi dün gece ben de kaydettim. Yavaşlatıp dinledim.'],
 ['yildiz','Balinaların iki sözü vardır. Biri “buradayım” demektir. Öteki “neredesin”.','4b'],
 ['yildiz','Bu ikincisi. Aynı soru, altı nota, günlerdir hiç durmadan.'],
 ['fener','Kim soruyor?','fener'],
 ['yildiz','Ses çok ince. Küçük biri. Yosunlara mikrofon astım, yarıştan sonra toplayacağım.','2b']],
sonra:[
 ['yildiz','Mikrofonu aldım! Soru bu sefer daha yakından geliyor.','2b','ince'],
 ['yildiz','Bir şey daha var. Çok uzakta, çok kalın bir ses. O da aynı soruyu soruyor.',null,'balina'],
 ['meltem','İkisi de “neredesin” diyorsa neden birbirlerini bulamıyorlar?'],
 ['yildiz','Bilmiyorum. Sanki aralarında bir şey var.',null,'nota']]},
{ad:'Müjgân',yer:'Batık gemi',res:'3a',nk:'Kaptan',n:69,once:[
 ['poyraz','Kaptan konuşuyor. Batık geminin adı Müjgân. Kırk yıl önce, bir kış gecesi battı.','3a'],
 ['poyraz','İçinde on bir kişi vardı. On biri de sabah kumsalda uyandı. Nasıl olduğunu soran olmadı.'],
 ['fener','Soran oldu. Cevabı beğenen olmadı.','fener'],
 ['poyraz','Geminin defteri hâlâ kamarada. Bugün içinden geçerken alacağım. Arkamdan çok yaklaşma.','3a']],
sonra:[
 ['poyraz','Defter bende. Son sayfa ıslanmış ama okunuyor.','defter'],
 ['poyraz','“Saat 03.10. Su alıyoruz. Altımızda büyük bir şey var. Bizi kıyıya itiyor.”'],
 ['poyraz','Altına çocuk yazısıyla bir satır eklenmiş. “Bu balinaya Müjgân adını verdim. Gemiden daha çok hak etti.”'],
 ['poyraz','Fener, bu çocuğun kim olduğunu biliyor musun?'],
 ['fener','Dokuz yaşındaydım. Kalemi kaptanın cebinden aldım.','fener',null,G],
 ['fener','O günden beri her gece ışığı yakarım. Gemiler için sanıyorlar.',null,'nota',G]]},
{ad:'Üç kısa, üç uzun',yer:'Karanlık çukur',res:'4a',nk:'Fırtına',n:71,once:[
 ['karayel','Fırtına. Kısa keseceğim. Çukurdaki denizanaları rastgele yanmıyor.','4a'],
 ['karayel','Saydım. Üç kısa, üç uzun. Sonra bekliyorlar.'],
 ['yildiz','Yavrunun sorusu da öyle. Üç kısa, üç uzun!',null,'ince'],
 ['karayel','O zaman ışıklar onu tekrarlıyor. Yakında bir yerde. Farları kapatıp bakacağım.'],
 ['fener','Farsız yarışılmaz.'],
 ['karayel','Yarışmıyorum. Arıyorum.']],
sonra:[
 ['karayel','Buldum. Tünelden çıkarken üstümden bir gölge geçti.','4b'],
 ['karayel','Küçük biri demiştiniz.'],
 ['yildiz','Evet?'],
 ['karayel','Küçüğü otobüs kadar.'],
 ['yildiz','Bir balina yavrusu! Kalın ses de annesi. Bütün deniz susmuş ki birbirlerini duysunlar.'],
 ['fener','Deniz sustuysa aradaki gürültü kimin?','fener','nota',G]]},
{ad:'Duvardaki resim',yer:'Batık şehir',res:'duvar',nk:'Çapa',n:69,once:[
 ['boran','Çapa. Az konuşurum.','5a'],
 ['boran','Batık şehirde eski bir duvar resmi var. Herkes önünden üçüncü viteste geçiyor.'],
 ['boran','Deniz ortadan açılmış. İnsanlar dibinde duruyor, elleri ağızlarında.','duvar'],
 ['meltem','Esniyorlar mı?'],
 ['boran','Yarıştan sonra döneceğim. Altındaki yazıyı temizleyeceğim.']],
sonra:[
 ['boran','Yazı çıktı. Okuyorum.','duvar'],
 ['boran','“Deniz nefesini tutarsa sen de tut. Birini dinliyordur.”'],
 ['yildiz','Kayıtlara yeniden baktım. Yavrunun sesini örten gürültüyü buldum.','5a'],
 ['yildiz','Altı motor. Her gün, aynı saatlerde.'],
 ['meltem','Biziz.'],
 ['fener','Herkes kontağı kapatsın. Yarış bitti.','fener','nota',G]]},
{ad:'Altı motor, altı nota',yer:'Ayna düzlüğü',res:'6a',nk:'Dalga',n:64,once:[
 ['','O gece hiçbir motor çalışmadı. Yavru sordu. Annesi sordu. Sesleri birbirine yetmedi.','fener','ince',G],
 ['lodos','Dalga burada. Uyuyamadım, hesap yaptım. Motor dediğin de ses çıkarır. Doğru devirde tek bir nota tutar.','6a'],
 ['lodos','Altı arabayız. Soruda altı nota var.'],
 ['fener','Yine gürültü edeceksiniz yani.'],
 ['lodos','Bu sefer şarkı söyleyeceğiz. Herkes bir nota, denizin iki ucundan duyulacak kadar.'],
 ['lodos','Yalnız notalar tam gazda doğru çıkıyor. Çok üzgünüm, yine yarışmamız gerekiyor.']],
sonra:[
 ['yildiz','Altısını da kaydettim. Sırayla çalıyorum. Kimse konuşmasın.','6a','sarki'],
 ['yildiz','Duydunuz mu?'],
 ['','Önce hiçbir şey olmadı. Sonra çok uzaktan, kumu titreten bir ses geldi.','1a','balina'],
 ['fener','Ben bu sesi tanıyorum.','fener',null,G],
 ['fener','Kırk yıl oldu Müjgân. Nerede kaldın?',null,'nota',G]]},
{ad:'Buradayım',yer:'Balina geçidi',res:'7b',nk:'Müjgân',n:50,once:[
 ['','Deniz yoruldu. Su duvarlarının tepesi titriyor. Bir yarış daha dayanır, belki bir buçuk.','1a'],
 ['poyraz','Kaptan hazır.','7a'],['yildiz','İnci hazır.'],['karayel','Fırtına hazır. Farlar açık.'],['boran','Çapa.'],['lodos','Dalga hazır. Devrinizi bozmayın!'],['meltem','Martı çok hazır!'],
 ['fener','Şarkıyı denizin bir ucundan öbür ucuna siz taşıyacaksınız. Müjgân sesin peşinden gelecek.','fener'],
 ['fener','Yolun sonunda küçüğü bekliyor. Haydi çocuğum, sür.']],
sonra:[
 ['','Yosun ormanının çıkışında bir gölge su duvarından fırladı, yolun üstünden öbür duvara geçti. Hemen ardından bir küçüğü.','7b','balina'],
 ['yildiz','Soru kesildi. İkisi de artık öteki sözü söylüyor.'],
 ['meltem','Hangi sözü?'],
 ['yildiz','“Buradayım.”'],
 ['fener','Kırk yıl önceki bir çocuğu hatırlar mı dersiniz?','fener'],
 ['poyraz','Dışarı bak.','7c'],
 ['fener','Işığı yaktım. Üç kısa, üç uzun. Karşılık verdi.',null,'nota'],
 ['','Deniz nefesini bıraktı. Ama yolu kapatmadı. Nedenini kimse bilmiyor.','1a'],
 ['fener','Ben biliyorum. Şarkıyı beğendi. Yarın yine söyleyin.','7c','son']]}];
const ADI={...OA.sur,fener:'Fener'},SURE=[.30,.30,.30,.62,.62,.95,1.9],yol=k=>`deniz/h-${k}.avif`;
export function kurHikaye({AY,yaz,O,ses}){
  const sakin=matchMedia('(prefers-reduced-motion:reduce)').matches; AY.hb=Math.min(7,AY.hb||0);
  const yavru=()=>{ if(O.canli) O.canli.yavru=AY.hb>=7||(AY.hb===6&&AY.ho===7)?1:0; }; yavru();
  document.body.insertAdjacentHTML('beforeend',`<div id="hik" hidden role="dialog" aria-modal="true" aria-label="Hikâye"><div id="h_r"></div><i class="h_g"></i><canvas id="h_t" aria-hidden="true"></canvas><div id="h_b"><small></small><h2></h2></div><button class="dg" id="h_a">Atla</button><div id="h_n" aria-hidden="true"></div><div id="h_s"><i id="h_f"></i><div><p id="h_k"></p><p id="h_y" aria-live="polite"></p></div><canvas id="h_d" width="180" height="60" aria-hidden="true"></canvas><b id="h_i" aria-hidden="true"></b></div></div>
<div id="hdf" hidden role="dialog" aria-modal="true" aria-label="Seyir defteri"><div class="hdk"><header><h2>Seyir defteri</h2><p id="hd_p"></p><button class="dg" id="hd_x">Kapat</button></header><div id="hd_l"></div><footer><div id="hd_n" aria-hidden="true"></div><button class="dg" id="hd_c">Şarkıyı çal</button><button class="dg" id="hd_o"></button></footer></div></div>`);
  // ---- sesler: motor notası, yavrunun ince sorusu, annenin kalın sesi
  let cikis=null; const sesli=()=>{ const S=ses(); if(!S?.ac||!S.ana) return null; if(!cikis){ const ac=S.ac,d=ac.createDelay(1),g=ac.createGain(),f=ac.createBiquadFilter(),y=ac.createGain(); cikis=ac.createGain(); cikis.gain.value=.5; d.delayTime.value=.31; g.gain.value=.42; y.gain.value=.55; f.type='lowpass'; f.frequency.value=1500; cikis.connect(S.ana); cikis.connect(d); d.connect(f); f.connect(g); g.connect(d); f.connect(y); y.connect(S.ana); } return S; };
  const kis=v=>{ const S=sesli(); if(S) S.kur.gain.setTargetAtTime(v,S.ac.currentTime,.35); },hz=m=>440*2**((m-69)/12);
  function nota(m,t0,sn,tip){ const S=sesli(); if(!S) return; const ac=S.ac,t=ac.currentTime+t0,g=ac.createGain(),lp=ac.createBiquadFilter(),f=hz(m); lp.type='lowpass'; lp.frequency.value=tip==='motor'?f*4.5:tip==='kalin'?900:3200; g.gain.setValueAtTime(0,t); const v=tip==='kalin'?.62:tip==='motor'?.34:.30; g.gain.linearRampToValueAtTime(v,t+Math.min(.16,sn*.3)); g.gain.setValueAtTime(v,t+sn*.65); g.gain.linearRampToValueAtTime(0,t+sn+.12); g.connect(cikis); lp.connect(g); const L=tip==='motor'?[['sawtooth',1,.30],['triangle',.5,.5],['sine',1,.8]]:tip==='kalin'?[['sine',1,1],['triangle',2.003,.35],['sine',3.01,.16]]:[['sine',1,1],['triangle',2.002,.14]]; for(const [w,k,q] of L){ const o=ac.createOscillator(),a=ac.createGain(),vb=ac.createOscillator(),vg=ac.createGain(); o.type=w; a.gain.value=q; const b=f*k; o.frequency.setValueAtTime(b*(tip==='motor'?.55:.86),t); o.frequency.exponentialRampToValueAtTime(b,t+Math.min(.22,sn*.4)); if(tip!=='motor') o.frequency.exponentialRampToValueAtTime(b*.97,t+sn+.1); vb.frequency.value=tip==='motor'?17:5.2; vg.gain.value=b*(tip==='motor'?.010:.012); vb.connect(vg); vg.connect(o.frequency); o.connect(a); a.connect(lp); o.start(t); vb.start(t); o.stop(t+sn+.2); vb.stop(t+sn+.2); } }
  function sarki(n,tip,el){ let t=.15; for(let i=0;i<n;i++){ nota(B[i].n,t,SURE[i],i===6?'kalin':tip); if(i===6) nota(62,t+.5,1.7,'ince'); if(el){ const x=el.children[i],b=t; setTimeout(()=>{ x?.classList.remove('cal'); void x?.offsetWidth; x?.classList.add('cal'); },b*1000); } t+=SURE[i]+.07; } return t; }
  const tikir=()=>{ const S=sesli(); if(S) S._g?.(.05,'bandpass',1900,1300,2,.10,0,cikis); };
  const serit=(el,n)=>{ const Y={62:66,66:46,69:30,71:20,64:56,50:84}; el.innerHTML=B.map((b,i)=>`<i style="--y:${Y[b.n]}%" class="${i<n?'var':''}"><b></b><small>${i<n?b.nk:''}</small></i>`).join(''); };
  // ---- sahne (tam: ekran bütünüyle hikâyenin, arkadaki 3B çizim durur)
  const api={tam:false,acik:()=>!!acik};
  let acik=null; const kutu=$('hik');
  function sahne(no,hangi){ return new Promise(bitti=>{ const b=B[no],L=b[hangi]; let i=-1,yazi=0,tam='',hazirla=true,kare=0,res='',son=0; const Z=[],bek=(f,ms)=>Z.push(setTimeout(f,ms)); kis(.16); kutu.hidden=false; kutu.className=''; void kutu.offsetWidth; kutu.className='ac'; $('h_r').replaceChildren(); $('h_n').className=''; $('h_n').innerHTML=''; for(const q of L) if(q[2]) new Image().src=yol(q[2]);
    const resim=(k,g)=>{ const e=$('h_r'),es=e.lastElementChild; if(k&&k!==res){ res=k; const d=document.createElement('div'); d.className='h_p k'+(i&3); d.innerHTML=`<img alt="" src="${yol(k)}">${k==='fener'?'<u></u>':''}`; e.append(d); requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('v'))); if(es) bek(()=>es.remove(),1300); } e.lastElementChild?.classList.toggle('gece',g===G); };
    const h=$('h_b'); $('h_s').classList.remove('v'); h.children[0].textContent=hangi==='once'?`${no+1}. bölüm`:b.yer; h.children[1].textContent=b.ad; resim(L[0][2],L[0][4]);
    const baslikla=hangi==='once'; h.className=baslikla?'v':''; if(baslikla) bek(()=>ilerle(),sakin?1500:2700); else hazirla=false;
    // telsiz dalgası ve havada süzülen tanecikler
    const D=$('h_d').getContext('2d'),T=$('h_t'),X=T.getContext('2d'),P=sakin?[]:Array.from({length:34},()=>[Math.random(),Math.random(),.4+Math.random()*1.6,Math.random()*6.3]); T.width=innerWidth/2; T.height=innerHeight/2; const ciz=t=>{ kare=requestAnimationFrame(ciz); if(t-son<30) return; son=t; const k=yazi<tam.length&&L[i]?.[0]?1:.12; D.clearRect(0,0,180,60); D.strokeStyle='#ff8a63'; D.lineWidth=3; D.lineJoin='round'; D.beginPath(); for(let x=0;x<=180;x+=6){ const z=Math.sin(x/180*Math.PI),y=30+z*k*(sakin?4:22)*Math.sin(x*.21+t*.017)*Math.sin(x*.083-t*.009); x?D.lineTo(x,y):D.moveTo(x,y); } D.stroke(); X.clearRect(0,0,T.width,T.height); for(const p of P){ const y=(p[1]-t*.000012*p[2]+9)%1,x=p[0]+.012*Math.sin(t*.0005+p[3]); X.globalAlpha=.20+.18*Math.sin(t*.001+p[3]); X.fillStyle='#dffaff'; X.beginPath(); X.arc(x*T.width,y*T.height,p[2]*.8,0,7); X.fill(); } if(yazi<tam.length){ yazi=Math.min(tam.length,yazi+(sakin?999:1.35)); $('h_y').textContent=tam.slice(0,Math.floor(yazi)); if(yazi>=tam.length) $('h_s').classList.add('tm'); } }; kare=requestAnimationFrame(ciz);
    const olay=o=>{ if(o==='ince') sarki(6,'ince'); else if(o==='balina'){ [[45,0,1.3],[50,1.2,1.5],[47,2.6,1.9]].forEach(([m,t,s])=>nota(m,t,s,'kalin')); } else if(o==='sarki'){ serit($('h_n'),6); $('h_n').className='v'; sarki(6,'motor',$('h_n')); } else if(o==='nota'||o==='son'){ const n=o==='son'?7:no+1; serit($('h_n'),n); $('h_n').className='v'; bek(()=>{ if(o==='son'||no===6) sarki(7,'motor',$('h_n')); else { const x=$('h_n').children[no]; x.classList.add('cal'); nota(b.n,0,1.1,'motor'); } if(no===6) $('h_r').lastElementChild?.classList.add('isik'); },sakin?0:500); } };
    function ilerle(){ if(hazirla){ hazirla=false; h.className=''; i=-1; } else if(yazi<tam.length){ yazi=tam.length; $('h_y').textContent=tam; $('h_s').classList.add('tm'); return; } if(++i>=L.length) return kapat(); const [kim,soz,r,o,g]=L[i]; $('h_n').className=''; if(r||g!==L[i-1]?.[4]) resim(r,g); const s=$('h_s'); s.classList.add('v'); s.classList.remove('tm'); s.classList.toggle('anl',!kim); $('h_k').textContent=kim?ADI[kim]:''; const f=$('h_f'),a=ARABA.findIndex(q=>q.id===kim); f.className=kim==='fener'?'fn':''; f.style.setProperty('--x',a%3*50+'%'); f.style.setProperty('--y',(a/3|0)*100+'%'); tam=soz; yazi=0; $('h_y').textContent=''; if(kim) tikir(); if(o) olay(o); }
    function kapat(){ api.tam=false; cancelAnimationFrame(kare); Z.forEach(clearTimeout); acik=null; kis(1); kutu.classList.remove('ac'); const S=ses(); if(cikis&&S?.ac){ const c=cikis; cikis=null; c.gain.setTargetAtTime(0,S.ac.currentTime,.12); setTimeout(()=>c.disconnect(),900); } setTimeout(()=>{ if(!acik) kutu.hidden=true; bitti(); },sakin?0:260); }
    acik={ilerle,kapat}; bek(()=>{ api.tam=true; },320); if(!baslikla) ilerle(); $('h_a').focus({preventScroll:true}); }); }
  kutu.addEventListener('click',e=>{ if(e.target.id==='h_a') acik?.kapat(); else acik?.ilerle(); });
  addEventListener('keydown',e=>{ if(!$('hdf').hidden&&!acik){ if(e.key==='Escape'){ e.stopImmediatePropagation(); e.preventDefault(); defterKapat(); } else if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ') e.stopImmediatePropagation(); return; } if(!acik) return; e.stopImmediatePropagation(); e.preventDefault(); if(e.repeat) return; if(e.key==='Escape') acik.kapat(); else if([' ','Enter','ArrowRight'].includes(e.key)) acik.ilerle(); },true);
  // ---- akış
  const kapali=()=>!!AY.hk;
  async function once(){ if(kapali()) return; await sonra(); if(AY.hb<7&&AY.ho!==AY.hb+1){ await sahne(AY.hb,'once'); AY.ho=AY.hb+1; yaz(); } yavru(); }
  function bitti(){ if(!kapali()&&AY.hb<7&&AY.ho===AY.hb+1){ AY.hb++; AY.hs=AY.hb; yaz(); } $('snh')?.remove(); if(AY.hs&&!kapali()){ const d=document.createElement('button'); d.id='snh'; d.type='button'; d.className='dg ana'; d.textContent='Hikâyeye devam'; d.onclick=async()=>{ d.remove(); await sonra(); }; $('snu').querySelector('.dsr').prepend(d); } }
  async function sonra(){ if(!AY.hs) return; const n=AY.hs; $('snh')?.remove(); await sahne(n-1,'sonra'); AY.hs=0; yaz(); yavru(); dugme(); }
  Object.assign(api,{once,bitti,sonra,sahne,defter:()=>defter(),dugme:()=>dugme()});
  // ---- seyir defteri
  function defter(){ const n=AY.hb,g=k=>k<n||AY.ho===k+1; $('hd_p').textContent=n>=7?'Yedi nota da tamam':n?`${n} / 7 nota toplandı`:'Her bölümden bir nota kalır'; $('hd_l').replaceChildren(...B.map((b,k)=>{ const e=document.createElement('button'); e.type='button'; e.className=g(k)?'':'kl'; e.disabled=!g(k); e.innerHTML=`<i${g(k)?` style="background-image:url(${yol(b.res)})"`:''}></i><small>${k+1}. bölüm</small><b>${g(k)?b.ad:k===n?'Sıradaki yarışta':'Kapalı'}</b>`; e.onclick=async()=>{ await sahne(k,'once'); if(k<n) await sahne(k,'sonra'); if(AY.hs===k+1){ AY.hs=0; yaz(); } e.focus(); }; return e; })); serit($('hd_n'),n); $('hd_c').hidden=!n; $('hd_o').textContent=kapali()?'Hikâyeyi aç':'Hikâyeyi kapat'; $('hdf').hidden=false; $('hd_x').focus(); }
  const defterKapat=()=>{ $('hdf').hidden=true; $('g_df')?.focus(); }; $('hd_x').onclick=defterKapat; $('hd_c').onclick=()=>sarki(AY.hb,'motor',$('hd_n')); $('hd_o').onclick=()=>{ AY.hk=AY.hk?0:1; yaz(); $('hd_o').textContent=kapali()?'Hikâyeyi aç':'Hikâyeyi kapat'; };
  function dugme(){ let d=$('g_df'); if(!d&&$('g_bas')){ d=document.createElement('button'); d.id='g_df'; d.type='button'; d.className='dg'; d.onclick=defter; $('g_bas').append(d); } if(d) d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6"/></svg>Seyir defteri <small>${AY.hb}/7</small>`; } dugme();
  return api; }
