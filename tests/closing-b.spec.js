// Slice 4.10ad (D185; points 105, 109, 111, 112 of the owner's closing pass, project doc AUDIT-4.10-closing.md).
// 105: desktop notifications at the top right again, newest on top (nearest the corner); phone unchanged.
// 109: Guitar Setup cases on the phone: an L-shaped arrow starts the action line, the text hangs after it; desktop
//      keeps the arrow after the label; "the neck" never breaks.
// 111: the gauge note under the measurement tiles, one sentence per line, muted.
// 112: MORE has one "Account & data" row under SETTINGS; Cloud sync, Download, Restore and Reset rows are gone.
// Firebase is stubbed; nothing leaves the machine.
const { test, expect } = require('@playwright/test');
const { openApp, openView, settle, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { TEST_USER, USER_DOC, progressState } = require('./support/fixtures');

test.use({ timezoneId: 'Europe/Lisbon' });

const setup = (page) => page.locator('#panel-setup');
const rect = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; });
const GAUGE_LINES = [
  "Gauges match the feel of a 10–46 set on a 25″ scale, adjusted for this guitar's scale and tuning.",
  'With another set, keep these targets and set the relief, action and intonation again.',
];

async function threeNotifications(page) {
  await page.evaluate(async () => {
    const m = await import(document.querySelector('script[type="module"]').src.replace(/main\.js\?v=\d+$/, 'ui.js?v=3'));
    m.showToast('Backup downloaded.');
    m.showToast('No cloud data found.');
    m.showToast('Please sign in first to load from cloud.');
  });
  await expect(page.locator('.toast-card:not(.toast-out)')).toHaveCount(3);
  await settledCards(page);
}
// Measure only once the cards' slide-in (12 px from the right on desktop) has finished.
const settledCards = (page) => page.evaluate(() => Promise.all(Array.from(document.querySelectorAll('.toast-card')).flatMap((c) => c.getAnimations().map((a) => a.finished))));

// --- Point 105: notifications ---------------------------------------------------------------------------------

