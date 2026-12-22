import {defineConfig} from 'vite';
export default defineConfig({
  plugins:[{
    name:'sneha-offline-assets',
    generateBundle(_,bundle){
      const assets=['/','/index.html','/icon.svg','/manifest.webmanifest',...Object.keys(bundle).map(x=>'/'+x)];
      this.emitFile({type:'asset',fileName:'sw.js',source:`
const CACHE='sneha-${Date.now()}';
const ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sneha-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return;}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});`});
    }
  }]
});
