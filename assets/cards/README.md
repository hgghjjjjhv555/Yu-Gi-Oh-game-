# Local official card artwork pack

This directory is populated on the user's own device from the encrypted, private card-art pack delivered for this project. The pack contains 3,190 unique standard full-card images, covering 3,198 catalog records; eight legacy video-game alternate-art IDs are canonicalized to the same standard face as their physical OCG/TCG card.

Extract the delivered archive at the repository root. It contains:

- `assets/cards/full/<passcode>.jpg`: complete standard card faces used by DOM cards, Deck Editor, portraits, and Phaser.
- `assets/cards/cropped/<passcode>.jpg`: cropped artwork used only as blurred Field Mat backgrounds, never as a card face.
- `assets/cards/manifests/`: per-file source, dimensions, byte size, status and SHA-256 records.

The application resolves card faces to `/cards/full/` and Field Mat art to `/cards/cropped/`. No runtime image proxy, remote fallback or Anime card style is retained.

The three procedural Field Mats need no image. Field Mat artwork shares passcodes with the full-card inventory but remains a separate cropped background variant.

The image files and generated manifests are excluded from Git because Yu-Gi-Oh! artwork remains the property of Konami/rightsholders. YGOPRODeck's download/cache guidance is not a redistribution licence. Keep this pack for your local, non-commercial project use; do not publish the binary images or use them commercially without permission.

After extracting the archive into this directory, run:

```sh
npm run cards:images:verify
npm run build
```
