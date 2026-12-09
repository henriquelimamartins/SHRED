// Slice 4.10aa (D182, AUDIT-4.10 point 101): every note and chord named in an Improv RULE is written in today's key.
// The expected spellings below were written blind by the music-theory verifier (D134, Opus) for the 12 keys of the
// Daily Transposition Target: one letter per degree, x = double sharp, bb = double flat. Nothing is written.
const { test, expect } = require('@playwright/test');
const { openApp, openView, localSaved } = require('./support/app');
const { baseState } = require('./support/fixtures');

test.use({ timezoneId: 'Europe/Lisbon' });

const V = {
  'E':  { deg: { '1': 'E', 'b2': 'F', '2': 'F#', 'b3': 'G', '3': 'G#', '#4': 'A#', 'b5': 'Bb', '5': 'B', 'b6': 'C', '6': 'C#', 'b7': 'D', '7': 'D#' },
    target3: [['Em', 'G'], ['C', 'E'], ['G', 'B'], ['D', 'F#']], V: 'B', V7: 'B7', vii: 'D#', hm: 'E harmonic minor' },
  'B':  { deg: { '1': 'B', 'b2': 'C', '2': 'C#', 'b3': 'D', '3': 'D#', '#4': 'E#', 'b5': 'F', '5': 'F#', 'b6': 'G', '6': 'G#', 'b7': 'A', '7': 'A#' },
    target3: [['Bm', 'D'], ['G', 'B'], ['D', 'F#'], ['A', 'C#']], V: 'F#', V7: 'F#7', vii: 'A#', hm: 'B harmonic minor' },
  'C#': { deg: { '1': 'C#', 'b2': 'D', '2': 'D#', 'b3': 'E', '3': 'E#', '#4': 'Fx', 'b5': 'G', '5': 'G#', 'b6': 'A', '6': 'A#', 'b7': 'B', '7': 'B#' },
    target3: [['C#m', 'E'], ['A', 'C#'], ['E', 'G#'], ['B', 'D#']], V: 'G#', V7: 'G#7', vii: 'B#', hm: 'C# harmonic minor' },
  'C':  { deg: { '1': 'C', 'b2': 'Db', '2': 'D', 'b3': 'Eb', '3': 'E', '#4': 'F#', 'b5': 'Gb', '5': 'G', 'b6': 'Ab', '6': 'A', 'b7': 'Bb', '7': 'B' },
    target3: [['Cm', 'Eb'], ['Ab', 'C'], ['Eb', 'G'], ['Bb', 'D']], V: 'G', V7: 'G7', vii: 'B', hm: 'C harmonic minor' },
  'A':  { deg: { '1': 'A', 'b2': 'Bb', '2': 'B', 'b3': 'C', '3': 'C#', '#4': 'D#', 'b5': 'Eb', '5': 'E', 'b6': 'F', '6': 'F#', 'b7': 'G', '7': 'G#' },
    target3: [['Am', 'C'], ['F', 'A'], ['C', 'E'], ['G', 'B']], V: 'E', V7: 'E7', vii: 'G#', hm: 'A harmonic minor' },
  'D':  { deg: { '1': 'D', 'b2': 'Eb', '2': 'E', 'b3': 'F', '3': 'F#', '#4': 'G#', 'b5': 'Ab', '5': 'A', 'b6': 'Bb', '6': 'B', 'b7': 'C', '7': 'C#' },
    target3: [['Dm', 'F'], ['Bb', 'D'], ['F', 'A'], ['C', 'E']], V: 'A', V7: 'A7', vii: 'C#', hm: 'D harmonic minor' },
  'G':  { deg: { '1': 'G', 'b2': 'Ab', '2': 'A', 'b3': 'Bb', '3': 'B', '#4': 'C#', 'b5': 'Db', '5': 'D', 'b6': 'Eb', '6': 'E', 'b7': 'F', '7': 'F#' },
    target3: [['Gm', 'Bb'], ['Eb', 'G'], ['Bb', 'D'], ['F', 'A']], V: 'D', V7: 'D7', vii: 'F#', hm: 'G harmonic minor' },
  'F#': { deg: { '1': 'F#', 'b2': 'G', '2': 'G#', 'b3': 'A', '3': 'A#', '#4': 'B#', 'b5': 'C', '5': 'C#', 'b6': 'D', '6': 'D#', 'b7': 'E', '7': 'E#' },
    target3: [['F#m', 'A'], ['D', 'F#'], ['A', 'C#'], ['E', 'G#']], V: 'C#', V7: 'C#7', vii: 'E#', hm: 'F# harmonic minor' },
  'Bb': { deg: { '1': 'Bb', 'b2': 'Cb', '2': 'C', 'b3': 'Db', '3': 'D', '#4': 'E', 'b5': 'Fb', '5': 'F', 'b6': 'Gb', '6': 'G', 'b7': 'Ab', '7': 'A' },
    target3: [['Bbm', 'Db'], ['Gb', 'Bb'], ['Db', 'F'], ['Ab', 'C']], V: 'F', V7: 'F7', vii: 'A', hm: 'Bb harmonic minor' },
  'Eb': { deg: { '1': 'Eb', 'b2': 'Fb', '2': 'F', 'b3': 'Gb', '3': 'G', '#4': 'A', 'b5': 'Bbb', '5': 'Bb', 'b6': 'Cb', '6': 'C', 'b7': 'Db', '7': 'D' },
    target3: [['Ebm', 'Gb'], ['Cb', 'Eb'], ['Gb', 'Bb'], ['Db', 'F']], V: 'Bb', V7: 'Bb7', vii: 'D', hm: 'Eb harmonic minor' },
  'G#': { deg: { '1': 'G#', 'b2': 'A', '2': 'A#', 'b3': 'B', '3': 'B#', '#4': 'Cx', 'b5': 'D', '5': 'D#', 'b6': 'E', '6': 'E#', 'b7': 'F#', '7': 'Fx' },
    target3: [['G#m', 'B'], ['E', 'G#'], ['B', 'D#'], ['F#', 'A#']], V: 'D#', V7: 'D#7', vii: 'Fx', hm: 'G# harmonic minor' },
  'F':  { deg: { '1': 'F', 'b2': 'Gb', '2': 'G', 'b3': 'Ab', '3': 'A', '#4': 'B', 'b5': 'Cb', '5': 'C', 'b6': 'Db', '6': 'D', 'b7': 'Eb', '7': 'E' },
    target3: [['Fm', 'Ab'], ['Db', 'F'], ['Ab', 'C'], ['Eb', 'G']], V: 'C', V7: 'C7', vii: 'E', hm: 'F harmonic minor' },
};
// The Improv key list in day order: day of year % 12 (2026-11-08 is day 312 → E minor).
const KEY_ORDER = ['E', 'B', 'C#', 'C', 'A', 'D', 'G', 'F#', 'Bb', 'Eb', 'G#', 'F'];

