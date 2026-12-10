// Slice 4.10y (DECISIONS D180; AUDIT-4.10 points 86, 87, 93): TECHNIQUE sub-pages.
// - Essential Skills: the week at once, one tile per weekday (no accordion); today marked; "Open video" opens the same
//   BHGS link; Friday has no video. Five in a row on desktop, one column on the phone. Read only.
// - Phase settings: the phases listed at once; a pick shows its consequence and Cancel / Confirm in place, back and
//   forward; nothing changes until Confirm; the actions are the existing ones (backup tests: technique-page.spec.js).
// - Phone: a chop-builder name drops "Picking" only where it would take two lines (measured); full accessible name.
// Firebase is stubbed; nothing leaves the machine. Clock: Tue 10 Nov 2026 (DEFAULT_NOW).
const { test, expect } = require('@playwright/test');
const { openApp, openView, localSaved, settle, cloudWrites, unexpectedConsoleErrors, techPart, techStep, pickPhase } = require('./support/app');
const { baseState, checksFor, levels, CHOP_KEYS, TEST_KEYS } = require('./support/fixtures');

const tech = (page) => page.locator('#panel-technique');
const BACKUP_KEY = 'shredRoadmapBackups_v1';
const backups = (page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '[]'), BACKUP_KEY);

const beginner = () => baseState({
  phaseIndex: 1,
  checks: checksFor(['p1.c.0', 'p1.e.0']),
  chop: { alt: 3, sweep: 3, legato: 3, econ: 2, tap: 1 },
  testLevel: { alt: 2, sweep: 1, legato: 1, econ: 1, tap: 0, ult: 1 },
});
const advanced = () => baseState({
  phaseIndex: 3,
  checks: checksFor(['p1.e.0', 'p2.e.0', 'p3.e.0']),
  chop: levels(CHOP_KEYS, 8),
  testLevel: levels(TEST_KEYS, 4),
});

const ESSENTIAL_LINKS = {
  'Ear Training': 'https://tinyurl.com/mu6ka36m',
  Rhythm: 'https://tinyurl.com/2mt96kef',
  'Time Signatures': 'https://tinyurl.com/76hdskpt',
  'Sight-Reading': 'https://tinyurl.com/2xdf6ky2',
};

