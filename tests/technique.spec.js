// Phase 1.3: Technique (BHGS) behaviour on main. D20 protects these calculations and state keys:
// any change to them must make these tests fail.
// Slice 4.3 (D112, D115, D122): the phases, chop-builders, Phase Transition Test and Jump to phase moved from
// LIBRARY and HOME to the TECHNIQUE page; only where the tests click changed, every expected value is the same.
// Jumping back now saves a backup first (checked in technique-page.spec.js).
const { test, expect } = require('@playwright/test');
const { openApp, localSaved, unexpectedConsoleErrors, openView, settle, techPart, techStep, pickPhase } = require('./support/app');
const {
  baseState, TECHNIQUE_PHASES, CHOP_KEYS, TEST_KEYS, phaseKeys, checksFor, levels,
} = require('./support/fixtures');

const home = (page) => page.locator('#panel-home');
const library = (page) => page.locator('#panel-library');
const technique = (page) => page.locator('#panel-technique');

// Slice 4.5c (D127 point 2): the phase % left HOME; the same % and phase name are read from the TECHNIQUE page
// (rendered on every change, also when not open), with the same expected values.
async function homePhaseStat(page) {
  const t = page.locator('#panel-technique');
  return {
    pct: (await t.locator('.pillar-card [data-rail="technique"]').getAttribute('data-pct')) + '%', // slice 4.10e: the % is the rail's
    label: (await t.locator('.tech-sub').textContent()).split(' · ')[0],
  };
}

/**
 * The 5 phases as shown on HOME, e.g. ['100%', '38%', '0%', '0%', '0%'].
 * Slice 4.4 (D123): read from the Technique rail (completed phase = full disc = 100%, current = its %, later = 0%),
 * which replaced the 5-segment phase bar; the expected values are unchanged.
 */
async function topBar(page) {
  const rail = page.locator('#panel-home [data-rail="technique"]');
  const pct = await rail.getAttribute('data-pct');
  return rail.locator('.rail-node').evaluateAll((els, p) => els.map((e) => (
    e.dataset.state === 'done' ? '100%' : (e.dataset.state === 'current' ? p + '%' : '0%'))), pct);
}

async function currentPhaseLabel(page) {
  return 'Phase ' + await page.locator('#panel-home [data-rail="technique"]').getAttribute('data-cur');
}

async function goTo(page, view) { await openView(page, view); }

/** Opens TECHNIQUE at one step of the current phase (slice 4.10s, D174: learn, drill, play, prove; it picked a phone
 *  tab before). */
async function openTechnique(page, step = 'drill') {
  await goTo(page, 'technique');
  await techStep(page, step);
}

/** Opens one phase that is not the current one from TECHNIQUE → All phases (it was Library → Shred Roadmap). */
async function openOtherPhase(page, index) {
  await goTo(page, 'technique');
  await techPart(page, 'phases');
  await technique(page).locator(`[data-acc="tp${index}"]`).click();
}

const stepper = (scope, action, key, d) => scope.locator(`[data-action="${action}"][data-t="${key}"][data-d="${d}"]`);
const stepperValue = (scope, action, key) =>
  stepper(scope, action, key, 1).locator('xpath=preceding-sibling::div[contains(@class,"lvl")]');

