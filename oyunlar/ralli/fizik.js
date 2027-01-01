// Dünya sorguları ve araç dinamiği. Çizimden bağımsız; Node'da da çalışır. Birimler SI.
// Araç yerel ekseni: +x sol, +y yukarı, +z ileri.
export const N=1536, O=768, G=9.81;
const sm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); }, kis=(x,a,b)=>x<a?a:x>b?b:x;
export const SU=10.0, GOLET=10.6, GOL=60.0;

export class Dunya{
  constructor(H,pist,bolge,bn){ this.H=H; this.B=bolge; this.bn=bn; const {n,L,v,k}=pist; this.n=n; this.L=L; this.ds=L/n;
    const al=j=>{ const a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=v[i*k+j]; return a; };
    [this.px,this.pz,this.py,this.pw,this.tx,this.tz,this.pk,this.pb,this.pgol,this.pisl,this.pcz,this.pkc]=[0,1,2,3,4,5,6,7,8,9,10,11].map(al);
    // köprü: s aralığı ve kaba kutu
    let en=1e9,e=0; for(let i=0;i<n;i++){ const q=(this.px[i]-456)**2+(this.pz[i]-287)**2; if(q<en){ en=q; e=i; } } e+=6; this.kop={i:e,i0:e-21,i1:e+21,x:this.px[e],z:this.pz[e]}; /* tabliye: kemerli taş köprü, 42 m */ this._n=[0,1,0]; }
  // B-spline yükseklik; istenirse eğim o[0]=dh/dx, o[1]=dh/dz
  ham(x,z,o){ const H=this.H; let fx=x+O,fz=z+O; fx=kis(fx,2,N-4); fz=kis(fz,2,N-4); const i=fx|0,j=fz|0,u=fx-i,v=fz-j,u2=u*u,u3=u2*u,v2=v*v,v3=v2*v,
      a0=(1-3*u+3*u2-u3)/6,a1=(3*u3-6*u2+4)/6,a2=(-3*u3+3*u2+3*u+1)/6,a3=u3/6, b0=(1-3*v+3*v2-v3)/6,b1=(3*v3-6*v2+4)/6,b2=(-3*v3+3*v2+3*v+1)/6,b3=v3/6; let p=(j-1)*N+i-1;
    const r0=H[p]*a0+H[p+1]*a1+H[p+2]*a2+H[p+3]*a3,q0=p; p+=N; const r1=H[p]*a0+H[p+1]*a1+H[p+2]*a2+H[p+3]*a3; p+=N; const r2=H[p]*a0+H[p+1]*a1+H[p+2]*a2+H[p+3]*a3; p+=N; const r3=H[p]*a0+H[p+1]*a1+H[p+2]*a2+H[p+3]*a3;
    if(o){ const d0=-(1-2*u+u2)/2,d1=(3*u2-4*u)/2,d2=(-3*u2+2*u+1)/2,d3=u2/2,e0=-(1-2*v+v2)/2,e1=(3*v2-4*v)/2,e2=(-3*v2+2*v+1)/2,e3=v2/2; let g=0,w; p=q0; for(let m=0;m<4;m++,p+=N){ w=m===0?b0:m===1?b1:m===2?b2:b3; g+=w*(H[p]*d0+H[p+1]*d1+H[p+2]*d2+H[p+3]*d3); } o[0]=g; o[1]=r0*e0+r1*e1+r2*e2+r3*e3; }
    return r0*b0+r1*b1+r2*b2+r3*b3; }
  yukseklik(x,z,o){ let h=this.ham(x,z,o); const k=this.kop; if(Math.abs(x-k.x)<25&&Math.abs(z-k.z)<25){ let en=1e9,e=-1; for(let i=k.i0-2;i<=k.i1+2;i++){ const q=(x-this.px[i])**2+(z-this.pz[i])**2; if(q<en){ en=q; e=i; } } if(e>k.i0-2&&e<k.i1+2){ const ex=x-this.px[e],ez=z-this.pz[e],al=ex*this.tx[e]+ez*this.tz[e],d=-ex*this.tz[e]+ez*this.tx[e]; if(Math.abs(d)<4.3){ const f=al/this.ds,i2=al>0?e+1:e-1,t=Math.min(1,Math.abs(f)),yk=this.py[e]*(1-t)+this.py[i2]*t; if(yk>h-.25){ h=yk; if(o){ const eg=(this.py[e+1]-this.py[e-1])/(2*this.ds); o[0]=eg*this.tx[e]; o[1]=eg*this.tz[e]; } } } } } return h; }
  // en yakın pist örneği (ipucu ile)
  yakin(x,z,ip=-1){ const n=this.n,X=this.px,Z=this.pz; let en=1e18,e=0; if(ip<0){ for(let i=0;i<n;i+=4){ const q=(x-X[i])**2+(z-Z[i])**2; if(q<en){ en=q; e=i; } } ip=e; en=1e18; } for(let k=-10;k<=10;k++){ const i=(ip+k+n)%n,q=(x-X[i])**2+(z-Z[i])**2; if(q<en){ en=q; e=i; } } return e; }
  konum(x,z,ip,o){ const i=this.yakin(x,z,ip),ex=x-this.px[i],ez=z-this.pz[i]; o.i=i; o.d=-ex*this.tz[i]+ez*this.tx[i]; o.s=(i*this.ds+ex*this.tx[i]+ez*this.tz[i]+this.L)%this.L; return o; }
  bol(x,z,k){ const m=this.bn,f=m/N,u=kis((x+O+.5)*f-.5,0,m-1.001),v=kis((z+O+.5)*f-.5,0,m-1.001),i=u|0,j=v|0,a=u-i,b=v-j,B=this.B,p=(j*m+i)*3+k; return ((B[p]*(1-a)+B[p+3]*a)*(1-b)+(B[p+m*3]*(1-a)+B[p+m*3+3]*a)*b)/255; }
  golde(x,z){ const ex=x-486,ez=z+296,a=Math.atan2(ez,ex); return Math.hypot(ex,ez)-(112+16*Math.sin(a*2+.6)+9*Math.sin(a*3+2)+7*Math.sin(a*5)); }
  // yüzey: sürtünme, kayma sertliği, direnç, yumuşak derinlik, su derinliği, tür
  yuzey(x,z,i,d,h,o){ const e=Math.abs(d)-this.pw[i],yol=1-sm(-.3,1.2,e),dis=sm(1.2,6,e),kar=this.bol(x,z,0),guz=this.bol(x,z,1),isl=this.bol(x,z,2); let su=0,mu,ap,dr,de,tur;
    if(x>-220&&z>170&&h<SU&&!(o.kopru)) su=SU-h; const asf=this.pisl[i]*yol; if(asf>.3&&h<GOLET) su=Math.max(su,GOLET-h);
    const buz=this.pgol[i]>.5&&x>300&&z<-160&&this.golde(x,z)<0;
    if(buz){ mu=.53; ap=.18; dr=.012; de=.025; tur='buz'; }
    else { // toprak
      mu=.85*yol+.76*(1-yol); ap=.19; dr=.022+.045*dis; de=.02+.03*guz+.03*dis; tur=guz>.45?'yaprak':'toprak'; mu-=.05*guz;
      if(asf>.02){ mu=mu*(1-asf)+1.03*asf; ap=ap*(1-asf)+.125*asf; dr=dr*(1-asf)+.013*asf; de*=1-asf; if(asf>.5) tur='asfalt'; }
      if(kar>.01){ const k=sm(.25,.75,kar); mu=mu*(1-k)+(.735*yol+.645*(1-yol))*k; ap=ap*(1-k)+.21*k; dr=dr*(1-k)+(.030*yol+.035*(1-yol)+.085*dis)*k; de=de*(1-k)+(.075*yol+.12*(1-yol)+.16*dis)*k; if(k>.5) tur='kar'; } }
    if(su>.004){ mu*=1-.16*sm(.004,.05,su); if(su>.08) tur='su'; }
    o.mu=mu; o.ap=ap; o.dr=dr; o.de=de; o.su=su; o.tur=tur; o.yol=yol; o.kar=kar; return o; }
}

