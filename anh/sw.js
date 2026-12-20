// Mở được app khi mất mạng: luôn lấy bản mới trước, không có mạng mới dùng bản đã lưu
const API='https://script.google.com/macros/s/AKfycbxudqyeiEQ_E33HFhfgc1C88tCHY_htX0JjwEbMK1a_nPodKeVOb6JvVYuQUVhGE0Cm/exec',K='hh-anh-2',G=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(K).then(c=>c.addAll(['./','icon-192.png'])));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hh-anh-')&&x!==K).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate'||!e.request.url.startsWith(G))return;
  e.respondWith((async()=>{const c=await caches.open(K);try{const t=new AbortController();const h=setTimeout(()=>t.abort(),6000);const r=await fetch(G,{cache:'no-cache',signal:t.signal});clearTimeout(h);if(r.ok)await c.put('./',r.clone());return r;}catch(x){return(await c.match('./'))||Response.error();}})());});

// Gửi nốt ảnh khi app đã bị cất đi (Android)
const mo=()=>new Promise((r,j)=>{const q=indexedDB.open('hh-anh',1);q.onupgradeneeded=()=>{q.transaction.abort();};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);});
const tx=(d,m,f)=>new Promise((r,j)=>{const t=d.transaction('a',m),q=f(t.objectStore('a'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error);});
const b64=async a=>{const u=new Uint8Array(a.buf||await a.blob.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
async function guiNen(){const d=await mo();try{const L=await tx(d,'readonly',s=>s.getAll()),p=L.find(a=>a.id==='_phien');if(!p||p.e<Date.now())return;
  for(const a of L.filter(a=>a.tt==='cho'&&a.ma===p.c&&a.du).sort((x,y)=>x.luc-y.luc)){let anh;try{anh=await b64(a);}catch(e){continue;}
    const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({t:p.t,act:'gui',id:a.id,gid:a.gid,xe:a.xe,loai:a.loai,luc:a.luc,nguon:a.nguon,goc:a.goc,ghi:a.ghi,hash:a.hash,du:a.du,anh})});
    const j=await r.json();if(j.ok)await tx(d,'readwrite',s=>s.delete(a.id));else if(j.err==='token')return;}}finally{d.close();}}
self.addEventListener('sync',e=>{if(e.tag==='gui')e.waitUntil(guiNen());});
