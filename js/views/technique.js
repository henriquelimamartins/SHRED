// TECHNIQUE page (slice 4.3, DECISIONS D112, D115, D117 point 6, D122).
// Slice 4.5b (D125, D126): the drawn page header (muted eyebrow + large title).
// The BHGS phases leave LIBRARY and live here: the current phase (checklist, chop-builders, Phase Transition Test),
// every phase (expandable, as in LIBRARY before), Essential Skills and a low-key "Phase settings" (Jump to phase, D115).
// Part of the BHGS pack (D113): with the pack off this page is not reachable and is not drawn.
// Calculations and state keys are unchanged (D20): it reuses the same helpers and row builders as LIBRARY did.
// Slice 4.4 (D123): the Technique rail replaces the phase bar in the header.
// Slice 4.10s (D174, AUDIT-4.10 point 80): the current phase as four steps, one open at a time on desktop and phone:
// 01 Learn (concept videos; Phase 0: prerequisites + warm-up), 02 Drill (exercises + chop-builders), 03 Play (solos),
// 04 Prove (Phase Transition Test). A step with nothing in a phase is shown dimmed and cannot be opened (Phase 0 Play,
// Phase 4 Learn). The open step is page state only (`ui.techStep`, never saved). All phases, Essential Skills and
// Phase settings are sub-pages on desktop too, opened from three tiles at the bottom. Calculations, state keys
// (`checks`, `chop`, `testLevel`, `phaseIndex`), the automatic advance and Phase settings are unchanged (D20, D115).
// Slice 4.10y (D180): Essential Skills as open weekday tiles, Phase settings as a list with Cancel / Confirm in place,
// and on the phone a chop-builder name drops "Picking" only where it would take two lines.
// Slice 4.5d (D130): as drawn. Desktop: the rail sits in the progress card (status = phase name), no count beside the
// title. Phone: a sticky 112 px header (title, "Beginner · n of N", rail), no progress card, and link rows to three
// sub-pages (All phases, Essential Skills, Phase settings) with "‹ Technique" to come back (`ui.techSub`, page state
// only, never saved). The desktop shows every part on the page as before.
import { PHASES, CHOP, TESTCATS, ESSENTIAL, ESSENTIAL_URL, PREREQ, WARMUP_URL } from "../data/bhgs.js?v=4";
import { DAY_FULL } from "../data/days.js?v=1";
import { todayName } from "../logic/dates.js?v=8";
import { MICRO_ICONS } from "./daily-side.js?v=40";
import { state } from "../store.js?v=6";
import { ui } from "../ui.js?v=3";
import { BHGS_PACK } from "../pack.js?v=1";
import { k, phasePercent, itemKeysForPhase } from "../logic/technique.js?v=61";
import { linked, checkItem, watchItem, prereqItem, itemName } from "./components.js?v=61";
import { pageHeader, backLink } from "./shell.js?v=44";
import { renderRail, techniqueRail, progressCard } from "./rails.js?v=46";

function plural(n, one, many){ return n + " " + (n === 1 ? one : many); }

// Real counts for the current phase, from the same rules as phasePercent (D20, D71).
export function phaseSummary(idx){
  var p = PHASES[idx], info = itemKeysForPhase(idx);
  var isDone = function(kk){ return !!state.checks[kk]; };
  var parts = [], done = 0, total = 0;
  function add(keys, one, many){
    var d = keys.filter(isDone).length;
    done += d; total += keys.length;
    if(keys.length - d > 0) parts.push(plural(keys.length - d, one, many));
  }
  if(p.kind === "setup"){
    add(info.keys, "prerequisite", "prerequisites");
  } else {
    add((p.concept || []).map(function(_, j){ return k(p.id, "c", j); }), "concept video", "concept videos");
    add(p.exercises.map(function(_, j){ return k(p.id, "e", j); }), "exercise", "exercises");
    add(p.songs.map(function(_, j){ return k(p.id, "s", j); }), "solo", "solos");
  }
  if(info.chopTarget){
    var c = CHOP.filter(function(x){ return state.chop[x.key] >= info.chopTarget; }).length;
    done += c; total += CHOP.length;
    if(CHOP.length - c > 0) parts.push(plural(CHOP.length - c, "chop-builder", "chop-builders"));
  }
  if(info.testReq){
    var t = TESTCATS.filter(function(x){ return state.testLevel[x.key] >= info.testReq; }).length;
    done += t; total += TESTCATS.length;
    if(TESTCATS.length - t > 0) parts.push(plural(TESTCATS.length - t, "test category", "test categories"));
  }
  return { done: done, total: total, left: parts };
}


