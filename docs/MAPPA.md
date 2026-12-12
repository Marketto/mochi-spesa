# Mappa del codice

Generata da `node tools/mappa.mjs`: non modificarla a mano. Per risparmiare token: parti da qui,
poi `grep -n` sul file giusto e leggi solo le righe utili. Non leggere `vendor/`, `icons/`,
`fonts/`, `css/icons.css` né le lingue diverse da `it.json` ed `en.json`.

| File | Cosa fa | Esporta |
|---|---|---|
| `index.html` |  |  |
| `sw.js` | Service worker: l'app funziona anche offline (al supermercato senza campo!). |  |
| `manifest.webmanifest` |  |  |
| `js/ai/adapters.js` | Adattatori HTTP: traducono una richiesta comune nel formato di ogni API e ne estraggono il testo. | `ApiError`, `NetError`, `chatText`, `mistralText`, `call` |
| `js/ai/index.js` | Punto d'ingresso dell'IA di Mochi. | `ready` |
| `js/ai/keys.js` | Chiavi IA dell'utente, uso giornaliero e pause. | `keyId`, `setShared`, `localKeys`, `allKeys`, `addKey`, `removeKey`, `usage`, `countUse`, `cooling`, `cool` |
| `js/ai/providers.js` | Catalogo dei servizi IA supportati e dei loro modelli. | `CAP`, `PROVIDERS`, `RETIRED`, `canWeb` |
| `js/ai/router.js` | Router delle richieste IA. | `TAG`, `cost`, `route`, `ready`, `extractJson`, `ask` |
| `js/ai/tasks.js` | Compiti di Mochi che usano l'IA: ogni funzione prepara il prompt e dichiara con i tag | `cercaOfferte`, `cercaMigliore`, `valuta`, `confrontaPrezzi`, `valutaOffline`, `estraiPrezzi` |
| `js/app.js` | ---------- RENDER ---------- | `keepFocus`, `renderLista`, `renderMonitor`, `VOTO`, `renderOfferte`, `renderValutazioni`, `render`, `deleteItem`, `stopVoice`, `setMic`, `shareApp`, `renderOnboard`, `installEvt`, `standalone`, `isIOS`, `renderInstall` |
| `js/background.js` | R17: lavoro in secondo piano (tecnica di Schiaccia PDF, `sfondo.js`, R-APP-05…08 e 23). | `ios`, `humWav`, `enabled`, `state`, `ask`, `begin`, `update`, `end`, `active` |
| `js/bridge.js` | Ponte locale tra le app di Marketto sullo stesso dominio (Kapibo ↔ Mochi Spesa). | `KEY`, `peek`, `send`, `take`, `installed`, `listen` |
| `js/categories.js` | Reparti automatici: riconosce il reparto dal nome del prodotto (parole italiane e inglesi). | `CATS`, `OTHER`, `rememberCat`, `catOf`, `iconOf`, `ORDER`, `catId`, `parseAdd`, `legacyCat` |
| `js/chains.js` | Catene supportate: ogni "adattatore" sa trovare i volantini ufficiali in corso e scaricarli | `via`, `lidlSlugs`, `lidlFlyer`, `CHAINS`, `chainList`, `OFFICIAL`, `officialChainOf`, `pdfLinks`, `pageChain`, `newPage` |
| `js/debug.js` | Registro di debug: script classico, caricato per primo. Sempre: errori e tappe dell'avvio (pochi KB, solo su |  |
| `js/dropbox.js` | Sincronizzazione con Dropbox, direttamente dal browser (OAuth PKCE, nessun server). | `redirectUri`, `isConnected`, `disconnect`, `SHARE_SCOPE`, `startAuth`, `handleRedirect`, `currentRev`, `download`, `upload`, `shareFolder`, `inviteMember`, `mountShared` |
| `js/flyer.js` | Lettura dei volantini (PDF o foto) con OCR nel browser: tesseract.js + pdf.js, caricati solo quando servono. | `MAX_PAGES`, `ocrLang`, `busy`, `readFlyer` |
| `js/geo.js` | Posizione: permesso del browser, distanza da casa, indirizzi ↔ coordinate con OpenStreetMap (Nominatim). | `AWAY_KM`, `distKm`, `permission`, `here`, `geocode`, `placeInfo`, `placeName` |
| `js/i18n.js` | Traduzioni: un file JSON piatto per lingua in locales/<codice>.json. | `LANGS`, `RTL`, `detect`, `setLang`, `t`, `list`, `apply`, `lang`, `locale`, `langName` |
| `js/legal.js` | R14: privacy, condizioni d'uso e scarico di responsabilità. Testi nelle chiavi legal.* di locales/ (paragrafi | `PRIVACY_PARAGRAFI`, `legalHtml`, `openLegal` |
| `js/logic/amazon.js` | Link di ricerca sul negozio Amazon del paese in cui si fa la spesa. Solo link: nessuna lettura delle pagine Amazon. | `amazonHost`, `amazonSearch`, `isAmazon` |
| `js/logic/best.js` | «Trova il prezzo migliore»: unisce i risultati di più fonti per un solo prodotto | `groupOf`, `qtyOf`, `withUnit`, `rank`, `fromShare`, `formatsOf`, `sameType`, `chainName`, `inRange`, `variants`, `slug` |
| `js/logic/importer.js` | Importazione dispensa da Invendo (export .xlsx o .csv), tutto nel browser, senza librerie. | `readXlsx`, `readCsv`, `toIsoDate`, `cleanName`, `parseInvendo`, `planImport`, `readFile` |
| `js/logic/pantry.js` | Dispensa: nomi, posti (luogo › scaffale › ripiano), quantità. Funzioni pure, testate in tests/pantry.test.mjs. | `norm`, `sameProduct`, `placeValue`, `parsePlace`, `sortedPlaces`, `placeOptions`, `placeLabel`, `parseShelves`, `shelvesToText`, `addQty`, `stepQty`, `levelsTopDown`, `nextLevel`, `splitLevels`, `shelfRenamer` |
| `js/logic/pricedb.js` | "I miei prezzi": piccolo database locale (IndexedDB) dei prezzi raccolti dall'utente per sé | `recId`, `clean`, `all`, `cached`, `add`, `remove`, `clear`, `prune`, `search`, `byStore`, `recent`, `guessAll`, `chunks` |
| `js/logic/store.js` | Stato condiviso e unione (merge) senza server. | `TOMBSTONE_MS`, `emptyState`, `SCHEMA`, `pick`, `isMap`, `merge`, `canWrite`, `normalize`, `stamp`, `same`, `sortKeys`, `live`, `uid` |
| `js/logic/util.js` | Piccole funzioni comuni a più moduli. | `hash` |
| `js/logic/volantino.js` | R19: analisi del testo dei volantini (funzioni pure, senza DOM): prezzi nelle righe, prodotti cercati con il | `pricesIn`, `findProducts`, `bestSaved` |
| `js/mascot-fx.js` | R02: effetti della mascotte (scintille, cuori, coriandoli) in un livello sopra la pagina. Solo transform e opacity; | `reducedMotion`, `burst` |
| `js/mascot-kit.js` | Kit della mascotte (R01): parti kawaii già curate come Hari (Hari Hari Puzzle) e Otto (Ottoteca). | `MOODS`, `GROUPS`, `PARTS`, `isColor`, `tint`, `star4`, `rnd`, `palette`, `buildMascot` |
| `js/mascot-live.js` | R01–R02: Mochi viva e interattiva (dal kit di app-forge). Il disegno si crea una volta: umori e gesti cambiano | `mountMochi` |
| `js/mascot.js` | R01: Mochi, la mascotte. UNICA fonte del disegno: la usano la pagina (js/mascot-live.js), il wizard, il tour | `COLORS`, `SPEC`, `mascotSVG`, `frase` |
| `js/openprices.js` | Prezzi gratuiti da Open Prices (Open Food Facts): segnalati dalla community, dati ODbL. Nessuna chiave. | `SITE`, `priceUrl`, `words`, `matches`, `simplify`, `nearby`, `unitPrice`, `bestFor` |
| `js/rescue.js` | Salvagente dell'avvio: script classico, caricato prima dei moduli. Se l'app non parte entro pochi secondi |  |
| `js/serp.js` | Prezzi veri da Amazon e da Google Shopping (che raccoglie i negozi online) tramite SerpApi. | `SIGNUP`, `KEY_PAGE`, `getKey`, `setKey`, `used`, `country`, `parseAmazon`, `parseShopping`, `search` |
| `js/shops.js` | Negozi vicini da OpenStreetMap (Overpass API), raggruppati per insegna. | `buildQuery`, `group`, `sameShop`, `nearby` |
| `js/tastiera.js` | R21 Tastiera del telefono: si apre solo quando l'utente tocca un campo e si chiude a fine azione. | `scrivibile`, `touch`, `chiudiTastiera`, `focusDialogo` |
| `js/theme-boot.js` | Prima del disegno: imposta il tema salvato (script classico, senza moduli, per evitare il lampo di colori). |  |
| `js/theme.js` | Temi: auto (segue il sistema), chiaro, scuro, alto contrasto, daltonici. Scelta salvata su questo dispositivo. | `THEMES`, `systemTheme`, `getTheme`, `applyTheme`, `setTheme` |
| `js/tour.js` | Guida sugli elementi veri: ogni passo evidenzia un elemento con una nuvoletta di Mochi. | `STEPS`, `cmp`, `pick`, `seen`, `markSeen`, `place`, `topBars`, `runTour` |
| `js/ui/core.js` | Base condivisa dell'interfaccia: utilità, configurazione, stato, mascotte, avvisi, schede e finestre. | `setHooks`, `folderOf`, `away`, `$`, `esc`, `ic`, `num`, `safeUrl`, `lsGet`, `lsSet`, `quando`, `CUR_BY_COUNTRY`, `CURRENCIES`, `paese`, `currency`, `searchCurrency`, `zonaAI`, `amzOn`, `amzLink`, `amzSaved`, `fmt`, `money`, `money3`, `curSymbol`, `perUnit`, `LOCAL_CFG`, `isLocal`, `BUILT_KEY`, `okProxy`, `PROXY`, `DBX_CFG_KEY`, `dbxCfg`, `connectDropbox`, `me`, `setMe`, `hadState`, `state`, `seen`, `setState`, `save`, `deviceId`, `BY`, `mutate`, `mochi`, `toastT`, `toast`, `motionOk`, `sparkles`, `confetti`, `confirmDlg`, `applyAnim`, `tabs`, `selectTab`, `sheet` |
| `js/ui/location.js` | Posizione: casa, paese dalla posizione (mai dalla lingua) e «fuori casa». | `AWAY_KEY`, `fillCountry`, `awayAsked`, `home`, `usaPosizione`, `checkAway` |
| `js/ui/onboarding.js` | Novità, presentazione iniziale (con accettazione di privacy e condizioni) e guida sugli elementi. | `openNews`, `WIZ`, `wiz`, `policyOk`, `bullets`, `wizBody`, `renderWizard`, `openWizard`, `startTour` |
| `js/ui/pantry.js` | Dispensa: luoghi, «metti via la spesa», Kapibo e scheda dispensa. | `nameOf`, `placeName`, `placeOpts`, `findInPantry`, `addToList`, `takenFromStore`, `editQty`, `lastPlace`, `putAway`, `kapMode`, `KAP_BTNS`, `kapNever`, `sendToKapibo`, `kapBusy`, `checkKapibo`, `homeAsked`, `checkHome`, `renderPantry`, `addPantryItem`, `editPantryItem`, `shelfSeq`, `shelfBlock`, `searchPoint`, `opNote`, `OP_CREDIT`, `oggiISO`, `shortDate`, `savedOptions`, `mergeOptions` |
| `js/ui/prices.js` | Prezzi: prezzo migliore, volantini, «I miei prezzi», dove conviene, offerte seguite, valuta un affare. | `BEST_KEY`, `bestRun`, `renderBestHow`, `srcLabel`, `bestRow`, `renderBest`, `findBest`, `chainsNear`, `pool`, `webBest`, `FLY_TXT`, `myChains`, `chainOf`, `chainRun`, `refreshChains`, `matchChainTexts`, `ingestFlyer`, `flyerNames`, `renderFlyerBest`, `sharedStore`, `renderDb`, `dbT`, `takeShare`, `initPrices`, `prefOf`, `togglePref`, `compareBody`, `openCompare`, `runCompare`, `renderPrefs`, `searching`, `endSearch`, `words`, `readVal` |
| `js/ui/settings.js` | Impostazioni: tu, zona e negozi, volantini ufficiali, ponte, SerpApi, chiavi IA, barra Salva/Annulla, file di salvataggio. | `fillLangSelect`, `fillSettings`, `changeLang`, `splitShops`, `pickedShops`, `checkedShops`, `kmFmt`, `renderShops`, `loadShops`, `shopsTimer`, `OFFICIAL_LIST`, `renderPages`, `testPonte`, `renderSerp`, `mask`, `until`, `providerInfo`, `renderAiKeys`, `fillProviders`, `fillProvider`, `shareKeys`, `settingsDirty`, `setDirty`, `saveSettings`, `normPath`, `resumeInvite` |
| `js/ui/sync.js` | Sincronizzazione con Dropbox (formato in docs/sync-format.md). | `rev`, `syncKind`, `syncSet`, `conflictRuns`, `readOnlyFile`, `localChanged`, `scheduleSync`, `sync` |
| `js/update.js` | R06–R21: aggiornamenti. L'app aperta a lungo controlla ogni ora (e quando torna in primo piano) se c'è una | `watchUpdates` |
| `js/version.js` | Versione dell'app e novità da mostrare dopo gli aggiornamenti. | `APP_VERSION`, `POLICY_VERSION`, `CHANGELOG`, `newer`, `novitaDopo` |
| `js/voice.js` | Dettatura vocale gratuita con il riconoscimento del browser (Web Speech API). | `supported`, `toList`, `listen` |
| `js/work.js` | R17: lavoro in background. Le elaborazioni pesanti girano in un Web Worker (l'interfaccia non si blocca) e, | `runInWorker`, `busy` |
| `js/workers/volantino.worker.js` | R17: cerca i prodotti nel testo di un volantino senza bloccare l'interfaccia (js/work.js → runInWorker). |  |
| `tools/app-icon.mjs` | R04: icona dell'app e favicon dalla mascotte (js/mascot.js), con le proporzioni di Ottoteca (tools/icona-app.mjs, |  |
| `tools/build-icons.mjs` | R03: costruisce il font di icone "Mochi Icons" (fonts/mochi-icons.woff2 + css/icons.css + fonts/anteprima.html) |  |
| `tools/build-vectors.mjs` | Genera tests/vectors/*.json: input scritti a mano, "atteso" calcolato da merge() e poi controllato a mano. |  |
| `tools/commit-policy.mjs` | R20, regola sulle firme dei commit (scelta alla creazione: tools/commit-policy.json; senza file nessun controllo). | `NOREPLY`, `checkCommit`, `readPolicy` |
| `tools/docs-check.mjs` | I percorsi scritti tra apici inversi nei documenti per gli agenti devono esistere (file spostati o rinominati). | `candidates`, `commands`, `checkDocs` |
| `tools/hooks/after-edit.mjs` | Hook di Claude Code (PostToolUse su Edit/Write): dopo una modifica parte il controllo giusto, nella cartella |  |
| `tools/hooks/before-commit.mjs` | Hook di Claude Code (PreToolUse su Bash): prima di git commit o git push controlla i dati sensibili | `words`, `gitCalls`, `commitInfo` |
| `tools/i18n-check.mjs` | R08: ogni lingua in locales/ ha le stesse chiavi e gli stessi segnaposto {…} di en.json. |  |
| `tools/icona-app.mjs` | R04 Icona dell'app, sul modello di Ottoteca (l'icona più riuscita, misurata il 2026-12-07) con le scelte del | `ICONA`, `CERCHIO`, `adatta`, `nelCerchio`, `rifinitura`, `iconaSVG`, `togliEffetti`, `copre`, `diLato` |
| `tools/icons/icons.mjs` | R03: icone "Mochi Icons" (griglia 24, tratto 2 arrotondato, stile morbido come la mascotte). Unica fonte: | `ICONS` |
| `tools/mappa.mjs` | docs/MAPPA.md: file → cosa fa → funzioni esportate. Serve agli agenti per leggere solo ciò che serve | `describe`, `buildMap` |
| `tools/mascotte-check.mjs` | R01: controllo automatico della mascotte (kit come Hari e Otto). Errori = cose che rompono animazioni, stati o leggibilità. | `checkMascot` |
| `tools/privacy-check.mjs` | Blocca commit e pubblicazione se nei file tracciati finiscono dati sensibili. |  |
| `tools/test-reporter.mjs` | Reporter compatto per node --test: costa pochi token agli agenti che leggono l'output di npm test. |  |
| `tools/ui-audit.mjs` | Controllo dell'interfaccia con Playwright + axe-core (WCAG 2.2 AA). |  |
| `tests/ai.test.mjs` | Router IA: scelta del modello per tag, ripiego, pause e chiavi. |  |
| `tests/amazon.test.mjs` |  |  |
| `tests/best.test.mjs` |  |  |
| `tests/bridge.test.mjs` |  |  |
| `tests/chains.test.mjs` |  |  |
| `tests/flyer.test.mjs` |  |  |
| `tests/i18n.test.mjs` | Controlla che tutte le lingue abbiano tutte le chiavi, con gli stessi segnaposto. |  |
| `tests/importer.test.mjs` |  |  |
| `tests/mascot.test.mjs` | R01–R04: Mochi passa il controllo della mascotte di app-forge, in tutti gli umori; id unici; icona generata. |  |
| `tests/openprices.test.mjs` |  |  |
| `tests/pantry.test.mjs` | Test della dispensa: node --test tests/*.test.mjs |  |
| `tests/pricedb.test.mjs` |  |  |
| `tests/rescue.test.mjs` | R22: il salvagente dell'avvio conferma dentro il suo pannello, mai con confirm() del browser. |  |
| `tests/serp.test.mjs` | paese dalla posizione; la lingua decide solo la lingua dei risultati |  |
| `tests/shops.test.mjs` |  |  |
| `tests/store.test.mjs` | Test: node --test tests/*.test.mjs |  |
| `tests/sw.test.mjs` | Il service worker deve mettere in cache tutti i moduli dell'app, altrimenti offline l'app non parte. |  |
| `tests/syncformat.test.mjs` | stato com'era scritto dalla v1.9.0 (formato v1) |  |
| `tests/tastiera.test.mjs` | R21: tastiera solo quando serve. |  |
| `tests/tour.test.mjs` | R13: il riquadro segue l'elemento; la scheda va sotto o sopra senza coprirlo (place dal modello di app-forge). |  |
| `tests/vectors.test.mjs` | Vettori comuni del "Mochi Sync Format" (tests/vectors): gli stessi file li usano anche gli altri client. |  |
| `tests/volantino-worker.test.mjs` | R17: il worker dei volantini risponde con l'avanzamento e poi con i prodotti trovati (come findProducts). |  |
