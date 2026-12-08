// Note spelling (slice 4.10aa, D182, AUDIT-4.10 point 101).
// Writes a degree, relative to a root, as a note name with one letter per degree (strict spelling), so a key can
// need E♯ / B♯, C♭ / F♭ and, where theory requires, the double signs 𝄪 / 𝄫 (G♯ minor's 7 is F𝄪).
// Its own module, with tests written blind by the music-theory verifier (tests/rule-notes.spec.js), so the Phase 5
// music engine can take it over or call it; any replacement must pass the same tests. Pure functions, no state.

var LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
var NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
var ACC_SHIFT = { '': 0, '#': 1, 'x': 2, 'b': -1, 'bb': -2 };
// Degree → [letter steps above the root, semitones above the root].
var DEGREES = {
  '1': [0, 0], 'b2': [1, 1], '2': [1, 2], 'b3': [2, 3], '3': [2, 4], '4': [3, 5], '#4': [3, 6],
  'b5': [4, 6], '5': [4, 7], 'b6': [5, 8], '6': [5, 9], 'b7': [6, 10], '7': [6, 11]
};
var ACC_NAME = { '-2': 'bb', '-1': 'b', '0': '', '1': '#', '2': 'x' };

// Parses "C", "C#", "Bb", "Fx", "Bbb"; returns null for anything else.
function parse(name){
  var m = /^([A-G])(#|x|bb|b)?$/.exec(name);
  return m ? { letter: m[1], acc: m[2] || '' } : null;
}

// The note of `degree` above `root`, in ASCII ("#", "b", "x" = double sharp, "bb" = double flat).
export function spellDegree(root, degree){
  var r = parse(root), d = DEGREES[degree];
  if(!r || !d) throw new Error('spellDegree: unknown root or degree ' + root + ' ' + degree);
  var letter = LETTERS[(LETTERS.indexOf(r.letter) + d[0]) % 7];
  var pitch = (NATURAL[r.letter] + ACC_SHIFT[r.acc] + d[1] + 24) % 12;
  var diff = ((pitch - NATURAL[letter]) % 12 + 18) % 12 - 6;
  var acc = ACC_NAME[String(diff)];
  if(acc === undefined) throw new Error('spellDegree: no spelling for ' + root + ' ' + degree);
  return letter + acc;
}

// A note name as shown on screen: ♯ ♭ 𝄪 𝄫.
export function noteText(name){
  var n = parse(name);
  if(!n) return name;
  var sign = { '': '', '#': '♯', 'b': '♭', 'x': '𝄪', 'bb': '𝄫' }[n.acc];
  return n.letter + sign;
}
