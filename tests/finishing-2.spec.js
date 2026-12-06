// Slice 4.10p (D170; mockup audit, AUDIT-4.10 points 42, 43, 44 reversed, 45, 46, 47, 48, 58): calendar number of a
// weekend day of another month, HOME tile titles on one line in three columns, DAILY steppers the size of TECHNIQUE's,
// no emoji on TECHNIQUE, the phone "Change phase" button, the signed-out Account card note, the profile boxes level,
// the Bonus round line on one line on the phone. CSS and texts only; nothing is written. Firebase is stubbed; the clock
// is fixed at Tuesday 2026-11-10.
const { test, expect } = require('@playwright/test');
const { openApp, openView, accountPanel, localSaved, settle, techPart, techStep } = require('./support/app');
const { baseState, progressState, USER_DOC } = require('./support/fixtures');

test.use({ timezoneId: 'Europe/Lisbon' });

const USER = { uid: 'test-uid', email: 'tester@example.com', displayName: 'Test Person', photoURL: 'https://lh3.googleusercontent.com/a/test-photo' };
// Sat 31 Oct 2026 is not logged, so it is a weekend day of another month that was not practised.
const LOGGED = ['2026-10-12', '2026-10-13', '2026-11-02', '2026-11-03', '2026-11-09'];

test('calendar: a weekend day of another month that was not practised has the dimmed number, like the other days of that month', async ({ page }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1, streakDates: LOGGED }) });
  const panel = page.locator('#panel-home .cal-panel').last(); // November 2026, the month on screen
  const colour = (day, cls) => panel.locator(`.s-day.other-month${cls} .s-date`, { hasText: new RegExp(`^${day}$`) }).first()
    .evaluate((el) => getComputedStyle(el).color);
  const sat31 = await colour(31, '.weekend'); // Sat 31 Oct
  const fri30 = await colour(30, ':not(.weekend)'); // Fri 30 Oct
  const sat5 = await colour(5, '.weekend'); // Sat 5 Dec (a day still to come)
  expect(sat31).toBe(fri30);
  expect(sat5).toBe(fri30);
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop layout');

  for (const width of [1400, 1440, 1600]) {
    test(`HOME three columns at ${width} px: every briefing tile title on one line, minutes level`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openApp(page, { localState: progressState({ phaseIndex: 1, streakDates: LOGGED }), oswald: true });
      const tiles = await page.locator('#panel-home .hb-tile').evaluateAll((els) => els.map((t) => {
        const range = document.createRange(); range.selectNodeContents(t.querySelector('.hb-title'));
        const tops = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top)));
        return { lines: tops.size, min: Math.round(t.querySelector('.hb-min').getBoundingClientRect().top), title: t.querySelector('.hb-title').innerText };
      }));
      expect(tiles.length).toBe(4);
      for (const t of tiles) expect(t.lines, t.title).toBe(1);
      expect(Math.max(...tiles.map((t) => t.min)) - Math.min(...tiles.map((t) => t.min))).toBeLessThan(2);
    });
  }
});

