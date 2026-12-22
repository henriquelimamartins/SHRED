// Music engine core (Phase 5, slices 5.1 to 5.4, D194, D196 to D199): notes, intervals, scales, keys, the chords of a key,
// the neck (Standard and Drop D), close shapes of a chord on neighbouring strings, and scale positions.
// Pure functions: no state, nothing stored, no screen. Works from any root, never from one example key or position.
// Notes are ASCII inside the engine ("F#", "Bb", "x" = double sharp, "bb" = double flat); noteText(), noteName(),
// numeralText() and chordText() write them for the screen. Expected answers written blind by the music-theory
// verifier: tests/music-engine.spec.js. logic/spell.js (D182) is a doorway to this module.

// ---------- Notes ----------
var LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
var MAJOR = [0, 2, 4, 5, 7, 9, 11]; // semitones of the natural letters above C, and of the major scale above its root
var SOLFA = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si']; // fixed Dó: C is always Dó (D194 a)
var ACC_VALUE = { 'bbb': -3, 'bb': -2, 'b': -1, '': 0, '#': 1, 'x': 2 };
var ACC_NAME = { '-3': 'bbb', '-2': 'bb', '-1': 'b', '0': '', '1': '#', '2': 'x' };
var ACC_SIGN = { 'bbb': '♭𝄫', 'bb': '𝄫', 'b': '♭', '': '', '#': '♯', 'x': '𝄪' };

