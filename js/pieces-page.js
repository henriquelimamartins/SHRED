// Test page of the reusable music pieces (Phase 5, slice 5.2, D197 point 7). Not part of the app: it imports only the
// music engine and the pieces, reads and stores nothing. Removed with pieces.html at the phase close (5.10).
import { CHORD_TYPES, CIRCLE, CIRCLE_ONLY_ROOTS, ROOTS, SCALES, SCALE_GROUPS, TUNINGS, borrowedChords, chordNotes, chordText, chordsOfKey, noteText, onNeck, pitchClass, scaleNotes } from "./logic/music.js?v=4";
import { chordBox, circleLegend, circleOfFifths, fretboard, keyCard, keyName, wirePieces } from "./views/pieces.js?v=3";

const page = document.getElementById('pieces'), phone = window.matchMedia('(max-width: 767px)');
var ui = {
  root: 'A', scale: 'natural-minor', tuning: 'standard', labels: 'notes', chord: '', half: 0, band: '',
  boxRoot: 'A', boxType: 'min', strings: '3', shape: 0,
  ask: { neck: false, circle: false, card: false, box: false }, goal: {}, marks: { neck: [], circle: [], card: [], box: [] }, say: {}
};
function pick(list){ return list[Math.floor(Math.random() * list.length)]; }
function opt(value, text, now){ return '<option value="' + value + '"' + (String(value) === String(now) ? ' selected' : '') + '>' + text + '</option>'; }
function select(id, label, options){ return '<label>' + label + '<select data-set="' + id + '">' + options + '</select></label>'; }
function btn(act, text, off){ return '<button type="button" class="pp-btn" data-act="' + act + '"' + (off ? ' disabled' : '') + '>' + text + '</button>'; }
function roots(now){ return ROOTS.concat(CIRCLE_ONLY_ROOTS).map(function(r){ return opt(r, noteText(r), now); }).join(''); }

// Chords to lay over the scale: the triads and sevenths of the key, plus the ones borrowed from harmonic minor.
function chords(){
  var key = chordsOfKey(ui.root, ui.scale), list = key.map(function(c){ return c.triad; }).concat(key.map(function(c){ return c.seventh; }));
  if(ui.scale === 'natural-minor') borrowedChords(ui.root).forEach(function(c){ list.push(c.triad, c.seventh); });
  return list.map(function(c){
    return { name: chordText(c.root, c.type), notes: c.notes.map(function(n, i){ return { note: n, degree: c.degrees[i] }; }) };
  });
}
// Close shapes on neighbouring strings, only to have something to draw (the real voicing engine is slice 5.5).
function shapes(){
  var names = chordNotes(ui.boxRoot, ui.boxType), low = +ui.strings, open = TUNINGS[ui.tuning].pitch, out = [];
  if(low < names.length) return out;
  names.forEach(function(_, turn){
    for(var start = 0; start <= 15; start++){
      var frets = [null, null, null, null, null, null], pitch = open[6 - low] + start, ok = true;
      if(pitch % 12 !== pitchClass(names[turn])) continue;
      frets[6 - low] = start;
      for(var k = 1; k < names.length; k++){
        do { pitch++; } while(pitch % 12 !== pitchClass(names[(turn + k) % names.length]));
        frets[6 - low + k] = pitch - open[6 - low + k];
        if(frets[6 - low + k] < 0 || frets[6 - low + k] > 15) ok = false;
      }
      var used = frets.filter(function(f){ return f !== null; });
      if(ok && Math.max.apply(null, used) - Math.min.apply(null, used) <= 5) out.push(frets);
    }
  });
  return out.sort(function(a, b){ return a[6 - low] - b[6 - low]; });
}
function neckRange(){ return phone.matches ? (ui.half ? { from: 13, to: 24 } : { from: 0, to: 12 }) : { from: 0, to: 24 }; }

