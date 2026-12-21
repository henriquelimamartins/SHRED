---
name: run-tests
description: Run The Shred Roadmap's Playwright tests the D188 way - during a slice only the specs it touches plus smoke, at most 4 workers, on the owner's PC; the full suite runs on GitHub on the draft PR. Use whenever tests are run.
---

# Tests (D172, D188)

**During a slice (owner's PC):** only the spec files the slice touches, those covering the screens it changes, and `tests/smoke.spec.js`:

```
npx playwright test tests/smoke.spec.js tests/<touched>.spec.js --workers=4
```

- Find the covering specs with a search of `tests/` for the view, selector or text the slice changes.
- Never more than 4 workers: the owner uses the PC meanwhile. Long runs go in the background.
- New behaviour gets new tests in the slice; a test changed on purpose is named in the delivery.

**Before delivery (GitHub):** push the branch (ask the owner first) and open the PR as a draft; the `Tests` workflow runs the full suite ("Playwright (desktop + mobile)", without Oswald). Mark the PR ready only when it is green; a failure is fixed on the same branch first.

**A full local run** only when a failure or a measurement calls for it (for example the second run with the real Oswald installed). Known: on Windows a few long specs can exceed the 30 s test timeout under load (`daily-review.spec.js:142`, `final-audit-d.spec.js:84`); they pass on GitHub.

**Report exactly:** which files ran, how many passed, failed and skipped, what was not tested, and what needs the owner on a real device (PC and iPhone).

Tests that measure text width must pass with and without Oswald (CHECKPOINT test note of 4.10j). Sizes compared with a few px of tolerance.