test('notifications: desktop top right with the newest on top; phone above the bottom bar with the newest at the bottom', async ({ page, isMobile }) => {
  const monitor = await openApp(page);
  await threeNotifications(page);
  const cards = page.locator('.toast-card');
  const boxes = [];
  for (let i = 0; i < 3; i++) boxes.push(await rect(cards.nth(i))); // DOM order: oldest first
  const vp = page.viewportSize();
  await expect(page.locator('#toast')).toHaveText('Please sign in first to load from cloud.');
  const newest = await rect(page.locator('#toast'));
  if (isMobile) {
    const bar = await rect(page.locator('#botnav'));
    expect(newest.b).toBeLessThanOrEqual(bar.y + 1);
    expect(boxes[0].y).toBeLessThan(boxes[1].y);
    expect(boxes[1].y).toBeLessThan(boxes[2].y);
  } else {
    expect(Math.round(newest.y)).toBe(20);
    expect(Math.round(vp.width - newest.r)).toBe(20);
    expect(Math.round(newest.w)).toBe(360);
    // newest on top, older ones below it, in order
    expect(boxes[2].b).toBeLessThanOrEqual(boxes[1].y + 1);
    expect(boxes[1].b).toBeLessThanOrEqual(boxes[0].y + 1);
  }
  expect(monitor.pageErrors).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('notifications: a fourth closes the oldest, and the top-right stack keeps the newest on top', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop placement');
  await openApp(page);
  await threeNotifications(page);
  await page.evaluate(async () => {
    const m = await import(document.querySelector('script[type="module"]').src.replace(/main\.js\?v=\d+$/, 'ui.js?v=3'));
    m.showToast('Progress has been reset. Streak, calendar and SETUP were kept.');
  });
  await expect(page.locator('.toast-card:not(.toast-out)')).toHaveCount(3);
  await expect(page.locator('.toast-card', { hasText: 'Backup downloaded.' })).toHaveCount(0);
  await expect(page.locator('#toast')).toHaveText(/^Progress has been reset/);
  await settledCards(page);
  expect(Math.round((await rect(page.locator('#toast'))).y)).toBe(20);
});

// --- Point 109: Guitar Setup cases ----------------------------------------------------------------------------

test('Guitar Setup cases: phone ↳ at the start of the action line with the text hanging after it; desktop unchanged', async ({ page, isMobile }) => {
  const monitor = await openApp(page, { localState: progressState({ setupGuitar: 'prs', setupTuning: 'e_std' }) });
  await openView(page, 'setup');
  const cases = setup(page).locator('.setup-case');
  await expect(cases).toHaveCount(4);
  // "the neck" is held together by a non-breaking space; the visible texts are unchanged.
  const dds = await setup(page).locator('.setup-cases dd').allTextContents();
  expect(dds[2]).toBe('Move the saddle away from the neck');
  expect(dds[3]).toBe('Move it towards the neck');
  for (let i = 0; i < 4; i++) {
    const c = cases.nth(i);
    const labelArrow = c.locator('dt .setup-case-arrow'), turn = c.locator('dd .setup-case-turn');
    await expect(turn).toHaveAttribute('aria-hidden', 'true');
    await expect(labelArrow).toHaveAttribute('aria-hidden', 'true');
    if (isMobile) {
      await expect(labelArrow).toBeHidden();
      await expect(turn).toBeVisible();
      const dt = await rect(c.locator('dt')), dd = await rect(c.locator('dd'));
      const t = await rect(turn), act = await rect(c.locator('.setup-case-act'));
      expect(dd.y).toBeGreaterThanOrEqual(dt.b - 1);                // the action under its label
      expect(Math.abs(t.x - dt.x)).toBeLessThan(1);                // the arrow starts the line, under the label's start
      expect(act.x).toBeGreaterThanOrEqual(t.r);                   // the text after the arrow
      // hanging indent: every line of the action starts at the same x, after the arrow
      const lefts = await c.locator('.setup-case-act').evaluate((el) => {
        const r = document.createRange(); r.selectNodeContents(el);
        return Array.from(r.getClientRects()).map((q) => Math.round(q.left));
      });
      for (const l of lefts) expect(l).toBeGreaterThanOrEqual(Math.floor(t.r));
    } else {
      await expect(labelArrow).toBeVisible();
      await expect(turn).toBeHidden();
      const dt = await rect(c.locator('dt')), dd = await rect(c.locator('dd'));
      expect(dd.x).toBeGreaterThan(dt.r - 1);                      // label → action on one line
      expect(Math.abs(dd.y - dt.y)).toBeLessThan(4);
    }
  }
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('Guitar Setup cases on the phone: the first case\'s action takes two lines at 375 px and both start after the arrow', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.setViewportSize({ width: 375, height: 812 });
  await openApp(page, { localState: progressState({ setupGuitar: 'epi', setupTuning: 'e_std' }), oswald: true });
  await openView(page, 'setup');
  const c = setup(page).locator('.setup-case').first();
  const t = await rect(c.locator('.setup-case-turn'));
  const lines = await c.locator('.setup-case-act').evaluate((el) => {
    const r = document.createRange(); r.selectNodeContents(el);
    const tops = new Map();
    for (const q of r.getClientRects()) { const k = Math.round(q.top); tops.set(k, Math.min(tops.get(k) ?? 1e9, q.left)); }
    return Array.from(tops.values());
  });
  expect(lines.length).toBeGreaterThanOrEqual(2);
  for (const l of lines) expect(Math.round(l)).toBeGreaterThanOrEqual(Math.floor(t.r));
});

// --- Point 111: the gauge note ----------------------------------------------------------------------------------

for (const [g, tuning] of [['prs', 'e_std'], ['epi', 'drop_d'], ['prs', 'c_std']]) {
  test(`Guitar Setup ${g} ${tuning}: the gauge note sits under the tiles in the measurements card, one sentence per line, muted`, async ({ page }) => {
    await openApp(page, { localState: progressState({ setupGuitar: g, setupTuning: tuning }) });
    await openView(page, 'setup');
    const note = setup(page).locator('.setup-measure .setup-gauge-note');
    await expect(note).toHaveCount(1);
    await expect(note).toBeVisible();
    expect(await note.locator('span').allTextContents()).toEqual(GAUGE_LINES);
    const tiles = await rect(setup(page).locator('.setup-tiles'));
    const n = await rect(note);
    expect(n.y).toBeGreaterThanOrEqual(tiles.b);
    // one sentence per line: the second sentence starts on a new line at the note's left edge
    const spans = note.locator('span');
    const a = await rect(spans.nth(0)), b = await rect(spans.nth(1));
    expect(b.y).toBeGreaterThanOrEqual(a.b - 1);
    expect(Math.abs(b.x - a.x)).toBeLessThan(1);
    // muted, like the tile labels
    const color = await note.evaluate((el) => getComputedStyle(el).color);
    const muted = await setup(page).locator('.setup-tile-sub').first().evaluate((el) => getComputedStyle(el).color);
    expect(color).toBe(muted);
  });
}

// --- Point 112: MORE ------------------------------------------------------------------------------------------

test.describe('phone MORE', () => {
  test.skip(({ isMobile }) => !isMobile, 'MORE is a phone page');

  test('one "Account & data" row under SETTINGS opens the page; the four old rows are gone', async ({ page }) => {
    const monitor = await openApp(page);
    await page.locator('#botnav [data-action="more"]').click();
    const more = page.locator('#panel-more');
    await expect(more).toHaveClass(/active/);
    const settings = more.locator('.more-group[data-group="settings"]');
    await expect(settings.locator('.more-group-title')).toHaveText('Settings');
    await expect(settings.locator('.more-row')).toHaveCount(1);
    const row = settings.locator('.more-row');
    await expect(row.locator('.more-row-label')).toHaveText('Account & data');
    await expect(row.locator('.more-row-sub')).toHaveText('Profile, sync, backups, sound, language');
    expect(Math.round((await rect(row)).h)).toBeGreaterThanOrEqual(44);
    for (const r of ['sync', 'download', 'restore', 'reset']) await expect(more.locator(`[data-row="${r}"]`)).toHaveCount(0);
    await expect(more.locator('[data-action="morerestore"], [data-action="morereset"], [data-action="downloadbackup"]')).toHaveCount(0);
    await expect(more.locator('.more-group[data-group="account"]')).toHaveCount(0);
    await row.click();
    await expect(page.locator('#panel-account')).toHaveClass(/active/);
    await expect(page.locator('#botnav [data-action="more"]')).toHaveClass(/active/);
    // the actions that left MORE are still on Account & data
    for (const a of ['downloadbackup', 'openrestore', 'reset']) await expect(page.locator(`#panel-account [data-action="${a}"]`)).toHaveCount(1);
    expect(monitor.pageErrors).toEqual([]);
    expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  });

  test('with the BHGS pack off, SETTINGS still holds the Account & data row', async ({ page }) => {
    await openApp(page, { bhgsPack: false });
    await page.locator('#botnav [data-action="more"]').click();
    expect(await page.locator('#panel-more .more-group').evaluateAll((g) => g.map((x) => x.dataset.group))).toEqual(['resources', 'tools', 'settings']);
    await expect(page.locator('#panel-more [data-row="account"]')).toHaveCount(1);
  });
});

test('showing these screens and notifications writes nothing (device or cloud)', async ({ page, isMobile }) => {
  await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState() } });
  await settle(page);
  const before = await localSaved(page);
  const writes = (await cloudWrites(page)).length;
  await openView(page, 'setup');
  if (isMobile) {
    await page.locator('#botnav [data-action="more"]').click();
    await page.locator('#panel-more [data-row="account"]').click();
  }
  await threeNotifications(page);
  await page.locator('#toast .toast-close').click();
  await settle(page);
  expect(await localSaved(page)).toEqual(before);
  expect((await cloudWrites(page)).length).toBe(writes);
});
