# SHRED — Project Documentation

This folder holds the documents that steer The Shred Roadmap. Since the move to Claude Code (D187) they live only in this repository: the versions on `main` are the working versions.

Sources of truth:

1. `DECISIONS.md` — owner-approved decisions (source of truth).
2. `CHECKPOINT.md` — current status, next step and known risks.

After these two, the code on `main` is the reference.

Project docs (context, not decisions; the decisions themselves live in `DECISIONS.md`):

- `AGENTS.md` — how the lead uses subagents and the roles (D134, D186).
- `CURRICULUM-STANDARDS.md` — curriculum points carried over from the old MASTERPLAN (D104).
- `DESIGN-NOTES.md` — design notes and the canvases they come from.
- `IDEAS.md` — parked ideas and when to ask about each.
- `APP-ICON.md` — the app icon (D160, D161).
- `ROADMAP.json` — the roadmap data the Claude Code roadmap panel draws (D193); mirrors `CHECKPOINT.md` and `DECISIONS.md`, which win if they disagree; updated by the `deliver` skill each slice.

History:

- `history/phase-4/` — Phase 4 working docs, kept as a record: the Claude Code transition plan (`CLAUDE-CODE-TRANSITION.md`), the 4.10 audits (`AUDIT-4.10.md`, `AUDIT-4.10-closing.md`), the parked 4.8c4 suggestions (`SUGGESTIONS-4.10.md`), the 4.10ab text list (`TEXTS-4.10ab.md`) and two slice hand-overs (`HANDOVER-4.10-final-pass.md`, `HANDOVER-TECHNIQUE-4-STEPS.md`). Their canvas links open only for the owner.

The earlier ChatGPT-era documents (`MASTERPLAN.md`, `PHASE_LOG.md`, `CLAUDE-PROMPT`, `phase-prompts/`) were removed from `main` by decision D104. They remain in Git history, for example at tag `v1-pre-overhaul`.

**Public repository warning:** never store passwords, private tokens, service-account credentials, private keys, personal user data or other secrets in this repository.
