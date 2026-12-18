#!/usr/bin/env bash
set -Eeuo pipefail

# Preserve every secondary branch head as an annotated archive tag and a Git bundle.
# This script intentionally DOES NOT delete branches or close pull requests.
# Run from a clone of hgghjjjjhv555/Yu-Gi-Oh-game- with origin configured.
#
#   bash scripts/archive-secondary-branches.sh          # dry run
#   bash scripts/archive-secondary-branches.sh --apply  # create/push tags + bundle
#
# The exact expected SHAs are guards. If a branch has moved, stop and review it.

MODE="${1:---dry-run}"
if [[ "$MODE" != "--dry-run" && "$MODE" != "--apply" ]]; then
  echo "Usage: $0 [--dry-run|--apply]" >&2
  exit 2
fi

REPO="hgghjjjjhv555/Yu-Gi-Oh-game-"
DATE="2026-12-18"
ARCHIVE_DIR="${ARCHIVE_DIR:-../yu-gi-oh-branch-archive-$DATE}"
BUNDLE="$ARCHIVE_DIR/yu-gi-oh-secondary-branches-$DATE.bundle"

# Keep main and the large audit branch as live development branches.
LIVE_MAIN="e7ecd47924abd2d71ef61b1ba823856528bdbc03"
LIVE_AUDIT="fcb916c00fc234b992296ace0c25c90d4119732c"

declare -A EXPECTED=(
  ["audit/pr2-extraction-review-20261216"]="12318c20fa5d3a1c9e9275dfb626d8173525b72d"
  ["audit/r6-forensic-2026-11-22"]="999ba47ae32a166d23565d2040ed6c0e677c3d73"
  ["automation/project-control-render-once"]="fe8b1c976ca3f4e7893138621ee46d81f62865cd"
  ["docs/offline-dependency-inventory-20261216"]="faa478162d8d0a1d107c88e873fdc0e70c13fbf2"
  ["feat/local-card-artwork-pack-20261217"]="32005df159cfff95d529c062562d617ff78e2f09"
  ["feat/offline-core-cache-20261216"]="0020228ece52c1056cb9f5010c8a0bcc16782b4e"
  ["feature/ui-arena-polish-20261217"]="f071465c9c810261253947c3313e6a185e36a6a0"
  ["feature/ui-arena-redesign-20261217"]="1352cf63868c2295de59b263384b372b21a9fd84"
  ["fix/chain-window-attack-identity-20261216"]="b29641301e1845a49fd920f0710729eba65513b6"
  ["fix/flute-monster-reborn-regression-20261216"]="2b576f560d6599c9885def4f5041e0a2127b2de1"
  ["fix/ocgcore-player-feedback-20261216"]="e1fa3f8b29b0001b37071cb5a8d8ff1edb0468a9"
  ["fix/select-sum-response-validation-20261216"]="9790cfa592abad063794e9dcb3ea371386afd386"
  ["integration/player-feedback-select-sum-20261216"]="8123e4db12daef05c76fa2cf15907fe93dd37416"
  ["perf/pinned-card-textures-20261216"]="de2f9ce33be97ede09b806257e8169a513c65b56"
  ["test/offline-ocgcore-runtime-20261216"]="b8de65ed2e48b1b5e98d9c53fc6b7335384e6357"
)

git rev-parse --is-inside-work-tree >/dev/null
git remote get-url origin >/dev/null
mkdir -p "$ARCHIVE_DIR"

echo "Repository: $REPO"
echo "Archive destination: $ARCHIVE_DIR"
echo "Secondary branch heads to preserve: ${#EXPECTED[@]}"

# Fetch each exact remote branch into a private local namespace, then verify its SHA.
for branch in "${!EXPECTED[@]}"; do
  expected="${EXPECTED[$branch]}"
  local_ref="refs/archive-source/$DATE/$branch"
  git fetch --no-tags origin "refs/heads/$branch:$local_ref"
  actual="$(git rev-parse "$local_ref")"
  if [[ "$actual" != "$expected" ]]; then
    echo "STOP: $branch moved. Expected $expected, found $actual." >&2
    echo "Update the preservation register after reviewing the new commits; do not archive/delete blindly." >&2
    exit 1
  fi
  echo "VERIFIED $branch $actual"
done

# Confirm the two live refs are still the expected heads.
git fetch --no-tags origin refs/heads/main:refs/archive-live/main
git fetch --no-tags origin refs/heads/audit/engine-quality-roadmap-20261123:refs/archive-live/audit
[[ "$(git rev-parse refs/archive-live/main)" == "$LIVE_MAIN" ]] || { echo "STOP: main moved; refresh the guard." >&2; exit 1; }
[[ "$(git rev-parse refs/archive-live/audit)" == "$LIVE_AUDIT" ]] || { echo "STOP: audit branch moved; refresh the guard." >&2; exit 1; }

if [[ "$MODE" == "--dry-run" ]]; then
  echo "DRY RUN: all 15 secondary heads and both live heads match the recorded SHAs."
  echo "No tags pushed, no bundle created, no branches or PRs changed."
  exit 0
fi

# Create annotated tags. Names preserve branch identity while remaining valid Git refs.
TAG_REFS=()
for branch in "${!EXPECTED[@]}"; do
  slug="${branch//\//--}"
  tag="archive/$DATE/$slug"
  sha="${EXPECTED[$branch]}"
  if git show-ref --verify --quiet "refs/tags/$tag"; then
    existing="$(git rev-list -n 1 "$tag")"
    [[ "$existing" == "$sha" ]] || { echo "STOP: local tag $tag points elsewhere." >&2; exit 1; }
  else
    git tag -a "$tag" "$sha" -m "Archive $branch at $sha on $DATE"
  fi
  TAG_REFS+=("refs/tags/$tag")
done

# Push only the archive tags; never push or alter main / the audit branch.
for ref in "${TAG_REFS[@]}"; do
  git push origin "$ref"
done

# Bundle includes the archived tags and the two live anchors.
git bundle create "$BUNDLE" refs/archive-live/main refs/archive-live/audit "${TAG_REFS[@]}"
git bundle verify "$BUNDLE"
sha256sum "$BUNDLE" | tee "$BUNDLE.sha256"

echo "ARCHIVE COMPLETE"
echo "Bundle: $BUNDLE"
echo "Checksum: $BUNDLE.sha256"
echo "Archive tags pushed: ${#TAG_REFS[@]}"
echo "No branch refs deleted. No pull requests closed. Review PRs separately before branch cleanup."
