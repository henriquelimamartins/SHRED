// Slice 4.10t (D175): touch and layout. AUDIT-4.10 points 57 (phone tap areas), 60 / 69 (Guitar Setup),
// 72 (IMPROVISATION Gate card), 73 + the reading rule (justified on desktop, left on the phone), 75 (profile sheet
// bounce) and 79 (hover on desktop). Point 81 (no sync notification on opening) is checked in read-before-write
// and stale-sessions. Nothing here writes progress.
const { test, expect } = require('@playwright/test');
const { openApp, openView, accountPanel, techPart, techStep, settle, cloudWrites, localSaved, unexpectedConsoleErrors } = require('./support/app');
const { TEST_USER, USER_DOC, progressState } = require('./support/fixtures');

const box = async (loc) => { const b = await loc.boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
const css = (loc, prop) => loc.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);
const lines = (loc) => loc.evaluate((el) => {
  const r = document.createRange(); r.selectNodeContents(el);
  const tops = new Set([...r.getClientRects()].map((c) => Math.round(c.top)));
  return tops.size;
});

// --- Point 79: hover on desktop ---------------------------------------------------------------------------------

test('desktop: controls that had no hover now change on hover (border, colour or underline only)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse hover is a desktop check');
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  const changes = async (loc, prop, inner) => {
    const target = inner ? loc.locator(inner).first() : loc;
    await page.mouse.move(1, 1); await page.waitForTimeout(250);
    const before = await css(target, prop);
    const size = await box(loc);
    await loc.hover(); await page.waitForTimeout(250);
    const after = await css(target, prop);
    const size2 = await box(loc);
    expect(Math.abs(size2.w - size.w) + Math.abs(size2.h - size.h), 'nothing changes size').toBeLessThan(1);
    return before !== after;
  };
  await openView(page, 'daily');
  const daily = page.locator('#panel-daily');
  expect(await changes(daily.locator('.blkcheck').first(), 'border-top-color', '.box'), 'Practiced box').toBe(true);
  expect(await changes(daily.locator('.mbtn:not(.on)').first(), 'border-top-color'), 'Mastered button').toBe(true);
  expect(await changes(daily.locator('.stepper button').first(), 'border-top-color'), 'stepper').toBe(true);
  expect(await changes(daily.locator('.blk a[href]').first(), 'text-decoration-color'), 'inline link').toBe(true);
  await openView(page, 'setup');
  for (const sel of ['[data-action="setGuitar"]', '[data-action="setTuning"]']) {
    expect(await changes(page.locator('#panel-setup ' + sel), 'border-top-color'), sel).toBe(true);
  }
  await openView(page, 'home');
  expect(await changes(page.locator('#panel-home .hb-continue'), 'background-color'), 'Continue session').toBe(true);
  expect(await changes(page.locator('#panel-home .hk-open'), 'color'), 'Open Improvisation').toBe(true);
  await openView(page, 'technique');
  await techPart(page, 'phases');
  expect(await changes(page.locator('#panel-technique button.tech-phase.cur'), 'border-top-color'), 'current phase row').toBe(true);
  await accountPanel(page);
  expect(await changes(page.locator('#panel-account .acct-switch'), 'border-top-color', '.acct-switch-track'), 'Sound switch').toBe(true);
});

test('the new hover rules apply only where the device has a mouse', async ({ page }) => {
  await openApp(page);
  const inHoverOnly = await page.evaluate(() => {
    const found = [];
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      for (const r of rules) {
        if (r.type === CSSRule.MEDIA_RULE) {
          for (const inner of r.cssRules) if (/setup-select:hover|\.mbtn:hover|blkcheck:hover/.test(inner.selectorText || '')) found.push(r.conditionText);
        } else if (/setup-select:hover|\.mbtn:hover|blkcheck:hover/.test(r.selectorText || '')) found.push('none');
      }
    }
    return found;
  });
  expect(inHoverOnly.length).toBeGreaterThan(0);
  for (const c of inHoverOnly) expect(c).toContain('hover: hover');
});

// --- Point 57: phone tap areas ----------------------------------------------------------------------------------

