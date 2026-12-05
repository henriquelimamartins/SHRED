// Slice 4.10s (DECISIONS D174, AUDIT-4.10 point 80): TECHNIQUE in four steps, as approved on the canvas
// "SHRED — TECHNIQUE · redesenho da página" (option A, questions Q1–Q6 of 4 Dec 2026).
// - The current phase as 01 Learn, 02 Drill, 03 Play, 04 Prove; one open at a time on desktop and phone.
// - The step open by default is the first with something left; a chosen step stays while the app is open, also after
//   its last item is done; nothing is saved (page state only).
// - Phase 0: Play dimmed; Phase 4: Learn dimmed (no concept videos); a dimmed step cannot be opened.
// - Rows: done items in grey without a line through; "target: level n" under the name; − / + always visible.
// - Prove in technique order, the Ultimate Technique Workout last as the "Final test" (emphasis only, D20).
// Calculations are unchanged (technique.spec.js, D20). Firebase is stubbed; nothing leaves the machine.
const { test, expect } = require('@playwright/test');
const { openApp, openView, localSaved, settle, cloudWrites, unexpectedConsoleErrors, techStep, STORAGE_KEY } = require('./support/app');
const { baseState, checksFor, levels, phaseKeys, CHOP_KEYS } = require('./support/fixtures');

const tech = (page) => page.locator('#panel-technique');
const openId = (page) => tech(page).locator('.tech-step-btn[aria-selected="true"]').getAttribute('data-step');

const beginner = (checks, extra = {}) => baseState({ phaseIndex: 1, checks: checksFor(checks), ...extra });

test('the first step with something left opens by default (Learn, then Drill, Play, Prove)', async ({ page }) => {
  const monitor = await openApp(page, { localState: beginner(['p1.c.0']) });
  await openView(page, 'technique');
  expect(await openId(page)).toBe('learn');
  await expect(tech(page).locator('.tech-step:visible')).toHaveCount(1);
  expect(monitor.pageErrors).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('Learn and Drill done: Play opens; everything but the test done: Prove opens', async ({ page }) => {
  const learnDrill = ['p1.c.0', 'p1.c.1', 'p1.c.2', 'p1.c.3', 'p1.e.0', 'p1.e.1', 'p1.e.2', 'p1.e.3'];
  await openApp(page, { localState: beginner(learnDrill, { chop: levels(CHOP_KEYS, 3) }) });
  await openView(page, 'technique');
  expect(await openId(page)).toBe('play');
});

test('everything but the test done: Prove opens', async ({ page }) => {
  await openApp(page, { localState: beginner(phaseKeys(1), { chop: levels(CHOP_KEYS, 3) }) });
  await openView(page, 'technique');
  expect(await openId(page)).toBe('prove');
});

test('finishing the last item of the open step does not move to the next step', async ({ page }) => {
  await openApp(page, { localState: beginner(['p1.c.0', 'p1.c.1', 'p1.c.2']) });
  await openView(page, 'technique');
  expect(await openId(page)).toBe('learn');
  await tech(page).locator('[data-action="togm"][data-key="p1.c.3"]').click();
  await settle(page);
  expect(await openId(page)).toBe('learn');
  await expect(tech(page).locator('[data-key="p1.c.3"]')).toHaveText('✓ Watched');
  await expect(tech(page).locator('#tech-tab-learn .ts-long')).toHaveText('4 of 4');
});

test('a chosen step stays open across pages; it is page state only (nothing saved, device or cloud)', async ({ page }) => {
  await openApp(page, { localState: beginner(['p1.c.0']) });
  await openView(page, 'technique');
  const before = await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY);
  await techStep(page, 'play');
  await expect(tech(page).locator('#tech-tab-play')).toBeFocused();
  await openView(page, 'daily');
  await openView(page, 'technique');
  expect(await openId(page)).toBe('play');
  for (const s of ['drill', 'prove', 'learn']) await techStep(page, s);
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBe(before);
  expect(await cloudWrites(page)).toEqual([]);
  const saved = await localSaved(page);
  expect(saved.techStep).toBeUndefined();
});

test('the step bar is a tab list; the open step is its tab panel', async ({ page }) => {
  await openApp(page, { localState: beginner([]) });
  await openView(page, 'technique');
  await expect(tech(page).locator('.tech-steps')).toHaveAttribute('role', 'tablist');
  await expect(tech(page).locator('.tech-step-btn[role="tab"]')).toHaveCount(4);
  await expect(tech(page).locator('#tech-step-panel-learn')).toHaveAttribute('aria-labelledby', 'tech-tab-learn');
  await expect(tech(page).locator('#tech-step-panel-learn')).toBeVisible();
  await expect(tech(page).locator('#tech-step-panel-drill')).toBeHidden();
  await expect(tech(page).locator('#tech-tab-drill')).toHaveAttribute('aria-controls', 'tech-step-panel-drill');
  await expect(tech(page).locator('#tech-tab-learn')).toHaveAttribute('aria-label', '01 Learn, Concept videos, 0 of 4 done');
  // Titles in white, never all red (D174 point 3).
  const color = await tech(page).locator('#tech-step-panel-learn .tech-step-h').evaluate((h) => getComputedStyle(h).color);
  expect(color).toBe('rgb(255, 255, 255)');
});

test('segments: one per item, red for each done one', async ({ page }) => {
  await openApp(page, { localState: beginner(['p1.c.0', 'p1.c.1', 'p1.s.0'], { chop: { alt: 3, sweep: 0, legato: 0, econ: 0, tap: 0 } }) });
  await openView(page, 'technique');
  const segs = async (id) => tech(page).locator(`#tech-tab-${id} .ts-bar span`).evaluateAll((s) => s.map((x) => x.classList.contains('on') ? 1 : 0));
  expect(await segs('learn')).toEqual([1, 1, 0, 0]);
  expect(await segs('drill')).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0]);
  expect(await segs('play')).toEqual([1, 0, 0, 0, 0]);
  expect(await segs('prove')).toEqual([0, 0, 0, 0, 0, 0]);
});

