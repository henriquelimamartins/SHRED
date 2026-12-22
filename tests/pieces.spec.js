// Phase 5, slice 5.2 (D194 d, D197): the reusable music pieces (fretboard, circle of fifths, key card, chord box) in Show
// and Ask, seen on pieces.html. Expected notes and frets: tests/support/neck-tables.js, written blind by the verifier.
const { test, expect } = require('@playwright/test');
const { MUSIC, PIECES } = require('./support/module-url');
const { OPEN, NECK, CHORD_ON_NECK, SHAPES, WRONG_SHAPE, CIRCLE, KEY_CARD, MODES } = require('./support/neck-tables');

// The page with outside requests blocked (web fonts); records errors and policy violations.
async function openPieces(page) {
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => (window.__csp = window.__csp || []).push(e.violatedDirective)));
  await page.route((u) => u.hostname !== '127.0.0.1' && u.hostname !== 'localhost', (r) => r.abort());
  await page.goto('/pieces.html');
  await expect(page.locator('h1')).toHaveText('Music pieces');
  await page.evaluate(async ([music, pieces]) => {
    window.m = await import(music);
    window.p = await import(pieces);
    window.show = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
  }, [MUSIC, PIECES]);
  return problems;
}
const set = (page, id, value) => page.locator(`[data-set="${id}"]`).selectOption(value);
const part = (page, name) => page.locator(`[data-part="${name}"]`);

// ---------- Notes and frets (blind tables) ----------
test('every scale note falls on the frets the verifier wrote, in Standard and Drop D', async ({ page }) => {
  await openPieces(page);
  expect(await page.evaluate(() => Object.fromEntries(Object.entries(window.m.TUNINGS).map(([k, t]) => [k, t.pitch])))).toEqual(OPEN);
  const got = await page.evaluate((rows) => rows.map((r) => {
    const all = window.m.onNeck(window.m.scaleNotes(r.root, r.scale), r.tuning, r.from, r.to);
    return [6, 5, 4, 3, 2, 1].map((s) => all.filter((n) => n.string === s).map((n) => `${n.fret}:${n.note}:${n.degree}`));
  }), NECK);
  NECK.forEach((r, i) => expect(got[i], `${r.root} ${r.scale} ${r.tuning}`).toEqual(r.strings));
});

test('a borrowed chord on the neck: C♯7 in F♯ minor, with its E♯', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate((r) => {
    const c = window.m.borrowedChords(r.key)[0].seventh, notes = c.notes.map((note, i) => ({ note, degree: c.degrees[i] }));
    const all = window.m.onNeck(notes, r.tuning, r.from, r.to);
    return [6, 5, 4, 3, 2, 1].map((s) => all.filter((n) => n.string === s).map((n) => `${n.fret}:${n.note}:${n.degree}`));
  }, CHORD_ON_NECK);
  expect(got).toEqual(CHORD_ON_NECK.strings);
});

test('chord shapes: notes, degrees and lowest note; a fret outside the chord is refused', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate((rows) => rows.map((r) => {
    const n = window.m.shapeNotes(r.root, r.type, r.frets, r.tuning);
    return { notes: n.map((x) => x && x.note), degrees: n.map((x) => x && x.degree), bass: n.filter((x) => x && x.bass).map((x) => x.note).join() };
  }), SHAPES);
  SHAPES.forEach((r, i) => expect(got[i], `${r.root} ${r.type} ${r.tuning}`).toEqual({ notes: r.notes, degrees: r.degrees, bass: r.bass }));
  const error = await page.evaluate((r) => { try { window.m.shapeNotes(r.root, r.type, r.frets, r.tuning); return ''; } catch (e) { return e.message; } }, WRONG_SHAPE);
  expect(error).toContain('string 6, fret 0');
});

test('circle marks: key, relative, neighbours; a mode lights its parent and marks its root', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate((rows) => rows.map(([root, scale]) => {
    const d = window.show(window.p.circleOfFifths({ root, scale })), t = (c) => [...d.querySelectorAll('.kc-key.' + c)].map((b) => b.textContent);
    return { on: t('on'), rel: t('rel'), near: t('near').sort(), root: t('root') };
  }), CIRCLE);
  const signs = (s) => s.replace('#', '♯').replace(/^([A-G])b/, '$1♭'), list = (x) => (x ? [signs(x)] : []);
  CIRCLE.forEach(([root, scale, lit, rel, near, mark], i) =>
    expect(got[i], `${root} ${scale}`).toEqual({ on: list(lit), rel: list(rel), near: near.map(signs).sort(), root: list(mark) }));
});