// Ask: one question per piece, only to try the taps. Which question is asked is up to the page, not to the piece.
function ask(what){
  ui.marks[what] = [];
  if(what === 'neck' || what === 'card') ui.goal[what] = pick(scaleNotes(ui.root, ui.scale).slice(what === 'card' ? 1 : 0)); // the card's title gives the root
  if(what === 'circle') ui.goal.circle = { ring: pick(['maj', 'min']), i: Math.floor(Math.random() * 12) };
  ui.say[what] = '';
}
function question(what){
  if(!ui.ask[what]) return '';
  if(what === 'neck') return 'Tap every ' + noteText(ui.goal.neck.note) + ' on the neck.';
  if(what === 'card') return 'Tap the ' + noteText(ui.goal.card.note) + ' of ' + keyName(ui.root, ui.scale) + '.';
  if(what === 'box') return 'Tap a shape for ' + chordText(ui.boxRoot, ui.boxType) + ' (tap again to take a note away).';
  var g = ui.goal.circle, slot = CIRCLE[g.i];
  return 'Tap ' + noteText(g.ring === 'maj' ? slot.major : slot.minor) + (g.ring === 'maj' ? ' major.' : ' minor.');
}
function put(list, test, mark){ var rest = list.filter(function(m){ return !test(m); }); rest.push(mark); return rest; }

function tapped(r){
  if(r.piece === 'neck'){
    var ok = r.pitch % 12 === pitchClass(ui.goal.neck.note);
    ui.marks.neck = put(ui.marks.neck, function(m){ return m.string === r.string && m.fret === r.fret; }, { string: r.string, fret: r.fret, state: ok ? 'right' : 'wrong' });
    var range = neckRange(), all = onNeck([ui.goal.neck], ui.tuning, range.from, range.to).length;
    ui.say.neck = ui.marks.neck.filter(function(m){ return m.state === 'right'; }).length + ' of ' + all + ' found';
  } else if(r.piece === 'box'){
    var here = function(m){ return m.string === r.string; }, was = ui.marks.box.find(here);
    ui.marks.box = ui.marks.box.filter(function(m){ return !here(m); });
    if(!was || was.fret !== r.fret){
      var fits = chordNotes(ui.boxRoot, ui.boxType).some(function(n){ return pitchClass(n) === r.pitch % 12; });
      ui.marks.box.push({ string: r.string, fret: r.fret, state: fits ? 'right' : 'wrong' });
    }
    ui.say.box = 'String ' + r.string + ', ' + (r.fret ? 'fret ' + r.fret : 'open');
  } else if(r.piece === 'circle' && ui.ask.circle){
    var g = ui.goal.circle, yes = g.ring === r.ring && g.i === r.i;
    ui.marks.circle = [{ ring: r.ring, i: r.i, state: yes ? 'right' : 'wrong' }];
    ui.say.circle = yes ? 'Right' : 'Not that one';
  } else if(r.piece === 'card' && ui.ask.card){
    ui.marks.card = [{ index: r.index, state: r.note === ui.goal.card.note ? 'right' : 'wrong' }];
    ui.say.card = 'Degree ' + r.degree.replace('b', '♭').replace('#', '♯') + ' is ' + noteText(r.note);
  } else choose(r.root, r.scale);
  draw();
}
function choose(root, scale){ ui.root = root; ui.scale = scale; ui.chord = ''; ['neck', 'card'].forEach(function(w){ if(ui.ask[w]) ask(w); }); }

