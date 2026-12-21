# IDEAS — The Shred Roadmap
 
Parking lot for the owner's ideas, to be debated later. **Nothing here is approved scope.**
When the owner approves an idea (or part of it), it moves to `DECISIONS.md` with an ID and is marked here as `→ Dxx`.
Each idea has an **Ask at** point: when the project reaches it, Claude asks the owner about the idea before going further (D94).
Design-only open points stay in `DESIGN-NOTES.md`; bugs and risks stay in `CHECKPOINT.md` (pointers below).
 
Status values: `NEW` (not yet discussed), `DISCUSSING`, `PARKED` (owner said later), `→ Dxx` (moved to decisions), `DROPPED`.
 
---
 
## I01 · SETUP — add custom guitars (models and scale lengths)
 
- **Raised:** 2026-11-11 · **Status:** DISCUSSING — data shape `→ D100` (2026-11-11); UI and suggestion rules still open
- **Ask at:** ~~Phase 3 planning~~ (done: D100). ~~When TOOLS/SETUP is planned after Phase 4~~ → ~~right after the tag `v1-phase-4`, before Phase 5 (owner, 2026-12-10, closing pass)~~ → **end of Phase 8, before Phase 9 (owner, 2026-12-21, D193: Phases 5–8 first)**: a short "Tools · Setup" series, first the preset guitar types (AUDIT-4.10-closing point 110: UI and data only, nothing stored), then the owner's own guitars from a preset (option C below; stored data, its own decision first). UI, suggestion rules and parameter list are settled at the start of that series.
- **Idea:** in SETUP, the owner can add new guitars (model + scale length) and get setup targets for them. When adding one, the app asks for the relevant parameters.
- **Owner's choice so far:** option **C**: the app suggests the targets from the parameters, and the owner can override any value.
- **Point 110 (owner, 2026-12-10, AUDIT-4.10-closing):** preset guitar types first (e.g. Les Paul-style, Strat-style, Superstrat with Floyd Rose, PRS-style, Tele-style), each with its scale length, radius and bridge, targets from manufacturers' published guides, checked by the Content verifier; then the owner's own guitars from a preset with editable scale / radius / bridge.
- **Current code (main):** two hard-coded guitars (`setupData.prs` = PRS SE CE 24, `setupData.epi` = Epiphone Les Paul Standard), values per guitar × tuning, and texts branching on `isPrs` (tremolo float, saddle method, last fret 24/22, video link). State: `setupGuitar`, `setupTuning`.
- **Parameters to ask (draft):**
  1. Name / model (free text)
  2. Scale length (24.75", 25", 25.5", 26.5", custom in mm)
  3. Number of frets (21 / 22 / 24): sets the pickup-height step
  4. Fretboard radius (9.5", 10", 12", 14", 16", compound such as 10–16"): saddle radius matching
  5. Bridge type (Tune-o-matic, fixed hardtail with individual saddles, 2-point / vintage floating tremolo, Floyd Rose, Evertune): sets which steps appear (tremolo float, intonation method)
  6. Nut (standard / locking): nut lubrication vs locking-nut step
  7. Truss-rod access (headstock / heel / spoke wheel)
  8. Pickups (passive humbucker / single-coil / active): pickup-height targets
  9. Fretboard wood (rosewood / ebony vs finished maple): no lemon oil on finished maple
  10. String gauge used, per tuning (Standard, Drop D, D63); optional, otherwise suggested
  11. Manufacturer specs for action / relief, if known; override the suggestions
  12. Setup video link, optional, pasted by the owner (no invented URLs)
- **Constraints:** new user data in the account means a persistence change, so it needs a decision first (additive field, `schemaVersion`, D82); shape now fixed by D100 (`setupGuitars` list, `schemaVersion` 2, written only when built). The two current guitars become built-in presets; `setupGuitar: "prs"` must keep working with no destructive migration. Suggestion rules must be presented as starting points with their source, not as exact truths. String-tension maths uses published unit-weight tables, which must be checked when implemented. Slice reviewer mandatory for the stored-data slice (D186); owner's live check on PC and phone.
- **Related:** the SETUP note text (fixed in 4.8b, D138); SETUP offers tunings beyond D63 (CHECKPOINT, known risks); the gauge note of D185 (gauges follow the feel of a 10–46 set on a 25″ scale).
 
## I02 · "Ask an AI" in Theory
 
- **Raised:** 2026-11-09 · **Status:** PARKED (D86 OPEN)
- **Ask at:** Phase 6 planning (Theory v1).
- **Idea:** a field or button in Theory chapters / drills to ask an AI model questions.
- **Recorded constraint:** the API key never goes in code or the browser; a server-side function is needed (D86).
- **Notes for the debate:** as far as Claude knows, Firebase Cloud Functions need the paid Blaze plan, and the project is on Spark (D88), so a server option means a plan change or another host. API usage has a running cost. AI answers can be wrong, which sits against "nothing invented" (D44), so answers would have to be clearly labelled. A zero-key alternative: an "Ask Claude about this" button that copies the chapter context and opens the owner's own Claude chat (exact mechanism to verify).
 
## I03 · BHGS theory videos inside the app (Patreon embeds)
 
- **Raised:** 2026-11-09 · **Status:** PARKED (owner: low priority, check later)
- **Ask at:** Phase 6 planning (how BHGS videos relate to THEORY).
- **Idea:** embed Bradley Hall's Patreon videos in the app instead of linking out; more generally, decide how BHGS theory videos relate to the THEORY pillar.
- **Notes for the debate:** Patreon content normally needs the viewer logged in to Patreon, so embedding may not work or may break the terms. D23 (links only) and the "shared version without BH content" rule also apply. Current behaviour (links + micro-doses in DAILY, D24) stays.
 
## I04 · Reformulate "Reinforce Weakest"
 
