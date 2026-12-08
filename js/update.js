// R06–R21: aggiornamenti. L'app aperta a lungo controlla ogni ora (e quando torna in primo piano) se c'è una
// versione nuova. Il service worker nuovo prende subito il controllo: si avvisa con un pulsante «Ricarica»; se l'app
// va in secondo piano senza lavoro in sospeso, si ricarica da sola al ritorno. È l'unico punto dell'app che ricarica
// la pagina (a parte il recupero di js/rescue.js e lo spegnimento del debug in js/debug.js).
import { t } from "./i18n.js";
import { toast } from "./ui/core.js";

/** busy(): true se c'è lavoro in sospeso (impostazioni non salvate, volantino in lettura). */
export function watchUpdates({ busy = () => false } = {}) {
  const hadController = !!navigator.serviceWorker.controller;
  let pending = false;
  navigator.serviceWorker.register("sw.js").then(reg => {
    setInterval(() => reg.update().catch(() => {}), 3600e3);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || pending) return; // prima installazione: niente da ricaricare
    pending = true;
    toast(t("upd.ready"), "magic", { label: t("upd.reload"), icon: "refresh", run: () => location.reload() });
  });
  document.addEventListener("visibilitychange", () => {
    if (pending && document.visibilityState === "visible" && !busy()) location.reload();
  });
}
