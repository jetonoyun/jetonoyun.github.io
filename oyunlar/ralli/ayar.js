// Kendiliğinden görüntü ayarı: akıcılığı arar (60 kareye yakın) ama görüntüden bozmadan.
//  yum'dan yavaşsa yalnız gözle seçilmeyen pay kullanılır: fazladan çözünürlük bırakılır, en çok tab ölçeğine ve alt ayrıntısına inilir.
//  hd'den yavaşsa (54 karenin altı; akıcılık önce gelir) sırayla çözünürlük, uzaktaki ayrıntı, en son yine çözünürlük düşer.
//  Yer varsa çözünürlük yeniden yükselir, enc ölçeğine kadar. gk: ekran kartının kareyi bitirme süresi (sn, bilinmiyorsa 0). Kare hızını başka şey sınırlıyorsa (ekran 30 kare, işlemci) düşürmenin yararı yoktur, geri alır.
export class Ayar{
  constructor(O,boyut){ this.O=O; this.boyut=boyut; this.hd=.0186; this.yum=.0183; this.tab=.92; this.a1=.79; this.a2=.69; /* çözünürlük tabanları */ this.alt=.9; this.enc=1; this.gk=0; this.dgs=5; this.kapak=this.ky=this.once=this.yok=this.yo=this.yk=this.bek=this.deg=0; this.ara=12; this.eski=this.ye=null; this.sonArt=99; this.ort=0; this.sil(); }
  sil(){ this.os=this.on=this.iyi=this.tk=0; }
  koy(olcek,lod){ const O=this.O; if(lod!==(O.lk??1)) O.lod?.(lod); if(olcek!==O.olcek){ O.olcek=olcek; this.boyut(); } }
  // bir basamak: [çözünürlük, ayrıntı]; değişecek bir şey kalmadıysa aynısını döndürür
  dusur(o,s,l,yaris){ const h=this.hd,k=o>h*1.8?.80:o>h*1.25?.87:.92; if(s>1) return [Math.max(1,s*k),l]; const a=this.a1,b=this.a2; if(s>a+.01) return [Math.max(a,s*k),l]; if(yaris&&l>.84) return [s,Math.max(.83,l*.88)]; if(o>h*1.10&&s>b+.01) return [Math.max(b,s*k),l]; if(yaris&&o>h*1.2&&l>.71) return [s,Math.max(.70,l*.88)]; if(yaris&&o>h*1.3&&l>.56) return [s,Math.max(.55,l*.88)]; if(o>h*1.6&&s>.5) return [Math.max(.5,s*k),l]; return [s,l]; }
  yumusak(o,s,l,yaris){ const k=Math.min(.97,Math.max(.86,Math.sqrt(this.yum*.97/o))),e=s>1?1:this.tab; if(s>e) return [Math.max(e,s*k),l]; return [s,yaris&&l>this.alt?this.alt:l]; }
  adim(dt,yaris){ const O=this.O; this.sonArt+=dt; if(dt>.12){ if(++this.tk<8) return; } else this.tk=0; // tek tük takılmalar sayılmaz
    this.os+=dt; if(++this.on<40&&this.os<1.6) return; const o=this.os/this.on,s=O.olcek,l=O.lk??1,h=this.hd; this.os=this.on=0; if(yaris) this.ort=this.ort?this.ort*.7+o*.3:o; if(this.bek>0) this.bek--;
    if(this.kapak){ if(o>this.kapak*.8&&o<this.kapak*1.1) return; if(o>=this.kapak*1.1&&this.eski){ this.koy(...this.eski); this.eski=null; return; } this.kapak=0; if(o>=h) this.yok=1; } // tam ayar sığmadıysa önceki ayara dön ve orada kal
    const dus=s<this.tab-.005||yaris&&l<this.alt-.005,bol=Math.max(h*.70,this.yum*.965); // dus: görüntüden zaten ödün verilmiş
    if(o>h){ this.iyi=this.yo=0; if(this.sonArt<40){ this.dgs=Math.min(40,this.dgs*2); this.sonArt=99; }
      if(!this.deg){} else if(!this.yok&&o<.075&&this.once&&o>this.once*.95){ if(++this.ky>=5){ this.eski=[s,l]; this.kapak=o; this.ky=0; this.koy(1,1); return; } } else this.ky=0; // beş adım da yaramadı: hızı başka şey sınırlıyor, görüntü tam kalsın
      const q=this.dusur(o,s,l,yaris); this.deg=q[0]!==s||q[1]!==l; this.once=o; this.koy(...q); return; }
    this.once=this.ky=this.deg=0;
    if(o>(dus?bol:this.yum)){ this.iyi=0; if(this.sonArt<40){ this.dgs=Math.min(40,this.dgs*2); this.sonArt=99; } if(dus||this.bek>0) return;
      const q=this.yumusak(o,s,l,yaris),ayni=q[0]===s&&q[1]===l; if(!this.yo){ if(ayni) return; this.yo=o; this.ye=[s,l]; this.yk=0; } // yo: başlarkenki süre, ye: başlarkenki ayar
      else if(o>this.yo*.96&&(++this.yk>1||ayni)){ this.koy(...this.ye); this.yo=0; this.bek=this.ara; this.ara=Math.min(240,this.ara*2); return; } // yaramadı: geri al, bir süre dokunma
      if(!ayni) this.koy(...q); return; }
    this.yo=0; const yer=s<(yaris&&l>=1?this.enc:1)||l<1,bos=dus?o<bol:o<this.yum*.965&&!(this.gk>.0150);
    if(yer&&bos){ if(++this.iyi>=this.dgs){ this.iyi=0; this.sonArt=0; if(yaris&&l<1&&s>=this.a1-.02) this.koy(s,Math.min(1,l*1.12)); else if(s<1) this.koy(Math.min(1,s*1.07),l); else if(yaris&&l>=1) this.koy(Math.min(this.enc,s*1.07),l); } } else this.iyi=0; }
}
