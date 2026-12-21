// Screenshots of the screens a slice changes (D172 point 3, D191): one desktop
// and one phone image per view, saved to "Claude outputs/screenshots/" (git-ignored).
// Views come from SHRED_SHOTS, e.g. SHRED_SHOTS=home,daily. Firebase is stubbed,
// signed out, clock fixed as in the tests.
const path = require('path');
const { test } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '../../..');
const { openApp, openView } = require(path.join(ROOT, 'tests', 'support', 'app'));

const views = (process.env.SHRED_SHOTS || 'home').split(',').map((v) => v.trim()).filter(Boolean);
const outDir = path.join(ROOT, 'Claude outputs', 'screenshots');

for (const view of views) {
  test(`screenshot: ${view}`, async ({ page }, testInfo) => {
    await openApp(page);
    if (view !== 'home') await openView(page, view);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outDir, `${view}-${testInfo.project.name}.png`), fullPage: true });
  });
}
