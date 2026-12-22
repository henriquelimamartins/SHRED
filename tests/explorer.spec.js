// Phase 5, slice 5.3 (D194, D198): Key & Scale Explorer part 1: the page, its address, the chords of a key and triad shapes.
// Expected shapes and chords: tests/support/triad-tables.js, written blind by the music-theory verifier.
const { test, expect } = require('@playwright/test');
const { MUSIC, EXPLORER, PIECES } = require('./support/module-url');
const { openApp, openView, settle, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { TEST_USER, USER_DOC, progressState } = require('./support/fixtures');
const T = require('./support/triad-tables');

const x = (page) => page.locator('#panel-explorer');
const title = (page) => x(page).locator('.pc-title');
const chord = (page, id) => x(page).locator(`[data-ex="chord"][data-v="${id}"]`);
// An address typed by hand, or a link: the page reads it as it is.
async function go(page, query) {
  await page.evaluate((h) => { location.hash = h; }, '#explorer' + (query ? '?' + query : ''));
  await expect(x(page)).toHaveClass(/active/);
  await settle(page);
}
const params = (page) => page.evaluate(() => location.hash.replace('#explorer?', ''));
async function engine(page) {
  await openApp(page);
  await page.evaluate(async (url) => { window.m = await import(url); }, MUSIC);
}

// ---------- Engine (blind tables) ----------
test('close triads: every shape up to fret 24 as the verifier wrote it', async ({ page }) => {
  await engine(page);
  const got = await page.evaluate((rows) => rows.map((r) => window.m.closeShapes(r.root, r.type, r.low, r.tuning)
    .map((s) => s.inversion + ':' + s.frets.filter((f) => f !== null).join('-')).join(' ')), T.TRIADS);
  T.TRIADS.forEach((r, i) => expect(got[i], `${r.root} ${r.type} ${r.low} ${r.tuning}`).toBe(r.shapes));
});

test('close triads on every root, string set and tuning keep the verifier\'s shapes; only Drop D 6-5-4 is a wide stretch', async ({ page }) => {
  await engine(page);
  const bad = await page.evaluate(({ ROWS, COLUMNS }) => {
    const out = [], m = window.m;
    for (const [type, rows] of Object.entries(ROWS)) rows.forEach((row, inv) => row.split('|').forEach((want, col) => {
      const sets = col === 0 ? [[6, 'standard'], [5, 'standard'], [5, 'drop-d']] : col === 1 ? [COLUMNS[1]] : [COLUMNS[col], [COLUMNS[col][0], 'drop-d']];
      for (const [low, tuning] of sets) for (const root of m.ROOTS) {
        const shapes = m.closeShapes(root, type, low, tuning).filter((s) => s.inversion === inv);
        if (!shapes.length) out.push(`${root} ${type} ${low} ${tuning}: none`);
        for (const s of shapes) {
          const [a, b, c] = s.frets.filter((f) => f !== null);
          if (`${b - a},${c - a}` !== want) out.push(`${root} ${type}/${inv} ${low} ${tuning}: ${a}-${b}-${c}`);
          if (s.wide && !(low === 6 && tuning === 'drop-d')) out.push(`${root} ${type} ${low} ${tuning}: wide`);
          // An open string needs no finger, so it never makes a stretch.
          const held = [a, b, c].filter(Boolean); if (s.wide !== Math.max(...held) - Math.min(...held) >= 5) out.push(`${root} ${type} ${low} ${tuning}: ${a}-${b}-${c} stretch`);
          if (Math.max(a, b, c) > 24 || Math.min(a, b, c) < 0) out.push('off the neck');
        }
      }
    }));
    return out;
  }, { ROWS: T.ROWS, COLUMNS: T.COLUMNS });
  expect(bad).toEqual([]);
});

test('chords inside the symmetric scales, on every root, as the verifier listed them', async ({ page }) => {
  await engine(page);
  const got = await page.evaluate((INSIDE) => {
    const m = window.m, bad = [];
    for (const [id, want] of Object.entries(INSIDE)) for (const root of [...m.ROOTS, 'Cb']) for (const size of [3, 4]) {
      const all = m.chordsInside(root, id, size);
      m.scaleNotes(root, id).forEach((n) => {
        const types = all.filter((c) => c.root === n.note).map((c) => c.type).sort().join();
        if (types !== [...want[n.degree][size]].sort().join()) bad.push(`${root} ${id} ${n.degree} ${size}: ${types}`);
      });
    }
    const names = (r, id, type) => m.chordsInside(r, id, 3).filter((c) => c.type === type).map((c) => c.root).join(' ');
    return { bad, wt: names('C', 'whole-tone', 'aug'), hw: [m.chordsInside('D', 'half-whole', 3).length, names('D', 'half-whole', 'maj')], wh: names('A', 'whole-half', 'min') };
  }, T.INSIDE);
  expect(got).toEqual({ bad: [], wt: 'C D E F# G# Bb', hw: [16, 'D E# G# B'], wh: 'B D F G#' });
});

test('pentatonic and blues: the chords of the key that fit; natural minor: the borrowed chords', async ({ page }) => {
  await engine(page);
  const got = await page.evaluate(({ fits, keys }) => {
    const m = window.m;
    return {
      fits: Object.fromEntries(fits.map((k) => { const [r, id] = k.split('|'), all = m.chordsOfKey(r, m.chordScale(id));
        return [k, all.map((c) => c.triad).concat(all.map((c) => c.seventh)).filter((c) => m.fitsScale(c.notes, r, id)).map((c) => c.root + m.CHORD_TYPES[c.type].suffix).sort().join(' ')]; })),
      borrowed: Object.fromEntries(keys.map((r) => [r, m.borrowedChords(r).flatMap((c) => [c.triad, c.seventh]).map((c) => c.notes.join(' '))])),
    };
  }, { fits: Object.keys(T.FITS), keys: Object.keys(T.BORROWED) });
  expect(got.fits).toEqual(Object.fromEntries(Object.entries(T.FITS).map(([k, v]) => [k, v.split(' ').sort().join(' ')])));
  expect(got.borrowed).toEqual(T.BORROWED);
});

// ---------- Opening ----------
test('opens on today\'s key and writes nothing, signed in or out', async ({ page, isMobile }) => {
  const monitor = await openApp(page, { user: TEST_USER, docs: { [`users/${TEST_USER.uid}`]: USER_DOC }, localState: progressState() });
  const before = await localSaved(page), writes = (await cloudWrites(page)).length, keys = await page.evaluate(() => Object.keys(localStorage).sort().join());
  await page.locator(isMobile ? '#panel-home .head-explorer' : '.side-explorer').click();
  await expect(title(page)).toHaveText('C♯ Natural Minor'); // 2026-11-10, the fixed day of the tests
  expect(await params(page)).toBe('root=Cs&scale=natural-minor&tuning=standard&labels=notes');
  await chord(page, 'Fs-min').click();
  await x(page).locator('[data-ex="strings"][data-v="543"]').click();
  await x(page).locator('.kc-maj-0').click();
  await expect(title(page)).toHaveText('C Major');
  await settle(page);
  expect(await localSaved(page)).toEqual(before);
  expect((await cloudWrites(page)).length).toBe(writes);
  expect(await page.evaluate(() => Object.keys(localStorage).sort().join())).toBe(keys);
  expect(monitor.pageErrors).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('another day opens on that day\'s key: no fixed example', async ({ page }) => {
  await openApp(page, { now: '2026-11-12T12:00:00' });
  await go(page, '');
  const want = (await page.locator('#panel-improv .improv-key').textContent()).replace('\u00a0', ' ');
  await expect(x(page).locator('.kc-key.on')).toHaveAttribute('aria-label', want);
  expect(want).not.toBe('C♯ minor');
});

test('ways in: desktop shortcut; phone icon on every page and MORE; no dead buttons on the page', async ({ page, isMobile }) => {
  await openApp(page);
  if (isMobile) {
    for (const view of ['home', 'daily', 'technique', 'improv', 'dojo', 'library', 'setup', 'account']) {
      if (view !== 'home') await openView(page, view);
      const b = page.locator(`#panel-${view} .head-explorer`), r = await b.boundingBox();
      expect(Math.round(Math.min(r.width, r.height)), view).toBeGreaterThanOrEqual(44);
      await expect(b).toHaveAttribute('aria-label', 'Key & Scale Explorer');
      expect(await page.locator(`#panel-${view}`).evaluate((p) => p.scrollWidth <= p.clientWidth), view).toBe(true);
    }
    await openView(page, 'explorer');
    await expect(page.locator('#botnav [data-action="more"]')).toHaveClass(/active/);
    await expect(x(page).locator('.head-explorer')).toHaveCount(0);
  } else {
    await expect(page.locator('.head-explorer:visible')).toHaveCount(0);
    await page.locator('.side-explorer').click();
    await expect(page.locator('.side-explorer')).toHaveAttribute('aria-current', 'page');
  }
  await expect(x(page)).toHaveClass(/active/);
  for (const word of ['CAGED', '3NPS', 'Drone', 'Play', 'Learn', 'Practice', 'Phase 6']) await expect(x(page).getByText(word, { exact: false })).toHaveCount(0);
});

test('without the BHGS pack the Explorer has its own place in the phone bar', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone bar');
  await openApp(page, { bhgsPack: false });
  await page.locator('#botnav [data-view="explorer"]').click();
  await expect(x(page)).toHaveClass(/active/);
  await expect(page.locator('#botnav [data-view="explorer"]')).toHaveClass(/active/);
  await expect(page.locator('#botnav [data-action="more"]')).not.toHaveClass(/active/);
});

test('"Open in Explorer": HOME, IMPROVISATION, an exercise with a scale, and DAILY on the key on screen', async ({ page, isMobile }) => {
  await openApp(page, { localState: progressState({ improvIndex: 3 }) });
  const home = page.locator('#panel-home .home-key');
  await home.locator('.kc-maj-11').click();
  await home.locator('.xp-link').click();
  await expect(title(page)).toHaveText('F Major');
  await openView(page, 'improv');
  await page.locator('#panel-improv .improv-target .xp-link').click();
  await expect(title(page)).toHaveText('C♯ Natural Minor');
  await openView(page, 'improv');
  const line = page.locator('#panel-improv .ex-line-scale dd').first(), name = (await line.textContent()).trim().replace('\u00a0', ' ');
  await page.locator('#panel-improv .improv-ex .xp-link').first().click();
  expect((await title(page).textContent()).toLowerCase()).toBe(name.toLowerCase());
  if (isMobile) return; // the KEY card of DAILY is on the desktop only
  await openView(page, 'daily');
  await page.locator('#panel-daily .kc-min-0').click();
  await page.locator('#panel-daily .daily-key-card .xp-link').click();
  await expect(title(page)).toHaveText('A Natural Minor');
});

test('every scale named by an exercise is one of the Explorer\'s', async ({ page }) => {
  await openApp(page);
  const missing = await page.evaluate(async (url) => {
    const m = await import(url), src = await (await fetch('/js/data/improv.js')).text();
    return [...src.matchAll(/\bscale: "([^"]+)"/g)].map((r) => r[1]).filter((n) => !m.SCALES.some((s) => s.name.toLowerCase() === n.toLowerCase()));
  }, MUSIC);
  expect(missing).toEqual([]);
});

// ---------- The page address ----------
test('reload brings the choice back; Back returns to the key before, then to the page before', async ({ page }) => {
  await openApp(page);
  await openView(page, 'dojo');
  await page.locator('.side-explorer:visible, #panel-dojo .head-explorer:visible').click();
  await x(page).locator('.kc-maj-9').click(); // E♭ major
  await chord(page, 'Ab-maj').click();
  await x(page).locator('[data-ex="strings"][data-v="432"]').click();
  await x(page).locator('.pc-mode', { hasText: 'Dorian' }).click();
  await expect(title(page)).toHaveText('F Dorian');
  await page.goBack();
  await expect(title(page)).toHaveText('E♭ Major');
  await expect(chord(page, 'Ab-maj')).toHaveAttribute('aria-pressed', 'true');
  expect(await params(page)).toBe('root=Eb&scale=major&tuning=standard&labels=notes&chord=Ab-maj&strings=432');
  await page.reload();
  await expect(title(page)).toHaveText('E♭ Major');
  await expect(x(page).locator('[data-ex="strings"][data-v="432"]')).toHaveAttribute('aria-pressed', 'true');
  await page.goBack();
  await expect(title(page)).toHaveText('C♯ Natural Minor');
  await page.goBack();
  await expect(page.locator('#panel-dojo')).toHaveClass(/active/);
  expect(await page.evaluate(() => location.hash)).toBe('');
  await page.goForward();
  await expect(title(page)).toHaveText('C♯ Natural Minor');
});

test('a short or partly wrong address is written out in full, so Back finds that key again; typed over a page, Back returns to it', async ({ page }) => {
  await openApp(page);
  await openView(page, 'daily');
  for (const [q, key] of [['', 'C♯ Natural Minor'], ['root=A', 'A Natural Minor'], ['root=H&scale=dorian', 'A Dorian']]) {
    await go(page, q);
    expect(await params(page)).toMatch(/^root=\w+&scale=[a-z-]+&tuning=standard&labels=notes$/);
    await x(page).locator('.kc-maj-0').click();
    await expect(title(page)).toHaveText('C Major');
    await page.goBack();
    await expect(title(page)).toHaveText(key);
  }
  await page.goBack(); await page.goBack(); await page.goBack();
  await expect(page.locator('#panel-daily')).toHaveClass(/active/);
});

test('phone: a redraw keeps the open sheet, Back closes it and gives the page back', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone sheet');
  await openApp(page);
  await go(page, 'root=A&scale=major');
  await go(page, 'root=B&scale=major');
  await x(page).locator('[data-ex="pop"][data-v="scale"]').click();
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await expect(page.locator('#explorer-layer .xp-sheet')).toBeVisible();
  await expect(page.locator('.main-area')).toHaveAttribute('inert', '');
  await page.goBack();
  await expect(page.locator('#explorer-layer')).toBeHidden();
  await expect(page.locator('.main-area')).not.toHaveAttribute('inert', '');
  await expect(title(page)).toHaveText('A Major');
});

test('the chosen chord and shape are read aloud from one lasting line; DAILY\'s exercises get no link', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=A&scale=major');
  const line = page.locator('#root > [role="status"]');
  await line.evaluate((e) => { e.dataset.same = '1'; });
  await chord(page, 'E-maj').click();
  await expect(line).toHaveText('E (V) E – G♯ – B');
  await x(page).locator('[data-ex="strings"][data-v="321"]').click();
  await expect(line).toHaveText(/^.* · 1 of \d.*in the chord: /);
  await expect(line).toHaveAttribute('data-same', '1');
  await expect(page.locator('#panel-daily .ex-lines .xp-link, #panel-daily .daily-review-body .xp-link')).toHaveCount(0);
});