test.describe('phase percentage', () => {
  test('Setup phase counts its 2 prerequisites', async ({ page }) => {
    await openApp(page);
    expect(await homePhaseStat(page)).toEqual({ pct: '0%', label: 'Setup' });
    expect(await topBar(page)).toEqual(['0%', '0%', '0%', '0%', '0%']);
    expect(await currentPhaseLabel(page)).toBe('Phase 0');
  });

  test('Setup phase with 1 of 2 prerequisites is 50%', async ({ page }) => {
    await openApp(page, { localState: baseState({ checks: checksFor(['p0.pre.0']) }) });
    expect(await homePhaseStat(page)).toEqual({ pct: '50%', label: 'Setup' });
    expect(await topBar(page)).toEqual(['50%', '0%', '0%', '0%', '0%']);
  });

  test('Beginner counts 13 items + 5 chops at target + 6 tests at requirement (24 in total)', async ({ page }) => {
    // 6 items done, 2 chops at target 3 (alt, sweep), 1 test at requirement 2 (alt) → 9/24 = 37.5% → 38%
    const state = baseState({
      phaseIndex: 1,
      checks: checksFor(['p1.c.0', 'p1.c.1', 'p1.c.2', 'p1.c.3', 'p1.e.0', 'p1.e.1']),
      chop: { alt: 3, sweep: 5, legato: 2, econ: 0, tap: 0 },
      testLevel: { alt: 2, sweep: 1, legato: 0, econ: 0, tap: 0, ult: 0 },
    });
    await openApp(page, { localState: state });
    expect(await homePhaseStat(page)).toEqual({ pct: '38%', label: 'Beginner' });
    // Earlier phases show 100%, later phases 0%.
    expect(await topBar(page)).toEqual(['100%', '38%', '0%', '0%', '0%']);
    expect(await currentPhaseLabel(page)).toBe('Phase 1');
  });

  test('Pro (no concept videos) counts 12 items + 5 chops + 6 tests (23 in total)', async ({ page }) => {
    // all 12 items, nothing else → 12/23 = 52.17% → 52%
    const state = baseState({ phaseIndex: 4, checks: checksFor(phaseKeys(4)) });
    await openApp(page, { localState: state });
    expect(await homePhaseStat(page)).toEqual({ pct: '52%', label: 'Pro' });
    expect(await topBar(page)).toEqual(['100%', '100%', '100%', '100%', '52%']);
  });
});

test.describe('checklist items', () => {
  test('Mastered stores today\'s date; unmarking stores false', async ({ page }, testInfo) => {
    await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
    await openTechnique(page, 'drill');
    await page.screenshot({ path: testInfo.outputPath('technique-beginner.png') });

    const btn = technique(page).locator('[data-action="togm"][data-key="p1.e.0"]');
    await expect(btn).toHaveText('Unmastered');
    await btn.click();
    await expect(btn).toHaveText('✓ Mastered');
    expect((await localSaved(page)).checks['p1.e.0']).toBe('2026-11-10');

    await btn.click();
    await expect(btn).toHaveText('Unmastered');
    expect((await localSaved(page)).checks['p1.e.0']).toBe(false);
  });

  test('concept videos use Watched; Setup prerequisites use Completed', async ({ page }) => {
    await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
    await openTechnique(page, 'learn');
    const video = technique(page).locator('[data-action="togm"][data-key="p1.c.0"]');
    await expect(video).toHaveText('Unwatched');
    await video.click();
    await expect(video).toHaveText('✓ Watched');

    await techPart(page, 'phases');
    await technique(page).locator('[data-acc="tp0"]').click(); // Setup, from All phases
    const prereq = technique(page).locator('[data-action="togm"][data-key="p0.pre.1"]');
    await expect(prereq).toHaveText('Incomplete');
    await prereq.click();
    await expect(prereq).toHaveText('✓ Completed');

    const checks = (await localSaved(page)).checks;
    expect(checks['p1.c.0']).toBe('2026-11-10');
    expect(checks['p0.pre.1']).toBe('2026-11-10');
  });
});

