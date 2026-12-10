// Slice 4.10r (D173; AUDIT-4.10 points 54, 55, 56, 62, 63, 68, 74; slice B of the owner's final pass, D171 point 2).
// (54) Page titles 44 px on desktop, 26 px on the phone; the long titles (DAILY, HOME) still only where they fit on one
//      line (real Oswald).
// (55) Sidebar type as the board: "60 min", PILLARS / RESOURCES and the rail headings 11 px weight 500, the account
//      name weight 600, its sync line 12 px.
// (56) Sidebar: logo, Search and the account row fixed; the middle (menu + rails) scrolls; its last line fades while it
//      holds more than it shows; a thin line above the account row.
// (62) PROFILE card: name 20 px, sync line 13 px, photo ring 72 px.
// (63) Pillar headers on the phone end at most 120 px from the top (the HOME brand row is not a pillar header).
// (68) One back control: chevron + the parent page's name, muted grey, 44 px; TECHNIQUE's no longer red; THEORY's above
//      the title, without a border.
// (74) DAILY block heads: the dot between the minutes and "Practiced" is centred.
// Nothing here is stored or written.
const { test, expect } = require('@playwright/test');
const { openApp, openView, settle, techPart, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { TEST_USER, USER_DOC, progressState } = require('./support/fixtures');

const PHOTO_USER = { ...TEST_USER, displayName: 'Test Person', photoURL: 'https://lh3.googleusercontent.com/a/test-photo' };
const css = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el)[p], prop);
const box = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height }; });

test.describe('54 · page titles', () => {
  for (const view of ['daily', 'library', 'setup', 'account']) {
    test(`${view}: 44 px on desktop, 26 px on the phone`, async ({ page, isMobile }) => {
      await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
      await openView(page, view);
      await expect(page.locator(`#panel-${view} .page-title`).first()).toHaveCSS('font-size', isMobile ? '26px' : '44px');
    });
  }

  test('HOME and DAILY keep the long title on one line where it fits (real Oswald)', async ({ page, isMobile }) => {
    await openApp(page, { oswald: true, localState: progressState({ phaseIndex: 1 }) });
    await page.evaluate(() => document.fonts.ready);
    const widths = isMobile ? [360, 375, 390] : [1024, 1440];
    for (const w of widths) {
      await page.setViewportSize({ width: w, height: isMobile ? 812 : 900 });
      for (const [view, cls] of [['home', 'home'], ['daily', 'daily']]) {
        await openView(page, view);
        await settle(page);
        const title = page.locator(`#panel-${view} .${cls}-title`);
        const shown = (await page.locator(`#panel-${view} .${cls}-title-long`).isVisible()) ? 'long' : 'short';
        const h = (await box(title)).height, fs = parseFloat(await css(title, 'fontSize'));
        expect(h, `${w} px ${view} (${shown}): one line`).toBeLessThanOrEqual(fs * 1.3);
        expect(shown, `${w} px ${view}: the long title fits`).toBe('long');
      }
    }
  });
});

