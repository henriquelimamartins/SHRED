// Slice 4.10v (DECISIONS D177; slice D of the owner's final pass, D171 point 4; AUDIT-4.10 points 65, 66, 67, 70, 76,
// 77, 78 and the long video names of point 80):
// - exercise and video names approved one by one by the owner (short names on one line, "(Part n)" for "Pt. n");
// - a solo's band on its own muted line under the song's name (TECHNIQUE Play and DAILY), the link = the song only;
// - ♯ / ♭ wherever a note, key or degree is shown; en dash for ranges, ″ for inches, − for the stepper minus;
// - one name per thing: Guitar Setup, Sign in / Sign out, practiced / practicing (US spelling);
// - non-breaking spaces in number + unit groups; the MICRO-DOSES card without the Friday sentence on every day;
// - Account & data on desktop: groups in level pairs (Profile | Settings, Cloud sync | Reset, Backups below).
// Texts only, plus the Account grid and the band line: nothing is written. Firebase is stubbed; nothing leaves the machine.
const { test, expect } = require('@playwright/test');
const { openApp, openView, techPart, accountPanel, localSaved, cloudWrites, settle, unexpectedConsoleErrors } = require('./support/app');
const { baseState, progressState, checksFor, TEST_USER, USER_DOC } = require('./support/fixtures');

const MONDAY = '2026-11-09T12:00:00Z';
const tech = (page) => page.locator('#panel-technique');
const NOTE_HASH = /(?<![A-Za-z])[A-G]#|(?<![A-Za-z])[A-G]b(?![a-z])|\(b\d|(?<![\w♯♭])[#b]\d/;

// Slice 4.10ac (D184, point 107): six exercises carry a long name (shown from 768 px) beside the short one (the phone).
// The name a user sees: the long one on desktop, the short one on the phone.
const LONG = { 'Melodic Soloing': 'Melodic vs Shred Soloing (Melodic)', 'Simple Soloing': 'Simple vs Complex Soloing (Simple)',
  'Tornado Of Souls (Easy)': 'Tornado Of Souls (Simplified)', 'ABBA Neoclassical Solo': 'ABBA Neoclassical (Solo)',
  'Shred Soloing': 'Melodic vs Shred Soloing (Shred)', 'Complex Soloing': 'Simple vs Complex Soloing (Complex)' };
const shown = (isMobile, name) => (isMobile || !LONG[name] ? name : LONG[name]);
const seenNames = (loc) => loc.evaluateAll((els) => els.map((e) => {
  const c = e.cloneNode(true);
  const long = e.querySelector('.nm-long');
  const hidden = long && getComputedStyle(long).position === 'absolute' ? '.nm-long' : '.nm-short';
  c.querySelectorAll(hidden).forEach((x) => x.remove());
  return c.textContent;
}));

async function openStep(page, step) {
  await tech(page).locator(`.tech-step-btn[data-step="${step}"]`).click();
  return tech(page).locator(`.tech-step-${step}`);
}

test('the approved exercise and video names show on TECHNIQUE (Phase 1 to 3)', async ({ page, isMobile }) => {
  const monitor = await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openView(page, 'technique');
  await expect((await openStep(page, 'learn')).locator('.itxt').first()).toHaveText('Alternate Picking (Part 1)');
  const drill = await openStep(page, 'drill');
  const names = await seenNames(drill.locator('.itxt'));
  expect(names).toEqual(['Simple Alt Picking Exercise', 'Melodic Soloing', 'Simple Soloing', 'Tornado Of Souls (Easy)'].map((n) => shown(isMobile, n)));
  // The links still open the same videos as before.
  await expect(drill.locator('.itxt a', { hasText: 'Melodic Soloing' })).toHaveAttribute('href', 'https://tinyurl.com/4mttk257');
  await expect(drill.locator('.itxt a', { hasText: 'Tornado Of Souls' })).toHaveAttribute('href', 'https://tinyurl.com/mpaes6yj');
  expect(monitor.pageErrors).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('Phase 2 names: Part 2, the ABBA solo; the endurance test keeps its short name', async ({ page, isMobile }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 2 }) });
  await openView(page, 'technique');
  await expect((await openStep(page, 'learn')).locator('.itxt').first()).toHaveText('Alternate Picking (Part 2)');
  const drill = await openStep(page, 'drill');
  await expect(drill.locator('.itxt').first()).toHaveText('Alt Picking Endurance Test');
  expect((await seenNames(drill.locator('.itxt')))[1]).toBe(shown(isMobile, 'ABBA Neoclassical Solo'));
});