- **Raised:** 2026-11-09 · **Status:** DISCUSSING (D22 OPEN, owner still thinking)
- **Ask at:** when the D21 history / BPM log slice is planned (the data it logs decides what can be suggested); built in Phase 8.
- **Current code:** Friday's essential micro-dose is "Reinforce Weakest", with the text "revisit your hardest exercise… reinforce whichever skill felt weakest". It is a free choice; the app suggests nothing.
- **Proposal for the debate:** once the dated chop/test history and BPM log exist (D21), the app suggests the weakest area from real data (e.g. the chop-builder furthest below its phase target, or the one not practised for the longest), always with "why" shown and a manual override. No invented values (D71). Natural phase: 8 (DAILY integrated).
 
## I05 · Backing tracks
 
- **Raised:** 2026-11-09 · **Status:** PARKED (D64: not essential, check later)
- **Ask at:** ~~Phase 5 planning (the sound engine must be able to play drones and loops)~~ (done: D194 (f): notes, chords, scales and a drone in the Explorer in Phase 5, slice 5.7), **Phase 7 planning** (the chord loops, with the new missions).
- **Idea:** backing tracks for Improv missions.
- **Notes for the debate:** no external URLs can be invented. A realistic in-app option: generated drones and simple chord loops (key from the mission or the Key & Scale Explorer, tempo from the metronome), using the Phase 5 sound engine, opt-in sound (D61). Natural phase: 7.
 
## I06 · Share the app with other people (separate the BHGS part)
 
- **Raised:** 2026-11-09 · **Status:** DISCUSSING — Phase 4 part `→ D113` (2026-11-14: the app is designed and built to work complete without the BHGS pack; one code switch, always on; tests with the pack off) and `→ D117` (without the pack the phone bar is HOME, DAILY, IMPROV, THEORY, EXPLORER, MORE; LIBRARY in More). Sharing step: **owner leans to option b (2026-12-05), to be confirmed**; DAILY without the pack still open.
- **Ask at:** ~~Phase 4 planning~~ (done: D113, D117), end of Phase 6 (first real share, when Theory v1 exists: **Claude asks the owner again to confirm option b before anything is planned or built**), and Phase 8 planning (DAILY without the pack: **deep research first**, see point 5). Was "after Phase 9".
- **Owner (2026-12-05):** wants option **b** for now, and wants to be asked again at the time (end of Phase 6). Nothing is recorded in `DECISIONS.md` and nothing is built until he confirms then.
- **Already prepared:** D95 put all BHGS data in its own file, `js/data/bhgs.js`, "so the BHGS package can be swapped later".
- **What is BHGS-dependent today:** the TECHNIQUE pillar (phases, chop-builders, tests), the technique blocks and BHGS theory micro-doses in DAILY, the BHGS links in LIBRARY (Theory Track, Bonus Content, Creative, Documents), the two Bradley Hall PDFs. Everything else (THEORY, IMPROV, Key & Scale Explorer, TOOLS / SETUP, calendar, streak) is the owner's or Claude's own content and can be shared.
- **Proposal for the debate (Claude):** one app, one codebase, with BHGS as an optional **pack**.
  1. Phase 4: design HOME, DAILY, the rails and navigation so the app is complete without the BHGS pack (no empty TECHNIQUE rail, DAILY without the BHGS blocks). → D113, drawn in the 4.0 round (D117).
  2. Sharing step, option **a** (quick): friends sign in with their own Google accounts on the same site and see the core edition; only the owner's account turns the BHGS pack on. Limit: `bhgs.js` and the PDFs are still public files of the site, as they are today.
  3. Sharing step, option **b** (clean, Claude's lean; owner's choice for now, 2026-12-05): the BHGS pack leaves the public code and lives in the owner's own Firestore space, readable only by him (Rules, D87). The public site then holds no BHGS content at all. The PDFs leave the site; the Git history still has them, so either a history clean-up or a fresh public repo. Needs recorded decisions (new Firestore path and Rules change) and its own slices, never mixed with UI.
  4. Friends' TECHNIQUE: hidden at first; an original technique track could come later (separate idea, not proposed now).
  5. **DAILY without the BHGS pack (owner, 2026-11-13: must be reformulated, since today's workouts depend heavily on BHGS).** Proposal: DAILY is built from blocks that each pillar or pack provides. The BHGS pack provides today's technique blocks and micro-doses, so the owner's DAILY stays exactly as it is (D20, D24, D30). Without the pack, the core blocks fill the session: a short warm-up of the app's own (not BHGS), the Improv mission of the day, fretboard work in today's key (Key & Scale Explorer), and a short Theory drill (for friends only; D30 keeps Theory out of the owner's DAILY). Same weekday rhythm, lighter weekends (D32), same calendar and streak. Designed with Phase 8 (DAILY integrated); the block structure must already be in place there. Drafted on the Phase 4 canvas (2026-11-14), content not decided. **Owner (2026-12-05):** the pack-free daily plan must be a **professional plan that makes sense**, built on a **deep research** (practice science and established guitar pedagogy: warm-up, technique without BHGS material, deliberate practice, spacing, session length and weekly rhythm) done at Phase 8 planning, before any block content is proposed; the blocks above are only a starting draft. Sources cited, nothing invented (D44); the plan is approved by the owner before it is built.
- **Other needs:** App Check reassessed (D91); Spark free quota is enough for a handful of friends (to confirm then); a short privacy note; each friend's progress is separate (Rules already per account); Claude is not a lawyer, so the owner checks BHGS / Patreon terms for anything still linked.
 
## I07 · Microphone exercises
 
- **Raised:** 2026-11-09 · **Status:** PARKED (D62: not in this phase of the product)
- **Ask at:** after Phase 9.
- **Idea:** exercises that listen to the guitar (pitch / timing detection).
- **Notes for the debate:** would need a microphone permission, privacy care and solid pitch detection; revisit after Phase 9.
 
## I08 · Listening Vault audit
 