test.describe('Essential Skills (point 86)', () => {
  test('the week at once: five tiles, today marked, the same videos, Friday without one; nothing written', async ({ page }, testInfo) => {
    const monitor = await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await techPart(page, 'essentials');
    const part = tech(page).locator('.tech-part-essentials');
    await expect(part.locator('.tech-section-title')).toHaveText('Essential Skills');
    await expect(part.locator('.tech-section-sub')).toHaveText('One a day, in DAILY · a 5 min micro-dose, Mon–Fri');
    await expect(part.locator('[data-acc="techessentials"]')).toHaveCount(0); // no accordion any more
    const tiles = part.locator('.ess-tile');
    await expect(tiles).toHaveCount(5);
    for (let i = 0; i < 5; i++) await expect(tiles.nth(i)).toBeVisible();
    expect(await part.locator('.ess-day').allTextContents()).toEqual(['Monday', 'Tuesday · Today', 'Wednesday', 'Thursday', 'Friday']);
    expect(await part.locator('.ess-name').allTextContents()).toEqual(['Ear Training', 'Rhythm', 'Time Signatures', 'Sight‑Reading', 'Reinforce Weakest']);
    // Today (Tuesday) is marked; "· Today" in the text colour.
    await expect(part.locator('.ess-tile.cur')).toHaveCount(1);
    await expect(part.locator('.ess-tile.cur')).toHaveAttribute('data-day', 'Tue');
    await expect(part.locator('.ess-tile.cur')).toHaveAttribute('aria-current', 'date');
    await expect(part.locator('.ess-tile.cur .ess-today')).toHaveCSS('color', 'rgb(242, 242, 244)');
    // "Open video" links: the same BHGS links, in a new tab, named by skill, at least 44 px tall.
    const links = part.locator('a.ess-open');
    await expect(links).toHaveCount(4);
    for (const [name, url] of Object.entries(ESSENTIAL_LINKS)) {
      const a = part.locator(`a.ess-open[aria-label="Open ${name} video"]`);
      await expect(a).toHaveAttribute('href', url);
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveText('Open video');
      expect(Math.round((await a.boundingBox()).height)).toBeGreaterThanOrEqual(44);
    }
    await expect(part.locator('.ess-tile[data-day="Fri"] .ess-none')).toHaveText('No video: your weakest skill');
    await expect(part.locator('.ess-foot')).toHaveText('Weekends: no micro-dose.');
    // Layout: five in a row on desktop, one column on the phone.
    const boxes = await tiles.evaluateAll((ts) => ts.map((t) => { const r = t.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left) }; }));
    if (testInfo.project.name === 'desktop') expect(new Set(boxes.map((b) => b.top)).size).toBe(1);
    else { expect(new Set(boxes.map((b) => b.left)).size).toBe(1); expect(new Set(boxes.map((b) => b.top)).size).toBe(5); }
    await settle(page);
    expect(await localSaved(page)).toEqual(beginner());
    expect(await cloudWrites(page)).toEqual([]);
    expect(monitor.pageErrors).toEqual([]);
    expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  });

  test('the icon and the name sit centred between the weekday and the button (owner, 2026-12-06)', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await techPart(page, 'essentials');
    const gaps = await tech(page).locator('.ess-tile').evaluateAll((ts) => ts.map((t) => {
      const day = t.querySelector('.ess-day').getBoundingClientRect();
      const ic = t.querySelector('.ess-ic').getBoundingClientRect();
      const name = t.querySelector('.ess-name').getBoundingClientRect();
      const btm = (t.querySelector('.ess-open') || t.querySelector('.ess-none')).getBoundingClientRect();
      return { above: ic.top - day.bottom, below: btm.top - name.bottom };
    }));
    for (const g of gaps) expect(Math.abs(g.above - g.below)).toBeLessThanOrEqual(2);
  });

  test('on a weekend no tile is marked as today', async ({ page }) => {
    await openApp(page, { localState: beginner(), now: '2026-11-14T12:00:00Z' }); // Saturday
    await openView(page, 'technique');
    await techPart(page, 'essentials');
    await expect(tech(page).locator('.ess-tile.cur')).toHaveCount(0);
    // Slice 4.10ac (D184, point 108): "· Today" now shows only on the weekend card above the tiles (closing-a.spec.js).
    await expect(tech(page).locator('.ess-tile .ess-today')).toHaveCount(0);
  });
});

