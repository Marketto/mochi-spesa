// Service worker: l'app funziona anche offline (al supermercato senza campo!).
const CACHE = "mochi-spesa-v45";
const SHELL = [
  "./", "index.html", "css/style.css", "css/mascot.css", "css/icons.css", "css/fonts.css", "fonts/mochi-icons.woff2", "manifest.webmanifest",
  "js/app.js", "js/debug.js", "js/rescue.js", "js/ui/core.js", "js/ui/pantry.js", "js/ui/prices.js", "js/ui/onboarding.js", "js/ui/settings.js", "js/ui/sync.js", "js/ui/location.js", "js/i18n.js", "js/version.js", "locales/en.json", "js/mascot.js", "js/mascot-kit.js", "js/mascot-live.js", "js/mascot-fx.js", "js/logic/store.js", "js/categories.js", "js/dropbox.js", "js/ai/index.js", "js/ai/providers.js", "js/ai/keys.js", "js/ai/adapters.js", "js/ai/router.js", "js/ai/tasks.js", "js/geo.js", "js/voice.js", "js/logic/pantry.js", "js/logic/importer.js", "js/openprices.js", "js/flyer.js", "js/chains.js", "js/logic/pricedb.js", "js/shops.js", "js/logic/amazon.js", "js/logic/best.js", "js/serp.js", "js/bridge.js", "js/logic/util.js", "js/theme.js", "js/theme-boot.js", "js/tour.js", "js/update.js", "js/background.js", "js/work.js", "js/workers/volantino.worker.js", "js/logic/volantino.js", "js/legal.js", "js/tastiera.js",
  "icons/icon.svg", "icons/icon-192.png", "icons/badge-96.png", "icons/icon-512.png", "icons/icon-maskable-512.png",
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))) // «reload»: niente copie vecchie dalla cache HTTP
    .then(keepExtras).then(() => self.skipWaiting()));
});
// Lingue, caratteri e config.js non sono nella SHELL (sarebbero troppi): si copiano dalla versione precedente,
// così dopo un aggiornamento l'app parte subito anche senza rete; poi si rinnovano in background.
async function keepExtras() {
  const c = await caches.open(CACHE), have = new Set((await c.keys()).map(r => r.url));
  for (const k of await caches.keys()) {
    if (k === CACHE || k === "mochi-share") continue;
    const old = await caches.open(k);
    for (const req of await old.keys()) if (!have.has(req.url)) { const r = await old.match(req); if (r) { await c.put(req, r); have.add(req.url); } }
  }
}
const SHELL_URLS = new Set(SHELL.map(u => new URL(u, self.location).href));
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "mochi-share").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Solo file dell'app (stessa origine): prima la cache della versione installata, poi la rete (con limite di tempo). Dropbox e API non passano dalla cache.
// condivisione da altre app (Android): testo/link (es. un prodotto Amazon) o screenshot/volantino
const SHARE = "mochi-share";
async function receiveShare(req) {
  const f = await req.formData(), c = await caches.open(SHARE);
  const files = f.getAll("file").filter(x => x && typeof x === "object" && x.size).slice(0, 30);
  await c.put("./shared-text", new Response(JSON.stringify({ title: f.get("title") || "", text: f.get("text") || "", url: f.get("url") || "" })));
  for (const k of await c.keys()) if (/shared-file/.test(k.url)) await c.delete(k);
  for (const [i, file] of files.entries())
    await c.put("./shared-file-" + i, new Response(file, { headers: { "content-type": file.type || "application/octet-stream", "x-name": encodeURIComponent(file.name || "screenshot-" + (i + 1)) } }));
  return Response.redirect("./?share=1", 303);
}
// rete con limite di tempo; le risposte buone aggiornano la cache
function fromNet(req, ms) {
  return new Promise((ok, ko) => {
    const timer = setTimeout(() => ko(new Error("timeout")), ms);
    fetch(req).then(r => {
      clearTimeout(timer);
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      ok(r);
    }, err => { clearTimeout(timer); ko(err); });
  });
}
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method === "POST" && url.origin === location.origin && url.pathname.endsWith("/share")) { e.respondWith(receiveShare(e.request)); return; }
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("config.local.js")) return;
  const req = e.request;
  e.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    // file dell'app già nella cache di questa versione: subito, senza aspettare la rete (con campo debole o in roaming
    // la rete può non rispondere per minuti e l'app restava sulla schermata iniziale)
    // vale anche per la pagina: le versioni nuove arrivano con un sw.js nuovo (CACHE diversa), non da qui
    if (cached) {
      // lingue, caratteri, config.js: subito dalla cache, aggiornati in background per la prossima volta
      if (!SHELL_URLS.has(new URL(req.url).origin + new URL(req.url).pathname)) e.waitUntil(fromNet(req, 30000).catch(() => {}));
      return cached;
    }
    try { return await fromNet(req, cached ? 3000 : 20000); }
    catch { return cached || (req.mode === "navigate" ? (await caches.match("index.html")) || Response.error() : Response.error()); }
  })());
});

// R17: tocco sulla notifica di fine lavoro → torna all'app (o la apre).
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow("./")));
});
