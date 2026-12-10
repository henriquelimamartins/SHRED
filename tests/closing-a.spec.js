// Slice 4.10ac (DECISIONS D184; points 106, 107, 108 of the owner's closing pass, project doc AUDIT-4.10-closing.md):
// - TECHNIQUE's three sub-pages go back with "‹ Current phase" (was "‹ Technique"); THEORY keeps "‹ Theory".
// - Six exercises show their long names from 768 px (TECHNIQUE Drill, All phases, DAILY's rotation) and the short
//   names of D177 on the phone; the accessible name is the long one everywhere; links and state keys unchanged.
// - Essential Skills: the other days' names in --text-2, today's white; on Saturday and Sunday a card in the "today"
//   style above the tiles, and no footer.
// Display only: nothing is written. Firebase is stubbed; nothing leaves the machine. Clock: Tue 10 Nov 2026.
// The one-line fit of the long names was measured with the real Inter and Oswald when the slice was built (768, 1024,
// 1440 px); it is not asserted here because the GitHub CI has no Inter (text widths differ there).
const { test, expect } = require('@playwright/test');
const { openApp, openView, settle, localSaved, cloudWrites, unexpectedConsoleErrors, techPart, techStep } = require('./support/app');
const { baseState } = require('./support/fixtures');

const tech = (page) => page.locator('#panel-technique');
const daily = (page) => page.locator('#panel-daily');
const MONDAY = '2026-11-09T12:00:00Z';
const SATURDAY = '2026-11-14T12:00:00Z';
const SUNDAY = '2026-11-15T12:00:00Z';

// [phase, index, short (phone), long (from 768 px), link]
const NAMES = [
  [1, 1, 'Melodic Soloing', 'Melodic vs Shred Soloing (Melodic)', 'https://tinyurl.com/4mttk257'],
  [1, 2, 'Simple Soloing', 'Simple vs Complex Soloing (Simple)', 'https://tinyurl.com/yd3pumbx'],
  [1, 3, 'Tornado Of Souls (Easy)', 'Tornado Of Souls (Simplified)', 'https://tinyurl.com/mpaes6yj'],
  [2, 1, 'ABBA Neoclassical Solo', 'ABBA Neoclassical (Solo)', 'https://tinyurl.com/5n7fftb4'],
  [3, 3, 'Shred Soloing', 'Melodic vs Shred Soloing (Shred)', 'https://tinyurl.com/4mttk257'],
  [3, 4, 'Complex Soloing', 'Simple vs Complex Soloing (Complex)', 'https://tinyurl.com/yd3pumbx'],
];

/** Checks one exercise row: the name a user sees for the device, the link's accessible name (always the long one),
 *  the same link and the same state key on its Mastered button. */
async function checkRow(scope, isMobile, [ph, i, short, long, url]) {
  const link = scope.getByRole('link', { name: long, exact: true });
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', url);
  await expect(link.locator('.nm-long')).toHaveText(long);
  await expect(link.locator('.nm-short')).toHaveText(short);
  await expect(link.locator('.nm-short')).toHaveAttribute('aria-hidden', 'true');
  if (isMobile) {
    await expect(link.locator('.nm-short')).toBeVisible();
    await expect(link.locator('.nm-long')).toHaveCSS('position', 'absolute'); // visually hidden, still read
  } else {
    await expect(link.locator('.nm-long')).toBeVisible();
    await expect(link.locator('.nm-short')).toBeHidden();
  }
  const row = link.locator('xpath=ancestor::li[1]');
  await expect(row.locator('button.mbtn')).toHaveAttribute('data-key', `p${ph}.e.${i}`);
}

test.describe('106 · "‹ Current phase"', () => {
  test('the three TECHNIQUE sub-pages go back with "Current phase"; nothing written', async ({ page }) => {
    const state = baseState({ phaseIndex: 1 });
    const monitor = await openApp(page, { localState: state });
    await openView(page, 'technique');
    for (const id of ['phases', 'essentials', 'settings']) {
      await techPart(page, id);
      const back = tech(page).locator(`.tech-part-${id} .tech-back`);
      await expect(back).toBeVisible();
      await expect(back).toHaveText('Current phase');
      await expect(tech(page).getByRole('button', { name: 'Current phase', exact: true })).toBeVisible();
      await expect(tech(page).locator('.tech-back:visible', { hasText: 'Technique' })).toHaveCount(0);
      await back.click();
      await settle(page);
      await expect(tech(page).locator('.tech-steps')).toBeVisible();
    }
    expect(await localSaved(page)).toEqual(state);
    expect(await cloudWrites(page)).toEqual([]);
    expect(monitor.pageErrors).toEqual([]);
    expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  });
});