/* ---------- Slice 4.10s (D174): the four steps ---------- */

// Phase Transition Test in technique order (owner, D174): Alternate, Economy, Sweep, Legato, Tapping; then the
// Ultimate Technique Workout as the final test (emphasis only: every category still counts the same, D20).
var PROVE_ORDER = ["alt", "econ", "sweep", "legato", "tap"];
function proveCats(){
  return PROVE_ORDER.map(function(key){ return TESTCATS.filter(function(c){ return c.key === key; })[0]; }).filter(Boolean)
    .concat(TESTCATS.filter(function(c){ return PROVE_ORDER.indexOf(c.key) === -1; }));
}

function doneCount(keys){ return keys.filter(function(kk){ return !!state.checks[kk]; }).length; }
function keysOf(p, kind, list){ return (list || []).map(function(_, j){ return k(p.id, kind, j); }); }

// The steps of one phase, with their real counts (the same rules as phaseSummary / phasePercent, D20).
// done / total are null where a step does not count for the phase (Phase 0 Drill and Prove); off = nothing in it.
export function phaseSteps(i){
  var p = PHASES[i];
  if(p.kind === "setup"){
    var pre = PREREQ.map(function(_, j){ return k("p0", "pre", j); });
    return [
      { id: "learn", num: "01", name: "Learn", what: "Prerequisites · warm-up", done: doneCount(pre), total: pre.length },
      { id: "drill", num: "02", name: "Drill", what: "Chop-builders", done: null, total: null },
      { id: "play", num: "03", name: "Play", what: "Not in this phase", off: true },
      { id: "prove", num: "04", name: "Prove", what: "Baseline test", done: null, total: null }
    ];
  }
  var ck = keysOf(p, "c", p.concept), ek = keysOf(p, "e", p.exercises), sk = keysOf(p, "s", p.songs);
  var chopHit = CHOP.filter(function(c){ return (state.chop[c.key] || 0) >= p.target; }).length;
  var testHit = TESTCATS.filter(function(c){ return (state.testLevel[c.key] || 0) >= p.testReq; }).length;
  return [
    ck.length ? { id: "learn", num: "01", name: "Learn", what: "Concept videos", done: doneCount(ck), total: ck.length }
              : { id: "learn", num: "01", name: "Learn", what: "Not in this phase", off: true },
    { id: "drill", num: "02", name: "Drill", what: "Exercises · chop-builders", done: doneCount(ek) + chopHit, total: ek.length + CHOP.length },
    sk.length ? { id: "play", num: "03", name: "Play", what: "Solos", done: doneCount(sk), total: sk.length }
              : { id: "play", num: "03", name: "Play", what: "Not in this phase", off: true },
    { id: "prove", num: "04", name: "Prove", what: "Phase Transition Test", done: testHit, total: TESTCATS.length }
  ];
}

// D174 point 2: the step open by default is the first one, 01 to 04, with something left; it is then kept in
// `ui.techStep` (page state, never saved) so it stays open while the app is open, also after its last item is done.
// A new phase (automatic advance or Phase settings) or a dimmed step picks again.
export function openStep(i){
  var steps = phaseSteps(i), on = steps.filter(function(s){ return !s.off; });
  var cur = ui.techStep;
  if(cur && cur.phase === i && on.some(function(s){ return s.id === cur.id; })) return cur.id;
  var pick = on.filter(function(s){ return s.total !== null && s.done < s.total; })[0] || on[on.length - 1];
  ui.techStep = { phase: i, id: pick.id };
  return pick.id;
}

