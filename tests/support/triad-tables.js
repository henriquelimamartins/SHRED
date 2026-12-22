// Written blind by the music-theory verifier for Phase 5 slice 5.3 (D198), from theory, without seeing the engine.
// Never edit a row to make a test pass: a difference is a finding.

// Close triads on three neighbouring strings: every shape up to fret 24, "inversion:low-middle-high" (0 = root position).
const TRIADS = [
  { root: 'B', type: 'min', low: 5, tuning: 'standard', shapes: '1:5-4-4 2:9-9-7 0:14-12-11 1:17-16-16 2:21-21-19' },
  { root: 'Eb', type: 'maj', low: 4, tuning: 'standard', shapes: '1:5-3-4 2:8-8-8 0:13-12-11 1:17-15-16 2:20-20-20' },
  { root: 'G#', type: 'dim', low: 6, tuning: 'standard', shapes: '0:4-2-0 1:7-5-6 2:10-11-9 0:16-14-12 1:19-17-18 2:22-23-21' },
  { root: 'F', type: 'maj', low: 3, tuning: 'standard', shapes: '1:2-1-1 2:5-6-5 0:10-10-8 1:14-13-13 2:17-18-17 0:22-22-20' },
  { root: 'Ab', type: 'aug', low: 4, tuning: 'standard', shapes: '2:2-1-1 0:6-5-5 1:10-9-9 2:14-13-13 0:18-17-17 1:22-21-21' },
  { root: 'C#', type: 'min', low: 6, tuning: 'drop-d', shapes: '2:6-4-2 0:11-7-6 1:14-11-11 2:18-16-14 0:23-19-18' },
  { root: 'D', type: 'maj', low: 6, tuning: 'drop-d', shapes: '1:4-0-0 2:7-5-4 0:12-9-7 1:16-12-12 2:19-17-16 0:24-21-19' },
  { root: 'G', type: 'min', low: 5, tuning: 'drop-d', shapes: '1:1-0-0 2:5-5-3 0:10-8-7 1:13-12-12 2:17-17-15 0:22-20-19' },
  { root: 'E', type: 'maj', low: 6, tuning: 'standard', shapes: '1:4-2-2 2:7-7-6 0:12-11-9 1:16-14-14 2:19-19-18 0:24-23-21' },
  { root: 'Bb', type: 'dim', low: 3, tuning: 'drop-d', shapes: '0:3-2-0 1:6-5-6 2:9-11-9 0:15-14-12 1:18-17-18 2:21-23-21' },
];
// Frets of the middle and high string counted from the low string's fret, by string set, chord and inversion (0 / 1 / 2).
const ROWS = {
  maj: ['-1,-3|-3,-5|-1,-2|0,-2', '-2,-2|-4,-4|-2,-1|-1,-1', '0,-1|-2,-3|0,0|1,0'],
  min: ['-2,-3|-4,-5|-2,-2|-1,-2', '-1,-1|-3,-3|-1,0|0,0', '0,-2|-2,-4|0,-1|1,-1'],
  dim: ['-2,-4|-4,-6|-2,-3|-1,-3', '-2,-1|-4,-3|-2,0|-1,0', '1,-1|-1,-3|1,0|2,0'],
  aug: ['-1,-2|-3,-4|-1,-1|0,-1', '-1,-2|-3,-4|-1,-1|0,-1', '-1,-2|-3,-4|-1,-1|0,-1'],
};
// Order of the columns above: 6-5-4 (and 5-4-3) Standard, 6-5-4 Drop D, 4-3-2, 3-2-1.
const COLUMNS = [[6, 'standard'], [6, 'drop-d'], [4, 'standard'], [3, 'standard']];

// Chords inside the symmetric scales, by degree of the scale (chords counted by sound).
const EVERY = { 3: ['maj', 'min', 'dim'], 4: ['7', 'm7', 'm7b5', 'dim7', '7b5'] }, DIM = { 3: ['dim'], 4: ['dim7'] };
const INSIDE = {
  'whole-tone': Object.fromEntries(['1', '2', '3', '#4', '#5', 'b7'].map((d) => [d, { 3: ['aug'], 4: ['7#5', '7b5'] }])),
  'half-whole': { '1': EVERY, 'b2': DIM, '#2': EVERY, '3': DIM, '#4': EVERY, '5': DIM, '6': EVERY, 'b7': DIM },
  'whole-half': { '1': DIM, '2': EVERY, 'b3': DIM, '4': EVERY, 'b5': DIM, 'b6': EVERY, '6': DIM, '7': EVERY },
};
// Chords of the key whose notes all lie in the pentatonic or blues scale on the same root.
const FITS = {
  'G|major-pentatonic': 'G Em Em7', 'C#|minor-pentatonic': 'C#m E C#m7', 'F|blues': 'Fm Ab Fm7',
};
// What a natural minor key borrows from harmonic minor.
const BORROWED = {
  'F#': ['C# E# G#', 'C# E# G# B', 'E# G# B', 'E# G# B D'],
  'Bb': ['F A C', 'F A C Eb', 'A C Eb', 'A C Eb Gb'],
  'G#': ['D# Fx A#', 'D# Fx A# C#', 'Fx A# C#', 'Fx A# C# E'],
};
module.exports = { TRIADS, ROWS, COLUMNS, INSIDE, FITS, BORROWED };
