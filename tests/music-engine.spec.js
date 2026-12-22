// Phase 5 slice 5.1 (D194, D196): the music engine core, js/logic/music.js. Logic only, no screen.
// The expected answers (support/theory-tables.js) were written blind by the music-theory verifier. The other tests
// check rules over every scale on every root, so nothing depends on one example key.
const { test, expect } = require('@playwright/test');
const { MUSIC, SPELL } = require('./support/module-url');
const { openApp, localSaved } = require('./support/app');
const T = require('./support/theory-tables');

// Runs fn(engine, arg) in the page and returns its result.
async function engine(page, fn, arg) {
  await openApp(page);
  await page.evaluate(async (url) => { window.__music = await import(url); }, MUSIC);
  return page.evaluate(`(${fn})(window.__music, ${JSON.stringify(arg)})`);
}
const roots = (table) => Object.fromEntries(Object.entries(table).map(([id, rows]) => [id, Object.keys(rows)]));

test('every scale is spelled as the verifier wrote it', async ({ page }) => {
  const got = await engine(page, (m, ask) => Object.fromEntries(Object.entries(ask).map(([id, rs]) =>
    [id, Object.fromEntries(rs.map((r) => [r, m.scaleNotes(r, id).map((n) => n.note).join(' ')]))])), roots(T.SCALE_NOTES));
  expect(got).toEqual(T.SCALE_NOTES);
});

test('the 29 scales of the approved picker: six groups, formulas, steps', async ({ page }) => {
  const got = await engine(page, (m) => m.SCALES.map((s) => [s.group, s.name, s.formula.join(' '), m.scaleSteps(s.id).join('')]));
  expect(got).toEqual([
    ['Everyday', 'Major', '1 2 3 4 5 6 7', '2212221'],
    ['Everyday', 'Natural Minor', '1 2 b3 4 5 b6 b7', '2122122'],
    ['Pentatonic & Blues', 'Major Pentatonic', '1 2 3 5 6', '22323'],
    ['Pentatonic & Blues', 'Minor Pentatonic', '1 b3 4 5 b7', '32232'],
    ['Pentatonic & Blues', 'Blues', '1 b3 4 b5 5 b7', '321132'],
    ['Greek Modes', 'Ionian', '1 2 3 4 5 6 7', '2212221'],
    ['Greek Modes', 'Dorian', '1 2 b3 4 5 6 b7', '2122212'],
    ['Greek Modes', 'Phrygian', '1 b2 b3 4 5 b6 b7', '1222122'],
    ['Greek Modes', 'Lydian', '1 2 3 #4 5 6 7', '2221221'],
    ['Greek Modes', 'Mixolydian', '1 2 3 4 5 6 b7', '2212212'],
    ['Greek Modes', 'Aeolian', '1 2 b3 4 5 b6 b7', '2122122'],
    ['Greek Modes', 'Locrian', '1 b2 b3 4 b5 b6 b7', '1221222'],
    ['Modes of Harmonic Minor', 'Harmonic Minor', '1 2 b3 4 5 b6 7', '2122131'],
    ['Modes of Harmonic Minor', 'Locrian ♮6', '1 b2 b3 4 b5 6 b7', '1221312'],
    ['Modes of Harmonic Minor', 'Ionian ♯5', '1 2 3 4 #5 6 7', '2213121'],
    ['Modes of Harmonic Minor', 'Dorian ♯4', '1 2 b3 #4 5 6 b7', '2131212'],
    ['Modes of Harmonic Minor', 'Phrygian Dominant', '1 b2 3 4 5 b6 b7', '1312122'],
    ['Modes of Harmonic Minor', 'Lydian ♯2', '1 #2 3 #4 5 6 7', '3121221'],
    ['Modes of Harmonic Minor', 'Ultralocrian', '1 b2 b3 b4 b5 b6 bb7', '1212213'],
    ['Modes of Melodic Minor', 'Melodic Minor', '1 2 b3 4 5 6 7', '2122221'],
    ['Modes of Melodic Minor', 'Dorian ♭2', '1 b2 b3 4 5 6 b7', '1222212'],
    ['Modes of Melodic Minor', 'Lydian Augmented', '1 2 3 #4 #5 6 7', '2222121'],
    ['Modes of Melodic Minor', 'Lydian Dominant', '1 2 3 #4 5 6 b7', '2221212'],
    ['Modes of Melodic Minor', 'Mixolydian ♭6', '1 2 3 4 5 b6 b7', '2212122'],
    ['Modes of Melodic Minor', 'Locrian ♮2', '1 2 b3 4 b5 b6 b7', '2121222'],
    ['Modes of Melodic Minor', 'Altered', '1 b2 b3 b4 b5 b6 b7', '1212222'],
    ['Symmetric', 'Whole Tone', '1 2 3 #4 #5 b7', '222222'],
    ['Symmetric', 'Diminished (Half–Whole)', '1 b2 #2 3 #4 5 6 b7', '12121212'],
    ['Symmetric', 'Diminished (Whole–Half)', '1 2 b3 4 b5 b6 6 7', '21212121'],
  ]);
});