function segs(done, total){
  if(total === null || total === undefined) return '<span class="ts-bar ts-bar-none" aria-hidden="true"><span></span></span>';
  var h = '';
  for(var n = 0; n < total; n++) h += '<span' + (n < done ? ' class="on"' : '') + '></span>';
  return '<span class="ts-bar" aria-hidden="true">' + h + '</span>';
}

function stepBar(steps, open){
  return '<div class="tech-steps" role="tablist" aria-label="Phase steps">' + steps.map(function(s){
    var on = s.id === open, has = s.total !== null && s.total !== undefined && !s.off;
    var label = s.num + ' ' + s.name + ', ' + (s.off ? 'not in this phase' : s.what + (has ? ', ' + s.done + ' of ' + s.total + ' done' : ''));
    return '<button type="button" role="tab" class="tech-step-btn' + (on ? ' on' : '') + (s.off ? ' off' : '') + '" id="tech-tab-' + s.id + '"' +
      ' aria-selected="' + (on ? 'true' : 'false') + '"' + (s.off ? '' : ' aria-controls="tech-step-panel-' + s.id + '"') + ' aria-label="' + label + '"' +
      (s.off ? ' disabled aria-disabled="true"' : ' data-action="techstep" data-step="' + s.id + '"') + '>' +
      '<span class="ts-num">' + s.num + '</span><span class="ts-dot" aria-hidden="true">·</span><span class="ts-name">' + s.name + '</span>' +
      '<span class="ts-count">' + (s.off ? '<span class="ts-dash">—</span>' : has ? '<span class="ts-long">' + s.done + ' of ' + s.total + '</span><span class="ts-short">' + s.done + '/' + s.total + '</span>' : '') + '</span>' +
      '<span class="ts-what">' + s.what + '</span>' + (s.off ? '<span class="ts-bar ts-bar-off" aria-hidden="true"></span>' : segs(s.done, s.total)) +
      '</button>';
  }).join('') + '</div>';
}

