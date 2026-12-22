// Reusable music pieces (Phase 5, slice 5.2, D194 d, D197): fretboard, circle of fifths, key card and chord box.
// Each has two modes. Show draws what it is given. Ask gives nothing away and reports what was tapped (wirePieces); the
// page that uses the piece decides if it is right and hands back `marks` to draw: 'picked', 'right' or 'wrong'.
// Every function returns HTML. Nothing here reads or stores the app's data, and nothing creates progress (D40).
// All notes come from logic/music.js.
import {
  CIRCLE, LAST_FRET, chordText, circleMarks, getScale, getTuning, intervalOfDegree, isMode, keySignature, listedRoot, modesOfSameNotes,
  noteText, onNeck, parallelKey, parentKey, pitchAt, pitchClass, practicalRoot, relativeKey, scaleNotes, scaleSteps, shapeNotes
} from "../logic/music.js?v=4";
import { SOUND } from "../data/scales.js?v=2";

function esc(t){ return String(t).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
// "b3" → "♭3", "bb7" → "𝄫7".
export function degreeText(d){ return noteText('C' + d.replace(/\d/, '')).slice(1) + d.replace(/\D/g, ''); }
function labelOf(n, labels){
  return labels === 'degrees' ? degreeText(n.degree) : labels === 'intervals' ? intervalOfDegree(n.degree).short : noteText(n.note);
}
const MARK_SIGN = { picked: '●', right: '✓', wrong: '✕' };
const MARK_WORD = { picked: 'chosen', right: 'right', wrong: 'wrong' };
function markAt(marks, test){ return (marks || []).find(test) || null; }
function markText(m){ return m.text ? noteText(m.text) : MARK_SIGN[m.state]; }

// ---------- Fretboard ----------
// o: { tuning, from, to, layout: 'flat' (desktop) | 'tall' (phone), big (flat with places of 44 px, for half the neck), mode: 'show' | 'ask', title }
// Show: notes [{ degree, note }] of the scale; chord [{ degree, note }] or position [{ string, fret }] on top;
//       chord and position together: a chord shape, or the chord inside a scale position (its other notes stay grey); band { from, to } draws the frame around a position; labels: 'notes' | 'degrees' | 'intervals'.
// Ask:  marks [{ string, fret, state, text }].
// Shading "Quiet fills" (D195 point 3): root red; scale grey; chord notes light; everything else faint. Outside a chosen
// shape or position the root is faint too, with a thin red ring (D198 point 8).
const INLAYS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
function neckPlan(tall, from, to, big){
  var first = Math.max(1, from), n = to - first + 1, open = from === 0;
  var cell = tall || big ? 44 : 41, gap = tall ? 46 : big ? 44 : 28, top = big ? 22 : 16, start = open ? (tall ? 40 : 64) : (tall ? 10 : 26);
  var along = function(f){ return f === 0 ? start - 26 : start + (f - first + 0.5) * cell; };
  var across = function(string){ return tall ? 54 + (6 - string) * gap : top + (string - 1) * gap; };
  var end = start + n * cell;
  return {
    first: first, open: open, cell: cell, gap: gap, start: start, end: end, across: across,
    at: function(string, f){ return tall ? { x: across(string), y: along(f) } : { x: along(f), y: across(string) }; },
    wire: function(f){ return start + (f - first + 1) * cell; },
    w: tall ? 308 : end + 4, h: tall ? end + 26 : top + 5 * gap + 38
  };
}
function line(cls, x1, y1, x2, y2){ return '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"></line>'; }
function word(cls, x, y, t){ return '<text class="' + cls + '" x="' + x + '" y="' + y + '" dy=".35em" text-anchor="middle">' + esc(t) + '</text>'; }
function disc(cls, x, y, r, t){ return '<g class="pc-dot ' + cls + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"></circle>' + (t ? word('', x, y, t) : '') + '</g>'; }
function shaded(o){
  var chord = o.chord || null, pos = o.position || null, notes = (o.notes || []).slice();
  var inChord = (chord || []).map(function(n){ return pitchClass(n.note); });
  var own = notes.map(function(n){ return pitchClass(n.note); });
  // A chord note from outside the scale is shown too (E♯ in the C♯7 borrowed in F♯ minor).
  (chord || []).forEach(function(n){ if(own.indexOf(pitchClass(n.note)) < 0) notes.push(n); });
  var root = o.notes && o.notes.length ? pitchClass(o.notes[0].note) : null;
  return onNeck(notes, o.tuning, o.from, o.to).map(function(n){
    var pc = pitchClass(n.note);
    var inside = !pos || pos.some(function(p){ return p.string === n.string && p.fret === n.fret; });
    var cls = !inside ? (pc === root ? 'is-far-root' : 'is-faint')
      : pc === root ? 'is-root'
      : chord ? (inChord.indexOf(pc) >= 0 ? 'is-chord' : pos ? 'is-scale' : 'is-faint') : 'is-scale';
    return { string: n.string, fret: n.fret, cls: cls, text: labelOf(n, o.labels) };
  });
}
export function fretboard(options){
  var o = Object.assign({ tuning: 'standard', from: 0, to: LAST_FRET, layout: 'flat', mode: 'show', labels: 'notes' }, options);
  var tall = o.layout === 'tall', big = !tall && !!o.big, ask = o.mode === 'ask', t = getTuning(o.tuning), p = neckPlan(tall, o.from, o.to, big), r = tall || big ? 14 : 12;
  var lo = p.across(6), hi = p.across(1), a = Math.min(lo, hi), b = Math.max(lo, hi), mid = (a + b) / 2, svg = '', f, s, at;
  // `across` runs over the strings, `along` runs along the neck; swapped when the neck stands up.
  var seg = function(cls, along1, across1, along2, across2){ return tall ? line(cls, across1, along1, across2, along2) : line(cls, along1, across1, along2, across2); };
  if(o.band && !ask){
    var b0 = Math.max(o.band.from, o.from), b1 = Math.min(o.band.to, o.to);
    if(b0 <= b1){
      var s0 = b0 === 0 ? p.start - 42 : p.wire(b0) - p.cell + 1, len = (b1 === 0 ? p.start - 10 : p.wire(b1) - 1) - s0;
      svg += '<rect class="pc-band" rx="10"' + (tall ? ' x="' + (a - 23) + '" y="' + s0 + '" width="' + (b - a + 46) + '" height="' + len + '"'
        : ' x="' + s0 + '" y="' + (a - 15) + '" width="' + len + '" height="' + (b - a + 30) + '"') + '></rect>';
    }
  }
  if(!p.open) svg += seg('pc-wire', p.start, a, p.start, b);
  for(f = p.first; f <= o.to; f++){
    svg += seg('pc-wire', p.wire(f), a, p.wire(f), b);
    var c = p.wire(f) - p.cell / 2, marked = INLAYS.indexOf(f) >= 0;
    if(marked) (f % 12 === 0 ? [mid - p.gap, mid + p.gap] : [mid]).forEach(function(m){
      svg += '<circle class="pc-inlay" cx="' + (tall ? m : c) + '" cy="' + (tall ? c : m) + '" r="3"></circle>';
    });
    svg += word('pc-num' + (marked ? ' is-marked' : ''), tall ? 13 : c, tall ? c : b + 26, f);
  }
  for(s = 6; s >= 1; s--){
    svg += seg('pc-string' + (s > 3 ? ' is-low' : ''), p.start, p.across(s), p.end, p.across(s));
    svg += word('pc-name', tall ? p.across(s) : 8, tall ? p.end + 14 : p.across(s), s === 1 ? 'e' : t.open[6 - s]);
  }
  // The nut lies over the strings and covers both outer ones.
  if(p.open) svg += tall ? '<rect class="pc-nut" rx="2" x="' + (a - 6) + '" y="' + (p.start - 6) + '" width="' + (b - a + 12) + '" height="6"></rect>'
    : '<rect class="pc-nut" rx="2" x="' + (p.start - 6) + '" y="' + (a - 6) + '" width="6" height="' + (b - a + 12) + '"></rect>';
  if(!ask) shaded(o).forEach(function(n){ at = p.at(n.string, n.fret); svg += disc(n.cls, at.x, at.y, r, n.text); });
  else {
    var firstSpot = true;
    for(s = 1; s <= 6; s++) for(f = o.from; f <= o.to; f++){
      var m = markAt(o.marks, function(k){ return k.string === s && k.fret === f; }), w = f === 0 ? 32 : p.cell;
      at = p.at(s, f);
      svg += '<g class="pc-spot" role="button" tabindex="' + (firstSpot ? 0 : -1) + '" data-tap="neck" data-string="' + s + '" data-fret="' + f + '" aria-label="String ' + s + ', ' +
        (f === 0 ? 'open' : 'fret ' + f) + (m ? ', ' + MARK_WORD[m.state] : '') + '"><rect rx="6" x="' + (at.x - (tall ? p.gap : w) / 2) + '" y="' + (at.y - (tall ? w : p.gap) / 2) +
        '" width="' + (tall ? p.gap : w) + '" height="' + (tall ? w : p.gap) + '"></rect>' + (m ? disc('is-' + m.state, at.x, at.y, r, markText(m)) : '') + '</g>';
      firstSpot = false;
    }
  }
  var name = (o.title ? o.title + ', ' : '') + t.name + ' tuning, frets ' + o.from + ' to ' + o.to;
  return '<svg class="pc-neck pc-neck-' + (tall ? 'tall' : 'flat') + (big ? ' pc-neck-big' : '') + '" data-piece="neck" data-tuning="' + o.tuning + '" viewBox="0 0 ' + p.w + ' ' + p.h + '" width="' + p.w + '" height="' + p.h +
    '" role="' + (ask ? 'group' : 'img') + '" aria-label="' + esc(ask ? name + '. Tap a place on the neck.' : name) + '">' + svg + '</svg>';
}

// ---------- Circle of fifths ----------
// One circle, two looks (D197 point 4): 'slices' (HOME and DAILY: purple, the key marked by its slice of the ring) and
// 'discs' (the Explorer: red). The 24 keys are buttons; positions come from the .kc-maj-n / .kc-min-n classes.
const C = 140, R_OUT = 135.5, R_MID = 97.5, R_IN = 47.5;
function pt(r, deg){ var a = deg * Math.PI / 180; return (C + r * Math.cos(a)).toFixed(2) + ' ' + (C + r * Math.sin(a)).toFixed(2); }
// Slice 4.7c (D136): curved inner and outer edges on the ring lines, straight sides between keys.
function sector(r0, r1, i){
  var a0 = i * 30 - 90 - 15, a1 = a0 + 30;
  return 'M' + pt(r1, a0) + ' A' + r1 + ' ' + r1 + ' 0 0 1 ' + pt(r1, a1) + ' L' + pt(r0, a1) + ' A' + r0 + ' ' + r0 + ' 0 0 0 ' + pt(r0, a0) + ' Z';
}
// An arc inside the inner ring from angle a0 to a1 (degrees, 0 = right, clockwise positive) with an arrowhead at a1.
function arrowArc(a0, a1, clockwise){
  var r = 38, sweep = clockwise ? 1 : 0;
  var d = 'M' + pt(r, a0) + ' A' + r + ' ' + r + ' 0 0 ' + sweep + ' ' + pt(r, a1);
  // Arrowhead: two short strokes at the end, pointing along the direction of travel.
  var t = (a1 + (clockwise ? 90 : -90)) * Math.PI / 180, e = a1 * Math.PI / 180;
  var ex = C + r * Math.cos(e), ey = C + r * Math.sin(e), L = 6;
  var h = function(da){ var a = t + Math.PI + da; return (ex + L * Math.cos(a)).toFixed(2) + ' ' + (ey + L * Math.sin(a)).toFixed(2); };
  d += ' M' + h(0.5) + ' L' + ex.toFixed(2) + ' ' + ey.toFixed(2) + ' L' + h(-0.5);
  return '<path class="kc-arrow" d="' + d + '"></path>';
}
// Centre of the "slices" look (owner, slice 4.7c): clockwise = fifths (upper arrow), anticlockwise = fourths (lower);
// the words follow the arrows, along an arc inside each one, read left to right.
function arrows(pfx){
  return arrowArc(-140, -40, true) + arrowArc(140, 40, false) +
    '<path id="' + pfx + '-fifths-path" class="kc-guide" d="M' + pt(25, -155) + ' A25 25 0 0 1 ' + pt(25, -25) + '"></path>' +
    '<path id="' + pfx + '-fourths-path" class="kc-guide" d="M' + pt(31, 155) + ' A31 31 0 0 0 ' + pt(31, 25) + '"></path>' +
    '<text class="kc-dir"><textPath href="#' + pfx + '-fifths-path" startOffset="50%" text-anchor="middle">Fifths</textPath></text>' +
    '<text class="kc-dir"><textPath href="#' + pfx + '-fourths-path" startOffset="50%" text-anchor="middle">Fourths</textPath></text>';
}
function same(a, ring, i){ return !!a && a.ring === ring && a.i === i; }
// o.look 'slices': sel { m: 'maj' | 'min', i }, action (the data-action of a tap), prefix (own path ids), cls, label.
// o.look 'discs', Show: root, scale. Ask: marks [{ ring, i, state }], names (true shows the key names; off by default).
export function circleOfFifths(options){
  var o = Object.assign({ look: 'discs', mode: 'show', prefix: 'kc' }, options), slices = o.look === 'slices', ask = o.mode === 'ask';
  var k = slices ? { slots: CIRCLE, lit: { ring: o.sel.m, i: o.sel.i }, relative: { ring: o.sel.m === 'maj' ? 'min' : 'maj', i: o.sel.i }, neighbours: [], rootMark: null }
    : ask ? { slots: CIRCLE, lit: null, relative: null, neighbours: [], rootMark: null } : circleMarks(o.root, o.scale);
  var svg = '<svg class="kc-svg" viewBox="0 0 280 280" aria-hidden="true">', keys = '';
  if(slices) [['maj', R_MID, R_OUT], ['min', R_IN, R_MID]].forEach(function(ring){
    for(var i = 0; i < 12; i++){
      var on = same(k.lit, ring[0], i), rel = same(k.relative, ring[0], i);
      if(on || rel) svg += '<path class="kc-sector' + (on ? ' on' : ' rel') + '" data-ring="' + ring[0] + '" d="' + sector(ring[1], ring[2], i) + '"></path>';
    }
  });
  [R_OUT, R_MID, R_IN].forEach(function(r){ svg += '<circle class="kc-line" cx="' + C + '" cy="' + C + '" r="' + r + '"></circle>'; });
  svg += (slices ? arrows(o.prefix) : word('kc-centre', C, ask ? C : C - 7, 'Tap a key') + (ask ? '' : word('kc-centre-sub', C, C + 9, 'to change the root'))) + '</svg>';
  ['maj', 'min'].forEach(function(ring){
    k.slots.forEach(function(slot, i){
      var note = noteText(ring === 'maj' ? slot.major : slot.minor), full = note + (ring === 'min' ? ' minor' : ' major');
      var on = same(k.lit, ring, i), rel = same(k.relative, ring, i), near = k.neighbours.some(function(n){ return same(n, ring, i); }), root = same(k.rootMark, ring, i);
      var m = ask ? markAt(o.marks, function(x){ return same(x, ring, i); }) : null, hidden = ask && !o.names;
      var label = hidden ? (ring === 'maj' ? 'Outer' : 'Inner') + ' ring, place ' + (i + 1) + ' of 12' : full;
      if(!slices) label += rel ? ', relative' : near ? ', neighbour' : root ? ', root of the mode' : m ? ', ' + MARK_WORD[m.state] : '';
      var text = (hidden ? '' : note + (ring === 'min' ? 'm' : '')) + (m ? (hidden ? '' : ' ') + markText(m) : '');
      keys += '<button type="button" class="kc-key kc-' + ring + ' kc-' + ring + '-' + i + (on ? ' on' : '') + (rel ? ' rel' : '') + (near ? ' near' : '') + (root ? ' root' : '') + (m ? ' is-' + m.state : '') + '" ' +
        (slices ? 'data-action="' + o.action + '" data-mode="' + ring + '"' : 'data-tap="circle" data-ring="' + ring + '"') + ' data-i="' + i + '"' +
        ' aria-label="' + label + '"' + (ask ? '' : ' aria-pressed="' + on + '"') + '>' + text + '</button>';
    });
  });
  // The names in use travel with the piece, so a tap reports the name that was on screen (F♯, not G♭).
  // The Explorer's circle grows with its box, up to 340 px (D198 point 9).
  return (slices ? '' : '<div class="kc-box">') + '<div class="kc' + (slices ? '' : ' kc-discs' + (ask ? ' kc-ask' : '')) + (o.cls ? ' ' + o.cls : '') + '"' +
    (slices ? '' : ' data-piece="circle"' + (ask ? '' : ' data-root="' + o.root + '" data-scale="' + o.scale + '"')) +
    (o.label === false ? '' : ' role="group" aria-label="Circle of fifths"') + '>' + svg + keys + '</div>' + (slices ? '' : '</div>');
}
// The line under the Explorer's circle: what each mark means.
export function circleLegend(root, scale){
  var k = circleMarks(root, scale), item = function(cls, t){ return '<span class="pc-key ' + cls + '"><i></i>' + t + '</span>'; };
  if(!k.lit) return '<p class="pc-legend">This scale belongs to no key on the circle.</p>';
  if(!isMode(scale)) return '<p class="pc-legend">' + item('is-root', 'current key') + item('is-ring', 'relative') + item('is-near', k.lit.ring === 'min' ? 'neighbours (iv, v)' : 'neighbours (IV, V)') + '</p>';
  return '<p class="pc-legend">' + item('is-root', 'parent key') + (k.rootMark ? item('is-ring', 'root of the mode') : '') + '</p>';
}

// ---------- Key card ----------
const PLAIN = { 'major': 'major', 'ionian': 'major', 'natural-minor': 'minor', 'aeolian': 'minor' };
// "F♯ minor", "A harmonic minor", "E♭ Dorian".
export function keyName(root, scale){ return noteText(root) + ' ' + (PLAIN[scale] || (isMode(scale) ? getScale(scale).name : getScale(scale).name.toLowerCase())); }
function subtitle(root, scale, count){
  var parent = parentKey(root, scale), line = '';
  if(scale === 'major') line = 'Ionian mode · ';
  else if(scale === 'natural-minor') line = 'Aeolian mode · ';
  else if(PLAIN[scale]) line = 'the ' + (scale === 'ionian' ? 'major' : 'natural minor') + ' scale · ';
  else if(parent) line = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'][getScale(scale).mode] + ' mode of ' + keyName(parent.root, parent.scale) + ' · ';
  return line + count + ' notes';
}
function stepsText(scale){ return scaleSteps(scale).map(function(n){ return { 1: 'H', 2: 'W', 3: 'W+H' }[n]; }).join(' – '); }
function keyLink(root, scale){
  return '<button type="button" class="pc-link" data-tap="card-key" data-root="' + listedRoot(root, scale) + '" data-scale="' + scale + '">' + keyName(root, scale) + '</button>';
}
// A related key that needs more than 7 sharps or flats is offered on its practical root, with the strict name beside it.
function relatedLink(k, why){
  if(!k.practical) return keyLink(k.root, k.scale) + (why ? ' (' + why + ')' : '');
  return keyLink(k.practical, k.scale) + ' (' + (why ? why + ', ' : '') + 'strictly ' + keyName(k.root, k.scale) + ')';
}
function signatureText(root, scale){
  var sig = keySignature(root, scale), parent = isMode(scale) ? parentKey(root, scale) : null;
  if(!sig) return 'none (symmetric scale)';
  var from = parent ? ' (parent ' + keyName(parent.root, parent.scale) + ')' : '';
  var count = sig.count === 0 ? 'no sharps or flats' : sig.count + ' ' + (sig.sign === '#' ? 'sharp' : 'flat') + (sig.count > 1 ? 's' : '');
  if(sig.standard) return count + from + (sig.count ? ': ' + sig.notes.map(noteText).join(' ') : '');
  var easy = practicalRoot(root, scale);
  return count + from + ': more than 7, so not used in practice' + (easy ? '. Same sound: ' + keyLink(easy, scale) : '');
}
function soundText(root, scale){
  var notes = scaleNotes(root, scale);
  return SOUND[scale].replace(/\{([b#]*\d)\}/g, function(m, d){ return noteText(notes.find(function(n){ return n.degree === d; }).note); });
}
function keyRows(root, scale){
  var rows = [['Formula', getScale(scale).formula.map(degreeText).join(' ')], ['Steps', stepsText(scale)], ['Signature', signatureText(root, scale)], ['Sound', soundText(root, scale)]];
  if(isMode(scale)){
    var parent = parentKey(root, scale), twin = parent.scale === 'major' ? relativeKey(parent.root, 'major') : null;
    rows.push(['Same notes', relatedLink({ root: parent.root, scale: parent.scale, practical: practicalRoot(parent.root, parent.scale) }) + (twin ? ' · ' + relatedLink(twin) : '')]);
    if(parent.scale === 'major') rows.push(['Same root', ['major', 'natural-minor'].map(function(id){
      return relatedLink({ root: root, scale: id, practical: practicalRoot(root, id) });
    }).join(' · ')]);
    return rows;
  }
  var rel = relativeKey(root, scale), par = parallelKey(root, scale);
  if(rel) rows.push(['Relative', relatedLink(rel, rel.sameNotes ? 'same notes' : 'same signature')]);
  if(par) rows.push(['Parallel', relatedLink(par, 'same root')]);
  return rows;
}
// o: { root, scale, mode }. Ask: blank 'notes' (the degrees stay) or 'degrees' (the notes stay), marks [{ index, state }].
// The title names the root, so the first degree is always given; the parent key of a mode is left out (it is a hidden note).
export function keyCard(options){
  var o = Object.assign({ mode: 'show', blank: 'notes' }, options), ask = o.mode === 'ask', notes = scaleNotes(o.root, o.scale);
  var html = '<div class="pc-card" data-piece="card" data-root="' + o.root + '" data-scale="' + o.scale + '">' +
    '<h3 class="pc-title">' + noteText(o.root) + ' ' + getScale(o.scale).name + '</h3><p class="pc-sub">' + (ask ? notes.length + ' notes' : subtitle(o.root, o.scale, notes.length)) + '</p><div class="pc-notes">';
  notes.forEach(function(n, i){
    var note = noteText(n.note), degree = degreeText(n.degree);
    if(!ask){ html += '<div class="pc-note' + (i === 0 ? ' is-root' : '') + '"><b>' + note + '</b><span>' + degree + '</span></div>'; return; }
    var m = markAt(o.marks, function(k){ return k.index === i; }), sign = m && MARK_SIGN[m.state] || '?', noNotes = o.blank === 'notes';
    html += '<button type="button" class="pc-note' + (m ? ' is-' + m.state : '') + '" data-tap="card-note" data-index="' + i + '" aria-label="' +
      (noNotes ? 'Degree ' + degree : 'Note ' + note) + (m ? ', ' + MARK_WORD[m.state] : '') + '"><b>' + (noNotes ? sign : note) + '</b><span>' + (noNotes ? degree : sign) + '</span></button>';
  });
  html += '</div>';
  if(ask) return html + '</div>';
  html += '<dl class="pc-rows">' + keyRows(o.root, o.scale).map(function(r){ return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>';
  var modes = modesOfSameNotes(o.root, o.scale), here = { 'major': 'ionian', 'natural-minor': 'aeolian' }[o.scale] || o.scale;
  if(modes.length) html += '<div class="pc-modes-head"><span>Same notes, other modes</span><span>tap to make it the root</span></div><div class="pc-modes">' + modes.map(function(m){
    var on = m.scale === here, to = listedRoot(m.root, m.scale); // E♯ Locrian opens as F Locrian
    return '<button type="button" class="pc-mode' + (on ? ' is-on' : '') + '" data-tap="card-key" data-root="' + to + '" data-scale="' + m.scale + '" aria-pressed="' + on + '"><b>' + noteText(m.root) + '</b><span>' + getScale(m.scale).name + (to === m.root ? '' : ' (as ' + noteText(to) + ')') + '</span></button>';
  }).join('') + '</div>';
  return html + '</div>';
}

// ---------- Chord box ----------
// Show: { root, type, frets (low string to high, null = not played), tuning, labels }. Ask: { tuning, first, rows, marks }.
// The D117 style: root red, a ring on the lowest note, × and o above the strings, the first fret's number at the side.
const BOX_X = 48, BOX_Y = 48, BOX_S = 44, BOX_F = 50, BOX_OPEN = 26; // places of at least 44 px (D198 point 9)
export function chordBox(options){
  var o = Object.assign({ mode: 'show', tuning: 'standard', labels: 'notes', first: 1, rows: 4 }, options), ask = o.mode === 'ask', t = getTuning(o.tuning);
  var notes = ask ? [] : shapeNotes(o.root, o.type, o.frets, o.tuning), first = o.first, rows = o.rows, svg = '', i, s, m;
  if(!ask){
    var held = o.frets.filter(function(f){ return f; }), top = held.length ? Math.max.apply(null, held) : 1, low = held.length ? Math.min.apply(null, held) : 1;
    // From the nut when the whole shape fits there, one fret longer if it also uses open strings; otherwise from its lowest fret.
    first = top <= (o.frets.indexOf(0) >= 0 ? 5 : 4) ? 1 : low;
    rows = Math.max(4, top - first + 1);
  }
  var x = function(string){ return BOX_X + (6 - string) * BOX_S; }, y = function(f){ return BOX_Y + (f - first + 0.5) * BOX_F; };
  var right = x(1), bottom = BOX_Y + rows * BOX_F;
  for(i = 1; i <= rows; i++) svg += line('pc-wire', BOX_X, BOX_Y + i * BOX_F, right, BOX_Y + i * BOX_F);
  for(s = 6; s >= 1; s--) svg += line('pc-string is-low', x(s), BOX_Y, x(s), bottom) + word('pc-name', x(s), bottom + 14, s === 1 ? 'e' : t.open[6 - s]);
  svg += first === 1 ? '<rect class="pc-nut" x="' + (BOX_X - 1) + '" y="' + (BOX_Y - 3) + '" width="' + (right - BOX_X + 2) + '" height="6"></rect>'
    : line('pc-wire', BOX_X, BOX_Y, right, BOX_Y) + word('pc-num is-marked', 14, y(first), first + 'fr');
  if(ask){
    for(s = 6; s >= 1; s--) for(i = 0; i <= rows; i++){
      var f = i === 0 ? 0 : first + i - 1, cy = i === 0 ? 22 : y(f), h = i === 0 ? 44 : BOX_F;
      m = markAt(o.marks, function(k){ return k.string === s && k.fret === f; });
      svg += '<g class="pc-spot" role="button" tabindex="' + (s === 6 && i === 0 ? 0 : -1) + '" data-tap="box" data-string="' + s + '" data-fret="' + f + '" aria-label="String ' + s + ', ' + (f === 0 ? 'open' : 'fret ' + f) +
        (m ? ', ' + MARK_WORD[m.state] : '') + '"><rect rx="6" x="' + (x(s) - BOX_S / 2) + '" y="' + (cy - h / 2) + '" width="' + BOX_S + '" height="' + h + '"></rect>' +
        (m ? disc('is-' + m.state, x(s), cy, 14, markText(m)) : i === 0 ? word('pc-open', x(s), cy, 'o') : '') + '</g>';
    }
  } else notes.forEach(function(n, k){
    s = 6 - k;
    if(!n) svg += word('pc-open', x(s), BOX_OPEN, '×');
    else if(n.fret === 0) svg += (n.bass ? '<circle class="pc-bass" cx="' + x(s) + '" cy="' + BOX_OPEN + '" r="10"></circle>' : '') + word('pc-open' + (n.degree === '1' ? ' is-root' : ''), x(s), BOX_OPEN, 'o');
    else {
      if(n.bass) svg += '<circle class="pc-bass" cx="' + x(s) + '" cy="' + y(n.fret) + '" r="17"></circle>';
      svg += disc(n.degree === '1' ? 'is-root' : 'is-tone', x(s), y(n.fret), 14, labelOf(n, o.labels));
    }
  });
  var played = notes.filter(Boolean), W = right + 24, H = bottom + 26;
  var label = ask ? 'Chord box, ' + t.name + ' tuning, frets ' + first + ' to ' + (first + rows - 1) + '. Tap the frets.'
    : chordText(o.root, o.type) + ', ' + t.name + ' tuning, low string to high: ' + notes.map(function(n){ return n ? (n.fret === 0 ? 'open ' : 'fret ' + n.fret + ' ') + noteText(n.note) : 'not played'; }).join(', ');
  return '<figure class="pc-box"><svg data-piece="box" data-tuning="' + o.tuning + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="' + (ask ? 'group' : 'img') + '" aria-label="' + esc(label) + '">' + svg + '</svg>' +
    (ask ? '' : '<figcaption>Low to high: ' + played.map(function(n){ return labelOf(n, o.labels); }).join(' – ') + '</figcaption>') + '</figure>';
}

// ---------- Taps ----------
// Calls onTap(report, element) for every tap inside `box`:
//   { piece: 'neck' | 'box', string, fret, pitch }          pitch: MIDI number, for the check and the sound
//   { piece: 'circle', ring: 'maj' | 'min', i, root, scale }  the key tapped, as the circle spells it
//   { piece: 'card', index, degree, note }                  a note of the key card (Ask)
//   { piece: 'card', root, scale }                          a related key or mode (Show)
function report(el){
  var d = el.dataset, piece = el.closest('[data-piece]'), p = piece.dataset;
  if(d.tap === 'neck' || d.tap === 'box') return { piece: d.tap, string: +d.string, fret: +d.fret, pitch: pitchAt(p.tuning, +d.string, +d.fret) };
  if(d.tap === 'circle'){
    var slot = (p.root ? circleMarks(p.root, p.scale).slots : CIRCLE)[+d.i];
    return { piece: 'circle', ring: d.ring, i: +d.i, root: d.ring === 'maj' ? slot.major : slot.minor, scale: d.ring === 'maj' ? 'major' : 'natural-minor' };
  }
  if(d.tap === 'card-key') return { piece: 'card', root: d.root, scale: d.scale };
  var n = scaleNotes(p.root, p.scale)[+d.index];
  return { piece: 'card', index: +d.index, degree: n.degree, note: n.note };
}
function focusSpot(piece, spot, still){
  piece.querySelectorAll('.pc-spot[tabindex="0"]').forEach(function(x){ x.setAttribute('tabindex', '-1'); });
  spot.setAttribute('tabindex', '0');
  spot.focus({ preventScroll: !!still });
}
export function wirePieces(box, onTap){
  // If the page draws the piece again after a tap, the keyboard focus goes back to the same place, or to the chosen key.
  function tap(el){
    var focused = document.activeElement === el, kind = '[data-piece="' + el.closest('[data-piece]').dataset.piece + '"] ', d = el.dataset;
    var same = Object.keys(d).map(function(k){ return '[data-' + k + '="' + d[k] + '"]'; }).join('');
    onTap(report(el), el);
    if(!focused || el.isConnected) return;
    var again = box.querySelector(kind + same) || box.querySelector(kind + '[aria-pressed="true"]');
    if(!again) return;
    if(again.classList.contains('pc-spot')) focusSpot(again.closest('[data-piece]'), again, true);
    else again.focus({ preventScroll: true });
  }
  box.addEventListener('click', function(e){
    var el = e.target.closest('[data-tap]');
    if(el && box.contains(el)) tap(el);
  });
  // Places on the neck and in the box: one stop for the Tab key, the arrows move, Enter or Space taps.
  box.addEventListener('keydown', function(e){
    var el = e.target.closest('.pc-spot');
    if(!el) return;
    if(e.key === 'Enter' || e.key === ' '){
      e.preventDefault();
      tap(el);
      return;
    }
    var move = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if(!move) return;
    e.preventDefault();
    // Flat neck: right = next fret, down = next lower string. Standing neck and chord box: down = next fret, right = next higher string.
    var piece = el.closest('[data-piece]'), flat = piece.classList.contains('pc-neck-flat');
    var ds = flat ? move[1] : -move[0], df = flat ? move[0] : move[1], string = +el.dataset.string + ds, spots = Array.prototype.slice.call(piece.querySelectorAll('.pc-spot'));
    var frets = spots.filter(function(x){ return +x.dataset.string === string; }), at = frets.findIndex(function(x){ return x.dataset.fret === el.dataset.fret; });
    if(frets[at + df]) focusSpot(piece, frets[at + df]);
  });
}
