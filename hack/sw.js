'use strict';
// Only cache this site's public Cyber Operations assets; no user input, API responses or other projects.
const CACHE='rr-ghost-2.6.1';
const ASSETS=['./','./index.html','./style.css?v=2.6.1','./script.js?v=2.6.1','./ghost.js?v=2.6.1','./qr-studio.js?v=2.6.1','./manifest.webmanifest','./ghost-icon.svg','./vendor/sha3.min.js','./vendor/ipaddr.min.js','./vendor/qrcode.min.js','./vendor/jsQR.js','../terminal-commands.js?v=1','../matrix-diamond.svg'].map(p=>new URL(p,self.location).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rr-ghost-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 const url=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.mode==='navigate'&&[scope.pathname,scope.pathname+'index.html'].includes(url.pathname)){
  e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok)return r}catch{}return await caches.match(ASSETS[0])||Response.error()})());return;
 }
 if(ASSETS.includes(url.href))e.respondWith((async()=>await caches.match(e.request)||fetch(e.request))());
});
