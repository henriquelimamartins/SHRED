# AUDIT 4.10 · closing pass — The Shred Roadmap
 
Companion to `AUDIT-4.10.md` (which is too large to rewrite from a conversation at each change). Holds the owner's last look at the app after the 4.10ab merge (PR #75, `main` at `519c837`), points 105 onwards, and the closing steps before the tag `v1-phase-4`. Same status values as `AUDIT-4.10.md`. **Nothing here is approved scope until it is recorded in `DECISIONS.md`.** When `AUDIT-4.10.md` is next rewritten, this file is folded into it.
 
## Status update for `AUDIT-4.10.md`
 
- Points 88, 94, 95, 96, 97, 98, 99, 100, 102, 103, 104: **DONE (4.10ab, D183, PR #75, `main` at `519c837`)** (`AUDIT-4.10.md` still reads "DELIVERED in 4.10ab").
- Slice 6 of "Slices of the final audit pass" (4.10ab): DONE (PR #75). All six slices of the final audit pass are merged.
 
## Owner's closing points (9–10 Dec 2026)
 
Mockups made in Claude's workspace from the real app (`main` at `519c837`, real Oswald and Inter, Firebase stubbed), sent in the conversation; not on a canvas.
 
| ID | Screen · where | Point (owner) | Decision (owner) | Status |
|---|---|---|---|---|
| 105 | Notifications · desktop | Move them back to the top right corner | Top right, same margins as now; **newest nearest the corner (on top)**, older ones below; cards, kinds, 4 s auto-close (paused on hover / focus), close button, at most 3 unchanged; **phone unchanged** (above the bottom bar). Reverses point 30 (D168) and returns to the D153 placement. Known: for 4 s a card covers the right side of the page header (e.g. DAILY's streak line), as before 4.10n | DONE (4.10ad, D185, PR #77, `main` at `11ffd1e`) |
| 106 | TECHNIQUE · sub-pages (All phases, Essential Skills, Phase settings), desktop and phone | "‹ Technique" under the TECHNIQUE title reads as a repeat; name the main page instead | **"‹ Current phase"** (the main page is the current phase in four steps); same text in the three sub-pages, accessible name = the text. THEORY's "‹ Theory" (Codex list, games) **stays as it is until Phase 6** (owner: decided with the new Theory content). Changes D173's "parent name" rule for TECHNIQUE only | DONE (4.10ac, D184, PR #76, `main` at `f8e1c07`) |
| 107 | TECHNIQUE / DAILY · exercise names, desktop | Back to the long names used before 4.10v | From 768 px the long names, Title Case inside the brackets too: "Melodic vs Shred Soloing (Melodic)", "Melodic vs Shred Soloing (Shred)", "Simple vs Complex Soloing (Simple)", "Simple vs Complex Soloing (Complex)", "Tornado Of Souls (Simplified)", "ABBA Neoclassical (Solo)"; **phone keeps the short names** of D177 (point 76). Wherever these exercises show on desktop: TECHNIQUE (Drill, All phases) and DAILY's rotation (DAILY text: in the slice's decision); accessible name = the long name everywhere; links, marks and state keys unchanged; the other 4.10v names (Alternate Picking (Part n), theory videos (Part n), Mr. Crowley) unchanged. Fit on one line checked at 1024 / 1440 px in the slice; any width where it does not fit is shown to the owner before building | DONE (4.10ac, D184, PR #76; measured with the real fonts at 768 / 1024 / 1440 px: one line everywhere, smallest margin 37 px) |
| 108 | TECHNIQUE · Essential Skills, desktop and phone | (a) Skill names of the days that are not today slightly darker; (b) a clearly visible note on Saturday and Sunday | (a) names of the other days in `--text-2`, today's stays white; (b) **option A**: on Sat / Sun a card in the "today" style (red border and background, moon line icon) **above** the five tiles: "SATURDAY · TODAY" / "No skill today" / "Weekends have no micro-dose. <Monday's skill> is back on Monday." (the skill name from the data); on those days the footer "Weekends: no micro-dose." is left out; Mon–Fri unchanged. Display only, nothing stored | DONE (4.10ac, D184, PR #76) |
| 109 | TOOLS · Guitar Setup, phone | The arrows of the cases ("Too much gap / Too little gap", "Fretted note sharp / flat") sit at the end of the label line, pointing at nothing | **Option B:** below 768 px an L-shaped arrow (↳, line icon) at the start of the action line, the action text aligned after it; a non-breaking space keeps "the neck" together; desktop unchanged (label → action on one line) | DONE (4.10ad, D185, PR #77) |
| 110 | TOOLS · Guitar Setup | The user chooses their own guitar; default body types? | **After the tag (owner):** first work of a "Tools · Setup" series: (1) preset guitar types (e.g. Les Paul-style, Strat-style, Superstrat with Floyd Rose, PRS-style, Tele-style), each with its scale length, radius and bridge, targets from manufacturers' published guides, checked by the Content verifier; (2) the owner's own guitars from a preset with editable scale / radius / bridge (I01 option C, `setupGuitars`, D100) and later I12. Stored data: its own decision first. Recorded in `IDEAS.md` I01. **Timing (owner, 2026-12-10):** (1) and (2) as a short series right after the tag, before Phase 5; I12 asked at the end of Phase 5 | LATER (right after `v1-phase-4`, before Phase 5) |
| 111 | TOOLS · Guitar Setup, desktop and phone | A note saying the gauges are based on the owner's 10–46 tension profile | Under the measurements, one sentence per line, muted: "Gauges match the feel of a 10–46 set on a 25″ scale, adjusted for this guitar's scale and tuning." / "With another set, keep these targets and set the relief, action and intonation again." Owner: every gauge in the data follows the tension of a 10–46 set on the PRS 25″ scale (so the Les Paul's 10–48 is on purpose); "feel", not "the same tension" (close, not exact). Data values unchanged | DONE (4.10ad, D185, PR #77; inside the Recommended Measurements card, under the tiles, every guitar and tuning) |
| 112 | MORE · phone | The four ACCOUNT & DATA rows repeat the Account & data page | **Option D:** one row "Account & data" (subtitle "Profile, sync, backups, sound, language") under the group title **SETTINGS** (the page's own eyebrow); it opens Account & data, like the photo; Cloud sync, Download, Restore and Reset rows leave MORE (their actions stay on the page). Desktop has no MORE: unchanged | DONE (4.10ad, D185, PR #77) |
 
The owner's list is closed (2026-12-10).
 
## Slices
 
Both UI only: no persistence, sync, auth, Firebase, Firestore path or localStorage key; nothing new stored.
 
1. **4.10ac · TECHNIQUE (D184) — points 106, 107, 108.** **MERGED (PR #76, `main` at `f8e1c07`).**
2. **4.10ad · Notifications, Setup and MORE (D185) — points 105, 109, 111, 112.** **MERGED (PR #77, `main` at `11ffd1e`).**
 
## Closing steps before the tag (2026-12-10)
 
- **Subagent roles reviewed (D134 point 5) → D186:** Slice reviewer, Music-theory verifier, Content writer, Content verifier, Learning-path reviewer kept; Slice reviewer mandatory for persistence / sync / auth / state, DAILY and slices built with the wrong model; Mockup auditor dormant until the next full design audit; UX & reading reviewer retired as a role (its checklist joins the Mockup auditor). `AGENTS.md` updated. — DONE
- **`IDEAS.md` items asked:** I15 closed by this pass; I20 → Phase 7 planning; I01 + point 110 right after the tag, before Phase 5; I12 → end of Phase 5; I14 marked → D135 (housekeeping). — DONE
- **Final `project-docs/` sync** on `phase-4/closing-docs` (from `main` at `11ffd1e`); the project's `DECISIONS.md` and `CHECKPOINT.md` replaced by those copies. — DELIVERED
- **Tag `v1-phase-4`** on `main` after the `phase-4/closing-docs` merge, created by the owner in GitHub Desktop. — PENDING (owner)
 