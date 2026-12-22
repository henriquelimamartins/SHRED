// DAILY companion column (slice 4.7, D132 point 1, D133 points 4-5): MICRO-DOSES and KEY.
// Slice 4.10h (D162 point 1; AUDIT-4.10 point 24): KEY first, MICRO-DOSES under it and only when the day on screen has a
// micro-dose (Mon-Fri from Phase 1); none on Saturday, Sunday or in Phase 0; the Friday card without its last sentence.
// Slice 4.10j (D164 point 5): the circle, the chord row and the key helpers are also used by HOME.
// Slice 4.10m (D167): HOME's circle is interactive too (homeCircle); DAILY's markup is unchanged.
// Phase 5, slice 5.2 (D197 point 8): the circle is the reusable one of views/pieces.js and the notes come from the music
// engine; look, keys, taps, names and chords are the same as before.
// Desktop only (hidden on the phone by CSS, D133 point 2). Everything here only reads the state; the key picked
// on the circle lives in `ui.dailyKey` (page state, back to today's key on reload) and is never saved.
import { PHASES, ESSENTIAL, ESSENTIAL_URL } from "../data/bhgs.js?v=4";
import { DAY_FULL } from "../data/days.js?v=1";
import { state } from "../store.js?v=6";
import { ui } from "../ui.js?v=3";
import { BHGS_PACK } from "../pack.js?v=1";
import { todayName, isWeekendDay, localISO } from "../logic/dates.js?v=8";
import { improvKeyOfDay } from "./improv.js?v=56";
import { CIRCLE, noteText, scaleNotes } from "../logic/music.js?v=4";
import { circleOfFifths } from "./pieces.js?v=3";
import { explorerLink } from "./shell.js?v=48";

function svg(path, cls){
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"></path></svg>';
}
const TICK = 'M5 12l5 5 9-10';
const OPEN = 'M14 5h5v5M19 5l-8 8M11 7H6v11h11v-5';
const BACK = 'M4 12a8 8 0 1 0 2.5-5.8M4 5v4h4M12 8v4.5l3 2';
// One line icon per weekday micro-dose (the canvas shapes; Ear Training drawn as headphones).
// Slice 4.10y (D180 point 1): also used by TECHNIQUE's Essential Skills tiles (exported, unchanged).
export const MICRO_ICONS = {
  "Ear Training": 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z',
  "Rhythm": 'M3 12h3l2-6 4 12 3-9 2 3h4',
  "Time Signatures": 'M4 9l8-5 8 5M6 9v9M10 9v9M14 9v9M18 9v9M4 20h16',
  "Sight-Reading": 'M7 3h7l4 4v14H7zM14 3v4h4',
  "Reinforce Weakest": 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'
};
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri"];

// Monday to Friday of the current local week, as YYYY-MM-DD.
function weekDates(){
  var d = new Date(), back = (d.getDay() + 6) % 7;
  return WEEK.map(function(_, i){ return localISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() - back + i)); });
}

// ---------- MICRO-DOSES (D133 point 4; slice 4.10h, D162 point 1) ----------
// A day has a micro-dose from Monday to Friday, outside Phase 0 (Setup).
function hasMicroDose(day){ return PHASES[state.phaseIndex].kind !== "setup" && !isWeekendDay(day); }
function microCard(day){
  var today = todayName(), isToday = day === today;
  var html = '<section class="daily-card daily-micro-card" aria-label="Micro-doses this week">' +
    '<div class="dc-head"><span class="dc-label red">Micro-doses &middot; 5 min a day</span><span class="dc-aside">Mon &ndash; Fri</span></div>';
  var name = ESSENTIAL[day], url = ESSENTIAL_URL[name];
  var whose = isToday ? "Today's micro-dose" : DAY_FULL[day] + "'s micro-dose";
  var line = day === "Fri" ? "The whole Focused block reinforces your weakest skill" : whose + ", at the end of the Focused block";
  html += '<div class="dc-front"><span class="dc-front-ic">' + svg(MICRO_ICONS[name]) + '</span><div class="dc-front-text"><div class="dc-front-name">' + name + '</div><div class="dc-front-line">' + line + '</div></div></div>';
  if(url) html += '<a class="dc-btn red" href="' + url + '" target="_blank" rel="noopener">' + svg(OPEN) + (isToday ? "Open today's video" : 'Open ' + DAY_FULL[day] + "'s video") + '</a>';
  var dates = weekDates(), logged = state.streakDates || [];
  html += '<div class="dc-week">' + WEEK.map(function(d, i){
    var name = ESSENTIAL[d], ticked = logged.indexOf(dates[i]) >= 0, cur = d === day;
    var label = DAY_FULL[d] + ': ' + name + (ticked ? ', practiced' : '');
    return '<div class="dc-tile' + (cur ? ' cur' : '') + (ticked ? ' ticked' : '') + '" data-day="' + d + '" role="img" aria-label="' + label + '">' +
      '<span class="dc-tile-day">' + d + '</span><span class="dc-tile-ic">' + svg(ticked ? TICK : MICRO_ICONS[name], ticked ? 'tick' : '') + '</span>' +
      '<span class="dc-tile-name">' + name.replace(/-/g, '\u2011') + '</span></div>';
  }).join('') + '</div>';
  // The Friday card leaves out this sentence (owner, AUDIT-4.10 point 24): its own line already says it.
  // Slice 4.10v (D177, AUDIT-4.10 point 78): the Friday sentence is gone on every day (D162 removed it on Friday only).
  return html + '</section>';
}