test('leaving clears the address; coming back finds the last choice', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=Gs&scale=phrygian&tuning=drop-d&labels=degrees');
  await openView(page, 'daily');
  expect(await page.evaluate(() => location.hash)).toBe('');
  await page.locator('.side-explorer:visible, #panel-daily .head-explorer:visible').click();
  await expect(title(page)).toHaveText('G♯ Phrygian');
  expect(await params(page)).toBe('root=Gs&scale=phrygian&tuning=drop-d&labels=degrees');
});

test('an address with anything not on the lists is ignored and never written on the page', async ({ page }) => {
  const monitor = await openApp(page);
  const evil = encodeURIComponent('"><img src=x onerror=window.__bad=1>');
  for (const q of [`root=${evil}&scale=${evil}&tuning=${evil}&labels=${evil}&chord=${evil}&strings=${evil}`, 'root=H&scale=toString&tuning=constructor&labels=__proto__&chord=C-maj&strings=toString', '%E0%A4%A', 'root=&root=&&&=']) {
    await go(page, q);
    await expect(title(page)).toHaveText('C♯ Natural Minor');
    expect(await x(page).innerHTML()).not.toMatch(/onerror|__proto__|constructor|toString/);
  }
  // A chord of another key and strings without a triad are left out.
  await go(page, 'root=C&scale=major&chord=Fs-maj&strings=654');
  await expect(x(page).locator('[data-ex="chord"][aria-pressed="true"]')).toHaveCount(0);
  await go(page, 'root=C&scale=major&chord=C-maj7&strings=654');
  await expect(x(page).locator('.xp-shapes')).toHaveCount(0);
  expect(await page.evaluate(() => window.__bad)).toBeUndefined();
  expect(monitor.pageErrors).toEqual([]);
});

