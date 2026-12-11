@AGENTS.md

## Solo per Claude Code
- Skill e agenti del router: plugin `app-forge` (attivo da `.claude/settings.json`), con il prefisso `app-forge:`.
- Gli hook in `.claude/settings.json` lanciano da soli i controlli: se uno blocca, correggi il problema, non aggirarlo.
- Prima di dire che un lavoro è finito esegui `npm test` e riporta il risultato.
