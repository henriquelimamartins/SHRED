---
name: bump-versions
description: Bump the ?v= cache-busting numbers of The Shred Roadmap after JS or CSS files change, along the import chain up to index.html, with a script. Use after the last code edit of a slice and before committing.
---

# Bump `?v=` along the import chain (D191)

The app loads every module and stylesheet with a `?v=N` query so phones and GitHub Pages never serve an old copy. When a file changes, its number must rise, and so must the number of every file that imports it (its import line changed), up to `index.html`.

Run from the repository root:

```
node .claude/skills/bump-versions/bump-versions.js --dry-run
node .claude/skills/bump-versions/bump-versions.js
```

- With no file names it takes every file changed against `origin/main` (committed or not). Name files to bump only those (and their importers).
- A file already bumped on this branch (its number is higher than on `origin/main`) is left alone, so running it again after more edits is safe.
- Check the dry-run list first: every changed JS or CSS file, plus its importers, plus `js/main.js` and `index.html` when the chain reaches them.
- Line endings are kept. Run the `check-crlf` skill afterwards anyway.
- Images in `index.html` (`favicon.png?v=`, icons) are bumped only when named explicitly.