test('done items stay visible in grey, without a line through', async ({ page }) => {
  await openApp(page, { localState: beginner(['p1.c.0']) });
  await openView(page, 'technique');
  const done = tech(page).locator('.itxt.done a').first();
  await expect(done).toHaveText('Alternate Picking (Part 1)');
  const deco = await done.evaluate((a) => getComputedStyle(a).textDecorationLine);
  expect(deco).not.toContain('line-through');
  await expect(done).toHaveCSS('color', 'rgb(160, 160, 170)');
});

test('Prove: technique order, the Ultimate Technique Workout last as the final test; "target: level n"', async ({ page, isMobile }) => {
  await openApp(page, { localState: beginner([], { testLevel: { alt: 2, sweep: 1, legato: 0, econ: 3, tap: 0, ult: 0 } }) });
  await openView(page, 'technique');
  await techStep(page, 'prove');
  const prove = tech(page).locator('.tech-step-prove');
  await expect(prove.locator('.lv-row .nm a')).toHaveText(['Alternate Picking', 'Economy Picking', 'Sweep Picking', 'Legato', 'Tapping', 'Ultimate Technique Workout']);
  await expect(prove.locator('.lv-row .lvl')).toHaveText(['2 / 5', '3 / 5', '1 / 5', '0 / 5', '0 / 5', '0 / 5']);
  await expect(prove.locator('.lv-row .lvl.hit')).toHaveCount(2);
  await expect(prove.locator('.lv-final-row')).toHaveCount(1);
  await expect(prove.locator('.lv-final-row')).toContainText('Final test');
  await expect(prove.locator('.lv-final-row b')).toContainText('target: level 2');
  // − / + are always visible, with names for screen readers.
  await expect(prove.locator('[data-action="test"][data-d="-1"]')).toHaveCount(6);
  await expect(prove.locator('[data-action="test"][data-t="ult"][data-d="1"]')).toHaveAttribute('aria-label', 'Raise Ultimate Technique Workout level');
  await expect(prove.locator('[data-action="test"][data-t="alt"][data-d="-1"]')).toHaveText('−');
  // Desktop: the tag beside the name; phone: "Final test · target: level 2" under it.
  if (isMobile) await expect(prove.locator('.lv-final-phone')).toBeVisible();
  else await expect(prove.locator('.lv-final-desk')).toBeVisible();
});

