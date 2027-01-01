// Önceden üretilmiş motor ve zemin döngülerini çalar. Bütün katmanlar aynı devirle sürülür, ateşlemeleri hep aynı anda: aradan geçiş duyulmaz. Ses sırasında hiçbir şey hesaplanmaz
import {motorDongu,zeminDongu,KAT,SR,ZEMIN,MOTORLAR} from './sesuret.js';
const kis=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{ const t=kis((x-a)/(b-a),0,1); return t*t*(3-2*t); };
// ses deposu: arka planda üretir; olmazsa ana iş parçacığında küçük lokmalarla
export class Depo{
  constructor(ac){ this.ac=ac; this.b={}; this.z={}; this.no=0; this.bek=new Map(); this.sira=Promise.resolve(); try{ const w=this.w=new Worker(new URL('sesuret.js',import.meta.url),{type:'module'}); w.onerror=()=>this._bozuk(); w.onmessage=e=>{ this.canli=1; const q=e.data; if(q.z){ this._z(q.z,q.k,q.d); return; } this.bek.get(q.no)?.(q.L); this.bek.delete(q.no); }; this.zam=setTimeout(()=>{ if(!this.canli) this._bozuk(); },6000); }catch{ this.w=null; } }
  _bozuk(){ if(!this.w) return; try{ this.w.terminate(); }catch{} this.w=null; const L=[...this.bek.values()]; this.bek.clear(); for(const f of L) f(null); if(this.zi&&!this.zt) this._zElle(); }
  _tam(d,kn=1){ const n=(kn===2?d[0]:d).length,b=this.ac.createBuffer(kn,n,SR); if(kn===2){ b.copyToChannel(d[0],0); b.copyToChannel(d[1],1); } else b.copyToChannel(d,0); return b; }
  // bir arabanın döngüleri: [devir][yük]
  motor(m){ if(!MOTORLAR.includes(m)) m='poyraz'; return this.b[m]??=this._motor(m); }
  async _motor(m){ const kat=KAT.flatMap(d=>[[d,0],[d,1]]); let L=null; if(this.w){ const no=++this.no; L=await new Promise(f=>{ this.bek.set(no,f); this.w.postMessage({m,no,kat}); }); } if(!L){ L=[]; await (this.sira=this.sira.then(async()=>{ for(const [d,y] of kat){ L.push(motorDongu(m,d,y)); await new Promise(f=>setTimeout(f,16)); } })); } return KAT.map((d,i)=>({devir:SR*120*L[i*2].ad/L[i*2].n,b:[this._tam(L[i*2].d),this._tam(L[i*2+1].d)]})); }
  _z(y,k,d){ (this.z[y]??=[])[k]=this._tam(d,2); if(Object.keys(this.z).length===ZEMIN.length) this.zt=1; }
  zemin(){ if(this.zi) return; this.zi=1; if(this.w) this.w.postMessage({z:1}); else this._zElle(); }
  async _zElle(){ for(const y of ZEMIN) for(const k of [0,1]) if(!this.z[y]?.[k]){ this._z(y,k,zeminDongu(y,k)); await new Promise(f=>setTimeout(f,30)); } }
}
// bir motor. sade: rakip (yalnız yüklü döngüler, daha az katman)
export class Motor{
  constructor(ac,depo,hedef,sade){ this.ac=ac; this.depo=depo; this.sade=sade; this.cik=ac.createBiquadFilter(); this.cik.type='lowpass'; this.cik.frequency.value=2600; this.cik.Q.value=.3; this.cik.connect(hedef); this.d=ac.createConstantSource(); this.d.offset.value=900; this.d.start(); this.L=[]; this.dv=900; this.yk=0; this.tip=null; }
  async sec(tip){ if(this.tip===tip) return; this.tip=tip; const B=await this.depo.motor(tip); if(this.tip!==tip) return; this._birak(); const ac=this.ac,t=ac.currentTime+.03; for(const [i,q] of B.entries()){ if(this.sade&&i===1) continue; const r=ac.createGain(); r.gain.value=1/q.devir; this.d.connect(r); const g=[]; for(const y of this.sade?[1]:[0,1]){ const s=ac.createBufferSource(),k=ac.createGain(); s.buffer=q.b[y]; s.loop=true; s.playbackRate.value=0; r.connect(s.playbackRate); k.gain.value=0; s.connect(k); k.connect(this.cik); s.start(t); g.push({s,k}); } this.L.push({l:Math.log(q.devir),r,g}); } this.kare(this.dv,this.yk,.02); }
  _birak(){ const t=this.ac.currentTime; for(const q of this.L){ for(const {s,k} of q.g){ k.gain.cancelScheduledValues(t); k.gain.setTargetAtTime(0,t,.015); s.stop(t+.1); s.onended=()=>{ s.disconnect(); k.disconnect(); }; } setTimeout(()=>{ try{ this.d.disconnect(q.r); }catch{} },200); } this.L=[]; }
  kare(dv,yk,ys=.035){ const t=this.ac.currentTime; dv=kis(dv,420,9000); this.dv=dv; this.yk+=(yk-this.yk)*.35; const y=kis(this.yk,0,1),x=Math.log(dv),L=this.L,n=L.length; this.d.offset.setTargetAtTime(dv,t,ys*.6); this.cik.frequency.setTargetAtTime(Math.min(5200,1100+1700*y+dv*.26),t,.05); for(let i=0;i<n;i++){ const a=i?kis((x-L[i-1].l)/(L[i].l-L[i-1].l),0,1):1,b=i<n-1?kis((L[i+1].l-x)/(L[i+1].l-L[i].l),0,1):1,w=Math.min(a,b); if(this.sade) this._k(L[i].g[0],w*(.55+.45*y),t,ys); else { this._k(L[i].g[0],w*(1-y),t,ys); this._k(L[i].g[1],w*y,t,ys); } } }
  _k(q,v,t,ys){ if(v===0&&q.v===0) return; q.v=v; q.k.gain.setTargetAtTime(v,t,ys); }
}
// zemin sesi: tekerlek altındaki yüzeyin yuvarlanma ve kayma döngüleri, ilk gerektiğinde kurulur
export class Zemin{
  constructor(ac,depo,hedef){ this.ac=ac; this.depo=depo; const f=this.f=ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=4600; f.Q.value=.3; f.connect(hedef); this.S={}; }
  kare(hz,kay,guc,W){ const t=this.ac.currentTime,r=kis(hz/34,0,1)**1.15*guc,k=sm(1.2,8.5,kay)*kis(hz/9,0,1)*guc; for(const y of ZEMIN){ const w=Math.sqrt(kis(W[y]||0,0,1)),v=[w*r*(1-.35*k),w*k*.9]; let s=this.S[y]; if(!s){ const b=this.depo.z[y]; if(!b?.[0]||!b[1]||v[0]+v[1]<.02) continue; s=this.S[y]=b.map(q=>{ const n=this.ac.createBufferSource(),g=this.ac.createGain(); n.buffer=q; n.loop=true; g.gain.value=0; n.connect(g); g.connect(this.f); n.start(t,Math.random()*q.duration); return {n,g,v:0}; }); } for(let i=0;i<2;i++){ if(v[i]<.002&&s[i].v===0) continue; s[i].v=v[i]<.002?0:v[i]; s[i].g.gain.setTargetAtTime(s[i].v,t,.07); s[i].n.playbackRate.setTargetAtTime(i?.86+Math.min(14,kay)*.018:.74+Math.min(50,hz)*.0085,t,.1); } } }
}
