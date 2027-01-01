import {OA} from './oyunadi.js';
// Arabaların oyundaki değerleri (10 üzerinden) ve başlangıç boyaları: [renk, desen, çıkartma, kaplama, jant]
export const ARABA=[
 {id:'poyraz',ad:'Poyraz',tur:'Ralli arabası, çevik ve dengeli',d:[7,8,8,8,6,5],arti:'Virajda çok kıvrak, karda da yoldan çıkmaz.',eksi:'Sert çarpmaya gelmez.',b:[1,1,1,0,0],boy:4.2},
 {id:'lodos',ad:'Lodos',tur:'80’lerden kalma, sert mizaçlı kupe',d:[8,8,7,6,5,7],arti:'Çıkışları güçlü, darbeye dayanıklı.',eksi:'Arkası kolay kayar, buzda sabır ister.',b:[0,6,1,0,1],boy:4.3},
 {id:'karayel',ad:'Karayel',tur:'Yüksek arazi kamyoneti',d:[6,5,6,8,9,8],arti:'Çukuru, taşı ve nehri umursamaz.',eksi:'Ağırdır, geç hızlanır ve geç durur.',b:[4,4,2,0,3],boy:5.0,yuk:1.04},
 {id:'meltem',ad:'Meltem',tur:'Tüy gibi çöl buggy’si',d:[7,9,6,6,10,3],arti:'En hızlı fırlayan, tümsekte en iyi yaylanan.',eksi:'Hafiftir, çarpışmada savrulur.',b:[9,7,1,0,1],boy:4.1},
 {id:'yildiz',ad:'Yıldız',tur:'Ralliye uyarlanmış spor araba',d:[10,9,9,4,3,5],arti:'Düz yolda kimse yetişemez.',eksi:'Alçaktır, derin karda ve taşta zorlanır.',b:[3,3,3,2,2],boy:4.4},
 {id:'boran',ad:'Boran',tur:'Kutu gibi, yıkılmaz arazi aracı',d:[5,4,6,9,8,10],arti:'Karda en iyi tutunan, rakibi itip geçen.',eksi:'En yavaşı, virajda yana yatar.',b:[5,2,1,1,0],boy:4.6,yuk:1.06}];
export const OLCU=['Hız','Hızlanma','Yol tutuşu',OA.olcu,'Engebe','Sağlamlık'];
// Yarık Deniz'de aynı arabalar deniz takımıyla: sözleri ve boyaları başka
if(OA.id==='deniz'){ const Y={poyraz:{tur:'Palyaço balığı desenli ralli arabası',arti:'Virajda çok kıvrak, kumda da yoldan çıkmaz.',b:[0,9,1,0,1]},lodos:{tur:'Orka gibi güçlü, sert mizaçlı kupe',eksi:'Arkası kolay kayar, ıslakta sabır ister.',b:[10,10,1,0,1]},karayel:{tur:'Kambur balina kadar iri kamyonet',arti:'Çukuru, taşı ve suyu umursamaz.',b:[3,11,1,0,2]},meltem:{tur:'Mavi halkalı ahtapot gibi tüy hafif buggy',b:[4,12,1,0,1]},yildiz:{tur:'Köpek balığı kılığında spor araba',eksi:'Alçaktır, gevşek kumda ve taşta zorlanır.',b:[12,3,1,0,3]},boran:{tur:'Yengeç kabuklu cankurtaran aracı',arti:'Kumda en iyi tutunan, rakibi itip geçen.',b:[7,13,1,0,1]}}; for(const a of ARABA) Object.assign(a,Y[a.id]); }
