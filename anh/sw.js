// Mở được app khi mất mạng: luôn lấy bản mới trước, không có mạng mới dùng bản đã lưu
const K='hh-anh-1',G=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.addAll(['./','icon-192.png'])));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hh-anh-')&&x!==K).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate'||!e.request.url.startsWith(G))return;
  e.respondWith((async()=>{const c=await caches.open(K);try{const t=new AbortController();const h=setTimeout(()=>t.abort(),6000);const r=await fetch(G,{cache:'no-cache',signal:t.signal});clearTimeout(h);if(r.ok)await c.put('./',r.clone());return r;}catch(x){return(await c.match('./'))||Response.error();}})());});
