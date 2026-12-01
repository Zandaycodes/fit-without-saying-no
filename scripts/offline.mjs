import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const walk = (d) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((f) =>
      f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)],
    );
const files = walk("dist").filter(
  (f) => !f.endsWith("/sw.js") && !f.endsWith("/_headers"),
);
const hash = crypto.createHash("sha256");
files.forEach((f) => hash.update(fs.readFileSync(f)));
const version = hash.digest("hex").slice(0, 12);
const assets = files.map((f) => "./" + f.slice(5));
fs.writeFileSync(
  "dist/sw.js",
  `// New releases wait for existing sessions to close, protecting lazy-loaded tabs.
const PREFIX='fit-planner-'+self.registration.scope+'-';
const CACHE=PREFIX+'${version}';
const FILES=${JSON.stringify(assets)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(new URL(e.request.url).pathname.endsWith('/api/edition')){e.respondWith(caches.open(CACHE).then(c=>c.match('./api/edition.json')).then(r=>r||fetch(e.request)));return;}
 e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;if(e.request.mode==='navigate')return await c.match('./index.html')||fetch(e.request);return fetch(e.request)}));
});`,
);
console.log("Offline precache:", assets.length, "local files;", version);
