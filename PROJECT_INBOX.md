# Project Inbox

> Generated view of `project-control/inbox.json`. Intake is intentionally lightweight.
> Updated: 2026-12-31T04:11:53.121Z · Source SHA-256: `84bcd3ed8f7a34ca45650769a753b8fc70ee2fa08607d4b0dd03eef312b22a74`

The inbox is a capture buffer for new bugs, regressions, AI/CPU ideas, UI requests, performance opportunities, local-resource/offline work, Android/APK concerns, security observations, and other emergent items. It is **not** the active roadmap.

No new inbox items have been captured in this initial version. Add new items to project-control/inbox.json; do not insert untriaged ideas directly into tasks.json.

## Triage rules

- Capture first; triage later. The minimum capture record is ID, title, date, source (when known), and a short note.
- During triage, classify the item as PROMOTED, DEFERRED, DUPLICATE, or REJECTED, or leave it as TRIAGE_REQUIRED / CAPTURED.
- Promotion must link to a stable TASK/FND/DEC ID. Do not silently rewrite current priorities.
- Only an evidenced P0 blocker involving safety, data loss, critical security, or project integrity may interrupt the active sequence; record the reason and decision.
- Review the inbox at milestone boundaries and during planned roadmap review.
