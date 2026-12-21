# DESIGN NOTES — The Shred Roadmap (Phase 4 preparation)
 
Working notes from the design conversations. Approved items move to `DECISIONS.md` (see D16, D17, D19, D19a, D25, D47, D48, D49, D52, D113, D117).
Mockups:
- Claude Design canvas "SHRED — HOME mockups (round 1)" (private artifact, owner's account): rounds 1–3; round 2 of direction A is the baseline (D16).
- Claude Design canvas "SHRED — Fase 4 · ronda de design 4.0" (https://claude.ai/artifact/BktyXQxnusWTGVAvUbRoVZ): Phase 4 design round, outcome in D117. Built from shared components (`Sidebar`, `Rail`, `Tabbar`), so a change to one of them shows on every board.
 
## Phase 4 design round (slice 4.0) — 2026-11-14 → D117
 
Boards: HOME desktop/phone with and without the BHGS pack, MORE (phone), DAILY without the pack (draft blocks), TECHNIQUE desktop/phone, Theory colour comparison, Explorer access A/B/C, Explorer Chords mode (phone + desktop), components.
 
Owner's choices and feedback:
- **HOME:** the rails are already shown in full on HOME, so the Progress card moves to the top, above Today's session; on HOME the sidebar hides its rails block.
- **Sidebar order:** brand → Search → Explorer shortcut → rails (hidden on HOME) → menu → Today block → account row. The owner first tried the Today block at the top; settled on rails above the menu and Today below it, on every page.
- **Explorer shortcut:** no key name on the button (the first draft showed "E minor").
- **Explorer access:** mix of A and B — global shortcut plus an entry in More (D49 settled). The Explorer keeps the red accent ("está tudo perfeito").
- **Theory colour:** blue, for the rail and the THEORY pages. **Note: the owner may want to test other colours later** (amber, teal and red were also drawn).
- **Phone bottom bar:** HOME, DAILY, TECHNIQUE, IMPROV, THEORY, MORE in six equal slots; icons and labels evenly spaced. Without the BHGS pack the free slot goes to the EXPLORER and LIBRARY moves into More (without the pack LIBRARY would hold only the Expression Track, the Listening Vault and the guide).
- **Rails on the phone:** on HOME and at the top of each pillar page (TECHNIQUE header drawn at 112 px, within the 120 px limit).
- **TECHNIQUE page:** fine for now (rail + %, current phase lists, chop-builders, Phase Transition Test, all phases, low-key Phase settings).
- **Chords mode (I13):** owner "loves" it on the phone; desktop version added (chord box + horizontal neck with every inversion, harmonise-the-key row with function).
- **Chords neck behaviour (owner, 2026-11-14):** inversions go on up to fret 24 (next/previous stop at the ends, no wrap-around). The desktop neck shows 12 frets and has exactly two positions, no sliding animation: frets 1–12, and frets 13–24 (fret 24 at the right edge). Shapes up to fret 12 use the first, shapes from fret 13 the second; only a shape that crosses fret 12/13 gets an in-between position so it is fully visible. Two arrow buttons jump between the two positions by hand. Fret numbers sit clearly below the shape boxes.
- **Refinement for the real build (owner, 2026-11-14, not drawn on the canvas):** (1) moving between positions is animated: the neck slides ("drags") to the new position instead of jumping. (2) The neck's right end is not fixed at fret 24: it is the last fret of the highest possible inversion plus one extra fret (e.g. C major on G–B–e, last shape at frets 20–21 → neck drawn to fret 22), and the second position puts that last fret at the right edge. If the highest inversion already ends at fret 24, the neck stops at 24 (no fret 25 is drawn).
- **Contrast tweaks agreed:** filled red buttons `#DC3D43`; small coloured text in lighter tints (red `#FF7A7E`, purple `#B79CFF`, blue `#6DB8F7`).
- Fixes made during the round: sidebar markup broken by a reorder (rails block closed in the wrong place), notes on the high e string overlapping the shape boxes on the desktop neck, uneven spacing in the phone bottom bar.
 
## Owner feedback so far (rounds 1–3)
 
- 2026-11-10 · Direction A chosen; round 2 approved as baseline, details to adjust later. Still collecting reference examples (likes the Neural DSP plugin UI).
- Accent red for Technique; **purple for Improv**; Theory rail gets its own colour (~~amber provisional~~ → blue, D117); ~~Theory pages stay red for now (D48)~~ → Theory pages blue (D117).
- Typography: Oswald (condensed uppercase headings) + Inter (body), as in the current app.
- **No visible scrollbars anywhere** (D17).
- HOME order (session → calendar → progress → continue Theory) liked, especially on mobile. Changed 2026-11-14: progress first (D117).
- Calendar: current app style (rectangular cells with number + weekday, adjacent months dimmed, weekend tint, practised green, today red). No "partial" state.
- Likes the sober weekday row at the top of DAILY.
- Desktop navigation: **left sidebar kept** (top navigation tried on 2026-11-11, not chosen).
- Sidebar: search, three pillar rails (Technique; then Improv + Theory under "Musical Development"), sub-navigation, today checklist + week dots + streak, account/sync + Setup. Order refined in D117.
- Technique phase bar: only on HOME and in the desktop sidebar (D25).
- Rails (D19 → D19a): done = filled disc; current = hollow ring filling from the left along top and bottom at once; future = empty ring; the line between two nodes fills only after the earlier level is complete.
- Gamification level: about 2 of 5.
- Fretboard: toggle Notes / Intervals; vertical on phone (low E on the left, nut at the top), horizontal on desktop.
- Theory Path: option 2 "roadmap line" chosen provisionally (D47).
- 2026-11-11 · The information on the circle-of-fifths mockup page (key signature, diatonic chords, fretboard scale diagram) must also live with the Fretboard Explorer scales; owner considers this page fundamental and wants easy access to it (D49). Access point decided 2026-11-14 (D117).
- 2026-11-11 · Improv ↔ Theory link approved (D52), on condition that it never cuts or condenses content on either side: extend, never condense.
 
## Circle-of-fifths mockup — review (2026-11-11, from owner's screenshot)
 
Page: Theory › Compendium › Keys & harmony › "The Circle of Fifths", shown in E minor (Major / Natural minor toggle). Blocks: circle (majors outside, relative minors inside, current key highlighted), Key signature card (F♯; relative major G; notes E F♯ G A B C D with degrees 1 2 ♭3 4 5 ♭6 ♭7), Diatonic chords row (i ii° III iv v VI VII → Em F♯° G Am Bm C D), drill card "Key Finder · no timer · Not started", fretboard "E minor on the fretboard · Standard, frets 0–12" with Notes / Intervals toggle.
Musical check by Claude: key signature, relative major, degrees, diatonic chords, circle pairings and the visible fretboard notes (e, B, G strings, frets 0–12) are all correct. Explanatory sentence correct.
This page is the base of the Key & Scale Explorer. To evolve it into D49:
1. Replace the Major / Natural minor toggle with a scale/mode selector (keep Major and Minor as quick chips).
2. Notes card: add the formula (W/H steps) and the parallel key next to the relative.
3. Diatonic chords: triads / sevenths toggle and a function row (T / PD / D); minor shows v/V and ♭VII variants; tapping a chord highlights its tones on the fretboard.
4. Fretboard: add Degrees label, system selector (whole neck / CAGED / 3NPS / 4NPS), Standard / Drop D; vertical on phone.
5. Modes: circle highlights the parent key with a one-line explanation.
6. One component, two entrances: the Compendium chapter embeds it with its explanation; the Explorer shows it full-page with the global shortcut.
7. (2026-11-14, I13) A Chords mode next to Scales, as drawn on the Phase 4 canvas.
 
## Improv ↔ Theory link — APPROVED 2026-11-11 (D52)
 
Owner wants the two always incorporated in each other while shown as separate rails. Condition: never cut or condense content on either side to make them match; where they do not line up, extend (add chapters or missions).
1. **Paired levels:** Gate n of Improv is paired with Theory Level n (Gate 1 ↔ Level 1). The sidebar and HOME show the pairing.
2. **Each mission names its theory chapters** (already in the IMPROV mockup as "Related theory"). The mission card shows those chapters' drill state; if a chapter is not yet Solid it shows "Recommended first", never a lock (D40, D50).
3. **Each Theory chapter lists the missions that use it** ("Use it in: Gate 1 · One-String Doom").
4. **Theory drills reuse the Improv context:** when a mission is active, drills can use its keys and today's transposition target (e.g. C♯ minor).
5. **HOME "Continue in Theory"** suggests the chapter linked to today's Improv mission first.
6. No combined percentage: each rail keeps its own evidence (D70, D71); the link is navigation and recommendation, not a merged score.
 
## Proposal — Key & Scale Explorer page (D49; content approved, access decided in D117, layout to finish in Phase 5)
 
One selection (root + scale/mode) drives the whole page. Blocks, top to bottom on the phone:
1. **Selection bar** (sticky): root (12, correct spelling), scale/mode, system (whole neck / CAGED / 3NPS / 4NPS), Standard/Drop D, labels notes/intervals/degrees. Remembers the last choice.
2. **Key card:** spelled notes, formula (intervals + W/H steps), key signature (modes show the parent key's signature), relative and parallel keys.
3. **Circle of fifths:** current key, relative and neighbours (IV, V) highlighted; tap a key to change the root.
4. **Diatonic chords:** 7 triads + 7 sevenths with Roman numeral and function (T/PD/D); minor also shows v/V and ♭VII. Tapping a chord highlights its tones on the neck.
5. **Fretboard:** scale in the chosen system with the selected chord overlaid; vertical on phone, horizontal on desktop.
6. **Links:** Learn (the matching chapter) and Practice (games in this key).
Non-heptatonic scales adapt: pentatonic/blues use the parent key's chords and mark which fit; symmetric scales show the chords they contain; key signature not applicable.
 
**Easy access — decided 2026-11-14 (D117):** a mix of A and B: global shortcut (desktop: fixed entry under Search; phone: icon in the top bar of every page) plus an entry in More; "Open in Explorer" deep links preloaded with the key. Option C (bottom bar) used only when the BHGS pack is off, where the Explorer takes the free slot.
 
## Open points
 
- ~~Final Theory rail colour and whether Theory pages adopt it~~ → blue for both (D117); the owner may test other colours later.
- ~~Which 4–5 destinations go in the phone bottom bar~~ → D117.
- ~~On the phone there is no sidebar: where the pillar rails live besides HOME~~ → top of each pillar page (D117).
- Mission success criteria, listening references, drill names and the 5 Theory level names/chapters in the mockups are drafts, not verified content.
- ~~Technique phase names beyond "Beginner"/"Intermediate"~~ → from the code: Setup, Beginner, Intermediate, Advanced, Pro (P0–P4).
- Desktop version of the roadmap-line Path not yet drawn (THEORY v1, Phase 6).
- Key & Scale Explorer: full page layout (evolving the circle-of-fifths page, 7 points above) to be finished with the music engine (Phase 5).
- DAILY without the BHGS pack: blocks drawn as drafts only; content decided in Phase 8 (D113).
 