test.describe('55 · 56 · desktop sidebar', () => {
  test.skip(({ isMobile }) => isMobile, 'the sidebar is the desktop layout');

  test('type as the board: "60 min", headings 11 px / 500, account name 600, sync line 12 px', async ({ page }) => {
    await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1 }) } });
    const side = page.locator('#sidebar');
    await expect(side.locator('[data-view="daily"] .side-val')).toHaveText('60 min');
    for (const g of await side.locator('.side-group').all()) {
      await expect(g).toHaveCSS('font-size', '11px');
      await expect(g).toHaveCSS('font-weight', '500');
    }
    expect(await side.locator('.side-group').allTextContents()).toEqual(['Pillars', 'Resources']);
    const rg = side.locator('.sidebar-rails .rails-group');
    expect(await rg.count()).toBeGreaterThan(0);
    for (const g of await rg.all()) {
      await expect(g).toHaveCSS('font-size', '11px');
      await expect(g).toHaveCSS('font-weight', '500');
    }
    await expect(side.locator('.side-acct-name')).toHaveCSS('font-weight', '600');
    await expect(side.locator('.side-acct-status')).toHaveCSS('font-size', '12px');
    // The account row's outline while Account & data is open stays (owner).
    await openView(page, 'account');
    await expect(side.locator('.side-acct')).toHaveClass(/active/);
  });

  test('1024 × 768: logo, Search and the account row fixed; the middle scrolls and fades its last line', async ({ page }) => {
    await openApp(page, { oswald: true, localState: progressState({ phaseIndex: 1 }) });
    await page.setViewportSize({ width: 1024, height: 768 });
    await settle(page);
    const mid = page.locator('#sidebar-mid');
    const acct = page.locator('#sidebar-account');
    const logo = page.locator('#sidebar .sidebar-header'), search = page.locator('#sidebar-search');
    // The sidebar itself never scrolls; the account row sits at the bottom of the window.
    expect(await page.locator('#sidebar').evaluate((s) => s.scrollHeight <= s.clientHeight + 1)).toBe(true);
    expect(Math.round((await box(acct)).bottom)).toBeLessThanOrEqual(768);
    expect(Math.round((await box(acct)).bottom)).toBeGreaterThanOrEqual(767);
    // A thin line above the account row.
    await expect(acct).toHaveCSS('border-top-width', '1px');
    await expect(acct).toHaveCSS('border-top-style', 'solid');
    // The middle holds more than it shows: it scrolls and fades.
    expect(await mid.evaluate((m) => m.scrollHeight > m.clientHeight)).toBe(true);
    await expect(mid).toHaveClass(/is-overflow/);
    await expect(mid).not.toHaveClass(/at-end/);
    expect(await css(mid, 'maskImage')).toContain('linear-gradient');
    const logoBefore = await box(logo), searchBefore = await box(search), acctBefore = await box(acct);
    await mid.evaluate((m) => { m.scrollTop = m.scrollHeight; });
    await expect(mid).toHaveClass(/at-end/);
    expect(await css(mid, 'maskImage')).toBe('none');
    // Scrolled to the end: logo, Search and the account row did not move; the Theory rail is reachable.
    expect(await box(logo)).toEqual(logoBefore);
    expect(await box(search)).toEqual(searchBefore);
    expect(await box(acct)).toEqual(acctBefore);
    const theory = page.locator('#sidebar-rails [data-rail="theory"]');
    expect((await box(theory)).bottom).toBeLessThanOrEqual((await box(acct)).top + 1);
  });

  // The fit depends on the body font: with Inter (the app's font) the middle uses about 517 of 684 px at 1440 × 900,
  // but Inter is not installed on the CI server and the tests block web fonts other than Oswald, so the fallback font
  // fills it to the edge there. So: everything fits at the boards' height (1440 × 1080) with any font, and at any height
  // the fade follows the overflow exactly.
  test('1440 × 1080 (the boards): everything fits, nothing fades; the fade always follows the overflow', async ({ page }) => {
    await openApp(page, { oswald: true, localState: progressState({ phaseIndex: 1 }) });
    const mid = page.locator('#sidebar-mid');
    await page.setViewportSize({ width: 1440, height: 1080 });
    await settle(page);
    expect(await mid.evaluate((m) => m.scrollHeight <= m.clientHeight + 1)).toBe(true);
    await expect(mid).not.toHaveClass(/is-overflow/);
    expect(await css(mid, 'maskImage')).toBe('none');
    for (const h of [900, 768, 640]) {
      await page.setViewportSize({ width: 1440, height: h });
      await settle(page);
      const over = await mid.evaluate((m) => m.scrollHeight > m.clientHeight + 1);
      if (over) await expect(mid, `${h} px`).toHaveClass(/is-overflow/);
      else await expect(mid, `${h} px`).not.toHaveClass(/is-overflow/);
    }
  });
});

test('62 · PROFILE card: name 20 px, sync line 13 px, photo ring 72 px', async ({ page }) => {
  await openApp(page, { user: PHOTO_USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1 }) }, avatar: true });
  await openView(page, 'account');
  const c = page.locator('#panel-account .profile-card');
  await expect(c.locator('.account-name')).toHaveCSS('font-size', '20px');
  await expect(c.locator('.account-sync')).toHaveCSS('font-size', '13px');
  const r = await box(c.locator('.avatar-ring.ring-lg'));
  expect(Math.round(r.width)).toBe(72);
  expect(Math.round(r.height)).toBe(72);
});

test.describe('63 · phone pillar headers', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone layout');
  test('TECHNIQUE, IMPROVISATION and THEORY headers end at most 120 px from the top (real Oswald)', async ({ page }) => {
    await openApp(page, { oswald: true, localState: progressState({ phaseIndex: 1 }) });
    await page.evaluate(() => document.fonts.ready);
    for (const w of [360, 375, 390]) {
      await page.setViewportSize({ width: w, height: 812 });
      for (const [view, sel] of [['technique', '.tech-header [data-rail="technique"]'], ['improv', '.pillar-rail [data-rail="improv"]'], ['dojo', '.pillar-rail [data-rail="theory"]']]) {
        await openView(page, view);
        await settle(page);
        const end = await page.locator(`#panel-${view}`).evaluate((p, s) => {
          p.scrollTop = 0;
          return Math.max(p.querySelector('.page-head').getBoundingClientRect().bottom, p.querySelector(s).getBoundingClientRect().bottom);
        }, sel);
        expect(end, `${w} px ${view}`).toBeLessThanOrEqual(120);
      }
    }
  });
});

