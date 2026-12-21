# CLAUDE.md — The Shred Roadmap

Project instructions for Claude Code (D189). Short on purpose: decisions live in `project-docs/DECISIONS.md`, not here. A change to this file is proposed to the owner; a rule change is recorded in `DECISIONS.md` first.

## The project

The Shred Roadmap is the owner's guitar-learning web app (three pillars: Technique, Improvisation, Theory; DAILY as the engine), served by GitHub Pages from `main` (`index.html`, `css/`, `js/`), with Firebase sign-in and sync. Tests: Playwright in `tests/` (Firebase stubbed). The owner is the only user and has real progress in it that must never be lost. The owner has no programming background: explain plainly, without jargon.

Sources of truth, in order: `project-docs/DECISIONS.md`, `project-docs/CHECKPOINT.md`, then the code on `main`. Project docs (context, not decisions): `project-docs/README.md` lists them.

Private context: `../SHRED-private/HANDOVER.md` (the owner's preferences, memory lines, canvases). Read it as context, never as decisions; flag contradictions with `DECISIONS.md`, never resolve them silently. **Never copy anything from `SHRED-private` into this repository unless the owner approves that exact text**, not even for a moment (Git history keeps it).

## Language

Talk to the owner in English (D189). Docs, code, comments, commits and PRs in English.

## Start of a session

Read the top of `CHECKPOINT.md` and only the sections the task needs, plus the decisions it touches (D172 point 5). Never read the whole CHECKPOINT.

## Git (D03, D121, D187)

- Never commit to `main`, never push to `main`, never merge, never force-push. The owner merges and creates tags.
- One branch per slice, from a freshly fetched `main`. Before writing, confirm the branch is not `main`.
- Ask the owner before every `git push`.
- No mention of Claude in commits or PRs: no `Co-Authored-By`, no session link, no "Generated with Claude Code".
- Never commit `package-lock.json`, `node_modules/`, `test-results/`, `playwright-report/` or `Claude outputs/`.

## Slice routine

Skills in `.claude/skills/` carry the steps (D191): `start-slice`, `run-tests`, `screenshots`, `bump-versions`, `check-crlf`, `deliver`. Subagents in `.claude/agents/` (roles: `project-docs/AGENTS.md`).

1. Agree the scope with the owner; record the decision (next free D number) in `DECISIONS.md` before building. Any change to persistence, sync, auth, Firebase, Firestore paths or the localStorage key needs its entry **before** implementation.
2. Build on the slice branch. Files keep CRLF line endings. When a JS or CSS file changes, bump its `?v=` and every `?v=` along the import chain up to `index.html`.
3. Tests (D172, D188): during the slice only the touched specs plus `smoke.spec.js`, `npx playwright test <files> --workers=4`. The full suite runs on GitHub on the draft PR.
4. Screenshots only of the screens the slice changes, one desktop and one phone each (D172 point 3); none for docs-only or logic-only slices.
5. Subagents as `project-docs/AGENTS.md` (D134, D186): only where independence is worth the cost; the Slice reviewer is mandatory for persistence, sync, auth, state, DAILY and slices built with the wrong model. Announce role, reason and model before launching.
6. Update `CHECKPOINT.md` with the slice line.
7. Commit, ask, push the branch, open the PR as a draft; mark it ready only when "Playwright (desktop + mobile)" is green.

## Delivery

Every delivery says: what changed; exactly which tests ran, what passed, what was not tested, what needs the owner on a real device (PC and iPhone); the screenshots; an "Independent review" section (or one line on why no subagent was used); the commit and PR texts; the next branch; and the session hand-over below.

## Sessions and models (D134, D141, D189)

- At the end of every slice, say explicitly whether the owner should open a new Claude Code session or continue in this one. For a new session: the recommended model and a ready-to-paste opening prompt (branch, sources to read first, scope, standing rules).
- Opus for building slices, persistence, curriculum and reviews; Sonnet for docs-only work and mechanical checks; Haiku only for purely mechanical steps, never for building. Fable only after asking the owner, with the reason.
- Say so whenever a model switch is recommended.

## How the owner wants Claude to work

- Apply critical analysis to every exercise and piece of content touched, not only what was asked: flag anything that locks the owner into one scale position or a fixed example key, or progress that does not make sense for learning the instrument.
- When the project reaches the phase where a parked idea (`IDEAS.md`, "Ask at") needs a decision, ask the owner about it before progressing.
- Never cut or condense content to make things match; extend instead (D52).
- Maximum security and data protection: the repository is public. Report, and fix, any security issue found anywhere in the app. Never store secrets in the repository.