test('the final test is emphasis only: the phase advances when all six reach the level (D20 unchanged)', async ({ page }) => {
  const state = baseState({ phaseIndex: 1, checks: checksFor(phaseKeys(1)), chop: levels(CHOP_KEYS, 3), testLevel: { alt: 2, sweep: 2, legato: 2, econ: 2, tap: 1, ult: 2 } });
  await openApp(page, { localState: state });
  await openView(page, 'technique');
  await techStep(page, 'prove');
  await tech(page).locator('.tech-step-prove [data-action="test"][data-t="tap"][data-d="1"]').click();
  await expect(page.locator('#toast')).toHaveText('Phase unlocked: Intermediate!');
  expect((await localSaved(page)).phaseIndex).toBe(2);
  // A new phase picks its step again: Intermediate starts on Learn.
  expect(await openId(page)).toBe('learn');
});

test('Phase 0: Learn = prerequisites + warm-up; Play dimmed and closed; Drill and Prove without counts', async ({ page }) => {
  await openApp(page, { localState: baseState({ checks: checksFor(['p0.pre.0']) }) });
  await openView(page, 'technique');
  await expect(tech(page).locator('.tech-step-btn .ts-name')).toHaveText(['Learn', 'Drill', 'Play', 'Prove']);
  const play = tech(page).locator('#tech-tab-play');
  await expect(play).toBeDisabled();
  await expect(play).toHaveClass(/off/);
  await expect(play).toHaveCSS('border-top-style', 'dashed');
  await play.click({ force: true });
  expect(await openId(page)).toBe('learn');
  await expect(tech(page).locator('#tech-tab-drill .ts-bar span.on, #tech-tab-prove .ts-bar span.on')).toHaveCount(0);
});

test('Phase 4 (Pro): Learn dimmed (no concept videos); Drill opens', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 4 }) });
  await openView(page, 'technique');
  await expect(tech(page).locator('#tech-tab-learn')).toBeDisabled();
  await expect(tech(page).locator('#tech-tab-learn .ts-what')).toHaveText('Not in this phase');
  expect(await openId(page)).toBe('drill');
  await expect(tech(page).locator('#tech-tab-drill')).toHaveAttribute('aria-label', '02 Drill, Exercises · chop-builders, 0 of 11 done');
});

test('All phases: an open phase lists its steps in order; dimmed steps are left out (Phase 0 has no Play)', async ({ page }) => {
  await openApp(page, { localState: beginner([]) });
  await openView(page, 'technique');
  await tech(page).locator('.tech-links [data-sub="phases"]').click();
  await tech(page).locator('[data-acc="tp0"]').click();
  const p0 = tech(page).locator('.acc:has(> [data-acc="tp0"]) > .accbody');
  await expect(p0.locator('.tech-step-h')).toHaveText(['01 · Learn', '02 · Drill', '04 · Prove']);
  await expect(p0.locator('.tech-phase-step-drill .lv-row b').first()).toHaveText('lifetime level');
  await tech(page).locator('[data-acc="tp4"]').click();
  const p4 = tech(page).locator('.acc:has(> [data-acc="tp4"]) > .accbody');
  await expect(p4.locator('.tech-step-h')).toHaveText(['02 · Drill', '03 · Play', '04 · Prove']);
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone layout');
  for (const w of [360, 375, 390]) {
    test(`the four steps fit on one row at ${w} px with the real Oswald, nothing cut`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await openApp(page, { localState: beginner(['p1.c.0']), oswald: true });
      await openView(page, 'technique');
      await page.evaluate(() => document.fonts.ready);
      const boxes = await tech(page).locator('.tech-step-btn').evaluateAll((bs) => bs.map((b) => {
        const r = b.getBoundingClientRect();
        const cut = [...b.querySelectorAll('.ts-num,.ts-name,.ts-count')].some((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > r.right);
        return { top: Math.round(r.top), h: Math.round(r.height), cut };
      }));
      expect(new Set(boxes.map((b) => b.top)).size).toBe(1);
      for (const b of boxes) { expect(b.cut).toBe(false); expect(b.h).toBeGreaterThanOrEqual(44); }
      const doc = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(doc).toBeLessThanOrEqual(w);
    });
  }
});
