// R19: analisi del testo dei volantini (funzioni pure, senza DOM): prezzi nelle righe, prodotti cercati con il
// prezzo più vicino, miglior prezzo salvato. Le usa js/flyer.js e il worker js/workers/volantino.worker.js (R17).
import { matches } from "../openprices.js";

// ---------- prezzi nel testo ----------
// 1,99 € · €1.99 · 1,99€ · 1 99,€ (euro e centesimi staccati nei volantini) · 0,99/kg
const PRICE = /(?:€\s*)?(\d{1,3})\s?[,.](\d{2})\s?€?(?!\d)|(\d{1,3})\s(\d{2}),?\s?€/g;
const PER_UNIT = /^\s*(?:€\s*)?\/?\s*(?:al\s+)?(kg|l|lt|litro|pz|lavaggio|lav)\b/i;

/** Prezzi trovati in una riga: [{ prezzo, perUnita }]. */
export function pricesIn(line) {
  const out = [];
  for (const m of line.matchAll(PRICE)) {
    const v = m[1] != null ? +`${m[1]}.${m[2]}` : +`${m[3]}.${m[4]}`;
    if (!(v > 0 && v < 1000)) continue;
    out.push({ prezzo: v, perUnita: PER_UNIT.test(line.slice(m.index + m[0].length, m.index + m[0].length + 12)) });
  }
  return out;
}

/**
 * Per ogni prodotto cercato, le righe del volantino che lo nominano e il prezzo più vicino
 * (stessa riga o fino a 4 righe sotto). Ritorna [{ nome, riga, prezzo, perUnita }].
 */
export function findProducts(text, nomi) {
  const lines = String(text).split(/\r?\n|\f/).map(l => l.trim()).filter(Boolean), out = [];
  for (const nome of nomi) {
    const seen = new Set();
    for (let i = 0; i < lines.length; i++) {
      if (!matches(nome, lines[i])) continue;
      let pr = null, ctx = [lines[i]];
      for (let k = i; k < Math.min(lines.length, i + 5) && !pr; k++) {
        if (k > i) ctx.push(lines[k]);
        const ps = pricesIn(lines[k]); const main = ps.find(p => !p.perUnita) || null;
        if (main) {
          const u = ps.find(p => p.perUnita) || (k + 1 < lines.length ? pricesIn(lines[k + 1]).find(p => p.perUnita) : null);
          pr = { ...main, unit: u ? u.prezzo : null };
        }
      }
      if (!pr) continue;
      const key = pr.prezzo + "|" + lines[i];
      if (seen.has(key)) continue; seen.add(key);
      out.push({ nome, riga: ctx.join(" · ").slice(0, 140), prezzo: pr.prezzo, prezzoUnit: pr.unit });
    }
  }
  return out;
}

/** Miglior prezzo noto (ancora valido o degli ultimi `giorni`) per un prodotto, dai volantini salvati. */
export function bestSaved(nome, prezzi, oggi = new Date().toISOString().slice(0, 10), giorni = 120) {
  const limite = new Date(Date.now() - giorni * 864e5).toISOString().slice(0, 10);
  return prezzi.filter(p => matches(nome, p.nome) || matches(p.nome, nome))
    .filter(p => (p.validoFino && p.validoFino >= oggi) || (p.data || "") >= limite)
    .sort((a, b) => a.prezzo - b.prezzo);
}
