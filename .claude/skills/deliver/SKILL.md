---
name: deliver
description: Deliver a finished slice of The Shred Roadmap - product-rules check, checkpoint line, version bumps, CRLF, commit, push after asking, draft PR, ready when green, the delivery text and the session hand-over. Use when a slice's work and targeted tests are done.
---

# Deliver a slice (CLAUDE.md, D121, D156, D172, D187, D188, D189, D191, D193)

## 1. Product-rules check (D191)
Go through the slice's changes and answer each line yes / no / not touched:
- no answer time limit anywhere; difficulty never comes from a shrinking response window;
- anything that needs sound to solve is opt-in beforehand;
- no microphone;
- Standard and Drop D only;
- extend, never condense (D52): no content cut to make things fit;
- progress only from playing: reading never creates progress, XP or status; no invented progress values;
- data safety: no progress or unknown fields discarded; schema additive and versioned; backup before migration;
- security: nothing secret or private added; CSP kept.
A "no" stops the delivery: fix it or ask the owner.

## 2. Files
- `CHECKPOINT.md`: the slice's line (what, branch, tests, status "DELIVERED <date> on <branch>").
- `project-docs/ROADMAP.json` (D193; the roadmap panel draws it): the slice's entry in its stage (id, short title, status `done` / `in_progress` / `planned`, PR number once known), the previous slice set to `done` once merged, a stage's status when it closes, `updated` to today. Only what CHECKPOINT and DECISIONS already say: never invented slices, goals or dates; nothing from `SHRED-private`. Check it still parses: `node -e "JSON.parse(require('fs').readFileSync('project-docs/ROADMAP.json','utf8'))"`.
- `bump-versions` skill if any JS or CSS changed; `check-crlf` skill (`--fix` if needed).
- `git status --short`: only the slice's files. Never `package-lock.json`, `node_modules/`, `test-results/`, `playwright-report/`, `Claude outputs/`.

## 3. Commit, push, PR
- Commit on the slice branch (never main; the guard hook refuses it). Message in English, title under ~70 characters, body says what and why. No mention of Claude (D121). Write the message to a file in the scratchpad and use `git commit -F <file>` (PowerShell mangles multi-line `-m`).
- **Ask the owner** before pushing; then `git push -u origin <branch>`.
- `gh pr create --draft --base main --head <branch> --title ... --body-file <file>`. The body: what changed, the decision, tests exactly as run, screenshots named, what needs the owner on a real device. No mention of Claude.
- Read the PR status once with the app's PR tools; never poll. When "Playwright (desktop + mobile)" is green, `gh pr ready <n>`. If it fails, read the failing log (`gh run view <id> --log-failed`), tell the owner, fix on the same branch.
- The owner merges. Never merge, never tag.

## 4. Delivery text to the owner (English, plain)
- What changed and why (one short list), with links to the files.
- Tests: exactly what ran, passed, failed, skipped; what was not tested; what needs the owner on PC and iPhone.
- Screenshots (looked at before sending).
- **Independent review:** role, model, findings and what happened to each; or one line on why no subagent was used (D172 point 4).
- The commit title and PR link.
- The next branch.
- **Session hand-over (D189):** say explicitly whether the owner should open a new Claude Code session or continue here. For a new one: the recommended model and a ready-to-paste opening prompt (branch, sources to read first, scope, standing rules).

## 5. After the merge
`git switch main`, `git pull --ff-only`, `git branch -d <branch>`; update the CHECKPOINT line to DONE in the next slice.