test('every scale on every root: right pitches, one letter per degree, no double sign in symmetric scales', async ({ page }) => {
  const got = await engine(page, (m) => {
    const bad = [];
    let count = 0;
    for (const r of [...m.ROOTS, ...m.CIRCLE_ONLY_ROOTS]) for (const s of m.SCALES) {
      const notes = m.scaleNotes(r, s.id), steps = m.scaleSteps(s.id), where = r + ' ' + s.id;
      count++;
      if (notes[0].note !== r) bad.push(where + ': root respelled');
      let pc = m.pitchClass(r);
      notes.forEach((n, i) => { if (m.pitchClass(n.note) !== pc % 12) bad.push(where + ': ' + n.note); pc += steps[i]; });
      if (pc - m.pitchClass(r) !== 12) bad.push(where + ': steps do not reach the octave');
      if (s.family && new Set(notes.map((n) => n.note[0])).size !== 7) bad.push(where + ': letter used twice');
      if (s.group === 'Symmetric' && notes.some((n) => /x|bb/.test(n.note))) bad.push(where + ': double sign');
    }
    return { bad, count, roots: m.ROOTS };
  });
  expect(got.bad).toEqual([]);
  expect(got.count).toBe(18 * 29);
  expect(got.roots).toEqual(['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B']);
});

test('letters and fixed-Dó names', async ({ page }) => {
  const got = await engine(page, (m) => ({
    solfa: ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'F#', 'Bb', 'Fx', 'Bbb'].map((n) => m.noteName(n, 'solfa')),
    letters: ['C', 'F#', 'Bb', 'Fx', 'Bbb'].map((n) => m.noteName(n)),
    same: m.noteText('F#') === m.noteName('F#', 'letters'),
  }));
  expect(got.solfa).toEqual(['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si', 'Fá♯', 'Si♭', 'Fá\u{1D12A}', 'Si\u{1D12B}']);
  expect(got.letters).toEqual(['C', 'F♯', 'B♭', 'F\u{1D12A}', 'B\u{1D12B}']);
  expect(got.same).toBe(true);
});

test('intervals: names, short forms, semitones, inversions', async ({ page }) => {
  const got = await engine(page, (m, degrees) => ({
    rows: degrees.map((d) => { const i = m.intervalOfDegree(d); return [d, i.semitones, i.steps, i.name, i.short, i.inversion]; }),
    // From any root, the note of a degree lies that same interval above it.
    bad: m.ROOTS.flatMap((r) => degrees.filter((d) => d !== '8' && m.intervalBetween(r, m.spellDegree(r, d)).short !== m.intervalOfDegree(d).short).map((d) => r + ' ' + d)),
    blues: ['Bbb', 'Bb'].reduce((a, b) => m.intervalBetween(a, b).short),
    down: m.intervalBetween('B', 'Bb').short,
    octave: m.spellDegree('F#', '8'),
  }), T.INTERVALS.map((r) => r[0]));
  expect(got.rows).toEqual(T.INTERVALS);
  expect(got.bad).toEqual([]);
  expect([got.blues, got.down, got.octave]).toEqual(['A1', 'd8', 'F#']);
});

