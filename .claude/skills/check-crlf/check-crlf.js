#!/usr/bin/env node
// check-crlf (D191): the working copy keeps Windows line endings (CRLF).
// Lists changed text files (against origin/main, committed or not, plus new
// untracked files) that contain a bare LF, or a byte-order mark; --fix rewrites
// them as UTF-8 without BOM, CRLF.
//
// Usage (from the repository root):
//   node .claude/skills/check-crlf/check-crlf.js [--fix] [file ...]

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.cwd();
const fix = process.argv.includes('--fix');
const given = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const TEXT = /\.(md|js|mjs|cjs|ts|tsx|json|css|html|txt|yml|yaml|svg|webmanifest)$|(^|\/)\.gitignore$/i;

function git(args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) {
    return '';
  }
}

function changed() {
  const names = new Set();
  for (const args of [
    ['diff', '--name-only', '--diff-filter=d', 'origin/main...HEAD'],
    ['diff', '--name-only', '--diff-filter=d'],
    ['diff', '--name-only', '--diff-filter=d', '--cached'],
    ['ls-files', '--others', '--exclude-standard'],
  ]) git(args).split('\n').filter(Boolean).forEach((n) => names.add(n.trim()));
  return [...names];
}

const files = (given.length ? given : changed()).map((f) => f.replace(/\\/g, '/')).filter((f) => TEXT.test(f) && fs.existsSync(path.join(ROOT, f)));
const bad = [];
for (const f of files) {
  const buf = fs.readFileSync(path.join(ROOT, f));
  const bom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  const text = buf.toString('utf8').replace(/^\uFEFF/, '');
  const bareLf = (text.match(/(^|[^\r])\n/g) || []).length;
  if (bom || bareLf) {
    bad.push(`${f}: ${bareLf} bare LF${bom ? ', BOM' : ''}`);
    if (fix) fs.writeFileSync(path.join(ROOT, f), text.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n'), 'utf8');
  }
}

console.log(`Checked ${files.length} changed text file(s).`);
if (!bad.length) console.log('All CRLF, no BOM.');
else {
  bad.forEach((b) => console.log('  ' + b));
  console.log(fix ? `Fixed ${bad.length} file(s).` : `${bad.length} file(s) to fix: run again with --fix.`);
  if (!fix) process.exitCode = 1;
}
