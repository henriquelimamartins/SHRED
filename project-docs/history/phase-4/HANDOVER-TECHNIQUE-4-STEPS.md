# HANDOVER — TECHNIQUE in four steps (owner decisions of 4 Dec 2026)
 
Owner approved on the canvas "SHRED — TECHNIQUE · redesenho da página" (https://claude.ai/artifact/QB1Yge9FmnW6JDiQ6ySfgx), option A, boards "A · 01 Learn", "A · 02 Drill", "A · 03 Play", "A · 04 Prove" (desktop), with the changes made in the canvas comment threads (4 Dec 2026). Option B (Study + Levels) was drawn and not chosen; its boards stay on the canvas for reference.
 
**Not yet recorded in `AUDIT-4.10.md` / `DECISIONS.md` / `CHECKPOINT.md`.** It becomes **AUDIT point 80** and **slice E**; the slice that builds it takes the next free letter and D number when it starts and records this there (same pattern as `HANDOVER-4.10-final-pass.md`). Phase 4 design work: no persistence, sync, auth or Firebase change.
 
## Why (owner, 4 Dec 2026)
TECHNIQUE on desktop shows five blocks at once (concept videos, exercises, solos, chop-builders, Phase Transition Test) plus All phases, Essential Skills and Phase settings: too much information at the same time.
 
## What was approved (option A)
1. **The current phase as four steps**, one open at a time on desktop too: **01 · Learn** (Concept videos), **02 · Drill** (Exercises + Chop-builders), **03 · Play** (Solos), **04 · Prove** (Phase Transition Test). Pedagogical order: learn it, drill it, play it, prove it.
2. **Step bar:** four cards side by side, each with "0n · NAME" (small, muted; red on the open step), its count on the right ("2 of 4"), the content name in capitals (Oswald, 15 px: "CONCEPT VIDEOS", "EXERCISES · CHOP-BUILDERS", "SOLOS", "PHASE TRANSITION TEST") and a thin segmented bar (one segment per item). Open step: red outline and soft red background.
3. **Step block (owner's changes):** no explanatory sentence. Titles in white, never all red.
   - Learn, Play, Prove (one list): **one title line**: "01 · LEARN" and, on the same line, the list name smaller and muted ("CONCEPT VIDEOS"); "n of N" at the right of that line, aligned with the buttons; the list right under it; **one column**.
   - Drill (two lists): "02 · DRILL" alone; two columns: "EXERCISES" and "CHOP-BUILDERS", each with "n of N" at the right of its title (plain muted text, no capsule, no bar), aligned with the buttons below.
4. **Rows:** done items stay visible (green "✓ Mastered", blue "✓ Watched", as today); **− / + always visible** (today's size, D170); the level as "3 / 10" / "2 / 5", green at or above the target. The target line sits **under the name**: "Level 3 needed" (chop-builders), "Level 2 needed" (test).
5. **Prove:** one column, technique order Alternate Picking, Economy Picking, Sweep Picking, Legato, Tapping (no group headings), then **Ultimate Technique Workout** after a slightly stronger divider: name bold, a small red "FINAL TEST" tag beside it, "Level 2 needed" under it. **Emphasis only:** the phase still advances when all six categories reach the level (D20 unchanged; owner chose (a)).
6. **All phases, Essential Skills, Phase settings** become three tiles at the bottom of the page on desktop (as the phone link rows; Phase settings dashed), opening the same content.
7. **Long video names (owner):** where there is room, the long form may be used (e.g. "Alt Picking Pt. 1" → "Alternate Picking (Part 1)"), **but Claude asks the owner about each title, one by one, before changing any**; never assumed. Handle together with AUDIT point 76 (short names for "(melodic)", "(simple)"… titles, slice D): one naming review, short and long forms, and whether long names show on desktop only.
 
## Unchanged (D20, D115, D122)
Calculations, state keys (`checks`, `chop`, `testLevel`, `phaseIndex`), automatic advance, the Phase settings behaviour and its backup before jumping back, the phase % and the rails. Which step is open is page state only (like `ui.techTab` today), never saved. Viewing writes nothing.
 
## Open, to settle at the start of slice E (ask the owner; draw before building)
- **Phone board:** the four steps as tabs (replacing Checklist / Chop-builders / Phase test) or as a step list; to be drawn at 360 / 375 / 390 px and approved.
- **Step open by default:** proposal: the first step with something left (Learn if any concept video is unwatched…); page state.
- **Desktop progress card (D158):** the mockup replaced it with a line ("Phase 1 · Beginner — 13 of 24 done…"); keep the D158 card (proposal) or the line; the "One step at a time…" sentence likely goes (the owner removed the other sentences).
- **Phase 0 (Setup):** prerequisites, warm-up and baseline test → proposal: Learn = prerequisites + warm-up, Prove = baseline (lifetime chop levels in Drill), the other steps hidden; to confirm.
- **All phases** sub-page: earlier / later phases shown in the same four-step form or as today.
- DAILY's Friday "Open Phase test" (4.10a / D155) opens TECHNIQUE on step 04 Prove.
- Tests: `technique-page`, `technique-layout`, `pillar-cards`, `audit-fixes`, `daily-audit` and the `techPart` / `testStepper` / `bumpTest` helpers read the new layout (D107 point 4); same expected values.
 
## Recommended order (Claude, 4 Dec 2026)
After slice B (4.10r, `phase-4/structure-type`) and **before slices C and D**: C (touch areas, reading rule, hover) and D (♯ / ♭, dashes, − sign, names) are app-wide passes, so they then cover the new TECHNIQUE page once instead of being redone on it; the naming review of point 7 joins D's point 76. Then the owner's final audit pass and the tag `v1-phase-4`.
 