test('key signatures: counts, order of the signs, and none for symmetric scales', async ({ page }) => {
  const got = await engine(page, (m, ask) => {
    const n = (r, id) => { const s = m.keySignature(r, id); return s.sign === 'b' ? -s.count : s.count; };
    return {
      sig: Object.fromEntries(Object.entries(ask).map(([id, rs]) => [id, Object.fromEntries(rs.map((r) => [r, n(r, id)]))])),
      cs: m.keySignature('C#', 'major').notes, cb: m.keySignature('Cb', 'major').notes, d: m.keySignature('D', 'major').notes,
      over: m.keySignature('G#', 'major'), none: ['whole-tone', 'half-whole', 'whole-half'].map((id) => m.keySignature('E', id)),
      // The other scales read a key of their own (D196 point 7).
      hm: n('G#', 'harmonic-minor'), mm: n('F', 'melodic-minor'), phrDom: n('E', 'phrygian-dominant'), lydDom: n('Bb', 'lydian-dominant'),
      majPent: n('A', 'major-pentatonic'), minPent: n('A', 'minor-pentatonic'), blues: n('Eb', 'blues'),
    };
  }, roots(T.SIGNATURES));
  expect(got.sig).toEqual(T.SIGNATURES);
  expect(got.cs).toEqual(['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#']);
  expect(got.cb).toEqual(['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb']);
  expect(got.d).toEqual(['F#', 'C#']);
  expect(got.over).toEqual({ count: 8, sign: '#', notes: [], standard: false });
  expect(got.none).toEqual([null, null, null]);
  expect([got.hm, got.mm, got.phrDom, got.lydDom, got.majPent, got.minPent, got.blues]).toEqual([5, -4, 0, -4, 3, 0, -6]);
});

test('keys beyond 7 signs suggest the practical root, and no other key does', async ({ page }) => {
  const got = await engine(page, (m, ask) => {
    const modes = {};
    for (const id of ['lydian', 'ionian', 'mixolydian', 'dorian', 'aeolian', 'phrygian', 'locrian']) {
      modes[id] = {};
      for (const r of m.ROOTS) { const p = m.practicalRoot(r, id); if (p) modes[id][r] = p; }
    }
    const keys = {};
    for (const id of ['major', 'natural-minor']) keys[id] = Object.fromEntries(ask[id].map((r) => [r, [m.keySignature(r, id).count, m.practicalRoot(r, id)]]));
    return {
      modes, keys,
      minors: ask['natural-minor'].every((r) => ['harmonic-minor', 'melodic-minor'].every((id) => m.practicalRoot(r, id) === m.practicalRoot(r, 'natural-minor'))),
      // Beyond 7 signs, but the other name (B♯, E♯) is not a root on offer.
      nothing: ['C', 'F'].flatMap((r) => ['ultralocrian', 'altered'].map((id) => [m.keySignature(r, id).standard, m.practicalRoot(r, id)])),
      doubleSign: m.practicalRoot('G#', 'harmonic-minor'),
      symmetric: m.practicalRoot('Db', 'whole-tone'),
    };
  }, roots(T.PRACTICAL));
  const { major, 'natural-minor': minor, ...modes } = T.PRACTICAL;
  expect(got.keys).toEqual({ major, 'natural-minor': minor });
  expect(got.modes).toEqual(modes);
  expect(got.minors).toBe(true);
  expect(got.nothing).toEqual([[false, null], [false, null], [false, null], [false, null]]);
  expect([got.doubleSign, got.symmetric]).toEqual([null, null]);
});

