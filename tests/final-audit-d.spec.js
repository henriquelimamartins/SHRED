// Slice 4.10z (D181; AUDIT-4.10 points 84, 90, 91, 92): boards "84 HOME", "90 Guitar Setup steps" and "91 + 92 Account
// & data" on the canvas "SHRED — Fase 4 · auditoria final, desktop (pontos 82–92)", as approved in their threads.
// 84: from 1400 px This week takes the width the other columns leave (briefing at most 720 px, the key 380 px).
// 90: the Guitar Setup steps in the new format (values in chips, labelled cases with an arrow, a sentence per line where
// a paragraph takes two lines, two sentences removed) and no hyphenation on desktop anywhere, text still justified.
// 91: a Language row in Settings, English only, Português shown but disabled, nothing stored.
// 92: the Reset description in two lines, its icon and button centred in the row.
// Firebase is stubbed; nothing leaves the machine.
const { test, expect } = require('@playwright/test');
const { openApp, openView, accountPanel, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { progressState } = require('./support/fixtures');

const setup = (page) => page.locator('#panel-setup');
const rect = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cy: r.y + r.height / 2 }; });
// The text before each forced line break in a paragraph, as the reader sees it.
const brLines = (loc) => loc.evaluate((p) => p.innerHTML.split(/\s*<br>\s*/).map((h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.trim(); }));

// --- Point 90: Guitar Setup steps ------------------------------------------------------------------------------

for (const g of ['epi', 'prs']) {
  test(`Guitar Setup ${g}: values in chips, labelled cases with an arrow, a sentence per line, removed sentences gone`, async ({ page }) => {
    const monitor = await openApp(page, { localState: progressState({ setupGuitar: g, setupTuning: 'e_std' }) });
    await openView(page, 'setup');
    const before = await localSaved(page);
    const steps = setup(page).locator('.setup-step');
    await expect(steps).toHaveCount(g === 'prs' ? 7 : 6);
    const relief = g === 'prs' ? '0.15' : '0.18', low = g === 'prs' ? '1.5' : '1.6', high = g === 'prs' ? '1.1–1.2' : '1.2–1.3';
    const chips = (await setup(page).locator('.setup-chip').allTextContents()).map((t) => t.replace(/ /g, ' '));
    expect(chips).toEqual([
      ...(g === 'prs' ? ['Target 1.6 mm (1/16″)'] : []),
      `Target ${relief} mm`, `Low E ${low} mm`, `High E ${high} mm`, 'Bass side 2.5 mm', 'Treble side 1.5 mm',
    ]);
    expect(await setup(page).locator('.setup-cases dt').allTextContents()).toEqual(['Too much gap', 'Too little gap', 'Fretted note sharp', 'Fretted note flat']);
    expect((await setup(page).locator('.setup-cases dd').allTextContents()).map((t) => t.replace(/\u00a0/g, ' '))).toEqual([ // 4.10ad: "the\u00a0neck"
      'Tighten the truss rod (clockwise, looking at the headstock) an eighth of a turn at a time', 'Loosen it (anticlockwise)',
      'Move the saddle away from the neck', 'Move it towards the neck',
    ]);
    await expect(setup(page).locator('.setup-cases dt svg.setup-case-arrow')).toHaveCount(4);
    // Step 1: one break only, before "About every six months"; step 2: two lines, its last sentence gone.
    expect(await brLines(steps.nth(0).locator('p').first())).toEqual([
      'Take the old strings off and clean the fretboard and frets.',
      expect.stringMatching(/^About every six months, .* Never oil a lacquered maple fretboard\. Clean the body and hardware with instrument-safe products\.$/),
    ]);
    expect(await brLines(steps.nth(1).locator('p'))).toEqual([
      'Fit the new strings, seat each one in its saddle slot, and tune up to pitch from below.',
      'Stretch each string by gently pulling it away from the fretboard along its length, then retune; repeat until it stays in tune.',
    ]);
    const relStep = steps.filter({ hasText: 'Adjust Neck Relief' });
    expect(await brLines(relStep.locator('p').first())).toEqual([
      'Capo the 1st fret and hold the Low E down at the last fret.',
      'At the 8th fret, measure the gap between the bottom of the string and the top of the fret with a feeler gauge.',
    ]);
    const actStep = steps.filter({ hasText: 'Set the String Action' });
    expect((await brLines(actStep.locator('p').last())).slice(-1)[0]).toMatch(/If the High E chokes when bent 1½ steps at the 15th fret, raise that side slightly\.$/);
    if (g === 'epi') expect((await brLines(actStep.locator('p').last()))[1]).toMatch(/^The saddles already follow the 12-inch \(305 mm\) radius\./);
    const pickStep = steps.filter({ hasText: 'Adjust Pickup Height' });
    expect((await brLines(pickStep.locator('p')))[1]).toBe('Set it with the height screws.');
    await expect(pickStep.locator('p')).toHaveCount(1);
    // Removed or renamed (owner): no "No gap", no closing pickup paragraph, no last sentence in step 2, no line ending on a colon.
    for (const gone of ['No gap', 'Measuring before the strings settle', 'Too close, and the magnets', 'aim for']) await expect(setup(page)).not.toContainText(gone);
    for (const t of await setup(page).locator('.setup-step-body p').allTextContents()) expect(t.trim()).not.toMatch(/:$/);
    expect(await localSaved(page)).toEqual(before);
    expect(await cloudWrites(page)).toEqual([]);
    expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  });
}

