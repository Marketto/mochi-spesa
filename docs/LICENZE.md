# Licenze e attribuzioni

Tutto ciò che non è stato creato per Mochi Spesa (font, librerie in `vendor/`) va qui **prima** di usarlo (R14 di app-forge).
Ammesse solo licenze che permettono l'uso e la modifica nell'app (OFL, MIT, Apache-2.0, CC0, CC BY con attribuzione).
Mascotte, icona dell'app e icone dei pulsanti sono originali (R01, R03, R04).

| Cosa | File | Autore | Licenza | Link | Attribuzione richiesta |
|---|---|---|---|---|---|
| Mascotte Mochi, icona e favicon | `js/mascot.js`, `icons/` | creati per l'app | MIT, come l'app | — | no |
| Icone dei pulsanti (Mochi Icons) | `fonts/mochi-icons.woff2`, disegni in `tools/icons/icons.mjs` | creati per l'app | MIT, come l'app | — | no |
| Font M PLUS Rounded 1c | `fonts/m-plus-rounded-1c-*.woff2` | Coji Morishita, M+ Fonts Project (pacchetto @fontsource) | SIL OFL 1.1 | https://fonts.google.com/specimen/M+PLUS+Rounded+1c | sì, con la licenza (testo OFL) |
| Font Baloo Bhaijaan 2 (arabo) | `fonts/baloo-bhaijaan-2-*.woff2` | Ek Type (pacchetto @fontsource) | SIL OFL 1.1 | https://fonts.google.com/specimen/Baloo+Bhaijaan+2 | sì, con la licenza (testo OFL) |
| pdf.js | `vendor/pdfjs/` | Mozilla | Apache-2.0 (`vendor/pdfjs/LICENSE`) | https://github.com/mozilla/pdf.js | sì, file LICENSE incluso |
| tesseract.js | `vendor/tesseract/` | Jerome Wu e contributori | Apache-2.0 (`vendor/tesseract/LICENSE.md`) | https://github.com/naptha/tesseract.js | sì, file LICENSE incluso |
| Motore OCR e dati delle lingue (scaricati da jsDelivr quando servono) | `tesseract.js-core@7.0.0`, `@tesseract.js-data` | progetto Tesseract / naptha | Apache-2.0 | https://github.com/naptha/tesseract.js-core | non nel repo |
| Kit della mascotte e strumenti delle icone | `js/mascot-kit.js`, `tools/icona-app.mjs`, `tools/mascotte-check.mjs` e strumenti in `tools/` presi dal modello | app-forge (stesso autore) | MIT | https://github.com/Marketto/app-forge | no |

I file `.woff2` dei font sono sottoinsiemi non modificati dei pacchetti @fontsource; l'elenco dei file viene da `tools/build-fonts.py`.
