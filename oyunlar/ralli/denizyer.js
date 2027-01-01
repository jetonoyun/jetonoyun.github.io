// Deniz tabanı: dalgalı kum, ıslak kum yol, mercan kırığı, deniz çayırı, taş döşeme, mozaik, lav çatlaklı bazalt, resif kayası; duvar dibinde köpük, sudan süzülen ışık ağı
import {YRM} from './ortak.js';
export const YFS=YRM+/*glsl*/`
in highp vec3 vP; in highp float vKal; in vec4 vSis; layout(location=0) out highp vec4 oC;
#ifdef IZ
in highp float vIz;
#endif
uniform mediump sampler2D uEg; uniform mediump sampler2DArray uZr,uZn; uniform float uYan; 
vec4 R(int k,highp vec2 uv){ return texture(uZr,vec3(uv,float(k))); } 
vec3 Nn(int k,highp vec2 uv){ return texture(uZn,vec3(uv,float(k))).rgb; }
const highp float TT[12]=float[12](4.,4.,2.8,2.4,2.4,8.,4.,2.8,8.,3.2,2.,4.);
struct Mz{ vec3 c; vec2 n; float h; };
Mz al(int k,highp vec2 p){ highp vec2 uv=p/TT[k]; Mz m; m.c=R(k,uv).rgb; vec3 n=Nn(k,uv); m.n=(n.xy*2.-1.)*vec2(1.,-1.); m.h=n.z; return m; }
float gUz=0.;
Mz al2(int k,highp vec2 p,float g){ if(uYan>.5&&gUz>.785){ Mz b=al(k,p.yx*vec2(.23,-.23)+3.1); b.n*=.75; return b; } Mz a=al(k,p); if(uYan>.5){ g=max(g*.7,gUz); if(g>.02){ Mz b=al(k,p.yx*vec2(.23,-.23)+3.1); a.c=mix(a.c,b.c,g); a.n=mix(a.n,b.n*.7,g); a.h=mix(a.h,b.h,g); } } return a; }
Mz kar(Mz a,Mz b,float t){ Mz m; m.c=mix(a.c,b.c,t); m.n=mix(a.n,b.n,t); m.h=mix(a.h,b.h,t); return m; }
float kr2(float x){ return x*x; }
#define PK packHalf2x16
#define AC unpackHalf2x16
void main(){
  // Kartın hızlı belleğine sığsın diye: araba gölgesi ve iz en başta okunur, uzun süre bekleyecek değerler ikişer ikişer sıkıştırılır (k ile başlayanlar)
  highp vec3 P=vP; highp vec2 p=P.xz; float D; uint kG=0x3C003C00u;
#ifdef IZ
  uint kE,kI,kA;
#endif
  { highp vec3 V=uKam-P; highp float u=length(V); D=u; V/=u;
    if(uAs>0&&D<75.){ bool yk=false; for(int i=0;i<uAs;i++){ highp vec2 q=p-uAk[i].xz; yk=yk||dot(q,q)<81.; } if(yk) kG=PK(vec2(aracGol(P+vec3(0.,.01,0.)),aracAO(P))); }
#ifdef IZ
    p=izKay(p,V,D,vIz,vKal); highp vec2 e; highp float gl; highp vec4 iz=izOku(p,D,vKal,e,gl); kE=PK(e); kI=PK(iz.xy); kA=PK(vec2(iz.w,gl));
#endif
  }
  highp vec2 uv0=(p+768.5)/1536.; vec2 g=texture(uEg,uv0).rg; float eg=length(g); vec4 z=texture(uBol,vec3(uv0,0.)); vec3 zb=texture(uBol,vec3(uv0,1.)).rgb; vec4 nb=texture(uGur,p*.31,-.8); vec2 n1=texture(uGur,p*.0061).rg,n2=texture(uGur,p*.047+.3).rg,n3=nb.rg; Yol y=yolKoor(p); gUz=SM(14.,55.,D)*.8;
  float ed=abs(y.d)-y.w+(n2.g-.5)*1.3+(n3.g-.5)*.5,yol=y.var*(1.-SM(-.35,.35,ed)),kaya=SM(.62,.98,eg+(n2.r-.5)*.35)*(1.-yol),mer=p.x>0.?zb.r:0.,baz=p.x>0.?0.:zb.r,tas=zb.g,yos=z.g; highp vec2 sd=vec2(y.d,y.s);
  float ko=SM(.35,.75,z.r)*(1.-kaya)*(1.-tas)*(1.-SM(.3,.7,yos)),ke=exp(-kr2((ed-.55)/.75))*y.var*(1.-tas)*(1.-baz);
  uint kS,kB,kZ=PK(z.ba),kN=PK(vec2(n3.g,zb.b)); { vec4 kb=kumbet(p,y,z.r); kS=PK(g+vec2(-y.t.y,y.t.x)*kb.y); kB=PK(kb.zw); }
  // --- alt zemin
  Mz m; m.c=vec3(0.); m.n=vec2(0.); m.h=0.; float pur=.86,isi=0.,nem=0.;
  if(yol<.999||tas>.25){ // yolun tamamen örttüğü yerde alttaki katmanlar hiç görünmez: okunmaz
  { float t=SM(.44,.60,n1.g*.5+n2.r*.5+.25*(1.-z.r)-.12+.18*SM(.10,.35,eg)); if(t<.99) m=al2(0,p,n1.r*.6); if(t>.01){ Mz q=al(4,p); m=kar(m,q,t<.99?SM(.0,.4,t*1.4-m.h*.4):1.); } m.c*=1.-vec3(.10,.17,.26)*(n1.r*.8); m.c*=1.+vec3(.16,.13,.08)*(ke*.7); m.c*=vec3(.83,.745,.63)*(.84+.36*n2.g-.12*n1.r);
   float yk=SM(46.,10.,D),dk=SM(.40,.62,n1.g*.6+n2.g*.4+.12*(z.r-.5)); if(yk>.01){ highp float f=dot(p,vec2(.83,.56))*9.5+(n1.r+n2.r*.5)*21.; float w=sin(f),w2=sin(f*.47+n2.g*9.); w=w*.62+w2*.38; m.n+=vec2(.83,.56)*cos(f)*(.34*dk*yk); m.c*=1.+(.20*w-.06)*(dk*yk); m.h+=.16*w*dk*yk;
    vec4 b=nb,b3=texture(uGur,p*1.9,-.6); float ku=.25+.75*SM(.44,.66,n2.g*.6+n1.r*.4),ck=SM(.80-.16*ku,.95-.16*ku,b.b),kb=SM(.90-.10*ku,.97-.08*ku,b.r*.18+(1.-b.b)*.86); m.c*=1.+((b3.b-.5)*.30+(b.g-.5)*.26)*yk; m.c=mix(m.c,mix(vec3(.20,.14,.10),vec3(.44,.34,.26),b.g),ck*.80*yk); m.c=mix(m.c,mix(vec3(.96,.90,.84),vec3(.92,.62,.50),step(.62,b.a)),kb*.90*yk); m.h+=.35*(ck+kb)*yk; m.n+=(vec2(b3.g,b3.r)-.5)*.5*yk; }
   m.c*=mix(vec3(1.),vec3(.76,.68,.60),SM(.50,.64,n1.g*.45+n2.g*.55)*.85); }
  if(mer>.02){ Mz q=al(2,p*1.09); float t=SM(.02,.34,mer*(.30+1.15*SM(.38,.62,n2.g*.6+n1.g*.4))*1.2-m.h*.28); m=kar(m,q,t); pur=mix(pur,.74,t); }
  if(yos>.02){ Mz q=al2(3,p,.4*n1.r); float t=SM(.0,.30,yos*(.25+1.2*SM(.36,.60,n2.r*.6+n1.g*.4))*1.3-(1.-q.h)*.45-m.h*.1); m=kar(m,q,t*(1.-yol*.85)); pur=mix(pur,.62,t); }
  if(eg>.28&&baz<.5){ float t=SM(.30,.58,eg+(n2.g-.5)*.3)*(1.-kaya)*(1.-yol); if(t>.01){ Mz q=al(7,p); m=kar(m,q,SM(.05,.45,t*1.2-m.h*.3)); } }
  if(tas>.02){ float mz=SM(.60,.66,n1.g*.55+n2.r*.45)*(1.-yol*.4); highp vec2 u=yol>=.5?sd:p; Mz q=al(mz<.99?6:11,u); if(mz>.01&&mz<.99) q=kar(q,al(11,u),mz); float t=SM(.05,.40,tas*1.35-.35*n2.g-m.h*.12*(1.-yol)); m=kar(m,q,t); pur=mix(pur,.60,t); }
  if(baz>.02){ Mz q=al2(8,p,.0); float t=SM(.05,.45,baz*1.4-m.h*.25)*(1.-yol*.80),lav=p.y<300.?zb.b:0.; m=kar(m,q,t); pur=mix(pur,.52,t); if(lav>.01){ float n=n1.g*.62+n2.r*.38,ak=SM(.40,.66,n),nh=SM(.66,.80,n); highp vec2 ka=p*.085+vec2(n2.g,n2.r)*.22+uZ*vec2(.007,.011); float ku=texture(uGur,ka).g*.6+texture(uGur,ka*2.7-uZ*.013).r*.4; isi=max(SM(.03+.33*ak,.01+.09*ak,q.h)*SM(.06,.4,ak)*(.35+.65*ak),nh*SM(.56,.40,ku)*1.15)*lav*t*(1.-yol)*(.72+.5*n2.r+.18*sin(uZ*.7+n1.r*25.)); m.c*=1.-.5*nh*lav; } } }
  if(yol>.005){ float tt=tas>.02?SM(.25,.6,tas):0.; if(tt<.99){ Mz q=al2(1,sd,.35*n1.g); float dy=y.d+.30*sin(y.s*.021)+.16*sin(y.s*.067+1.),a1=(abs(dy)-.82)/.27,a2=(abs(dy+.55*sin(y.s*.013+2.))-2.15)/.30,t1=exp(-a1*a1),t2=exp(-a2*a2)*SM(.38,.62,n1.r*.6+n2.g*.4),te=max(t1,t2*.7),w=yol*(1.-tt); q.c*=1.-vec3(.30,.34,.38)*(te*(.50+.35*n2.r)); q.c*=1.+.16*exp(-kr2((abs(dy)-1.42)/.22))+.12*exp(-dy*dy*9.); q.n.x+=sign(dy)*(a1*t1*.62+a2*t2*.34)*SM(90.,14.,D); q.n*=1.-.35*te; nem=SM(.52,.70,n1.g*.55+n2.r*.35+te*.10)*(1.-baz)*.85; q.c*=1.-vec3(.42,.46,.50)*nem; q.c*=vec3(.88,.82,.75); { float yk=SM(40.,8.,D); if(yk>.01){ q.c=mix(q.c,vec3(.80,.74,.66),SM(.80,.90,texture(uGur,sd*vec2(.93,.71)+.13).b*.55+n3.r*.55)*yk*(1.-te)*.75); vec4 b=nb; q.c*=1.+((b.g-.5)*.34+(b.b-.5)*.24)*yk; float ck=SM(.76,.92,b.b*.86+n3.g*.14)*(1.-te*.7); q.c=mix(q.c,mix(vec3(.17,.125,.09),vec3(.40,.32,.25),b.r),ck*.70*yk); q.h+=.22*ck*yk; } } q.c*=1.-vec3(.60,.63,.60)*baz; m=kar(m,q,SM(.08,.42,yol*1.25-m.h*.22*(1.-yol))*(1.-tt*.92)); pur=mix(pur,mix(.70,.42,nem),w); nem*=w; } }
  m.c*=mix(1.,clamp(.60+.80*m.h,.5,1.22),.75);
  vec3 nd; { vec2 q=yol>=.5?vec2(y.t.x*m.n.y-y.t.y*m.n.x,y.t.x*m.n.x+y.t.y*m.n.y):m.n; nd=vec3(q.x,0.,q.y); }
  if(kaya>.01){ vec2 b=AC(kS); b=abs(b)*inversesqrt(1.+dot(b,b)); b*=b*b; b/=b.x+b.y+1e-4; vec3 c=vec3(0.),nn=vec3(0.); float h=0.; if(b.y>.02){ Mz a=al(5,vec2(p.x,P.y)*.8); c+=a.c*b.y; nn.xy+=a.n*b.y; h+=a.h*b.y; } if(b.x>.02){ Mz a=al(5,vec2(p.y+3.3,P.y)*.8); c+=a.c*b.x; nn.zy+=a.n*b.x; h+=a.h*b.x; } float t=SM(.15,.6,kaya*1.3-m.h*.3); c=mix(c,dot(c,vec3(.4))*vec3(.186,.18,.198),SAT(baz*1.6)); m.c=mix(m.c,c,t); nd=mix(nd,nn*1.1,t); m.h=mix(m.h,h,t); }
#ifdef IZ
  float ck; { vec2 iz=AC(kI); ck=SM(.004,.026,iz.x)*(1.-tas*.8); m.c*=1.-mix(vec3(.26,.30,.34),vec3(.38,.42,.46),SAT(AC(kA).x))*(ck*.85); nd*=1.-ck*.55; nd.xz+=AC(kE)*mix(.66,.25,tas); m.c*=1.+.06*SM(.004,.02,iz.y); pur=mix(pur,.62,ck*.7); }
#endif
  // --- ıslaklık: duvar dibi, gelgit havuzu, aynalı düzlük
  float su=0.,film=0.,kf=0.,yf; { vec2 zz=AC(kZ),nk=AC(kN); float dw=zz.y*9.,kara=p.y>300.?nk.y:0.,dk=SM(7.5,2.,dw+(n2.g-.5)*4.)*(1.-kara); film=max(SM(.15,.75,zz.x),dk*.75)*(1.-kaya*.5);
    if(film>.01){ float n=n1.g*.5+n2.g*.5,hz=P.y-(p.x>200.?40.742:32.0); su=SM(.10,.5,zz.x)*SM(.006,-.010,hz+(m.h-.5)*.012)*SM(.35,.05,eg); su=max(su,film*SM(.05,.30,SM(.47,.60,n)*(1.-yol)*SM(.16,.05,eg)*SM(.4,.85,film)*1.15-m.h*.42)*.9); if(p.x<120.&&p.x>-232.&&p.y>60.){ float ay=SM(32.34,32.05,P.y); if(ay>.01){ su=max(su,ay*mix(SM(.29,.37,n+.10*(m.h-.5)),SM(.44,.56,n+.16*(m.h-.5))*.94,yol)); film=max(film,ay); } } m.c*=mix(1.,.56,film*(1.-.3*yol)); pur=mix(pur,.34,film); }
    if(dw<8.&&kara<.5){ float a=.95+.42*sin(uZ*.8+p.x*.13+p.y*.09)+.28*sin(uZ*1.7-p.x*.31+p.y*.22)+n2.g*.9,q=dw-a; kf=exp(-q*q*26.)*(.55+.45*nk.x)+SM(.15,-.9,q)*SM(.44,.62,nk.x*.6+n2.g*.4+.12*sin(uZ*.9+n1.r*30.)); kf=SAT(kf)*(1.-kaya*.6); }
    su=max(su,nem*SM(.50,.36,m.h+.15*nk.x)*SM(.12,.03,eg)*.80); film=max(film,nem*.55); yf=film*(1.-kaya)*(1.-kf)*mix(.55,1.,SM(.2,.7,zz.x)); }
  highp vec3 Vh=P-uKam; vec3 V=Vh*-inversesqrt(dot(Vh,Vh)),N; { vec2 q=AC(kS); N=normalize(vec3(-q.x,1.,-q.y)*inversesqrt(1.+dot(q,q))+nd*vec3(1.,.6,1.)*((SM(160.,20.,D)*.95+.30)*(1.-su))); } float kr=SM(.30,.62,dot(m.c,vec3(.3333)));
  vec2 b=pismis(p,y)*mix(vec2(1.),AC(kB),ko); if(gSu>.004) gGun=mix(uGunC,uSuC*mix(1.,kostik(P),SM(420.,120.,D)),gSu); float ndl=dot(N,uS),di=mix(max(ndl,0.),SAT((ndl+.28)/1.28)*.92,ko*.35);
#ifdef IZ
  gIsi+=GC*(b.x*ck*.10)*vec3(1.,.86,.66); b*=vec2(mix(1.,AC(kA).y,(1.-tas*.8)*.7),1.-ck*.22); // izin içi: karşı kenardan seken sıcak ışık
#endif
  { vec2 q=AC(kG); b*=q; gIsi*=q.y; }
  vec3 c=GC*(di*b.x)+ambi(N)*b.y+gIsi*(.65+.35*N.y); if(uFn>0) c+=farIsik(P,N); c*=mix(m.c,vec3(.86,.90,.90),kf);
  if(isi>.008) c+=mix(vec3(1.7,.10,.006),mix(vec3(5.2,.95,.05),vec3(9.5,3.6,.60),SM(.62,1.05,isi)),SM(.12,.72,isi))*isi;
  if(baz>.3){ float b1=texture(uGur,p*.083+.6).b,b2=hs(floor(p*3.1)),k=SM(.60,.78,b1)*step(.93,b2)*SM(60.,12.,D)*(1.-yol); highp vec2 pf=fract(p*3.1); vec2 f=pf-.5; c+=vec3(.05,.95,1.35)*k*exp(-dot(f,f)*34.)*(.55+.45*sin(uZ*1.1+b2*90.)); }
  // --- parlaklık
  { vec3 Hh=normalize(V+uS); float nv=max(dot(N,V),.03),fr=.03+.97*us5(1.-nv); c+=GC*(b.x*max(ndl,0.)*min(parM(N,Hh,pur,nv,.1),24.)*(fr*.5+.015)); float yg=kr2(1.-pur); if(yg>.02){ vec3 r=reflect(-V,N); r.y=abs(r.y)+.02; c+=prob(normalize(r),3.5)*(fr*yg*b.y); }
#ifdef PARILTI
  if(D<14.&&gSu<.5&&b.x>.1){ highp vec2 q=floor(p*210.); float e=hs(q),e2=hs(q+17.3); vec3 rn=normalize(vec3(e-.5,.55,e2-.5)); c+=GC*(b.x*SM(.992,1.,dot(rn,Hh))*.55*SM(14.,3.,D)*ko*(1.-film)*(1.-yol)); }
#endif
  }
#ifdef YANS
  su*=1.-kf; if(max(yf,su)>.01) c=yansit(c,P,V,N,su,yf,0.,b,D);
#endif
  { vec4 q=cizgi(y,D,V.y,kr,dot(c,vec3(.2126,.7152,.0722))); c=mix(c,q.rgb,q.a); }
  oC=CIKIS(mix(c,vSis.rgb,vSis.a)); }
`;
export const YFSY=/*glsl*/`
in vec3 vP; in float vKal; in vec4 vSis; layout(location=0) out vec4 oC; uniform sampler2D uEg; uniform sampler2DArray uZr,uZn;
void main(){ vec3 P=vP; vec2 p=P.xz,uv0=(p+768.5)/1536.,g=texture(uEg,uv0).rg; float eg=length(g); vec3 N=normalize(vec3(-g.x,1.,-g.y)); vec4 z=texture(uBol,vec3(uv0,0.)),zb=texture(uBol,vec3(uv0,1.)),n2=texture(uGur,p*.047+.3); Yol y=yolKoor(p); float yol=y.var*(1.-SM(-.35,.35,abs(y.d)-y.w)),kaya=SM(.62,.98,eg+(n2.r-.5)*.35)*(1.-yol),mer=p.x>0.?zb.r:0.,baz=p.x>0.?0.:zb.r; vec3 c=mix(vec3(.72,.59,.37),vec3(.60,.47,.29),n2.r); c=mix(c,vec3(.46,.33,.22),mer*.7); c=mix(c,vec3(.075,.08,.022),z.g*(.4+.8*n2.g)); c=mix(c,vec3(.44,.38,.28),zb.g); c=mix(c,vec3(.032,.027,.030),baz); c=mix(c,vec3(.33,.225,.115)*mix(1.,.38,baz),yol*(1.-zb.g)); c=mix(c,vec3(.36,.26,.19)*mix(1.,.2,baz),kaya); c*=mix(1.,.6,z.b); vec2 b=pismis(p,y); oC=CIKIS(mix(c*(GC*max(0.,dot(N,uS))*b.x+ambi(N)*b.y+gIsi),vSis.rgb,vSis.a)); }
`;
