const prefix='family-fitness-'+self.registration.scope+'-';
const cacheName=prefix+'december-kickoff-v1';
const shell=['./','./index.html','./style.css','./app.mjs','./views.mjs','./api.mjs','./program.mjs','./strength.mjs','./manifest.webmanifest','./vendor/supabase.js','./icons/icon-192.png','./icons/icon-180.png','./icons/icon-512.png','./icons/maskable-512.png',...['trail','chest','ankle','shoulders','walk'].map(n=>'./art/'+n+'.svg')];
const known=new Set(shell.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||!known.has(req.url))return;
 event.respondWith((async()=>{const cache=await caches.open(cacheName);try{const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res}catch{const saved=await cache.match(req);return saved||Response.error()}})());
});
self.addEventListener('push',event=>{let msg={};try{msg=event.data?.json()||{}}catch{}event.waitUntil(self.registration.showNotification(msg.title||'Family Fitness',{body:msg.body||'Family Fitness Challenge',tag:msg.tag||'family-fitness',icon:'./icons/icon-192.png'}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const url=self.registration.scope+'#family';const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of clients){if(client.url.startsWith(self.registration.scope)){await client.navigate(url);await client.focus();return}}await self.clients.openWindow(url)})())});

