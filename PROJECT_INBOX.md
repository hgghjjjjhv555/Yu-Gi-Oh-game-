# Project Inbox

> Generated view of `project-control/inbox.json`. Intake is intentionally lightweight.
> Updated: 2026-12-31T16:24:57.000Z · Source SHA-256: `8657afbcebaacc905408786c8a87d3db7ebebbc4f77d6bea51a7216b2e71080b`

The inbox is a capture buffer for new bugs, regressions, AI/CPU ideas, UI requests, performance opportunities, local-resource/offline work, Android/APK concerns, security observations, and other emergent items. It is **not** the active roadmap.

No new inbox items have been captured in this initial version. Add untriaged ideas to project-control/inbox.json; do not edit tasks.json directly.

## Triage rules

- Capture first; triage later. Minimum capture record: ID, title, date, source (when known), and a short note.
- During triage classify PROMOTED, DEFERRED, DUPLICATE, REJECTED, TRIAGE_REQUIRED or CAPTURED.
- Promotion must link to a stable TASK/FND/DEC ID.
- Only evidenced P0 blockers involving safety, data loss, critical security or project integrity may interrupt the active sequence.
- Review the inbox at milestone boundaries.