test('Guitar Setup cases: label and arrow beside the action on desktop, the action under its label on the phone (its arrow: closing-b.spec.js)', async ({ page, isMobile }) => {
  await openApp(page, { localState: progressState({ setupGuitar: 'epi', setupTuning: 'e_std' }) });
  await openView(page, 'setup');
  const dt = await rect(setup(page).locator('.setup-cases dt').first());
  const dd = await rect(setup(page).locator('.setup-cases dd').first());
  if (isMobile) {
    expect(dd.y).toBeGreaterThanOrEqual(dt.y + dt.h - 1);
    expect(Math.abs(dd.x - dt.x)).toBeLessThan(1);
  } else {
    expect(dd.x).toBeGreaterThan(dt.x + dt.w - 1);
    expect(Math.abs(dd.y - dt.y)).toBeLessThan(4);
  }
});

// --- Point 90: hyphenation off on desktop, text still justified ----------------------------------------------

test('desktop: no justified or other text anywhere is hyphenated; the running text stays justified', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop rule (the phone is left-aligned)');
  for (const w of [1440, 1024]) {
    await page.setViewportSize({ width: w, height: 900 });
    await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
    let justified = 0;
    for (const view of ['home', 'daily', 'technique', 'improv', 'dojo', 'library', 'setup', 'account']) {
      await openView(page, view);
      const r = await page.locator(`#panel-${view}`).evaluate((panel) => {
        let auto = [], just = 0;
        for (const el of panel.querySelectorAll('*')) {
          const c = getComputedStyle(el);
          if (c.textAlign === 'justify') just++;
          if (c.hyphens === 'auto') auto.push(el.className || el.tagName);
        }
        return { auto: auto.slice(0, 5), just };
      });
      expect(r.auto, `${w} px, ${view}`).toEqual([]);
      justified += r.just;
    }
    expect(justified).toBeGreaterThan(0);
    expect(await setup(page).locator('.setup-step-body p').first().evaluate((p) => getComputedStyle(p).textAlign)).toBe('justify');
  }
});

// --- Point 91: Language row -------------------------------------------------------------------------------------

