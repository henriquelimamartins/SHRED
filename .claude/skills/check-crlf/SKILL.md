---
name: check-crlf
description: Check, and fix, that the changed text files of The Shred Roadmap use CRLF line endings and UTF-8 without BOM. Use before every commit.
---

# CRLF check (D191)

The working copy keeps Windows line endings (CRLF); Git stores LF (`core.autocrlf true`). Files written by the editor tools may come out with LF only.

```
node .claude/skills/check-crlf/check-crlf.js
node .claude/skills/check-crlf/check-crlf.js --fix
```

- Without file names it checks every changed text file against `origin/main`, staged or not, plus new untracked files.
- `--fix` rewrites the listed files as UTF-8 without BOM, CRLF. Content is otherwise untouched.
- Exit code 1 means files need fixing.