test('phone: the notification close button and the underlined inline links are at least 44 px tall to tap', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone tap areas');
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  await openView(page, 'daily');
  const link = page.locator('#panel-daily .blk a[href]:visible').first();
  const before = await box(page.locator('#panel-daily .blk').first());
  expect(Math.round((await box(link)).h)).toBeGreaterThanOrEqual(44);
  expect(await css(link, 'display')).toBe('inline'); // same look: still an inline link in its line
  await openView(page, 'technique');
  await techStep(page, 'drill');
  expect(Math.round((await box(page.locator('#panel-technique .itxt a:visible').first())).h)).toBeGreaterThanOrEqual(44);
  await openView(page, 'daily');
  const after = await box(page.locator('#panel-daily .blk').first());
  expect(Math.abs(after.h - before.h)).toBeLessThan(1); // the block does not grow
  await page.evaluate(async () => {
    const m = await import(document.querySelector('script[type="module"]').src.replace(/main\.js\?v=\d+$/, 'ui.js?v=2'));
    m.showToast('Backup downloaded.');
  });
  const close = page.locator('#toast .toast-close');
  const b = await box(close);
  expect(Math.round(b.w)).toBeGreaterThanOrEqual(44);
  expect(Math.round(b.h)).toBeGreaterThanOrEqual(44);
});

// --- Points 60 / 69: Guitar Setup --------------------------------------------------------------------------------

for (const [guitar, rows] of [['prs', [4, 3]], ['epi', [3, 3]]]) {
  test(`desktop 1024 px: ${guitar} measurement tiles ${rows.join(' + ')}; intro, note and video in one row`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop layout');
    await page.setViewportSize({ width: 1024, height: 768 });
    await openApp(page, { localState: progressState({ setupGuitar: guitar }) });
    await openView(page, 'setup');
    const panel = page.locator('#panel-setup');
    const ys = await panel.locator('.setup-tile').evaluateAll((ts) => ts.map((t) => Math.round(t.getBoundingClientRect().top)));
    const counts = [...new Set(ys)].map((y) => ys.filter((v) => v === y).length);
    expect(counts).toEqual(rows);
    const lede = await box(panel.locator('.setup-lede'));
    const note = await box(panel.locator('.setup-note'));
    const video = await box(panel.locator('.setup-video'));
    expect(note.x).toBeGreaterThan(lede.x + lede.w - 1);
    expect(video.x).toBeGreaterThan(note.x + note.w - 1);
    expect(Math.abs(video.y - note.y)).toBeLessThan(2);
    expect(Math.abs(video.h - note.h)).toBeLessThan(2); // stretched to the note's height
    expect(Math.abs((lede.y + lede.h / 2) - (note.y + note.h / 2))).toBeLessThan(3); // centred against each other
  });
}

test('desktop 1440 px: the PRS tiles stay in one row; the measurements and the steps start level', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await openApp(page);
  await openView(page, 'setup');
  const panel = page.locator('#panel-setup');
  const ys = await panel.locator('.setup-tile').evaluateAll((ts) => ts.map((t) => Math.round(t.getBoundingClientRect().top)));
  expect(new Set(ys).size).toBe(1);
  const m = await box(panel.locator('.setup-measure'));
  const s = await box(panel.locator('.setup-steps'));
  expect(Math.abs(m.x - s.x)).toBeLessThan(1);
  expect(Math.abs(m.w - s.w)).toBeLessThan(1);
});

test('Setup Guide button: play icon above the label on desktop, a full-width button on the phone; full title as its name', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'setup');
  const btn = page.locator('#panel-setup .setup-video');
  await expect(btn).toHaveText('Setup Guide');
  await expect(btn).toHaveAttribute('aria-label', 'Official PRS Setup Guide');
  const icon = await box(btn.locator('.setup-video-play'));
  const label = await box(btn.locator('.setup-video-label'));
  if (isMobile) {
    const panel = await box(page.locator('#panel-setup .setup-steps'));
    expect(Math.abs((await box(btn)).w - panel.w)).toBeLessThan(2);
  } else {
    expect(Math.round(icon.w)).toBe(34);
    expect(icon.y + icon.h).toBeLessThanOrEqual(label.y + 1);
  }
  expect(await css(btn, 'background-color')).toBe('rgb(216, 58, 64)'); // --red-fill
});

test('desktop: step paragraphs are about 68 characters wide', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop line length');
  await openApp(page);
  await openView(page, 'setup');
  const p = page.locator('#panel-setup .setup-step-body p').first();
  const width = (await box(p)).w;
  const ch = await p.evaluate((el) => { const s = document.createElement('span'); s.textContent = '0'; el.appendChild(s); const w = s.getBoundingClientRect().width; s.remove(); return w; });
  expect(width / ch).toBeLessThanOrEqual(68.5);
  expect(width / ch).toBeGreaterThan(60);
});

// --- Point 72: IMPROVISATION Gate card ----------------------------------------------------------------------------