// ---------- Key ----------
test('"Back to": kept through related keys and modes, gone when the key is chosen another way', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=A&scale=major');
  const back = x(page).locator('[data-ex="back"]');
  await expect(back).toHaveCount(0);
  await x(page).locator('.pc-mode', { hasText: 'Dorian' }).click();
  await x(page).getByRole('button', { name: 'D Lydian' }).click();
  await expect(title(page)).toHaveText('D Lydian');
  await expect(back).toHaveText('↩ Back to A major');
  await back.click();
  await expect(title(page)).toHaveText('A Major');
  await expect(back).toHaveCount(0);
  await x(page).locator('.pc-mode', { hasText: 'Dorian' }).click();
  await x(page).locator('.kc-maj-0').click();
  await expect(back).toHaveCount(0);
});

test('the "Sound" line names the note in the key, for every scale on every root', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=Bb&scale=mixolydian');
  const sound = x(page).locator('.pc-rows dt', { hasText: 'Sound' }).locator('+ dd');
  await expect(sound).toHaveText('Major with a ♭7 (A♭)');
  await go(page, 'root=E&scale=ultralocrian');
  await expect(sound).toHaveText('Locrian with a ♭4 (A♭) and a 𝄫7 (D♭); its home seventh chord is diminished 7');
  // Every other line: no hole, and each note in brackets is the note of the degree written before it.
  const bad = await page.evaluate(async ([music, pieces]) => {
    const m = await import(music), p = await import(pieces), out = [], d = document.createElement('div');
    for (const s of m.SCALES) for (const root of [...m.ROOTS, 'Cb']) {
      d.innerHTML = p.keyCard({ root, scale: s.id });
      const text = [...d.querySelectorAll('dt')].find((t) => t.textContent === 'Sound').nextElementSibling.textContent;
      if (!text || /[{}]|undefined/.test(text)) out.push(`${root} ${s.id}: ${text}`);
      for (const [, degree, note] of text.matchAll(/(\S+) \(([^)]+)\)/g)) {
        const n = m.scaleNotes(root, s.id).find((x) => p.degreeText(x.degree) === degree);
        if (!n || m.noteText(n.note) !== note) out.push(`${root} ${s.id}: ${degree} ${note}`);
      }
    }
    return out;
  }, [MUSIC, PIECES]);
  expect(bad).toEqual([]);
});