// Verifier ASCII → screen: ♯ ♭ 𝄪 𝄫 (one sign after the letter; the rest of the word unchanged).
const show = (s) => s.replace(/^([A-G])(bb|b|#|x)?/, (m, l, a) => l + ({ bb: '\u{1D12B}', b: '♭', '#': '♯', x: '\u{1D12A}' }[a] || ''));

// The nine rule fragments that name notes, as the app must show them in the key of `r`.
function expected(r) {
  const k = V[r], d = (x) => show(k.deg[x]), t = k.target3;
  const nb = ' ';
  // Slice 4.10ab (D183): the rules rewritten one sentence per line; the fragments below follow the new texts.
  return {
    '1. One-String Doom': `Find the 1, ♭3, 5 and ♭7 along it (${d('1')},${nb}${d('b3')},${nb}${d('5')},${nb}${d('b7')}).`,
    '1. The Target 3rd': `(i${nb}${show(t[0][0])}${nb}→${nb}${show(t[0][1])}${nb}(♭3), VI${nb}${show(t[1][0])}${nb}→${nb}${show(t[1][1])}${nb}(1), III${nb}${show(t[2][0])}${nb}→${nb}${show(t[2][1])}${nb}(5), VII${nb}${show(t[3][0])}${nb}→${nb}${show(t[3][1])}${nb}(2)).`,
    '3. Arpeggio Outlining': `When the V7 (${show(k.V7)}) hits, you must emphasize the ${d('7')} (7).`,
    '5. The Sludge to Dominant Turn': `On the V7 (${show(k.V7)}), switch to ${show(k.hm)}. Target its raised 7th (${d('7')}, 7).`,
    '1. Desert Rock Dorian': `Focus purely on the Dorian major 6th (${d('6')}, 6).`,
    '2. Death Metal Dominant': `Over the i (${show(t[0][0])}), play natural minor. On the V (${show(k.V)}), play a V7 (${show(k.V7)}) or vii°7 (${show(k.vii)}${nb}dim7) arpeggio. Focus on the sinister drop from ${d('1')} (1) to ${d('7')} (7).`,
    '3. Oppressive Phrygian/Locrian': `Abuse the ♭2 (${d('b2')}), shared by Phrygian and Locrian. Add Locrian's ♭5 (${d('b5')}) for the tritone.`,
    '4. Mixolydian Classic Rock': `mix ${d('3')} (3) and ${d('b3')} (♭3).`,
    '6. Space Rock Lydian': `Target the ♯4 (${d('#4')}) above all.`,
  };
}

test('the spelling module matches the verifier for every degree of the 12 keys', async ({ page }) => {
  await openApp(page);
  const got = await page.evaluate(async (roots) => {
    const s = await import('/js/logic/spell.js?v=1');
    const degs = ['1', 'b2', '2', 'b3', '3', '#4', 'b5', '5', 'b6', '6', 'b7', '7'];
    const out = {};
    for (const r of roots) out[r] = Object.fromEntries(degs.map((d) => [d, s.spellDegree(r, d)]));
    return { out, x: s.noteText('Fx'), bb: s.noteText('Bbb'), sh: s.noteText('C#'), fl: s.noteText('Cb') };
  }, KEY_ORDER);
  for (const r of KEY_ORDER) expect(got.out[r], r).toEqual(V[r].deg);
  expect([got.x, got.bb, got.sh, got.fl]).toEqual(['F\u{1D12A}', 'B\u{1D12B}', 'C♯', 'C♭']);
});

test('every rule shows its notes in the day\'s key, for each of the 12 keys, with no raw placeholder', async ({ page }) => {
  await openApp(page);
  for (let i = 0; i < 12; i++) {
    await page.clock.setFixedTime(new Date(Date.UTC(2026, 10, 8 + i, 12)));
    const res = await page.evaluate(async () => {
      const v = await import('/js/views/improv.js?v=50');
      const g = (await import('/js/data/improv.js?v=8')).IMPROV_GATES;
      const box = document.createElement('div');
      const rules = {};
      let raw = false;
      g.forEach((gate) => gate.exercises.forEach((ex) => {
        box.innerHTML = v.exerciseLines(ex);
        const t = box.querySelector('.ex-line-rule dd').textContent;
        if (/[{}]/.test(t)) raw = true;
        rules[ex.t + '|' + gate.title] = t;
      }));
      return { key: v.improvKeyOfDay().k, rules, raw };
    });
    const root = KEY_ORDER[i];
    expect(res.key, `day ${i}`).toBe(root + ' minor');
    expect(res.raw, root).toBe(false);
    const want = expected(root);
    for (const [title, text] of Object.entries(want)) {
      const got = Object.entries(res.rules).find(([k]) => k.startsWith(title + '|') &&
        (title !== '1. The Target 3rd' || k.includes('Chord Tone')));
      expect(got, title).toBeTruthy();
      expect(got[1], `${root}: ${title}`).toContain(text);
    }
  }
});

test('IMPROVISATION and DAILY show the same rule in today\'s key (C♯ minor), and nothing is written', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1, improvIndex: 1, improvChecks: { g1e0: true } }) });
  await openView(page, 'improv');
  const before = await localSaved(page);
  const want = expected('C#')['1. The Target 3rd'];
  const onPage = page.locator('#panel-improv .improv-ex', { hasText: '1. The Target 3rd' }).locator('.ex-line-rule dd');
  await expect(onPage).toContainText(want);
  await expect(page.locator('#panel-improv .improv-target-help')).toContainText(
    'Notes in the rules are counted from C♯.'); // 4.10ab (D183, point 94)
  // The IV7 of the Mixolydian rule (degree 4, outside the verifier's table), checked by hand for C♯: F♯7.
  await expect(page.locator('#panel-improv')).not.toContainText('example key');
  await openView(page, 'daily');
  // The only Mastered exercise, so Tuesday's Review serves it.
  const item = page.locator('#panel-daily .daily-review-ex');
  await expect(item).toHaveCount(1);
  await expect(item.locator('.daily-review-name')).toContainText('The Target 3rd');
  await item.locator('summary').click();
  await expect(item.locator('.ex-line-rule dd')).toContainText(want);
  await expect(page.locator('#panel-daily')).not.toContainText('{n:');
  expect(await localSaved(page)).toEqual(before);
});

test('DAILY\'s Bonus round (Monday) shows the rule in today\'s key with the new note, and nothing is written', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1, improvIndex: 3, improvChecks: { g3e5: true } }) });
  await openView(page, 'daily');
  await page.locator('#panel-daily [data-action="setday"][data-day="Mon"]').click();
  const before = await localSaved(page);
  await page.locator('#panel-daily .daily-extra > summary').click();
  const tile = page.locator('#panel-daily .dx-ex', { hasText: 'Space Rock Lydian' });
  await expect(tile).toHaveCount(1);
  await tile.locator('.dx-more > summary').click();
  await expect(tile.locator('.daily-review-note')).toHaveText('Notes in the rule are counted from C♯.'); // 4.10ab (D183)
  await expect(tile.locator('.ex-line-rule dd')).toContainText(expected('C#')['6. Space Rock Lydian']);
  await expect(page.locator('#panel-daily')).not.toContainText('{n:');
  expect(await localSaved(page)).toEqual(before);
});
