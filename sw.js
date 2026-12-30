/* Only manifest-listed, complete, same-origin resources enter storage.
   Both byte accounting and blobs commit in one IndexedDB transaction. */
importScripts("offline-assets.js");
const LIMIT = 500_000_000;
const base = self.registration.scope;
const assets = self.ASSETS;
const nameOf = url => {
  const clean = new URL(url);
  clean.hash = ""; clean.search = "";
  if (!clean.href.startsWith(base)) return null;
  try {
    let key = decodeURIComponent(clean.href.slice(base.length));
    if (!key || key.endsWith("/")) key += "index.html";
    return Object.hasOwn(assets, key) ? key : null;
  } catch { return null; }
};
let connection;
function db() {
  if (!connection) connection = new Promise((ok, fail) => {
    const open = indexedDB.open(`xbook-offline:${base}`, 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore("files");
      open.result.createObjectStore("index", {keyPath:"key"});
    };
    open.onsuccess = () => ok(open.result);
    open.onerror = () => { connection = null; fail(open.error); };
  });
  return connection;
}
async function transaction(mode, act) {
  const store = await db();
  return new Promise((ok, fail) => {
    const tx = store.transaction(["files","index"], mode);
    let result;
    tx.oncomplete = () => ok(result);
    tx.onabort = () => fail(tx.error || Error("transaction aborted"));
    act(tx.objectStore("files"), tx.objectStore("index"), x => result = x);
  });
}
const list = () => transaction("readonly", (_, index, done) => {
  const r = index.getAll(); r.onsuccess = () => done(r.result);
});
async function stored(key) {
  return transaction("readwrite", (files,index,done) => {
    const r = index.get(key);
    r.onsuccess = () => {
      const meta = r.result;
      if (!meta || meta.rev !== assets[key].rev) return;
      const f = files.get(key);
      f.onsuccess = () => {
        if (f.result) {
          done(f.result instanceof Blob ? f.result : new Blob([f.result],{type:meta.type}));
          index.put({...meta,used:Date.now()});
        }
      };
    };
  });
}
function saveBatch(entries, lowSpace, budget) {
  return transaction("readwrite", (files,index,done) => {
    const req = index.getAll();
    req.onsuccess = () => {
      const keys = new Set(entries.map(e => e.key));
      const added = entries.reduce((sum,e) => sum + e.bytes.byteLength,0);
      if (added > budget) return done(false);
      const rows = req.result.filter(m => !keys.has(m.key));
      let used = rows.reduce((sum,m) => sum + m.size, 0);
      const candidates = rows.filter(m => !assets[m.key]?.core || assets[m.key]?.rev !== m.rev)
        .sort((a,b) => Number(assets[a.key]?.rev === a.rev) - Number(assets[b.key]?.rev === b.rev) || a.used-b.used);
      for (const m of candidates) {
        if (used + added <= budget && !lowSpace) break;
        files.delete(m.key); index.delete(m.key); used -= m.size;
      }
      if (used + added > budget) return done(false);
      // WebKit cannot persist a Blob from a worker on all supported versions.
      for (const {key,bytes,type} of entries) {
        files.put(bytes,key);
        index.put({key,rev:assets[key].rev,size:bytes.byteLength,type,used:Date.now()});
      }
      done(true);
    };
  });
}
async function checkedEntry(key, response) {
  if (response.status !== 200 || response.type === "opaque" || assets[key].size > LIMIT) return false;
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== assets[key].size) return false;
  const type = response.headers.get("Content-Type") || "application/octet-stream";
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  if (Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,"0")).join("") !== assets[key].rev) return false;
  return {key,bytes,type};
}
async function persist(entries) {
  let budget = LIMIT;
  try {
    const estimate = await navigator.storage?.estimate();
    if (Number.isFinite(estimate?.quota)) budget = Math.min(LIMIT,estimate.quota);
  } catch { /* Estimates are optional; the storage transaction also checks quota. */ }
  try { return await saveBatch(entries,false,budget); }
  catch (e) { if (e.name !== "QuotaExceededError") throw e; return saveBatch(entries,true,budget); }
}
async function verified(key,response) {
  const entry = await checkedEntry(key,response);
  return entry && persist([entry]);
}
async function ensure(key) {
  if (await stored(key)) return;
  if (!await verified(key, await fetch(new URL(key,base), {cache:"reload"}))) throw Error("save failed");
}
const coreKeys = Object.keys(assets).filter(k => assets[k].core);
self.addEventListener("install", e => e.waitUntil((async () => {
  // A replacement worker can take control before 'activate' finishes. Stage the
  // complete new shell atomically first, keeping the previous one on failure.
  try {
    const shell = await Promise.all(coreKeys.map(async key => checkedEntry(key,
      await fetch(new URL(key,base),{cache:"reload"}))));
    if (shell.some(e => !e) || !await persist(shell)) throw Error("incomplete shell");
  } catch (err) {
    if (self.registration.active) throw err;
    // On first install, online reading still works if storage is unavailable.
  }
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  // Delete superseded resources before warming the new shell. Never touch another scope.
  await transaction("readwrite",(files,index) => {
    const r = index.getAll(); r.onsuccess = () => {
      for (const row of r.result) if (assets[row.key]?.rev !== row.rev) { files.delete(row.key); index.delete(row.key); }
    };
  }).catch(() => {});
  await self.clients.claim();
})()));
function serve(blob, range) {
  const headers = {"Content-Type":blob.type || "application/octet-stream","Accept-Ranges":"bytes"};
  if (!range) return new Response(blob,{headers:{...headers,"Content-Length":String(blob.size)}});
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  let start = m?.[1] ? +m[1] : Math.max(0, blob.size - Number(m?.[2]));
  let end = m?.[1] && m[2] ? Math.min(+m[2],blob.size-1) : blob.size-1;
  if (!m || !(m[1] || m[2]) || !Number.isSafeInteger(start) || start > end || start >= blob.size)
    return new Response(null,{status:416,headers:{"Content-Range":`bytes */${blob.size}`}});
  return new Response(blob.slice(start,end+1), {status:206,headers:{...headers,
    "Content-Length":String(end-start+1),"Content-Range":`bytes ${start}-${end}/${blob.size}`}});
}
self.addEventListener("fetch", event => {
  const req = event.request;
  const key = nameOf(req.url);
  if (req.method !== "GET" || !key) return;
  event.respondWith((async () => {
    const hit = await stored(key).catch(() => null);
    if (hit) return serve(hit,req.headers.get("Range"));
    const response = await fetch(req);
    if (assets[key].core && response.status === 200 && !req.headers.has("Range"))
      event.waitUntil(verified(key,response.clone()).catch(() => {}));
    return response;
  })());
});
const inFlight = new Map();
function warm(key) {
  if (!inFlight.has(key)) inFlight.set(key,ensure(key).finally(() => inFlight.delete(key)));
  return inFlight.get(key);
}
self.addEventListener("message", event => {
  const port = event.ports[0];
  if (event.data?.type === "warm") {
    const keys = Array.isArray(event.data.keys) ? event.data.keys : [];
    event.waitUntil(Promise.allSettled(keys.filter(k => typeof k === "string" && k.startsWith("resources/") && Object.hasOwn(assets,k)).map(warm)));
    return;
  }
  if (!port) return;
  event.waitUntil((async () => {
    try {
      const {type} = event.data;
      if (type === "clear") await transaction("readwrite",(files,index) => { files.clear(); index.clear(); });
      else if (type !== "status") throw Error("unknown request");
      const rows = await list();
      port.postMessage({ok:true,used:rows.reduce((s,m) => s+m.size,0)});
    } catch (err) { port.postMessage({ok:false,error:`${err.name}: ${err.message}`}); }
  })());
});
