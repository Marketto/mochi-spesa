# Mochi Spesa — guida per agenti

PWA senza build (moduli ES "vanilla"), pubblicata su GitHub Pages da `main`.
Rispondi all'utente in italiano, con tono semplice.

## Router
Skill e agenti arrivano dal plugin app-forge (`app-forge:<nome>`); le regole di quest'app vincono.

| Se la richiesta parla di… | Skill | Agente | Modello · effort |
|---|---|---|---|
| funzione nuova, modifica dell'interfaccia, alternative grafiche | `proposte` | `architetto` / `ui-kawaii` | opus · high |
| mascotte, icone, «l'icona taglia Mochi» | `mascotte-e-icone`, `verifica-mascotte` | `ui-kawaii` | sonnet · medium |
| testi e lingue (qui con `tools/add-keys.py`) | `traduzioni` | `traduttore` | sonnet · low |
| bug, errore, «non funziona» | `indaga-bug` | — | sonnet · medium |
| IA, sync Dropbox, ponte Cloudflare, formato dei dati | — | `architetto` | opus · high |
| privacy e condizioni | `legale`, `verifica-testi` | `verificatore-testi` | opus · high |
| «funziona?», prima del commit | `verifica` | `collaudatore` | haiku · low |
| versione, pubblicazione (vedi «A ogni rilascio») | `rilascio` | `rilascio` | haiku · low |

## Comandi
- Test: `npm test` (test, traduzioni, dati sensibili, percorsi nei documenti, mappa del codice): deve passare prima di ogni commit.
- Prima di leggere il codice: `docs/MAPPA.md` (file → cosa fa → funzioni; si rigenera con `npm run mappa`), poi `grep -n` e leggi solo le righe utili. Non leggere `vendor/` né `tools/archivio/`.
- Controlli automatici (R20): hook git in `.githooks/` (attivi dopo `npm install`) e hook di Claude Code in `.claude/settings.json` (`tools/hooks/`).
- Controllo interfaccia: `npm ci` poi `npm run ui` (Playwright + axe; `CHROMIUM_PATH=/usr/bin/google-chrome` se il browser di Playwright manca). Gira anche nel deploy.
- Dati personali nel repo: `node tools/privacy-check.mjs` (gira anche nel deploy).
- Controllo regole app: `npx -y github:Marketto/app-forge controlla`.
- Icone dei pulsanti: disegni in `tools/icons/icons.mjs`, poi `npm run icons` (font `fonts/mochi-icons.woff2`).
- Mascotte (R01–R02): disegno unico in `js/mascot.js` (dal kit `js/mascot-kit.js` di app-forge), animazioni in `css/mascot.css` e `js/mascot-live.js`; controllo `node tools/mascotte-check.mjs`.
- Icona dell'app e favicon (R04): `npm run app-icon` (da `js/mascot.js`, proporzioni in `tools/icona-app.mjs`). Mai ritoccare a mano SVG e PNG generati.
- Prova nel browser: `python3 -m http.server 8765` e apri http://localhost:8765/.

## A ogni rilascio
- `js/version.js`: `APP_VERSION` e una voce in `CHANGELOG` (chiave `new.*` tradotta). Le versioni di sole correzioni possono non avere la voce.
- `sw.js`: aumenta `CACHE` (`mochi-spesa-vNN`) e aggiungi ogni nuovo modulo a `SHELL` (c'è un test).
- Testi nuovi: chiave in **tutte** le lingue di `locales/` con `python3 tools/add-keys.py testi.json` (controlla lingue e segnaposto; anche il test i18n lo verifica). I vecchi script sono in `tools/archivio/`.
- Cambi alla privacy (`legal.p*`): aggiorna `POLICY_VERSION` (inizia con la data `AAAA-MM-GG`) e il numero di paragrafi in `js/legal.js` e `tests/i18n.test.mjs`.
- Dopo il push: verifica che https://marketto.github.io/mochi-spesa/js/version.js mostri la nuova versione.

## Regole
- R19: la logica pura (senza DOM) sta in `js/logic/`, l'interfaccia in `js/ui/`.
- R17: elaborazioni lunghe in un Web Worker (`js/work.js`, worker in `js/workers/`) e, se l'utente lo accetta, anche con l'app nascosta (`js/background.js`).
- R21: niente tastiera aperta da sola nei dialoghi (`js/tastiera.js`); la pagina si ricarica solo per una versione nuova (`js/update.js`).
- R14: font e librerie di terzi vanno elencati in `docs/LICENZE.md` prima di usarli. Niente statistiche d'uso (R15): scelta del proprietario.
- Nessun dato personale, chiave o token nel repo: le configurazioni personali stanno in `config.local.js` (ignorato) o nelle impostazioni dell'utente (Dropbox).
- Formato del file condiviso: `docs/sync-format.md`; ogni modifica a `js/logic/store.js` deve passare i vettori in `tests/vectors/`.
- IA: catalogo in `js/ai/providers.js`, scelta del modello in `js/ai/router.js`, prompt in `js/ai/tasks.js`.
- Ponte Cloudflare (`worker/`): solo siti ufficiali; l'elenco `OFFICIAL_DOMAINS` deve restare uguale a `OFFICIAL` in `js/chains.js` (test).
- Fonti esterne: solo API pubbliche o siti ufficiali. Mochi non legge in automatico gli aggregatori di volantini (DoveConviene, PromoQui…): può solo citarli all'IA, che li consulta durante la ricerca web come farebbe una persona, e linkarli.
- **Pulizia**: file temporanei, report, schermate e copie di prova li cancella a fine attività chi li ha creati (agente, skill, strumento, test), quando non servono più; restano solo gli archivi voluti (es. `docs/proposte/`).