function mod(n, m){ return ((n % m) + m) % m; }
// "Bb" → { li: 6, acc: -1 }; null for anything that is not a note name.
function parse(name){
  var m = /^([A-G])(bbb|bb|b|#|x)?$/.exec(name);
  return m ? { li: LETTERS.indexOf(m[1]), acc: ACC_VALUE[m[2] || ''] } : null;
}
function need(name){
  var n = parse(name);
  if(!n) throw new Error('music: unknown note ' + name);
  return n;
}
function write(li, acc){
  var a = ACC_NAME[String(acc)];
  if(a === undefined) throw new Error('music: no spelling with ' + acc + ' accidentals');
  return LETTERS[li] + a;
}
// 0–11, C = 0.
export function pitchClass(name){ var n = need(name); return mod(MAJOR[n.li] + n.acc, 12); }

// A note name as shown on screen: ♯ ♭ 𝄪 𝄫. Anything that is not a note name comes back unchanged.
export function noteText(name){
  var n = parse(name);
  return n ? LETTERS[n.li] + ACC_SIGN[ACC_NAME[n.acc]] : name;
}
// The same note as letters (default) or as fixed-Dó solfège: noteName('F#', 'solfa') = "Fá♯".
export function noteName(name, system){
  var n = need(name);
  return (system === 'solfa' ? SOLFA : LETTERS)[n.li] + ACC_SIGN[ACC_NAME[n.acc]];
}

// ---------- Degrees and intervals ----------
// "b3" → { steps: 2, acc: -1 }: letter steps above the root, and the difference from the major scale's degree.
function parseDegree(degree){
  var m = /^(bbb|bb|b|#|x)?([1-8])$/.exec(degree);
  if(!m) throw new Error('music: unknown degree ' + degree);
  return { steps: +m[2] - 1, acc: ACC_VALUE[m[1] || ''] };
}
// The note of `degree` above `root`, one letter per degree (strict spelling).
export function spellDegree(root, degree){
  var r = need(root), d = parseDegree(degree), li = (r.li + d.steps) % 7;
  // Semitones the natural letter lies above the root's natural letter, against what the degree asks for.
  var natural = MAJOR[li] - MAJOR[r.li] + (r.li + d.steps >= 7 ? 12 : 0);
  var wanted = MAJOR[d.steps % 7] + (d.steps === 7 ? 12 : 0) + d.acc;
  return write(li, r.acc + wanted - natural);
}

var ORDINAL = ['unison', '2nd', '3rd', '4th', '5th', '6th', '7th', 'octave'];
var PERFECT = { 0: true, 3: true, 4: true, 7: true };
var QUALITY_NAME = { P: 'perfect', M: 'major', m: 'minor', A: 'augmented', d: 'diminished', AA: 'doubly augmented', dd: 'doubly diminished' };
var QUALITY_INVERTED = { P: 'P', M: 'm', m: 'M', A: 'd', d: 'A', AA: 'dd', dd: 'AA' };
function interval(steps, acc){
  var q = PERFECT[steps]
    ? { '-2': 'dd', '-1': 'd', '0': 'P', '1': 'A', '2': 'AA' }[acc]
    : { '-3': 'dd', '-2': 'd', '-1': 'm', '0': 'M', '1': 'A', '2': 'AA' }[acc];
  if(!q) throw new Error('music: no interval name');
  return {
    steps: steps, semitones: (steps === 7 ? 12 : MAJOR[steps]) + acc,
    name: QUALITY_NAME[q] + ' ' + ORDINAL[steps], short: q + (steps + 1),
    inversion: QUALITY_INVERTED[q] + (8 - steps)
  };
}
// The interval of a degree above the root: intervalOfDegree('b3') = minor 3rd, m3, 3 semitones, inversion M6.
export function intervalOfDegree(degree){ var d = parseDegree(degree); return interval(d.steps, d.acc); }
// The interval from one written note up to the next one above it (C–F♯ = A4, C–G♭ = d5).
export function intervalBetween(low, high){
  var a = need(low), b = need(high), steps = mod(b.li - a.li, 7);
  var natural = MAJOR[b.li] - MAJOR[a.li] + (b.li < a.li ? 12 : 0);
  var acc = natural + b.acc - a.acc - MAJOR[steps];
  if(steps === 0 && acc < 0) steps = 7; // B up to B♭ is a diminished octave, not a "diminished unison"
  return interval(steps, acc);
}

// ---------- Scales (D46; groups, names and formulas of the approved picker, D195 point 2) ----------
export const SCALE_GROUPS = ['Everyday', 'Pentatonic & Blues', 'Greek Modes', 'Modes of Harmonic Minor', 'Modes of Melodic Minor', 'Symmetric'];
// family + mode: the seven-note scale it is a mode of, and its place there (0 = the scale itself).
// colour: the mode's colour note (D196 point 11); null where chords are read by function, and for Altered.
function scale(id, name, group, formula, family, mode, colour){
  return { id: id, name: name, group: SCALE_GROUPS[group], formula: formula.split(' '), family: family || null, mode: mode || 0, colour: colour || null };
}
export const SCALES = [
  scale('major', 'Major', 0, '1 2 3 4 5 6 7', 'major', 0),
  scale('natural-minor', 'Natural Minor', 0, '1 2 b3 4 5 b6 b7', 'major', 5),
  scale('major-pentatonic', 'Major Pentatonic', 1, '1 2 3 5 6'),
  scale('minor-pentatonic', 'Minor Pentatonic', 1, '1 b3 4 5 b7'),
  scale('blues', 'Blues', 1, '1 b3 4 b5 5 b7'),
  scale('ionian', 'Ionian', 2, '1 2 3 4 5 6 7', 'major', 0),
  scale('dorian', 'Dorian', 2, '1 2 b3 4 5 6 b7', 'major', 1, '6'),
  scale('phrygian', 'Phrygian', 2, '1 b2 b3 4 5 b6 b7', 'major', 2, 'b2'),
  scale('lydian', 'Lydian', 2, '1 2 3 #4 5 6 7', 'major', 3, '#4'),
  scale('mixolydian', 'Mixolydian', 2, '1 2 3 4 5 6 b7', 'major', 4, 'b7'),
  scale('aeolian', 'Aeolian', 2, '1 2 b3 4 5 b6 b7', 'major', 5),
  scale('locrian', 'Locrian', 2, '1 b2 b3 4 b5 b6 b7', 'major', 6, 'b5'),
  scale('harmonic-minor', 'Harmonic Minor', 3, '1 2 b3 4 5 b6 7', 'harmonic-minor', 0),
  scale('locrian-nat6', 'Locrian ♮6', 3, '1 b2 b3 4 b5 6 b7', 'harmonic-minor', 1, '6'),
  scale('ionian-sharp5', 'Ionian ♯5', 3, '1 2 3 4 #5 6 7', 'harmonic-minor', 2, '#5'),
  scale('dorian-sharp4', 'Dorian ♯4', 3, '1 2 b3 #4 5 6 b7', 'harmonic-minor', 3, '#4'),
  scale('phrygian-dominant', 'Phrygian Dominant', 3, '1 b2 3 4 5 b6 b7', 'harmonic-minor', 4, '3'),
  scale('lydian-sharp2', 'Lydian ♯2', 3, '1 #2 3 #4 5 6 7', 'harmonic-minor', 5, '#2'),
  scale('ultralocrian', 'Ultralocrian', 3, '1 b2 b3 b4 b5 b6 bb7', 'harmonic-minor', 6, 'bb7'),
  scale('melodic-minor', 'Melodic Minor', 4, '1 2 b3 4 5 6 7', 'melodic-minor', 0),
  scale('dorian-flat2', 'Dorian ♭2', 4, '1 b2 b3 4 5 6 b7', 'melodic-minor', 1, 'b2'),
  scale('lydian-augmented', 'Lydian Augmented', 4, '1 2 3 #4 #5 6 7', 'melodic-minor', 2, '#5'),
  scale('lydian-dominant', 'Lydian Dominant', 4, '1 2 3 #4 5 6 b7', 'melodic-minor', 3, '#4'),
  scale('mixolydian-flat6', 'Mixolydian ♭6', 4, '1 2 3 4 5 b6 b7', 'melodic-minor', 4, 'b6'),
  scale('locrian-nat2', 'Locrian ♮2', 4, '1 2 b3 4 b5 b6 b7', 'melodic-minor', 5, '2'),
  scale('altered', 'Altered', 4, '1 b2 b3 b4 b5 b6 b7', 'melodic-minor', 6),
  scale('whole-tone', 'Whole Tone', 5, '1 2 3 #4 #5 b7'),
  scale('half-whole', 'Diminished (Half–Whole)', 5, '1 b2 #2 3 #4 5 6 b7'),
  scale('whole-half', 'Diminished (Whole–Half)', 5, '1 2 b3 4 b5 b6 6 7')
];
var SYMMETRIC = SCALE_GROUPS[5];
export function getScale(id){
  var s = SCALES.find(function(x){ return x.id === id; });
  if(!s) throw new Error('music: unknown scale ' + id);
  return s;
}
// A double sign written as the plain note (C𝄪 → D); single signs stay (D196 point 6).
function simplify(name){
  var n = parse(name);
  if(Math.abs(n.acc) < 2) return name;
  var up = n.acc > 0, li = mod(n.li + (up ? 1 : -1), 7);
  return write(li, mod(pitchClass(name) - MAJOR[li] + 6, 12) - 6);
}
// The scale's notes: [{ degree, note }]. Intervals always come from the degree, never from a simplified letter.
export function scaleNotes(root, id){
  var s = getScale(id);
  return s.formula.map(function(d){
    var note = spellDegree(root, d);
    return { degree: d, note: s.group === SYMMETRIC ? simplify(note) : note };
  });
}
// Semitones from each note to the next, up to the octave: major = 2 2 1 2 2 2 1.
export function scaleSteps(id){
  var semis = getScale(id).formula.map(function(d){ return intervalOfDegree(d).semitones; });
  return semis.map(function(n, i){ return (i + 1 < semis.length ? semis[i + 1] : 12) - n; });
}

// ---------- Keys ----------
// The root names on offer. C♭ is reached from the circle of fifths only (D196 point 4).
export const ROOTS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
export const CIRCLE_ONLY_ROOTS = ['Cb'];
var SHARPS = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'], FLATS = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb'];
var LINE = { F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5 }; // fifths from C: + sharps, − flats
function fifths(note){ var n = need(note); return LINE[LETTERS[n.li]] + 7 * n.acc; }

// The scale this one is a mode of ({ root, scale }), or null for a scale that is not a mode of another.
export function parentKey(root, id){
  var s = getScale(id);
  if(!s.family || s.mode === 0) return null;
  return { root: scaleNotes(root, id)[7 - s.mode].note, scale: s.family };
}
// The major key whose signature is shown (D196 point 7); null for the symmetric scales.
function signatureMajor(root, id){
  var s = getScale(id);
  if(s.group === SYMMETRIC) return null;
  if(id === 'major-pentatonic') return root;
  if(!s.family) return spellDegree(root, 'b3'); // minor pentatonic, blues
  var parent = parentKey(root, id), tonic = parent ? parent.root : root;
  return s.family === 'major' ? tonic : spellDegree(tonic, 'b3');
}
// { count, sign: '#' | 'b' | '', notes, standard }. More than 7 signs: standard false, no notes. Symmetric: null.
export function keySignature(root, id){
  var major = signatureMajor(root, id);
  if(major === null) return null;
  var f = fifths(major), n = Math.abs(f);
  return { count: n, sign: f > 0 ? '#' : f < 0 ? 'b' : '', notes: n > 7 ? [] : (f > 0 ? SHARPS : FLATS).slice(0, n), standard: n <= 7 };
}
// For a key that needs more than 7 signs, the same scale on the practical root ("Ab" for G♯ major); otherwise null.
export function practicalRoot(root, id){
  var sig = keySignature(root, id);
  if(!sig || sig.standard) return null;
  return ROOTS.find(function(r){
    return r !== root && pitchClass(r) === pitchClass(root) && keySignature(r, id).standard;
  }) || null;
}
// The name to use for a root that is not on offer (E♯, B♯, F𝄪, B𝄫…): the listed root with the same sound, with a standard
// signature where there is one. E♯ Locrian (from F♯ major) opens as F Locrian. A listed root comes back unchanged.
export function listedRoot(root, id){
  var all = ROOTS.concat(CIRCLE_ONLY_ROOTS);
  if(all.indexOf(root) >= 0) return root;
  var same = ROOTS.filter(function(r){ return pitchClass(r) === pitchClass(root); });
  return same.find(function(r){ var sig = keySignature(r, id); return !sig || sig.standard; }) || same[0];
}
// A related key keeps its strict name; `practical` is the root to show first when that key does not exist.
function related(root, id, sameNotes){
  return { root: root, scale: id, sameNotes: sameNotes, practical: practicalRoot(root, id) };
}
// Relative: same notes. For harmonic and melodic minor only the signature is shared (sameNotes false). Null if none.
export function relativeKey(root, id){
  var s = getScale(id);
  if(id === 'major-pentatonic') return related(spellDegree(root, '6'), 'minor-pentatonic', true);
  if(id === 'minor-pentatonic') return related(spellDegree(root, 'b3'), 'major-pentatonic', true);
  if(!s.family) return null;
  var parent = parentKey(root, id);
  if(parent) return related(parent.root, parent.scale, true);
  if(s.family === 'major') return related(spellDegree(root, '6'), 'natural-minor', true);
  return related(spellDegree(root, 'b3'), 'major', false);
}
// Parallel: same root, the other of major / minor. Null for scales without one.
export function parallelKey(root, id){
  var s = getScale(id);
  if(id === 'major-pentatonic') return related(root, 'minor-pentatonic', false);
  if(id === 'minor-pentatonic') return related(root, 'major-pentatonic', false);
  if(!s.family || (s.family !== 'major' && s.mode !== 0)) return null;
  var minorSide = s.formula[2] === 'b3', modal = s.colour !== null;
  // Major and minor point at each other; a coloured mode points at the plain key of its own side.
  return related(root, minorSide === modal ? 'natural-minor' : 'major', false);
}
// The seven modes that share these notes, from the parent scale up ({ root, scale }); [] for other scales.
export function modesOfSameNotes(root, id){
  var s = getScale(id);
  if(!s.family) return [];
  var parent = parentKey(root, id) || { root: root }, notes = scaleNotes(parent.root, s.family);
  var modes = SCALES.filter(function(x){ return x.family === s.family && x.id !== 'major' && x.id !== 'natural-minor'; });
  return notes.map(function(n, i){
    return { root: n.note, scale: modes.find(function(m){ return m.mode === i; }).id };
  });
}

// The circle of fifths, clockwise from C. Each slot is a major key and its true relative minor (same signature);
// three slots have a second pair of names (D196 point 5).
export const CIRCLE = [
  { major: 'C', minor: 'A' }, { major: 'G', minor: 'E' }, { major: 'D', minor: 'B' }, { major: 'A', minor: 'F#' },
  { major: 'E', minor: 'C#' }, { major: 'B', minor: 'G#', other: { major: 'Cb', minor: 'Ab' } },
  { major: 'Gb', minor: 'Eb', other: { major: 'F#', minor: 'D#' } },
  { major: 'Db', minor: 'Bb', other: { major: 'C#', minor: 'A#' } },
  { major: 'Ab', minor: 'F' }, { major: 'Eb', minor: 'C' }, { major: 'Bb', minor: 'G' }, { major: 'F', minor: 'D' }
];
// The circle for a chosen scale: its 12 slots as they should be written ({ major, minor, other }, with the chosen
// spelling first) and `index`, the slot that lights up (a mode lights its parent key); index null for symmetric scales.
export function circleFor(root, id){
  var major = signatureMajor(root, id), index = major === null ? null : mod(fifths(major), 12);
  return {
    index: index,
    slots: CIRCLE.map(function(s, i){
      var o = s.other || null;
      return i === index && o && o.major === major
        ? { major: o.major, minor: o.minor, other: { major: s.major, minor: s.minor } }
        : { major: s.major, minor: s.minor, other: o };
    })
  };
}
// Which keys the circle lights for a chosen scale (D197 point 4): { slots, lit, relative, neighbours, rootMark }.
// A key on the circle is { ring: 'maj' | 'min', i: slot }. A major or minor key lights itself, its relative and its two
// neighbours. A mode lights its parent key and marks its own root, when its home chord is major or minor (Locrian: null).
export function isMode(id){ return parentKey('C', id) !== null && id !== 'natural-minor' && id !== 'aeolian'; }
// A slot takes its second pair of names when that is how the key needs it written (beside F♯ major, C♯ and not D♭).
function writeSlot(slots, i, side, name){
  var s = slots[i];
  if(s.other && s.other[side] === name) slots[i] = { major: s.other.major, minor: s.other.minor, other: { major: s.major, minor: s.minor } };
}
export function circleMarks(root, id){
  var circle = circleFor(root, id), slots = circle.slots, i = circle.index;
  var out = { slots: slots, lit: null, relative: null, neighbours: [], rootMark: null };
  if(i === null) return out;
  if(!isMode(id)){
    var ring = getScale(id).formula.indexOf('b3') >= 0 ? 'min' : 'maj';
    out.lit = { ring: ring, i: i };
    out.relative = { ring: ring === 'min' ? 'maj' : 'min', i: i };
    out.neighbours = [{ ring: ring, i: mod(i - 1, 12) }, { ring: ring, i: mod(i + 1, 12) }];
    ['4', '5'].forEach(function(d, k){ writeSlot(slots, out.neighbours[k].i, ring === 'min' ? 'minor' : 'major', spellDegree(root, d)); });
    return out;
  }
  out.lit = { ring: getScale(id).family === 'major' ? 'maj' : 'min', i: i };
  var home = stacked(scaleNotes(root, id), 0, 3).type;
  if(home !== 'maj' && home !== 'min') return out;
  var at = mod(fifths(home === 'maj' ? root : spellDegree(root, 'b3')), 12);
  if(at !== i) writeSlot(slots, at, home === 'maj' ? 'major' : 'minor', root); // D♯ Phrygian marks D♯ minor
  out.rootMark = { ring: home, i: at };
  return out;
}

// ---------- Chords of the key ----------
// suffix: chord symbol after the root; numeral: what follows the Roman numeral; lower: lower-case numeral.
export const CHORD_TYPES = {
  'maj': { name: 'major', formula: ['1', '3', '5'], suffix: '', numeral: '', lower: false },
  'min': { name: 'minor', formula: ['1', 'b3', '5'], suffix: 'm', numeral: '', lower: true },
  'dim': { name: 'diminished', formula: ['1', 'b3', 'b5'], suffix: '°', numeral: '°', lower: true },
  'aug': { name: 'augmented', formula: ['1', '3', '#5'], suffix: '+', numeral: '+', lower: false },
  'maj7': { name: 'major 7', formula: ['1', '3', '5', '7'], suffix: 'maj7', numeral: 'maj7', lower: false },
  '7': { name: 'dominant 7', formula: ['1', '3', '5', 'b7'], suffix: '7', numeral: '7', lower: false },
  'm7': { name: 'minor 7', formula: ['1', 'b3', '5', 'b7'], suffix: 'm7', numeral: '7', lower: true },
  'm7b5': { name: 'half-diminished', formula: ['1', 'b3', 'b5', 'b7'], suffix: 'm7b5', numeral: 'ø7', lower: true },
  'dim7': { name: 'diminished 7', formula: ['1', 'b3', 'b5', 'bb7'], suffix: '°7', numeral: '°7', lower: true },
  'mmaj7': { name: 'minor-major 7', formula: ['1', 'b3', '5', '7'], suffix: 'm(maj7)', numeral: '(maj7)', lower: true },
  'augmaj7': { name: 'augmented major 7', formula: ['1', '3', '#5', '7'], suffix: '+maj7', numeral: '+maj7', lower: false },
  '7#5': { name: 'dominant 7 ♯5', formula: ['1', '3', '#5', 'b7'], suffix: '7#5', numeral: '7♯5', lower: false },
  '7b5': { name: 'dominant 7 ♭5', formula: ['1', '3', 'b5', 'b7'], suffix: '7b5', numeral: '7♭5', lower: false }
};
export function chordNotes(root, type){
  var t = CHORD_TYPES[type];
  if(!t) throw new Error('music: unknown chord type ' + type);
  return t.formula.map(function(d){ return spellDegree(root, d); });
}
// "Bbm7b5" for the screen: B♭m7♭5. "bIII+maj7" for the screen: ♭III+maj7.
export function chordText(root, type){ return noteText(root) + CHORD_TYPES[type].suffix.replace('b5', '♭5').replace('#5', '♯5'); }
export function numeralText(numeral){
  return numeral.replace(/^(bbb|bb|b|#|x)/, function(a){ return ACC_SIGN[a]; });
}

var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
// The chord built in thirds on step `i` of the scale. Every seven-note scale here gives only the types above.
function stacked(notes, i, size){
  var members = [];
  for(var k = 0; k < size; k++) members.push(notes[(i + 2 * k) % 7]);
  var from = members.map(function(m){ return intervalBetween(members[0].note, m.note).short; }).join(' ');
  var type = Object.keys(CHORD_TYPES).find(function(id){
    return CHORD_TYPES[id].formula.map(function(d){ return intervalOfDegree(d).short; }).join(' ') === from;
  });
  if(!type) throw new Error('music: no chord type for ' + from);
  var t = CHORD_TYPES[type], d = parseDegree(notes[i].degree), roman = ROMAN[d.steps];
  return {
    root: members[0].note, type: type, notes: members.map(function(m){ return m.note; }),
    degrees: members.map(function(m){ return m.degree; }), // the chord's notes as degrees of the scale
    numeral: ACC_NAME[d.acc] + (t.lower ? roman.toLowerCase() : roman) + t.numeral
  };
}
// Function: T tonic, PD predominant, D dominant. A second entry marks a debatable one ("*") and says why, in the words
// the reader sees (checked by the Content verifier, D198 point 12).
var FLAT6 = 'Shares two notes with iv and two with i, so it works as a predominant or stands in for the tonic.';
var AUG3 = 'Shares two notes with i and two with V. It holds the leading tone, so it often acts like a dominant.';
var FUNCTIONS = {
  'major': [['T'], ['PD'], ['T', 'Shares two notes with I, so it can stand in for it. It also shares two notes with V.'], ['PD'], ['D'],
    ['T', 'Shares two notes with I, so it can stand in for it. It often leads on to ii or IV as a predominant.'], ['D']],
  'natural-minor': [['T'], ['PD'], ['T', 'Shares two notes with i. It is also the home chord of the relative major.'], ['PD'],
    ['D', "Sits in the dominant's place, but its pull is weak: it has no leading tone. V from harmonic minor pulls harder."], ['PD', FLAT6],
    ['D', 'Leads to i with a softer pull, because it has no leading tone. It can also come before V, or act as V of ♭III.']],
  'harmonic-minor': [['T'], ['PD'], ['D', AUG3], ['PD'], ['D'], ['PD', FLAT6], ['D']],
  'melodic-minor': [['T'], ['PD'], ['D', AUG3], ['PD'], ['D'],
    ['T', 'Shares two notes with i and two with IV, so it can stand in for either. It is diminished, so it sounds unstable.'], ['D']]
};
FUNCTIONS.ionian = FUNCTIONS.major;
FUNCTIONS.aeolian = FUNCTIONS['natural-minor'];
// The seven chords of a seven-note scale: [{ degree, triad, seventh, function, why, colour }]; [] for others.
// Major and minor keys carry a function. Modes carry `colour` instead: whether the triad / the seventh holds the
// mode's colour note (D195 point 7); null when the scale has none.
export function chordsOfKey(root, id){
  var s = getScale(id);
  if(!s.family) return [];
  var notes = scaleNotes(root, id), fn = FUNCTIONS[id];
  return notes.map(function(n, i){
    var triad = stacked(notes, i, 3), seventh = stacked(notes, i, 4);
    return {
      degree: n.degree, triad: triad, seventh: seventh,
      function: fn ? fn[i][0] : null, why: fn && fn[i][1] || null,
      colour: s.colour ? { triad: triad.degrees.indexOf(s.colour) >= 0, seventh: seventh.degrees.indexOf(s.colour) >= 0 } : null
    };
  });
}
// What a natural-minor key borrows from harmonic minor: V / V7 and vii° / vii°7.
export function borrowedChords(root){
  var all = chordsOfKey(root, 'harmonic-minor');
  return [all[4], all[6]];
}
// The five- and six-note scales have no chords of their own: they use the ones of the major or minor key on the same root.
export function chordScale(id){
  return id === 'major-pentatonic' ? 'major' : id === 'minor-pentatonic' || id === 'blues' ? 'natural-minor' : id;
}
// Are all of a chord's notes in the scale?
export function fitsScale(notes, root, id){
  var own = scaleNotes(root, id).map(function(n){ return pitchClass(n.note); });
  return notes.every(function(n){ return own.indexOf(pitchClass(n)) >= 0; });
}
// Every triad (size 3) or seventh (size 4) a symmetric scale contains, by root: [{ root, type, notes, degrees }]. The notes
// keep the scale's own names, so a chord is not always written in thirds (D+ in D Whole Tone: D F♯ B♭).
export function chordsInside(root, id, size){
  var scale = scaleNotes(root, id), out = [];
  scale.forEach(function(from){
    Object.keys(CHORD_TYPES).forEach(function(type){
      var formula = CHORD_TYPES[type].formula;
      if(formula.length !== size) return;
      var found = formula.map(function(d){
        var pc = mod(pitchClass(from.note) + intervalOfDegree(d).semitones, 12);
        return scale.find(function(n){ return pitchClass(n.note) === pc; });
      });
      if(found.every(Boolean)) out.push({ root: from.note, type: type, notes: found.map(function(n){ return n.note; }), degrees: found.map(function(n){ return n.degree; }) });
    });
  });
  return out;
}

// ---------- The neck (slice 5.2, D197) ----------
// Strings are numbered as guitarists do: 1 = high E, 6 = the low string. Lists run from the low string up.
// pitch: MIDI number of the open string (middle C = 60).
export const TUNINGS = {
  'standard': { name: 'Standard', open: ['E', 'A', 'D', 'G', 'B', 'E'], pitch: [40, 45, 50, 55, 59, 64] },
  'drop-d': { name: 'Drop D', open: ['D', 'A', 'D', 'G', 'B', 'E'], pitch: [38, 45, 50, 55, 59, 64] }
};
export const LAST_FRET = 24;
export function getTuning(id){
  if(!Object.prototype.hasOwnProperty.call(TUNINGS, id)) throw new Error('music: unknown tuning ' + id);
  return TUNINGS[id];
}
export function pitchAt(tuning, string, fret){ return getTuning(tuning).pitch[6 - string] + fret; }
// Every place where these notes ([{ degree, note }]) fall between two frets: [{ string, fret, degree, note }].
// The note keeps the name it was given, so the neck always spells as the scale or chord does.
export function onNeck(notes, tuning, from, to){
  var byPitch = {}, out = [];
  notes.forEach(function(n){ byPitch[pitchClass(n.note)] = n; });
  for(var string = 6; string >= 1; string--){
    for(var fret = from; fret <= to; fret++){
      var n = byPitch[mod(pitchAt(tuning, string, fret), 12)];
      if(n) out.push({ string: string, fret: fret, degree: n.degree, note: n.note });
    }
  }
  return out;
}
// The notes of a chord shape. frets: low string to high, null = not played. Same order back: null or
// { string, fret, degree, note, bass } (bass: the lowest-sounding note). A fret outside the chord is refused.
export function shapeNotes(root, type, frets, tuning){
  var names = chordNotes(root, type), formula = CHORD_TYPES[type].formula, lowest = null;
  var out = frets.map(function(fret, k){
    if(fret === null) return null;
    var string = 6 - k, pitch = pitchAt(tuning, string, fret);
    var at = names.findIndex(function(n){ return pitchClass(n) === mod(pitch, 12); });
    if(at < 0) throw new Error('music: string ' + string + ', fret ' + fret + ' is not in ' + root + ' ' + type);
    if(lowest === null || pitch < lowest.pitch) lowest = { string: string, pitch: pitch };
    return { string: string, fret: fret, degree: formula[at], note: names[at], bass: false };
  });
  out.forEach(function(n){ if(n) n.bass = n.string === lowest.string; });
  return out;
}
// Every close shape of a chord on neighbouring strings, from `low` (the lowest string) up: its notes as near each other as
// possible, one per string, in every inversion, up to the last fret. [{ frets (low string to high, null = not played),
// inversion (0 = root position), wide }], from the nut up. wide: the fretting hand has to span 5 or more frets.
// Slice 5.3 needs triads only; the voicing engine (5.5) takes this over (D198 point 7).
export function closeShapes(root, type, low, tuning){
  var pcs = CHORD_TYPES[type].formula.map(function(d){ return mod(pitchClass(root) + intervalOfDegree(d).semitones, 12); }), size = pcs.length, out = [];
  if(low < size) return out;
  for(var fret = 0; fret <= LAST_FRET; fret++){
    var pitch = pitchAt(tuning, low, fret), inversion = pcs.indexOf(mod(pitch, 12));
    if(inversion < 0) continue;
    var frets = [null, null, null, null, null, null], ok = true;
    frets[6 - low] = fret;
    for(var k = 1; k < size; k++){
      pitch += mod(pcs[(inversion + k) % size] - pitch, 12);
      var f = pitch - pitchAt(tuning, low - k, 0);
      if(f < 0 || f > LAST_FRET) ok = false;
      frets[6 - low + k] = f;
    }
    if(!ok) continue;
    var held = frets.filter(function(x){ return x; }); // an open string needs no finger
    out.push({ frets: frets, inversion: inversion, wide: held.length > 1 && Math.max.apply(null, held) - Math.min.apply(null, held) >= 5 });
  }
  return out;
}

// ---------- Positions (slice 5.4, D199): CAGED, 3NPS and 4NPS ----------
export const SYSTEMS = { 'caged': 'CAGED', '3nps': '3NPS', '4nps': '4NPS' };
// The systems that suit a scale (D199 point 1).
export function systemsFor(id){
  var s = getScale(id);
  if(s.group === SYMMETRIC) return s.formula.length === 6 ? ['3nps'] : ['3nps', '4nps'];
  return s.family ? ['caged', '3nps', '4nps'] : ['caged', '3nps'];
}
// The five CAGED shapes in the order they climb the neck, and the strings each one has its root on.
var SHAPES = ['E', 'D', 'C', 'A', 'G'], ROOT_STRINGS = { E: '641', D: '42', C: '52', A: '53', G: '631' };
// Where each shape's five frets start, counted from the root's fret on the low string (Standard).
var CAGED = {
  'major': [-1, 1, 4, 6, 8], 'harmonic-minor': [0, 2, 4, 7, 9], 'melodic-minor': [-2, 2, 4, 6, 8],
  'minor-pentatonic': [0, 2, 4, 7, 9], 'blues': [0, 2, 4, 7, 9]
};
var STRING_STEPS = [0, 5, 10, 15, 19, 24]; // semitones of each open string above the low one, Standard
// The scale's notes as semitones above its root.
function semitonesOf(id){ return getScale(id).formula.map(function(d){ return mod(intervalOfDegree(d).semitones, 12); }); }
// Frets between the first and the last fretted note of a string. An open string needs no finger.
function reach(frets){ var held = frets.filter(function(f){ return f > 0; }); return held.length ? held[held.length - 1] - held[0] : 0; }
// Every note of a scale in the five frets from `low`, once: [frets of each string], low string first.
function fiveFrets(semitones, rootFret, low){
  var rows = STRING_STEPS.map(function(up){
    return [0, 1, 2, 3, 4].map(function(i){ return low + i; }).filter(function(f){ return semitones.indexOf(mod(up + f - rootFret, 12)) >= 0; });
  });
  if(rows[3].indexOf(low + 4) < 0) return rows;
  // The last fret of the G string sounds the same as the first of the B string: one of the two goes (D199 point 3).
  var onG = rows.slice(), onB = rows.slice();
  onG[4] = rows[4].slice(1); onB[3] = rows[3].slice(0, -1);
  if(low === 0) return onB;
  var cost = function(r){
    return [r.filter(function(x){ return x.length > 3; }).length, r.filter(function(x){ return reach(x) > 3; }).length, reach(r[3]) + reach(r[4])];
  };
  var g = cost(onG), b = cost(onB), i = [0, 1, 2].find(function(k){ return g[k] !== b[k]; });
  return i !== undefined && b[i] < g[i] ? onB : onG;
}
// The scale whose five positions this one uses, and the fret of its root when this root is at fret 0.
function cagedParent(id){
  var s = getScale(id);
  if(id === 'major-pentatonic') return { id: 'minor-pentatonic', up: 9 };
  return s.family ? { id: s.family, up: mod(-semitonesOf(s.family)[s.mode], 12) } : { id: id, up: 0 };
}
// How far the letters turn for a mode: each shape named by the strings its own root falls on. In a few modes one root lies
// between two shapes; the turn with the most matches is taken, so the five letters always stay in order.
function shapeTurn(id){
  var parent = cagedParent(id), semitones = semitonesOf(parent.id), best = { turn: 0, hits: -1 };
  var strings = CAGED[parent.id].map(function(from){
    return fiveFrets(semitones, 12 + parent.up, 12 + parent.up + from).map(function(frets, k){
      return frets.some(function(f){ return mod(STRING_STEPS[k] + f, 12) === 0; }) ? 6 - k : '';
    }).join('');
  });
  SHAPES.forEach(function(x, turn){
    var hits = strings.filter(function(on, i){ return ROOT_STRINGS[SHAPES[(i + turn) % 5]] === on; }).length;
    if(hits > best.hits) best = { turn: turn, hits: hits };
  });
  return best.turn;
}
function cagedRows(root, id){
  var parent = cagedParent(id), semitones = semitonesOf(parent.id), turn = shapeTurn(id);
  var rootFret = mod(pitchClass(root) - pitchClass('E') + parent.up, 12), all = [];
  [-24, -12, 0, 12, 24].forEach(function(octave){
    CAGED[parent.id].forEach(function(from, i){ all.push({ name: SHAPES[(i + turn) % 5], from: rootFret + octave + from }); });
  });
  var first = all.findIndex(function(p){ return p.from >= 0; }), out = all.slice(first);
  if(out[0].from > 0){
    // The position that would start below the nut, from fret 0, when it has at least two open strings.
    var rows = fiveFrets(semitones, rootFret, 0);
    if(rows.filter(function(r){ return r[0] === 0; }).length > 1) out.unshift({ name: all[first - 1].name, from: 0 });
  }
  return out.map(function(p){ return { name: p.name, rows: fiveFrets(semitones, rootFret, p.from), nut: p.from === 0 }; });
}
// `per` notes on each string in scale order, from every scale note on the low string.
function npsRows(root, id, per, drop){
  var formula = getScale(id).formula, semitones = semitonesOf(id), size = semitones.length, rootFret = mod(pitchClass(root) - pitchClass('E'), 12), out = [];
  formula.forEach(function(degree, start){
    var whole = false, first = null;
    [-24, -12, 0, 12, 24].forEach(function(octave){
      var k = start, rows = STRING_STEPS.map(function(up, i){
        var frets = [];
        for(var n = 0; n < per; n++, k++) frets.push(semitones[k % size] + 12 * Math.floor(k / size) - up + rootFret + octave + (drop && i === 0 ? 2 : 0));
        return frets;
      });
      var all = [].concat.apply([], rows), p = { name: degree, rows: rows, cut: 0 };
      if(Math.min.apply(null, all) < 0) return;
      if(!first) first = p;
      if(Math.max.apply(null, all) <= LAST_FRET){ whole = true; out.push(p); }
    });
    if(whole || !first) return;
    first.rows = first.rows.map(function(r){ return r.filter(function(f){ return f <= LAST_FRET; }); });
    first.cut = 6 * per - [].concat.apply([], first.rows).length;
    out.push(first);
  });
  return out.sort(function(a, b){ return a.rows[0][0] - b.rows[0][0]; });
}
// Every position of a scale, from the nut to fret 24: [{ name, rows, low, high, wide, cut }].
// name: the CAGED shape, or the degree the position starts on. rows: the frets of each string, low string first.
// wide: a string asks for a wide stretch. cut: how many notes lie past fret 24 and are left out.
export function positions(root, id, system, tuning){
  if(systemsFor(id).indexOf(system) < 0) throw new Error('music: no ' + system + ' for ' + id);
  var drop = getTuning(tuning).pitch[0] === TUNINGS.standard.pitch[0] - 2, own = scaleNotes(root, id).map(function(n){ return pitchClass(n.note); });
  var list = system === 'caged' ? cagedRows(root, id) : npsRows(root, id, +system[0], drop);
  if(drop && system === 'caged') list.forEach(function(p){
    // The same notes two frets higher; at the nut also the open low string and fret 1.
    p.rows[0] = p.rows[0].map(function(f){ return f + 2; });
    if(p.nut) p.rows[0] = [0, 1].filter(function(f){ return own.indexOf(mod(pitchAt(tuning, 6, f), 12)) >= 0; }).concat(p.rows[0]);
  });
  return list.map(function(p){
    var all = [].concat.apply([], p.rows);
    return {
      name: p.name, rows: p.rows, low: Math.min.apply(null, all), high: Math.max.apply(null, all), cut: p.cut || 0,
      wide: system !== '4nps' && (system === '3nps' && !getScale(id).family && getScale(id).group !== SYMMETRIC || p.rows.some(function(r){
        var held = r.filter(function(f){ return f > 0; });
        return reach(r) >= 5 || reach(r) === 4 && held[0] <= 2;
      }))
    };
  }).filter(function(p){ return p.high <= LAST_FRET; });
}
