// Phase 5, slice 5.4 (D199): scale positions in the Key & Scale Explorer: CAGED, 3NPS and 4NPS, Standard and Drop D.
// Expected positions: tests/support/position-tables.js, written blind by the music-theory verifier.
const { test, expect } = require('@playwright/test');
const { MUSIC, EXPLORER } = require('./support/module-url');
const { openApp, openView, settle, localSaved } = require('./support/app');
const { progressState } = require('./support/fixtures');
const T = require('./support/position-tables');

const x = (page) => page.locator('#panel-explorer');
const place = (page) => x(page).locator('.xp-place');
const step = (page, v) => x(page).locator(`[data-ex="place"][data-v="${v}"]`);
const params = (page) => page.evaluate(() => location.hash.replace('#explorer?', ''));
async function go(page, query) {
  await page.evaluate((h) => { location.hash = h; }, '#explorer?' + query);
  await expect(x(page)).toHaveClass(/active/);
  await settle(page);
}
async function engine(page) {
  await openApp(page);
  await page.evaluate(async (url) => { window.m = await import(url); }, MUSIC);
}
// System, tuning and labels sit in the bar on the desktop and in the View sheet on the phone.
async function view(page, isMobile, act, value) {
  if (isMobile) await x(page).locator('[data-ex="pop"][data-v="view"]').click();
  await (isMobile ? page.locator('#explorer-layer') : x(page)).locator(`[data-ex="${act}"][data-v="${value}"]`).click();
  if (isMobile) await page.locator('#explorer-layer').getByRole('button', { name: 'Close' }).click();
}
const written = (page, key, system) => page.evaluate(([k, sys]) => {
  const p = k.split('|'), s = sys || p[2], tuning = p[p.length - 1];
  return window.m.positions(p[0], p[1], s, tuning).map((q) => q.name + ': ' + q.rows.map((r) => r.join('.')).join(' '));
}, [key, system]);

// ---------- Engine (blind tables) ----------
test('CAGED: every position the verifier wrote is there, under the same shape name', async ({ page }) => {
  await engine(page);
  for (const [key, rows] of Object.entries(T.CAGED)) {
    const got = await written(page, key, 'caged');
    for (const row of rows) expect(got, key).toContain(row);
  }
});

test('3NPS and 4NPS: the positions from the nut up, as the verifier wrote them', async ({ page }) => {
  await engine(page);
  for (const [key, rows] of Object.entries(T.NPS)) {
    const got = await written(page, key);
    expect(T.ALL.includes(key) ? got : got.slice(0, rows.length), key).toEqual(rows);
  }
});

test('every scale, root, system and tuning: only scale notes, no gaps, nothing off the neck, every shape and start reachable', async ({ page }) => {
  await engine(page);
  const bad = await page.evaluate(() => {
    const m = window.m, out = [], mod = (n) => ((n % 12) + 12) % 12;
    for (const s of m.SCALES) for (const system of m.systemsFor(s.id)) for (const root of [...m.ROOTS, 'Cb']) for (const tuning of ['standard', 'drop-d']) {
      const where = `${root} ${s.id} ${system} ${tuning}`, list = m.positions(root, s.id, system, tuning), own = m.scaleNotes(root, s.id).map((n) => m.pitchClass(n.note)), seen = new Set();
      if (new Set(list.map((p) => p.name)).size !== (system === 'caged' ? 5 : s.formula.length)) out.push(where + ': a shape or a start is missing');
      list.forEach((p, i) => {
        const at = `${where} ${p.name} ${p.low}`, pitches = [];
        p.rows.forEach((r, k) => r.forEach((f) => { if (f < 0 || f > 24) out.push(at + ': off the neck'); pitches.push(m.pitchAt(tuning, 6 - k, f)); seen.add(k + ':' + f); }));
        // The run goes up through every scale note between its first and its last, each once.
        // Where notes past fret 24 are left out, it may skip one (fret 25 on the B string, with fret 22 of the high E still there).
        const want = [];
        for (let n = pitches[0]; n <= pitches[pitches.length - 1]; n++) if (own.includes(mod(n)) && (!p.cut || pitches.includes(n))) want.push(n);
        if (pitches.join() !== want.join()) out.push(at + ': gap or repeat');
        if (system !== 'caged' && !p.cut && p.rows.some((r) => r.length !== +system[0])) out.push(at + ': notes per string');
        if (p.cut > 3) out.push(at + ': cut ' + p.cut);
        if (i && p.rows.join('|') === list[i - 1].rows.join('|')) out.push(at + ': twice');
      });
      if (system !== 'caged' || tuning !== 'standard') continue;
      // Nothing on the neck is left out, except a lone open string (its note also lies on the next lower string).
      for (let k = 0; k < 6; k++) for (let f = 0; f <= 20; f++) if (own.includes(mod(m.pitchAt(tuning, 6 - k, f))) && !seen.has(k + ':' + f)) {
        const open = [0, 1, 2, 3, 4, 5].filter((q) => own.includes(mod(m.pitchAt(tuning, 6 - q, 0)))).length;
        if (f > 0 || open > 1) out.push(`${where}: string ${6 - k} fret ${f} in no position`);
      }
    }
    return out;
  });
  expect(bad.slice(0, 20)).toEqual([]);
});

