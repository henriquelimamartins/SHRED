// Slice 4.10q (D171, AUDIT-4.10 points 50-53): LIBRARY section rows as the 4.10 board, header texts, and on desktop
// an open section that fills the page under "‹ Library".
// (1) Each row: an icon tile on the left (headphones = Listening Vault, info = Guide, play = the BHGS video sections,
//     file = Documents), the title with its line under it; no "Rewritten in Phase 7" tag.
// (2) Lines (owner): "Inspiration & Riffs", "How This App Works", "Intervals, Modes & Chords", "Songwriting & Production",
//     "Extras & Workouts", "Cheat Sheet · Scales Handbook"; no title or line runs to two lines at any width (real Oswald).
// (3) Eyebrow "Resources"; the pack lede with a colon.
// (4) Desktop (from 768 px): an open section hides the others, the header, the lede and the group headings; "‹ Library"
//     closes it; the Listening Vault's four cards 2 × 2 from 1024 px. The phone keeps the accordion in place.
const { test, expect } = require('@playwright/test');
const { openApp, openView, settle, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { progressState } = require('./support/fixtures');

const lib = (page) => page.locator('#panel-library');
const row = (page, acc) => lib(page).locator(`.lib-head[data-acc="${acc}"]`);
const back = (page) => lib(page).locator('.lib-back');

const ROWS_PACK = [
  ['listening', 'Listening Vault', 'Inspiration & Riffs', 'headphones'],
  ['guide', 'Guide & Info', 'How This App Works', 'info'],
  ['theory', 'Theory Track', 'Intervals, Modes & Chords', 'play'],
  ['creative', 'Creative', 'Songwriting & Production', 'play'],
  ['bonuslib', 'Bonus Content', 'Extras & Workouts', 'play'],
  ['documents', 'Documents', 'Cheat Sheet · Scales Handbook', 'file'],
];
// The first path of each tile icon, to tell the four icons apart.
const ICON_START = { headphones: 'M4 16v-4', info: 'M12 3a9', play: 'M8 5.5v13', file: 'M7 3h7' };

async function rowsNow(page) {
  return lib(page).locator('.lib-head').evaluateAll((hs) => hs.map((h) => {
    const tile = h.querySelector('.lib-tile'), b = h.querySelector('b'), sub = h.querySelector('.lib-sub');
    return {
      acc: h.dataset.acc, title: b.textContent, sub: sub.textContent,
      icon: tile.querySelector('svg path').getAttribute('d'),
      tileRight: tile.getBoundingClientRect().right, textLeft: b.getBoundingClientRect().left,
      titleBottom: b.getBoundingClientRect().bottom, subTop: sub.getBoundingClientRect().top,
      subLeft: sub.getBoundingClientRect().left, titleLeft: b.getBoundingClientRect().left,
    };
  }));
}

// Lines of text a box takes (height / line height).
async function lineCounts(page) {
  return lib(page).locator('.lib-head').evaluateAll((hs) => hs.map((h) => {
    const n = (el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
    return { acc: h.dataset.acc, title: n(h.querySelector('b')), sub: n(h.querySelector('.lib-sub')) };
  }));
}

test('rows as the 4.10 board: icon tile on the left, the title with its line under it, the approved lines', async ({ page }) => {
  const monitor = await openApp(page);
  await openView(page, 'library');
  const rows = await rowsNow(page);
  expect(rows.map((r) => [r.acc, r.title, r.sub])).toEqual(ROWS_PACK.map((r) => r.slice(0, 3)));
  rows.forEach((r, i) => {
    expect(r.icon.startsWith(ICON_START[ROWS_PACK[i][3]]), r.acc).toBe(true);
    expect(r.textLeft, `${r.acc}: text right of the tile`).toBeGreaterThan(r.tileRight);
    expect(r.subTop, `${r.acc}: line under the title`).toBeGreaterThanOrEqual(r.titleBottom - 1);
    expect(Math.abs(r.subLeft - r.titleLeft), `${r.acc}: line starts under the title`).toBeLessThan(1);
  });
  await expect(lib(page)).not.toContainText('Rewritten in Phase 7');
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  expect(monitor.pageErrors).toEqual([]);
});

test('pack off: only the Vault and Guide rows, with the same lines', async ({ page }) => {
  await openApp(page, { bhgsPack: false });
  await openView(page, 'library');
  expect((await rowsNow(page)).map((r) => [r.acc, r.title, r.sub])).toEqual(ROWS_PACK.slice(0, 2).map((r) => r.slice(0, 3)));
});

test('header: eyebrow "Resources" on desktop; the lede with a colon', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'library');
  await expect(lib(page).locator('.page-eyebrow')).toHaveText('Resources');
  if (!isMobile) await expect(lib(page).locator('.page-eyebrow')).toBeVisible();
  await expect(lib(page).locator('.lib-lede')).toHaveText('Browse and check off any item, anytime: it all counts toward the same progress as Daily Practice.');
});

