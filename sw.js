'use strict';
// Change the version when deploying edited assets. Include scope in the key
// to avoid disturbing other GitHub Pages projects on the same origin.
const prefix='coin-toss:'+self.registration.scope+':';
const cacheName=prefix+'1';
const shell=[
  './','./index.html','./styles.css','./app.js','./coins.js','./lake.svg',
  './manifest.webmanifest','./icons/coin.svg','./icons/192.png','./icons/512.png',
  './fonts/DMSans_400Regular.ttf','./fonts/DMSans_700Bold.ttf',
  './fonts/Inscription.otf','./fonts/Indic.ttf','./fonts/Tamil.ttf'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell.map(
    file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})
  ))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const hit=await cache.match(request,{ignoreSearch:true});
    if(hit)return hit;
    try{return await fetch(request);}
    catch(error){
      if(request.mode==='navigate')return cache.match('./index.html');
      throw error;
    }
  })());
});