test('scale picker: groups, search with other names, formula or steps', async ({ page, isMobile }) => {
  await openApp(page);
  await go(page, 'root=F&scale=major');
  await x(page).locator('[data-ex="pop"][data-v="scale"]').click();
  const pop = page.locator(isMobile ? '#explorer-layer .xp-sheet' : '#panel-explorer .xp-pop'), rows = pop.locator('.xp-row-name b');
  await expect(rows).toHaveCount(isMobile ? 2 : 29); // the phone folds the groups
  if (isMobile) {
    await pop.getByRole('button', { name: /Greek Modes/ }).click();
    await expect(rows).toHaveCount(9);
    await expect(page.locator('.main-area')).toHaveAttribute('inert', '');
  }
  const box = pop.locator('input');
  for (const [q, names] of [['super locrian', ['Ultralocrian', 'Altered']], ['dorian b2', ['Dorian ♭2']], ['Dorian flat 2', ['Dorian ♭2']], ['octatonic', ['Diminished (Half–Whole)', 'Diminished (Whole–Half)']],
    ['lydian', ['Lydian', 'Lydian ♯2', 'Lydian Augmented', 'Lydian Dominant']], ['jazz', ['Melodic Minor']], ['zzz<b>', []]]) {
    await box.fill(q);
    await expect(rows).toHaveText(names);
    await expect(box).toBeFocused();
  }
  await expect(pop).toContainText('No scale with that name.');
  await box.fill('jazz');
  await pop.getByRole('button', { name: 'Steps' }).click();
  await expect(pop.locator('.xp-row-formula')).toHaveText('W H W W W W H');
  await pop.locator('.xp-row').click();
  await expect(pop).toHaveCount(0);
  await expect(title(page)).toHaveText('F Melodic Minor');
  await expect(page.locator('.main-area')).not.toHaveAttribute('inert', '');
  await expect(x(page).locator('[data-ex="pop"][data-v="scale"]')).toBeFocused();
});

