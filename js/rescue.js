// Salvagente dell'avvio: script classico, caricato prima dei moduli. Se l'app non parte entro pochi secondi
// (errore in un modulo, file vecchi in cache, memoria del browser piena), mostra l'errore e due rimedi:
// ricaricare pulito (via cache e service worker) e mettere da parte i dati locali (la lista torna da Dropbox).
// Nessun dato esce dal telefono.
(function () {
  var errs = [];
  function note(m) { if (m && errs.length < 5) errs.push(String(m).slice(0, 300)); }
  addEventListener("error", function (e) { note((e.message || "errore") + (e.filename ? " @ " + e.filename.split("/").pop() + ":" + e.lineno : "")); });
  addEventListener("unhandledrejection", function (e) { var r = e.reason; note(r && (r.stack || r.message) ? (r.message || String(r)) + " " + String(r.stack || "").split("\n")[1] : String(r)); });
  var it = /^it\b/i.test(navigator.language || "");
  var T = it
    ? { t: "Mochi non è partita", p: "Qualcosa si è inceppato all'avvio. Prova questi rimedi, nell'ordine:", a: "Ricarica pulita", ah: "Scarica di nuovo l'app (i tuoi dati restano).", b: "Metti da parte i dati di questo telefono", bh: "Salva una copia dei dati locali e riparte vuota: se usi Dropbox la lista torna da lì.", c: "Copia l'errore", e: "Dettagli", m: "Memoria usata da Mochi", ok: "Copiato", bc: "Sicuro? I dati locali vengono salvati in un file e tolti da questo telefono.", by: "Sì, metti da parte i dati", n: "Annulla" }
    : { t: "Mochi didn't start", p: "Something got stuck at startup. Try these fixes, in order:", a: "Clean reload", ah: "Download the app again (your data stays).", b: "Set aside this phone's data", bh: "Saves a copy of the local data and starts empty: if you use Dropbox the list comes back from there.", c: "Copy the error", e: "Details", m: "Storage used by Mochi", ok: "Copied", bc: "Sure? Local data is saved to a file and removed from this phone.", by: "Yes, set the data aside", n: "Cancel" };
  function used() {
    var by = {}, tot = 0;
    // solo le chiavi di Mochi: le altre app dello stesso sito non sono affar nostro (e non vanno nei dettagli copiati)
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (!/^mochi\./.test(k)) continue; var n = (k.length + (localStorage.getItem(k) || "").length) * 2; tot += n; var g = k.slice(6).split(/[.:]/)[0]; by[g] = (by[g] || 0) + n; } } catch (e) {}
    return Math.round(tot / 1024) + " KB (" + Object.keys(by).map(function (g) { return g + " " + Math.round(by[g] / 1024) + " KB"; }).join(", ") + ")";
  }
  async function cleanReload() {
    try { var rs = await navigator.serviceWorker.getRegistrations(); for (var r of rs) await r.unregister(); } catch (e) {}
    try { for (var k of await caches.keys()) if (k !== "mochi-share") await caches.delete(k); } catch (e) {}
    location.reload();
  }
  // R22: niente confirm() del browser. Primo tocco: avviso e «Annulla» nel pannello (focus su Annulla,
  // perché l'azione toglie i dati); secondo tocco: si procede. Esc o Annulla tornano indietro.
  var armed = false;
  function $(id) { return document.getElementById(id); }
  function disarm() { armed = false; $("rs-b").textContent = T.b; $("rs-bh").textContent = T.bh; $("rs-n").hidden = true; $("rs-b").focus(); }
  function setAside() {
    if (!armed) { armed = true; $("rs-b").textContent = T.by; $("rs-bh").textContent = T.bc; $("rs-n").hidden = false; $("rs-n").focus(); return; }
    armed = false;
    var dump = {};
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^mochi\./.test(k)) dump[k] = localStorage.getItem(k); }
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(dump)], { type: "application/json" }));
    a.download = "mochi-backup-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".json"; document.body.appendChild(a); a.click();
    // si tengono la configurazione di Dropbox e le scelte personali; via lo stato della lista
    ["mochi.state", "mochi.rev"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    setTimeout(cleanReload, 800);
  }
  function show() {
    if (window.__mochiOk || document.getElementById("rescue")) return;
    var d = document.createElement("div"); d.id = "rescue"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-labelledby", "rescue-t");
    d.style.cssText = "position:fixed;inset:0;z-index:99999;overflow:auto;padding:24px 18px;background:#2a1f2e;color:#fff;font:16px/1.45 system-ui,sans-serif";
    var b = "display:block;width:100%;min-height:48px;margin:14px 0 4px;border:0;border-radius:24px;font:600 16px system-ui;cursor:pointer";
    d.innerHTML = '<h1 id="rescue-t" style="font-size:22px;margin:0 0 8px">🐰 ' + T.t + "</h1><p>" + T.p + "</p>" +
      '<button id="rs-a" style="' + b + ';background:#ff9cc6;color:#2a1f2e">' + T.a + '</button><small>' + T.ah + "</small>" +
      '<button id="rs-b" style="' + b + ';background:#4a3a52;color:#fff">' + T.b + '</button><small id="rs-bh" aria-live="polite">' + T.bh + "</small>" +
      '<button id="rs-n" hidden style="' + b + ';background:#ff9cc6;color:#2a1f2e">' + T.n + "</button>" +
      '<details style="margin-top:18px"><summary>' + T.e + '</summary><pre id="rs-e" style="white-space:pre-wrap;font-size:13px;background:#0003;padding:10px;border-radius:10px"></pre>' +
      '<button id="rs-c" style="' + b + ';background:#4a3a52;color:#fff">' + T.c + "</button>" +
      '<button id="rs-d" style="' + b + ';background:#4a3a52;color:#fff">' + (it ? "Accendi il debug e ricarica" : "Turn on debug and reload") + "</button></details>";
    document.body.appendChild(d);
    var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    var info = (errs.length ? errs.join("\n") : "timeout") + (window.__mlogText ? "\n\n--- registro ---\n" + window.__mlogText() : "") + "\n" + T.m + ": " + used() + "\nSW: " + (sw ? "sì" : "no") + " · stato pagina: " + document.readyState + " · lingua: " + (document.documentElement.lang || "?") + "\n" + navigator.userAgent;
    d.querySelector("#rs-e").textContent = info;
    // nomi delle cache: dicono quale versione è installata
    if (window.caches) caches.keys().then(function (ks) { info += "\ncache: " + ks.join(", "); d.querySelector("#rs-e").textContent = info; }).catch(function () {});
    d.querySelector("#rs-a").onclick = cleanReload;
    d.querySelector("#rs-b").onclick = setAside;
    d.querySelector("#rs-n").onclick = disarm;
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && armed) { e.preventDefault(); disarm(); } });
    d.querySelector("#rs-c").onclick = function (e) { navigator.clipboard.writeText(info).then(function () { e.target.textContent = T.ok; }); };
    d.querySelector("#rs-d").onclick = function () { try { localStorage.setItem("mochi.debug", "1"); } catch (e) {} location.reload(); };
    d.querySelector("#rs-a").focus();
  }
  // dal primo disegno, non da «load»: se una risorsa resta appesa «load» non arriva mai
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", function () { setTimeout(show, 12000); }); else setTimeout(show, 12000);
})();