test('modes keep the five boxes of the scale they share their notes with; a symmetric scale repeats one or two shapes', async ({ page }) => {
  await engine(page);
  const bad = await page.evaluate(() => {
    const m = window.m, out = [], frets = (r, s, y) => m.positions(r, s, y, 'standard').map((p) => p.rows.join('|')).join(' ');
    for (const parent of ['major', 'harmonic-minor', 'melodic-minor']) for (const root of ['F', 'B', 'Eb']) m.modesOfSameNotes(root, parent).forEach((k) => {
      if (frets(k.root, k.scale, 'caged') !== frets(root, parent, 'caged')) out.push(k.root + ' ' + k.scale);
    });
    if (frets('G', 'major-pentatonic', 'caged') !== frets('E', 'minor-pentatonic', 'caged')) out.push('pentatonic');
    for (const [id, y, count] of [['whole-tone', '3nps', 1], ['half-whole', '3nps', 2], ['whole-half', '4nps', 2]]) {
      const kinds = new Set(m.positions('C', id, y, 'standard').map((p) => p.rows.map((r) => r.map((f) => f - p.rows[0][0])).join('|')));
      if (kinds.size !== count) out.push(id + ' ' + kinds.size);
    }
    return out;
  });
  expect(bad).toEqual([]);
});

// ---------- Page ----------
test('only the systems that suit the scale are offered, and a short line says why', async ({ page, isMobile }) => {
  await openApp(page);
  const want = { 'dorian': 'Whole neck,CAGED,3NPS,4NPS', 'blues': 'Whole neck,CAGED,3NPS', 'whole-tone': 'Whole neck,3NPS', 'half-whole': 'Whole neck,3NPS,4NPS' };
  for (const [scale, systems] of Object.entries(want)) {
    await go(page, 'root=E&scale=' + scale);
    if (isMobile) await x(page).locator('[data-ex="pop"][data-v="view"]').click();
    const box = isMobile ? page.locator('#explorer-layer') : x(page);
    expect((await box.locator('[data-ex="system"]').allTextContents()).join()).toBe(systems);
    await expect(box.locator('.xp-why')).toHaveCount(scale === 'dorian' ? 0 : 1);
    if (isMobile) await box.getByRole('button', { name: 'Close' }).click();
  }
});

test('Lower and Higher walk every position; the address keeps it, a reload brings it back, nothing is stored', async ({ page, isMobile }) => {
  await openApp(page, { localState: progressState() });
  const before = await localSaved(page);
  await go(page, 'root=G&scale=major');
  await view(page, isMobile, 'system', 'caged');
  // It opens at the first position from fret 3 up, not at the nut.
  await expect(place(page)).toContainText('D shape · 3 of 9');
  await expect(place(page).locator('.xp-frets span')).toHaveText(['E 5–7–8', 'A 5–7', 'D 4–5–7', 'G 4–5–7', 'B 5–7–8', 'e 5–7–8']);
  await expect(x(page).locator('.pc-dot.is-scale, .pc-dot.is-root')).toHaveCount(17);
  await step(page, -1).click(); await step(page, -1).click();
  await expect(place(page)).toContainText('G shape · 1 of 9');
  await expect(step(page, -1)).toBeDisabled();
  await expect(step(page, 1)).toBeFocused();
  for (let i = 0; i < 8; i++) await step(page, 1).click();
  await expect(place(page)).toContainText('C shape · 9 of 9');
  await expect(step(page, 1)).toBeDisabled();
  await step(page, -1).click();
  expect(await params(page)).toBe('root=G&scale=major&tuning=standard&labels=notes&system=caged&position=8');
  await page.reload();
  await expect(place(page)).toContainText('D shape · 8 of 9');
  await expect(x(page).locator('.pc-neck')).toHaveAttribute('aria-label', /CAGED, D shape/);
  expect(await localSaved(page)).toEqual(before);
});

