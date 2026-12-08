// Lettura dei volantini (PDF o foto) con OCR nel browser: tesseract.js + pdf.js, caricati solo quando servono.
// Il file non lascia il telefono: dal CDN si scaricano solo il motore OCR e il modello della lingua.
// R17: OCR (tesseract.js) e lettura dei PDF (pdf.js) girano nei loro Web Worker; la pagina resta libera.

// librerie servite dal sito (vendor/, versioni fisse); dal CDN solo il motore WebAssembly a versione fissa e i dati delle lingue
const TESS = new URL("../vendor/tesseract/tesseract.min.js", import.meta.url).href;
const TESS_WORKER = new URL("../vendor/tesseract/worker.min.js", import.meta.url).href;
const TESS_CORE = "https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0";
const PDFJS = new URL("../vendor/pdfjs/pdf.min.mjs", import.meta.url).href;
const PDFJS_WORKER = new URL("../vendor/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
export const MAX_PAGES = 24;

// lingua dell'app → modello Tesseract
const OCR_LANG = { it: "ita", en: "eng", es: "spa", fr: "fra", de: "deu", pt: "por", nl: "nld", pl: "pol", ro: "ron", cs: "ces", sk: "slk", sl: "slv", hr: "hrv",
  hu: "hun", bg: "bul", el: "ell", sv: "swe", da: "dan", fi: "fin", et: "est", lv: "lav", lt: "lit", ga: "gle", mt: "mlt", ru: "rus", zh: "chi_sim", ja: "jpn", ko: "kor", ar: "ara",
  be: "bel", bs: "bos", ca: "cat", eu: "eus", gl: "glg", is: "isl", lb: "ltz", mk: "mkd", no: "nor", sq: "sqi", sr: "srp", tr: "tur", uk: "ukr" };
export const ocrLang = l => OCR_LANG[l] || "eng";

function loadScript(src) {
  return new Promise((ok, ko) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement("script"); s.src = src; s.async = true;
    s.onload = () => ok(); s.onerror = () => ko(new Error("load " + src)); document.head.append(s);
  });
}

/** Immagini (canvas o file) da un PDF o da una foto. */
async function* pages(file, onProgress) {
  if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) {
    const pdfjs = await import(/* @vite-ignore */ PDFJS);
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const n = Math.min(doc.numPages, MAX_PAGES);
    try { for (let i = 1; i <= n; i++) {
      onProgress?.({ step: "page", page: i, pages: n });
      const page = await doc.getPage(i);
      // un PDF con testo vero non ha bisogno di OCR: si disegna la pagina solo quando serve
      const tc = await page.getTextContent(); const txt = tc.items.map(x => x.str + (x.hasEOL ? "\n" : " ")).join("");
      if (txt.replace(/\s/g, "").length > 200) { yield { text: txt }; continue; }
      const vp = page.getViewport({ scale: 2 }), c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      yield { image: c };
    } } finally { doc.destroy(); } // libera memoria e worker di pdf.js
  } else { onProgress?.({ step: "page", page: 1, pages: 1 }); yield { image: file }; }
}

/** Testo del volantino. onProgress({step, page, pages, p}) per la barra di avanzamento. */
let reading = 0;
/** Lettura di un volantino in corso (per avvisare prima di chiudere la pagina). */
export const busy = () => reading > 0;
export async function readFlyer(file, lang, onProgress) {
  let worker = null, out = "";
  reading++;
  try {
    for await (const pg of pages(file, onProgress)) {
      if (pg.text) { out += pg.text + "\f"; continue; }
      if (!worker) {
        onProgress?.({ step: "load" });
        await loadScript(TESS);
        worker = await window.Tesseract.createWorker(lang, 1, { workerPath: TESS_WORKER, corePath: TESS_CORE, logger: m => m.status === "recognizing text" && onProgress?.({ step: "ocr", p: m.progress }) });
      }
      const { data } = await worker.recognize(pg.image);
      out += data.text + "\f";
    }
  } finally {
    reading--; await worker?.terminate(); }
  return out;
}

// Analisi del testo (pura, R19): in js/logic/volantino.js; per i volantini lunghi gira in un Web Worker (R17).
export { pricesIn, findProducts, bestSaved } from "./logic/volantino.js";
