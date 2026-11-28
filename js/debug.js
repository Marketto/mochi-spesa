// Registro di debug: script classico, caricato per primo. Sempre: errori e tappe dell'avvio (pochi KB, solo su
// questo telefono). Con il debug acceso anche le richieste di rete (solo percorso e durata, mai i parametri:
// possono contenere chiavi) e i messaggi della console, più un pulsante 🐞 per vedere, copiare e scaricare il registro.
// Accendi: apri l'app con ?debug=1 · spegni: ?debug=0 (oppure dal pannello).
(function () {
  var KEY = "mochi.log", ON = "mochi.debug", MAX = 400, t0 = Date.now();
  var q = /[?&]debug=([01])/.exec(location.search);
  try { if (q) { q[1] === "1" ? localStorage.setItem(ON, "1") : localStorage.removeItem(ON); history.replaceState(null, "", location.pathname + location.hash); } } catch (e) {}
  var on = false; try { on = localStorage.getItem(ON) === "1"; } catch (e) {}
  var buf = []; try { buf = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
  var dirty = false;
  function clean(s) { return String(s).replace(/([?&#][^\s"']*)/g, function (m) { return m.length > 1 ? m[0] + "…" : m; }).slice(0, 400); }
  function log(kind, msg) {
    buf.push(new Date().toISOString().slice(11, 23) + " +" + (Date.now() - t0) + "ms " + kind + " " + clean(msg));
    if (buf.length > MAX) buf = buf.slice(-MAX);
    if (!dirty) { dirty = true; setTimeout(flush, 300); }
  }
  function flush() { dirty = false; try { localStorage.setItem(KEY, JSON.stringify(buf)); } catch (e) {} }
  window.__mlog = function (m) { log("•", m); };
  window.__mlogText = function () {
    var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    return "Mochi Spesa · " + navigator.userAgent + "\nSW: " + (sw ? "sì" : "no") + " · online: " + navigator.onLine + " · lingua: " + (document.documentElement.lang || "?") + "\n\n" + buf.join("\n");
  };
  log("▶", "avvio " + location.pathname + (on ? " (debug)" : ""));
  addEventListener("error", function (e) {
    if (e.target && e.target !== window && (e.target.src || e.target.href)) log("✖", "risorsa non caricata: " + (e.target.src || e.target.href));
    else log("✖", (e.message || "errore") + (e.filename ? " @ " + e.filename.split("/").pop() + ":" + e.lineno : ""));
  }, true);
  addEventListener("unhandledrejection", function (e) { var r = e.reason; log("✖", "promise: " + (r && r.message ? r.message + " " + String(r.stack || "").split("\n")[1] : String(r))); });
  addEventListener("DOMContentLoaded", function () { log("•", "DOMContentLoaded"); });
  addEventListener("load", function () { log("•", "load"); });
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () { log("•", "visibilità: " + document.visibilityState); if (document.visibilityState === "hidden") flush(); });
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("controllerchange", function () { log("•", "nuovo service worker"); });
  if (window.caches) caches.keys().then(function (k) { log("•", "cache: " + k.join(", ")); }).catch(function (e) { log("✖", "cache illeggibili: " + e); });
  if (!on) return;

  // ---- solo con il debug acceso ----
  var f = window.fetch;
  if (f) window.fetch = function (input, init) {
    var u = typeof input === "string" ? input : (input && input.url) || String(input), s = Date.now();
    var p = f.apply(this, arguments);
    p.then(function (r) { log("↔", r.status + " " + (Date.now() - s) + "ms " + u); }, function (err) { log("✖", "fetch " + (Date.now() - s) + "ms " + u + " " + err); });
    return p;
  };
  ["error", "warn"].forEach(function (k) {
    var o = console[k]; console[k] = function () { try { log(k === "error" ? "✖" : "!", Array.prototype.map.call(arguments, String).join(" ")); } catch (e) {} return o.apply(console, arguments); };
  });
  // file lenti (anche i moduli): ogni 5 s quelli finiti; alla fine si vede quale manca
  var seen = 0;
  setInterval(function () {
    var r = performance.getEntriesByType("resource");
    for (; seen < r.length; seen++) if (r[seen].duration > 800) log("⏱", Math.round(r[seen].duration) + "ms " + r[seen].name);
  }, 5000);

  var it = /^it\b/i.test(navigator.language || "");
  var L = it ? { log: "Registro di debug", copy: "Copia", dl: "Scarica", clr: "Svuota", off: "Spegni debug", ok: "Copiato!" }
             : { log: "Debug log", copy: "Copy", dl: "Download", clr: "Clear", off: "Turn debug off", ok: "Copied!" };
  function panel() {
    var old = document.getElementById("mlog"); if (old) { old.remove(); return; }
    var d = document.createElement("div"); d.id = "mlog"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", L.log);
    d.style.cssText = "position:fixed;inset:8px;z-index:100000;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:#1d1620;color:#fff;font:13px/1.4 ui-monospace,monospace";
    var bs = "min-height:44px;padding:0 14px;border:0;border-radius:22px;background:#4a3a52;color:#fff;font:600 14px system-ui";
    d.innerHTML = '<pre id="mlog-t" style="flex:1;overflow:auto;margin:0;white-space:pre-wrap"></pre><div style="display:flex;flex-wrap:wrap;gap:8px">' +
      ["copy", "dl", "clr", "off"].map(function (k) { return '<button type="button" data-k="' + k + '" style="' + bs + '">' + L[k] + "</button>"; }).join("") +
      '<button type="button" data-k="x" aria-label="✕" style="' + bs + ';margin-left:auto">✕</button></div>';
    document.body.appendChild(d);
    var txt = window.__mlogText(); d.querySelector("#mlog-t").textContent = txt;
    d.onclick = function (e) {
      var k = e.target.getAttribute && e.target.getAttribute("data-k"); if (!k) return;
      if (k === "x") d.remove();
      if (k === "copy") navigator.clipboard.writeText(txt).then(function () { e.target.textContent = L.ok; });
      if (k === "dl") { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" })); a.download = "mochi-log-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".txt"; document.body.appendChild(a); a.click(); a.remove(); }
      if (k === "clr") { buf = []; flush(); d.querySelector("#mlog-t").textContent = ""; }
      if (k === "off") { try { localStorage.removeItem(ON); } catch (x) {} location.reload(); }
    };
  }
  function button() {
    var b = document.createElement("button"); b.type = "button"; b.textContent = "🐞"; b.setAttribute("aria-label", L.log);
    b.style.cssText = "position:fixed;right:10px;top:50%;z-index:99999;width:48px;height:48px;border-radius:24px;border:2px solid #ff9cc6;background:#2a1f2e;font-size:22px";
    b.onclick = panel; document.body.appendChild(b);
  }
  if (document.body) button(); else addEventListener("DOMContentLoaded", button);
})();