// One level row (chop-builder or test category): the name, the target line under it (D174: "target: level n",
// lower case; Phase 0: "lifetime level" / "baseline"), and − / + around "n / 10" or "n / 5" (green at the target).
function levelRow(kind, c, target, max, final){
  var store = kind === "chop" ? state.chop : state.testLevel;
  var lvl = store[c.key] || 0, hit = target && lvl >= target;
  var line = target ? 'target: level ' + target : (kind === "chop" ? 'lifetime level' : 'baseline');
  var name = final ? '<span class="lv-top">' + linked(c.label, c.url) + '<span class="lv-final lv-final-desk" aria-hidden="true">Final test</span></span>' :
    kind === "chop" ? chopLink(c) : linked(c.label, c.url);
  var sub = final ? '<span class="lv-final lv-final-phone" aria-hidden="true">Final test · </span>' + line : line;
  return '<div class="chop lv-row' + (final ? ' lv-final-row' : '') + '"><div class="nm">' + name + '<b>' + (final ? '<span class="tech-sr">Final test, </span>' : '') + sub + '</b></div><div class="stepper">' +
    '<button type="button" data-action="' + kind + '" data-t="' + c.key + '" data-d="-1" aria-label="Lower ' + c.label + ' level">−</button>' +
    '<div class="lvl' + (hit ? ' hit' : '') + '">' + lvl + ' / ' + max + '</div>' +
    '<button type="button" data-action="' + kind + '" data-t="' + c.key + '" data-d="1" aria-label="Raise ' + c.label + ' level">+</button></div></div>';
}
// Slice 4.10y (D180 point 3, AUDIT point 93): on the phone a chop-builder name that would take two lines drops its
// last word "Picking" (fitChopNames, measured); the link's accessible name is always the full title.
function chopLink(c){
  var m = /^(.*) (Picking)$/.exec(c.label);
  if(!m || !c.url) return linked(c.label, c.url);
  return '<a href="' + c.url + '" target="_blank" rel="noopener" class="lv-chop" aria-label="' + c.label + '">' + m[1] + '<span class="lv-pick"> ' + m[2] + '</span></a>';
}
var PHONE = '(max-width: 767px)', chopObserver = null, chopFontsHooked = false;
export function fitChopNames(){
  var page = document.querySelector('#panel-technique .tech-page');
  if(!page) return;
  var phone = window.matchMedia && window.matchMedia(PHONE).matches;
  page.querySelectorAll('a.lv-chop').forEach(function(a){
    var row = a.closest('.lv-row');
    if(!row) return;
    var was = row.classList.contains('lv-short');
    row.classList.remove('lv-short');
    if(!phone) return;
    var lines = a.getClientRects().length;
    if(lines === 0){ if(was) row.classList.add('lv-short'); return; } // not on screen: keep, measured when shown
    if(lines > 1) row.classList.add('lv-short');
  });
}
export function watchChopNames(){
  var page = document.querySelector('#panel-technique .tech-page');
  if(chopObserver) chopObserver.disconnect();
  if(page && typeof ResizeObserver === 'function'){
    var lastW = -1;
    chopObserver = new ResizeObserver(function(entries){
      var w = Math.round(entries[0].contentRect.width);
      if(w === lastW) return; // only a width change can change a line break (no loop from the height it causes)
      lastW = w;
      requestAnimationFrame(fitChopNames);
    });
    chopObserver.observe(page);
  }
  if(!chopFontsHooked && document.fonts){
    chopFontsHooked = true;
    if(document.fonts.ready) document.fonts.ready.then(fitChopNames);
    if(document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitChopNames);
  }
  fitChopNames();
}
function chopList(target){ return '<div class="lv-list">' + CHOP.map(function(c){ return levelRow("chop", c, target, 10); }).join('') + '</div>'; }
function testList(req){
  return '<div class="lv-list">' + proveCats().map(function(c){ return levelRow("test", c, req, 5, c.key === "ult"); }).join('') + '</div>';
}
function listHead(tag, title, count){
  return '<div class="tech-list-head"><' + tag + '>' + title + '</' + tag + '>' + (count ? '<span class="tech-count">' + count + '</span>' : '') + '</div>';
}
// "01 · LEARN" with the list's name on the same line, smaller and muted, and "n of N" at the right (D174).
function stepHead(s, tag, sub, count){
  return '<div class="tech-step-head"><span class="tech-step-title"><' + tag + ' class="tech-step-h">' + s.num + ' · ' + s.name + '</' + tag + '>' +
    (sub ? '<span class="tech-step-sub">' + sub + '</span>' : '') + '</span>' + (count ? '<span class="tech-count">' + count + '</span>' : '') + '</div>';
}
function ofCount(keys){ return doneCount(keys) + ' of ' + keys.length; }

// The content of one step of phase i. tag = the heading level of the step title (h2 on the page, h3 in All phases).
function stepBody(i, s, tag){
  var p = PHASES[i], sub = tag === 'h2' ? 'h3' : 'h4';
  if(p.kind === "setup"){
    if(s.id === "learn"){
      var pre = PREREQ.map(function(_, j){ return k("p0", "pre", j); });
      return stepHead(s, tag, "Prerequisites", ofCount(pre)) +
        '<ul class="check">' + PREREQ.map(function(pr, j){ return prereqItem(pr.t, k("p0", "pre", j), pr.url); }).join('') + '</ul>' +
        listHead(sub, "Warm-up") + '<p class="tech-warmup">' + linked("Ultimate 5-Minute Warm-Up", WARMUP_URL) + '</p>';
    }
    if(s.id === "drill") return stepHead(s, tag, "Chop-builders") + chopList(null);
    if(s.id === "prove") return stepHead(s, tag, "Baseline test") + testList(null);
    return '';
  }
  if(s.id === "learn"){
    var ck = keysOf(p, "c", p.concept);
    return stepHead(s, tag, "Concept videos", ofCount(ck)) + '<ul class="check">' + p.concept.map(function(t, j){ return watchItem(t.t, k(p.id, "c", j), t.url); }).join('') + '</ul>';
  }
  if(s.id === "drill"){
    var ek = keysOf(p, "e", p.exercises);
    var hit = CHOP.filter(function(c){ return (state.chop[c.key] || 0) >= p.target; }).length;
    return stepHead(s, tag) + '<div class="tech-step-cols">' +
      '<div class="tech-step-col">' + listHead(sub, "Exercises", ofCount(ek)) + '<ul class="check">' + p.exercises.map(function(t, j){ return checkItem(itemName(t), k(p.id, "e", j), t.url); }).join('') + '</ul></div>' +
      '<div class="tech-step-col">' + listHead(sub, "Chop-builders", hit + ' of ' + CHOP.length) + chopList(p.target) + '</div></div>';
  }
  if(s.id === "play"){
    var sk = keysOf(p, "s", p.songs);
    return stepHead(s, tag, "Solos", ofCount(sk)) + '<ul class="check">' + p.songs.map(function(t, j){ return checkItem(t.t, k(p.id, "s", j), t.url, true, t.by); }).join('') + '</ul>';
  }
  var t = TESTCATS.filter(function(c){ return (state.testLevel[c.key] || 0) >= p.testReq; }).length;
  return stepHead(s, tag, "Phase Transition Test", t + ' of ' + TESTCATS.length) + testList(p.testReq);
}

