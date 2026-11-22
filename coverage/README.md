# Coverage artifacts

`effects.json` is a historical artifact generated on 2026-11-09, not a verified coverage report for the current source revision. The current checkout does not contain the required authoritative `game-data/online-cards.json` input, so `npm run coverage` deliberately stops after the smoke and fuzz stages with a clear BLOCKED message. Do not use the historical summary fields as current proof.

No replacement card catalog or coverage data has been fabricated. Once the official source file is supplied, run `npm run coverage`; the generator now distinguishes card names merely referenced in test source from smoke/fuzz execution evidence.