- **Raised:** 2026-11-09 · **Status:** NEW (owner asked Claude to audit; may be completely reformulated). **Update 2026-12-06 (D178):** the Listening Vault left the app in slice 4.10w; its unverified text is kept only in the project doc `LISTENING-VAULT-ARCHIVE.md` as raw material. LIBRARY's future role is the quick reference (I21), not a rebuilt Vault; any listening references come back only researched and classified, next to the missions.
- **Ask at:** Phase 7 planning (with I20).
- **Notes for the debate:** every reference gets classified as Verified Analysis, Stylistic Association or Suggested Listening (D44); unverifiable items are removed or downgraded. Fits Phase 7 (Improv v1), next to the missions that use the references.
 
## I09 · "Explain" button in Theory minigames, even after a correct answer
 
- **Raised:** 2026-11-12 · **Status:** NEW
- **Ask at:** Phase 6 planning (Theory v1), together with `CURRICULUM-STANDARDS.md`.
- **Idea:** every Theory minigame question has an explanation the owner can open after answering, also when the answer was right (a right answer may have been a guess, or reached the long way).
- **Already related:** `CURRICULUM-STANDARDS.md` (context, not yet approved) says "show explanations and worked solutions after attempts; no unexplained right/wrong", and the chapter template asks for exercises "with explanations and hints". Neither says explicitly that the explanation stays available after a correct answer; this idea makes that explicit.
- **Proposal for the debate:** after a wrong answer the explanation opens by itself; after a right answer a "Why?" button stays available. The explanation is specific to the question asked (the actual notes, key and interval), not a generic text, and links to the chapter section. Opening it never changes the grade or the evidence (D40, D70).
- **Tip button (owner, 2026-11-12):** a small "Tip" button the owner can press when stuck, before answering. Owner's view: using it **must affect the evaluation**. Options for the debate: (a) a tipped answer counts as a miss for the D70 thresholds (simple, strict); (b) it counts as "assisted": not a miss, but not a clean hit either, so it never helps reach Solid / Mastered; (c) graded tips (a small nudge first, a bigger one second), each with its own cost. Claude's lean: (b) with graded tips, so tips help learning without inflating evidence. Tips are specific to the question, like the explanations.
 
## I10 · Brilliant-style interactive lessons (learn by doing)
 
