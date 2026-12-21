// Playwright config for the screenshots skill (D191): the project's own config,
// pointed at this folder's spec, run from the repository root.
const path = require('path');
const base = require('../../../playwright.config.js');

const ROOT = path.resolve(__dirname, '../../..');

module.exports = {
  ...base,
  testDir: __dirname,
  testMatch: 'screenshots.spec.js',
  reporter: [['list']],
  outputDir: path.join(ROOT, 'test-results', 'screenshots'),
  webServer: { ...base.webServer, cwd: ROOT },
};
