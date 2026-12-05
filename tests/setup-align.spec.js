// Slice 4.10u (D176): Guitar Setup as approved on the canvas "SHRED — Guitar Setup" (option D (a)). No introduction;
// the note keeps its first sentence, centred; from 1280 px the note ends where the 4th measurement tile ends and the
// 44 px video button runs from the 5th tile's left edge to the right margin; the button shows the video's full title
// while it fits on one line, else "Setup Guide"; the steps run across the card; on the phone the PRS Tremolo Float tile
// is third and spans both columns. Nothing is written.
const { test, expect } = require('@playwright/test');
const { openApp, openView, localSaved, unexpectedConsoleErrors } = require('./support/app');
const { progressState } = require('./support/fixtures');

const box = async (loc) => { const b = await loc.boundingBox(); return { x: b.x, y: b.y, w: b.width, h: b.height, r: b.x + b.width }; };
const lineCount = (loc) => loc.evaluate((el) => {
  const r = document.createRange(); r.selectNodeContents(el);
  return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size;
});

for (const [guitar, title] of [['prs', 'Official PRS Setup Guide'], ['epi', 'Epiphone Les Paul Setup Guide']]) {
  for (const w of [1440, 1280]) {
    test(`desktop ${w} px, ${guitar}: note to the 4th tile, the button from the 5th tile to the margin, the long title`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'desktop layout');
      await page.setViewportSize({ width: w, height: 900 });
      await openApp(page, { localState: progressState({ setupGuitar: guitar, setupTuning: 'e_std' }), oswald: true });
      await openView(page, 'setup');
      const panel = page.locator('#panel-setup');
      const tiles = panel.locator('.setup-tile');
      const t4 = await box(tiles.nth(3));
      const t5 = await box(tiles.nth(4));
      const measure = await box(panel.locator('.setup-measure'));
      const note = await box(panel.locator('.setup-note'));
      const video = await box(panel.locator('.setup-video'));
      expect(Math.abs(note.x - measure.x)).toBeLessThan(1);
      expect(Math.abs(note.r - t4.r)).toBeLessThan(1.5);
      expect(Math.abs(video.x - t5.x)).toBeLessThan(1.5);
      expect(Math.abs(video.r - measure.r)).toBeLessThan(1);
      expect(Math.round(video.h)).toBe(44);
      expect(Math.abs((video.y + video.h / 2) - (note.y + note.h / 2))).toBeLessThan(2);
      expect(await panel.locator('.setup-note').evaluate((el) => getComputedStyle(el).textAlign)).toBe('center');
      await expect(panel.locator('.setup-video-long')).toBeVisible();
      await expect(panel.locator('.setup-video-long')).toHaveText(title);
      await expect(panel.locator('.setup-video-short')).toBeHidden();
      if (w === 1440) expect(await lineCount(panel.locator('.setup-note'))).toBe(1);
    });
  }
}

test('the button falls back to "Setup Guide" when the long title does not fit on one line', async ({ page }) => {
  await openApp(page, { localState: progressState({ setupGuitar: 'epi' }) });
  await openView(page, 'setup');
  const btn = page.locator('#panel-setup .setup-video');
  await expect(btn.locator('.setup-video-long')).toBeVisible();
  await btn.evaluate((el) => { el.style.width = '150px'; el.style.justifySelf = 'start'; }); // CSSOM: allowed by the CSP
  await expect(btn.locator('.setup-video-short')).toBeVisible();
  await expect(btn.locator('.setup-video-long')).toBeHidden();
  await expect(btn).toHaveAttribute('aria-label', 'Epiphone Les Paul Setup Guide');
  await btn.evaluate((el) => { el.style.width = ''; el.style.justifySelf = ''; });
  await expect(btn.locator('.setup-video-long')).toBeVisible();
});

test('phone, PRS: Tremolo Float is the third tile and spans both columns; the others stay in pairs', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page, { localState: progressState({ setupGuitar: 'prs' }) });
  await openView(page, 'setup');
  const tiles = await page.locator('#panel-setup .setup-tile').evaluateAll((ts) => ts.map((t) => {
    const b = t.getBoundingClientRect();
    return { label: t.querySelector('.setup-tile-label').textContent, top: Math.round(b.top), w: Math.round(b.width) };
  }));
  const ordered = [...tiles].sort((a, b) => a.top - b.top || 0);
  const rows = [...new Set(ordered.map((t) => t.top))].map((y) => ordered.filter((t) => t.top === y).map((t) => t.label));
  expect(rows.map((r) => r.length)).toEqual([2, 1, 2, 2]);
  expect(rows[1]).toEqual(['Tremolo Float']);
  const float = tiles.find((t) => t.label === 'Tremolo Float');
  const pair = tiles.find((t) => t.label === 'String Gauge');
  expect(float.w).toBeGreaterThan(pair.w * 2 - 1);
});

test('phone, Les Paul: six tiles in three pairs, the order unchanged', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone layout');
  await openApp(page, { localState: progressState({ setupGuitar: 'epi' }) });
  await openView(page, 'setup');
  const tops = await page.locator('#panel-setup .setup-tile').evaluateAll((ts) => ts.map((t) => Math.round(t.getBoundingClientRect().top)));
  expect([...new Set(tops)].map((y) => tops.filter((v) => v === y).length)).toEqual([2, 2, 2]);
  expect([...tops].sort((a, b) => a - b)).toEqual(tops);
});

test('no introduction, the one-sentence note, and nothing written', async ({ page }) => {
  const monitor = await openApp(page, { localState: progressState({ setupGuitar: 'prs', setupTuning: 'drop_d' }) });
  const before = await localSaved(page);
  await openView(page, 'setup');
  const panel = page.locator('#panel-setup');
  await expect(panel.locator('.setup-lede')).toHaveCount(0);
  await expect(panel).not.toContainText('Work through these steps');
  await expect(panel.locator('.setup-note')).toHaveText('Note: These targets suit 10-52 strings in Drop D on the PRS SE CE 24 (25" scale).');
  expect(await localSaved(page)).toEqual(before);
  expect(unexpectedConsoleErrors(monitor)).toEqual([]);
});