test.describe('Phase settings (point 87)', () => {
  test('the phases are listed at once; the current one is marked and is not a button', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await techPart(page, 'settings');
    const part = tech(page).locator('.tech-part-settings');
    await expect(part.locator('select')).toHaveCount(0);
    await expect(part.getByRole('button', { name: 'Change phase' })).toHaveCount(0);
    await expect(part.locator('.tech-note')).toHaveText('Advancing happens automatically once your current phase is done. Pick a phase to change it by hand.');
    expect(await part.locator('.ps-name').allTextContents()).toEqual(['Phase 0 · Setup', 'Phase 1 · Beginner', 'Phase 2 · Intermediate', 'Phase 3 · Advanced', 'Phase 4 · Pro']);
    expect(await part.locator('.ps-side').allTextContents()).toEqual(['Setup & Baseline', 'Current', 'Level 3', 'Level 4', 'Level 5']);
    const cur = part.locator('.ps-row.cur');
    await expect(cur).toHaveCount(1);
    await expect(cur).toHaveAttribute('aria-current', 'step');
    expect(await cur.evaluate((el) => el.tagName)).toBe('DIV');
    await expect(part.locator('button.ps-row')).toHaveCount(4);
    await expect(part.locator('.ps-confirm')).toHaveCount(0);
  });

  test('forward: nothing changes until Confirm; Cancel closes; Confirm marks earlier phases complete without a backup', async ({ page }) => {
    const monitor = await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await settle(page);
    const count = (await backups(page)).length;
    await pickPhase(page, 3);
    const part = tech(page).locator('.tech-part-settings');
    await expect(part.locator('.ps-row[data-i="3"]')).toHaveAttribute('aria-expanded', 'true');
    await expect(part.locator('.ps-row[data-i="3"]')).toHaveClass(/sel/);
    await expect(part.locator('.ps-confirm')).toHaveText(/Jump forward to Phase 3\? Phases 1 and 2 are marked complete\./);
    await expect(part.locator('.ps-confirm [data-action="canceljump"]')).toBeFocused();
    expect((await localSaved(page)).phaseIndex).toBe(1); // nothing yet
    // Cancel: closed, unchanged, focus back on the row.
    await part.locator('[data-action="canceljump"]').click();
    await expect(part.locator('.ps-confirm')).toHaveCount(0);
    await expect(part.locator('.ps-row[data-i="3"]')).toBeFocused();
    expect((await localSaved(page)).phaseIndex).toBe(1);
    // The marked phase pressed again closes it too.
    await pickPhase(page, 2);
    await expect(part.locator('.ps-confirm')).toHaveText(/Jump forward to Phase 2\? Phase 1 is marked complete\./);
    await pickPhase(page, 2);
    await expect(part.locator('.ps-confirm')).toHaveCount(0);
    // Confirm: the old forward action (D115), no backup.
    await pickPhase(page, 3);
    await part.locator('[data-action="confirmjump"]').click();
    await expect(page.locator('#toast')).toHaveText('Now on Advanced: earlier phases marked complete');
    const saved = await localSaved(page);
    expect(saved.phaseIndex).toBe(3);
    expect(saved.checks['p2.e.0']).toBeTruthy(); // Phase 2 marked complete
    expect((await backups(page)).length).toBe(count);
    await expect(part.locator('.ps-row.cur')).toHaveAttribute('aria-current', 'step');
    await expect(part.locator('.ps-row.cur .ps-name')).toHaveText('Phase 3 · Advanced');
    await expect(part.locator('.ps-row.cur')).toBeFocused();
    expect(monitor.pageErrors).toEqual([]);
  });

  test('back: the consequence names the phases reset, and the jump waits for Confirm', async ({ page }) => {
    await openApp(page, { localState: advanced() });
    await openView(page, 'technique');
    await pickPhase(page, 2);
    const confirm = tech(page).locator('.tech-part-settings .ps-confirm');
    await expect(confirm).toHaveClass(/back/);
    await expect(confirm).toHaveText(/Jump back to Phase 2\? This resets Phase 3's checklist items\. Chop-builder and test levels are left as they are\. A backup is saved on this device first\./);
    await pickPhase(page, 1);
    await expect(confirm).toHaveText(/Jump back to Phase 1\? This resets Phase 2 through Phase 3's checklist items\./);
    expect(await localSaved(page)).toEqual(advanced());
  });

  test('leaving the sub-page closes an open pick', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await pickPhase(page, 0);
    await expect(tech(page).locator('.ps-confirm')).toHaveCount(1);
    await tech(page).locator('.tech-part-settings .tech-back').click();
    await techPart(page, 'settings');
    await expect(tech(page).locator('.ps-confirm')).toHaveCount(0);
    expect((await localSaved(page)).phaseIndex).toBe(1);
  });

  test('leaving through the menu or the bar closes a pick too', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await pickPhase(page, 0);
    await expect(tech(page).locator('.ps-confirm')).toHaveCount(1);
    await openView(page, 'daily');
    await openView(page, 'technique');
    await techPart(page, 'settings');
    await expect(tech(page).locator('.ps-confirm')).toHaveCount(0);
    expect((await localSaved(page)).phaseIndex).toBe(1);
  });

  test('keyboard: Enter picks a row; after a back Confirm the focus is on the new current row', async ({ page }) => {
    await openApp(page, { localState: advanced() });
    await openView(page, 'technique');
    await techPart(page, 'settings');
    await tech(page).locator('.ps-row[data-i="2"]').focus();
    await page.keyboard.press('Enter');
    await expect(tech(page).locator('.ps-row[data-i="2"]')).toHaveAttribute('aria-controls', 'ps-confirm');
    await expect(tech(page).locator('.ps-confirm [data-action="canceljump"]')).toBeFocused();
    await tech(page).locator('[data-action="confirmjump"]').click();
    await expect(page.locator('#toast')).toHaveText('Now on Intermediate: later phases reset');
    await expect(tech(page).locator('.ps-row.cur .ps-name')).toHaveText('Phase 2 · Intermediate');
    await expect(tech(page).locator('.ps-row.cur')).toBeFocused();
  });

  test('sizes: rows 52 px; Cancel / Confirm 40 px on desktop, 44 px on the phone; text left on the phone', async ({ page }, testInfo) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await pickPhase(page, 0);
    const part = tech(page).locator('.tech-part-settings');
    for (const h of await part.locator('.ps-row').evaluateAll((rs) => rs.map((r) => Math.round(r.getBoundingClientRect().height)))) expect(h).toBeGreaterThanOrEqual(52);
    const min = testInfo.project.name === 'desktop' ? 40 : 44;
    for (const sel of ['[data-action="canceljump"]', '[data-action="confirmjump"]']) {
      expect(Math.round((await part.locator(sel).boundingBox()).height)).toBeGreaterThanOrEqual(min);
    }
    await expect(part.locator('.ps-text')).toHaveCSS('text-align', 'left');
    if (testInfo.project.name !== 'desktop') await expect(part.locator('.tech-note')).toHaveCSS('text-align', 'left');
  });
});

