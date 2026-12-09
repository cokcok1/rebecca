const page=new URL('index1.html',self.location.href).href,cache='rebecca-romans-v1';
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.add(new Request(page,{cache:'reload'}))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(clients.claim());
self.onfetch=e=>{if(e.request.url.split('?')[0]===page)e.respondWith((async()=>{let c=await caches.open(cache);try{let r=await fetch(e.request);if(r.ok){await c.put(page,r.clone());return r}}catch{}return await c.match(page)||Response.error()})())}