test.describe('steppers stay within their limits', () => {
  test('chop-builders: 0 to 10 (shown as "level / 10", green from the phase target; D174)', async ({ page }) => {
    await openApp(page, { localState: baseState({ phaseIndex: 1, chop: { alt: 10, sweep: 0, legato: 4, econ: 0, tap: 0 } }) });
    await openTechnique(page, 'drill');
    const scope = technique(page).locator('.tech-step-drill');

    // Beginner chop target is 3: slice 4.10s (D174) shows "level / 10" with "target: level 3" under the name; it turns
    // "hit" (green) at 3 or more.
    await stepper(scope, 'chop', 'alt', 1).click();
    await expect(stepperValue(scope, 'chop', 'alt')).toHaveText('10 / 10');
    await expect(stepperValue(scope, 'chop', 'alt')).toHaveClass(/hit/);
    await stepper(scope, 'chop', 'sweep', -1).click();
    await expect(stepperValue(scope, 'chop', 'sweep')).toHaveText('0 / 10');
    await expect(stepperValue(scope, 'chop', 'sweep')).not.toHaveClass(/hit/);
    await stepper(scope, 'chop', 'legato', 1).click();
    await expect(stepperValue(scope, 'chop', 'legato')).toHaveText('5 / 10');

    expect((await localSaved(page)).chop).toEqual({ alt: 10, sweep: 0, legato: 5, econ: 0, tap: 0 });
  });

  test('transition tests: 0 to 5', async ({ page }) => {
    await openApp(page, { localState: baseState({ testLevel: { alt: 5, sweep: 0, legato: 2, econ: 0, tap: 0, ult: 0 } }) });
    await openTechnique(page, 'prove');
    const scope = technique(page).locator('.tech-step-prove');

    await stepper(scope, 'test', 'alt', 1).click();
    await expect(stepperValue(scope, 'test', 'alt')).toHaveText('5 / 5');
    await stepper(scope, 'test', 'sweep', -1).click();
    await expect(stepperValue(scope, 'test', 'sweep')).toHaveText('0 / 5');
    await stepper(scope, 'test', 'legato', -1).click();
    await expect(stepperValue(scope, 'test', 'legato')).toHaveText('1 / 5');

    expect((await localSaved(page)).testLevel).toEqual({ alt: 5, sweep: 0, legato: 1, econ: 0, tap: 0, ult: 0 });
  });

  test('bonus content: within each item\'s maximum', async ({ page }) => {
    await openApp(page, { localState: baseState({ bonusLevel: { pentatonics: 5 } }) });
    await goTo(page, 'library');
    await library(page).locator('[data-acc="bonuslib"]').click();
    const scope = library(page);
    const bonus = (key, d) => scope.locator(`[data-action="bonuslvl"][data-k="${key}"][data-d="${d}"]`);
    const bonusValue = (key) => bonus(key, 1).locator('xpath=preceding-sibling::div[contains(@class,"lvl")]');

    await bonus('pentatonics', 1).click();
    await expect(bonusValue('pentatonics')).toHaveText('5/5');
    await bonus('metalLicks', 1).click();
    await expect(bonusValue('metalLicks')).toHaveText('1/10');
    await bonus('shredders', -1).click();
    await expect(bonusValue('shredders')).toHaveText('0/10');

    expect((await localSaved(page)).bonusLevel).toEqual({ pentatonics: 5, metalLicks: 1, shredders: 0 });
  });
});

test.describe('advancing', () => {
  test('completing the last Setup prerequisite moves to Beginner automatically', async ({ page }) => {
    const monitor = await openApp(page, { localState: baseState({ checks: checksFor(['p0.pre.0']) }) });
    await openTechnique(page, 'learn');
    await technique(page).locator('[data-action="togm"][data-key="p0.pre.1"]').click();

    await expect(page.locator('#toast')).toHaveText('Phase unlocked: Beginner!');
    expect((await localSaved(page)).phaseIndex).toBe(1);
    await goTo(page, 'home');
    expect(await currentPhaseLabel(page)).toBe('Phase 1');
    expect(await topBar(page)).toEqual(['100%', '0%', '0%', '0%', '0%']);
    expect(monitor.pageErrors).toEqual([]);
    expect(unexpectedConsoleErrors(monitor)).toEqual([]);
  });

  test('reaching the last test requirement in Beginner moves to Intermediate automatically', async ({ page }) => {
    const state = baseState({
      phaseIndex: 1,
      checks: checksFor(phaseKeys(1)),
      chop: levels(CHOP_KEYS, 3),
      testLevel: { ...levels(TEST_KEYS, 2), ult: 1 },
    });
    await openApp(page, { localState: state });
    expect((await homePhaseStat(page)).pct).toBe('96%'); // 23/24

    await openTechnique(page, 'prove');
    await stepper(technique(page), 'test', 'ult', 1).click();
    await expect(page.locator('#toast')).toHaveText('Phase unlocked: Intermediate!');
    expect((await localSaved(page)).phaseIndex).toBe(2);
    expect(await homePhaseStat(page)).toEqual({ pct: '0%', label: 'Intermediate' });
  });

  test('100% on the last phase (Pro) stays on Pro', async ({ page }) => {
    const state = baseState({
      phaseIndex: 4,
      checks: checksFor(phaseKeys(4)),
      chop: levels(CHOP_KEYS, 10),
      testLevel: { ...levels(TEST_KEYS, 5), ult: 4 },
    });
    await openApp(page, { localState: state });
    await openTechnique(page, 'prove');
    await stepper(technique(page), 'test', 'ult', 1).click();
    await expect(stepperValue(technique(page), 'test', 'ult')).toHaveText('5 / 5');
    expect(await homePhaseStat(page)).toEqual({ pct: '100%', label: 'Pro' });
    expect((await localSaved(page)).phaseIndex).toBe(4);
  });
});