test('key card: steps, signature, related keys and modes as the verifier wrote them', async ({ page }) => {
  await openPieces(page);
  const read = (rows) => page.evaluate((rows) => rows.map((r) => {
    const d = window.show(window.p.keyCard({ root: r.root, scale: r.scale })), out = { sub: d.querySelector('.pc-sub').textContent };
    d.querySelectorAll('dt').forEach((t) => { out[t.textContent] = t.nextElementSibling.textContent; });
    out.modes = [...d.querySelectorAll('.pc-mode')].map((b) => b.children[0].textContent + ' ' + b.children[1].textContent);
    return out;
  }), rows);
  const got = await read(KEY_CARD);
  KEY_CARD.forEach(({ root, scale, steps, signature, ...rest }, i) =>
    expect(got[i], `${root} ${scale}`).toMatchObject({ Steps: steps, Signature: signature, ...rest }));
  (await read(MODES)).forEach((g, i) => expect(g.modes).toEqual(MODES[i].modes));
});

test('every scale on every root draws in both tunings, and spells the neck as the key card does', async ({ page }) => {
  await openPieces(page);
  const bad = await page.evaluate(() => {
    const out = [];
    for (const root of [...window.m.ROOTS, ...window.m.CIRCLE_ONLY_ROOTS]) for (const s of window.m.SCALES) {
      try {
        const notes = window.m.scaleNotes(root, s.id);
        const card = window.show(window.p.keyCard({ root, scale: s.id }) + window.p.circleOfFifths({ root, scale: s.id }) + window.p.circleLegend(root, s.id));
        const names = [...card.querySelectorAll('.pc-note b')].map((b) => b.textContent).sort().join();
        for (const tuning of ['standard', 'drop-d']) {
          const neck = window.show(window.p.fretboard({ tuning, notes }));
          if ([...new Set([...neck.querySelectorAll('.pc-dot text')].map((t) => t.textContent))].sort().join() !== names) out.push(`${root} ${s.id} ${tuning}`);
        }
        if (/undefined|NaN/.test(card.innerHTML)) out.push(`${root} ${s.id}: hole`);
      } catch (e) { out.push(`${root} ${s.id}: ${e.message}`); }
    }
    return out;
  });
  expect(bad).toEqual([]);
});

// ---------- Show ----------
// D198 point 8 (changed on purpose): outside a chosen shape or position the root is faint with a red ring, no longer solid.
test('"Quiet fills": root red, outside a position faint with a ring; chord notes light, the rest faint; labels change', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate(() => {
    const m = window.m, notes = m.scaleNotes('F#', 'natural-minor'), c = m.borrowedChords('F#')[0].seventh;
    const chord = c.notes.map((note, i) => ({ note, degree: c.degrees[i] }));
    const names = (o) => { const d = window.show(window.p.fretboard({ notes, ...o })), r = {};
      d.querySelectorAll('.pc-dot').forEach((g) => { const k = g.classList[1]; (r[k] = r[k] || new Set()).add(g.textContent); });
      return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, [...v].sort()])); };
    return { plain: names({}), chord: names({ chord }), position: names({ to: 9, position: m.onNeck(notes, 'standard', 2, 4) }),
      shape: names({ chord, position: [{ string: 5, fret: 8 }, { string: 4, fret: 6 }, { string: 3, fret: 6 }] }), degrees: names({ labels: 'degrees' }), intervals: names({ labels: 'intervals' }) };
  });
  expect(got.plain).toEqual({ 'is-root': ['F♯'], 'is-scale': ['A', 'B', 'C♯', 'D', 'E', 'G♯'] });
  expect(got.chord).toEqual({ 'is-root': ['F♯'], 'is-chord': ['B', 'C♯', 'E♯', 'G♯'], 'is-faint': ['A', 'D', 'E'] });
  expect(got.position['is-faint']).toEqual(['A', 'B', 'C♯', 'D', 'E', 'G♯']);
  expect([got.position['is-root'], got.position['is-far-root']]).toEqual([['F♯'], ['F♯']]);
  expect(got.shape).toEqual({ 'is-chord': ['C♯', 'E♯', 'G♯'], 'is-far-root': ['F♯'], 'is-faint': ['A', 'B', 'C♯', 'D', 'E', 'E♯', 'G♯'] });
  expect(got.degrees['is-scale']).toEqual(['2', '4', '5', '♭3', '♭6', '♭7'].sort());
  expect(got.intervals['is-scale']).toEqual(['M2', 'P4', 'P5', 'm3', 'm6', 'm7'].sort());
});