test('relative and parallel keys', async ({ page }) => {
  const got = await engine(page, (m, ask) => {
    const show = (k) => k && [k.root, k.scale, k.sameNotes];
    const pair = (r, id) => [show(m.relativeKey(r, id)), show(m.parallelKey(r, id))];
    return {
      rows: Object.fromEntries(Object.entries(ask).map(([id, rs]) => [id, Object.fromEntries(rs.map((r) => {
        const p = m.parallelKey(r, id); return [r, [m.relativeKey(r, id).root, p.root, p.practical]];
      }))])),
      major: pair('F#', 'major'), minor: pair('F#', 'natural-minor'), hm: pair('C', 'harmonic-minor'), mm: pair('C', 'melodic-minor'),
      dorian: pair('B', 'dorian'), phrygian: pair('B', 'phrygian'), locrian: pair('B', 'locrian'), lydian: pair('F', 'lydian'), mixolydian: pair('G', 'mixolydian'),
      ionian: pair('F#', 'ionian'), aeolian: pair('F#', 'aeolian'),
      phrDom: pair('E', 'phrygian-dominant'), altered: pair('B', 'altered'),
      majPent: pair('G', 'major-pentatonic'), minPent: pair('E', 'minor-pentatonic'), blues: pair('E', 'blues'), whole: pair('E', 'whole-tone'),
    };
  }, roots(T.RELATED));
  expect(got.rows).toEqual(T.RELATED);
  expect(got.major).toEqual([['D#', 'natural-minor', true], ['F#', 'natural-minor', false]]);
  expect(got.minor).toEqual([['A', 'major', true], ['F#', 'major', false]]);
  expect(got.ionian).toEqual(got.major);
  expect(got.aeolian).toEqual(got.minor);
  expect(got.hm).toEqual([['Eb', 'major', false], ['C', 'major', false]]);
  expect(got.mm).toEqual(got.hm);
  expect(got.dorian).toEqual([['A', 'major', true], ['B', 'natural-minor', false]]);
  expect(got.phrygian).toEqual([['G', 'major', true], ['B', 'natural-minor', false]]);
  expect(got.locrian).toEqual([['C', 'major', true], ['B', 'natural-minor', false]]);
  expect(got.lydian).toEqual([['C', 'major', true], ['F', 'major', false]]);
  expect(got.mixolydian).toEqual([['C', 'major', true], ['G', 'major', false]]);
  expect(got.phrDom).toEqual([['A', 'harmonic-minor', true], null]);
  expect(got.altered).toEqual([['C', 'melodic-minor', true], null]);
  expect(got.majPent).toEqual([['E', 'minor-pentatonic', true], ['G', 'minor-pentatonic', false]]);
  expect(got.minPent).toEqual([['G', 'major-pentatonic', true], ['E', 'major-pentatonic', false]]);
  expect([got.blues, got.whole]).toEqual([[null, null], [null, null]]);
});

test('a key, its relative and its modes hold the same notes, on every root', async ({ page }) => {
  const got = await engine(page, (m) => {
    const set = (r, id) => m.scaleNotes(r, id).map((n) => n.note).sort().join(' ');
    const bad = [];
    for (const r of m.ROOTS) for (const s of m.SCALES) {
      const rel = m.relativeKey(r, s.id);
      if (rel && rel.sameNotes !== (set(rel.root, rel.scale) === set(r, s.id))) bad.push(r + ' ' + s.id + ' relative');
      const modes = m.modesOfSameNotes(r, s.id);
      if (modes.length !== (s.family ? 7 : 0)) bad.push(r + ' ' + s.id + ' modes');
      if (modes.some((k) => set(k.root, k.scale) !== set(r, s.id))) bad.push(r + ' ' + s.id + ' mode notes');
    }
    return { bad, fsm: m.modesOfSameNotes('F#', 'natural-minor').map((k) => k.root + ' ' + k.scale) };
  });
  expect(got.bad).toEqual([]);
  // The row drawn on the approved key card (D195 point 1).
  expect(got.fsm).toEqual(['A ionian', 'B dorian', 'C# phrygian', 'D lydian', 'E mixolydian', 'F# aeolian', 'G# locrian']);
});