test.describe('Chop-builder names on the phone (point 93)', () => {
  // The rule, not a fixed list: every name on one line; "Picking" dropped only from a name that would break with it.
  async function checkNames(page) {
    const rows = await tech(page).locator('a.lv-chop:visible').evaluateAll((as) => as.map((a) => {
      const row = a.closest('.lv-row'), short = row.classList.contains('lv-short');
      const lines = a.getClientRects().length;
      row.classList.remove('lv-short');
      const fullLines = a.getClientRects().length;
      if (short) row.classList.add('lv-short');
      return { label: a.getAttribute('aria-label'), text: a.textContent, short, lines, fullLines, shown: a.innerText };
    }));
    expect(rows.length).toBe(3); // Alternate, Sweep, Economy carry "Picking"; Legato and Tapping use plain links
    for (const r of rows) {
      expect(r.lines, r.label).toBe(1);
      expect(r.label).toMatch(/ Picking$/);
      expect(r.short).toBe(r.fullLines > 1);
      expect(r.shown.endsWith('Picking')).toBe(!r.short);
    }
    return rows;
  }

  for (const width of [360, 375, 390]) {
    test(`at ${width} px: every chop-builder name on one line, "Picking" only where it fits`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'desktop', 'phone only');
      await page.setViewportSize({ width, height: 800 });
      await openApp(page, { localState: beginner() });
      await openView(page, 'technique');
      await techStep(page, 'drill');
      await checkNames(page);
      // The same rule inside All phases (an earlier phase's Drill).
      await techPart(page, 'phases');
      await tech(page).locator('[data-acc="tp2"]').click();
      await settle(page);
      await checkNames(page);
    });
  }

  test('measured again on resize: wider shows the full name, narrower shortens', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'desktop', 'phone only');
    await page.setViewportSize({ width: 700, height: 800 });
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await techStep(page, 'drill');
    await expect(tech(page).locator('.lv-row.lv-short')).toHaveCount(0);
    await page.setViewportSize({ width: 360, height: 800 });
    await expect.poll(() => tech(page).locator('.lv-row.lv-short').count()).toBeGreaterThan(0);
    await checkNames(page);
  });

  test('DAILY keeps its chop-builder rows as they were (full names, no shortening)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'desktop', 'phone only');
    await page.setViewportSize({ width: 360, height: 800 });
    await openApp(page, { localState: beginner() });
    await openView(page, 'daily'); // Tuesday: the picking chop-builders
    await expect(page.locator('#panel-daily .lv-chop, #panel-daily .lv-short')).toHaveCount(0);
    await expect(page.locator('#panel-daily')).toContainText('10 Levels Of Alternate Picking');
  });

  test('desktop: never shortened; the link names are the full titles', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'desktop only');
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await techStep(page, 'drill');
    await expect(tech(page).locator('.lv-row.lv-short')).toHaveCount(0);
    expect(await tech(page).locator('.tech-step-drill .lv-list .nm a').evaluateAll((as) => as.map((a) => a.innerText))).toEqual([
      '10 Levels Of Alternate Picking', '10 Levels Of Sweep Picking', '10 Levels Of Legato', '10 Levels Of Economy Picking', '10 Levels Of Tapping',
    ]);
    // The Phase test names are unchanged.
    await techStep(page, 'prove');
    await expect(tech(page).locator('.tech-step-prove .lv-row').first()).toContainText('Alternate Picking');
  });
});