test.describe('one line at every width (real Oswald)', () => {
  test.skip(({ isMobile }) => isMobile, 'widths are set by hand; run once');
  for (const bhgsPack of [true, false]) {
    test(`no title or line runs to two lines, 360 to 1440 px (pack ${bhgsPack ? 'on' : 'off'})`, async ({ page }) => {
      await openApp(page, { oswald: true, bhgsPack });
      await openView(page, 'library');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.fonts.check('600 17px Oswald'))).toBe(true);
      for (const w of [360, 375, 390, 768, 1024, 1180, 1440]) {
        await page.setViewportSize({ width: w, height: 900 });
        await settle(page);
        for (const r of await lineCounts(page)) {
          expect(r.title, `${w} px · ${r.acc} title`).toBe(1);
          expect(r.sub, `${w} px · ${r.acc} line`).toBe(1);
        }
      }
    });
  }
});

test('desktop: closed rows side by side are the same height (1440 and 1180 px)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'two columns are the desktop layout');
  await openApp(page, { oswald: true });
  await openView(page, 'library');
  for (const w of [1440, 1180]) {
    await page.setViewportSize({ width: w, height: 900 });
    await settle(page);
    const cols = await lib(page).locator('.lib-col').evaluateAll((cs) => cs.map((c) =>
      [...c.querySelectorAll('.lib-sec')].map((s) => { const r = s.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height) }; })));
    for (let i = 0; i < cols[0].length; i++) {
      expect(cols[0][i].top, `${w} px row ${i + 1} level`).toBe(cols[1][i].top);
      expect(cols[0][i].h, `${w} px row ${i + 1} height`).toBe(cols[1][i].h);
    }
  }
});

test('desktop: an open section fills the page under "‹ Library", which brings the overview back', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await openApp(page);
  await openView(page, 'library');
  await expect(back(page)).toHaveCount(0);
  for (const [acc] of ROWS_PACK) {
    await row(page, acc).click();
    await expect(row(page, acc)).toHaveAttribute('aria-expanded', 'true');
    await expect(back(page)).toBeVisible();
    await expect(back(page)).toHaveText('Library');
    await expect(back(page)).toBeFocused();
    expect(Math.round((await back(page).boundingBox()).height)).toBeGreaterThanOrEqual(44);
    await expect(lib(page).locator('.lib-sec:visible')).toHaveCount(1);
    await expect(lib(page).locator('.lib-sec.lib-sec-focus .lib-body')).toBeVisible();
    for (const sel of ['.page-head', '.lib-lede', '.lib-col-head']) await expect(lib(page).locator(sel).first()).toBeHidden();
    // The section spans the page's width (both columns).
    const w = await lib(page).evaluate((p) => ({ sec: p.querySelector('.lib-sec-focus').getBoundingClientRect().width, cols: p.querySelector('.lib-cols').getBoundingClientRect().width }));
    expect(Math.abs(w.sec - w.cols), acc).toBeLessThan(2);
    await back(page).click();
    await expect(back(page)).toHaveCount(0);
    await expect(lib(page).locator('.lib-sec:visible')).toHaveCount(6);
    await expect(lib(page).locator('.page-head')).toBeVisible();
    await expect(row(page, acc)).toBeFocused();
    await expect(row(page, acc)).toHaveAttribute('aria-expanded', 'false');
  }
});

test('desktop: the open section\'s own row closes it too', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await openApp(page);
  await openView(page, 'library');
  await row(page, 'guide').click();
  await row(page, 'guide').click();
  await expect(lib(page).locator('.lib-sec:visible')).toHaveCount(6);
  await expect(row(page, 'guide')).toBeFocused();
});

test('desktop: the open Listening Vault shows its four cards 2 × 2 at 1440 and 1024 px', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await openApp(page);
  await openView(page, 'library');
  await row(page, 'listening').click();
  for (const w of [1440, 1024]) {
    await page.setViewportSize({ width: w, height: 900 });
    await settle(page);
    const boxes = await lib(page).locator('.lib-group-vault').evaluateAll((g) => g.map((x) => { const r = x.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y) }; }));
    expect(boxes).toHaveLength(4);
    expect(new Set(boxes.map((b) => b.x)).size, `${w} px: two columns`).toBe(2);
    expect(new Set(boxes.map((b) => b.y)).size, `${w} px: two rows`).toBe(2);
  }
});

test('phone: sections open in place; the others, the header and the lede stay; no "‹ Library"', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page);
  await openView(page, 'library');
  await row(page, 'theory').click();
  await expect(row(page, 'theory')).toHaveAttribute('aria-expanded', 'true');
  await expect(back(page)).toBeHidden();
  await expect(lib(page).locator('.lib-sec:visible')).toHaveCount(6);
  await expect(lib(page).locator('.page-title')).toBeVisible();
  await expect(lib(page).locator('.lib-lede')).toBeVisible();
  await expect(lib(page).locator('.page-eyebrow')).toBeHidden(); // "‹ More" shows instead (4.8a)
  await expect(lib(page).locator('.page-back')).toBeVisible();
  await row(page, 'creative').click();
  await expect(lib(page).locator('.lib-sec.open')).toHaveCount(2);
});

test('opening and closing sections writes nothing', async ({ page }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  const before = await localSaved(page);
  await openView(page, 'library');
  await row(page, 'documents').click();
  if (await back(page).isVisible()) await back(page).click(); else await row(page, 'documents').click();
  await row(page, 'listening').click();
  await row(page, 'listening').click();
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
});