test.describe('Jump to phase (TECHNIQUE → Phase settings since slice 4.3)', () => {
  // Slice 4.10y (D180 point 2): the phases are listed at once; a pick shows Cancel / Confirm in place, back and forward.
  async function choose(page, index) {
    await goTo(page, 'technique');
    await pickPhase(page, index);
  }

  test('jumping forward marks earlier phases complete and raises chops/tests to the target', async ({ page }) => {
    await openApp(page, { localState: baseState({ chop: { alt: 7, sweep: 0, legato: 0, econ: 0, tap: 0 } }) });
    await choose(page, 3);
    await technique(page).locator('[data-action="confirmjump"]').click();

    await expect(page.locator('#toast')).toHaveText('Now on Advanced: earlier phases marked complete');
    const saved = await localSaved(page);
    expect(saved.phaseIndex).toBe(3);
    for (const key of [...phaseKeys(0), ...phaseKeys(1), ...phaseKeys(2)]) expect(saved.checks[key], key).toBe(true);
    for (const key of phaseKeys(3)) expect(saved.checks[key], key).toBeUndefined();
    // Raised to the highest completed target (Intermediate: chop 6, test 3); higher values are kept.
    expect(saved.chop).toEqual({ alt: 7, sweep: 6, legato: 6, econ: 6, tap: 6 });
    expect(saved.testLevel).toEqual(levels(TEST_KEYS, 3));
    await goTo(page, 'home');
    expect(await topBar(page)).toEqual(['100%', '100%', '100%', '0%', '0%']);
  });

  const advancedState = () =>
    baseState({
      phaseIndex: 3,
      checks: checksFor(['p1.e.0', 'p2.e.0', 'p3.e.0']),
      chop: levels(CHOP_KEYS, 8),
      testLevel: levels(TEST_KEYS, 4),
    });

  test('jumping back asks first; Cancel changes nothing', async ({ page }) => {
    await openApp(page, { localState: advancedState() });
    await choose(page, 1);
    await expect(technique(page)).toContainText('Jump back to Phase 1?');

    await technique(page).locator('[data-action="canceljump"]').click();
    await expect(technique(page).locator('.ps-row.cur')).toHaveAttribute('aria-current', 'step');
    await expect(technique(page).locator('.ps-row.cur .ps-name')).toHaveText('Phase 3 · Advanced');
    expect(await localSaved(page)).toEqual(advancedState());
  });

  test('jumping back + Confirm resets later phases\' checklists but keeps chops and tests', async ({ page }) => {
    await openApp(page, { localState: advancedState() });
    await choose(page, 1);
    await technique(page).locator('[data-action="confirmjump"]').click();

    await expect(page.locator('#toast')).toHaveText('Now on Beginner: later phases reset');
    const saved = await localSaved(page);
    expect(saved.phaseIndex).toBe(1);
    expect(saved.checks).toEqual({ 'p1.e.0': '2026-11-01' });
    expect(saved.chop).toEqual(levels(CHOP_KEYS, 8));
    expect(saved.testLevel).toEqual(levels(TEST_KEYS, 4));
    await goTo(page, 'home');
    expect(await currentPhaseLabel(page)).toBe('Phase 1');
  });
});
