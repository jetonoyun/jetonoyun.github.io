// Göreme Rallisi: giriş
const hata=e=>{ console.error(e); const y=document.getElementById('yukdurum'); if(y) y.textContent='Oyun açılamadı. Bağlantını kontrol edip yeniden dene.'; };
(/[?&]deney\b/.test(location.search)?import('./deney.js'):import('./oyun.js')).catch(hata);