// ---------------------------------------------------------------- arabalar
// zo/za ön-arka dingil, xo/xa yarım iz, R tekerlek; hw,hl yarım gövde; agh ağırlık merkezi yüksekliği (yerden)
const T0={cek:[.40,.60],oran:[13.6,9.2,6.9,5.45,4.45,3.75],ust:7200,yy:[[900,.50],[2000,.72],[3000,.95],[3800,1],[5000,.98],[6200,.90],[7000,.78],[7600,.6]],kal:.34,mk:1,kk:1,ca:.95,yt:.35,tg:.3,yol:.26,f:1.75,kc:.32,fren:1.05};
export const TIP={
 poyraz:{...T0,m:1290,guc:220e3,tork:430,zo:1.29,za:-1.27,xo:.865,xa:.865,Ro:.335,Ra:.335,hw:.93,hl:2.02,agh:.52,mk:1.0,kk:1.02,ca:.95,yt:.5,yol:.27,f:1.5,vm:178},
 lodos:{...T0,m:1210,guc:218e3,tork:385,zo:1.27,za:-1.24,xo:.835,xa:.835,Ro:.325,Ra:.325,hw:.90,hl:2.08,agh:.52,cek:[0.18,.82],mk:1.01,kk:.99,ca:1.0,yt:.4,yol:.24,f:1.6,vm:184},
 karayel:{...T0,m:1880,guc:228e3,tork:560,zo:1.58,za:-1.50,xo:.93,xa:.93,Ro:.44,Ra:.44,hw:1.04,hl:2.42,agh:.74,cek:[.42,.58],oran:[16.2,11.2,8.5,6.7,5.4,4.5],ust:5600,yy:[[800,.62],[1500,.88],[2200,1],[3400,1],[4400,.93],[5200,.82],[6000,.6]],mk:.955,kk:1.035,ca:1.45,yt:.15,tg:.2,yol:.36,f:1.3,vm:165},
 meltem:{...T0,m:890,guc:158e3,tork:255,zo:1.42,za:-1.18,xo:.93,xa:.93,Ro:.40,Ra:.47,hw:1.02,hl:1.92,agh:.56,cek:[.12,.88],oran:[14.8,10.4,7.9,6.35,5.25,4.45],ust:7600,mk:.995,kk:1.0,ca:1.0,yt:.2,tg:0,yol:.44,f:1.25,vm:170},
 yildiz:{...T0,m:1330,guc:268e3,tork:470,zo:1.32,za:-1.25,xo:.865,xa:.875,Ro:.335,Ra:.35,hw:.95,hl:2.12,agh:.46,cek:[.32,.68],oran:[13.0,8.9,6.7,5.3,4.35,3.65],mk:1.04,kk:.95,ca:.85,yt:.75,yol:.19,f:1.85,vm:205},
 boran:{...T0,m:2060,guc:212e3,tork:590,zo:1.33,za:-1.20,xo:.865,xa:.865,Ro:.43,Ra:.43,hw:1.02,hl:2.10,agh:.78,cek:[.45,.55],oran:[16.6,11.4,8.6,6.7,5.4,4.5],ust:5400,yy:[[800,.65],[1400,.9],[2000,1],[3200,1],[4200,.92],[5000,.80],[5800,.55]],mk:.955,kk:1.055,ca:1.6,yt:.1,tg:.22,yol:.34,f:1.32,vm:155}};

