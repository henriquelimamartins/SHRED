# Transition to Claude Code — agreed plan (owner, 2026-11-23)
 
Context, not yet a decision: record it in `DECISIONS.md` as a new D entry at the end of Phase 4, before the tag `v1-phase-4` (not written now because slice 4.10i was editing `DECISIONS.md` in another conversation). **Ask at:** right after the tag `v1-phase-4`, before Phase 5 starts. Claude raises it then and leads the owner step by step.
 
## What the owner approved (2026-11-23)
 
1. **When:** after Phase 4 closes (tag `v1-phase-4`), development moves from this claude.ai project to Claude Code, running on the owner's PC (the Code tab of the Claude Desktop app, on `C:\Users\Henri\Dev\SHRED`).
2. **Git roles (supersedes D02 once recorded):** Claude creates the slice branch, commits, pushes the slice branch and opens the PR (with screenshots and test results). **The owner keeps merge and tags** (his supervision point). D03 stays (never touch `main`). D121 stays (no Claude mention in commits/PRs; turn Claude Code's commit attribution off).
3. **Private handover (option 3):** a **private GitHub repo** (e.g. `SHRED-private`), cloned next to `SHRED`, holds everything that only lives in claude.ai and must not be public: a `HANDOVER.md` with the owner's memory lines about SHRED copied verbatim (not rewritten, nothing condensed), his working preferences, product preferences and loose ideas, the list of canvases with links and what each decided, and the "Plano revisto (overhaul)" exported from Claude Docs. Marked as context, not decisions; contradictions with `DECISIONS.md` flagged, never resolved silently. Rule: nothing private is ever committed to the public repo, not even temporarily (Git history keeps it). Personal (non-SHRED) memory stays out entirely.
4. **This claude.ai project is not deleted:** kept as archive and, if needed, for design rounds.
 
## What Claude prepares and guides at that point (owner's request)
 
1. Guide the owner to create the private repo on GitHub and clone it.
2. Guide the owner through starting with Claude Code (Code tab of the desktop app, opening the SHRED folder, sign-in, first session).
3. GitHub branch protection on `main` (require PR + the "Playwright (desktop + mobile)" check; no direct push, no force-push) — set by the owner with Claude's steps.
4. Inventory slice (docs only): checklist of everything in claude.ai (9+ project docs, memory, project instructions, canvases, Claude Docs plan) → where it goes (public repo or private repo) → confirmed by the owner. Project docs only in claude.ai today: AGENTS, IDEAS, CURRICULUM-STANDARDS, DESIGN-NOTES, AUDIT-4.10, SUGGESTIONS-4.10, APP-ICON (owner decides public or private for each). DECISIONS / CHECKPOINT become repo-only (single source of truth); CHECKPOINT split into a short current-state file plus per-phase history.
5. Write `CLAUDE.md` with the owner (project instructions + working rules; points to the private handover).
6. Claude Code setup in the repo ("mods"): `.claude/settings.json` permissions (deny push to `main`, force-push, `gh pr merge`; ask before any `git push`; tests run freely), hooks that block dangerous git commands, subagents from `AGENTS.md` as `.claude/agents/*.md`, slash commands / skills for the slice routine (start, deliver, docs sync, `?v=` bumps, screenshots, PR text), commit attribution off. Mods run only in Claude Code (terminal or the desktop app's Code tab), not in claude.ai chats.
7. PNG snapshots of every approved design board in the private or public repo, so audits do not depend on the canvases.
8. A small pilot slice on the new workflow before anything large.
9. **Workflow optimisation (owner, 2026-12-04; see the section below).**
 
## Workflow optimisation (owner, 2026-12-04)
 
The owner asked that the move to Claude Code include a pass that removes steps that may be unnecessary and lowers overall usage. **Points 1, 2, 3 and 6 below and the partial reading of the checkpoint are already recorded as D172 (2026-12-04, a trial from slice B of the final pass on, reviewed at the move).** Points 4 and 5 (the CHECKPOINT split and the scripts / skills) are still to be settled with the move.
 
1. **Tests: not always the whole suite.** Up to 4.10q every slice ran the full suite twice (without Oswald, as the CI, and with Oswald installed), about 17 min each with 2 workers in Claude's workspace (4.10q, 2026-12-04: 1089 passed of 1089 run, 1272 listed, 183 skipped by design, both runs). D172: during a slice only the touched spec files and those of the changed screens plus smoke; the full suite once, without Oswald, before delivery; the second run with Oswald installed only when a failure or a measurement calls for it (the Oswald-measuring tests load it themselves, `oswald: true`); the GitHub CI keeps running the full suite on every PR.
2. **Screenshots: not at every width by default.** D172: only of the changed screens, one desktop and one phone each; none for docs-only or logic-only slices.
3. **Models (D141): use each model where it pays.** Opus for building, persistence, curriculum and reviews; Sonnet for docs syncs, text-only fixes, mechanical checks and screen audits; Haiku for purely mechanical work (e.g. `?v=` bumps, line-ending checks), never for building slices (the 4.10j / 4.10k lesson). Claude says at the start of each slice which model fits.
4. **Context cost (to settle with the move):** `CHECKPOINT.md` (about 190 KB) and `DECISIONS.md` (about 180 KB) are read at the start of every conversation; the planned split (inventory slice, point 4) into a short current-state file plus history would cut that. Also: shorter "How it is built" notes, and the `?v=` cache-suffix lists moved out of the checkpoint (or the bumps automated by a script / skill so they need no notes). Until then (D172): read the top of the checkpoint and only the sections needed.
5. **Repeated routine as scripts / skills (to settle with the move, point 6):** the `?v=` bump along the import chain, CRLF line endings, the delivery checklist, screenshots at fixed widths, so each slice spends no tokens re-deriving them.
6. **Subagents (AGENTS.md):** keep them for independence where they matter (persistence, curriculum), and say in each slice why one is or is not used.
 
## Design rounds after the move
 
Claude Code can publish artifacts on claude.ai, read existing ones by link and draft design canvases with `/design` (research preview). Board generators can live in the repo. Open point: reading canvas comments from Claude Code needs a Team or Enterprise plan; test it in the pilot. If it does not work, design rounds stay in this claude.ai project and building moves to Claude Code.
 