- **Raised:** 2026-11-12 · **Status:** NEW
- **Ask at:** ~~Phase 5 planning (the music engine's fretboard, circle of fifths etc. must work as reusable interactive pieces)~~ (done: D194 (d), slice 5.2) and Phase 6 planning (lesson format).
- **Idea (owner):** a format like brilliant.org: concepts are introduced and consolidated through interaction, not only by reading.
- **Proposal for the debate:** each Path chapter becomes a guided lesson of short steps: a few lines of explanation → the owner does something (taps notes on the neck, builds a chord, moves a root around the circle, picks which note sounds "outside") → immediate feedback with the reason → the next step builds on it → the chapter's drill at the end. Follows the guiding sequence Theory → Understanding → Sound → Application → Musical context (`CURRICULUM-STANDARDS.md`). The Compendium keeps the full, in-depth text as the reference (no condensing, D52), and the lesson links to it.
- **Points to settle:**
  1. D40 says reading never creates progress. Do the small in-lesson interactions count? Claude's lean: no; they are learning steps only, and progress still comes only from drills (D70, D71). The lesson can show "lesson done" as a separate, non-progress mark. Owner (2026-11-12): open to changing D40 if Claude finds a better model; Claude brings a proposal at Phase 6 planning.
  2. Game feel stays around 2 of 5 (DESIGN-NOTES): no lives, streak gems or timers (D60).
  3. Interaction only where it adds learning value (`CURRICULUM-STANDARDS.md`, visual rules), sound opt-in (D61).
  4. Content effort: every chapter needs a lesson script plus its interactive steps; worth doing chapter by chapter in Phase 6/9 content slices.
 
## I11 · "Jump to phase" off the HOME page
 
- **Raised:** 2026-11-13 · **Status:** `→ D115` (2026-11-14: moves to the TECHNIQUE page as "Phase settings" in slice 4.3, with a backup before jumping back; drawn in the 4.0 round, D117; list with Cancel / Confirm since 4.10y, D180)
- **Ask at:** ~~Phase 4 design (HOME and TECHNIQUE pages)~~ (done).
- **Idea (owner):** remove the "Jump to phase" card from HOME.
- **Code at the time (`main`, 2026-11-13):** the card existed only on HOME (`js/views/home.js`; logic in `js/logic/technique.js`). It is the only manual way to change the BHGS phase: jumping forward marks earlier phases complete; jumping back resets the later phases' checklist items (with a confirmation), chop and test levels untouched. Covered by the 1.3 Technique tests.
- **Claude's view (kept for history):** agree it does not belong on HOME (rarely used, and it can wipe checklist items). Moved, not deleted, to the TECHNIQUE page as a low-key "Phase settings" control, because it is the only way to fix the phase by hand. It belongs to the BHGS pack, so it disappears with it (I06). The calculation stays as it is (D20); only its place changes.
 
## I12 · SETUP illustrated: exploded views and measuring diagrams per guitar type
 
- **Raised:** 2026-11-14 · **Status:** DISCUSSING
- **Ask at:** ~~together with I01, when TOOLS / SETUP is planned after Phase 4~~ → ~~end of Phase 5 (owner, 2026-12-10, closing pass)~~ → **after the "Tools · Setup" series of I01 (moved after Phase 8 by D193, 2026-12-21)** and when the owner has the photos of his guitars ready. A one-step mockup can be made earlier if the owner wants to see the style.
- **Idea (owner):** rebuild the SETUP page with 3D diagrams of each guitar type, close-up exploded views with the target measurement at each step (neck relief, string action, pickups, etc.), and diagrams showing how to measure. Varies with the guitar type.
- **Note:** the owner mentioned an "/anatomy" skill; no such skill exists in Claude's sessions so far. The closest available tool is Claude's diagram guidance for inline SVG.
- **Claude's view and proposal:**
  1. **(Superseded by the 2026-11-14 update below.) Technical-drawing style in SVG, not full 3D.** Side / front / section views, detail callouts and dimension lines, like an engineering drawing, with light depth (isometric or 2.5D) for the exploded views. Sharp on any screen, light on the phone, accessible (labels, never colour alone), and the numbers come from the I01 data, so they always match the table. Full 3D (e.g. three.js) is heavier on the phone, would need a CSP change (D98) unless the library is served by the app, and realistic models of every guitar type are a lot of work with a real risk of looking approximate. Possible later as an optional "rotate the guitar" view, not as the base.
  2. **Built from parts, driven by the I01 parameters:** neck and fretboard (radius, frets), bridge variants (Tune-o-matic, hardtail, 2-point tremolo, Floyd Rose, Evertune), nut (standard / locking), truss-rod access, pickup types. A Les Paul and a PRS then get their own drawings automatically, and a guitar added by the owner too.
  3. **One diagram per step**, with the step text next to it: relief (capo, where to fret, where to measure, feeler gauge), action at the 12th fret (ruler on the fret crown), radius gauge under the strings, tremolo float, nut slots, intonation (12th-fret harmonic vs fretted note, which way the saddle moves), pickup height at the last fret (bass vs treble side). Each step highlights the parts involved in the exploded view.
  4. **Accuracy:** no photos from the web (copyright); drawings are schematic and marked as such unless drawn to scale; measuring methods are checked against manufacturers' published setup guides at implementation time.
  5. **Optional:** if the owner ever models his own guitars or parts in 3D, an exported model (e.g. glTF) could be shown in that optional 3D view.
- **Update 2026-11-14 — owner wants real interactive 3D that fits the app's design.** Revised proposal:
  - **Ready-made models** (free ones exist on CGTrader, Sketchfab, etc.): each has its own licence (some need credit, some forbid other uses), are usually one merged mesh (no separate parts, so no real exploded view), are heavy for the phone, are photoreal in a style that does not match the app, and are often branded shapes (Les Paul, Strat), a problem for a shared version (I06). Usable at most for a single part, after checking its licence.
  - **Claude's recommendation: a parametric 3D model built in code** (three.js, served by the app itself so the CSP stays `'self'`, loaded only on the SETUP page). Stylised technical look matching the app (dark, red highlights, clean edges; Neural DSP-like), every part a separate object (true exploded views), rotate / zoom by touch, the parts of the current step highlighted, 3D dimension lines with the I01 values, and shapes generated from the I01 parameters (generic body types such as single-cut, double-cut, superstrat; no logos or brand headstocks). Limit: stylised, not photoreal.
  - The 2D technical drawings above stay as the fallback (slow phones, reduced motion) and for print-like detail.
  - Prototype made 2026-11-14 (not part of the app): artifact "SHRED Setup 3D", https://claude.ai/artifact/BeYaVv4QWM1rLXRXS9BP6o — two generic guitar types, exploded view, steps relief / action / pickups / tremolo with callouts. Owner's feedback (2026-11-14): the idea is right, the execution is not there yet.
  - The guitar showed as left-handed: must be right-handed.
  - Remove the exploded view.
  - The model must act out each measurement (e.g. the string actually pressed down at the fret being held, not just a marker): the scene follows the measurement being made.
  - Models must match the real guitars. The owner will send photos of his guitars and their parts as reference (his own photos, so no copyright issue). Useful: top, side and back views, headstock, bridge and pickup close-ups, ideally with a ruler in frame for scale.
  - Owner says an "anatomy" skill exists in Claude Code. Not visible to Claude in this project's sessions; the only similar name in the plugin directory (2026-11-14) is `cco-anatomy`, from a context-optimizer plugin that analyses session/token use, not drawings. Owner to share the skill's name/description so Claude can judge it.
  - No new prototype for now; to be debated later.
- **Anatomy skill — checked 2026-11-14** (article https://cellcog.ai/blog/anatomy-claude-skill/ and the repo `wheresryan22/anatomy`, MIT licence, read in Claude's workspace):
  - What it is: open-source instructions + a JS kit (Node built-ins only, no API keys or paid service) for crafted, interactive **isometric** figures of real machines: solid parts with four-tone shading, correct depth order, calm motion, a live readout, dark and light themes; optional WebGL effects and an optional, beta 3D mode (parts that turn). Includes an audit script (nothing passes through anything) and screenshot checks in headless Chrome.
  - Why it fits I12: its core rule is "the object is the explanation", and its reference figure is a test rig where a finger probe presses and a dial gauge reads the result, i.e. exactly "the model acts out the measurement" (finger frets the string, feeler gauge / ruler reads the gap). Numbers come from one model, so they match the I01 data.
  - Usable here without installing anything in Claude Code: Claude can follow the SKILL.md and use the kit from a copy in its workspace (Node and Chromium are available). Installing it in the owner's Claude Code is also possible but not needed.
  - Points to settle: (1) its style is monochrome "paper" tones with one lit accent and no floating labels or dimension arrows (values go in a readout); the accent would become the app's red and the readout the measurement, to check against the owner's taste. (2) The view is a fixed isometric camera; free rotation exists only in the beta 3D mode, so the measurement figures would be isometric with motion, plus maybe a turntable view. (3) Effort: each guitar is a "Hero" figure in its terms (80–150 parts, a few hours each), built from the owner's photos and measurements. (4) App integration: the kit and figures become files served by the app (no inline scripts, CSP D98), with the MIT notice kept; reviewed as third-party code (D84). (5) Never use its "publish to the community gallery" feature.
- **Update 2026-11-15 (4.6 design round):** the owner wants the Recommended Measurements at the top of the SETUP page (drawn on the 4.6 canvas) and asked whether to reserve space for the figures now. Claude's answer: no empty space in the live app; the 4.8 layout gives each step its own row, so a figure can later sit beside the step text on desktop and above it on the phone.
 
## I13 · Chord voicings, inversions and chord diagrams (Theory + easy access)
 
- **Raised:** 2026-11-14 · **Status:** DISCUSSING — Explorer Chords mode layout `→ D117` (2026-11-14: drawn on phone and desktop; owner "loves" it); voicing library, engine and drills still open
- **Ask at:** ~~Phase 4 design (Explorer layout with a chords mode)~~ (done: D117), ~~Phase 5 planning (the music engine must generate voicings)~~ (done: D194 (c): the full voicing library, slices 5.5 and 5.6), Phase 6 planning (chapters and drills).
- **Idea (owner):** voicings, inversions, drop 2 and similar, with diagrams, in THEORY; all of it (triads included) also in the easy-access Explorer, like the scale diagrams.
- **Already planned:** D46 (triads with inversions per string set, seventh arpeggios on the neck), D49 (diatonic triads and sevenths of the key; tapping a chord highlights its tones on the neck), `CURRICULUM-STANDARDS.md` (inversions, voice leading, "relate functions to voicings", context only).
- **Not yet planned:** a voicing library (drop 2, drop 3, drop 2 & 4, shells, spread triads, quartal, power chords and other rock / metal shapes), chord-box diagrams, voicings per string set in the Explorer, and harmonising a key in one voicing family up the neck.
- **Proposal for the debate (Claude):**
  1. **Theory chapters** (Phase 6 / 9 content): triads in close position and their inversions on each string set; seventh chords; close vs open voicings; drop 2, drop 3, drop 2 & 4; shell voicings (1-3-7, 1-7-3); spread triads; sus, add9, slash chords and power-chord / open-string voicings for the owner's styles; voice leading between inversions. Extend, never condense (D52).
  2. **Two diagram formats from the same data:** a chord box (classic vertical diagram) and the voicing on the Explorer's neck (vertical on phone, D16 notes). Labels notes / intervals / degrees; bass note marked; suggested fingering optional and marked as a suggestion; Standard and Drop D (D63).
  3. **Explorer "Chords" mode** next to scales: root + chord quality + voicing family + string set + inversion → box and neck view, with the next / previous inversion one tap away. From the key's diatonic chords (D49), a chord opens its voicings in that key; "harmonise the key" shows all 7 diatonic chords in one voicing family on one string set going up the neck. → layout drawn and approved in the 4.0 round (D117).
  4. **Generated by the music engine, not drawn by hand:** spelling, intervals and inversions computed and covered by tests; a playability filter (stretch limit) for the wider families such as drop 3.
  5. **Drills without a guitar** (D43): name the inversion, turn a close voicing into drop 2, pick the next inversion up the neck, find the chord tones on a string set; explanations and Tips as in I09.
 
## I14 · DAILY on the phone: swipe left / right between days
 
- **Raised:** 2026-11-15 · **Status:** `→ D135` (built in slice 4.7b, merged PR #37)
- **Ask at:** ~~slice 4.6~~ (done).
- **Idea (owner):** on the phone, a smooth swipe on DAILY to move between days, like the calendar. Built as D135: the session follows the finger, stops at Monday and Sunday, changes only the day viewed, writes nothing.
 
## I15 · Owner's design corrections before closing Phase 4
 
- **Raised:** 2026-11-15 · **Status:** CLOSED (2026-12-10) — the owner's list was handled as AUDIT-4.10 points 1–112 (`AUDIT-4.10.md`, `AUDIT-4.10-closing.md`), built in slices 4.10a–4.10ad (`→ D151`–`D185`); point 110 moved to I01 (right after the tag).
- **Ask at:** ~~slice 4.10, before the tag `v1-phase-4`~~ (done).
- **Idea (owner):** a list of design points he had been noting while using and testing the app, corrected before Phase 4 closes.
 
## I16 · App language switch: English / Português (European)
 
- **Raised:** 2026-11-15 (4.6 design round) · **Status:** NEW (owner: "I will ask for it later")
- **Ask at:** Phase 6 planning (before the Theory v1 content is written, so new texts are written ready for two languages); a not-working Language row (EN chosen, PT disabled, nothing stored) is in Settings since 4.10z (D181).
- **Idea (owner):** a switch that shows the whole app in European Portuguese; English stays the other option.
- **Notes for the debate:**
  1. Today every app text is English and written inside the code (D08). A second language means moving every text into a per-language table, with English as the fallback when a text has no translation yet.
  2. Scope is large: interface labels, DAILY, the Improv exercises, the Guide, SETUP steps and, from Phase 6, all Theory chapters and drills. Translating as content is written is much cheaper than translating everything afterwards.
  3. Stays as it is: BHGS video and exercise titles (they are the names of Bradley Hall's lessons), song and artist names, identifiers, commits and code comments (D08).
  4. The chosen language is a new stored setting: its own data decision first (additive field, D82). Open point: per account, or per device.
  5. Tests: the suite keeps running in English; a small set checks that the Portuguese app has no missing or untranslated text.
 
## I17 · Note names: A B C or Lá Si Dó
 
- **Raised:** 2026-11-15 (4.6 design round) · **Status:** NEW
- **Ask at:** ~~Phase 5 planning (the music engine spells every note, so the naming must be one of its options from the start)~~ (done: D194 (a): the engine writes letters and fixed-Dó names from slice 5.1; the app keeps letters), **when the later Settings slice with the visible switch is planned** (a stored setting, its own data decision first); the selector is already drawn in Settings on the 4.6 canvas.
- **Idea (owner):** a switch for the note notation: letters (A, B, C, D, E, F, G) or solfège syllables as used in Portugal (Lá, Si, Dó, Ré, Mi, Fá, Sol).
- **Notes for the debate:**
  1. Independent of the app language (I16): the owner may read the app in English with Dó Ré Mi, or the reverse.
  2. One place decides the name: the engine returns the note, and a display step turns it into the chosen notation, with accidentals (Fá♯, Si♭). Applies to fretboard diagrams, chord and scale names, keys, the circle of fifths, drills and the Improv key of the day. Since 4.10aa (D182) the RULE notes already go through `js/logic/spell.js` (`noteText()`), the natural place for this display step.
  3. To settle: chord symbols (keep "Am7" or show "Lám7"), key names ("C# minor" or "Dó♯ menor", which also depends on I16), and how the longer syllables fit in the fretboard dots.
  4. Texts written by hand that name notes (Improv exercises, SETUP, Theory chapters) must name notes through the same display step, or they will not follow the switch.
  5. A new stored setting: its own data decision first (D82).
 
## I18 · Theory reference documents as a coverage check for THEORY (BHGS PDFs and others)
 
- **Raised:** 2026-11-16 · **Updated:** 2026-11-20 (documents 3 and 4 added by the owner; colour-note approach brought forward) · **Status:** PARKED (owner: agreed now, done later; method fixed by the owner)
- **Ask at:** when **all** Theory content is written and approved by the owner (end of Phase 6, Theory v1; again at any later Theory content round in Phase 9 if the owner wants). Not before. **Exception: the colour-note way of teaching modes is raised at Phase 6 planning** (see the owner's note under document 4).
- **Idea (owner):** read the documents on the list below plus any others the owner points to; the owner gives extra information at that moment. Claude then checks whether they hold anything the app's Theory base does not yet cover and proposes additions.
- **Documents on the list:**
  1. `scales-handbook.pdf` (Bradley Hall, BHGS; in the repo, kept by C01).
  2. `music-theory-cheat-sheet.pdf` (Bradley Hall, BHGS; in the repo, kept by C01).
  3. *The Samurai Guitar Reference Guide* (Samurai Guitar Theory, 53-page ebook, 2025; owner's own copy, added 2026-11-20). **Not in the repo and must not go there** (public site, D84; same reasoning as D23). Files attached in one conversation do not carry over to the next, so the owner attaches it again at the check.
  4. *The Ultimate Music Theory Guide*, BHGS's official theory reference, https://bradleyhallsguitarschool.com/guide (public web page, no login; added 2026-11-20). Read from the web at the check; nothing copied.
- **Rules (owner):** additive only, as with every topic so far: content is **added, never removed or condensed** from what the app already has (same rule as D52).
- **Notes for the debate (Claude):**
  1. The documents are used as a checklist of topics, scales, formulas and angles to compare against our Theory base; anything adopted is written in Claude's own words and our structure (Compendium, D42; Path, D47), never copied (D23).
  2. Each proposed addition says where it would go (chapter / Compendium category / Explorer / drill) and is approved by the owner before it is written; facts checked as usual (D44).
  3. If a document and our content disagree on a fact, it is flagged to the owner, never resolved silently.
- **First look at document 3 (2026-11-20; text read in full, the diagram pages are pictures and were read only by their titles and labels).** Beginner level, five chapters: basics (note names, sharps / flats, octave, reading a chord box, notes on the neck, why learn theory), major and minor scales, pentatonics, triads, four-note chords. Candidate points for the check, to compare then with what we have written:
  1. Interval sizes also counted in whole / half steps (e.g. major third = 2 whole steps, perfect fifth = 3½), next to semitones and frets.
  2. Spelling any major scale: count the key's place on the circle for the number of sharps or flats, then take them in the fixed order (F C G D A E B for sharps, reversed for flats), with a memory phrase (we would write our own).
  3. Building chords by taking every other note of the scale (stack of thirds): triads, then the 7th; the order of chord qualities per degree in major and in natural minor, as the method a lesson teaches (the result is already in D49).
  4. Seven major-scale positions named after the mode each starts on ("Ionian shape" … "Locrian shape"), each starting on the next scale note: a naming system to compare with CAGED / 3NPS in the Explorer (D46).
  5. The five pentatonic shapes shared by a minor pentatonic and its relative major, the root moving to the start of shape 2 for the major.
  6. Sus2, sus4 and augmented triads with their interval maps; sus chords as open and movable (E- and A-root) shapes.
  7. Five movable shapes each for maj7, dominant 7, m7 and m7♭5, labelled by degree: a check list for the I13 voicing library.
  8. Open chords with notes doubled or reordered above the root; E-root and A-root barre chords for major and minor.
  9. Framing for lesson intros: theory gives guidelines and expectations, not rules.
- **Points in document 3 not to take as written (flag at the check):** "major = happy, minor = sad" stated as a rule (keep only as a common first description, with nuance); "no note between B–C and E–F" without mentioning that B♯, E♯, C♭, F♭ exist in some keys (our spelling must cover them, e.g. C♯ major); the circle drawn as "of fourths" with sharps on the left, while our circle reads fifths clockwise (D136; both directions already shown); the paid-course references at the end of each section (no use for the app).
- **First look at document 4 (2026-11-20; read with WebFetch, which may not show content loaded by scripts: the per-scale and per-mode sections came back as headings only, so at the check the page is read in a browser to confirm).** Eight sections: Introduction, Terms, Intervals, Keys, Rhythm, Chords, Scales, Modes; aimed at rock / metal players. Candidate points beyond document 3:
  1. A short glossary (semitone, tone, degree, arpeggio, bar, tempo, modulation, diatonic, chromatic, passing tone…): compare with our glossary (I19 point 3d).
  2. Interval table unison to octave with the rule that the same distance takes its name from context (♯4 / ♭5, ♯5 / ♭6).
  3. Finding the key of a song by ear (start from the first bar and the bass, confirm major / minor by improvising over it), with a worked case where two keys are possible: method useful for Improv missions (D52). Its song example is their analysis; we would verify our own examples (D44).
  4. **Rhythm** as a topic: note values, dotted notes, triplets, ties, time signatures 3/4, 4/4, 5/4, 6/8, 7/8, 9/8 (and 12/8), and the different feel of 3/4 vs 6/8. To check whether our Theory plan covers rhythm at all; if not, the clearest gap so far.
  5. Chords: the full quality table (incl. sus2, sus4, augmented), extensions 9 / 11 / 13 vs add chords (Cadd9 vs C9), inversions and voice leading (I13), deriving chords per key, Roman numeral conventions with examples in a major and a minor key.
  6. Scales beyond D46's list: **Mixolydian pentatonic** and **Hirajoshi** (to add to the Explorer list if adopted); minor blues, harmonic and melodic minor already planned.
  7. Modes taught through their **colour note** (the note that sets a mode apart from plain major or minor), tonal vs modal view, "context is everything"; plus Phrygian Dominant, Mixolydian ♭6 and Lydian Dominant. The colour-note angle fits the Explorer's mode cards and Improv missions.
- **Owner on the colour-note approach (2026-11-20):** he likes it and wants it present in the app's Theory; Claude raises it at **Phase 6 planning**, when the modes chapter is planned, not at the end-of-phase check. **Condition (owner):** it is an **addition**: one more way of teaching modes alongside what is planned, never the only way, never replacing or taking precedence over the planned content, and nothing that could be written is condensed to make room for it (D52). Written in Claude's own words, not copied (D23).
- **Points in document 4 to flag at the check:** the colour-note table gives Ionian's colour note as the 4 and lists Mixolydian ♭6 with ♭6 only (also ♭7); these are teaching choices, to state clearly in our own table; "extensions must contain the 7th" holds for 9 / 11 / 13 chords, with add chords as the exception, as the page itself shows.
 
## I19 · The /teach skill as the method for writing Theory content
 
- **Raised:** 2026-11-20 · **Status:** DISCUSSING — owner agreed with Claude's analysis and recommendations (2026-11-20); each part is decided one at a time as the project reaches it (D94)
- **Ask at:** ~~Phase 5 planning (point 3c: shuffled, equal-length answers in the engine)~~ (done: D194 (b), slice 5.8) and Phase 6 planning (points 1, 2, 3, 4), together with I09, I10 and the review of `CURRICULUM-STANDARDS.md`.
- **Source studied:** Matt Pocock's `/teach` skill (https://www.aihero.dev/skills-teach; `skills/productivity/teach/` in `mattpocock/skills`, MIT licence): a teaching workspace for one learner over many sessions (MISSION, RESOURCES, short HTML lessons, reference docs + glossary, learning records, reusable components). Principles: grounded in vetted sources, never the model's memory; storage strength over fluency (retrieval, spacing, interleaving; Bjork's storage vs retrieval strength); knowledge phase without difficulty, skill phase with difficulty and a tight feedback loop; coverage is not learning; next lesson in the learner's zone of proximal development; quiz answers of equal length, correct position varied. Known limits: no initial assessment, no review scheduling, does not know when to switch to review, correct answer always first, invented content in procedural notation; the author says lessons must be checked.
- **Claude's view (owner agreed):** do not use `/teach` as the Theory pillar or beside it (contradicts D10; untested notation). Adopt its principles; several already match D40, D44, D70, D140, I10, and D70 + D41 cover its two biggest gaps (review scheduling, initial assessment). Not adopted: "cannot skip a quiz" (D40: never lock; recommend instead); online communities (our "wisdom" = applying theory in Improv missions and real songs, D52).
- **Proposal, one decision each:**
  1. **Theory authoring method** (project doc `THEORY-AUTHORING.md` or a section of `CURRICULUM-STANDARDS.md`, optionally our own adapted skill): per chapter, trace to the mission → sources first (`THEORY-RESOURCES.md`, annotated, gaps listed, checked by the content verifier) → lesson script (short, one win, knowledge without difficulty, I10) → drill spec (retrieval, varied, deliberate difficulty, D43) → Compendium entry at full depth (D42, D52) → glossary terms → one primary source to go deeper (links only, D23) → music-theory verifier, content verifier and Learning-path reviewer (D134, D144, D186). Resolves the tension "short lessons" vs "encyclopaedic depth": Path lessons short, Compendium deep.
  2. **Theory MISSION** written with the owner: 3–6 observable outcomes (e.g. analyse in Roman numerals the progression of a riff he plays; choose a mode over a riff and say why) plus what is out of scope; every chapter must justify itself against it; the Learning-path reviewer uses it as the compass.
  3. **App mechanisms** (Phases 5–6): (a) a spaced "due today" review queue computed from D70 / D71, inside THEORY (not DAILY, D30); (b) mixed practice sessions across learned chapters (interleaving); (c) answers shuffled and of equal length, guaranteed by the engine and tested; (d) a glossary in the reference, used by every lesson (prepares I17); (e) misconception detection derived from drill errors in the activity log (e.g. ♭6 vs ♯5), needs its own data decision (D82).
  4. **Pilot chapter** (e.g. intervals) through the whole method, tried by the owner on the phone before the rest is written.
- **Optional (owner's choice):** try `/teach` in Claude Code on a theory topic for a session or two to feel the format before I10 is settled; nothing from it becomes app content without verification.
 
## I20 · "Suggested listening" under the HOME calendar
 
- **Raised:** 2026-11-21 (4.10 design round 2, parked in `AUDIT-4.10.md`; moved here 2026-12-06) · **Status:** PARKED (owner, 2026-12-10, closing pass: not built in Phase 4)
- **Ask at:** ~~end of 4.10~~ (asked 2026-12-10) → **Phase 7 planning**, with the missions and I08: Improv restarts with new missions in Phase 7 (D116) and the references are reviewed with them, so the block is designed on that data.
- **Idea (owner):** a small "Suggested listening" block under the HOME calendar, taken from the listening references of the day's Improv exercises (D140: each exercise already has researched references, Verified analysis / Stylistic association).
- **Notes for the debate:** only references that exist in the data (no invented songs, D44); one or two per day, following the exercise of the day; display only, nothing stored. Since 4.10w the Listening Vault is gone from LIBRARY (D178), so this would be the only listening block outside IMPROVISATION. HOME on desktop already has three full columns (D169, D181): placement to be drawn then.
 
## I21 · LIBRARY as the app's quick reference
 
- **Raised:** 2026-12-05 (owner's final audit pass, AUDIT-4.10 point 82; moved here 2026-12-06 with D178) · **Status:** PARKED (owner: the future role of LIBRARY; not a rebuilt Listening Vault)
- **Ask at:** ~~Phase 5 planning (the music engine generates the content)~~ (done: D194 (e): LIBRARY Reference, slice 5.9; the BHGS PDFs stay, their replacement asked after a side-by-side comparison) and Phase 6 planning (links to Theory).
- **Idea (owner):** LIBRARY becomes the app's **quick reference**: scales, triads, chords and similar tables generated by the music engine (Phase 5), each linked to its Theory chapter (Phase 6). It can replace the two BHGS PDFs (AUDIT point 32; DAILY's "Theory in rotation" links too).
- **Until then (D178):** LIBRARY = Guide & Info on top and the BHGS pack two by two under it; without the pack Guide & Info only, and LIBRARY stays in the menu and in MORE because it will grow.
- **Notes for the debate (Claude):** the reference is generated, not written by hand, so spelling and intervals come from the same tested engine as the Key & Scale Explorer (D46, D49, I13, I17); where the Explorer is the interactive tool, the quick reference is the "look it up in seconds" view (one key at a time, printable); reading it never creates progress (D40); the BHGS PDFs stay until the owner decides (C01, I06).
 
## I22 · GP-200 Field Guide (owner's own project) as an owner-only part of the app
 
- **Raised:** 2026-12-17 · **Status:** PARKED (owner: not to be discussed again until everything already planned is built)
- **Ask at:** **after everything already planned is implemented** (after Phase 9 and every parked idea with an earlier "Ask at" point). Not before; Claude does not bring it up earlier.
- **Idea (owner):** a preliminary version of "GP-200 Field Guide", built by the owner outside the project (single HTML file, shared 2026-12-17; the owner attaches it again at the time, files do not carry over between conversations): a guide to the amp, pedal and effect models of his Valeton GP-200 (168 cards in 13 gear sections, plus his rig, tone recipes, sources and favourites), each with the real gear it is based on, a product photo, famous users, starting knob values, tips, notes per guitar (PRS in E standard / Les Paul in D / Drop D) and "for your bands" notes; 18 tone recipes in the style of bands he likes; search, a "my taste" filter, a guitar switch, and favourites in groups (stored in the browser only). It already uses the app's design tokens.
- **Owner's constraint:** visible **only to his account**, the same way as the BHGS TECHNIQUE part (I06 option b: content not in the public code, kept in the owner's own Firestore space).
- **Claude's first read (2026-12-17), points for the debate then:**
  1. **Place:** a TOOLS page next to Guitar Setup, inside the owner-only pack; links to SETUP (his guitars and tunings), to the future metronome and to Improv missions (a recipe for the day's style).
  2. **Photos:** the cards hotlink product photos from Thomann and Reverb. In the app this needs new image sources in the CSP (D98, D150) and raises the stores' image terms; options then: generic drawings (the file already has a fallback), the owner's own photos, or links only.
  3. **Code:** inline script, inline styles and `onclick` / `onload` / `onerror` attributes are refused by the app's CSP; the guide must be rebuilt as app modules and data files, with tests.
  4. **Favourites:** today in a separate browser key; in the app they are account data (new stored field, its own decision first, D82) or stay device-only by choice.
  5. **Content check (D44):** famous-user claims, "used by" lines and band recipes classified as Verified analysis / Stylistic association, checked by the content verifier; starting knob values marked as starting points; firmware-dependent notes (1.6.3, 1.8) kept with the firmware version; the model names taken from Valeton's manual and the community "Missing Manual".
  6. **Bugs seen in the preliminary file:** two models are both called "Tube" (the Tube Driver overdrive and the EP-2 tape delay): the per-guitar notes table is keyed by name, so the overdrive gets the delay's knobs and notes, a click on the delay opens the overdrive, and favourites cannot tell them apart; "TaiChi OD" and "UK 800" set the taste flag twice (`fit:true` then `fit:false`, the second wins).
  7. **Colours:** the guide uses purple for amps and blue for time effects, while in the app purple = Improvisation and blue = Theory (D117); to settle then.
 
## I23 · Game-design reviewer for the Theory minigames
 
- **Raised:** 2026-12-21 · **Status:** PARKED (D191 point 5)
- **Ask at:** Phase 6 planning (Theory v1, the minigames of D43). Claude raises it with concrete proposals for the owner to choose from (what it checks, model, when it runs).
- **Idea:** a subagent that judges the Theory minigames as a game designer would: fun, variety and replay value, never repetitive, difficulty in step with the theory learned, no answer time limits, sound opt-in. The Learning-path reviewer judges teaching, not play.
 
## I24 · Cloud Claude Projects (claude.ai/code)
 
- **Raised:** 2026-12-21 · **Status:** PARKED (owner: not now; D192 point 4)
- **Ask at:** after the pilot slice (D192) and a couple of real slices have gone smoothly on the Claude Code workflow. Claude raises it then, with the blockers below and a proposal for each.
- **Idea:** run slices as cloud Claude Code sessions (claude.ai/code, sending work to a cloud project) instead of only on the owner's PC.
- **Blockers to solve first, each with its own decision:**
  1. The guard hook (`.claude/hooks/git-guard.js`) starts Node from a Windows path, so in the cloud it would block every command.
  2. The private context (`SHRED-private`, `HANDOVER.md`) is not available in a cloud session; nothing private may be copied into the public repository (D187 point 3).
  3. Several cloud sessions writing in parallel vs the one-writer rule (two sessions once took the same D number, CHECKPOINT 2026-11-22).
 
---
 
## Pointers — open items kept in other files
 
- **Improv ↔ Theory link:** approved 2026-11-11 → D52 (extend, never condense).
- **Key & Scale Explorer access point** → decided 2026-11-14: shortcut + entry in More (D117).
- **Theory colour** → decided 2026-11-14: blue for the rail and the pages (D117); the owner may test other colours later. A "Theory colour" setting is drawn on the 4.6 canvas (needs a data decision, D82).
- **Improv restart:** Improv starts from zero in Phase 7 (D116).
- **Improv review** (exercises keep coming back; spiral, spaced review, DAILY split) → D143; interim DAILY "Review" line in slice 4.8c3 (D146), optional Bonus round (D166, D167).
- **Subagent roles** → reviewed after Phase 4 in D186 (`AGENTS.md`).
- **Known bugs and risks:** `CHECKPOINT.md`, known risks.
 