// Slice 4.3 (DECISIONS D112, D115, D117 point 6, D122): the TECHNIQUE page.
// - TECHNIQUE is a destination (menu, phone bar); HOME and LIBRARY no longer hold the phases, the Phase
//   Transition Test or Jump to phase; HOME has a Technique shortcut.
// - The page shows the current phase with real counts, chop-builders and the test; every other phase opens
//   from "All phases" with the content LIBRARY had; Essential Skills moved here.
// - Slice 4.10s (D174): the current phase as four steps (Learn, Drill, Play, Prove), one open at a time on desktop and
//   phone (it replaced the phone's three tabs); phone page header at most 120 px.
// - Phase settings (D115): jumping back saves an on-device backup first ("before-phase-jump"); no backup, no jump;
//   nothing changes over data from a newer app version.
// The behaviour and numbers themselves are covered by technique.spec.js (D20). Firebase is stubbed.
const { test, expect } = require('@playwright/test');
const { openApp, localSaved, settle, openView, accountPanel, cloudWrites, unexpectedConsoleErrors, techPart, techStep, pickPhase } = require('./support/app');
const { baseState, checksFor, levels } = require('./support/fixtures');

const BACKUP_KEY = 'shredRoadmapBackups_v1';
const technique = (page) => page.locator('#panel-technique');
const home = (page) => page.locator('#panel-home');
const library = (page) => page.locator('#panel-library');
const CHOP_KEYS = ['alt', 'sweep', 'legato', 'econ', 'tap'];
const TEST_KEYS = ['alt', 'sweep', 'legato', 'econ', 'tap', 'ult'];

async function backups(page) {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '[]'), BACKUP_KEY);
}

// Beginner with 13 of 24 done: 4 videos, 3 exercises, 2 solos, 3 chops at target, 1 test at Level 2.
const beginner = () => baseState({
  phaseIndex: 1,
  checks: checksFor(['p1.c.0', 'p1.c.1', 'p1.c.2', 'p1.c.3', 'p1.e.0', 'p1.e.1', 'p1.e.2', 'p1.s.0', 'p1.s.1']),
  chop: { alt: 3, sweep: 3, legato: 3, econ: 2, tap: 1 },
  testLevel: { alt: 2, sweep: 1, legato: 1, econ: 1, tap: 0, ult: 1 },
});

const advanced = () => baseState({
  phaseIndex: 3,
  checks: checksFor(['p1.e.0', 'p2.e.0', 'p3.e.0']),
  chop: levels(CHOP_KEYS, 8),
  testLevel: levels(TEST_KEYS, 4),
});

async function chooseBackTo(page, index) {
  await openView(page, 'technique');
  // Slice 4.10y (D180): the phases are listed at once; a pick shows the consequence and Cancel / Confirm in place.
  await pickPhase(page, index);
  await expect(technique(page)).toContainText(`Jump back to Phase ${index}?`);
}

test('TECHNIQUE opens with the current phase, its real counts and what is left', async ({ page }, testInfo) => {
  const monitor = await openApp(page, { localState: beginner() });
  await openView(page, 'technique');
  await expect(technique(page).locator('.tech-header')).toContainText('Technique');
  await expect(technique(page).locator('.tech-sub')).toHaveText('Beginner · 13 of 24');
  // Slice 4.10e (D152 points 2, 10): the progress card has no % and no "Left" line; the % stays on the rail.
  await expect(technique(page).locator('.pillar-card [data-rail="technique"]')).toHaveAttribute('data-pct', '54');
  await expect(technique(page).locator('.pillar-card-line')).toHaveText('13 of 24 done in this phase');
  // Slice 4.10s (D174): the step bar's counts (the same real counts, by step).
  const counts = await technique(page).locator('.tech-step-btn').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label')));
  expect(counts).toEqual([
    '01 Learn, Concept videos, 4 of 4 done', '02 Drill, Exercises · chop-builders, 6 of 9 done',
    '03 Play, Solos, 2 of 5 done', '04 Prove, Phase Transition Test, 1 of 6 done',
  ]);
  // Learn is complete, so Drill (the first step with something left) is open (D174 point 2).
  await expect(technique(page).locator('.tech-step-btn[aria-selected="true"]')).toHaveAttribute('data-step', 'drill');
  await expect(technique(page).locator('.tech-step-drill .tech-list-head')).toHaveText(['Exercises3 of 4', 'Chop-builders3 of 5']);
  await expect(technique(page).locator('.tech-step-drill .lv-row b').first()).toHaveText('target: level 3');
  await techStep(page, 'prove');
  await expect(technique(page).locator('.tech-step-prove .tech-step-head')).toHaveText('04 · ProvePhase Transition Test1 of 6');
  await expect(technique(page).locator('.tech-step-prove .lv-row b').first()).toHaveText('target: level 2');
  await page.screenshot({ path: testInfo.outputPath('technique.png'), fullPage: true });
  expect(monitor.pageErrors).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});