test.describe('107 · long exercise names from 768 px', () => {
  for (const ph of [1, 2, 3]) {
    test(`TECHNIQUE Drill, Phase ${ph}: long names on desktop, short on the phone; same links and keys`, async ({ page, isMobile }) => {
      await openApp(page, { localState: baseState({ phaseIndex: ph }) });
      await openView(page, 'technique');
      await techStep(page, 'drill');
      for (const n of NAMES.filter((x) => x[0] === ph)) await checkRow(tech(page).locator('.tech-step-drill'), isMobile, n);
    });
  }

  test('TECHNIQUE All phases: the same rule in an open phase', async ({ page, isMobile }) => {
    await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
    await openView(page, 'technique');
    await techPart(page, 'phases');
    for (const i of [2, 3]) { await tech(page).locator(`[data-acc="tp${i}"]`).click(); await settle(page); }
    const phases = tech(page).locator('.tech-part-phases');
    for (const n of NAMES.filter((x) => x[0] > 1)) await checkRow(phases, isMobile, n);
  });

  test('a width of exactly 768 px shows the long names', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a desktop window resized to the breakpoint');
    await page.setViewportSize({ width: 768, height: 900 });
    await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
    await openView(page, 'technique');
    await techStep(page, 'drill');
    for (const n of NAMES.filter((x) => x[0] === 1)) await checkRow(tech(page).locator('.tech-step-drill'), false, n);
  });

  for (const [now, day] of [[MONDAY, 'Monday'], ['2026-11-10T12:00:00Z', 'Tuesday']]) {
    test(`DAILY rotation on ${day} (Phase 1): the same names`, async ({ page, isMobile }) => {
      await openApp(page, { localState: baseState({ phaseIndex: 1 }), now });
      await openView(page, 'daily');
      for (const n of NAMES.filter((x) => x[0] === 1)) await checkRow(daily(page), isMobile, n);
    });
  }

  test('DAILY rotation, Phase 3: the same names; marking writes the same key as before', async ({ page, isMobile }) => {
    await openApp(page, { localState: baseState({ phaseIndex: 3 }) });
    await openView(page, 'daily');
    for (const n of NAMES.filter((x) => x[0] === 3)) await checkRow(daily(page), isMobile, n);
    await daily(page).locator('button.mbtn[data-key="p3.e.3"]').click();
    await settle(page);
    expect(Object.keys((await localSaved(page)).checks)).toContain('p3.e.3');
  });

  test('the other names of 4.10v are unchanged (no long name for them)', async ({ page }) => {
    await openApp(page, { localState: baseState({ phaseIndex: 2 }) });
    await openView(page, 'technique');
    await techStep(page, 'learn');
    await expect(tech(page).locator('.tech-step-learn .itxt').first()).toHaveText('Alternate Picking (Part 2)');
    await techStep(page, 'drill');
    await expect(tech(page).locator('.tech-step-drill .nm-long')).toHaveCount(1); // only the ABBA solo in Phase 2
    await techStep(page, 'play');
    await expect(tech(page).locator('.tech-step-play .itxt a', { hasText: 'Mr. Crowley' })).toHaveCount(1);
    await expect(tech(page).locator('.tech-step-play .nm-long')).toHaveCount(0);
  });
});

test.describe('108 · Essential Skills', () => {
  test('(a) the other days\' names in --text-2, today\'s white; weekdays have no weekend card and keep the footer', async ({ page }) => {
    await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
    await openView(page, 'technique');
    await techPart(page, 'essentials');
    const part = tech(page).locator('.tech-part-essentials');
    await expect(part.locator('.ess-tile.cur .ess-name')).toHaveCSS('color', 'rgb(242, 242, 244)');
    const others = part.locator('.ess-tile:not(.cur) .ess-name');
    await expect(others).toHaveCount(4);
    for (let i = 0; i < 4; i++) await expect(others.nth(i)).toHaveCSS('color', 'rgb(212, 212, 218)');
    await expect(part.locator('.ess-weekend')).toHaveCount(0);
    await expect(part.locator('.ess-foot')).toHaveText('Weekends: no micro-dose.');
  });

  for (const [now, day] of [[SATURDAY, 'Saturday'], [SUNDAY, 'Sunday']]) {
    test(`(b) ${day}: the weekend card above the tiles, no footer; nothing written`, async ({ page }) => {
      const monitor = await openApp(page, { localState: baseState({ phaseIndex: 1 }), now });
      await openView(page, 'technique');
      await settle(page);
      const before = await localSaved(page); // the start-up's own new-day save, if any, is already done
      await techPart(page, 'essentials');
      const part = tech(page).locator('.tech-part-essentials');
      const card = part.locator('.ess-weekend');
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute('aria-current', 'date');
      await expect(card.locator('.ess-day')).toHaveText(`${day} · Today`);
      await expect(card.locator('.ess-weekend-title')).toHaveText('No skill today');
      await expect(card.locator('.ess-weekend-note')).toHaveText('Weekends have no micro-dose. Ear Training is back on Monday.');
      await expect(card.locator('.ess-ic svg')).toHaveCount(1);
      await expect(card).toHaveCSS('border-top-color', 'rgb(229, 72, 77)');
      // Above the five tiles; no tile is today; every name in --text-2; the footer is left out.
      const cardBox = await card.boundingBox();
      const tileBox = await part.locator('.ess-tile').first().boundingBox();
      expect(cardBox.y + cardBox.height).toBeLessThanOrEqual(tileBox.y);
      await expect(part.locator('.ess-tile')).toHaveCount(5);
      await expect(part.locator('.ess-tile.cur')).toHaveCount(0);
      for (let i = 0; i < 5; i++) await expect(part.locator('.ess-name').nth(i)).toHaveCSS('color', 'rgb(212, 212, 218)');
      await expect(part.locator('.ess-foot')).toHaveCount(0);
      // The card stays inside the page width (no sideways overflow on the phone).
      const pw = await page.evaluate(() => document.documentElement.clientWidth);
      expect(cardBox.x + cardBox.width).toBeLessThanOrEqual(pw);
      await settle(page);
      expect(await localSaved(page)).toEqual(before);
      expect(await cloudWrites(page)).toEqual([]);
      expect(monitor.pageErrors).toEqual([]);
      expect(unexpectedConsoleErrors(monitor)).toEqual([]);
    });
  }
});
