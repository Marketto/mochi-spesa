// R17: cerca i prodotti nel testo di un volantino senza bloccare l'interfaccia (js/work.js → runInWorker).
// Riceve { text, nomi }, risponde { progress } durante il lavoro e { result } (righe trovate) alla fine.
import { findProducts } from "../logic/volantino.js";

self.onmessage = ({ data: { text, nomi } }) => {
  try {
    const out = [];
    nomi.forEach((n, i) => { out.push(...findProducts(text, [n])); self.postMessage({ progress: (i + 1) / nomi.length }); });
    self.postMessage({ result: out });
  } catch (e) { self.postMessage({ error: String(e?.message || e) }); }
};