test('Setup phase: prerequisites, warm-up, lifetime chop levels and the baseline test', async ({ page }) => {
  await openApp(page, { localState: baseState({ checks: checksFor(['p0.pre.0']) }) });
  await openView(page, 'technique');
  await expect(technique(page).locator('.tech-sub')).toHaveText('Setup · 1 of 2');
  await expect(technique(page).locator('.pillar-card-title')).toHaveText('Phase 0 · Setup');
  await expect(technique(page).locator('.pillar-card-line')).toHaveText('1 of 2 done in this phase');
  // Slice 4.10s (D174 point 4): Learn = prerequisites + warm-up (the only step that counts); Drill = lifetime chop
  // levels; Play dimmed; Prove = the baseline test. Learn has something left, so it is open.
  await expect(technique(page).locator('.tech-step-btn[aria-selected="true"]')).toHaveAttribute('data-step', 'learn');
  await expect(technique(page).locator('.tech-step-learn [data-key="p0.pre.0"]')).toHaveText('✓ Completed');
  await expect(technique(page).locator('.tech-step-learn')).toContainText('Ultimate 5-Minute Warm-Up');
  await expect(technique(page).locator('#tech-tab-play')).toBeDisabled();
  await expect(technique(page).locator('#tech-tab-play')).toContainText('Not in this phase');
  await expect(technique(page).locator('#tech-tab-drill .ts-count, #tech-tab-prove .ts-count')).toHaveText(['', '']);
  await techStep(page, 'drill');
  await expect(technique(page).locator('.tech-step-drill .lv-row b')).toHaveText(Array(5).fill('lifetime level'));
  await techStep(page, 'prove');
  await expect(technique(page).locator('.tech-step-prove .tech-step-head')).toHaveText('04 · ProveBaseline test');
  await expect(technique(page).locator('.tech-step-prove .lv-row b').first()).toHaveText('baseline');
});