function head(what, title){
  return '<div class="pp-btns"><h2>' + title + '</h2>' + btn('mode-' + what, ui.ask[what] ? 'Back to Show' : 'Try Ask') + (ui.ask[what] ? btn('new-' + what, what === 'box' ? 'Clear' : 'Next question') : '') + '</div>' +
    (ui.ask[what] ? '<p class="pp-say" role="status">' + question(what) + (ui.say[what] ? ' ' + ui.say[what] + '.' : '') + '</p>' : '');
}
function draw(){
  var list = chords(), chord = list.find(function(c){ return c.name === ui.chord; }), range = neckRange(), notes = scaleNotes(ui.root, ui.scale);
  var found = shapes(), at = Math.min(ui.shape, Math.max(0, found.length - 1)), band = ui.band === '' ? null : { from: +ui.band, to: +ui.band + 4 };
  ui.shape = at;
  var neck = Object.assign({ tuning: ui.tuning, layout: phone.matches ? 'tall' : 'flat' }, range, ui.ask.neck ? { mode: 'ask', marks: ui.marks.neck, title: 'Whole neck' }
    : { labels: ui.labels, notes: notes, chord: chord ? chord.notes : null, title: keyName(ui.root, ui.scale) + (chord ? ' with ' + chord.name : ''),
        band: chord ? null : band, position: !chord && band ? onNeck(notes, ui.tuning, band.from, band.to) : null });
  page.innerHTML = '<div class="pp-in"><h1>Music pieces</h1><p>Test page for slice 5.2. Nothing here is saved.</p>' +
    '<section class="card pp-controls">' + select('root', 'Root', roots(ui.root)) +
      select('scale', 'Scale / mode', SCALE_GROUPS.map(function(g){
        return '<optgroup label="' + g.replace('&', '&amp;') + '">' + SCALES.filter(function(s){ return s.group === g; }).map(function(s){ return opt(s.id, s.name, ui.scale); }).join('') + '</optgroup>';
      }).join('')) +
      select('tuning', 'Tuning', Object.keys(TUNINGS).map(function(t){ return opt(t, TUNINGS[t].name, ui.tuning); }).join('')) +
      select('labels', 'Labels', ['notes', 'degrees', 'intervals'].map(function(l){ return opt(l, l[0].toUpperCase() + l.slice(1), ui.labels); }).join('')) +
      select('chord', 'Chord on top', opt('', 'None', ui.chord) + list.map(function(c){ return opt(c.name, c.name, ui.chord); }).join('')) +
      select('band', 'Frets in focus', opt('', 'Whole neck', ui.band) + Array.from({ length: 21 }, function(_, f){ return opt(f, f + '–' + (f + 4), ui.band); }).join('')) + '</section>' +
    '<div class="pp-row"><section class="card" data-part="card">' + head('card', 'Key card') + keyCard({ root: ui.root, scale: ui.scale, mode: ui.ask.card ? 'ask' : 'show', marks: ui.marks.card }) + '</section>' +
    '<section class="card" data-part="circle">' + head('circle', 'Circle of fifths') + circleOfFifths(ui.ask.circle ? { mode: 'ask', marks: ui.marks.circle } : { root: ui.root, scale: ui.scale }) +
      (ui.ask.circle ? '' : circleLegend(ui.root, ui.scale)) + '</section></div>' +
    '<section class="card" data-part="neck">' + head('neck', 'Fretboard') + fretboard(neck) +
      (phone.matches ? '<div class="pp-btns">' + btn('half', ui.half ? '‹ Frets 0–12' : 'Frets 13–24 ›') + '</div>' : '') + '</section>' +
    '<section class="card" data-part="box">' + head('box', 'Chord box') + '<div class="pp-controls">' + select('boxRoot', 'Root', roots(ui.boxRoot)) +
      select('boxType', 'Chord', Object.keys(CHORD_TYPES).map(function(t){ return opt(t, CHORD_TYPES[t].name, ui.boxType); }).join('')) +
      select('strings', 'Lowest string', ['6', '5', '4', '3'].map(function(s){ return opt(s, s, ui.strings); }).join('')) + '</div>' +
      (ui.ask.box ? chordBox({ mode: 'ask', tuning: ui.tuning, marks: ui.marks.box })
        : found.length ? chordBox({ root: ui.boxRoot, type: ui.boxType, frets: found[at], tuning: ui.tuning, labels: ui.labels }) +
          '<div class="pp-btns">' + btn('lower', '‹ Lower', at === 0) + btn('higher', 'Higher ›', at === found.length - 1) + '<span>' + (at + 1) + ' of ' + found.length + '</span></div>'
        : '<p>No close shape on these strings.</p>') + '</section></div>';
}
page.addEventListener('change', function(e){
  var id = e.target.dataset.set;
  if(!id) return;
  ui[id] = e.target.value;
  if(id === 'root' || id === 'scale') choose(ui.root, ui.scale);
  if(id === 'tuning'){ ui.marks.neck = []; ui.marks.box = []; ui.say.neck = ui.say.box = ''; }
  if(id === 'boxRoot' || id === 'boxType' || id === 'strings'){ ui.shape = 0; ui.marks.box = []; }
  draw();
  page.querySelector('[data-set="' + id + '"]').focus({ preventScroll: true });
});
page.addEventListener('click', function(e){
  var b = e.target.closest('[data-act]');
  if(!b) return;
  var act = b.dataset.act.split('-'), what = act[1];
  if(act[0] === 'mode'){ ui.ask[what] = !ui.ask[what]; ask(what); }
  if(act[0] === 'new') ask(what);
  if(act[0] === 'half'){ ui.half = 1 - ui.half; ui.marks.neck = []; ui.say.neck = ''; }
  if(act[0] === 'lower') ui.shape--;
  if(act[0] === 'higher') ui.shape++;
  draw();
  var again = page.querySelector('[data-act="' + b.dataset.act + '"]');
  if(again) again.focus({ preventScroll: true });
});
wirePieces(page, tapped);
phone.addEventListener('change', draw);
draw();