test('circle of fifths: true relatives, second names, and the slot that lights up', async ({ page }) => {
  const got = await engine(page, async (m) => {
    const ring = (await import('/js/views/daily-side.js')).RING;
    const at = (r, id) => { const c = m.circleFor(r, id), s = c.slots[c.index]; return [c.index, s.major, s.minor, s.other && s.other.major]; };
    return {
      ring, major: m.CIRCLE.map((s) => s.major), minor: m.CIRCLE.map((s) => s.minor),
      bad: m.CIRCLE.flatMap((s) => [s, s.other]).filter((s) => s && (m.relativeKey(s.major, 'major').root !== s.minor ||
        m.keySignature(s.major, 'major').count !== m.keySignature(s.minor, 'natural-minor').count || !m.keySignature(s.major, 'major').standard)),
      gb: at('Gb', 'major'), fs: at('F#', 'major'), dsm: at('D#', 'natural-minor'), cs: at('C#', 'major'), asm: at('A#', 'natural-minor'),
      cb: at('Cb', 'major'), abm: at('Ab', 'natural-minor'), b: at('B', 'major'), mode: at('B', 'dorian'), hm: at('E', 'harmonic-minor'),
      over: at('G#', 'major'), symmetric: m.circleFor('C', 'whole-tone').index,
      // Only the chosen slot changes its spelling.
      rest: m.circleFor('F#', 'major').slots.map((s) => s.major).join(' '),
    };
  });
  expect(got.major).toEqual(got.ring.maj);
  expect(got.minor).toEqual(got.ring.min);
  expect(got.bad).toEqual([]);
  expect(got.gb).toEqual([6, 'Gb', 'Eb', 'F#']);
  expect(got.fs).toEqual([6, 'F#', 'D#', 'Gb']);
  expect(got.dsm).toEqual([6, 'F#', 'D#', 'Gb']);
  expect(got.cs).toEqual([7, 'C#', 'A#', 'Db']);
  expect(got.asm).toEqual([7, 'C#', 'A#', 'Db']);
  expect(got.cb).toEqual([5, 'Cb', 'Ab', 'B']);
  expect(got.abm).toEqual([5, 'Cb', 'Ab', 'B']);
  expect(got.b).toEqual([5, 'B', 'G#', 'Cb']);
  expect(got.mode).toEqual([3, 'A', 'F#', null]);
  expect(got.hm).toEqual([1, 'G', 'E', null]);
  expect(got.over).toEqual([8, 'Ab', 'F', null]);
  expect(got.symmetric).toBe(null);
  expect(got.rest).toBe('C G D A E B F# Db Ab Eb Bb F');
});

test('chords of a key: numerals, symbols and notes as the verifier wrote them', async ({ page }) => {
  const got = await engine(page, (m, keys) => Object.fromEntries(keys.map((k) => {
    const [r, id] = k.split('|');
    return [k, m.chordsOfKey(r, id).map((c) => [c.triad, c.seventh].flatMap((x) =>
      [x.numeral, x.root + m.CHORD_TYPES[x.type].suffix, x.notes.join(' ')]))];
  })), Object.keys(T.KEY_CHORDS));
  expect(got).toEqual(T.KEY_CHORDS);
});

test('Roman numerals of all 21 seven-note scales, the same on every root', async ({ page }) => {
  const got = await engine(page, (m, ids) => {
    const out = {}, bad = [];
    for (const id of ids) for (const r of [...m.ROOTS, 'Cb']) {
      const all = m.chordsOfKey(r, id), row = [all.map((c) => c.triad.numeral).join(' '), all.map((c) => c.seventh.numeral).join(' ')];
      out[id] = out[id] || row;
      if (out[id].join() !== row.join()) bad.push(r + ' ' + id);
      // The chord's own formula from its root gives the notes the scale stacked.
      all.forEach((c) => [c.triad, c.seventh].forEach((x) => { if (m.chordNotes(x.root, x.type).join() !== x.notes.join()) bad.push(r + ' ' + id + ' ' + x.numeral); }));
    }
    return { out, bad, none: ['blues', 'major-pentatonic', 'minor-pentatonic', 'whole-tone', 'half-whole', 'whole-half'].map((id) => m.chordsOfKey('A', id).length) };
  }, Object.keys(T.NUMERALS));
  expect(got.out).toEqual(T.NUMERALS);
  expect(got.bad).toEqual([]);
  expect(got.none).toEqual([0, 0, 0, 0, 0, 0]);
});

test('chord names and numerals as shown on screen', async ({ page }) => {
  const got = await engine(page, (m) => ({
    chords: Object.keys(m.CHORD_TYPES).map((t) => m.chordText('Bb', t)),
    numerals: ['bIII', 'iiø7', 'bbVIImaj7', '#iv°', 'V7'].map((n) => m.numeralText(n)),
  }));
  expect(got.chords.sort()).toEqual(['B♭', 'B♭m', 'B♭°', 'B♭+', 'B♭maj7', 'B♭7', 'B♭m7', 'B♭m7♭5', 'B♭°7', 'B♭m(maj7)', 'B♭+maj7', 'B♭7♯5', 'B♭7♭5'].sort());
  expect(got.numerals).toEqual(['♭III', 'iiø7', '\u{1D12B}VIImaj7', '♯iv°', 'V7']);
});