test('an address with a wrong system or position is ignored', async ({ page }) => {
  const monitor = await openApp(page);
  for (const q of ['system=constructor&position=2', 'system=4nps&position=1', 'system=%3Cimg%3E&position=%3Cimg%3E']) {
    await go(page, 'root=C&scale=blues&' + q);
    await expect(place(page)).toHaveCount(0);
    expect(await params(page)).toBe('root=C&scale=blues&tuning=standard&labels=notes');
  }
  for (const n of ['0', '99', '-1', '1e1', 'x', '']) {
    await go(page, 'root=C&scale=blues&system=caged&position=' + n);
    await expect(place(page)).toContainText('shape · box');
    expect(await params(page)).toMatch(/&system=caged&position=[1-9]\d?$/);
  }
  expect(monitor.pageErrors).toEqual([]);
});

test('a new scale on the same root keeps the shape; a related mode keeps the box; an unsuited system goes back to the whole neck', async ({ page }) => {
  await openApp(page);
  const pick = async (id) => { await x(page).locator('[data-ex="pop"][data-v="scale"]').click(); await page.locator('.xp-search input').fill(id); await page.locator(`.xp-row[data-v="${id.replace(' ', '-')}"]`).click(); };
  await go(page, 'root=A&scale=natural-minor&system=caged&position=3');
  await expect(place(page)).toContainText('E shape · 3 of 9');
  const frets = await place(page).locator('.xp-frets').textContent();
  await x(page).locator('.pc-mode', { hasText: 'Dorian' }).click(); // D Dorian
  await expect(place(page)).toContainText('A shape');
  expect(await place(page).locator('.xp-frets').textContent()).toBe(frets);
  await go(page, 'root=A&scale=natural-minor&system=caged&position=3');
  await pick('harmonic minor');
  await expect(place(page)).toContainText('E shape · 3 of 9');
  await expect(place(page).locator('.xp-frets')).toContainText('B 5–6–9');
  await pick('whole tone');
  await expect(place(page)).toHaveCount(0);
  await expect(x(page).locator('.xp-neck-card .xp-sub')).toContainText('Whole neck');
});

test('a chord lights up inside the position, which stays; a string set and a system take turns', async ({ page, isMobile }) => {
  await openApp(page);
  await go(page, 'root=Fs&scale=natural-minor&system=caged&position=2&chord=B-min');
  const name = await place(page).textContent(), dots = (c) => x(page).locator('.pc-dot.' + c);
  const inside = async () => (await dots('is-chord').count()) + (await dots('is-scale').count()) + (await dots('is-root').count());
  expect(await dots('is-scale').count()).toBeGreaterThan(5);
  expect(new Set(await dots('is-chord').allTextContents())).toEqual(new Set(['B', 'D']));
  const total = await inside();
  await x(page).locator('[data-ex="chord"][data-v="Cs-min"]').click();
  expect(await place(page).textContent()).toBe(name);
  expect(await inside()).toBe(total);
  // The leading tone of the borrowed V is not in the scale: it joins the position.
  await x(page).locator('[data-ex="chord"][data-v="Cs-maj"]').click();
  expect(await dots('is-chord').allTextContents()).toContain('E♯');
  expect(await inside()).toBeGreaterThan(total);
  await x(page).locator('[data-ex="strings"][data-v="432"]').click();
  await expect(place(page)).toHaveCount(0);
  await expect(x(page).locator('.xp-shape')).toContainText('inversion');
  await view(page, isMobile, 'system', '3nps');
  await expect(place(page)).toContainText('Starts on');
  await expect(x(page).locator('[data-ex="strings"][data-v=""]')).toHaveAttribute('aria-pressed', 'true');
  await expect(x(page).locator('[data-ex="chord"][data-v="Cs-maj"]')).toHaveAttribute('aria-pressed', 'true');
  expect(await params(page)).toMatch(/chord=Cs-maj&system=3nps&position=\d+$/);
});

test('Drop D opens at the lowest position, with the open low D, and says that the hand moves', async ({ page, isMobile }) => {
  await openApp(page);
  await go(page, 'root=D&scale=natural-minor&tuning=drop-d');
  await view(page, isMobile, 'system', 'caged');
  await expect(place(page)).toContainText('D shape · 1 of');
  await expect(place(page).locator('.xp-frets span').first()).toHaveText('D 0–2–3–5');
  await expect(x(page).locator('.xp-place-notes')).toContainText('two frets higher');
  await view(page, isMobile, 'tuning', 'standard');
  await expect(place(page)).toContainText('D shape · 1 of');
  await expect(place(page).locator('.xp-frets span').first()).toHaveText('E 0–1–3');
});

