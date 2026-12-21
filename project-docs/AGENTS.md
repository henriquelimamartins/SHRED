# AGENTS — The Shred Roadmap
 
How Claude (the lead) uses subagents in this project. Approved by the owner in D134 (2026-11-15); models D141; Learning-path reviewer D144; roles reviewed after slice 4.10 in D186 (2026-12-10); extended and moved into Claude Code in D191 (2026-12-21).
Context, not decisions: the decision itself lives in `DECISIONS.md`. Changes to the roles below are proposed to the owner and recorded there.
 
## Principles
 
1. **The lead decides and announces.** Claude decides when a subagent is worth it; the owner never has to ask. Claude always tells the owner (in English since D189): before launching (role, why, model) and in the delivery (what it found, what was changed because of it, what was dismissed and why).
2. **Read and report only.** A subagent never writes to the owner's folder, the repo, a branch, `CHECKPOINT.md`, `DECISIONS.md`, `IDEAS.md` or memory; never pushes, merges or decides. Only the lead integrates, tests and delivers (D01–D03).
3. **Independent eyes.** Reviewers and verifiers get the result and the rules, not the lead's reasoning, so the work does not grade itself.
4. **Worth the cost (D172 point 4).** A subagent starts cold and costs close to a new conversation. Use one only where independence or parallel work adds real value; never for something the lead can check quickly itself. Every delivery says why one was or was not used. No permanent "design / code / content" split: the lead builds every slice end to end.
5. **Short briefings.** Never ask a subagent to read the whole `CHECKPOINT.md`. Give it the briefing below with only the decisions and files it needs.
6. **Models (D141).** The lead picks each subagent's model by task (Opus for judgement, reviews and music theory; Sonnet for direct fact checks and parallel screen audits; Haiku for mechanical checks). **Fable** only after asking the owner, with the reason Opus may fall short, what Fable adds and the extra cost.
 
## Roles (after D186)
 
| Role | Job | When the lead uses it | Model |
|---|---|---|---|
| **Slice reviewer** | Reads the slice diff against the slice's decision, the product rules and the data-safety rules; lists violations, risks, missing tests, texts that differ from the board or the decision. | **Mandatory (D186)** for slices touching persistence, sync, auth, Firebase, state fields or migrations; every slice that changes DAILY; every slice built with the wrong model. Optional elsewhere (CSS-only, texts, docs). | Opus |
| **Music-theory verifier** | Without seeing the engine code, writes the expected answers (note spelling, intervals, chords, degrees, keys, inversions, Standard / Drop D) from theory; the lead turns them into tests and compares. | **Mandatory** in Phase 5 (music engine) and any later change to it; any screen that spells notes or chords. | Opus |
| **Content writer** | Drafts Theory chapters / drills / missions from an owner-approved outline, in the editorial template of `CURRICULUM-STANDARDS.md`; researches references with sources. | Phases 6–7, when several chapters can be drafted at once. The lead edits and integrates. | Opus |
| **Content verifier** | Checks drafted content: nothing invented (analyses, timestamps, quotes, URLs), references correctly classified (Verified Analysis / Stylistic Association / Suggested Listening), theory correct, extend-don't-condense rule (D52) respected; checks factual app texts (Guide, Setup) against the code and published sources. | Every content slice (Phases 6–7, 9), the listening references (I08), any text slice with factual claims; the Setup presets after the tag (point 110). | Opus (Sonnet for direct fact checks) |
| **Learning-path reviewer** (D144) | Judges whether the path makes sense for learning the instrument. **Viewpoint (owner):** a master of the guitar and of teaching it, who understands every concept and commands the instrument, puts itself in the student's place and decides critically what makes sense and what does not. Checks: order (prerequisites before use); retention (what was learned comes back: spiral, review, D143); transfer (nothing tied to one key, box, string or position, D142 point 4); realistic load (fits DAILY's minutes, light weekends, D32); clear success criteria (nothing Mastered from one go, D70); balance between pillars (Theory not daily, D30); relevance to the owner's styles and goals. Each finding: a concrete case + a proposal; says whether it rests on established practice principles (spaced, interleaved, varied practice) or on a teacher's judgement; no invented sources. Limit: never hears the owner play, so it judges the design of the path, not execution. Does not replace the lead's own critical analysis. | Every slice touching exercises, missions, curriculum, the DAILY session or the progress model; **mandatory** in the planning of Phases 6, 7 and 8, before building. | Opus |
| **Mockup auditor** (dormant, D186) | One per screen (desktop / phone × BHGS pack on / off): compares the built screen (screenshots + DOM) with its approved board; lists every difference, marking those already approved. **Also carries the reading and UX checklist below** (from the retired UX & reading reviewer). | Only in a full design audit at the end of a visual phase. Run in parallel. | Sonnet (lighter, many in parallel) |
 