test('IMPROVISATION: the Gate card count is hidden on desktop and shown on the phone; descriptions are the approved texts', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'improv');
  const count = page.locator('#panel-improv .improv-gate-count');
  if (isMobile) await expect(count).toBeVisible(); else await expect(count).toBeHidden();
  await expect(page.locator('#panel-improv .improv-gate-desc')).toHaveText('Leave the boxes: expressive melodies along the neck.');
  const descs = await page.evaluate(async () => (await import('/js/data/improv.js?v=5')).IMPROV_GATES.map((g) => g.desc));
  expect(descs).toEqual([
    'Leave the boxes: expressive melodies along the neck.',
    'Kill the lag: land on the changes exactly as they happen.',
    "Break the square: end phrases where the ear doesn't expect.",
    'Turn theory into emotion: command colors without leaving the key.',
    'The Master Level: your ear leads and your hands follow.',
  ]);
});

test('desktop: every Gate description fits on one line at 1440, 1180 and 1024 px', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop widths');
  await openApp(page);
  await openView(page, 'improv');
  const desc = page.locator('#panel-improv .improv-gate-desc');
  const texts = await page.evaluate(async () => (await import('/js/data/improv.js?v=5')).IMPROV_GATES.map((g) => g.desc));
  for (const w of [1440, 1180, 1024]) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const t of texts) {
      await desc.evaluate((el, s) => { el.textContent = s; }, t); // measured in the real card; re-rendered below
      expect(await lines(desc), `${w} px: ${t}`).toBe(1);
    }
  }
});

// --- Point 73 + the reading rule ----------------------------------------------------------------------------------

test('reading rule: running text justified with hyphenation on desktop, left-aligned on the phone; labels stay left', async ({ page, isMobile }) => {
  await openApp(page, { localState: progressState({ phaseIndex: 1 }) });
  await openView(page, 'setup');
  const step = page.locator('#panel-setup .setup-step-body p').first();
  if (isMobile) {
    expect(await css(step, 'text-align')).toMatch(/^(start|left)$/);
  } else {
    expect(await css(step, 'text-align')).toBe('justify');
    expect(await css(step, 'hyphens')).toBe('auto');
  }
  expect(await css(page.locator('#panel-setup .setup-lede'), 'text-align')).toMatch(/^(start|left)$/); // the balanced intro
  expect(await css(page.locator('#panel-setup .setup-tile-label').first(), 'text-align')).toBe('center');
  expect(await css(page.locator('#panel-setup .setup-step-title').first(), 'text-align')).toMatch(/^(start|left)$/);
  await openView(page, 'technique');
  await techPart(page, 'settings');
  await page.locator('#panel-technique [data-action="phasesettings"]').click();
  await settle(page);
  const note = page.locator('#panel-technique .tech-note').first();
  expect(await css(note, 'text-align')).toMatch(isMobile ? /^(start|left)$/ : /^justify$/); // point 73: the phone note is left-aligned
  await openView(page, 'improv');
  const rule = page.locator('#panel-improv .ex-line-rule dd').first();
  expect(await css(rule, 'text-align')).toMatch(isMobile ? /^(start|left)$/ : /^justify$/); // point 71
});

// --- Point 75: profile sheet ----------------------------------------------------------------------------------

test('phone: the profile sheet is 1 px taller inside than it is, so iOS can rubber-band it; Logout stays on screen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone sheet');
  await page.setViewportSize({ width: 375, height: 812 });
  await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState() }, localState: progressState() });
  await (await accountPanel(page)).locator('.profile-card').click();
  const dialog = page.locator('#profile-dialog');
  await expect(dialog).toBeVisible();
  const [sh, ch] = await dialog.evaluate((el) => [el.scrollHeight, el.clientHeight]);
  expect(sh - ch).toBe(1);
  await page.waitForTimeout(400); // the sheet slides in
  await expect(page.locator('#profile-dialog .profile-logout')).toBeInViewport({ ratio: 1 });
});

// --- Nothing written ----------------------------------------------------------------------------------------------

test('opening the changed pages writes nothing and logs no errors', async ({ page }) => {
  const monitor = await openApp(page, { user: TEST_USER, docs: { [USER_DOC]: progressState({ phaseIndex: 1 }) }, localState: progressState({ phaseIndex: 1 }) });
  await settle(page);
  const before = await localSaved(page);
  for (const v of ['setup', 'improv', 'library', 'daily', 'technique', 'account']) await openView(page, v);
  expect(await localSaved(page)).toEqual(before);
  expect(await cloudWrites(page)).toEqual([]);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});