test('root picker keeps the scale; Escape closes; the phone View sheet sets tuning and labels', async ({ page, isMobile }) => {
  await openApp(page);
  await go(page, 'root=F&scale=dorian');
  await x(page).locator('[data-ex="pop"][data-v="root"]').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.xp-roots')).toHaveCount(0);
  await x(page).locator('[data-ex="pop"][data-v="root"]').click();
  await page.locator('.xp-roots').getByRole('button', { name: 'E♭', exact: true }).click();
  await expect(title(page)).toHaveText('E♭ Dorian');
  const box = isMobile ? page.locator('#explorer-layer') : x(page);
  if (isMobile) await x(page).locator('[data-ex="pop"][data-v="view"]').click();
  await box.locator('[data-ex="tuning"][data-v="drop-d"]').click();
  await box.locator('[data-ex="labels"][data-v="degrees"]').click();
  if (isMobile) await box.getByRole('button', { name: 'Close' }).click();
  await expect(x(page).locator('.pc-neck')).toHaveAttribute('data-tuning', 'drop-d');
  await expect(x(page).locator('.pc-dot.is-root').first()).toHaveText('1');
});

// ---------- Chords ----------
test('function in keys with its reason, colour notes in modes, borrowed chords, marks in pentatonics, lists in symmetric scales', async ({ page }) => {
  await openApp(page);
  const tags = () => x(page).locator('.xp-chord .xp-tag').evaluateAll((t) => t.map((n) => n.textContent.trim()).join(' '));
  await go(page, 'root=B&scale=harmonic-minor');
  expect(await tags()).toBe('T PD D* PD D PD* D');
  await chord(page, 'D-aug').click();
  await expect(x(page).locator('.xp-said')).toHaveText('D+ (♭III+) D – F♯ – A♯. Shares two notes with i and two with V. It holds the leading tone, so it often acts like a dominant.');
  await go(page, 'root=F&scale=natural-minor');
  await expect(x(page).locator('.xp-borrowed .xp-chip b')).toHaveText(['C', 'E°']);
  await x(page).locator('[data-ex="size"][data-v="4"]').click();
  await expect(x(page).locator('.xp-borrowed .xp-chip b')).toHaveText(['C7', 'E°7']);
  await go(page, 'root=G&scale=mixolydian&chord=G-7');
  expect((await tags()).split(' ').filter((t) => t !== '♭7')).toEqual(['', '', '']); // I7, iii, v and ♭VII hold it
  await expect(x(page).locator('.xp-chords-card')).toContainText('colour note (♭7)');
  await go(page, 'root=E&scale=blues');
  await expect(x(page).locator('.xp-chord.fits b')).toHaveText(['Em7']); // sevenths are still chosen
  await x(page).locator('[data-ex="size"][data-v="3"]').click();
  await expect(x(page).locator('.xp-chord.fits b')).toHaveText(['Em', 'G']);
  await go(page, 'root=C&scale=whole-tone');
  await expect(x(page).locator('.xp-chip b')).toHaveText(['C+', 'D+', 'E+', 'F♯+', 'G♯+', 'B♭+']);
  await expect(x(page).locator('.pc-legend').first()).toHaveText('This scale belongs to no key on the circle.');
});