test('DAILY chop-builder steppers have the size of the TECHNIQUE steppers', async ({ page, isMobile }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  const size = (sel) => page.locator(sel).first().evaluate((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  await openView(page, 'daily');
  const daily = await size('#panel-daily .stepper button');
  await openView(page, 'technique');
  await techStep(page, 'drill'); // slice 4.10s (D174): the step that holds the chop-builders
  await settle(page);
  const tech = await size('#panel-technique .stepper button');
  expect(daily).toEqual(tech);
});

test('TECHNIQUE shows no emoji (the Phase Transition Test "Ultimate Technique Workout" row)', async ({ page, isMobile }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openView(page, 'technique');
  await techStep(page, 'prove'); // slice 4.10s (D174): the step that holds the Phase Transition Test
  await settle(page);
  await expect(page.locator('#panel-technique')).toContainText('Ultimate Technique Workout');
  const text = await page.locator('#panel-technique').innerText();
  expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  await expect(page.locator('#panel-technique .emoji-inline')).toHaveCount(0);
});

// Slice 4.10y (D180 point 2): "Change phase" left with the drop-down; its phone rule (44 px, under the text) now
// holds for Cancel / Confirm under a pick's consequence.
test('phone: Cancel / Confirm are at least 44 px tall and sit under the consequence text', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openView(page, 'technique');
  await techPart(page, 'settings');
  await page.locator('#panel-technique .ps-row[data-i="0"]').click();
  const note = await page.locator('#panel-technique .ps-text').boundingBox();
  for (const sel of ['canceljump', 'confirmjump']) {
    const b = await page.locator(`#panel-technique [data-action="${sel}"]`).boundingBox();
    expect(Math.round(b.height)).toBeGreaterThanOrEqual(44);
    expect(b.y).toBeGreaterThanOrEqual(note.y + note.height - 1);
  }
});

test('signed out: the Account card says "Not signed in" once', async ({ page }) => {
  await openApp(page, { localState: baseState() });
  const account = await accountPanel(page);
  await expect(account.locator('.account-name')).toHaveText('Not signed in');
  await expect(account.locator('.account-note')).toHaveText('Your progress is saved on this device only. Sign in to keep it in your account.');
  expect((await account.locator('.account-card').innerText()).match(/Not signed in/g)).toHaveLength(1);
});

test('profile panel: the labels and values of the four boxes are level, row by row', async ({ page, isMobile }) => {
  await openApp(page, { user: USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1, streakDates: LOGGED }) }, avatar: true });
  const account = await accountPanel(page);
  await account.locator('[data-action="profile"]').click();
  await settle(page);
  const boxes = await page.locator('#profile-dialog .profile-stat').evaluateAll((els) => els.map((e) => ({
    top: Math.round(e.getBoundingClientRect().top),
    label: Math.round(e.querySelector('.profile-stat-label').getBoundingClientRect().top),
    val: Math.round(e.querySelector('.profile-stat-val').getBoundingClientRect().top) })));
  expect(boxes.length).toBe(4);
  const rows = {};
  for (const b of boxes) (rows[b.top] = rows[b.top] || []).push(b);
  for (const row of Object.values(rows)) {
    if (row.length < 2) continue;
    expect(Math.abs(row[0].label - row[1].label)).toBeLessThan(2);
    expect(Math.abs(row[0].val - row[1].val)).toBeLessThan(2);
  }
});

test('phone: the closed Bonus round card keeps its line on one line at 360, 375 and 390 px', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  for (const width of [360, 375, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await openApp(page, { localState: baseState({ phaseIndex: 1, improvChecks: { g0e0: true, g0e1: true, g0e2: true } }), oswald: true });
    await openView(page, 'daily');
    await page.locator('#panel-daily [data-action="setday"][data-day="Mon"]').click();
    await settle(page);
    const sub = page.locator('#panel-daily .daily-extra > summary .dx-sub-closed');
    await expect(sub).toContainText('Bonus round');
    const lines = await sub.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el);
      return new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))).size; });
    expect(lines, `${width} px`).toBe(1);
    // the title, the Optional tag and the chevron stay on the first row
    const t = await page.locator('#panel-daily .daily-extra > summary .daily-extra-title').boundingBox();
    const tag = await page.locator('#panel-daily .daily-extra > summary .daily-extra-tag').boundingBox();
    expect(Math.abs((t.y + t.height / 2) - (tag.y + tag.height / 2))).toBeLessThan(4);
  }
});

test('nothing written by any of these screens', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  const before = await localSaved(page);
  for (const v of ['daily', 'technique', 'account', 'home']) await openView(page, v);
  expect(await localSaved(page)).toEqual(before);
});

test('phone: the whole profile panel, Logout included, fits a 375 × 812 screen without scrolling (with room for the iPhone bottom safe area)', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await page.setViewportSize({ width: 375, height: 812 });
  await openApp(page, { user: USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1, streakDates: LOGGED }) }, avatar: true, oswald: true });
  const account = await accountPanel(page);
  await account.locator('[data-action="profile"]').click();
  await settle(page);
  const m = await page.locator('#profile-dialog').evaluate((d) => ({ scroll: d.scrollHeight, client: d.clientHeight }));
  expect(m.scroll).toBeLessThanOrEqual(m.client + 1);
  // the iPhone 11 Pro adds 34 px of bottom safe area and 44 px of status bar; the content must still fit 812 - 44 - 16
  expect(m.scroll + 34).toBeLessThanOrEqual(812 - 44 - 16);
  await expect(page.locator('#profile-dialog .profile-logout')).toBeInViewport({ ratio: 1 });
});

test('profile panel: no "first logged day" line; the Google icon is a whole "G"', async ({ page }) => {
  await openApp(page, { user: USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1, streakDates: LOGGED }) }, avatar: true });
  const account = await accountPanel(page);
  await account.locator('[data-action="profile"]').click();
  await settle(page);
  await expect(page.locator('#profile-dialog')).not.toContainText('first logged day');
  const box = await page.locator('#profile-dialog .profile-google svg path').evaluate((p) => { const b = p.getBBox(); return { w: b.width, h: b.height }; });
  expect(box.h).toBeGreaterThan(14); // the old icon was the lower half of the logo (about 9.5 of 24 tall)
  expect(box.w).toBeGreaterThan(14);
});