test('All phases: the current one is not repeated; another opens with its content and can be marked', async ({ page }) => {
  await openApp(page, { localState: beginner() });
  await openView(page, 'technique');
  await techPart(page, 'phases');
  const rows = await technique(page).locator('.tech-phases .tech-phase').evaluateAll((r) => r.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  expect(rows).toEqual([
    'Phase 0Setup · Setup & BaselineComplete›',
    'Phase 1Beginner · Levels 1–2Current · 54%›', // slice 4.5d: › back to the current phase
    'Phase 2Intermediate · Level 3›',
    'Phase 3Advanced · Level 4›',
    'Phase 4Pro · Level 5›',
  ]);
  await expect(technique(page).locator('[data-acc="tp1"]')).toHaveCount(0);
  // Each checklist key appears once on the page.
  await expect(technique(page).locator('[data-key="p1.e.0"]')).toHaveCount(1);

  await technique(page).locator('[data-acc="tp2"]').click();
  const p2 = technique(page).locator('.acc:has(> [data-acc="tp2"]) > .accbody');
  await expect(p2.locator('[data-action="togm"]')).toHaveCount(13);
  // Slice 4.10s (D174 point 5, option 1): the open phase shows its four steps one under the other, in step order.
  await expect(p2.locator('.tech-step-h')).toHaveText(['01 · Learn', '02 · Drill', '03 · Play', '04 · Prove']);
  await expect(p2.locator('.tech-phase-step-drill .lv-row b').first()).toHaveText('target: level 6');
  await expect(p2.locator('.tech-phase-step-prove .lv-row b').first()).toHaveText('target: level 3');
  await p2.locator('[data-key="p2.s.0"]').click();
  await expect(p2.locator('[data-key="p2.s.0"]')).toHaveText('✓ Mastered');
  const saved = await localSaved(page);
  expect(saved.checks['p2.s.0']).toBe('2026-11-10');
  expect(saved.phaseIndex).toBe(1);
  await technique(page).locator('[data-acc="tp2"]').click();
  await expect(p2).toHaveCount(0);
});

test('Essential Skills lists the 5 weekday micro-doses (moved from LIBRARY)', async ({ page }) => {
  await openApp(page);
  await openView(page, 'technique');
  await techPart(page, 'essentials');
  // Slice 4.10y (D180 point 1): one open tile per weekday instead of an accordion list (same five skills and days).
  const tiles = technique(page).locator('.tech-part-essentials .ess-tile');
  expect(await tiles.evaluateAll((ts) => ts.map((t) => t.querySelector('.ess-name').textContent.replace(/\u2011/g, '-') + ' (' + t.querySelector('.ess-day').firstChild.textContent.trim() + ')'))).toEqual([
    'Ear Training (Monday)', 'Rhythm (Tuesday)', 'Time Signatures (Wednesday)',
    'Sight-Reading (Thursday)', 'Reinforce Weakest (Friday)',
  ]);
});

// Slice 4.5c (D129): the HOME shortcut buttons left; TECHNIQUE is reached from the menu and the phone bar.
test('HOME has no Phase Transition Test, Jump to phase or shortcut buttons', async ({ page }) => {
  await openApp(page, { localState: beginner() });
  await expect(home(page).locator('h3', { hasText: 'Phase Transition Test' })).toHaveCount(0);
  await expect(home(page).locator('h3', { hasText: 'Jump to phase' })).toHaveCount(0);
  await expect(home(page).locator('[data-action="test"]')).toHaveCount(0);
  await expect(home(page).locator('[data-action="setphase"]')).toHaveCount(0);
  await expect(home(page).locator('[data-rail="technique"]')).toHaveCount(1); // the rail replaced the phase bar (4.4)
  // Slice 4.10m (D167): Next up left HOME, so HOME has no link to TECHNIQUE or LIBRARY at all (menu and phone bar).
  await expect(home(page).locator('.navbtn, [data-action="go"][data-view="technique"], [data-action="go"][data-view="library"]')).toHaveCount(0);
});

test('LIBRARY no longer holds the phases or Essential Skills', async ({ page }) => {
  await openApp(page, { localState: beginner() });
  await openView(page, 'library');
  await expect(library(page).locator('[data-acc="shredroadmap"], [data-acc="essentials"], [data-acc^="p"]')).toHaveCount(0);
  await expect(library(page).locator('[data-key^="p1."]')).toHaveCount(0);
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone layout');

  test('four steps, one open at a time; the header is at most 120 px (D174)', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    const steps = technique(page).locator('.tech-step-btn');
    // Phone: number + short count on the first line, the name under it (Q1 option 1).
    expect((await steps.locator('.ts-num').allTextContents())).toEqual(['01', '02', '03', '04']);
    expect((await steps.locator('.ts-short').allTextContents())).toEqual(['4/4', '6/9', '2/5', '1/6']);
    await expect(steps.locator('.ts-what').first()).toBeHidden();
    await expect(technique(page).locator('.tech-step-drill')).toBeVisible();
    await expect(technique(page).locator('.tech-step:visible')).toHaveCount(1);
    await techStep(page, 'play');
    await expect(technique(page).locator('.tech-step-play')).toBeVisible();
    await expect(technique(page).locator('.tech-step-drill')).toBeHidden();
    // The step is page state only: nothing saved.
    const saved = await localSaved(page);
    expect(saved.techStep).toBeUndefined();
    expect(saved.techTab).toBeUndefined();
    // Phone Prove: "Final test · target: level 2" in the line under the name.
    await techStep(page, 'prove');
    await expect(technique(page).locator('.lv-final-phone')).toBeVisible();
    await expect(technique(page).locator('.lv-final-desk')).toBeHidden();

    const h = await technique(page).locator('.tech-header').evaluate((el) => el.getBoundingClientRect().height);
    expect(h).toBeLessThanOrEqual(120);
  });

  test('phone bar: TECHNIQUE is the third slot and shows as active', async ({ page }) => {
    await openApp(page);
    await page.locator('#botnav [data-view="technique"]').click();
    await expect(page.locator('#botnav [data-view="technique"]')).toHaveClass(/active/);
  });
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop layout');

  test('four steps, one open at a time (D174); the three tiles at the bottom', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    const steps = technique(page).locator('.tech-step-btn');
    await expect(steps.locator('.ts-what')).toHaveText(['Concept videos', 'Exercises · chop-builders', 'Solos', 'Phase Transition Test']);
    await expect(steps.locator('.ts-long')).toHaveText(['4 of 4', '6 of 9', '2 of 5', '1 of 6']);
    await expect(technique(page).locator('.tech-step:visible')).toHaveCount(1);
    await techStep(page, 'learn');
    await expect(technique(page).locator('.tech-step-learn .tech-step-head')).toHaveText('01 · LearnConcept videos4 of 4');
    await techStep(page, 'prove');
    await expect(technique(page).locator('.lv-final-desk')).toBeVisible();
    await expect(technique(page).locator('.lv-final-phone')).toBeHidden();
    const tiles = technique(page).locator('.tech-links .tech-link');
    await expect(tiles).toHaveCount(3);
    const tops = await tiles.evaluateAll((ts) => ts.map((t) => Math.round(t.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1); // one row
  });
});

test.describe('Phase settings (D115)', () => {
  // Slice 4.10y (D180 point 2): no "Change phase" step any more; the list shows at once, a pick opens and closes.
  test('the phase list shows at once; a pick opens its confirmation and closes again', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    await openView(page, 'technique');
    await expect(technique(page).locator('.ps-list')).toBeHidden();
    await techPart(page, 'settings');
    await expect(technique(page).locator('.ps-row.cur .ps-name')).toHaveText('Phase 1 · Beginner');
    await pickPhase(page, 2);
    await expect(technique(page).locator('.ps-confirm')).toHaveCount(1);
    await pickPhase(page, 2);
    await expect(technique(page).locator('.ps-confirm')).toHaveCount(0);
  });

  test('jumping back saves a "before-phase-jump" backup of the state before the jump', async ({ page }) => {
    await openApp(page, { localState: advanced() });
    // A change first, so the state differs from the start-up daily snapshot (otherwise it is already safe, D102).
    await openView(page, 'technique');
    await techStep(page, 'drill');
    await technique(page).locator('.tech-step-drill [data-action="chop"][data-t="alt"][data-d="1"]').click();
    await settle(page);
    await chooseBackTo(page, 1);
    await expect(technique(page)).toContainText('A backup is saved on this device first.');
    const before = await localSaved(page);
    await technique(page).locator('[data-action="confirmjump"]').click();
    await expect(page.locator('#toast')).toHaveText('Now on Beginner: later phases reset');

    const jump = (await backups(page)).filter((b) => b.reason === 'before-phase-jump');
    expect(jump).toHaveLength(1);
    expect(jump[0].state).toEqual(before);
    expect(jump[0].state.phaseIndex).toBe(3);
    expect(jump[0].state.chop.alt).toBe(9);
    expect((await localSaved(page)).phaseIndex).toBe(1);

    // The Restore list names it in plain words.
    // Slice 4.5a (D124): the Restore list is on the Account & data page.
    const account = await accountPanel(page);
    await account.locator('[data-action="openrestore"]').click();
    await expect(account.locator('[data-action="pickrestore"]').first()).toContainText('Before phase change');
  });

  test('when the current state already equals the newest backup, no duplicate is added', async ({ page }) => {
    await openApp(page, { localState: advanced() });
    // The daily snapshot taken at start-up already holds this exact state.
    const startList = await backups(page);
    expect(startList[startList.length - 1].reason).toBe('daily');
    await chooseBackTo(page, 1);
    await technique(page).locator('[data-action="confirmjump"]').click();
    await expect(page.locator('#toast')).toHaveText('Now on Beginner: later phases reset');
    expect((await backups(page)).length).toBe(startList.length);
  });

  test('jumping forward saves no backup (nothing is cleared)', async ({ page }) => {
    await openApp(page, { localState: beginner() });
    const count = (await backups(page)).length;
    await openView(page, 'technique');
    await pickPhase(page, 2);
    await technique(page).locator('[data-action="confirmjump"]').click(); // slice 4.10y (D180): forward asks too
    await expect(page.locator('#toast')).toHaveText('Now on Intermediate: earlier phases marked complete');
    expect((await backups(page)).length).toBe(count);
  });

  test('if the backup cannot be written, the jump back does not run', async ({ page }) => {
    // The start-up daily snapshot would make the state "already safe", so the backup list is made
    // unreadable-to-write from the start: every write to the backup key fails.
    await page.addInitScript((key) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === key) throw new DOMException('QuotaExceededError', 'QuotaExceededError');
        return original.call(this, k, v);
      };
    }, BACKUP_KEY);
    const monitor = await openApp(page, { localState: advanced() });
    await chooseBackTo(page, 1);
    await technique(page).locator('[data-action="confirmjump"]').click();
    await expect(page.locator('#toast')).toHaveText('Could not back up your progress. The phase was not changed.');
    await expect(technique(page).locator('[data-action="confirmjump"]')).toHaveCount(0);
    expect(await localSaved(page)).toEqual(advanced());
    expect(monitor.pageErrors).toEqual([]);
  });

  test('over data from a newer app version, the jump back is refused and nothing changes', async ({ page }) => {
    await openApp(page, { localState: advanced() });
    await settle(page);
    const newer = { ...advanced(), schemaVersion: 99 };
    await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), ['shredRoadmapState_v10', newer]);
    await page.reload();
    await expect(page.locator('#splash')).toHaveCount(0);
    await page.waitForFunction(() => window.__SHRED_TEST__.calls.includes('onAuthStateChanged'));
    await settle(page);
    await chooseBackTo(page, 1);
    await technique(page).locator('[data-action="confirmjump"]').click();
    await expect(page.locator('#toast')).toHaveText('Your progress was saved by a newer version of the app. Reload the page to update.');
    expect(await localSaved(page)).toEqual(newer);
    expect((await backups(page)).filter((b) => b.reason === 'before-phase-jump')).toEqual([]);
    expect(await cloudWrites(page)).toEqual([]);
  });
});
