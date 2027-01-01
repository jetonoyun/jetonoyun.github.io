// Haritalar: açık haritanın dosyaları, güneşi, havası ve kendine özgü parçaları. Deniz haritasının kodu yalnız seçilince iner
import {SUN,DEF,HK} from './ortak.js'; import {Dunya} from './fizik.js'; import {Yansima} from './su.js';
export const LISTE=[{id:'goreme',ad:'Göreme',alt:'Kar, buz ve sonbahar',km:'4,1'},{id:'deniz',ad:'Yarık Deniz',alt:'Denizin dibinde yarış',km:'4,4'}];
const goreme={id:'goreme',veri:'veri/',dok:'doku/',nk:11,sun:[-.80,.355,.42],def:{},Dunya,duzlem:Yansima.duzlem,ns:112};
export let HA=goreme;
export async function haritaSec(id){ const eski={...DEF}; const h=id==='deniz'?(await import('./deniz.js')).HARITA:goreme; for(const k in DEF) delete DEF[k]; Object.assign(DEF,h.def); SUN.set(...h.sun).normalize(); HK.hv=h.hv||null; HK.uyg=h.uyg||null; HA=h; return {eski,yeni:h.def}; }