**Extended in D191 (2026-12-21), on top of the table above:**
- **Learning-path reviewer:** also **playability and practice health**, as a guitar master would judge them: realistic fingerings and stretches; the rate at which BPM targets rise; warm-up and rest in fast repetitive work; strain or overuse risk. Never medical claims.
- **Slice reviewer:** also a **security** section (Firebase rules, auth, CSP, third-party scripts, secrets, what a public repository exposes). Claude Code's `/security-review` also runs on every slice touching auth, Firebase, Firestore rules, CSP or third-party scripts, and at the end of each phase.
- **Music-theory verifier:** also the expected **fret and string positions** in Standard and Drop D for every fretboard diagram or shape.
- **Content verifier:** also **copyright** (no lyrics, short attributed quotes only) and the **BHGS boundaries** (links only; the app complete without the pack, D113).
- **Content writer:** used for batches and research-heavy content (sourced listening references and examples); other texts are drafted by the lead; the Content verifier checks every text with factual claims either way.
- **In Claude Code** each role is a subagent file in `.claude/agents/` (read-only by its tool list; the writer and the verifier can also search the web). This file stays the source of the roles: a change here is mirrored there.
- **Game-design reviewer:** deferred; Claude raises it with proposals at Phase 6 planning (`IDEAS.md` I23).

**Retired (D186):** the UX & reading reviewer (D145) is no longer its own role. Its checklist lives in the Mockup auditor's briefing:
- line breaks that split groups (notes, degrees, chords, number + unit, ids such as "G1·1");
- a sentence's short opening words stranded at a line end; a single word alone on a last line;
- alignment per the current reading rules: **desktop running text justified, no hyphenation (D171, D181); labels, buttons, notifications and short lines left-aligned; phone always left-aligned**;
- spacing from the design tokens; empty space or positions without a reason; reading order;
- phone touch sizes (44 px); cut or overflowing text;
- fonts: measure with the real Oswald and Inter (`oswald: true` in the tests); the owner's iPhone stays the final check.
 
## Briefing template (lead → subagent)
 
```
Role: <role> for The Shred Roadmap (repo henriquelimamartins/SHRED).
Task: <one sentence>.
Rules you check against: <decision IDs + one-line summary each>; product rules: theory always open, reading never creates progress/XP/status, TECHNIQUE and MUSICAL DEVELOPMENT independent, no invented progress values, DAILY / SETUP / IMPROV behaviour protected unless the slice's decision says otherwise; data safety: never discard progress or unknown fields, additive versioned schema, backup before migration.
Material: <diff / files / screenshots / board / draft>.
You only read and report. Do not edit, write or run anything that changes files.
Report format: findings ranked most severe first; each = where, what is wrong, why (rule), concrete failure case, suggested fix. Then "Not checked:" list. No praise, no summary of the material.
```
 
For the **Learning-path reviewer**, add to the briefing: "You are a master guitarist and guitar teacher who understands every concept and commands the instrument. Put yourself in the place of the student (the owner: 6-string, Standard / Drop D, the styles named in the app's exercises and references; practises Technique and Improvisation daily with the guitar, Theory on the phone in free time) and decide critically, as a teacher would, what makes sense for learning to play and what does not. For each finding say whether it rests on established practice principles or on your judgement."
 
## Report to the owner
 
In the delivery, a section **"Independent review"** (English since D189; was "Revisão independente"): role and model used, findings and what happened to each (fixed / dismissed with reason), what the subagent could not check. When no subagent was used, one line saying why (D172 point 4).
 
## Conversations and models (D134 point 4)
 
- Claude suggests a new conversation whenever a phase, slice or topic changes enough that a fresh start saves usage limits (D09), and hands over a ready-to-paste opening prompt (D156).
- Every such prompt names the recommended model. Default: **Opus** for building slices, persistence, curriculum and reviews; **Sonnet** for docs-only work, small text fixes, mockup-audit fan-out and simple research. Claude also says when the current model is more (or less) than the task needs.
 
## Record of use (Phase 4, for the next review)
 
| Role | Used in | Main findings |
|---|---|---|
| Slice reviewer | 4.7b, 4.8d, 4.8e, 4.10j / 4.10k (after the fact), 4.10m, 4.10y, 4.10aa, 4.10ab | Real defects in six of eight uses (swipe faults, two confirmations at once, the 4.10k Gate-marks blocker, a phase pick left open, the profile month on the phone) |
| Music-theory verifier | 4.7c, 4.8c, 4.8c2, 4.8d, 4.10aa | F♯ major / E♭ minor on the circle; a question with two right answers; blind tables as tests |
| Content writer | 4.8c, 4.8c2 | Sourced listening references |
| Content verifier | 4.8a, 4.8b, 4.8c, 4.8d, 4.10ab | Wrong or unsourced Setup and Guide texts |
| Learning-path reviewer | 4.8c3, 4.10l, 4.10ab | Review order and retention; two wrong 4.10l texts; the target sentence |
| Mockup auditor | Slice 12 mockup audit (five in parallel) | AUDIT-4.10 points 42–58 |
| UX & reading reviewer (retired) | 4.8c4 (reverted), slice 12 | Suggestions, most refused; rules since replaced |
 
## Review
 
Next review of the roles: at the end of Phase 6 (first phase with heavy content work), or earlier if a role clearly costs more than it finds.
 