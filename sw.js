'use strict';
const CACHE='pattaya-guide-v9';
const SHELL=["./", "index.html", "app.js?v=9", "data.js?v=9", "map.js?v=9", "style.css?v=9", "vendor/leaflet/leaflet.js", "vendor/leaflet/leaflet.css", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "photos/8.jpg", "photos/9.jpg", "photos/15.jpg", "photos/17.jpg", "photos/16-stage.jpg", "photos/16.jpg", "photos/12.jpg", "photos/11.jpg", "photos/10.jpg", "photos/36.jpg", "photos/36-extra.jpg", "photos/42.jpg", "photos/5.jpg", "photos/7.jpg", "photos/6.jpg", "photos/2.jpg", "photos/44.jpg", "photos/45.jpg", "photos/3.jpg", "photos/1.jpg", "photos/0.jpg", "photos/46.jpg"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pattaya-guide-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).catch(()=>caches.match(new URL('index.html',self.registration.scope).href)));return;}
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));
});
