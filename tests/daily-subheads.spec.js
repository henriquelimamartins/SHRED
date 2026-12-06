// Slice 4.10x (D179, AUDIT-4.10 point 85, board 85 option (a)): the sub-headings inside DAILY's Focused block.
// (1) Texts: Mon / Tue "Exercises in rotation · check off once solid", Tue "Chop-builders · protect ~15 min",
//     Wed "Theory in rotation", Thu "Chop-builders"; no colon, no skill named in brackets.
// (2) Style: small capitals like the page eyebrows (Oswald, uppercase, letter-spaced), the note after the dot quieter,
//     left-aligned; desktop and phone.
// (3) Nothing else in DAILY changes: same items and chop-builders under each sub-heading; nothing is written.
const { test, expect } = require('@playwright/test');
const { openApp, settle, localSaved, cloudWrites, unexpectedConsoleErrors } = require('./support/app');
const { baseState } = require('./support/fixtures');

test.use({ timezoneId: 'Europe/Lisbon' });

const daily = (page) => page.locator('#panel-daily');
const focused = (page) => daily(page).locator('.blk').nth(1);
const dayChip = (page, day) => daily(page).locator(`.daypick [data-action="setday"][data-day="${day}"]`);

async function openDaily(page) {
  const nav = page.locator('#botnav:visible, #sidebar-nav-inner:visible').first();
  await nav.locator('[data-action="go"][data-view="daily"]').click();
  await expect(daily(page)).toHaveClass(/active/);
}

const EXPECTED = {
  Mon: ['Exercises in rotation · check off once solid'],
  Tue: ['Exercises in rotation · check off once solid', 'Chop-builders · protect ~15 min'],
  Wed: ['Theory in rotation'],
  Thu: ['Chop-builders'],
  Fri: [],
};

test('each weekday shows the approved sub-headings, without colons or skill names', async ({ page }) => {
  const monitor = await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openDaily(page);
  for (const [day, texts] of Object.entries(EXPECTED)) {
    await dayChip(page, day).click();
    const subs = focused(page).locator('.daily-sub');
    await expect(subs, day).toHaveCount(texts.length);
    for (let i = 0; i < texts.length; i++) {
      const t = (await subs.nth(i).textContent()).replace(/\s+/g, (m) => (m === ' ' ? m : ' ')).trim();
      expect(t, `${day} #${i}`).toBe(texts[i]);
    }
    const body = await focused(page).textContent();
    expect(body, `${day}: no old wording`).not.toMatch(/\(picking\)|legato\/economy\/tapping|check off once solid\)|rotation:|protect ~15\s?min:/);
  }
  expect(monitor.pageErrors).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('the sub-headings look like the eyebrows: Oswald, capitals, letter-spaced, left-aligned; the note quieter', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }), oswald: true });
  await openDaily(page); // Tuesday (fixed clock)
  const sub = focused(page).locator('.daily-sub').nth(1);
  const s = await sub.evaluate((el) => {
    const c = getComputedStyle(el), n = getComputedStyle(el.querySelector('.daily-sub-note'));
    const eyebrow = getComputedStyle(document.querySelector('#panel-daily .page-eyebrow'));
    return { font: c.fontFamily, eyebrowFont: eyebrow.fontFamily, transform: c.textTransform, spacing: parseFloat(c.letterSpacing), size: parseFloat(c.fontSize),
      align: c.textAlign, hyphens: c.hyphens, color: c.color, noteColor: n.color, noteSpacing: parseFloat(n.letterSpacing) };
  });
  expect(s.font).toBe(s.eyebrowFont);
  expect(s.font).toContain('Oswald');
  expect(s.transform).toBe('uppercase');
  expect(s.spacing).toBeGreaterThan(1); // .14em of 12 px
  expect(s.size).toBe(12);
  expect(s.align).toBe('left');
  expect(s.hyphens).not.toBe('auto');
  expect(s.noteColor).not.toBe(s.color);
  expect(s.noteSpacing).toBeLessThan(s.spacing);
  // One line at every width the suite runs (desktop 1440, phone 412).
  const lines = await sub.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
  expect(lines).toBe(1);
});

test('the items under each sub-heading are unchanged and nothing is written', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  await openDaily(page);
  const before = await localSaved(page);
  // Tuesday: the exercise list follows its sub-heading; the two picking chop-builders follow the second one.
  const tue = await focused(page).evaluate((el) => [...el.querySelectorAll('.daily-sub')].map((p) => p.nextElementSibling && p.nextElementSibling.className));
  expect(tue[0]).toContain('check');
  await expect(focused(page).locator('[data-action="chop"][data-d="1"]')).toHaveCount(2);
  await dayChip(page, 'Thu').click();
  await expect(focused(page).locator('[data-action="chop"][data-d="1"]')).toHaveCount(3);
  await dayChip(page, 'Wed').click();
  await expect(focused(page).locator('.daily-sub + ul.check')).toHaveCount(1);
  await settle(page);
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
});