test('Settings: a Language row under Sound, English chosen, Português shown but disabled; nothing is stored', async ({ page }) => {
  const monitor = await openApp(page);
  const account = await accountPanel(page);
  const before = await localSaved(page);
  const rows = account.locator('[data-group="settings"] .acct-row');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toHaveAttribute('data-row', 'sound');
  const lang = rows.nth(1);
  await expect(lang).toHaveAttribute('data-row', 'language');
  await expect(lang.locator('.acct-row-name')).toHaveText('Language');
  await expect(lang.locator('.acct-row-sub')).toHaveText('Português arrives in a later version.');
  await expect(lang.locator('svg.acct-row-ic')).toHaveCount(1);
  const group = lang.getByRole('radiogroup', { name: 'Language' });
  await expect(group).toBeVisible();
  const en = group.getByRole('radio', { name: 'English' }), pt = group.getByRole('radio', { name: 'Português' });
  await expect(en).toHaveAttribute('aria-checked', 'true');
  await expect(en).toHaveText('EN');
  await expect(pt).toHaveAttribute('aria-checked', 'false');
  await expect(pt).toBeDisabled();
  await expect(lang.locator('[data-action]')).toHaveCount(0);
  await en.click();
  await pt.click({ force: true });
  await expect(en).toHaveAttribute('aria-checked', 'true');
  await expect(pt).toHaveAttribute('aria-checked', 'false');
  for (const b of [en, pt]) expect(Math.round((await rect(b)).h)).toBeGreaterThanOrEqual(44);
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

// --- Point 92: Reset in two lines -------------------------------------------------------------------------------

test('Reset: the description in two lines ("Keeps…" starts the second), the icon and the button centred in the row', async ({ page, isMobile }) => {
  await openApp(page);
  const account = await accountPanel(page);
  const row = account.locator('[data-row="reset"]');
  const sub = row.locator('.acct-row-sub');
  expect(await brLines(sub)).toEqual([
    'Erases Technique, Improv, Theory and Creative progress.',
    'Keeps your streak, calendar and Guitar Setup; backs up first.',
  ]);
  // "Keeps" starts a line at the left edge of the description.
  const keepsX = await sub.evaluate((el) => {
    const t = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.startsWith('Keeps'));
    const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 5);
    return r.getBoundingClientRect().x - el.getBoundingClientRect().x;
  });
  expect(keepsX).toBeLessThan(1);
  if (!isMobile) expect(await sub.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size; })).toBe(2);
  const r = await rect(row), ic = await rect(row.locator('svg.acct-row-ic')), b = await rect(row.locator('[data-action="reset"]'));
  expect(Math.abs(ic.cy - r.cy)).toBeLessThan(2);
  expect(Math.abs(b.cy - r.cy)).toBeLessThan(2);
});

// --- Point 84: HOME This week ------------------------------------------------------------------------------------

test.describe('HOME, three columns', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop layout (no This week on the phone)');
  const widths = (page) => page.locator('#panel-home').evaluate((p) => ['.home-brief', '.home-week', '.home-key', '.home-grid'].map((s) => p.querySelector(s).getBoundingClientRect()).map((r) => ({ x: r.x, w: r.width, r: r.right })));

  test('1400–1600 px unchanged (This week 316 px, the key 380 px); wider, This week takes the rest and the grid fills the width', async ({ page }) => {
    for (const [w, brief, week] of [[1400, 340, 316], [1440, 380, 316], [1600, 540, 316], [1920, 720, 456], [2560, 720, 1096]]) {
      await page.setViewportSize({ width: w, height: 900 });
      await openApp(page, { localState: progressState() });
      const [b, wk, k, grid] = await widths(page);
      expect(Math.round(b.w), `${w} px briefing`).toBe(brief);
      expect(Math.round(wk.w), `${w} px This week`).toBe(week);
      expect(Math.round(k.w), `${w} px key`).toBe(380);
      expect(Math.abs(k.r - grid.r), `${w} px: the key ends at the grid's right edge`).toBeLessThan(1);
      expect(wk.x).toBeGreaterThan(b.r);
      expect(k.x).toBeGreaterThan(wk.r);
    }
  });
});