test('a chord stays on its step when the size changes: Bm becomes Bm7, on the whole neck', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=A&scale=major&chord=B-min&strings=654');
  await x(page).locator('[data-ex="size"][data-v="4"]').click();
  await expect(chord(page, 'B-m7')).toHaveAttribute('aria-pressed', 'true');
  await expect(x(page).locator('.xp-shapes')).toHaveCount(0);
  await x(page).locator('[data-ex="clear"]').click();
  await expect(x(page).locator('.xp-shapes, [data-ex="clear"]')).toHaveCount(0);
  await expect(x(page).locator('.pc-dot.is-chord')).toHaveCount(0);
});

test('triad shapes: Lower and Higher walk every inversion, written out; roots outside are faint with a red ring', async ({ page, isMobile }) => {
  await openApp(page);
  await go(page, 'root=Fs&scale=natural-minor&chord=B-min&strings=543');
  const said = x(page).locator('.xp-shape'), lower = x(page).locator('[data-ex="step"][data-v="-1"]'), higher = x(page).locator('[data-ex="step"][data-v="1"]');
  await expect(said).toHaveText(/1st inversion · 1 of 5.*Frets 5 – 4 – 4.*D – F♯ – B · in the chord: ♭3 – 5 – 1/);
  await expect(lower).toBeDisabled();
  // The key's root is in this shape: solid red; the other places of it are faint with a ring; the chord's notes are light.
  await expect(x(page).locator('.pc-dot.is-root')).toHaveCount(1);
  await expect(x(page).locator('.pc-dot.is-chord')).toHaveText(['D', 'B']);
  expect(await x(page).locator('.pc-dot.is-far-root').count()).toBeGreaterThan(3);
  await higher.click();
  await expect(said).toContainText('2nd inversion · 2 of 5');
  await higher.click();
  await expect(said).toContainText('Frets 14 – 12 – 11');
  if (isMobile) await expect(x(page).locator('.xp-neck-card .xp-sub')).toContainText('frets 7–18'); // it crosses fret 12
  await expect(x(page).locator('.pc-dot.is-chord, .pc-dot.is-root')).toHaveCount(3);
  await higher.click(); await higher.click();
  if (isMobile) await expect(x(page).locator('.xp-neck-card .xp-sub')).toContainText('frets 13–24');
  await expect(higher).toBeDisabled();
  await expect(lower).toBeFocused(); // the focus never falls off the page
});

