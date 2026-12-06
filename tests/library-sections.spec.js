// Slice 4.10q (D171, AUDIT-4.10 points 50-52): LIBRARY section rows as the 4.10 board and header texts.
// Slice 4.10r (D173): point 53 reversed by the owner; sections open in place on desktop as on the phone.
// Slice 4.10w (D178): the Listening Vault left the app; Guide & Info on top, the BHGS pack two by two from 1180 px.
// (1) Each row: an icon tile on the left (info = Guide, play = the BHGS video sections,
//     file = Documents), the title with its line under it; no "Rewritten in Phase 7" tag.
// (2) Lines (owner): "How This App Works", "Intervals, Modes & Chords", "Songwriting & Production",
//     "Extras & Workouts", "Cheat Sheet · Scales Handbook"; no title or line runs to two lines at any width (real Oswald).
// (3) Eyebrow "Resources"; the pack lede with a colon.
// (4) 4.10r: every section opens in place, in its column, on desktop and phone; the others, the header, the lede and the
//     group heading stays; no "‹ Library"; 4.10w: an open BHGS section stays in its own cell of the grid.
const { test, expect } = require('@playwright/test');
const { openApp, openView, settle, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { progressState } = require('./support/fixtures');

const lib = (page) => page.locator('#panel-library');
const row = (page, acc) => lib(page).locator(`.lib-head[data-acc="${acc}"]`);
const back = (page) => lib(page).locator('.lib-back, [data-action="libback"]');

const ROWS_PACK = [
  ['guide', 'Guide & Info', 'How This App Works', 'info'],
  ['theory', 'Theory Track', 'Intervals, Modes & Chords', 'play'],
  ['creative', 'Creative', 'Songwriting & Production', 'play'],
  ['bonuslib', 'Bonus Content', 'Extras & Workouts', 'play'],
  ['documents', 'Documents', 'Cheat Sheet · Scales Handbook', 'file'],
];
// The first path of each tile icon, to tell the four icons apart.
const ICON_START = { info: 'M12 3a9', play: 'M8 5.5v13', file: 'M7 3h7' };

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

test('pack off: only the Guide row, with the same line', async ({ page }) => {
  await openApp(page, { bhgsPack: false });
  await openView(page, 'library');
  expect((await rowsNow(page)).map((r) => [r.acc, r.title, r.sub])).toEqual(ROWS_PACK.slice(0, 1).map((r) => r.slice(0, 3)));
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

test('desktop: the BHGS rows side by side are level and the same height (1440 and 1180 px)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'two by two is the desktop layout');
  await openApp(page, { oswald: true });
  await openView(page, 'library');
  for (const w of [1440, 1180]) {
    await page.setViewportSize({ width: w, height: 900 });
    await settle(page);
    const secs = await lib(page).locator('.lib-pack-grid > .lib-sec').evaluateAll((ss) => ss.map((s) => { const r = s.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height) }; }));
    expect(secs).toHaveLength(4);
    for (const [a, b] of [[0, 1], [2, 3]]) {
      expect(secs[a].top, `${w} px pair ${a / 2 + 1} level`).toBe(secs[b].top);
      expect(secs[a].h, `${w} px pair ${a / 2 + 1} height`).toBe(secs[b].h);
    }
  }
});

test('every section opens in place, in its own place; the others, the header and the lede stay; no "‹ Library"', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'library');
  const place = (acc) => lib(page).locator(`.lib-sec:has(> .lib-head[data-acc="${acc}"])`).evaluate((s) => {
    const r = s.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) };
  });
  for (const [acc] of ROWS_PACK) {
    const before = await place(acc);
    await row(page, acc).click();
    await expect(row(page, acc)).toHaveAttribute('aria-expanded', 'true');
    await expect(row(page, acc)).toBeFocused();
    await expect(back(page)).toHaveCount(0);
    await expect(lib(page).locator('.lib-sec:visible')).toHaveCount(5);
    await expect(lib(page).locator('.page-title')).toBeVisible();
    await expect(lib(page).locator('.lib-lede')).toBeVisible();
    if (!isMobile) {
      await expect(lib(page).locator('.page-eyebrow')).toBeVisible();
      await expect(lib(page).locator('.lib-col-head').first()).toBeVisible();
    }
    // The open section keeps its place and width (its cell of the grid), with its body under its row.
    expect(await place(acc), acc).toEqual(before);
    await expect(lib(page).locator(`.lib-sec:has(> .lib-head[data-acc="${acc}"]) > .lib-body`)).toHaveCount(1);
    await row(page, acc).click();
    await expect(row(page, acc)).toHaveAttribute('aria-expanded', 'false');
    await expect(row(page, acc)).toBeFocused();
  }
});

test('several sections can be open at once, desktop and phone', async ({ page }) => {
  await openApp(page);
  await openView(page, 'library');
  await row(page, 'theory').click();
  await row(page, 'creative').click();
  await row(page, 'guide').click();
  await expect(lib(page).locator('.lib-sec.open')).toHaveCount(3);
  await expect(lib(page).locator('.lib-sec:visible')).toHaveCount(5);
});

test('phone: "‹ More" shows instead of the eyebrow', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page);
  await openView(page, 'library');
  await row(page, 'theory').click();
  await expect(lib(page).locator('.page-eyebrow')).toBeHidden(); // "‹ More" shows instead (4.8a)
  await expect(lib(page).locator('.page-back')).toBeVisible();
});

test('opening and closing sections writes nothing', async ({ page }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  const before = await localSaved(page);
  await openView(page, 'library');
  await row(page, 'documents').click();
  await row(page, 'documents').click();
  await row(page, 'guide').click();
  await row(page, 'guide').click();
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
});
