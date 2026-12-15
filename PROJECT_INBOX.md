# Project Inbox

> Generated view of `project-control/inbox.json`. Intake is intentionally lightweight.
> Updated: 2026-12-15T14:10:30.000Z · Source SHA-256: `789ae5cec35999045bc0a233fc1b044ffcaaa7fe24446130b050902efa4bdce3`

The inbox is a capture buffer for new bugs, regressions, AI/CPU ideas, UI requests, performance opportunities, local-resource/offline work, Android/APK concerns, security observations, and other emergent items. It is **not** the active roadmap.

No new inbox items have been captured in this initial version. Add new items to project-control/inbox.json; do not insert untriaged ideas directly into tasks.json.

## Triage rules

- Capture first; triage later. The minimum capture record is ID, title, date, source (when known), and a short note.
- During triage, classify the item as PROMOTED, DEFERRED, DUPLICATE, or REJECTED, or leave it as TRIAGE_REQUIRED / CAPTURED.
- Promotion must link to a stable TASK/FND/DEC ID. Do not silently rewrite current priorities.
- Only an evidenced P0 blocker involving safety, data loss, critical security, or project integrity may interrupt the active sequence; record the reason and decision.
- Review the inbox at milestone boundaries and during planned roadmap review.