test('Drop D, strings 6-5-4: a wide stretch says so', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=G&scale=major&tuning=drop-d&chord=D-maj&strings=654');
  const higher = x(page).locator('[data-ex="step"][data-v="1"]');
  await higher.click(); await higher.click();
  await expect(x(page).locator('.xp-shape')).toContainText('Root position · 3 of 6 · wide stretch');
});

test('every scale draws the whole page with each of its triads as a shape, on roots spread over all 18, in both tunings', async ({ page, isMobile }) => {
  test.skip(isMobile, 'same code on both; the drawing is checked once');
  test.setTimeout(120000);
  await openApp(page);
  await go(page, '');
  const bad = await page.evaluate(async ([url, view]) => {
    const m = await import(url), v = await import(view), out = [], panel = document.getElementById('panel-explorer');
    const set = (h) => { v.readExplorerAddress(h, null); v.drawExplorer(); };
    const roots = [...m.ROOTS, 'Cb'];
    m.SCALES.forEach((s, i) => { for (const r of [0, 5, 11]) {
      const root = roots[(i + r) % 18], base = `#explorer?root=${root.replace('#', 's')}&scale=${s.id}&tuning=${r === 5 ? 'drop-d' : 'standard'}&labels=notes`;
      set(base);
      const ids = [...panel.querySelectorAll('[data-ex="chord"]')].map((b) => b.dataset.v), own = [...panel.querySelectorAll('.pc-note b')].map((b) => b.textContent);
      if (!ids.length) out.push(base + ' no chords');
      ids.forEach((id, k) => {
        set(`${base}&chord=${id}&strings=${['654', '543', '432', '321'][k % 4]}`);
        const lit = panel.querySelectorAll('.pc-dot.is-chord, .pc-dot.is-root').length;
        if (lit !== 3 || !panel.querySelector('.xp-shape')) out.push(`${base} ${id}: ${lit}`);
        if (/undefined|NaN|null/.test(panel.innerHTML)) out.push(`${base} ${id}: hole`);
      });
      if (own.length !== s.formula.length) out.push(base + ' notes');
    } });
    if (document.querySelector('.render-error')) out.push('render error');
    return out;
  }, [MUSIC, EXPLORER]);
  expect(bad).toEqual([]);
});