// One earlier or later phase, opened from "All phases" (D174 point 5, option 1): its four steps one under the other,
// in step order, with the same titles and rows as the page (editable, as before); dimmed steps are left out.
function phaseBody(i){
  return '<div class="accbody tech-phase-body">' + phaseSteps(i).filter(function(s){ return !s.off; }).map(function(s){
    return '<div class="tech-phase-step tech-phase-step-' + s.id + '">' + stepBody(i, s, 'h3') + '</div>';
  }).join('') + '</div>';
}

function allPhases(){
  var html = '<div class="tech-section-title">All phases</div><div class="tech-phases">';
  PHASES.forEach(function(p, i){
    var cur = i === state.phaseIndex, pct = phasePercent(i);
    var status = cur ? "Current · " + pct + "%" : (i < state.phaseIndex ? "Complete" : "");
    if(cur){
      // Slice 4.5d (D130): as drawn, every row has ›; the current one leads back to the current phase (page top).
      html += '<button class="tech-phase cur" data-action="techsub" data-sub=""><span class="tech-stage">Phase ' + i + '</span><span class="tech-plabel">' + p.label + ' <span class="u-muted">· ' + p.short + '</span></span><span class="tech-pstate">' + status + '</span><span class="chev">&#8250;</span></button>';
      return;
    }
    var open = !!ui.lib["tp" + i];
    html += '<div class="acc tech-acc"><div class="acchead tech-phase" data-action="toggleacc" data-acc="tp' + i + '"><span class="tech-stage">Phase ' + i + '</span><span class="tech-plabel">' + p.label + ' <span class="u-muted">· ' + p.short + '</span></span><span class="tech-pstate">' + status + '</span><span class="chev' + (open ? " open" : "") + '">&#8250;</span></div>';
    if(open) html += phaseBody(i);
    html += '</div>';
  });
  return html + '</div>';
}

