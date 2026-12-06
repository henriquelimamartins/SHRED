// Slice 4.10w (D178, AUDIT-4.10 points 82 and 89): LIBRARY without the Listening Vault, option A.
// (1) The Vault is gone: no row, no data file loaded, no Vault text anywhere in LIBRARY or MORE.
// (2) Guide & Info runs the full width on top; under it the "BHGS pack" heading and its four rows, two by two from
//     1180 px, one column below and on the phone.
// (3) An opened BHGS section stays in its own cell; the row beside it keeps its own height (no stretch).
// (4) Pack off: Guide & Info only, no group heading, the lede "A guide to how the app works.".
// Nothing is written (LIBRARY is read-only until a mark is pressed; covered in library-structure.spec.js too).
const { test, expect } = require('@playwright/test');
const { openApp, openView, settle, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { progressState } = require('./support/fixtures');

const lib = (page) => page.locator('#panel-library');
const row = (page, acc) => lib(page).locator(`.lib-head[data-acc="${acc}"]`);
const sec = (page, acc) => lib(page).locator(`.lib-sec:has(> .lib-head[data-acc="${acc}"])`);
const box = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; });

test('the Listening Vault is gone: no row, no data file requested, no Vault text', async ({ page }) => {
  const requested = [];
  page.on('request', (r) => requested.push(r.url()));
  const monitor = await openApp(page);
  await openView(page, 'library');
  await expect(lib(page).locator('[data-acc="listening"]')).toHaveCount(0);
  await expect(lib(page)).not.toContainText('Listening');
  expect(requested.filter((u) => u.includes('/js/data/listening.js'))).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  expect(monitor.pageErrors).toEqual([]);
});

test('Guide & Info runs the full width on top, then the "BHGS pack" heading and its four rows', async ({ page }) => {
  await openApp(page);
  await openView(page, 'library');
  const guide = await box(sec(page, 'guide'));
  const head = await box(lib(page).locator('.lib-pack .lib-col-head'));
  const grid = await box(lib(page).locator('.lib-pack-grid'));
  expect(head.y, 'the heading comes after the Guide row').toBeGreaterThan(guide.y + guide.h - 1);
  expect(Math.abs(guide.x - grid.x), 'same left edge').toBeLessThan(2);
  expect(Math.abs(guide.w - grid.w), 'Guide as wide as the BHGS grid').toBeLessThan(2);
  await expect(lib(page).locator('.lib-pack .lib-col-title')).toHaveText('BHGS pack');
  await expect(lib(page).locator('.lib-pack .lib-col-sub')).toHaveText("Bradley Hall's Guitar School · Patreon");
  await expect(lib(page).locator('.lib-pack-grid > .lib-sec')).toHaveCount(4);
});

test('desktop: two by two from 1180 px, one column below', async ({ page, isMobile }) => {
  test.skip(isMobile, 'window widths are set by hand on the desktop project');
  await openApp(page);
  await openView(page, 'library');
  for (const [w, cols] of [[1440, 2], [1180, 2], [1179, 1], [1024, 1], [768, 1]]) {
    await page.setViewportSize({ width: w, height: 900 });
    await settle(page);
    const xs = await lib(page).locator('.lib-pack-grid > .lib-sec').evaluateAll((ss) => ss.map((s) => Math.round(s.getBoundingClientRect().x)));
    expect(new Set(xs).size, `${w} px`).toBe(cols);
  }
});

test('desktop: an opened BHGS section stays in its cell; the row beside it keeps its height', async ({ page, isMobile }) => {
  test.skip(isMobile, 'two by two is the desktop layout');
  await openApp(page);
  await openView(page, 'library');
  const closed = await box(sec(page, 'creative'));
  const theoryBefore = await box(sec(page, 'theory'));
  await row(page, 'theory').click();
  await expect(row(page, 'theory')).toHaveAttribute('aria-expanded', 'true');
  const theory = await box(sec(page, 'theory'));
  const creative = await box(sec(page, 'creative'));
  expect(theory.x).toBe(theoryBefore.x);
  expect(theory.w).toBe(theoryBefore.w);
  expect(theory.h).toBeGreaterThan(closed.h + 100);
  expect(creative.y, 'Creative stays beside Theory Track').toBe(theory.y);
  expect(creative.h, 'Creative is not stretched').toBe(closed.h);
});

test('pack off: Guide & Info only, no group heading, the pack-free lede', async ({ page }) => {
  await openApp(page, { bhgsPack: false });
  await openView(page, 'library');
  expect(await lib(page).locator('.lib-head').evaluateAll((hs) => hs.map((h) => h.dataset.acc))).toEqual(['guide']);
  await expect(lib(page).locator('.lib-col-title, .lib-pack')).toHaveCount(0);
  await expect(lib(page).locator('.lib-lede')).toHaveText('A guide to how the app works.');
  await row(page, 'guide').click();
  await expect(lib(page).locator('.lib-group-text')).toContainText('The app rests on two pillars');
  await expect(lib(page)).not.toContainText('Listening Vault');
});

test('opening every section writes nothing', async ({ page }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  const before = await localSaved(page);
  await openView(page, 'library');
  for (const acc of ['guide', 'theory', 'creative', 'bonuslib', 'documents']) await row(page, acc).click();
  await expect(lib(page).locator('.lib-sec.open')).toHaveCount(5);
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
});