test('Phase 3 names: Shred Soloing and Complex Soloing; no lower-case "(melodic)"-style or "Pt." name is left', async ({ page, isMobile }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 3 }) });
  await openView(page, 'technique');
  const names = await seenNames((await openStep(page, 'drill')).locator('.itxt'));
  expect(names).toContain(shown(isMobile, 'Shred Soloing'));
  expect(names).toContain(shown(isMobile, 'Complex Soloing'));
  // Slice 4.10ac (D184): the long desktop names are back, in Title Case inside the brackets; the phone has no "vs".
  expect(names.join('|')).not.toMatch(/\((melodic|shred|simple|complex|simplified|solo)\)|Pt\./);
  if (isMobile) expect(names.join('|')).not.toMatch(/vs /);
});

test('a solo shows its band on its own line under the name, not in the link', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 2, checks: checksFor(['p2.s.2']) }) });
  await openView(page, 'technique');
  const play = await openStep(page, 'play');
  const rows = play.locator('.itxt');
  await expect(rows.nth(4).locator('a')).toHaveText('Mr. Crowley');
  await expect(rows.nth(4).locator('.itxt-by')).toHaveText('Ozzy Osbourne');
  await expect(rows.nth(1).locator('a')).toHaveText('Bed Of Razors');
  await expect(rows.nth(1).locator('.itxt-by')).toHaveText('Children of Bodom');
  // The band sits under the name (a new line), and a done row's band is not part of the link.
  const pos = await rows.nth(2).evaluate((el) => {
    const r = document.createRange(); r.selectNodeContents(el.querySelector('a')); // the text, not the link's tap padding (4.10t)
    const a = r.getBoundingClientRect(), b = el.querySelector('.itxt-by').getBoundingClientRect();
    return { below: b.top >= a.bottom - 1, left: Math.abs(b.left - a.left), inLink: !!el.querySelector('a .itxt-by'),
      display: getComputedStyle(el.querySelector('.itxt-by')).display };
  });
  expect(pos.below).toBe(true);
  expect(pos.left).toBeLessThanOrEqual(1);
  expect(pos.inLink).toBe(false);
  expect(pos.display).toBe('inline-block'); // keeps the row's underline / line-through off the band
  expect(await play.locator('.itxt a').allTextContents()).not.toContain(expect.stringMatching(/\(/));
});

test('DAILY Casual shows the solo of the day with its band line (Monday)', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }), now: MONDAY });
  await openView(page, 'daily');
  const casual = page.locator('#panel-daily .blk', { hasText: 'Casual' });
  await expect(casual.locator('.itxt a')).toHaveText('Psycho');
  await expect(casual.locator('.itxt-by')).toHaveText('System Of A Down');
});

test('the theory videos (LIBRARY, DAILY) use "(Part n)"', async ({ page }) => {
  await openApp(page);
  const names = await page.evaluate(async () => {
    const m = await import('/js/data/bhgs.js?v=4');
    const all = [];
    JSON.stringify(m, (k, v) => { if (k === 't' && typeof v === 'string') all.push(v); return v; });
    return all;
  });
  for (const n of ['Ear Training (Part 1)', 'Ear Training (Part 2)', 'Modes Course (Part 4)', 'Soloing Over Changes (Part 2)']) expect(names).toContain(n);
  expect(names.join('|')).not.toMatch(/Pt\./);
});