// Slice 4.10y (D180 point 1, AUDIT point 86): the week at once, one tile per weekday as DAILY's MICRO-DOSES card
// (same line icons); today's tile marked; "Open video" opens the same BHGS link. Read only, nothing stored.
// The DAILY micro-dose line icons, one source. Read when the tiles are drawn, never while the modules load (the two
// files import each other through a cycle, so a top-level read could run before daily-side.js has set them).
var OPEN_ICON = 'M14 5h5v5M19 5l-8 8M11 7H6v11h11v-5';
function essIcon(path, cls){
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"></path></svg>';
}
// Slice 4.10ac (D184, point 108 option A): on Saturday and Sunday a card in the "today" style above the tiles says
// there is no skill today and names Monday's; the footer is then left out. Display only.
var MOON_ICON = 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z';
function weekendCard(today){
  var mon = ESSENTIAL.Mon;
  return '<div class="ess-weekend" data-day="' + today + '" aria-current="date">' +
    '<span class="ess-ic">' + essIcon(MOON_ICON) + '</span>' +
    '<span class="ess-weekend-text"><span class="ess-day">' + DAY_FULL[today] + ' <span class="ess-today">· Today</span></span>' +
    '<span class="ess-weekend-title">No skill today</span>' +
    '<span class="ess-weekend-note">Weekends have no micro-dose. ' + mon.replace(/-/g, '‑') + ' is back on Monday.</span></span></div>';
}
function essentialSkills(){
  var today = todayName(), weekend = !ESSENTIAL[today];
  var html = '<div class="tech-section-head"><h2 class="tech-section-title">Essential Skills</h2><span class="tech-section-sub">One a day, in DAILY · a 5 min micro-dose, Mon–Fri</span></div>';
  if(weekend) html += weekendCard(today);
  html += '<ul class="ess-tiles">' + Object.keys(ESSENTIAL).map(function(d){
    var name = ESSENTIAL[d], url = ESSENTIAL_URL[name], cur = d === today;
    var shown = name.replace(/-/g, '‑');
    var day = '<span class="ess-day">' + DAY_FULL[d] + (cur ? ' <span class="ess-today">· Today</span>' : '') + '</span>';
    var act = url
      ? '<a class="ess-open" href="' + url + '" target="_blank" rel="noopener" aria-label="Open ' + name + ' video">' + essIcon(OPEN_ICON) + '<span>Open video</span></a>'
      : '<span class="ess-none">No video: your weakest skill</span>';
    return '<li class="ess-tile' + (cur ? ' cur' : '') + '" data-day="' + d + '"' + (cur ? ' aria-current="date"' : '') + '>' + day +
      '<span class="ess-mid"><span class="ess-ic">' + essIcon(MICRO_ICONS[name] || OPEN_ICON) + '</span><span class="ess-name">' + shown + '</span></span>' + act + '</li>';
  }).join('') + '</ul>' + (weekend ? '' : '<p class="ess-foot">Weekends: no micro-dose.</p>');
  return html;
}

// "Phase settings" (D115). Slice 4.10y (D180 point 2, AUDIT point 87): the phases listed at once; picking one shows
// its consequence and Cancel / Confirm right under it, back and forward. Same actions as before: jumping back saves an
// on-device backup first; jumping forward marks the earlier phases complete. The pick is page state only.
function listPhases(a, b){
  var n = []; for(var i = a; i <= b; i++) n.push(i);
  return n;
}
function phaseConsequence(pick){
  var cur = state.phaseIndex, txt;
  if(pick < cur){
    var from = pick + 1;
    txt = '<b>Jump back to Phase ' + pick + '?</b> This resets ' + (from === cur ? 'Phase ' + cur + "'s" : 'Phase ' + from + ' through Phase ' + cur + "'s") +
      ' checklist items. Chop-builder and test levels are left as they are. A backup is saved on this device first.';
  } else {
    var ps = listPhases(cur, pick - 1);
    var names = ps.length === 1 ? 'Phase ' + ps[0] + ' is' : 'Phases ' + ps.slice(0, -1).join(', ') + ' and ' + ps[ps.length - 1] + ' are';
    txt = '<b>Jump forward to Phase ' + pick + '?</b> ' + names + ' marked complete.';
  }
  return '<div class="ps-confirm' + (pick < cur ? ' back' : ' fwd') + '" id="ps-confirm" role="group" aria-label="Change to Phase ' + pick + '">' +
    '<p class="ps-text">' + txt + '</p>' +
    '<div class="ps-btns"><button type="button" class="tbtn" data-action="canceljump">Cancel</button>' +
    '<button type="button" class="tbtn primary" data-action="confirmjump">Confirm</button></div></div>';
}
function phaseSettings(){
  var cur = state.phaseIndex, pick = ui.phaseJumpPending;
  // D180 point 4: a phase change made elsewhere (automatic advance, cloud load) closes the pick.
  if(pick === cur || !PHASES[pick] || ui.phaseJumpFrom !== cur){ pick = null; ui.phaseJumpPending = null; }
  var html = '<h2 class="tech-section-title">Phase settings</h2><div class="tech-settings card">' +
    '<p class="tech-note">Advancing happens automatically once your current phase is done. Pick a phase to change it by hand.</p><ul class="ps-list">';
  PHASES.forEach(function(p, i){
    var name = '<span class="ps-name">Phase ' + i + ' · ' + p.label + '</span>';
    if(i === cur){
      html += '<li><div class="ps-row cur" aria-current="step">' + name + '<span class="ps-side">Current</span></div></li>';
      return;
    }
    html += '<li><button type="button" class="ps-row' + (i === pick ? ' sel' : '') + '" data-action="pickphase" data-i="' + i + '" aria-expanded="' + (i === pick ? 'true' : 'false') + '"' + (i === pick ? ' aria-controls="ps-confirm"' : '') + '>' +
      name + '<span class="ps-side">' + p.short + '</span></button>' + (i === pick ? phaseConsequence(i) : '') + '</li>';
  });
  return html + '</ul></div>';
}

