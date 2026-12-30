# Local OCGCore runtime bundle

This directory tracks only the trimmed runtime files required by the local Solo game:

- `duel.json.gz`: the selected card database rows and Lua scripts needed by this project's playable catalog.
- `duel.revision`: source-derived revision stamp for the generated runtime bundle.
- `duel.manifest.json`: SHA-256, file-size, card/script inventory, pinned upstream revisions, source fingerprint and license-file hashes.
- `CardScripts-COPYING` and `Distribution-LICENSE`: upstream licence notices shipped with the data.

The full upstream database `data.json.gz` and transient checkouts are not tracked. A clean clone validates this committed runtime bundle and uses it directly; it does not fetch Project Ignis at startup or build time. A change to the pinned engine sources, lockfile, or bundle generator invalidates the source fingerprint and fails closed until a reviewed bundle is regenerated.

Card-face images are intentionally not included. The game uses its local card back and local procedural Field Mat appearance instead.