// ---------- Sizes ----------
test('phone: standing neck, circle as wide as its card, 44 px places, the bar stays on top, nothing scrolls sideways', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page);
  for (const width of [375, 390, 412]) {
    await page.setViewportSize({ width, height: 800 });
    await go(page, `root=Ab&scale=major&chord=Ab-maj&strings=321&labels=${width === 390 ? 'degrees' : 'notes'}`);
    const small = await x(page).evaluate((p) => {
      const out = [];
      if (p.scrollWidth > p.clientWidth) out.push('sideways');
      p.querySelectorAll('.xp-choice button, .xp-chord, .xp-seg-opt, .xp-btn').forEach((b) => { const r = b.getBoundingClientRect(); if (r.width && Math.min(r.width, r.height) < 43.5) out.push(`${b.dataset.ex} ${b.dataset.v}: ${r.width.toFixed(1)} x ${r.height.toFixed(1)}`); });
      return out;
    });
    expect(small, String(width)).toEqual([]);
    const c = await x(page).locator('.kc-discs').boundingBox(), k = await x(page).locator('.kc-min-0').boundingBox();
    expect(c.width).toBeGreaterThan(Math.min(340, width - 70) - 1);
    expect(c.width).toBeLessThanOrEqual(341);
    expect(k.width).toBeGreaterThanOrEqual(width === 375 ? 42 : 43.5);
  }
  await expect(x(page).locator('.pc-neck-tall')).toBeVisible();
  await x(page).evaluate((p) => { p.scrollTop = 900; });
  const bar = await x(page).locator('.xp-choice').boundingBox();
  expect(bar.y).toBeGreaterThanOrEqual(0);
  expect(bar.y).toBeLessThan(20);
});

test('desktop: 24 frets where they fit, half at full size where not, standing when narrower; circle 340 px, HOME 280 px', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await openApp(page);
  expect((await page.locator('#panel-home .kc-home').boundingBox()).width).toBe(280);
  await go(page, 'root=D&scale=dorian');
  expect((await x(page).locator('.kc-discs').boundingBox()).width).toBeGreaterThan(320);
  await expect(x(page).locator('.pc-neck')).toHaveAttribute('aria-label', /frets 0 to 24/);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(x(page).locator('.pc-neck-big')).toHaveAttribute('aria-label', /frets 0 to 12/);
  // Two neighbouring fret numbers are one place apart.
  const nums = await x(page).locator('.pc-num').evaluateAll((n) => n.slice(0, 2).map((t) => t.getBoundingClientRect().x + t.getBoundingClientRect().width / 2));
  expect(nums[1] - nums[0]).toBeGreaterThanOrEqual(44);
  await x(page).locator('[data-ex="half"][data-v="1"]').click();
  await expect(x(page).locator('.pc-neck-big')).toHaveAttribute('aria-label', /frets 13 to 24/);
  // Changed while another page is open, then widened again: the neck follows.
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(x(page).locator('.pc-neck')).toHaveAttribute('aria-label', /frets 0 to 24/);
  await openView(page, 'daily');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.locator('.side-explorer').click();
  await expect(x(page).locator('.pc-neck-big')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(x(page).locator('.pc-neck')).toHaveAttribute('aria-label', /frets 0 to 24/);
  await page.setViewportSize({ width: 844, height: 390 }); // a phone held sideways
  await expect(x(page).locator('.pc-neck-tall')).toBeVisible();
  expect(await x(page).evaluate((p) => p.scrollWidth <= p.clientWidth)).toBe(true);
});