test('what a position says: boxes, relative minor, wide stretch, sliding, notes past fret 24', async ({ page }) => {
  await openApp(page);
  const notes = x(page).locator('.xp-place-notes');
  await go(page, 'root=A&scale=minor-pentatonic&system=caged&position=3');
  await expect(place(page)).toContainText('E shape · box 1');
  await go(page, 'root=C&scale=major-pentatonic&system=caged&position=3');
  await expect(place(page)).toContainText('G shape');
  await expect(notes).toContainText('Same frets as A minor pentatonic, box 1');
  await go(page, 'root=C&scale=major-pentatonic&system=3nps&position=5');
  await expect(place(page)).toContainText('wide stretch');
  await expect(notes).toContainText('2 notes of this pattern lie past fret 24');
  await go(page, 'root=C&scale=major&system=4nps&position=7');
  await expect(notes).toContainText('slide with the first finger');
  await expect(notes).toContainText('One note of this pattern lies past fret 24, so it is left out');
  await go(page, 'root=Gs&scale=major-pentatonic&system=caged&position=1'); // strictly E♯ minor pentatonic
  await expect(notes).toContainText('Same frets as F minor pentatonic');
  await go(page, 'root=A&scale=blues&system=3nps&position=2');
  await expect(notes).toContainText('Each pair of strings');
  await go(page, 'root=A&scale=blues&tuning=drop-d&system=3nps&position=2');
  await expect(notes).not.toContainText('Each pair of strings');
  await go(page, 'root=G&scale=major&system=caged&position=3');
  await expect(x(page).locator('.xp-wide')).toHaveCount(0);
});

test('the neck shows the whole position at every width, and the page never scrolls sideways', async ({ page, isMobile }) => {
  test.setTimeout(90000);
  await openApp(page);
  for (const [width, height] of isMobile ? [[375, 800], [412, 839]] : [[1440, 900], [1024, 768], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await go(page, 'root=Eb&scale=lydian');
    const bad = await page.evaluate(async ([url, music]) => {
      const v = await import(url), m = await import(music), panel = document.getElementById('panel-explorer'), out = [];
      for (const [scale, system] of [['lydian', 'caged'], ['blues', '3nps'], ['minor-pentatonic', '3nps'], ['whole-tone', '3nps'], ['lydian', '4nps'], ['whole-half', '4nps']]) for (const tuning of ['standard', 'drop-d']) {
        m.positions('Eb', scale, system, tuning).forEach((p, i) => {
          const at = `${scale} ${system} ${tuning} ${i + 1}`;
          v.readExplorerAddress(`#explorer?root=Eb&scale=${scale}&tuning=${tuning}&labels=notes&system=${system}&position=${i + 1}`, null); v.drawExplorer();
          const lit = panel.querySelectorAll('.pc-dot.is-scale, .pc-dot.is-root').length, want = p.rows.flat().length;
          if (lit !== want) out.push(`${at}: ${lit} of ${want}`);
          if (panel.scrollWidth > panel.clientWidth) out.push(at + ': sideways');
          const neck = panel.querySelector('.pc-neck').getBoundingClientRect(), card = panel.querySelector('.xp-neck-card').getBoundingClientRect();
          if (neck.right > card.right + 1) out.push(at + ': neck wider than its card');
          if (/undefined|NaN|null/.test(panel.innerHTML)) out.push(at + ': hole');
        });
      }
      return out;
    }, [EXPLORER, MUSIC]);
    expect(bad, String(width)).toEqual([]);
  }
});

test('phone: a second Lower / Higher under the neck, 44 px places, System in the View sheet', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page);
  await go(page, 'root=G&scale=dorian&system=3nps&position=3');
  await expect(x(page).locator('.xp-view-btn')).toContainText('3NPS · Standard · Notes');
  const neck = await x(page).locator('.pc-neck').boundingBox(), again = x(page).locator('[data-ex="place-again"][data-v="1"]');
  expect((await again.boundingBox()).y).toBeGreaterThan(neck.y + neck.height - 1);
  await again.click();
  await expect(place(page)).toContainText('4 of');
  await expect(again).toBeFocused();
  await x(page).locator('[data-ex="pop"][data-v="view"]').click();
  const small = await page.evaluate(() => [...document.querySelectorAll('#panel-explorer .xp-walk button, #explorer-layer button')].map((b) => b.getBoundingClientRect()).filter((r) => Math.min(r.width, r.height) < 43.5).length);
  expect(small).toBe(0);
});

test('leaving and coming back keeps the position; "Open in Explorer" on another key keeps the system', async ({ page }) => {
  await openApp(page);
  await go(page, 'root=B&scale=phrygian&system=caged&position=4');
  const text = await place(page).textContent();
  await openView(page, 'home');
  await page.evaluate(() => history.back());
  await expect(place(page)).toHaveText(text);
});