const egri=(T,x)=>{ if(x<=T[0][0]) return T[0][1]; for(let i=1;i<T.length;i++) if(x<T[i][0]){ const a=T[i-1],b=T[i]; return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); } return 0; };
// birleşik kayma eğrisi: 1'de tepe, sonra hafif düşüş (gevşek zeminde neredeyse düz)
const lf=(r,dus)=>{ if(r<1){ const q=1-r; return 1-q*q*q*(1+.35*r)*1; } return 1-dus*(1-1/(1+(r-1)*.55)); };

export class Arac{
  constructor(tip,D,no=0){ this.t=TIP[tip]; this.ad=tip; this.D=D; this.no=no; const t=this.t; this.p=[0,0,0]; this.v=[0,0,0]; this.q=[0,0,0,1]; this.w=[0,0,0]; this.R=new Float64Array(9); this.gaz=0; this.fren=0; this.elf=0; this.dir=0; this.gdir=0; this.dv=0; this.vites=1; this.vt=0; this.devir=900; this.turbo=0; this.hasar=0; this.suk=1; this.it=0; this.yum=0; this.kon={i:-1,d:0,s:0}; this.zaman=0; this.hava=0; this.yard=1; this.carpma=0; this.carpN=[0,0,0]; this.geriT=0; this.tersT=0; this.guc=1; this.tus=false; this.tusV=12; this.tut=1; this.don=0; this.su=0; this.darbe=0;
    const Lx=2*t.hw,Ly=1.25,Lz=2*t.hl; this.I=[t.m*(Ly*Ly+Lz*Lz)/12*1.02,t.m*(Lx*Lx+Lz*Lz)/12*1.0,t.m*(Lx*Lx+Ly*Ly)/12*1.15];
        const dz=(t.zo-t.za), on=t.agirOn??(t.cek[0]<.2?(tip==='meltem'?.40:.50):tip==='yildiz'?.45:.54); this.zcg=t.za+dz*on; // araba uzayında ağırlık merkezinin z'si
    const yay=t.f; this.tek=[]; for(let i=0;i<4;i++){ const o=i<2,sol=i%2===0,zz=(o?t.zo:t.za)-this.zcg,Rw=o?t.Ro:t.Ra,pay=(o?on:1-on)/2,mk=t.m*pay,k=mk*(2*Math.PI*yay)**2,c=2*Math.sqrt(k*mk);
      const st=mk*G/k; this.tek.push({o,sol,x:(sol?1:-1)*(o?t.xo:t.xa),z:zz,R:Rw,k,cb:c*t.kal*.8,cr:c*t.kal*1.35,st,yol:t.yol,L0:0,mk,y0:Rw-t.agh, // y0: durağan halde tekerlek merkezinin gövde y'si
        om:0,ac:0,kom:st,Fz:mk*G,kap:0,yan:0,ks:0,as:0,temas:true,cx:0,cy:0,cz:0,yz:{mu:.6,ap:.2,dr:.02,de:0,su:0,tur:'kar'},vx:0,vy:0,Fx:0,Fy:0,I:.9*(Rw/.335)**2*(t.m/1290)**.5,kay:0,ny:1,nx:0,nz:0,ex:0,ez:0}); }
    this._e=[0,0]; this._o={i:-1,d:0,s:0}; }
  // piste yerleştir: s konumu, d yanal
  koy(s,d=0,yon=1){ const D=this.D,i=((Math.round(s/D.ds)%D.n)+D.n)%D.n,x=D.px[i]-D.tz[i]*d,z=D.pz[i]+D.tx[i]*d; this.kur(x,z,Math.atan2(D.tx[i]*yon,D.tz[i]*yon)); this.kon.i=i; }
  kur(x,z,yaw){ const D=this.D,e=[0,0],h=D.yukseklik(x,z,e); this.p=[x,h+this.t.agh+.02,z]; const c=Math.cos(yaw/2),s=Math.sin(yaw/2); // yaw, sonra zemine yatır
    let nx=-e[0],nz=-e[1],l=Math.hypot(nx,1,nz); nx/=l; const ny=1/l; nz/=l; const ax=nz,az=-nx,aw=1+ny,m=Math.hypot(ax,az,aw); const a=[ax/m,0,az/m,aw/m]; this.q=qc(a,[0,s,0,c]); this.v=[0,0,0]; this.w=[0,0,0]; for(const t of this.tek){ t.om=0; t.ks=t.as=0; t.kom=t.st; } this.vites=1; this.devir=1000; this.dv=0; this.dir=0; this.gdir=0; this.matris(); this.kon.i=D.yakin(x,z,-1); }
  matris(){ const [x,y,z,w]=this.q,R=this.R; R[0]=1-2*(y*y+z*z); R[1]=2*(x*y-z*w); R[2]=2*(x*z+y*w); R[3]=2*(x*y+z*w); R[4]=1-2*(x*x+z*z); R[5]=2*(y*z-x*w); R[6]=2*(x*z-y*w); R[7]=2*(y*z+x*w); R[8]=1-2*(x*x+y*y); }
  get hiz(){ const R=this.R,v=this.v; return v[0]*R[2]+v[1]*R[5]+v[2]*R[8]; }
  get kmh(){ return Math.hypot(this.v[0],this.v[2])*3.6; }
  itme(px,py,pz,jx,jy,jz){ // noktaya itme (dünya)
    const m=this.t.m,rx=px-this.p[0],ry=py-this.p[1],rz=pz-this.p[2]; this.v[0]+=jx/m; this.v[1]+=jy/m; this.v[2]+=jz/m; this.tw(ry*jz-rz*jy,rz*jx-rx*jz,rx*jy-ry*jx,1); }
  tw(tx,ty,tz,dt){ const R=this.R,I=this.I,a=(R[0]*tx+R[3]*ty+R[6]*tz)/I[0]*dt,b=(R[1]*tx+R[4]*ty+R[7]*tz)/I[1]*dt,c=(R[2]*tx+R[5]*ty+R[8]*tz)/I[2]*dt; this.w[0]+=R[0]*a+R[1]*b+R[2]*c; this.w[1]+=R[3]*a+R[4]*b+R[5]*c; this.w[2]+=R[6]*a+R[7]*b+R[8]*c; }
  // girdi: gaz 0..1, fren 0..1, direksiyon -1(sağ)..1(sol), elfreni 0..1
  adim(dt){ const t=this.t,D=this.D,R=this.R,p=this.p,v=this.v,w=this.w; this.zaman+=dt; this.matris(); const ux=R[1],uy=R[4],uz=R[7],fx=R[2],fy=R[5],fz=R[8],lx=R[0],ly=R[3],lz=R[6]; const vf=v[0]*fx+v[1]*fy+v[2]*fz,vl=v[0]*lx+v[1]*ly+v[2]*lz,hz=Math.hypot(v[0],v[1],v[2]);
    D.konum(p[0],p[2],this.kon.i,this.kon); const ki=this.kon.i;
    // --- direksiyon: girdi, ön lastiğin kayma açısını ister (kaster gibi hız yönüne döner)
    const dh=(Math.abs(this.dir)>Math.abs(this.gdir)&&this.dir*this.gdir>=0?(this.tus?6/(1+(Math.max(0,vf)/this.tusV)**1.25):this.dirHiz??5.2):(this.tus?6.5:7.5))*dt; this.gdir+=kis(this.dir-this.gdir,-dh,dh); const z1=this.tek[0].z,wy=w[0]*ux+w[1]*uy+w[2]*uz; const mu0=this._mu??.6,ap0=this._ap??.2,dyr=this.don*sm(.12,.75,Math.abs(this.gdir))*(this.elf>.3?.3:1),dtut=1+.10*dyr; const av=Math.max(Math.abs(vf),4),bs=vf>1?Math.atan2(vl+wy*z1,av)*sm(2,9,vf):0; const dmax=.62,tut=mu0*G*(t.zo-t.za)/(av*av); const cw=.86*this.yard+.12*(1-this.yard),cwe=cw*sm(2,9,vf),ist=Math.min(dmax,ap0*1.06+(1-cwe)*Math.max(0,Math.atan(tut*1.05)-ap0*.4)); let hed=this.gdir*ist+kis(bs,-.7,.7)*cw; hed=kis(hed,-dmax,dmax); const dd=(9)*dt; this.dv+=kis(hed-this.dv,-dd,dd);
    // --- motor/vites
    const cek=t.cek,geri=this.vites===0,or=geri?-t.oran[0]*.95:t.oran[this.vites-1]; let oo=0; for(let i=0;i<4;i++) oo+=this.tek[i].om*(i<2?cek[0]:cek[1])/2; let dv=Math.abs(oo*or)*9.549; let gaz=this.gaz,fr=this.fren; if(geri){ gaz=this.fren; fr=this.gaz; } if(!geri&&vf<1.2&&this.fren>.3&&this.gaz<.1){ this.geriT+=dt; if(this.geriT>.22){ this.vites=0; this.geriT=0; } } else this.geriT=0; if(geri&&this.gaz>.2&&vf>-1.5){ this.vites=1; }
    const agd=Math.min(1,Math.abs(this.gdir)),hizli=sm(5,12,vf)*(this.elf>.3?0:1); if(!geri) fr*=1-.42*agd*agd*this.yard*hizli; if(this.kilit){ gaz=0; fr=1; } const bagli=sm(0,1500,dv),hed_d=Math.max(950,this.kilit?950+this.gaz*4200:1700+gaz*2300); this.devir+=((bagli>=1?dv:dv*bagli+hed_d*(1-bagli))-this.devir)*Math.min(1,dt*(this.vt>0?16:26)); if(this.kilit) this.devir+=(hed_d-this.devir)*Math.min(1,dt*5); this.devir=kis(this.devir,850,t.ust*1.045);
    const kay=Math.max(this.tek[2].kap,this.tek[0].kap); if(this.vt>0){ this.vt-=dt; } else if(!geri&&!this.kilit){ const vd=vf*or/((t.Ro+t.Ra)/2)*9.549; if(this.devir>t.ust*.965&&this.vites<t.oran.length&&(vd>t.ust*.62)){ this.vites++; this.vt=.13; this.olay?.('ust'); } else if(this.vites>1){ const alt=t.oran[this.vites-2]/or,hdf=(this.fren>.2?.80:.60+.18*gaz)*t.ust; if(vd*alt<hdf&&Math.abs(kay)<1.6){ this.vites--; this.vt=.11; this.olay?.('alt'); } } }
    this.turbo+=(gaz*sm(1500,3600,this.devir)-this.turbo)*Math.min(1,dt*(gaz>this.turbo?5.5:9)); let te=Math.min(t.tork,t.guc/Math.max(80,this.devir/9.549))*egri(t.yy,this.devir)*1.0; te=Math.min(te,t.guc/Math.max(80,this.devir/9.549)); te*=(1-t.tg*(1-this.turbo)); if(this.devir>t.ust) te*=.15; const kes=this.vt>0?.12:1; const vsin=1-sm(t.vm/3.6*.94,t.vm/3.6*1.02,vf);
    let Tm=te*gaz*kes*this.guc*vsin*(1-.14*this.hasar); // motor
    // çekiş yardımı: itiş tekerlekleri çok kayarsa gazı kıs
    const kmax=Math.max(cek[1]>.6?Math.max(this.tek[2].kap,this.tek[3].kap):0,cek[0]>.3?Math.min(Math.max(this.tek[0].kap,this.tek[1].kap),Math.max(this.tek[2].kap,this.tek[3].kap)):0); const cy=this.yard*(cek[1]>.6?1:.7),arkadan=cek[1]>.65; this.ckt=(this.ckt??1)+((1-cy*(arkadan?.78*sm(1.1,2.7,kmax):.6*sm(1.5,3.6,kmax)))*(1-this.yard*.62*sm(arkadan?.26:.45,arkadan?.75:.95,Math.abs(this.vf>4?Math.atan2(this.vl,this.vf):0)))-(this.ckt??1))*Math.min(1,dt*14); if(!geri){ Tm*=this.ckt; const pay=Math.sqrt(1-(.93*agd)**2)*(arkadan?.82:1.08)+(1-this.yard)*.8+(1-hizli)*2+.02,enc=pay*mu0*1.04*t.m*G*(t.Ro+t.Ra)*.5/(or*.9); if(Tm>enc) Tm=enc+(Tm-enc)*.10; } const eb=-(18+.0075*this.devir)*(1-gaz)*(t.tork/400)*(this.vt>0?.2:1)*sm(1000,2200,this.devir);
    const Tw=(Tm+eb*Math.sign(oo*or||1)*Math.sign(1))*or*.9; // tekerleklere toplam
    let nT=0,FX=0,FY=0,FZ=0,TX=0,TY=0,TZ=0; const Ie=.13*(t.tork/400)*or*or; this.su=0; let suT=0; let mus=0,aps=0;
    // --- tekerlekler
    for(let i=0;i<4;i++){ const k=this.tek[i],e=this._e, Lt=k.y0; // durağan merkez
      const ax=p[0]+lx*k.x+fx*k.z,ay=p[1]+ly*k.x+fy*k.z,az=p[2]+lz*k.x+fz*k.z; // yan koldaki dayanak (AM düzleminde)
      const cy0=Lt+(k.kom-k.st); let hx=ax+ux*cy0,hz_=az+uz*cy0; const h=D.yukseklik(hx,hz_,e); let nx=-e[0],nz=-e[1],l=1/Math.sqrt(nx*nx+nz*nz+1); nx*=l; nz*=l; const ny=l; const un=ux*nx+uy*ny+uz*nz; const tp=((ax-hx)*nx+(ay-h)*ny+(az-hz_)*nz)/Math.max(.35,un); // dayanaktan zemine uzaklık (gövde aşağı yönünde)
      let kom=k.st+(-Lt)-(tp-k.R); // sıkışma
      const vax=v[0]+w[1]*(az-p[2])-w[2]*(ay-p[1]),vay=v[1]+w[2]*(ax-p[0])-w[0]*(az-p[2]),vaz=v[2]+w[0]*(ay-p[1])-w[1]*(ax-p[0]); const vk=-(vax*nx+vay*ny+vaz*nz)/Math.max(.35,un); k.nx=nx; k.ny=ny; k.nz=nz;
      const asag=-(k.yol*.55-0); // en çok uzama
      if(kom<=0||un<.2){ k.temas=false; k.Fz=0; k.Fx=k.Fy=0; k.kom=Math.max(k.kom-dt*2.2,0); k.kap*=.9; k.yan*=.9; k.ks=0; k.as=0; k.vx=vf; k.vy=0; const I=k.I+Ie*(i<2?cek[0]:cek[1])/2; let T=Tw*(i<2?cek[0]:cek[1])/2; k.om+=T*dt/I; const fb=(fr*2600*t.fren*(t.m/1290)+(i>1?this.elf*3000:0))*dt/I; k.om-=kis(k.om,-fb,fb); k.ac+=k.om*dt; k.kay=0; continue; }
      nT++; k.temas=true; const fazla=kom-k.st-k.yol*.5; let F=k.k*kom+(vk>0?k.cb:k.cr)*vk; if(fazla>0) F+=k.k*5*fazla+k.k*22*fazla*fazla+k.cb*1.2*Math.max(0,vk); if(F<0) F=0; if(F>k.mk*G*7) F=k.mk*G*7; k.vkom=vk; k.kom=kis(kom,0,k.st+k.yol*.62);
      k._F=F; k.un=un; k.cx=ax-ux*tp; k.cy=ay-uy*tp; k.cz=az-uz*tp; }
    // denge çubuğu
    for(let a=0;a<4;a+=2){ const q=this.tek[a],r=this.tek[a+1]; if(q.temas||r.temas){ const kb=t.kc*(q.k)*(q.kom-r.kom)*(a?.8:1); if(q.temas) q._F=Math.max(0,q._F+kb); if(r.temas) r._F=Math.max(0,r._F-kb); } }
    for(let i=0;i<4;i++){ const k=this.tek[i]; if(!k.temas) continue; const nx=k.nx,ny=k.ny,nz=k.nz; let Fz=k._F; k.Fz=Fz;
      const o=D.konum(k.cx,k.cz,ki,this._o); const yz=D.yuzey(k.cx,k.cz,o.i,o.d,k.cy,k.yz); k.d=o.d; k.i=o.i; mus+=yz.mu; aps+=yz.ap;
      const st=k.o?this.dv*(1+(k.sol===(this.dv>0)?.06:-.04)):0,cs=Math.cos(st),sn=Math.sin(st); let hx=fx*cs+lx*sn,hy=fy*cs+ly*sn,hz2=fz*cs+lz*sn; const hn=hx*nx+hy*ny+hz2*nz; hx-=hn*nx; hy-=hn*ny; hz2-=hn*nz; let l=1/Math.hypot(hx,hy,hz2); hx*=l; hy*=l; hz2*=l; const sx=ny*hz2-nz*hy,sy=nz*hx-nx*hz2,sz=nx*hy-ny*hx; // sol yön
      const rx=k.cx-p[0],ry=k.cy-p[1],rz=k.cz-p[2],vcx=v[0]+w[1]*rz-w[2]*ry,vcy=v[1]+w[2]*rx-w[0]*rz,vcz=v[2]+w[0]*ry-w[1]*rx; const vx=vcx*hx+vcy*hy+vcz*hz2,vy=vcx*sx+vcy*sy+vcz*sz; k.vx=vx; k.vy=vy; k.hx=hx; k.hz=hz2;
      const krs=(yz.kar>.5||yz.tur==='buz')?t.kk*(yz.tur==='buz'?1.0:1):t.mk; const yuk=Fz/(k.mk*G),mu=yz.mu*krs*this.tut*dtut*(1-.055*(yuk-1))*(k.o?1+.02*dyr:1.035),mF=mu*Fz; const kp=yz.ap*.80,ap=yz.ap; const vr=Math.max(Math.abs(vx),3.2);
      // tekerlek dönüşü (örtük)
      const pay=(k.o?cek[0]:cek[1])/2,I=k.I+Ie*pay; let Td=Tw*pay; // kilitli diferansiyel: sol-sağ ve ön-arka hız farkını kapat
      const es=this.tek[i^1],kf=(es.om-k.om)*(k.o?70:120)*(t.m/1290); Td+=kis(kf,-.22*mF*k.R-60,.22*mF*k.R+60); if(cek[0]>.3){ const or2=(this.tek[k.o?2:0].om*this.tek[k.o?2:0].R+this.tek[k.o?3:1].om*this.tek[k.o?3:1].R)/2/k.R; if(!(this.elf>.3)) Td+=kis((or2-k.om)*45*(t.m/1290),-260,260); }
      const ta=Math.max(-3,Math.min(3,vy/vr)); const n2=ta/ap; const Ck=mF*2.6/kp; // boyuna sertlik
      const Fk=(om)=>{ const s1=(om*k.R-vx)/vr/kp,r=Math.sqrt(s1*s1+n2*n2)+1e-6; return mF*lf(r,yz.tur==='asfalt'?.16:.07)*s1/r; };
      let F0=Fk(k.om); const eps=.02,dF=Math.max(0,(Fk(k.om+eps)-F0)/eps); let Tb=fr*(k.o?.60:.40)*2*mF_ref(k,t)*k.R*t.fren; const kil=(k.om*k.R-vx)/vr; if(fr>0&&vx>2.5&&this.abs!==false){ const s1=-kil/kp; if(s1>1.15) Tb*=Math.max(.12,1-(s1-1.15)*1.6); } if(!k.o) Tb+=this.elf*mF_ref(k,t)*1.7*k.R;
      let om=k.om+dt*(Td-F0*k.R)/(I+dt*dF*k.R); const b=Tb*dt/(I+dt*dF*k.R); if(Math.abs(om)<=b&&Math.abs(vx)<.6) om=0; else { const o0=om; om-=Math.sign(om)*b; if(o0*om<0) om=0; } om=kis(om,-420,420); k.om=om; k.ac+=om*dt;
      let s1=(om*k.R-vx)/vr/kp,r=Math.sqrt(s1*s1+n2*n2)+1e-6,ff=mF*lf(r,yz.tur==='asfalt'?.16:.07)/r; let Fx=ff*s1,Fy=-ff*n2; // dönüş direnci gövdeye
      Fx-=yz.dr*Fz*Math.sign(vx)*Math.min(1,Math.abs(vx)); // dururken titremesin
      if(Math.abs(vx)<.5&&Math.abs(vy)<.5&&om===0){ Fx=kis(-vx*t.m*.25/dt*.12,-mF,mF); Fy=kis(-vy*t.m*.25/dt*.12,-mF,mF); }
      if(yz.su>.05){ const q=yz.su*Math.min(.34,k.R)*2.0; const c=118*q*(t.m/1290)**.7*this.suk; const vh=Math.hypot(vx,vy); Fx-=c*vx*vh*.5; if(this.it>0&&vx>-1) Fx+=this.it*Math.min(1,yz.su*2)*this.gaz*t.m*.25*sm(46,20,vx); Fy-=c*vy*vh*.6; suT+=yz.su; }
      k.Fx=Fx; k.Fy=Fy; k.kap=Math.abs(s1); k.yan=Math.abs(n2); k.kay=Math.hypot(om*k.R-vx,vy); 
      const Ax=nx*Fz+hx*Fx+sx*Fy,Ay=ny*Fz+hy*Fx+sy*Fy,Az=nz*Fz+hz2*Fx+sz*Fy; FX+=Ax; FY+=Ay; FZ+=Az;
      // yalpa kolu: yanal kuvveti biraz yukarıdan uygula (yalpa merkezi)
      const yk=.10,ry2=ry+yk; TX+=ry2*Az-rz*Ay; TY+=rz*Ax-rx*Az; TZ+=rx*Ay-ry2*Ax; }
    if(nT){ this._mu=(this._mu??.6)+(mus/nT-(this._mu??.6))*Math.min(1,dt*12); this._ap=(this._ap??.2)+(aps/nT-(this._ap??.2))*Math.min(1,dt*12); } this.su=suT/4; this.hava=nT?0:this.hava+dt; this.nT=nT;
    // --- hava, yerçekimi
    const kd=.5*1.12*t.ca*hz; FX-=kd*v[0]; FY-=kd*v[1]+t.m*G; FZ-=kd*v[2]; const bas=t.yt*vf*vf*1.0; FX-=ux*bas; FY-=uy*bas; FZ-=uz*bas;
    // --- sapma yardımı (hafif)
    if(nT>1&&this.yard>0&&vf>5){ const lm=mu0*G*(1+(this.tut*dtut-1)*.9)/Math.max(vf,6),be=Math.atan2(vl,vf),ab=Math.abs(be),ag=Math.abs(this.gdir),donus=wy*be>0&&ab>.05; let M=0;
      // savrulma sınırı: zeminin kaldırdığından hızlı dönüyorsa fazlasını yumuşakça söndür (el freninde serbest); toparlanırken kaymayla orantılı dönmeye izin ver
      const ust=this.elf>.3?lm*3.2:donus?lm*.35+ab*2.3:lm*(1.10+(arkadan?.36:.27)*gaz-(arkadan?.5:.35)*sm(.16,.42,ab))*Math.max(.30,ag); const fz_=Math.abs(wy)-ust; if(fz_>0) M-=Math.sign(wy)*fz_*(donus?3.5:5.5); M-=wy*(.12+.55*(1-sm(.05,.35,ag))); if(dyr>0){ const ek=this.gdir*lm*.97-wy; if(ek*this.gdir>0) M+=ek*dyr*2.6*(1-sm(.28,.48,ab)); } TX+=ux*M*this.I[1]*this.yard; TY+=uy*M*this.I[1]*this.yard; TZ+=uz*M*this.I[1]*this.yard; }
    if(!nT){ // havada: küçük sönüm + burnu gidişe hizala
      const s=this.I[0]*.55; TX-=w[0]*s; TY-=w[1]*s*.8; TZ-=w[2]*s; }
    else if(uy<.86&&uy>.1){ const s=t.m*18*(1-uy); TX-=uz*s; TZ+=ux*s; } // yan yatmaya karşı
    if(D.dik&&uy<.94){ const s=t.m*D.dik*sm(.94,.60,uy),q=this.I[0]*1.6*sm(.94,.75,uy); TX-=uz*s+w[0]*q; TZ+=ux*s-w[2]*q; } // denge yardımı: tümsekte devrilmeye başlayan araba toparlanır
    v[0]+=FX/t.m*dt; v[1]+=FY/t.m*dt; v[2]+=FZ/t.m*dt; this.tw(TX,TY,TZ,dt);
    this.govde(dt); const wl=Math.hypot(w[0],w[1],w[2]); if(wl>9){ const s=9/wl; w[0]*=s; w[1]*=s; w[2]*=s; }
    p[0]+=v[0]*dt; p[1]+=v[1]*dt; p[2]+=v[2]*dt; const q=this.q,[qx,qy,qz,qw]=q,h=.5*dt; q[0]+=h*(w[0]*qw+w[1]*qz-w[2]*qy); q[1]+=h*(w[1]*qw+w[2]*qx-w[0]*qz); q[2]+=h*(w[2]*qw+w[0]*qy-w[1]*qx); q[3]-=h*(w[0]*qx+w[1]*qy+w[2]*qz); const l=1/Math.hypot(...q); q[0]*=l; q[1]*=l; q[2]*=l; q[3]*=l; this.vf=vf; this.vl=vl; this.wy=wy; this.darbe*=Math.exp(-dt*6); }
  govde(dt){ // gövdenin zemine değmesi
    const t=this.t,R=this.R,p=this.p,v=this.v,w=this.w,D=this.D,yb=.20-t.agh,yt=1.32-t.agh; for(let i=0;i<10;i++){ const x=(i<8?(i&1?1:-1):0)*t.hw*(i>=4&&i<8?.72:.9),z=i<8?((i&2)?t.hl*(i<4?.93:.4):-t.hl*(i<4?.93:.45)):(i===8?t.hl*.95:-t.hl*.95),y=i<4||i>7?yb:yt; const rx=R[0]*x+R[1]*y+R[2]*z,ry=R[3]*x+R[4]*y+R[5]*z,rz=R[6]*x+R[7]*y+R[8]*z; const px=p[0]+rx,py=p[1]+ry,pz=p[2]+rz; if(i>=4&&i<8&&R[4]>.55) continue; const h=D.yukseklik(px,pz,this._e),de=h-py; if(de<=0) continue; const e=this._e,l=1/Math.sqrt(e[0]*e[0]+e[1]*e[1]+1),nx=-e[0]*l,ny=l,nz=-e[1]*l; const vx=v[0]+w[1]*rz-w[2]*ry,vy=v[1]+w[2]*rx-w[0]*rz,vz=v[2]+w[0]*ry-w[1]*rx,vn=vx*nx+vy*ny+vz*nz; let F=t.m*(70*Math.min(de,.6)-6*vn); if(F<=0) continue; F=Math.min(F,t.m*90); const tx=vx-vn*nx,ty=vy-vn*ny,tz=vz-vn*nz,tl=Math.hypot(tx,ty,tz)+.3,f=.42*F/tl; this.itme(px,py,pz,(nx*F-tx*f)*dt,(ny*F-ty*f)*dt,(nz*F-tz*f)*dt); if(vn<-1.6){ this.darbe=Math.max(this.darbe,Math.min(1,-vn/7)); } this.surt=1; } }
}
const mF_ref=(k,t)=>k.mk*G*.82;
export function qc(a,b){ return [a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]; }