test('function in major and minor keys; colour-note chords in modes', async ({ page }) => {
  const got = await engine(page, (m) => {
    const fn = (id) => m.chordsOfKey('D', id).map((c) => c.function + (c.why ? '*' : '')).join(' ');
    const colour = (id, size) => m.chordsOfKey('F#', id).filter((c) => c.colour[size]).map((c) => c[size].numeral).join(' ');
    const coloured = m.SCALES.filter((s) => s.colour);
    return {
      fn: Object.fromEntries(['major', 'ionian', 'natural-minor', 'aeolian', 'harmonic-minor', 'melodic-minor'].map((id) => [id, fn(id)])),
      colours: Object.fromEntries(coloured.map((s) => [s.id, s.colour])),
      greek: Object.fromEntries(coloured.filter((s) => s.family === 'major').map((s) => [s.id, [colour(s.id, 'triad'), colour(s.id, 'seventh')]])),
      // A seven-note scale has a function or a colour note, never both; Altered has neither.
      neither: m.SCALES.filter((s) => s.family && !s.colour && !m.chordsOfKey('C', s.id)[0].function).map((s) => s.id),
      both: m.SCALES.filter((s) => s.family && s.colour && m.chordsOfKey('C', s.id)[0].function).map((s) => s.id),
      borrowed: ['F#', 'Eb'].map((r) => m.borrowedChords(r).map((c) => [c.triad, c.seventh].map((x) => x.numeral + ' ' + m.chordText(x.root, x.type)).concat(c.function).join(', '))),
    };
  });
  expect(got.fn).toEqual({
    'major': 'T PD T* PD D T* D', 'ionian': 'T PD T* PD D T* D',
    'natural-minor': 'T PD T* PD D* PD* D*', 'aeolian': 'T PD T* PD D* PD* D*',
    // D198 point 12 (changed on purpose): ♭III+ is D*, no longer T*: it holds the leading tone.
    'harmonic-minor': 'T PD D* PD D PD* D', 'melodic-minor': 'T PD D* PD D T* D',
  });
  expect(got.colours).toEqual({
    'dorian': '6', 'phrygian': 'b2', 'lydian': '#4', 'mixolydian': 'b7', 'locrian': 'b5',
    'locrian-nat6': '6', 'ionian-sharp5': '#5', 'dorian-sharp4': '#4', 'phrygian-dominant': '3', 'lydian-sharp2': '#2', 'ultralocrian': 'bb7',
    'dorian-flat2': 'b2', 'lydian-augmented': '#5', 'lydian-dominant': '#4', 'mixolydian-flat6': 'b6', 'locrian-nat2': '2',
  });
  expect(got.greek).toEqual({
    'dorian': ['ii IV vi°', 'ii7 IV7 viø7 bVIImaj7'],
    'phrygian': ['bII v° bvii', 'bIImaj7 bIII7 vø7 bvii7'],
    'lydian': ['II #iv° vii', 'II7 #ivø7 Vmaj7 vii7'],
    'mixolydian': ['iii° v bVII', 'I7 iiiø7 v7 bVIImaj7'],
    'locrian': ['i° biii bV', 'iø7 biii7 bVmaj7 bVI7'],
  });
  expect(got.neither).toEqual(['altered']);
  expect(got.both).toEqual([]);
  expect(got.borrowed).toEqual([
    ['V C♯, V7 C♯7, D', 'vii° E♯°, vii°7 E♯°7, D'],
    ['V B♭, V7 B♭7, D', 'vii° D°, vii°7 D°7, D'],
  ]);
});

test('unknown names are refused, the old spelling module is the engine, and nothing is written', async ({ page }) => {
  await openApp(page);
  const before = await localSaved(page);
  const got = await page.evaluate(async ([music, spell]) => {
    const m = await import(music), s = await import(spell);
    const refuses = (f) => { try { f(); return false; } catch (e) { return true; } };
    return {
      refused: [() => m.spellDegree('H', '3'), () => m.spellDegree('C', '9'), () => m.scaleNotes('C', 'nope'), () => m.chordNotes('C', 'nope'), () => m.noteName('')].map(refuses),
      same: s.spellDegree === m.spellDegree && s.noteText === m.noteText, plain: m.noteText('Tonic'),
    };
  }, [MUSIC, SPELL]);
  expect(got.refused).toEqual([true, true, true, true, true]);
  expect(got.same).toBe(true);
  expect(got.plain).toBe('Tonic');
  expect(await localSaved(page)).toEqual(before);
});
