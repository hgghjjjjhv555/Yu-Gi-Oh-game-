# OCGCore trace diagnostics

For local diagnosis, set `OCGCORE_TRACE=1` when running an OCGCore duel or test. The adapter emits one JSON record per raw prompt and response, including all raw core messages returned in that processing step and a projected board snapshot (hands, monsters, Spell/Trap zones, Field Zone, Graveyard, banished cards, Life Points, and Deck counts). BigInt fields are serialized as decimal strings. Records are prefixed with `[OCGCore trace]` so they can be filtered from test-runner output.

Example:

```sh
OCGCORE_TRACE=1 node --import tsx --test --test-name-pattern='Mirror Force' tests/integration/ocgcore.test.ts 2>&1 | tee /tmp/ocgcore-mirror-force.log
```

Tracing is off by default and does not alter duel responses. Treat trace files as local debugging artifacts: board snapshots and raw messages can contain private card information. Do not commit or share them publicly without reviewing/redacting them.