// ---------- KEY: circle of fifths (D133 point 5) ----------
export const NUMERALS = { maj: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], min: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] };
export const QUALITY = { maj: ['', 'm', 'm', '', '', 'm', '°'], min: ['m', '°', '', 'm', 'm', '', ''] };
// Clockwise from the top, as the engine's circle: position 7 is G♭ major / E♭ minor (D136, D196 point 5).
export const RING = { maj: CIRCLE.map(function(s){ return s.major; }), min: CIRCLE.map(function(s){ return s.minor; }) };
export function pretty(n){ return noteText(n); }
// The seven notes of a key, each letter used once (e.g. E♭ minor: E♭ F G♭ A♭ B♭ C♭ D♭).
export function spellKey(tonic, mode){
  return scaleNotes(tonic, mode === 'maj' ? 'major' : 'natural-minor').map(function(n){ return n.note; });
}
// Today's key (the Improv key of the day) as a position on the circle; null if it is not on it.
export function todayKey(){
  var k = improvKeyOfDay().k.split(' '), mode = k[1] === 'major' ? 'maj' : 'min';
  var i = RING[mode].indexOf(k[0]);
  return i < 0 ? null : { m: mode, i: i };
}
export function keyLabel(m, i){ return pretty(RING[m][i]) + (m === 'min' ? ' minor' : ' major'); }

// The key's diatonic chords with their degrees (the row under the circle). Slice 4.10j: shared with HOME (D164 point 5).
export function chordRow(sel){
  var notes = spellKey(RING[sel.m][sel.i], sel.m);
  return '<div class="kc-degrees">' + notes.map(function(n, k){
    return '<div class="kc-deg' + (k === 0 ? ' root' : '') + '"><span class="kc-num">' + NUMERALS[sel.m][k] + '</span><span class="kc-chord">' + pretty(n) + QUALITY[sel.m][k] + '</span></div>';
  }).join('') + '</div>';
}

// Slice 5.3 (D198 point 11): the key on screen, opened in the Explorer (HOME and DAILY).
export function keyExplorerLink(sel){
  return explorerLink(RING[sel.m][sel.i], sel.m === 'maj' ? 'major' : 'natural-minor', keyLabel(sel.m, sel.i));
}

// Slice 4.10m (D167; owner, 2026-11-23): HOME's circle is interactive, as DAILY's, on desktop and phone. HOME keeps its
// own choice (ui.homeKey, page state, never saved), so a tap on HOME never changes DAILY. Its own path ids (prefix
// "hkc"), so DAILY's and HOME's circles never share an id. Replaces the static circle of slice 4.10j.
export function homeCircle(sel){
  return circleOfFifths({ look: 'slices', sel: sel, action: 'homekeypick', prefix: 'hkc', cls: 'kc-home' });
}

function keyCard(){
  var today = todayKey(), tk = improvKeyOfDay();
  var sel = ui.dailyKey || today || { m: 'min', i: 0 };
  var isToday = !!today && sel.m === today.m && sel.i === today.i;
  var html = '<section class="daily-card daily-key-card" aria-label="Key">' +
    '<div class="dc-head dc-head-key"><span class="dc-label purple">' + (isToday ? "Today's key" : 'Key') + '</span>' +
    (isToday ? '<span class="dc-aside">' + tk.t + '</span>'
      : (today ? '<button type="button" class="dc-today" data-action="keytoday">' + svg(BACK) + 'Today: ' + keyLabel(today.m, today.i) + '</button>' : '')) +
    '</div>' +
    '<div class="dc-keyname">' + keyLabel(sel.m, sel.i) + '</div>' +
    circleOfFifths({ look: 'slices', sel: sel, action: 'keypick', prefix: 'kc', label: false });
  html += chordRow(sel);
  html += '<p class="dc-foot dc-center">Tap a key on the circle to see its notes and chords.</p>' + keyExplorerLink(sel);
  return html + '</section>';
}

export function renderDailySide(day){
  // Slice 4.10h (D162 point 1): KEY first; MICRO-DOSES under it, only on a day with a micro-dose.
  // With the BHGS pack off the micro-doses (BHGS content, D113) are left out; the KEY card stays.
  return '<aside class="daily-side">' + keyCard() + (BHGS_PACK && hasMicroDose(day) ? microCard(day) : '') + '</aside>';
}
