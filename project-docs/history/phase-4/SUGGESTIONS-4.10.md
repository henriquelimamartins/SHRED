# SUGGESTIONS for slice 4.10 — The Shred Roadmap
 
Suggestions kept for the end of the design phase (slice 4.10, with the owner's list I15 in `IDEAS.md`). **Nothing here is approved scope**; each point is decided with the owner one at a time, and only what he approves moves to `DECISIONS.md`.
 
---
 
## S1 · Reading and typography (from the reverted slice 4.8c4, D147)
 
- **Raised:** 2026-11-20 · **Status:** PARKED (owner: the slice was reverted, D147; points kept as suggestions only)
- **Ask at:** slice 4.10 (end of the design phase), together with I15, one point at a time. Nothing is changed before that.
- **What was tried in 4.8c4 and reverted (owner did not like the result):** reading rules of D145 point 3 applied to the whole app by one typesetting helper (no justified text; running text capped at about 70 characters; `text-wrap: pretty` / `balance`; groups such as "C (♭3)", "E, G, B, D", "Am → C", "5 mm", "Gate 2" kept on one line; a sentence's first word kept with the next); typographic signs on screen (→, –, −, ♯, …, ″, ♭2); all spacing moved to a 4-px grid (±2 px everywhere); on the phone, exercise labels above their text. The code was not merged (branch `phase-4/typography` discarded); any approved point is rebuilt in its own slice.
- **Problems measured on `main` (2026-11-20, 12 screens × 360 / 390 / 768 / 1024 / 1440 px), for the debate:**
  1. Groups broken across lines: the arrow in The Target 3rd splits in the middle on the phone ("VII G -" / "> B"); note and degree split ("C" / "(♭3)", 19 cases); number and unit split ("5" / "mm", "45" / "min").
  2. Justified text in 4 places (LIBRARY intro, Listening Vault descriptions, THEORY Codex, Account & data sync text).
  3. Long lines on desktop: 85–113 characters per line in IMPROV, LIBRARY, DAILY Review, Account & data.
  4. Single words alone on the last line of paragraphs and titles (~90 distinct cases).
  5. A sentence's first words left at the end of a line (~80 distinct cases, e.g. "Use intense" / "bends").
  6. Spacing values outside the design tokens (367 of 441 declarations; 6 / 10 / 14 / 18 / 22 px are the most used and are not in the scale).
- **UX & reading reviewer findings (Opus, on the 4.8c4 build) to weigh at 4.10:**
  1. Capping line length leaves wide desktop cards half empty (Guitar Setup steps, IMPROV boxes): either narrower cards, or two columns of steps on wide screens.
  2. Weekly Rhythm table on the phone: very narrow columns (one cell over 7 lines); stacked rows on the phone.
  3. On the phone, Phase settings text squeezed beside the "Change phase…" button; the button could go under the text.
  4. Calendar month labels ("OCT", "NOV") touch the day numbers.
  5. TECHNIQUE: "CHOP-BUILDERS" tab label almost touches the border; Unwatched / Unmastered buttons of different widths, so the right column is not aligned.
  6. Mixed signs: "10-54" next to "1.2–1.3 mm"; straight inch marks; "b2" where the rest of the app writes "♭2"; "..." vs "…"; straight quotes.
  7. On the phone, the two-column exercise lines (label left, rule right) leave the rule in a column of about 25 characters.
- **Owner's view (2026-11-20):** none of the changes as built; revisit the points with him at 4.10 and decide each one separately.
 