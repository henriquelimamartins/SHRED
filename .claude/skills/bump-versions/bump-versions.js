#!/usr/bin/env node
// bump-versions (D191): raise the ?v= cache-busting number of every changed
// asset and, up the import chain, of every file whose imports were bumped,
// up to index.html. A file already bumped on this branch (its number is
// higher than on origin/main) is left alone, so running it twice is safe.
//
// Usage (from the repository root):
//   node .claude/skills/bump-versions/bump-versions.js [--dry-run] [file ...]
// With no files, it takes the files changed against origin/main (committed or not).

'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.cwd();
const dryRun = process.argv.includes('--dry-run');
const given = process.argv.slice(2).filter((a) => !a.startsWith('--'));

const REF = /(["'(])((?:\.{1,2}\/|\/)?[^"'()?\s]+\.[a-z0-9]+)\?v=(\d+)(["')])/gi;

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}
const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join('/');

function sourceFiles() {
  const files = ['index.html'];
  (function walk(dir) {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const p = dir + '/' + e.name;
      if (e.isDirectory()) walk(p);
      else if (/\.(js|css|html)$/.test(e.name)) files.push(p);
    }
  })('js');
  if (fs.existsSync(path.join(ROOT, 'css'))) {
    for (const f of fs.readdirSync(path.join(ROOT, 'css'))) if (f.endsWith('.css')) files.push('css/' + f);
  }
  return files;
}

// All ?v= references in a text: target file (repo-relative) and version.
function refsIn(file, text) {
  const out = [];
  for (const m of text.matchAll(REF)) {
    const target = rel(path.resolve(ROOT, path.dirname(file), m[2]));
    out.push({ target, version: Number(m[3]) });
  }
  return out;
}

function mainVersions(files) {
  const max = {};
  for (const f of files) {
    let text = '';
    try { text = git(['show', `origin/main:${f}`]); } catch (e) { continue; }
    for (const r of refsIn(f, text)) max[r.target] = Math.max(max[r.target] || 0, r.version);
  }
  return max;
}

function changedFiles() {
  const names = new Set();
  for (const args of [['diff', '--name-only', 'origin/main...HEAD'], ['diff', '--name-only'], ['diff', '--name-only', '--cached']]) {
    try { git(args).split('\n').filter(Boolean).forEach((n) => names.add(n.trim())); } catch (e) { /* ignore */ }
  }
  return [...names];
}

function main() {
  const files = sourceFiles();
  const texts = Object.fromEntries(files.map((f) => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]));
  const current = {};
  const importers = {};
  for (const f of files) {
    for (const r of refsIn(f, texts[f])) {
      current[r.target] = Math.max(current[r.target] || 0, r.version);
      (importers[r.target] = importers[r.target] || new Set()).add(f);
    }
  }
  const onMain = mainVersions(files);

  const seeds = (given.length ? given : changedFiles()).map((f) => f.replace(/\\/g, '/')).filter((f) => current[f] !== undefined);
  // Closure: a file whose import line changes is itself changed.
  const affected = new Set();
  const queue = [...seeds];
  while (queue.length) {
    const t = queue.shift();
    if (affected.has(t)) continue;
    affected.add(t);
    for (const imp of importers[t] || []) if (imp !== 'index.html' && current[imp] !== undefined) queue.push(imp);
  }

  const plan = [];
  for (const t of affected) {
    if ((current[t] || 0) > (onMain[t] || 0)) { plan.push({ t, from: current[t], to: current[t], skip: true }); continue; }
    plan.push({ t, from: current[t], to: current[t] + 1, skip: false });
  }

  const touched = new Set();
  for (const p of plan.filter((x) => !x.skip)) {
    for (const f of importers[p.t]) {
      texts[f] = texts[f].replace(REF, (all, open, spec, v, close) => {
        const target = rel(path.resolve(ROOT, path.dirname(f), spec));
        return target === p.t ? `${open}${spec}?v=${p.to}${close}` : all;
      });
      touched.add(f);
    }
  }

  if (!plan.length) { console.log('Nothing to bump: no changed file is referenced with ?v=.'); return; }
  for (const p of plan.sort((a, b) => a.t.localeCompare(b.t))) {
    console.log(p.skip ? `  ${p.t}: already bumped on this branch (v=${p.from})` : `  ${p.t}: v=${p.from} -> v=${p.to}`);
  }
  if (dryRun) { console.log('Dry run: no file written.'); return; }
  for (const f of touched) fs.writeFileSync(path.join(ROOT, f), texts[f], 'utf8');
  console.log(`Updated ${touched.size} file(s): ${[...touched].sort().join(', ')}`);
}

main();
