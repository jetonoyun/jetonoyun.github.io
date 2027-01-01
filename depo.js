// Oyunların saklandığı yer: Supabase bağlıysa orası, değilse bu cihaz (IndexedDB). İkisi de aynı işlevleri verir.
import {ADRES,ANAHTAR} from './ayar.js';
export const uzak=!!(ADRES&&ANAHTAR);
export const oku=(k,d)=>{ try{ return JSON.parse(localStorage.getItem('jeton:'+k))??d; }catch(e){ return d; } }, yaz=(k,v)=>{ try{ localStorage.setItem('jeton:'+k,JSON.stringify(v)); return true; }catch(e){ return false; } };
export const sahipAnahtari=()=>oku('sahip',null);
const cagir=async(f,b={})=>{ let r; try{ r=await fetch(`${ADRES}/rest/v1/rpc/${f}`,{method:'POST',headers:{apikey:ANAHTAR,'Content-Type':'application/json'},body:JSON.stringify(b)}); }catch(e){ throw Error('İnternete ulaşılamadı. Bağlantını kontrol edip yeniden dene.'); } const j=await r.json().catch(()=>null); if(!r.ok) throw Error(j?.code==='P0001'?j.message:'Şu an olmadı. Biraz sonra yeniden dene.'); return j; };
const U={ liste:()=>cagir('oyun_liste'), kapak:id=>cagir('oyun_kapak',{p_id:id,p_anahtar:sahipAnahtari()}), al:id=>cagir('oyun_al',{p_id:id,p_anahtar:sahipAnahtari()}),
 gonder:o=>cagir('oyun_gonder',{p_ad:o.ad,p_yazar:o.yazar,p_aciklama:o.aciklama,p_html:o.html,p_kapak:o.kapak,p_anahtar:sahipAnahtari()}),
 say:(id,t)=>cagir('oyun_say',{p_id:id,p_tur:t}).catch(()=>{}), durum:(id,s)=>cagir('oyun_durum',{p_id:id,p_sil:s}), sil:(id,s)=>cagir('oyun_sil',{p_id:id,p_sil:s}), yonet:(a,is,id=null)=>cagir('oyun_yonet',{p_anahtar:a,p_is:is,p_id:id}) };
let vt=null; const ac=()=>vt||(vt=new Promise((ol,ret)=>{ const r=indexedDB.open('jeton',1); r.onupgradeneeded=()=>r.result.createObjectStore('oyun',{keyPath:'id'}); r.onsuccess=()=>ol(r.result); r.onerror=()=>ret(Error('Bu tarayıcı oyunu saklayamıyor. Gizli sekmedeysen normal sekmede aç.')); }));
const is=async(kip,f)=>{ const d=await ac(); return new Promise((ol,ret)=>{ const q=f(d.transaction('oyun',kip).objectStore('oyun')); q.onsuccess=()=>ol(q.result); q.onerror=()=>ret(Error('Oyun bu cihaza sığmadı.')); }); };
const Y={ liste:async()=>(await is('readonly',s=>s.getAll())).map(({html,kapak,...o})=>o).sort((a,b)=>b.tarih<a.tarih?-1:1), kapak:async id=>(await is('readonly',s=>s.get(id)))?.kapak, al:async id=>(await is('readonly',s=>s.get(id)))?.html,
 gonder:async o=>{ const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8); await is('readwrite',s=>s.put({...o,id,tarih:new Date().toISOString(),oynanma:0,begeni:0})); return {id,durum:'acik',sil:'yerel'}; },
 say:async(id,t)=>{ const o=await is('readonly',s=>s.get(id)); if(!o) return; if(t==='oyna') o.oynanma++; if(t==='begen') o.begeni++; await is('readwrite',s=>s.put(o)); }, durum:async()=>({durum:'acik'}), sil:async id=>{ await is('readwrite',s=>s.delete(id)); return true; }, yonet:async()=>[] };
// ---- üyelik ve fikir panosu (yalnızca internetteki sitede) ----
export const uye=()=>oku('uye',null);
const uj=()=>uye()?.jeton??null, gir=async p=>{ const r=await p; if(r?.hata) throw Error(r.hata); return r; }, ytk=()=>{ if(!uzak) throw Error('Bu bölüm yalnızca internetteki sitede çalışır.'); };
export const Uye={ kayit:async(ad,s)=>{ ytk(); const r=await gir(cagir('uye_kayit',{p_ad:ad,p_sifre:s})); yaz('uye',r); return r; }, giris:async(ad,s)=>{ ytk(); const r=await gir(cagir('uye_giris',{p_ad:ad,p_sifre:s})); yaz('uye',r); return r; },
 bak:async()=>{ if(!uzak||!uj()) return; const r=await cagir('uye_ben',{p_jeton:uj()}); if(!r) yaz('uye',null); }, cikis:async()=>{ const j=uj(); yaz('uye',null); if(j) await cagir('uye_cikis',{p_jeton:j}).catch(()=>{}); }, sifre:(e,y)=>gir(cagir('uye_sifre',{p_jeton:uj(),p_eski:e,p_yeni:y})), sil:async()=>{ await cagir('uye_sil',{p_jeton:uj()}); yaz('uye',null); } };
export const Fikir={ liste:async()=>uzak?cagir('fikir_liste',{p_jeton:uj()}):[], gonder:m=>{ ytk(); return cagir('fikir_gonder',{p_jeton:uj(),p_metin:m}); }, sil:id=>cagir('fikir_sil',{p_jeton:uj(),p_id:id}), bildir:id=>cagir('fikir_bildir',{p_id:id}), sahip:(a,is='liste',id=null)=>cagir('sahip_fikir',{p_anahtar:a,p_is:is,p_id:id}), uyeler:(a,is='liste',id=null)=>cagir('sahip_uye',{p_anahtar:a,p_is:is,p_id:id}) };
export const Skor={ liste:()=>cagir('skor_liste',{p_jeton:uj()}), gonder:s=>cagir('skor_gonder',{p_jeton:uj(),p_skor:s}), sahip:(a,is='liste',id=null,o=null)=>cagir('sahip_skor',{p_anahtar:a,p_is:is,p_id:id,p_oyun:o}) };
export const Depo=uzak?U:Y;