test('sharps and flats: IMPROVISATION, the DAILY Review text and THEORY', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1, improvChecks: { g0e0: true } }) });
  await openView(page, 'improv');
  await expect(page.locator('#panel-improv .improv-key')).toHaveText('C♯ minor');
  expect(await page.locator('#panel-improv').innerText()).not.toMatch(/(?<![A-Za-z])[A-G]#/);
  await openView(page, 'daily');
  const review = page.locator('#panel-daily .daily-review-help');
  await expect(review).toContainText('(C♯)'); // 4.10ab (D183): today's root
  const data = await page.evaluate(async () => {
    const d = await import('/js/data/dojo.js?v=3'), i = await import('/js/data/improv.js?v=8');
    return JSON.stringify([d, i]);
  });
  // Slice 4.10w (D178): the Listening Vault data left the app, so its check left with it.
  // Slice 4.10aa (D182): the rules' {n:<degree>} placeholders are code (e.g. {n:#4}), not text, so they are left out.
  expect(data.replace(/\{n:[^}]*\}/g, '')).not.toMatch(NOTE_HASH);
});

test('signs: phase names with an en dash and a middle dot, the − stepper, inches and mm on Guitar Setup', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openView(page, 'technique');
  await techPart(page, 'settings');
  // Slice 4.10y (D180 point 2): the phase list replaces the drop-down; the name and its levels sit in one row.
  const opts = await tech(page).locator('.tech-part-settings .ps-row').evaluateAll((rs) => rs.map((r) => r.querySelector('.ps-name').textContent + ' (' + r.querySelector('.ps-side').textContent + ')'));
  expect(opts).toContain('Phase 2 · Intermediate (Level 3)');
  expect(opts).toContain('Phase 0 · Setup (Setup & Baseline)');
  await tech(page).locator('.ps-row[data-i="2"]').click();
  expect(await tech(page).locator('.ps-confirm').textContent()).not.toMatch(/ - /);
  expect(opts.join('|')).not.toMatch(/ - /);
  await openView(page, 'daily');
  const minus = page.locator('#panel-daily .stepper button[data-d="-1"]').first();
  if (await minus.count()) await expect(minus).toHaveText('−');
  await openView(page, 'setup');
  const setup = page.locator('#panel-setup');
  await expect(setup.locator('select').first().locator('option')).toHaveText(['PRS (25″)', 'Les Paul (24.75″)']);
  await expect(setup.locator('.setup-tile', { hasText: 'String Gauge' }).locator('.setup-tile-sub')).toHaveText(/^0\.010″–0\.0\d\d″$/);
  await expect(setup.locator('.setup-tile', { hasText: 'Neck Relief' }).locator('.setup-tile-val')).toHaveText(/^\d\.\d+ mm$/);
  expect(await setup.innerText()).not.toMatch(/\d" |\d"\)| - /);
});

test('LIBRARY Bonus steppers use the minus sign', async ({ page }) => {
  await openApp(page);
  await openView(page, 'library');
  await page.locator('#panel-library [data-action="toggleacc"]', { hasText: 'Bonus Content' }).click();
  await expect(page.locator('#panel-library .stepper button[data-d="-1"]').first()).toHaveText('−');
});

test('one name per thing: Guitar Setup on MORE, Sign in signed out, the Reset texts', async ({ page, isMobile }) => {
  await openApp(page);
  await accountPanel(page);
  const acct = page.locator('#panel-account');
  await expect(acct.locator('.account-auth')).toHaveText('Sign in');
  await expect(acct.locator('.account-note')).toHaveText('Your progress is saved on this device only. Sign in to keep it in your account.');
  await expect(acct.locator('#acct-s-reset')).toHaveText('Erases Technique, Improv, Theory and Creative progress. Keeps your streak, calendar and Guitar Setup; backs up first.'); // two lines since 4.10z (D181), same text
  expect(await acct.innerText()).not.toMatch(/Log ?in|Log ?out|SETUP/);
  if (isMobile) {
    await page.locator('#botnav [data-action="more"]').click();
    await expect(page.locator('#panel-more .more-row', { hasText: 'Guitar Setup' })).toHaveCount(1);
  }
});