export const TECH_SUBS = [
  { id: "phases", label: "All phases", sub: "Setup to Pro" },
  { id: "essentials", label: "Essential Skills", sub: "One a day, in DAILY" },
  { id: "settings", label: "Phase settings", sub: "Change phase by hand", cls: "tech-link-dashed" }
];

// Sub-page frame: a back link to the main TECHNIQUE page (phone; desktop too since slice 4.10s, D174 point 6).
// Slice 4.10r (D173, point 68): the shared back control (chevron + parent name, muted grey; no longer red).
// Slice 4.10ac (D184, point 106): it reads "Current phase" (the main page is the current phase in four steps).
function part(id, body){
  return '<section class="tech-part tech-part-' + id + '" data-part="' + id + '">' +
    backLink('Current phase', 'data-action="techsub" data-sub=""', 'tech-back') + body + '</section>';
}

export function renderTechnique(){
  if(!BHGS_PACK) return '';
  var i = state.phaseIndex, cur = PHASES[i], sum = phaseSummary(i);
  var sub = ui.techSub || "";
  var steps = phaseSteps(i), open = openStep(i);
  var cardRail = techniqueRail();
  cardRail.status = cur.label; // as drawn: the phase name beside the rail in the card
  var html = '<div class="tech-page' + (sub ? ' tech-in-sub sub-' + sub : '') + '">';
  html += '<div class="tech-header">' + pageHeader('Pillar \u00b7 BHGS Roadmap', 'Technique', '<span class="tech-sub">' + cur.label + ' \u00b7 ' + sum.done + ' of ' + sum.total + '</span>') + renderRail(techniqueRail()) + '</div>';

  html += '<div class="tech-main">';
  // Slice 4.10e (D152 points 2, 10): the shared progress card (desktop), no percentage and no "Left" line (kept, D174 point 3).
  html += progressCard(cardRail, 'Phase ' + i + ' \u00b7 ' + cur.label, sum.done + ' of ' + sum.total + ' done in this phase');
  // Slice 4.10s (D174): the step bar and the open step.
  html += stepBar(steps, open);
  // Every step is in the page; only the open one shows (the others are hidden tab panels), so a step's values can be
  // read and its focus kept the same way whichever step is open.
  steps.forEach(function(s){
    if(s.off) return;
    html += '<section class="tech-step card tech-step-' + s.id + '" id="tech-step-panel-' + s.id + '" role="tabpanel" aria-labelledby="tech-tab-' + s.id + '"' + (s.id === open ? '' : ' hidden') + '>' + stepBody(i, s, 'h2') + '</section>';
  });

  // All phases, Essential Skills, Phase settings: link rows on the phone, three tiles on desktop (D174 point 6).
  html += '<nav class="tech-links" aria-label="More in Technique">' + TECH_SUBS.map(function(l){
    return '<button class="tech-link' + (l.cls ? ' ' + l.cls : '') + '" data-action="techsub" data-sub="' + l.id + '">' +
      '<span class="tech-link-text">' + l.label + ' <span class="u-muted">\u00b7 ' + l.sub + '</span></span><span class="tech-link-arrow" aria-hidden="true">\u203a</span></button>';
  }).join("") + '</nav>';
  html += '</div>';

  html += part("phases", allPhases());
  html += part("essentials", essentialSkills());
  html += part("settings", phaseSettings());
  return html + '</div>';
}
