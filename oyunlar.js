// Sitenin kendi oyunları. Yeni bir tane eklemek için: klasörünü oyunlar/ içine, kapağını kapak/ içine koy, buraya bir satır yaz.
// t: süzgeç etiketleri (sakin, aksiyon, iki). film: makinenin ekranında kapak/<id>.mp4 oynar. yildiz: sayfanın en üstündeki büyük sahnede yeri vardır (index.html’de data-id ile), makinesi altın olur. rozet: tabelasındaki yazı.
// taban: dosyaları başka bir oyunun klasöründe duruyorsa o klasörün adı.
// yeni: yıldızın yanındaki “Yeni geldi” vitrininde sırayla döner; bunun için kapak/<id>-yeni.mp4 (.webm), <id>-yeni.jpg ve <id>-logo.webp gerekir.
export const OYUNLAR=[
 {id:'ralli',ad:'Göreme Rallisi',renk:'#b26a12',t:['aksiyon'],yildiz:1,rozet:'Salonun yıldızı',film:1,s:'Altı ralli arabasından birini seç, beş rakiple karda, buzda ve ıslak yolda yarış.'},
 {id:'yarik-deniz',taban:'ralli',ad:'Yarık Deniz',renk:'#0d7f92',t:['aksiyon'],yildiz:1,rozet:'Yeni ralli',film:1,s:'İkiye ayrılan denizin dibinde ralli: mercanlar, batık gemi, karanlık çukur ve üstünden atlayan balina.'},
 {id:'cilgin-esek',ad:'Çılgın Eşek',renk:'#c62a22',t:['aksiyon'],rozet:'Yeni geldi',film:1,s:'Sadi’yle Alaaddin Tepesi’nin çevresinde kaçan eşeği kovala, arabalardan kaç, topa basma.'},
 {id:'buzgu',ad:'Büzgü',renk:'#2f5fa8',t:['sakin'],yeni:1,film:1,s:'Kumaş dünyayı dikip büz, kopan düğmeyi evine götür. 24 bölüm.'},
 {id:'yokum',ad:'Ben Yokum',renk:'#c2462a',t:['sakin','iki'],yeni:1,film:1,s:'Kendini odaya boya, meraklı kedi seni bulamasın. Arkadaşına da meydan oku.'},
 {id:'kiymik',t:['aksiyon'],ad:'Kıymık',renk:'#6a4bb0',film:1,s:'Botlarla 5’e 5 takım savaşı. Dört harita, kıymık toplayıp güçlen.'},
 {id:'yakamoz',t:['aksiyon'],ad:'Yakamoz',renk:'#12708a',film:1,s:'Vatozun sırtında dalgalarla dövüş, fırtınadaki ejderhayı yen.'},
 {id:'cift-basli',t:['aksiyon'],ad:'Çift Başlı',renk:'#a3541d',film:1,s:'Selçuklu kartalıyla Konya’nın üstünde uç, sekiz yıldızı topla.'},
 {id:'ebru',t:['sakin'],ad:'Ebru Teknesi',renk:'#a62639',film:1,s:'Oyun değil, sanat: suya boya damlat, iğneyle lale çek.'},
 {id:'birlestir',t:['sakin'],ad:'Birleştir',renk:'#2b8a4e',film:1,s:'Kaplumbağanın sırtındaki köyü birleştirerek büyüt.'},
 {id:'sessizlik',t:['sakin'],ad:'Sessizlik',renk:'#7a6428',film:1,s:'Sırtında şehir taşıyan dev kaplumbağayla sessiz dünyayı uyandır.'}];