test('the neck lies flat on the desktop (0–24) and stands on the phone (0–12, 13–24); nothing scrolls sideways', async ({ page }, info) => {
  const problems = await openPieces(page), mobile = info.project.name === 'mobile';
  await expect(part(page, 'neck').locator(mobile ? '.pc-neck-tall' : '.pc-neck-flat')).toBeVisible();
  await expect(part(page, 'neck').locator('svg')).toHaveAttribute('aria-label', mobile ? /frets 0 to 12/ : /frets 0 to 24/);
  if (mobile) {
    await page.locator('[data-act="half"]').click();
    await expect(part(page, 'neck').locator('svg')).toHaveAttribute('aria-label', /frets 13 to 24/);
    await expect(part(page, 'neck').locator('.pc-nut')).toHaveCount(0);
  }
  expect(await page.locator('#pieces').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  expect(problems).toEqual([]);
  expect(await page.evaluate(() => window.__csp || [])).toEqual([]);
});

test('tapping a key on the circle or a mode on the card changes the root', async ({ page }) => {
  await openPieces(page);
  await part(page, 'circle').getByRole('button', { name: 'E major' }).click();
  await expect(part(page, 'card').locator('.pc-title')).toHaveText('E Major');
  await part(page, 'card').locator('.pc-mode', { hasText: 'Phrygian' }).click();
  await expect(part(page, 'card').locator('.pc-title')).toHaveText('G♯ Phrygian');
  await expect(part(page, 'circle').locator('.kc-key.on')).toHaveText('E');
  await expect(part(page, 'circle').locator('.kc-key.root')).toHaveText('G♯m');
});

test('chord box: ×, o, lowest note ringed, first fret at the side, low D in Drop D', async ({ page }) => {
  await openPieces(page);
  const read = (o) => page.evaluate((o) => { const d = window.show(window.p.chordBox(o));
    return { open: [...d.querySelectorAll('.pc-open')].map((t) => t.textContent).join(''), dots: [...d.querySelectorAll('.pc-dot')].map((t) => t.textContent), bass: d.querySelectorAll('.pc-bass').length,
      names: [...d.querySelectorAll('.pc-name')].map((t) => t.textContent).join(''), at: [...d.querySelectorAll('.pc-num')].map((t) => t.textContent).join(), caption: d.querySelector('figcaption').textContent }; }, o);
  expect(await read({ root: 'A', type: 'min', frets: [null, 0, 2, 2, 1, 0] })).toEqual({ open: '×oo', dots: ['E', 'A', 'C'], bass: 1, names: 'EADGBe', at: '', caption: 'Low to high: A – E – A – C – E' });
  expect(await read({ root: 'E', type: 'm7b5', frets: [null, 7, 8, 7, 8, null], labels: 'degrees', tuning: 'drop-d' })).toEqual({ open: '××', dots: ['1', '♭5', '♭7', '♭3'], bass: 1, names: 'DADGBe', at: '7fr', caption: 'Low to high: 1 – ♭5 – ♭7 – ♭3' });
  // An open bass that is not the root is ringed too; a shape with open strings starts at the nut up to fret 5.
  expect(await read({ root: 'C', type: 'maj', frets: [0, 3, 2, 0, 1, 0] })).toMatchObject({ open: 'ooo', bass: 1, at: '' });
  expect(await read({ root: 'G', type: 'maj', frets: [5, null, 0, 0, 3, 3], tuning: 'drop-d' })).toMatchObject({ open: '×oo', at: '' });
});

// ---------- Ask ----------
test('Ask gives nothing away: no note names on screen or read aloud', async ({ page }) => {
  await openPieces(page);
  const leaks = await page.evaluate(() => {
    const p = window.p, all = { neck: p.fretboard({ mode: 'ask', notes: window.m.scaleNotes('A', 'major') }), circle: p.circleOfFifths({ mode: 'ask' }), card: p.keyCard({ mode: 'ask', root: 'Eb', scale: 'dorian', blank: 'notes' }), box: p.chordBox({ mode: 'ask' }) };
    const out = {};
    for (const [k, html] of Object.entries(all)) out[k] = [...window.show(html).querySelectorAll('[data-tap]')].filter((e) => /\b[A-G](?![a-z])/.test(e.textContent + ' ' + e.getAttribute('aria-label'))).length;
    out.degrees = [...window.show(p.keyCard({ mode: 'ask', root: 'Eb', scale: 'dorian', blank: 'degrees' })).querySelectorAll('[data-tap]')].map((e) => e.getAttribute('aria-label')).join();
    // The whole card, not only its buttons: the title names the root, nothing else names a note (no "2nd mode of D♭ major").
    const card = window.show(all.card), title = card.querySelector('.pc-title'); out.title = title.textContent; title.remove(); out.rest = card.textContent;
    out.rows = window.show(all.card).querySelectorAll('dl, .pc-modes').length;
    return out;
  });
  expect(leaks).toEqual({ neck: 0, circle: 0, card: 0, box: 0, degrees: 'Note E♭,Note F,Note G♭,Note A♭,Note B♭,Note C,Note D♭', title: 'E♭ Dorian', rest: '7 notes?1?2?♭3?4?5?6?♭7', rows: 0 });
});

test('Ask reports the string and fret tapped, in the tuning of the neck; marks carry a sign, not only a colour', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate(() => {
    const out = [], box = window.show(''); document.body.append(box); window.p.wirePieces(box, (r) => out.push(r));
    const tap = (html, sel) => { box.innerHTML = html; box.querySelector(sel).dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    for (const tuning of ['standard', 'drop-d']) tap(window.p.fretboard({ mode: 'ask', tuning }), '[data-string="6"][data-fret="3"]');
    tap(window.p.chordBox({ mode: 'ask', first: 5 }), '[data-string="2"][data-fret="6"]');
    tap(window.p.circleOfFifths({ mode: 'ask' }), '.kc-min-3');
    tap(window.p.circleOfFifths({ root: 'F#', scale: 'major' }), '.kc-min-6');
    tap(window.p.keyCard({ mode: 'ask', root: 'Eb', scale: 'dorian' }), '[data-index="2"]');
    const marks = window.show(window.p.fretboard({ mode: 'ask', marks: [{ string: 5, fret: 3, state: 'right' }, { string: 1, fret: 0, state: 'wrong' }] }));
    out.push([...marks.querySelectorAll('.pc-dot')].map((d) => d.textContent + ' ' + d.parentNode.getAttribute('aria-label')));
    return out;
  });
  expect(got).toEqual([
    { piece: 'neck', string: 6, fret: 3, pitch: 43 }, { piece: 'neck', string: 6, fret: 3, pitch: 41 }, { piece: 'box', string: 2, fret: 6, pitch: 65 },
    { piece: 'circle', ring: 'min', i: 3, root: 'F#', scale: 'natural-minor' }, { piece: 'circle', ring: 'min', i: 6, root: 'D#', scale: 'natural-minor' },
    { piece: 'card', index: 2, degree: 'b3', note: 'Gb' }, ['✕ String 1, open, wrong', '✓ String 5, fret 3, right']
  ]);
});

test('Ask on the neck: real taps, places big enough to touch, and the keyboard', async ({ page }, info) => {
  await openPieces(page);
  const neck = part(page, 'neck');
  await neck.getByRole('button', { name: 'Try Ask' }).click();
  await neck.locator('[data-string="4"][data-fret="5"]').click();
  await expect(neck.locator('.pc-dot')).toHaveCount(1);
  await expect(neck.locator('[data-string="4"][data-fret="5"] .pc-dot')).toHaveCount(1);
  if (info.project.name === 'mobile') {
    const b = await neck.locator('[data-string="4"][data-fret="5"] rect').boundingBox();
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(43.5);
    return;
  }
  // One Tab stop, on the place last tapped (string 4, fret 5); the arrows walk from there; Enter taps and the focus stays.
  await expect(neck.locator('.pc-spot[tabindex="0"]')).toHaveCount(1);
  await neck.locator('.pc-spot[tabindex="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(neck.locator('[data-string="5"][data-fret="6"] .pc-dot')).toHaveCount(1);
  await expect(neck.locator('[data-string="5"][data-fret="6"]')).toBeFocused();
});

test('"chosen" has its own sign on all four pieces; key names stay beside the sign', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate(() => {
    const p = window.p, at = (html, sel) => window.show(html).querySelector(sel).textContent, state = 'picked';
    return [at(p.fretboard({ mode: 'ask', marks: [{ string: 2, fret: 4, state }] }), '.pc-dot'), at(p.chordBox({ mode: 'ask', marks: [{ string: 2, fret: 4, state }] }), '.pc-dot'),
      at(p.keyCard({ mode: 'ask', root: 'A', scale: 'major', marks: [{ index: 2, state }] }), '.is-picked b'), at(p.circleOfFifths({ mode: 'ask', marks: [{ ring: 'maj', i: 2, state }] }), '.is-picked'),
      at(p.circleOfFifths({ mode: 'ask', names: true, marks: [{ ring: 'min', i: 2, state: 'right' }] }), '.is-right')];
  });
  expect(got).toEqual(['●', '●', '●', '●', 'Bm ✓']);
});

test('keyboard focus stays on the piece after an answer or a change of key', async ({ page }) => {
  await openPieces(page);
  await part(page, 'circle').getByRole('button', { name: 'E major' }).focus();
  await page.keyboard.press('Enter');
  await expect(part(page, 'circle').getByRole('button', { name: 'E major' })).toBeFocused();
  await part(page, 'card').getByRole('button', { name: 'C♯ minor', exact: true }).focus(); // the relative: gone after the change
  await page.keyboard.press('Enter');
  await expect(part(page, 'card').locator('.pc-title')).toHaveText('C♯ Natural Minor');
  await expect(part(page, 'card').locator('.pc-mode.is-on')).toBeFocused();
  await part(page, 'circle').getByRole('button', { name: 'Try Ask' }).click();
  await part(page, 'circle').locator('.kc-min-4').focus();
  await page.keyboard.press('Enter');
  await expect(part(page, 'circle').locator('.kc-min-4')).toBeFocused();
});

test('every link of the key card leads to a root on offer, so no scale can break after it', async ({ page }) => {
  await openPieces(page);
  const got = await page.evaluate(() => {
    const m = window.m, listed = [...m.ROOTS, ...m.CIRCLE_ONLY_ROOTS], bad = [];
    for (const root of listed) for (const s of m.SCALES) window.show(window.p.keyCard({ root, scale: s.id })).querySelectorAll('[data-tap]').forEach((b) => {
      if (!listed.includes(b.dataset.root)) bad.push(`${root} ${s.id} -> ${b.dataset.root} ${b.dataset.scale}`);
    });
    return { bad, tile: [...window.show(window.p.keyCard({ root: 'F#', scale: 'major' })).querySelectorAll('.pc-mode')].pop().textContent, to: m.listedRoot('E#', 'locrian') };
  });
  expect(got).toEqual({ bad: [], tile: 'E♯Locrian (as F)', to: 'F' });
});

// ---------- Safety ----------
test('the page and the pieces store nothing, load no sign-in, and the app does not link to them', async ({ page }) => {
  const asked = [];
  page.on('request', (r) => asked.push(r.url()));
  await openPieces(page);
  await part(page, 'circle').getByRole('button', { name: 'E major' }).click();
  await part(page, 'neck').getByRole('button', { name: 'Try Ask' }).click();
  await part(page, 'neck').locator('[data-string="4"][data-fret="5"]').click();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
  expect(asked.filter((u) => /firebase|gstatic\.com\/firebase|store\.js|main\.js|events\.js/.test(u))).toEqual([]);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const files = ['index.html', 'js/main.js', 'js/render.js', 'js/events.js', ...fs.readdirSync(path.join(root, 'js/views')).map((f) => 'js/views/' + f)];
  expect(files.filter((f) => /pieces\.html|pieces-page/.test(fs.readFileSync(path.join(root, f), 'utf8')))).toEqual([]);
});

test('nothing drawn is cut off: every number, name and disc lies inside its piece; the title keeps its size in a card', async ({ page }) => {
  await openPieces(page);
  const cut = await page.evaluate(() => {
    const p = window.p, m = window.m, notes = m.scaleNotes('Eb', 'blues'), out = [];
    const all = { flat: p.fretboard({ notes }), high: p.fretboard({ notes, from: 13 }), tall: p.fretboard({ notes, layout: 'tall', to: 12 }), tallHigh: p.fretboard({ notes, layout: 'tall', from: 13 }),
      box: p.chordBox({ root: 'E', type: 'm7b5', frets: [null, 7, 8, 7, 8, null] }), nut: p.chordBox({ root: 'A', type: 'min', frets: [null, 0, 2, 2, 1, 0] }) };
    for (const [k, html] of Object.entries(all)) {
      const d = window.show(html); document.body.append(d);
      const svg = d.querySelector('svg'), v = svg.viewBox.baseVal;
      svg.querySelectorAll('text, circle, rect').forEach((e) => { const b = e.getBBox(); if (b.x < 0 || b.y < 0 || b.x + b.width > v.width || b.y + b.height > v.height) out.push(`${k}: ${e.textContent || e.tagName}`); });
      d.remove();
    }
    return out;
  });
  expect(cut).toEqual([]);
  await expect(part(page, 'card').locator('.pc-title')).toHaveCSS('font-size', '26px');
});
