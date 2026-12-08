// R21 Tastiera del telefono: si apre solo quando l'utente tocca un campo e si chiude a fine azione.
// Cause viste nelle app: focus automatico su un campo all'apertura di ogni dialogo (la tastiera si apre senza
// che l'utente tocchi un campo), campi tolti o ricostruiti mentre sono a fuoco (pagina rifatta con innerHTML:
// si evita con js/lista.js) e meta viewport senza interactive-widget=resizes-content (con la tastiera
// la pagina non si accorcia su Chrome Android). Da usare nei dialoghi con campi di testo.

/** Elementi che aprono la tastiera. */
export const scrivibile = el => !!el?.matches?.('input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=color],[type=file]),textarea,[contenteditable=""],[contenteditable=true]');

/** Telefono o tablet (dito, non mouse). */
export const touch = (mm = globalThis.matchMedia) => !!mm?.("(pointer: coarse)").matches;

/** Fine di un'azione (Salva, Annulla): se il focus è in un campo, lo toglie e la tastiera si chiude. */
export function chiudiTastiera(doc = document) {
  const a = doc.activeElement;
  if (scrivibile(a)) { a.blur(); return true; }
  return false;
}

/**
 * Focus all'apertura di un dialogo: su computer il primo campo (si scrive subito), sul telefono il titolo
 * o il primo pulsante, così la tastiera non copre il dialogo finché l'utente non tocca un campo.
 */
export function focusDialogo(dlg, mm) {
  const campo = dlg.querySelector("input:not([type=hidden]),select,textarea");
  const dest = !touch(mm) && campo ? campo : dlg.querySelector("h1,h2,[autofocus],button") || dlg;
  if (/^H\d$/.test(dest.tagName || "")) dest.tabIndex = -1;
  dest.focus?.({ preventScroll: true });
  return dest;
}
