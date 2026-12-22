// KEY & SCALE EXPLORER (Phase 5, slices 5.3 and 5.4, D194, D198, D199): scales, keys, the chords of a key, triad shapes and
// scale positions (CAGED, 3NPS, 4NPS) on the neck.
// Built from the music engine (logic/music.js) and the reusable pieces (views/pieces.js); boards A, A4 and B of the 5.0 canvas.
// Page state only (ui.explorer), never saved, no progress. The choice also lives in the page address (#explorer?root=Fs&…), so a
// reload, a link and the browser's Back button bring it back. An address may only pick from the lists of the engine and of
// this page; anything else in it is ignored and never written on the page.
// The page redraws itself (drawExplorer) and listens to its own controls (data-ex); the other pages are not redrawn.
import { ui } from "../ui.js?v=3";
import {
  CHORD_TYPES, CIRCLE_ONLY_ROOTS, ROOTS, SCALES, SCALE_GROUPS, SYSTEMS, TUNINGS, borrowedChords, chordScale, chordText, chordsInside, chordsOfKey,
  closeShapes, fitsScale, getScale, isMode, listedRoot, noteText, numeralText, pitchAt, pitchClass, positions, relativeKey, scaleNotes, scaleSteps,
  systemsFor
} from "../logic/music.js?v=4";
import { GROUP_NOTE, OTHER_NAMES, POSITION_TEXT, SAME_AS, SEARCH_ONLY, SYSTEM_WHY } from "../data/scales.js?v=2";
import { circleLegend, circleOfFifths, degreeText, fretboard, keyCard, keyName, wirePieces } from "./pieces.js?v=3";
import { improvKeyOfDay } from "./improv.js?v=56";
import { icon, pageHeader } from "./shell.js?v=48";

const ALL_ROOTS = ROOTS.concat(CIRCLE_ONLY_ROOTS);
const LABELS = { notes: 'Notes', intervals: 'Intervals', degrees: 'Degrees' };
const STRINGS = { '654': '6-5-4', '543': '5-4-3', '432': '4-3-2', '321': '3-2-1' };
const INVERSION = ['Root position', '1st inversion', '2nd inversion'];
const BOX = { E: 1, D: 2, C: 3, A: 4, G: 5 }; // the usual box numbers of minor pentatonic and blues, as DAILY has them
const PHONE = window.matchMedia('(max-width: 767px)');