test('signed in: Sign out and "Practicing since" in the profile panel; HOME This week says practiced', async ({ page, isMobile }) => {
  await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1, streakDates: ['2026-11-09'] }) } });
  await settle(page);
  await accountPanel(page);
  await page.locator('#panel-account .profile-card').click();
  const dialog = page.locator('#profile-dialog');
  await expect(dialog.locator('.profile-logout')).toHaveText('Sign out');
  await expect(dialog).toContainText('Practicing since');
  expect(await dialog.innerText()).not.toMatch(/ractis/);
  await page.keyboard.press('Escape');
  if (!isMobile) {
    await openView(page, 'home');
    const week = page.locator('#panel-home .home-week');
    await expect(week.locator('.hw-meta')).toContainText('of 7 days practiced');
    await expect(week).toContainText('Practicing since');
    await expect(week.locator('.hw-row[data-day="Mon"] .hw-state')).toHaveText('Practiced');
  }
});

test('DAILY MICRO-DOSES card: no Friday sentence on any weekday; "Sight‑Reading" never breaks at its hyphen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the companion column is desktop only');
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openView(page, 'daily');
  for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
    await page.locator(`#panel-daily [data-action="setday"][data-day="${d}"]`).click();
    await expect(page.locator('#panel-daily .daily-side')).not.toContainText('Friday has no separate video');
  }
  await expect(page.locator('#panel-daily .dc-tile[data-day="Thu"] .dc-tile-name')).toHaveText('Sight‑Reading');
});

test('Account & data on desktop: groups in level pairs (Profile | Settings, Cloud sync | Reset, Backups below)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'two columns are desktop only');
  await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState() } });
  await settle(page);
  await accountPanel(page);
  const box = async (g) => page.locator(`#panel-account .acct-group[data-group="${g}"]`).boundingBox();
  const [p, s, c, r, b] = [await box('profile'), await box('settings'), await box('cloud'), await box('reset'), await box('backups')];
  expect(Math.abs(p.y - s.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(p.height - s.height)).toBeLessThanOrEqual(1);
  expect(s.x).toBeGreaterThan(p.x + p.width);
  expect(Math.abs(c.y - r.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(c.x - p.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(r.x - s.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(b.x - p.x)).toBeLessThanOrEqual(1);
  expect(b.y).toBeGreaterThan(c.y + c.height);
  // Reset keeps its own height (it does not stretch to Cloud sync's).
  const resetCard = await page.locator('#panel-account .acct-group[data-group="reset"] .acct-danger').boundingBox();
  expect(Math.abs(r.y + r.height - (resetCard.y + resetCard.height))).toBeLessThanOrEqual(1);
  // At 1024 px one column, in the phone's order.
  await page.setViewportSize({ width: 1024, height: 900 });
  const order = await page.locator('#panel-account .acct-group').evaluateAll((els) =>
    els.map((e) => ({ g: e.dataset.group, y: e.getBoundingClientRect().top })).sort((a, b) => a.y - b.y).map((e) => e.g));
  expect(order).toEqual(['profile', 'cloud', 'backups', 'settings', 'reset']);
});

test('nothing is written by any of these screens', async ({ page }) => {
  await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState() } });
  await settle(page);
  const before = await localSaved(page);
  const writes = (await cloudWrites(page)).length;
  for (const v of ['technique', 'daily', 'improv', 'setup', 'library', 'home']) await openView(page, v);
  await accountPanel(page);
  expect(await localSaved(page)).toEqual(before);
  expect((await cloudWrites(page)).length).toBe(writes);
});
