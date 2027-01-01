// Aynı motorda iki oyun: Göreme Rallisi ve Yarık Deniz. Adı, kaydı, renkleri, viraj notları, pilotları ve krokisi burada ayrılır (hangisi olduğunu sayfa söyler: window.HARITA)
const T={
goreme:{id:'goreme',oyun:'ralli',ad:'Göreme Rallisi',an:'gorallisi',dok:'doku/',kroki:'./harita.js',vurgu:'#ffb52e',vyazi:'#1c1405',zemin:'#101a2b',koyu:'#0b1220',tusalt:'#b9b2a5',bas:'Garaj açılıyor',
 no:{poyraz:34,lodos:7,karayel:50,meltem:11,yildiz:1,boran:38},sur:{poyraz:'Doruk',lodos:'Kaya',karayel:'Yılkı',meltem:'Toprak',yildiz:'Ceylan',boran:'Duman'},
 not:[[868,'Donmuş göl','buz'],[1798,'Taş köprü','kopru'],[2446,'Dere geçidi','su'],[2546,'Islak yol','su']],notr:'#9fdcff',
 serit:[[0,850,'#ffffff'],[850,1160,'#a9dcff'],[1160,1660,'#ffffff'],[1660,2460,'#ff9a3c'],[2460,3010,'#8fb4d8'],[3010,4138,'#ffffff']],
 hr:{kar:'#f4f8ff',buz:'#8fd0ff',yaprak:'#ff9a3c',su:'#7fa6d6'},yer:[['koy','Köy',-4,-12,'start'],['kanyon','Peri bacaları',12,31,'end'],['gol','Donmuş göl',-4,26,'end'],['firkete','Firketeler',-24,2,'end'],['guz','Sonbahar vadisi',-16,-14,'end'],['dere','Dere geçidi',-4,24,'middle'],['islak','Islak yol',0,-12,'middle'],['orman','Çam ormanı',18,6,'start']],
 tur:[[1,'1 tur, 3 dk'],[2,'2 tur, 6 dk'],[3,'3 tur, 10 dk']],olcu:'Kar ve buz'},
deniz:{id:'deniz',oyun:'yarik-deniz',ad:'Yarık Deniz',an:'yarikdeniz',dok:'deniz/',kroki:'./denizharita.js',vurgu:'#ff8a63',vyazi:'#2b0c04',zemin:'#06303d',koyu:'#04222d',tusalt:'#a9b9b6',bas:'Liman açılıyor',
 no:{poyraz:16,lodos:72,karayel:5,meltem:23,yildiz:9,boran:44},sur:{poyraz:'Kaptan',lodos:'Dalga',karayel:'Fırtına',meltem:'Martı',yildiz:'İnci',boran:'Çapa'},
 not:[[1440,'Batık gemi','capa'],[1634,'Su tüneli','tunel'],[2074,'Karanlık çukur','fener'],[2990,'Ayna düzlüğü','su'],[3388,'Balina kemikleri','kuyruk']],notr:'#8ff0ea',
 serit:[[0,392,'#ffffff'],[392,980,'#ff9db0'],[980,1624,'#bfe06a'],[1624,2064,'#4fd6ee'],[2064,2652,'#a690ff'],[2652,2984,'#f5dca4'],[2984,3350,'#c4f4ff'],[3350,4355,'#ffffff']],
 hr:{kum:'#fff3d8',mercan:'#ff9db0',yosun:'#bfe06a',tunel:'#4fd6ee',cukur:'#a690ff',sehir:'#f5dca4',ayna:'#c4f4ff'},yer:[['liman','Liman',16,-15,'start'],['mercan','Mercan bahçesi',35,20,'start'],['yosun','Yosun ormanı',17,30,'start'],['gemi','Batık gemi',-8,24,'middle'],['tunel','Su tüneli',4,24,'middle'],['cukur','Karanlık çukur',14,14,'start'],['sehir','Batık şehir',-46,27,'start'],['ayna','Ayna düzlüğü',-3,-16,'start'],['balina','Balina kemikleri',-13,-12,'end']],
 tur:[[1,'1 tur, 3 dk'],[2,'2 tur, 6 dk'],[3,'3 tur, 10 dk']],olcu:'Kum ve su'}};
export const OA=T[globalThis.HARITA]||T.goreme, oku=k=>{ try{ return JSON.parse(localStorage[k]||'{}'); }catch{ return {}; } };
// Yarık Deniz ilk açılışta rallide seçilen ayarlarla başlar (ses, kumanda, görüntü); rekorlar ve boyalar ayrıdır
export const ilkAyar=()=>{ if(OA.id==='goreme'||localStorage[OA.an]) return {}; const a=oku('gorallisi'),r={}; for(const k of ['kal','ses','yon','otogaz','titre','zor','yrd','hiz','ciz','muz','kam','gir','i']) if(k in a) r[k]=a[k]; return r; };
