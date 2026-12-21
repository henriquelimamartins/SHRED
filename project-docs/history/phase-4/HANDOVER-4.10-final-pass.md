# HANDOVER — 4.10 final pass (owner decisions of 30 Nov – 3 Dec 2026)
 
Owner decisions taken on the mockup canvas "SHRED — Fase 4 · mockups das decisões do AUDIT 4.10 (pontos 50–73)" (https://claude.ai/artifact/PLBmXuxvgMK1FCPYHbwdrP) and in conversation. **Not yet recorded in `DECISIONS.md` / `AUDIT-4.10.md`**: the first slice (A) records them (next free letter / D number checked on `main` at start; expected 4.10q / D171). "Before" images on the canvas are captures of `phase-4/finishing-2` (= `main` after the 4.10p merge) with the real Oswald; "after" images are CSS / text overrides applied to the real app (Playwright), so sizes and breaks are the app's.
 
## Slice A · LIBRARY — points 50, 51, 52, 53
- 50: section row as the 4.10 board: icon tile on the left (headphones = Vault, info = Guide, play = BHGS video sections, document = Documents), title with the line **under** it; no "Rewritten in Phase 7" tag. Rows in the same visual row equal height on desktop.
- 50/51 lines (owner): **Listening Vault → "Inspiration & Riffs"**; **Guide & Info → "How This App Works"** (title case); **no description may run to two lines** at any width (360 px included). Documents ("Music Theory Cheat Sheet · Scales Handbook (PDF)") and Theory Track ("Intervals, Modes & Chords · 13 videos", 13 counted in `bhgs.js`) to be checked at 360 px; if they break, propose shorter lines in the slice's mockup (e.g. "Cheat Sheet · Scales Handbook").
- 52: eyebrow "RESOURCES"; lede kept, " - " becomes a colon: "Browse and check off any item, anytime: it all counts toward the same progress as Daily Practice."
- 53 (owner chose (a)): on desktop, opening **any** section hides the others; the open section takes the whole page with a "‹ Library" back control on top. Phone unchanged (accordion in place). The Vault's four cards 2 × 2 when full width.
 
## Slice B · Structure and type — points 54, 55, 56, 62, 63, 68 + new
- 54 approved: page titles 44 px desktop, 26 px phone (as MORE). Long-title rule unchanged (long only where it fits one line). Re-check the 120 px phone header limit (D112) with Oswald.
- 55: sidebar as board: "60 min" (not "60m"); PILLARS / RESOURCES and rail headings 11 px weight 500; account name weight 600; sync line 12 px. Account-row outline when Account & data is open stays.
- 56: sidebar logo + Search + account row fixed; middle (menu + rails) scrolls; last visible line fades when it overflows; thin line above the account row.
- 62: PROFILE card: name 20 px, sync line 13 px, photo ring 72 px.
- 63: no visual change; add a test: pillar phone headers ≤ 120 px (HOME brand row does not count).
- 68: one back control everywhere: chevron icon + parent page name, muted grey (the LIBRARY / Setup / Account pattern). TECHNIQUE "‹ Technique" stops being red; THEORY's bordered "Back" becomes "‹ Theory" above the title; 44 px tap area.
- New (owner): DAILY block head "5 min · Practiced": the dot is centred. Measured: 8 | 16 px desktop, 4 | 8 px phone (the extra is the Practiced button's left padding). Prototype: `#panel-daily .blk .blk-sep{margin:0 -12px 0 -4px}` and on ≤ 767 px `margin:0 -8px 0 -4px` → 8 | 8 and 4 | 4.
 
## Slice C · Touch and layout — points 57, 60, 69, 71, 72, 73 + new
- 57: 44 px tap areas on the phone without changing the look: notification close button; underlined inline links (padding 12px 0 / margin -12px 0 on ≤ 767 px).
- 60 / 69 Guitar Setup (owner chose option (b), style 1):
  - Keep today's top row: intro | note | video button. Intro and note centred vertically against each other; intro uses `text-wrap: balance` (no single word on its last line).
  - Video button: compact, **red filled (style 1)**, large play icon (circle + triangle, ~34 px) **above** the label "SETUP GUIDE", stretched to the note's height. Phone: full-width button with the short label "Setup Guide" too (shown on canvas, not objected).
  - Recommended Measurements full width; at 1024 px tiles 3 + 3 (PRS 4 + 3); step paragraphs capped at ~68 characters.
  - Measurements block and the first step start level (no offset).
  - String gauges: all 12 current values exist as real sets (verified: Ernie Ball catalogue, D'Addario EXL table, Dunlop, DR); **no change**; tile keeps only the measurements (owner), sub-line becomes 0.010″–0.048″ (point 66).
- 71 (owner rejected the label-above proposal): RULE stays beside its text like CHANGES and TRACK; phone text left-aligned.
- 72 approved: the Gate card's "2 of 4 mastered" is hidden on desktop (≥ 768 px). Gate descriptions shortened to one line at 1440 / 1180 / 1024 (2 lines on the phone), **approved texts**:
  - G1 "Leave the boxes: expressive melodies along the neck."
  - G2 "Kill the lag: land on the changes exactly as they happen."
  - G3 "Break the square: end phrases where the ear doesn't expect."
  - G4 "Turn theory into emotion: command colors without leaving the key."
  - G5 "The Master Level: your ear leads and your hands follow."
- 73 + **new reading rule (owner, replaces D145 point 3 (a) on desktop only)**: on desktop (≥ 768 px) running-text paragraphs are justified with `hyphens:auto`; labels, buttons, notifications and short lines stay left. **Phone: always left-aligned** (Phase settings notes become left-aligned on the phone).
- New (owner): profile sheet on the phone must keep the iOS bounce like the rest of the app (since 4.10p it fits the screen, so it no longer scrolls/bounces). Proposal accepted: sheet content always 1 px taller than the sheet so iOS lets it rubber-band; look unchanged; final check on the owner's iPhone 11 Pro.
 
## Slice D · Texts and signs — points 65, 66, 67, 70 + new (59 refused)
- 59: **refused** (DAILY read-only text stays).
- 65 approved: ♯ / ♭ wherever a note, key or degree is shown (DAILY KEY card and Review text, IMPROV, THEORY game "F#", "Bb", "(b2)", LIBRARY "Phrygian b2"). DAILY Review text is a protected DAILY text: covered by the slice's decision.
- 66: en dash for ranges ("1.2–1.3 mm", "Levels 1–2", "0.010″–0.048″"), ″ for inches (incl. "Les Paul (24.75″)"), − for the stepper minus, phase names "Phase 1 · Beginner (Levels 1–2)".
- 67: "Guitar Setup" everywhere; "Sign in / Sign out" instead of Login / Log in / Logout; **US spelling practiced / practicing** everywhere (e.g. "PRACTICING SINCE"; DAILY's "Practiced" label unchanged).
- 70: non-breaking spaces where the code builds number + unit and similar groups; `text-wrap: pretty` on paragraphs.
- New (owner): exercise titles carrying "(melodic)", "(simple)", "(simplified)"… get short names that stay on one line, e.g. "Melodic Soloing" / "Shred Soloing", "Simple Soloing" / "Complex Soloing"; the link opens the same video. Show the full list of new names for approval in the slice (curriculum text).
- New (owner): Account & data desktop: groups in level pairs (Profile | Settings same height; Cloud sync | Reset start level; **Reset at its own height**, option (ii)); Backups alone below left. Reset description shortened, all conditions kept: "Erases Technique, Improv, Theory and Creative progress. Keeps your streak, calendar and Guitar Setup; backs up first." Signed-out note: "Sign in to keep it in your account."
 
## Not built / unchanged
- 61 THEORY 760 px column stays. 59 refused. Prototypes of points 50/54/56 from the 4.10p conversation were not found; the canvas above replaces them.
 