#!/usr/bin/env node
// git-guard: a PreToolUse hook for Claude Code (D190; privacy scan D191).
// Reads the tool call as JSON on stdin and refuses shell commands that could
// touch `main`, rewrite history, merge, tag, or lose work. Second line of
// defence behind the permission rules in .claude/settings.json, which match
// command text and can miss a differently written command.
// Exit 0 with no output = no objection. A JSON decision on stdout = deny or ask.

'use strict';

const { execFileSync } = require('child_process');

const NEVER_COMMIT = ['package-lock.json', 'node_modules', 'claude outputs', 'test-results', 'playwright-report'];

function readStdin() {
  try {
    return require('fs').readFileSync(0, 'utf8');
  } catch (e) {
    return '';
  }
}

function currentBranch(cwd) {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd: cwd || process.cwd(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch (e) {
    return '';
  }
}

// Split a command line into simple commands (on ; && || | and new lines),
// then into words, dropping quotes. Good enough for git / gh command lines.
function segments(command) {
  return command
    .split(/\r?\n|;|&&|\|\||\|/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((w) => w.replace(/^["']|["']$/g, '')));
}

// Find the git or gh call in a segment, skipping a leading `&`, `call` or path.
function toolCall(words) {
  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase().replace(/\\/g, '/');
    const base = w.split('/').pop().replace(/\.exe$/, '');
    if (base === 'git' || base === 'gh') {
      // skip git's global options such as -C <dir> or -c key=value
      let j = i + 1;
      const args = words.slice(j);
      const rest = [];
      for (let k = 0; k < args.length; k++) {
        if (base === 'git' && (args[k] === '-C' || args[k] === '-c') && rest.length === 0) {
          k++;
          continue;
        }
        rest.push(args[k]);
      }
      return { tool: base, args: rest };
    }
  }
  return null;
}

// Privacy scan (D191 point 4): look for private markers in what is about to be
// committed. Generic markers of the private handover are built from pieces so
// this file never contains them whole; the private words live in the private
// repository (../SHRED-private/private-patterns.txt), never in this one.
const GENERIC_MARKERS = [
  '[' + 'stated' + ']',
  'sources: [' + 'cowork' + ']',
  'sources: [' + 'chat' + ']',
];
const SELF = '.claude/hooks/git-guard.js';

function privacyScan(cwd, all) {
  const dir = cwd || process.cwd();
  let top;
  try {
    top = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (e) {
    return null;
  }
  const markers = GENERIC_MARKERS.map((m) => ({ text: m.toLowerCase(), label: 'a memory marker of the private handover' }));
  try {
    const list = require('fs').readFileSync(require('path').resolve(top, '..', 'SHRED-private', 'private-patterns.txt'), 'utf8');
    list.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
      .forEach((l, i) => markers.push({ text: l.toLowerCase(), label: `private pattern no. ${i + 1} of SHRED-private/private-patterns.txt` }));
  } catch (e) { /* no private list on this machine: generic markers only */ }

  let diff = '';
  try {
    diff = execFileSync('git', ['diff', all ? 'HEAD' : '--cached', '-U0', '--no-color'], {
      cwd: top, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024,
    });
  } catch (e) {
    return null;
  }
  let file = '';
  let line = 0;
  for (const l of diff.split('\n')) {
    if (l.startsWith('+++ ')) { file = l.replace(/^\+\+\+ (b\/)?/, '').trim(); continue; }
    const h = l.match(/^@@ -\S+ \+(\d+)/);
    if (h) { line = Number(h[1]); continue; }
    if (!l.startsWith('+') || file === SELF) continue;
    const low = l.slice(1).toLowerCase();
    const m = markers.find((k) => low.includes(k.text));
    if (m) return `Privacy scan: ${file} line ${line} contains ${m.label}. Nothing private may be committed (D187 point 3). Show the owner the line; the owner decides.`;
    line++;
  }
  return null;
}

function isMainRef(arg) {
  const a = arg.replace(/^\+/, '');
  const dest = a.includes(':') ? a.split(':').pop() : a;
  return dest === 'main' || dest === 'refs/heads/main';
}

function check(tool, args, branch, cwd) {
  const sub = (args[0] || '').toLowerCase();
  const rest = args.slice(1);
  const has = (...flags) => rest.some((a) => flags.includes(a.toLowerCase()));
  const hasPrefix = (p) => rest.some((a) => a.toLowerCase().startsWith(p));

  if (tool === 'gh') {
    const sub2 = (args[1] || '').toLowerCase();
    if (sub === 'pr' && sub2 === 'merge') return ['deny', 'Merging is the owner\'s (D187): never run gh pr merge.'];
    if (sub === 'release') return ['deny', 'Releases and tags are the owner\'s (D187).'];
    if (sub === 'repo' && (sub2 === 'delete' || sub2 === 'archive' || sub2 === 'rename' || sub2 === 'edit')) {
      return ['deny', 'Repository settings are the owner\'s.'];
    }
    if (sub === 'api' && args.some((a) => /\/merges?\b|\/merge$|git\/refs/i.test(a))) {
      return ['deny', 'No merges or ref changes through the GitHub API.'];
    }
    return null;
  }

  // git
  if (sub === 'push') {
    if (has('--force', '-f', '--force-with-lease', '--force-if-includes', '--mirror', '--all', '--tags', '--delete', '-d', '--prune') ||
        hasPrefix('--force-with-lease=') || rest.some((a) => /^-[a-z]*f/i.test(a) && !a.startsWith('--'))) {
      return ['deny', 'No force-push, mirror, tag or delete pushes (D03, D187).'];
    }
    if (rest.some((a) => a.startsWith('+'))) return ['deny', 'A "+" refspec is a force-push (D03).'];
    if (rest.some((a) => /refs\/tags\//i.test(a) || /^:/.test(a))) return ['deny', 'No tag pushes or remote deletions (D187).'];
    const refs = rest.filter((a) => !a.startsWith('-'));
    if (refs.some(isMainRef)) return ['deny', 'Never push to main (D03, D187).'];
    if (refs.length <= 1 && (branch === 'main' || branch === 'HEAD')) {
      return ['deny', 'On main or a detached HEAD, a push without an explicit branch could reach main.'];
    }
    return null;
  }
  if (sub === 'commit' && branch === 'main') return ['deny', 'Never commit on main: create the slice branch first (D03).'];
  if (sub === 'commit') {
    const all = rest.some((a) => a === '--all' || /^-[a-z]*a/i.test(a) && !a.startsWith('--'));
    const hit = privacyScan(cwd, all);
    if (hit) return ['deny', hit];
    return null;
  }
  if ((sub === 'merge' || sub === 'rebase' || sub === 'cherry-pick' || sub === 'revert' || sub === 'am') && branch === 'main') {
    return ['deny', 'Never change main locally (D03).'];
  }
  if (sub === 'tag') {
    const listing = rest.length === 0 || has('-l', '--list', '-n', '--contains', '--points-at');
    if (!listing) return ['deny', 'Tags are the owner\'s (D187).'];
    return null;
  }
  if (sub === 'branch') {
    if (rest.some((a) => a === 'main') && has('-d', '-D', '--delete', '-f', '--force', '-m', '-M', '--move')) {
      return ['deny', 'Never delete, move or reset main.'];
    }
    return null;
  }
  if (sub === 'update-ref' || sub === 'filter-branch' || sub === 'filter-repo' || sub === 'replace') {
    return ['deny', 'No history or ref rewriting.'];
  }
  if (sub === 'reset' && has('--hard', '--merge', '--keep')) return ['ask', 'git reset --hard throws away uncommitted work. Ask the owner first.'];
  if (sub === 'clean' && rest.some((a) => /^-[a-z]*f/i.test(a) || a === '--force')) {
    return ['ask', 'git clean deletes untracked files for good. Ask the owner first.'];
  }
  if ((sub === 'checkout' && rest.includes('--')) || (sub === 'restore' && !has('--staged', '-S'))) {
    return ['ask', 'This discards uncommitted changes. Ask the owner first.'];
  }
  if (sub === 'stash' && has('drop', 'clear')) return ['ask', 'This deletes stashed work. Ask the owner first.'];
  if (sub === 'add') {
    const bad = rest.find((a) => NEVER_COMMIT.some((n) => a.toLowerCase().replace(/\\/g, '/').includes(n)));
    if (bad) return ['deny', `"${bad}" must never be committed (CLAUDE.md).`];
    if (has('-f', '--force')) return ['deny', 'git add --force would stage ignored files.'];
    return null;
  }
  if (sub === 'config' && has('--global', '--system')) return ['ask', 'This changes git settings beyond this repository.'];
  return null;
}

function main() {
  let input;
  try {
    input = JSON.parse(readStdin() || '{}');
  } catch (e) {
    return; // not our business: let the normal permission flow decide
  }
  const command = (input.tool_input && input.tool_input.command) || '';
  if (!/\b(git|gh)(\.exe)?\b/i.test(command)) return;

  const branch = currentBranch(input.cwd);
  let verdict = null;
  for (const words of segments(command)) {
    const call = toolCall(words);
    if (!call) continue;
    const v = check(call.tool, call.args, branch, input.cwd);
    if (v && (!verdict || v[0] === 'deny')) verdict = v;
    if (verdict && verdict[0] === 'deny') break;
  }
  if (!verdict) return;

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: verdict[0],
      permissionDecisionReason: `git-guard: ${verdict[1]}`,
    },
  }));
}

main();
