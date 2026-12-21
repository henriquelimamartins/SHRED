---
name: screenshots
description: Take the delivery screenshots of The Shred Roadmap - only the screens a slice changes, one desktop (1440 px) and one phone (Pixel 7) image each, Firebase stubbed. Use before delivering a slice that changes a screen; never for docs-only or logic-only slices.
---

# Screenshots of the changed screens (D172 point 3, D191)

```
$env:SHRED_SHOTS = 'home,daily'
npx playwright test --config .claude/skills/screenshots/screenshots.config.js --workers=4
```

- `SHRED_SHOTS` lists the views (the `data-view` names: `home`, `daily`, `technique`, `improv`, `dojo` (THEORY), `library`, `setup`, `account`).
- Images go to `Claude outputs/screenshots/<view>-<desktop|mobile>.png`, a git-ignored folder: never commit them.
- Same set-up as the tests: signed out, clock fixed, Firebase stubbed, web fonts blocked (the real Oswald is used only where installed).
- More widths only where the change depends on width: add a viewport in the spec for that run, or take them with the browser pane.
- Look at every image before sending it (Read the PNG). Show the owner the ones that matter; attach them to the PR description as text references only (no images in the repository).
- When a sub-page or a state is needed (a sheet open, a phase picked), write the steps in `screenshots.spec.js` for that run with the helpers of `tests/support/app.js`, and do not commit that change.
