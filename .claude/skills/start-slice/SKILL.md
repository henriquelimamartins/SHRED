---
name: start-slice
description: Start a new slice of The Shred Roadmap - fresh main, the slice branch, the next free D number and slice letter checked against main, and reading only what the slice needs. Use at the start of every slice, after the owner agreed its scope.
---

# Start a slice (D191, D03, D172 point 5)

1. **Clean start.** `git status --short` must show nothing to commit (ignore `package-lock.json`, which is git-ignored). If something is there, stop and tell the owner.
2. **Fresh main.** `git fetch origin`, then create the branch from `origin/main`:
   `git switch -c <branch> origin/main` and `git branch --unset-upstream` (so a bare push can never aim at main).
   Branch names: `phase-N/<short-topic>` for app slices, `docs/<topic>` for docs only, `config/<topic>` for `.claude/` changes.
3. **Next free numbers, from main itself** (two sessions once took the same number, CHECKPOINT 2026-11-22):
   - D number: the highest `| Dnnn |` in `git show origin/main:project-docs/DECISIONS.md`, plus 1. Also check open PRs: `gh pr list --state open --json headRefName,title` and their `DECISIONS.md` (`gh pr diff <n>`), and take the number after the highest used anywhere.
   - Slice letter or number: the next one in the CHECKPOINT table of the current phase.
4. **Read only what the slice needs:** the top of `project-docs/CHECKPOINT.md` (first lines and the current phase's table), the decisions the slice touches (search `DECISIONS.md` by D number or keyword), the project docs and boards named by them. Never the whole CHECKPOINT. Private context only if needed: `../SHRED-private/HANDOVER.md` (context, never decisions; never copied).
5. **Parked ideas:** search `project-docs/IDEAS.md` for an "Ask at" matching this phase or topic; if one matches, ask the owner about it before building (CLAUDE.md).
6. **Record the decision first:** write the slice's D entry in `DECISIONS.md` and show the owner its exact text; build only after the owner approves.
7. Tell the owner, in one short block: branch, D number, slice name, what will be read, what will be built, which subagent (if any) and why (D172 point 4).