function esc(t){ return String(t).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
function has(o, k){ return Object.prototype.hasOwnProperty.call(o, k); }

// ---------- The choice ----------
// Opens on today's key (the Improv key of the day), never on a fixed example.
function choice(){
  if(!ui.explorer){
    var k = improvKeyOfDay().k.split(' ');
    ui.explorer = { root: k[0], scale: k[1] === 'major' ? 'major' : 'natural-minor', tuning: 'standard', labels: 'notes', size: 3, chord: null, strings: null,
      shape: 0, system: null, position: 0, half: null, back: null, pop: null, query: '', steps: false, folds: {} };
  }
  return ui.explorer;
}
// Every chord on offer for a key: { id, size (3 | 4), place, group, root, type, notes [{ note, degree }], numeral, tag, why, fits }.
// place: the same step of the scale as a triad and as a seventh.
function offers(root, scale){
  var from = chordScale(scale), own = from === scale, out = [], colour = getScale(scale).colour;
  function add(c, place, group, more){
    out.push(Object.assign({ id: c.root.replace('#', 's') + '-' + c.type.replace('#', 's'), size: c.notes.length, place: place, group: group, root: c.root, type: c.type,
      notes: c.notes.map(function(n, i){ return { note: n, degree: c.degrees[i] }; }), numeral: c.numeral ? numeralText(c.numeral) : '', tag: '', why: null, fits: false }, more));
  }
  [['triad', 3], ['seventh', 4]].forEach(function(s){
    chordsOfKey(root, from).forEach(function(c, i){
      add(c[s[0]], 'k' + i, 'key', { tag: c.function ? c.function + (c.why ? '*' : '') : c.colour && c.colour[s[0]] ? degreeText(colour) : '', why: c.why, fits: !own && fitsScale(c[s[0]].notes, root, scale) });
    });
    if(scale === 'natural-minor' || scale === 'aeolian') borrowedChords(root).forEach(function(c, i){ add(c[s[0]], 'b' + i, 'borrowed', { tag: c.function }); });
    if(!getScale(from).family) chordsInside(root, scale, s[1]).forEach(function(c, i){ add(c, 's' + i, c.root); });
  });
  return out;
}
function chosenChord(e, list){ return e.chord && list.find(function(c){ return c.id === e.chord; }) || null; }
function setChord(e, c){
  e.chord = c ? c.id : null;
  if(c) e.size = c.size;
  if(!c || c.size !== 3) e.strings = null; // sevenths on the whole neck only, until the voicing engine (5.5)
  e.shape = 0; e.half = null;
}
// ---------- Scale positions (D199) ----------
function positionsOf(e){ return e.system ? positions(e.root, e.scale, e.system, e.tuning) : []; }
function positionNow(e){ return positionsOf(e)[e.position] || null; }
// After a change of system, key or tuning: the same shape or starting note if the root is the same (`name`), otherwise the
// nearest position on the neck (the lower of two). A system just opened starts from fret 3 up; in Drop D at the lowest.
function placePosition(e, was, name){
  if(e.system && systemsFor(e.scale).indexOf(e.system) < 0) e.system = null;
  e.position = 0;
  if(!e.system) return;
  var list = positionsOf(e);
  if(!was){ e.position = e.tuning === 'drop-d' ? 0 : Math.max(0, list.findIndex(function(p){ return p.low >= 3; })); return; }
  var named = list.some(function(p){ return p.name === name; }), best = Infinity;
  list.forEach(function(p, i){
    var far = Math.abs(p.low - was.low);
    if((!named || p.name === name) && far < best){ best = far; e.position = i; }
  });
}
function setSystem(e, system){
  var was = positionNow(e);
  e.system = system || null;
  if(e.system) e.strings = null; // one thing walks at a time
  e.shape = 0; e.half = null;
  placePosition(e, was, null);
}

// A new key: by a related key or mode (keeps the way back), or in any other way (clears it).
function setKey(root, scale, related){
  var e = choice(), was = { root: e.root, scale: e.scale };
  if(root === was.root && scale === was.scale){ e.pop = null; return; }
  e.back = related ? e.back || was : null;
  if(e.back && e.back.root === root && e.back.scale === scale) e.back = null;
  var place = positionNow(e);
  e.root = root; e.scale = scale; e.pop = null;
  setChord(e, null);
  placePosition(e, place, place && root === was.root ? place.name : null);
  remember(true);
}

// ---------- The page address ----------
function address(){
  var e = choice();
  return '#explorer?root=' + e.root.replace('#', 's') + '&scale=' + e.scale + '&tuning=' + e.tuning + '&labels=' + e.labels +
    (e.chord ? '&chord=' + e.chord : '') + (e.strings ? '&strings=' + e.strings : '') +
    (e.system ? '&system=' + e.system + '&position=' + (e.position + 1) : '');
}
// Writes the choice in the address: a new key is a new step for the Back button, any other choice replaces the last step.
function remember(step){
  var e = choice(), url = location.pathname + location.search + address(), st = { view: 'explorer', back: e.back };
  try { if(step && location.hash !== address()) history.pushState(st, '', url); else history.replaceState(st, '', url); }
  catch(err){ /* the browser may refuse very many steps in a short time: the page works on without it */ }
}
function knownKey(k){ return !!k && ALL_ROOTS.indexOf(k.root) >= 0 && SCALES.some(function(s){ return s.id === k.scale; }); }
// Reads an address. False when it is not the Explorer's; values that are not on a list are ignored.
export function readExplorerAddress(hash, st){
  var m = /^#explorer(?:\?(.*))?$/.exec(hash || '');
  if(!m) return false;
  var p = new URLSearchParams(m[1] || ''), e = choice();
  var key = { root: (p.get('root') || '').replace(/s$/, '#'), scale: p.get('scale') };
  if(ALL_ROOTS.indexOf(key.root) >= 0) e.root = key.root;
  if(SCALES.some(function(s){ return s.id === key.scale; })) e.scale = key.scale;
  if(has(TUNINGS, p.get('tuning'))) e.tuning = p.get('tuning');
  if(has(LABELS, p.get('labels'))) e.labels = p.get('labels');
  setChord(e, offers(e.root, e.scale).find(function(c){ return c.id === p.get('chord'); }));
  if(e.chord && e.size === 3 && has(STRINGS, p.get('strings'))) e.strings = p.get('strings');
  e.system = systemsFor(e.scale).indexOf(p.get('system')) >= 0 ? p.get('system') : null;
  placePosition(e, null);
  if(e.system){
    e.strings = null;
    if(/^[1-9]\d?$/.test(p.get('position') || '') && positionsOf(e)[+p.get('position') - 1]) e.position = +p.get('position') - 1;
  }
  e.back = st && knownKey(st.back) ? { root: st.back.root, scale: st.back.scale } : null;
  e.pop = null;
  remember(false); // a short or partly wrong address is written out in full, so Back finds this key again
  return true;
}
// Called when the page changes (events.js): coming in is one step for the Back button, going out another.
export function explorerPageChange(from, to){
  if(from === to || (from !== 'explorer' && to !== 'explorer')) return;
  choice().pop = null;
  try {
    if(to === 'explorer') history.replaceState({ view: from }, '');
    else history.pushState({ view: to }, '', location.pathname + location.search);
  } catch(err){ /* as above */ }
  if(to === 'explorer') remember(true);
}
// "Open in Explorer" from another page.
export function chooseInExplorer(root, scale){
  if(!knownKey({ root: root, scale: scale })) return;
  var e = choice();
  if(e.root !== root || e.scale !== scale) setChord(e, null);
  var place = positionNow(e), name = place && e.root === root ? place.name : null;
  e.root = root; e.scale = scale; e.back = null;
  placePosition(e, place, name);
}

// ---------- Selection bar ----------
function btn(act, value, text, o){
  o = o || {};
  return '<button type="button" class="' + (o.cls || 'xp-btn') + (o.on ? ' is-on' : '') + '" data-ex="' + act + '"' + (value === null ? '' : ' data-v="' + value + '"') +
    (o.on === undefined ? '' : ' aria-pressed="' + !!o.on + '"') + (o.off ? ' disabled' : '') + (o.attrs ? ' ' + o.attrs : '') + '>' + text + '</button>';
}
function seg(act, label, options, now){
  return '<div class="xp-seg" role="group" aria-label="' + label + '">' + options.map(function(o){ return btn(act, o[0], o[1], { cls: 'xp-seg-opt', on: o[0] === now }); }).join('') + '</div>';
}
function systemSeg(e){ return seg('system', 'System', [['', 'Whole neck']].concat(systemsFor(e.scale).map(function(s){ return [s, SYSTEMS[s]]; })), e.system || ''); }
function systemWhy(e){ return SYSTEM_WHY[e.scale] ? '<span class="xp-hint xp-why">' + SYSTEM_WHY[e.scale] + '</span>' : ''; }
function viewText(e, sep){ return [e.system ? SYSTEMS[e.system] : 'Whole neck', TUNINGS[e.tuning].name, LABELS[e.labels]].join(sep); }
function tuningSeg(e){ return seg('tuning', 'Tuning', Object.keys(TUNINGS).map(function(t){ return [t, TUNINGS[t].name]; }), e.tuning); }
function labelSeg(e){ return seg('labels', 'Labels', Object.keys(LABELS).map(function(l){ return [l, LABELS[l]]; }), e.labels); }
function opener(e, id, label, value){
  return btn('pop', id, '<span class="xp-lab">' + label + '</span><b>' + value + '</b><i class="xp-caret" aria-hidden="true"></i>',
    { cls: 'xp-open-btn' + (e.pop === id ? ' is-open' : ''), attrs: 'aria-haspopup="dialog" aria-expanded="' + (e.pop === id) + '"' });
}
function bar(e){
  return '<div class="xp-bar"><section class="card xp-choice" aria-label="Key and view">' +
    '<div class="xp-line"><span class="xp-lab xp-line-lab">Key</span>' + opener(e, 'root', 'Root', noteText(e.root)) + opener(e, 'scale', 'Scale / mode', getScale(e.scale).name) +
      '<span class="xp-quick"><span class="xp-hint">Quick</span>' + seg('quick', 'Quick choice', [['major', 'Major'], ['natural-minor', 'Minor']], e.scale) + '</span></div>' +
    '<div class="xp-line xp-line-view"><span class="xp-lab xp-line-lab">View</span><span class="xp-ctl"><span class="xp-lab">System</span>' + systemSeg(e) + '</span><span class="xp-ctl"><span class="xp-lab">Tuning</span>' + tuningSeg(e) + '</span>' +
      '<span class="xp-ctl"><span class="xp-lab">Labels</span>' + labelSeg(e) + '</span>' + systemWhy(e) + '</div>' +
    btn('pop', 'view', '<span>' + viewText(e, ' · ') + '</span><span class="xp-view-go">View <i class="xp-caret" aria-hidden="true"></i></span>',
      { cls: 'xp-view-btn', attrs: 'aria-haspopup="dialog" aria-expanded="' + (e.pop === 'view') + '" aria-label="View: ' + viewText(e, ', ') + '"' }) +
    '</section>' + (e.pop && !PHONE.matches ? '<div class="xp-pop" role="dialog" aria-label="' + POP_TITLE[e.pop] + '">' + popBody(e) + '</div>' : '') + '</div>';
}

// ---------- Pickers: a panel under the bar on the desktop, a bottom sheet on the phone ----------
const POP_TITLE = { root: 'Root', scale: 'Scale / mode', view: 'View' };
// "Dorian ♭2", "dorian b2" and "Dorian flat 2" are the same words for the search.
function plain(t){
  return t.toLowerCase().replace(/𝄫/g, 'bb').replace(/♭/g, 'b').replace(/♯/g, '#').replace(/♮/g, 'nat').replace(/[–\-\/()&]/g, ' ').replace(/\b(flat|sharp|natural) (?=\d)/g, function(m, w){ return { flat: 'b', sharp: '#', natural: 'nat' }[w]; }).trim();
}
function matches(s, query){
  // Each word of the search starts a word of a name: "lydian" does not bring Mixolydian.
  var hay = ' ' + plain([s.name, s.group, SAME_AS[s.id] || '', SEARCH_ONLY[s.id] || ''].concat(OTHER_NAMES[s.id] || []).join(' '));
  return plain(query).split(/\s+/).every(function(w){ return hay.indexOf(' ' + w) >= 0; });
}
function scaleRow(e, s){
  var small = SAME_AS[s.id] || (OTHER_NAMES[s.id] ? 'also ' + OTHER_NAMES[s.id].join(', ') : '');
  var formula = e.steps ? scaleSteps(s.id).map(function(n){ return { 1: 'H', 2: 'W', 3: 'W+H' }[n]; }).join(' ') : s.formula.map(degreeText).join(' ');
  return btn('scale', s.id, '<span class="xp-row-name"><b>' + s.name + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</span><span class="xp-row-formula">' + formula + '</span>', { cls: 'xp-row', on: s.id === e.scale });
}
function scaleGroups(e){
  var here = getScale(e.scale).group, any = false, phone = PHONE.matches;
  var html = SCALE_GROUPS.map(function(g, i){
    var list = SCALES.filter(function(s){ return s.group === g && (!e.query || matches(s, e.query)); });
    if(!list.length) return '';
    any = true;
    var open = !phone || !!e.query || (has(e.folds, i) ? e.folds[i] : i === 0 || g === here), name = esc(g), note = GROUP_NOTE[g] || '';
    var head = phone && !e.query ? btn('fold', i, '<span>' + name + '</span><span class="xp-hint">' + list.length + '</span><i class="xp-caret" aria-hidden="true"></i>', { cls: 'xp-fold' + (open ? ' is-open' : ''), attrs: 'aria-expanded="' + open + '"' })
      : '<h3 class="xp-group-head"><span class="xp-lab">' + name + '</span><span class="xp-hint">' + note + '</span></h3>';
    return '<section class="xp-group xp-group-' + i + '">' + head + (open ? list.map(function(s){ return scaleRow(e, s); }).join('') : '') + '</section>';
  }).join('');
  return any ? html : '<p class="xp-none">No scale with that name.</p>';
}
function popBody(e){
  if(e.pop === 'root') return '<div class="xp-roots">' + ALL_ROOTS.filter(function(r){ return ROOTS.indexOf(r) >= 0 || r === e.root; }).map(function(r){
    return btn('root', r, noteText(r), { cls: 'xp-root', on: r === e.root });
  }).join('') + '</div>';
  if(e.pop === 'view') return '<div class="xp-view"><span class="xp-lab">System</span>' + systemSeg(e) + systemWhy(e) + '<span class="xp-lab">Tuning</span>' + tuningSeg(e) + '<span class="xp-lab">Labels</span>' + labelSeg(e) + '</div>';
  return '<div class="xp-find"><label class="xp-search">' + icon('search') + '<input type="search" data-ex="query" value="' + esc(e.query) + '" placeholder="Search scales and modes…" aria-label="Search scales and modes" autocomplete="off" spellcheck="false" maxlength="40"></label>' +
    seg('steps', 'Shown beside each scale', [['0', 'Formula'], ['1', 'Steps']], e.steps ? '1' : '0') + '</div><div class="xp-groups">' + scaleGroups(e) + '</div>';
}
// The phone sheet lies over the whole app, bottom bar included; the page behind it cannot be reached while it is open.
function drawSheet(){
  var layer = document.getElementById('explorer-layer');
  if(!layer) return;
  var e = ui.explorer, open = !!(e && e.pop && ui.view === 'explorer' && PHONE.matches), list = layer.querySelector('.xp-sheet-body'), top = list ? list.scrollTop : 0, was = !layer.hidden;
  layer.innerHTML = open ? '<div class="xp-backdrop" data-ex="close"></div><div class="xp-sheet' + (was ? '' : ' is-entering') + '" role="dialog" aria-modal="true" aria-labelledby="xp-sheet-title">' +
    '<div class="xp-sheet-head"><h2 id="xp-sheet-title">' + POP_TITLE[e.pop] + '</h2><button type="button" class="xp-x" data-ex="close" aria-label="Close">' + icon('close') + '</button></div>' +
    '<div class="xp-sheet-body">' + popBody(e) + '</div></div>' : '';
  layer.hidden = !open;
  if(open) layer.querySelector('.xp-sheet-body').scrollTop = top;
  if(open || was) document.querySelectorAll('#sidebar, .main-area').forEach(function(x){ if(open) x.setAttribute('inert', ''); else x.removeAttribute('inert'); });
}

// ---------- Chords ----------
function chordTile(e, c, i){
  return btn('chord', c.id, (c.numeral ? '<span class="xp-num">' + c.numeral + '</span>' : '') + '<b>' + chordText(c.root, c.type) + '</b>' +
    (c.group === 'key' ? '<span class="xp-tag">' + (c.tag || '&nbsp;') + '</span>' : '') + (c.fits ? '<i class="xp-fits" aria-hidden="true">✓</i><span class="xp-sr">, all notes in the scale</span>' : ''),
    { cls: (c.group === 'key' ? 'xp-chord' : 'xp-chip') + (c.group === 'key' && i === 0 ? ' is-home' : '') + (c.fits ? ' fits' : ''), on: c.id === e.chord });
}
function chordsCard(e, list, chord){
  var now = list.filter(function(c){ return c.size === e.size; }), key = now.filter(function(c){ return c.group === 'key'; }), borrowed = now.filter(function(c){ return c.group === 'borrowed'; });
  var s = getScale(e.scale), own = chordScale(e.scale) === e.scale, html = '', under = '';
  if(key.length){
    html = '<div class="xp-chords' + (e.size === 4 ? ' is-long' : '') + '">' + key.map(function(c, i){ return chordTile(e, c, i); }).join('') + '</div>';
    if(borrowed.length) html += '<div class="xp-borrowed"><span class="xp-lab">From harmonic minor</span>' + borrowed.map(function(c){ return chordTile(e, c); }).join('') + '</div>';
    if(!own) under += '<p class="xp-note">Pentatonic and blues scales use the chords of the ' + (chordScale(e.scale) === 'major' ? 'major' : 'minor') + ' key on the same root. The marked ones have all their notes in the scale.</p>';
    if(s.colour) under += '<p class="xp-note">Modes show the chords that hold the mode’s colour note (' + degreeText(s.colour) + ') instead of T / PD / D.</p>';
    else if(key[0].tag) under += '<p class="xp-note">T tonic (home) · PD predominant (leads to the dominant) · D dominant (pulls home) · * books differ, or it depends on the music; tap the chord to read why</p>';
  } else {
    var roots = now.map(function(c){ return c.root; }).filter(function(r, i, all){ return all.indexOf(r) === i; });
    html = '<div class="xp-inside">' + roots.map(function(r){
      return '<div class="xp-inside-row"><span class="xp-inside-root">' + noteText(r) + '</span>' + now.filter(function(c){ return c.root === r; }).map(function(c){ return chordTile(e, c); }).join('') + '</div>';
    }).join('') + '</div>';
    under = '<p class="xp-note">This scale does not belong to one major or minor key. These are the chords it contains.</p>';
  }
  var said = chord ? '<b>' + chordText(chord.root, chord.type) + (chord.numeral ? ' (' + chord.numeral + ')' : '') + '</b> ' + chord.notes.map(function(n){ return noteText(n.note); }).join(' – ') + (chord.why ? '. ' + chord.why : '') : '';
  return '<section class="card xp-sec xp-chords-card" aria-labelledby="xp-chords-title"><div class="xp-head"><div><h2 class="xp-title" id="xp-chords-title">Chords ' + (own ? 'in ' : 'for ') + esc(keyName(e.root, e.scale)) + '</h2>' +
    '<p class="xp-sub">Tap a chord to see its notes on the neck</p></div>' + seg('size', 'Size of the chords', [['3', 'Triads'], ['4', 'Sevenths']], String(e.size)) + '</div>' +
    html + '<p class="xp-said">' + said + '</p>' + under + '</section>';
}

// ---------- Neck ----------
// Standing on the phone, half at a time; flat on the desktop: 24 frets where they stay readable, half the neck at full
// size where they do not, and standing again where even that would make the places smaller than 44 px (D198 point 9).
function neckWidth(){
  var box = document.getElementById('views-container');
  return (box ? box.clientWidth : window.innerWidth) - 110;
}
function neckRoom(){
  var room = neckWidth();
  return PHONE.matches || room < 596 ? 'tall' : room < 900 ? 'half' : 'full';
}
// What each string of a shape plays: [{ string, fret, note, degree }], degree counted from the chord's root.
function shapeNotesOf(chord, frets, tuning){
  var formula = CHORD_TYPES[chord.type].formula, out = [];
  frets.forEach(function(f, k){
    if(f === null) return;
    var i = chord.notes.findIndex(function(n){ return pitchClass(n.note) === pitchAt(tuning, 6 - k, f) % 12; });
    out.push({ string: 6 - k, fret: f, note: chord.notes[i].note, degree: formula[i] });
  });
  return out;
}
// The places of a position: [{ string, fret }].
function placesOf(place){
  var out = [];
  place.rows.forEach(function(frets, k){ frets.forEach(function(f){ out.push({ string: 6 - k, fret: f }); }); });
  return out;
}
// A chord note from outside the scale (E♯ in the C♯7 borrowed in F♯ minor) joins the position too: each pitch once, on the
// string where it lies in, or nearest to, the frets the hand already uses.
function outsideNotes(e, chord, place){
  var own = scaleNotes(e.root, e.scale).map(function(n){ return pitchClass(n.note); }), out = [];
  var other = chord.notes.map(function(n){ return pitchClass(n.note); }).filter(function(pc){ return own.indexOf(pc) < 0; });
  var pitches = placesOf(place).map(function(p){ return pitchAt(e.tuning, p.string, p.fret); });
  for(var pitch = Math.min.apply(null, pitches); pitch <= Math.max.apply(null, pitches); pitch++){
    if(other.indexOf(pitch % 12) < 0) continue;
    var best = null;
    place.rows.forEach(function(frets, k){
      var fret = pitch - pitchAt(e.tuning, 6 - k, 0), far = Math.max(frets[0] - fret, fret - frets[frets.length - 1], 0);
      if(frets.length && fret >= 0 && fret <= 24 && (!best || far < best.far)) best = { string: 6 - k, fret: fret, far: far };
    });
    if(best && best.far <= 2) out.push({ string: best.string, fret: best.fret });
  }
  return out;
}
function placeName(e, place){
  if(e.system !== 'caged') return 'Starts on ' + degreeText(place.name) + ' (' + noteText(scaleNotes(e.root, e.scale).find(function(n){ return n.degree === place.name; }).note) + ')';
  return place.name + ' shape' + (e.scale === 'minor-pentatonic' || e.scale === 'blues' ? ' · box ' + BOX[place.name] : '');
}
// What there is to know about a position, one short line each.
function placeNotes(e, place){
  var T = POSITION_TEXT, group = getScale(e.scale).group, symmetric = group === SCALE_GROUPS[5], out = [];
  if(e.system === 'caged') out.push(T.caged);
  if(e.system === 'caged' && e.scale === 'major-pentatonic'){
    // The same five boxes as the relative minor: its box 1 is this scale's G shape.
    out.push('Same frets as ' + keyName(listedRoot(relativeKey(e.root, e.scale).root, 'minor-pentatonic'), 'minor-pentatonic') + ', box ' + BOX[{ G: 'E', E: 'D', D: 'C', C: 'A', A: 'G' }[place.name]] + '.');
  }
  if(e.system === '3nps') out.push(T.three);
  if(e.system === '4nps') out.push(T.four + (place.rows.some(function(r){ return r[r.length - 1] - r[0] >= 5; }) ? ' ' + T.slide : ''));
  if(symmetric) out.push(e.scale === 'whole-tone' ? T.oneShape : T.twoShapes);
  if(e.system === '3nps' && e.scale === 'blues' && e.tuning === 'standard') out.push(T.bluesPairs);
  if(e.tuning === 'drop-d') out.push(T.dropD + (e.system === 'caged' && place.rows[0][0] < 2 ? ' ' + T.dropDNut : ''));
  if(place.wide) out.push(T.wide);
  if(place.cut) out.push(place.cut === 1 ? 'One note of this pattern lies past fret 24, so it is left out.' : place.cut + ' notes of this pattern lie past fret 24, so they are left out.');
  if(place.high > 22) out.push('This position goes up to fret ' + place.high + ', so the guitar needs at least ' + place.high + ' frets.');
  return '<div class="xp-place-notes">' + out.map(function(t){ return '<p class="xp-note">' + t + '</p>'; }).join('') + '</div>';
}
function placeText(e, place, count){
  var open = TUNINGS[e.tuning].open;
  return '<div class="xp-shape xp-place"><p><b>' + placeName(e, place) + '</b> · ' + (e.position + 1) + ' of ' + count + (place.wide ? ' · <span class="xp-wide">wide stretch</span>' : '') + '</p>' +
    '<p>Frets ' + place.low + '–' + place.high + '</p><div class="xp-frets">' + place.rows.map(function(frets, k){
      return '<span><i>' + (k === 5 ? 'e' : open[k]) + '</i> ' + frets.join('–') + '</span>';
    }).join('') + '</div></div>';
}
// The part of the neck that shows a whole position: a half where it fits, otherwise from just below its lowest fret.
function framePlace(place){
  if(place.high <= 12) return [0, 12];
  if(place.low >= 13) return [13, 24];
  var from = Math.max(0, place.low - 1), to = Math.min(24, Math.max(place.high + 1, from + 11));
  return [Math.min(from, 13), to];
}
function neckCard(e, chord){
  var name = noteText(e.root) + ' ' + getScale(e.scale).name, room = neckRoom(), from = 0, to = 24, shapes = [], shape = null, played = null, walk = '', places = positionsOf(e), place = places[e.position] || null;
  if(chord && e.strings){
    shapes = closeShapes(chord.root, chord.type, +e.strings[0], e.tuning);
    e.shape = Math.max(0, Math.min(e.shape, shapes.length - 1));
    shape = shapes[e.shape] || null;
    if(shape) played = shapeNotesOf(chord, shape.frets, e.tuning);
  }
  if(room !== 'full'){
    var frets = played ? played.map(function(n){ return n.fret; }) : [0], low = Math.min.apply(null, frets), high = Math.max.apply(null, frets);
    var part = e.half !== null ? e.half : low >= 13 ? 1 : high >= 13 ? 'mid' : 0;
    from = part === 'mid' ? 7 : part ? 13 : 0; to = part === 'mid' ? 18 : part ? 24 : 12;
    if(place && e.half === null){
      var frame = framePlace(place);
      from = frame[0]; to = frame[1]; part = from === 0 && to === 12 ? 0 : from === 13 ? 1 : 'own';
      // Where a long position does not fit lying down, the neck stands.
      if(room === 'half' && (to - from + 1) * 44 + 70 > neckWidth()) room = 'tall';
    }
    walk = '<div class="xp-halves" role="group" aria-label="Part of the neck">' + btn('half', '0', 'Frets 0–12', { on: part === 0 }) + btn('half', '1', 'Frets 13–24', { on: part === 1 }) + '</div>';
  }
  var html = '<section class="card xp-sec xp-neck-card" aria-labelledby="xp-neck-title"><div class="xp-head"><div><h2 class="xp-title" id="xp-neck-title">' + name + ' on the neck</h2>' +
    '<p class="xp-sub">' + (place ? SYSTEMS[e.system] : shape ? 'Strings ' + STRINGS[e.strings] : 'Whole neck') + ' · ' + TUNINGS[e.tuning].name + ' · frets ' + from + '–' + to + (chord ? ' · <b>' + chordText(chord.root, chord.type) + '</b> shown on top' : '') + '</p></div>' +
    (chord ? btn('clear', null, 'Clear chord') : '') + '</div>';
  if(chord && chord.size === 3){
    html += '<div class="xp-shapes">' + seg('strings', 'Strings of the triad', [['', place ? 'All strings' : 'Whole neck']].concat(Object.keys(STRINGS).sort().reverse().map(function(s){ return [s, STRINGS[s]]; })), e.strings || '') + '</div>';
    if(shape) html += '<div class="xp-walk">' + btn('step', '-1', '‹ Lower', { off: e.shape === 0 }) + '<p class="xp-shape"><b>' + INVERSION[shape.inversion] + '</b> · ' + (e.shape + 1) + ' of ' + shapes.length +
      (shape.wide ? ' · <span class="xp-wide">wide stretch</span>' : '') + '<br>Frets ' + played.map(function(n){ return n.fret; }).join(' – ') + ', low string to high<br>' +
      played.map(function(n){ return noteText(n.note); }).join(' – ') + ' · in the chord: ' + played.map(function(n){ return degreeText(n.degree); }).join(' – ') + '</p>' + btn('step', '1', 'Higher ›', { off: e.shape === shapes.length - 1 }) + '</div>' +
      '<p class="xp-note">Close triads: the three notes of the chord, as near each other as possible, one per string.</p>';
  }
  var step = function(act, text){
    return '<div class="xp-walk' + (text ? '' : ' xp-walk-again') + '">' + btn(act, '-1', '‹ Lower', { off: e.position === 0 }) + text + btn(act, '1', 'Higher ›', { off: e.position === places.length - 1 }) + '</div>';
  };
  if(place) html += step('place', placeText(e, place, places.length));
  var where = place ? placesOf(place).concat(chord ? outsideNotes(e, chord, place) : []) : played;
  var key = function(cls, t){ return '<span class="pc-key ' + cls + '"><i></i>' + t + '</span>'; }, root = 'Root (' + noteText(e.root) + ')';
  return html + fretboard({ tuning: e.tuning, from: from, to: to, layout: room === 'tall' ? 'tall' : 'flat', big: room === 'half', labels: e.labels, notes: scaleNotes(e.root, e.scale), chord: chord ? chord.notes : null, position: where,
      title: name + (chord ? ' with ' + chordText(chord.root, chord.type) : '') + (place ? ', ' + SYSTEMS[e.system] + ', ' + placeName(e, place) : '') + (shape ? ', ' + INVERSION[shape.inversion] + ' on strings ' + STRINGS[e.strings] + ', frets ' + played.map(function(n){ return n.fret; }).join(' ') : '') }) +
    (place && room === 'tall' ? step('place-again', '') : '') + walk + (place ? placeNotes(e, place) : '') + '<p class="pc-legend xp-legend">' + key('is-root', root) + (chord ? key('is-chord-note', (shape ? 'Note of this shape (' : 'Note of the chosen chord (') + chordText(chord.root, chord.type) + ')') : key('is-scale-note', place ? 'Note of this position' : 'Note of the scale')) +
      (place && chord ? key('is-scale-note', 'Rest of the position') : '') +
      (shape || place ? key('is-far', root + ' outside the ' + (place ? 'position' : 'shape')) : '') + (chord || place ? key('is-rest', 'Rest of the scale') : '') + '</p>' +
    (chord || place ? '' : '<p class="xp-note">With no chord chosen, every scale note shows as a grey disc and the root as a red disc.</p>') + '</section>';
}

// ---------- Page ----------
var lastRoom = null; // the layout last drawn, compared when the window changes size
function page(){
  var e = choice(), list = offers(e.root, e.scale), chord = chosenChord(e, list);
  return pageHeader('Resources', 'Key &amp; Scale Explorer', '<span class="xp-lede">The page address keeps the choice: reload or share the link and it opens the same key.</span>') + bar(e) +
    '<div class="xp-top"><section class="card xp-sec xp-key" aria-label="Key card">' + (e.back ? btn('back', null, '↩ Back to ' + esc(keyName(e.back.root, e.back.scale)), { cls: 'xp-btn xp-back' }) : '') + keyCard({ root: e.root, scale: e.scale }) + '</section>' +
    '<section class="card xp-sec xp-circle" aria-labelledby="xp-circle-title"><h2 class="xp-lab" id="xp-circle-title">Circle of fifths' + (isMode(e.scale) ? ' · parent key shown' : '') + '</h2>' + circleOfFifths({ root: e.root, scale: e.scale }) + circleLegend(e.root, e.scale) + '</section></div>' +
    chordsCard(e, list, chord) + neckCard(e, chord);
}
function find(box, act, value){
  return Array.prototype.find.call(box.querySelectorAll('[data-ex="' + act + '"]'), function(x){ return (value === undefined || x.dataset.v === value) && !x.disabled && x.offsetParent !== null; }) || null;
}
// The chosen chord and shape, read aloud when they change. The line itself is never redrawn: a new one would stay silent.
function announce(panel, layer){
  var said = panel.querySelector('.xp-shape') || panel.querySelector('.xp-said'), text = said ? said.innerText.replace(/\s*\n\s*/g, '. ') : '', line = layer.nextElementSibling;
  if(line && line.textContent !== text) line.textContent = text;
}
// Draws the page and the sheet; the keyboard focus goes back to the same control.
export function drawExplorer(){
  var panel = document.getElementById('panel-explorer'), layer = document.getElementById('explorer-layer');
  if(!panel || !layer) return;
  if(!panel.dataset.wired) wire(panel, layer);
  if(ui.view !== 'explorer'){ panel.innerHTML = ''; drawSheet(); announce(panel, layer); return; }
  var ae = document.activeElement, box = ae && panel.contains(ae) ? panel : ae && layer.contains(ae) ? layer : null, act = box && ae.dataset.ex, value = box && ae.dataset.v, caret = act === 'query' ? ae.selectionStart : null;
  panel.innerHTML = '<div class="panel-content">' + page() + '</div>';
  drawSheet();
  announce(panel, layer);
  lastRoom = neckRoom() + PHONE.matches;
  var again = act && (find(box, act, value) || find(box, act));
  if(!again) return;
  again.focus({ preventScroll: true });
  if(caret !== null) again.setSelectionRange(caret, caret);
}

// ---------- Taps ----------
function focusOn(act, value){
  var x = find(document.getElementById('panel-explorer'), act, value);
  if(x) x.focus({ preventScroll: true });
}
function openPop(id){
  var e = choice();
  e.pop = e.pop === id ? null : id;
  e.query = ''; e.folds = {};
  drawExplorer();
  if(!e.pop){ focusOn('pop', id); return; }
  var box = PHONE.matches ? document.getElementById('explorer-layer') : document.querySelector('#panel-explorer .xp-pop');
  // On the phone the focus goes to Close: the search box would open the keyboard over the list.
  var first = box && (box.querySelector(PHONE.matches ? '.xp-x' : 'input') || box.querySelector('.is-on') || box.querySelector('button'));
  if(first) first.focus({ preventScroll: true });
}
function closePop(){
  var e = choice(), id = e.pop;
  if(!id) return;
  e.pop = null;
  drawExplorer();
  focusOn('pop', id);
}
function act(el){
  var e = choice(), a = el.dataset.ex, v = el.dataset.v, list, c;
  if(a === 'query') return;
  if(a === 'pop'){ openPop(v); return; }
  if(a === 'close'){ closePop(); return; }
  if(a === 'root' || a === 'scale'){
    if(a === 'root') setKey(v, e.scale); else setKey(e.root, v);
    drawExplorer(); focusOn('pop', a); return;
  }
  if(a === 'fold'){ e.folds[v] = el.getAttribute('aria-expanded') !== 'true'; drawExplorer(); return; }
  if(a === 'steps'){ e.steps = v === '1'; drawExplorer(); return; }
  if(a === 'quick'){ setKey(e.root, v); drawExplorer(); return; }
  if(a === 'back'){ if(e.back) setKey(e.back.root, e.back.scale); drawExplorer(); focusOn('pop', 'scale'); return; }
  if(a === 'half'){ e.half = +v; drawExplorer(); return; }
  if(a === 'step'){ e.shape += +v; e.half = null; drawExplorer(); return; }
  if(a === 'place' || a === 'place-again'){ e.position += +v; e.half = null; }
  if(a === 'system') setSystem(e, v);
  if(a === 'tuning'){
    var was = positionNow(e);
    e.tuning = v; e.shape = 0; e.half = null;
    placePosition(e, was, was && was.name);
  }
  if(a === 'labels') e.labels = v;
  if(a === 'strings'){
    e.strings = v || null; e.shape = 0; e.half = null;
    if(e.strings){ e.system = null; e.position = 0; } // one thing walks at a time (D199 point 9)
  }
  if(a === 'clear') setChord(e, null);
  if(a === 'chord' || a === 'size') list = offers(e.root, e.scale);
  if(a === 'chord'){
    var strings = e.strings;
    c = list.find(function(x){ return x.id === v; });
    setChord(e, c && c.id !== e.chord ? c : null);
    if(e.chord && e.size === 3) e.strings = strings;
  }
  if(a === 'size'){
    // The chord on the same step of the scale stays chosen: Bm becomes Bm7.
    c = chosenChord(e, list);
    e.size = +v;
    setChord(e, c && /^[kb]/.test(c.place) ? list.find(function(x){ return x.size === e.size && x.place === c.place; }) : null);
  }
  remember(false);
  drawExplorer();
  if(a === 'clear') focusOn('chord');
}
function wire(panel, layer){
  panel.dataset.wired = '1';
  wirePieces(panel, function(r){
    if(r.piece !== 'circle' && r.piece !== 'card') return;
    setKey(r.root, r.scale, r.piece === 'card');
    drawExplorer();
  });
  [panel, layer].forEach(function(box){
    box.addEventListener('click', function(ev){ var el = ev.target.closest('[data-ex]'); if(el && !el.disabled) act(el); });
    box.addEventListener('input', function(ev){ if(ev.target.dataset.ex === 'query'){ choice().query = ev.target.value; drawExplorer(); } });
  });
}
document.addEventListener('click', function(ev){
  if(ui.view !== 'explorer' || !ui.explorer || !ui.explorer.pop || PHONE.matches || !ev.target.isConnected) return;
  if(!ev.target.closest('.xp-pop, [data-ex="pop"]')){ ui.explorer.pop = null; drawExplorer(); }
});
document.addEventListener('keydown', function(ev){
  if(ui.view !== 'explorer' || !ui.explorer || !ui.explorer.pop) return;
  if(ev.key === 'Escape'){ ev.preventDefault(); closePop(); return; }
  if(ev.key !== 'Tab' || !PHONE.matches) return;
  var f = Array.prototype.slice.call(document.querySelectorAll('#explorer-layer button, #explorer-layer input')), first = f[0], last = f[f.length - 1], ae = document.activeElement;
  if(ev.shiftKey && (ae === first || f.indexOf(ae) < 0)){ ev.preventDefault(); last.focus(); }
  else if(!ev.shiftKey && (ae === last || f.indexOf(ae) < 0)){ ev.preventDefault(); first.focus(); }
});
window.addEventListener('resize', function(){
  if(ui.view !== 'explorer') return;
  if(neckRoom() + PHONE.matches !== lastRoom) drawExplorer();
});