test.describe('68 · one back control', () => {
  const grey = async (page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--muted').trim());
  const rgb = async (page, color) => page.evaluate((c) => { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const v = getComputedStyle(d).color; d.remove(); return v; }, color);

  async function checkBack(page, loc, label) {
    await expect(loc).toBeVisible();
    await expect(loc).toHaveText(label);
    await expect(loc).toHaveClass(/back-link/);
    await expect(loc.locator('svg.back-link-ic')).toHaveCount(1);
    await expect(loc).toHaveCSS('color', await rgb(page, await grey(page)));
    await expect(loc).toHaveCSS('border-top-width', '0px');
    expect(Math.round((await box(loc)).height)).toBeGreaterThanOrEqual(44);
  }

  test('TECHNIQUE sub-pages on the phone: "‹ Current phase" (D184), grey', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'TECHNIQUE sub-pages are the phone layout');
    await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
    await openView(page, 'technique');
    await techPart(page, 'essentials');
    const back = page.locator('#panel-technique .tech-part-essentials .tech-back');
    await checkBack(page, back, 'Current phase');
    await back.click();
    await expect(page.locator('#panel-technique .tech-links')).toBeVisible();
  });

  test('THEORY: "‹ Theory" above the Codex and game titles; "‹ Library of the Architect" above a module', async ({ page }) => {
    const monitor = await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
    await openView(page, 'dojo');
    const dojo = page.locator('#panel-dojo');
    await dojo.locator('[data-action="dojoopen"][data-target="codex-list"]').click();
    const list = dojo.locator('#dojo-codex-list');
    const back = list.locator('.theory-back');
    await checkBack(page, back, 'Theory');
    expect((await box(back)).bottom).toBeLessThanOrEqual((await box(list.locator('.theory-sub-title'))).top + 1);
    await list.locator('[data-action="readcodex"]').first().click();
    const mod = dojo.locator('.theory-back:visible');
    await checkBack(page, mod, 'Library of the Architect');
    await mod.click();
    await expect(list.locator('.theory-sub-title')).toHaveText('Library of the Architect');
    await list.locator('.theory-back').click();
    await dojo.locator('[data-action="dojoplay"][data-game="architect"]').click();
    const gameBack = dojo.locator('#dojo-game-container .theory-back');
    await checkBack(page, gameBack, 'Theory');
    expect((await box(gameBack)).bottom).toBeLessThanOrEqual((await box(dojo.locator('#dojo-game-container .theory-sub-title'))).top + 1);
    expect(monitor.pageErrors).toEqual([]);
    expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  });

  test('"‹ More" on the phone is the same control', async ({ page, isMobile }) => {
    test.skip(!isMobile, '"‹ More" is phone only');
    await openApp(page);
    for (const view of ['library', 'setup', 'account']) {
      await openView(page, view);
      await checkBack(page, page.locator(`#panel-${view} .page-back`), 'More');
    }
  });
});

test('74 · DAILY block heads: the dot between the minutes and "Practiced" is centred', async ({ page, isMobile }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  await openView(page, 'daily');
  const heads = page.locator('#panel-daily .blk .topright:has(.blk-sep)');
  expect(await heads.count()).toBeGreaterThan(0);
  const gaps = await heads.evaluateAll((hs) => hs.map((h) => {
    const min = h.querySelector('.min'), sep = h.querySelector('.blk-sep'), label = h.querySelector('.blkcheck > span');
    const r = document.createRange(); r.selectNodeContents(sep); const s = r.getBoundingClientRect();
    const rm = document.createRange(); rm.selectNodeContents(min); const m = rm.getBoundingClientRect();
    return { left: s.left - m.right, right: label.getBoundingClientRect().left - s.right };
  }));
  for (const g of gaps) {
    expect(Math.abs(g.left - g.right), JSON.stringify(g)).toBeLessThanOrEqual(1);
    expect(Math.round(g.left)).toBe(isMobile ? 4 : 8);
  }
});

test('nothing in this slice writes anything', async ({ page, isMobile }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  const before = await localSaved(page);
  for (const view of ['home', 'daily', 'library', 'setup', 'account', 'dojo']) await openView(page, view);
  if (!isMobile) await page.locator('#sidebar-mid').evaluate((m) => { m.scrollTop = m.scrollHeight; });
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
});
