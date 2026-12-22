// Phase 5, slice 5.2 (D197): expected answers for the neck, the circle marks and the key card, written blind by the
// Music-theory verifier (Opus), from theory, without seeing the engine. Do not edit a row to make a test pass.
// Strings run from the low string up; each place is "fret:note:degree".
const w = (s) => s.split(' ');

exports.OPEN = { 'standard': [40, 45, 50, 55, 59, 64], 'drop-d': [38, 45, 50, 55, 59, 64] };

exports.NECK = [
  { root: 'F#', scale: 'natural-minor', tuning: 'standard', from: 0, to: 24, strings: [
    w('0:E:b7 2:F#:1 4:G#:2 5:A:b3 7:B:4 9:C#:5 10:D:b6 12:E:b7 14:F#:1 16:G#:2 17:A:b3 19:B:4 21:C#:5 22:D:b6 24:E:b7'),
    w('0:A:b3 2:B:4 4:C#:5 5:D:b6 7:E:b7 9:F#:1 11:G#:2 12:A:b3 14:B:4 16:C#:5 17:D:b6 19:E:b7 21:F#:1 23:G#:2 24:A:b3'),
    w('0:D:b6 2:E:b7 4:F#:1 6:G#:2 7:A:b3 9:B:4 11:C#:5 12:D:b6 14:E:b7 16:F#:1 18:G#:2 19:A:b3 21:B:4 23:C#:5 24:D:b6'),
    w('1:G#:2 2:A:b3 4:B:4 6:C#:5 7:D:b6 9:E:b7 11:F#:1 13:G#:2 14:A:b3 16:B:4 18:C#:5 19:D:b6 21:E:b7 23:F#:1'),
    w('0:B:4 2:C#:5 3:D:b6 5:E:b7 7:F#:1 9:G#:2 10:A:b3 12:B:4 14:C#:5 15:D:b6 17:E:b7 19:F#:1 21:G#:2 22:A:b3 24:B:4'),
    w('0:E:b7 2:F#:1 4:G#:2 5:A:b3 7:B:4 9:C#:5 10:D:b6 12:E:b7 14:F#:1 16:G#:2 17:A:b3 19:B:4 21:C#:5 22:D:b6 24:E:b7')] },
  { root: 'Bb', scale: 'mixolydian', tuning: 'drop-d', from: 0, to: 24, strings: [
    w('0:D:3 1:Eb:4 3:F:5 5:G:6 6:Ab:b7 8:Bb:1 10:C:2 12:D:3 13:Eb:4 15:F:5 17:G:6 18:Ab:b7 20:Bb:1 22:C:2 24:D:3'),
    w('1:Bb:1 3:C:2 5:D:3 6:Eb:4 8:F:5 10:G:6 11:Ab:b7 13:Bb:1 15:C:2 17:D:3 18:Eb:4 20:F:5 22:G:6 23:Ab:b7'),
    w('0:D:3 1:Eb:4 3:F:5 5:G:6 6:Ab:b7 8:Bb:1 10:C:2 12:D:3 13:Eb:4 15:F:5 17:G:6 18:Ab:b7 20:Bb:1 22:C:2 24:D:3'),
    w('0:G:6 1:Ab:b7 3:Bb:1 5:C:2 7:D:3 8:Eb:4 10:F:5 12:G:6 13:Ab:b7 15:Bb:1 17:C:2 19:D:3 20:Eb:4 22:F:5 24:G:6'),
    w('1:C:2 3:D:3 4:Eb:4 6:F:5 8:G:6 9:Ab:b7 11:Bb:1 13:C:2 15:D:3 16:Eb:4 18:F:5 20:G:6 21:Ab:b7 23:Bb:1'),
    w('1:F:5 3:G:6 4:Ab:b7 6:Bb:1 8:C:2 10:D:3 11:Eb:4 13:F:5 15:G:6 16:Ab:b7 18:Bb:1 20:C:2 22:D:3 23:Eb:4')] },
  { root: 'C#', scale: 'major', tuning: 'standard', from: 0, to: 12, strings: [
    w('1:E#:3 2:F#:4 4:G#:5 6:A#:6 8:B#:7 9:C#:1 11:D#:2'), w('1:A#:6 3:B#:7 4:C#:1 6:D#:2 8:E#:3 9:F#:4 11:G#:5'),
    w('1:D#:2 3:E#:3 4:F#:4 6:G#:5 8:A#:6 10:B#:7 11:C#:1'), w('1:G#:5 3:A#:6 5:B#:7 6:C#:1 8:D#:2 10:E#:3 11:F#:4'),
    w('1:B#:7 2:C#:1 4:D#:2 6:E#:3 7:F#:4 9:G#:5 11:A#:6'), w('1:E#:3 2:F#:4 4:G#:5 6:A#:6 8:B#:7 9:C#:1 11:D#:2')] },
  { root: 'Gb', scale: 'major', tuning: 'drop-d', from: 0, to: 12, strings: [
    w('1:Eb:6 3:F:7 4:Gb:1 6:Ab:2 8:Bb:3 9:Cb:4 11:Db:5'), w('1:Bb:3 2:Cb:4 4:Db:5 6:Eb:6 8:F:7 9:Gb:1 11:Ab:2'),
    w('1:Eb:6 3:F:7 4:Gb:1 6:Ab:2 8:Bb:3 9:Cb:4 11:Db:5'), w('1:Ab:2 3:Bb:3 4:Cb:4 6:Db:5 8:Eb:6 10:F:7 11:Gb:1'),
    w('0:Cb:4 2:Db:5 4:Eb:6 6:F:7 7:Gb:1 9:Ab:2 11:Bb:3 12:Cb:4'), w('1:F:7 2:Gb:1 4:Ab:2 6:Bb:3 7:Cb:4 9:Db:5 11:Eb:6')] },
  { root: 'Eb', scale: 'blues', tuning: 'standard', from: 0, to: 12, strings: [
    w('2:Gb:b3 4:Ab:4 5:Bbb:b5 6:Bb:5 9:Db:b7 11:Eb:1'), w('0:Bbb:b5 1:Bb:5 4:Db:b7 6:Eb:1 9:Gb:b3 11:Ab:4 12:Bbb:b5'),
    w('1:Eb:1 4:Gb:b3 6:Ab:4 7:Bbb:b5 8:Bb:5 11:Db:b7'), w('1:Ab:4 2:Bbb:b5 3:Bb:5 6:Db:b7 8:Eb:1 11:Gb:b3'),
    w('2:Db:b7 4:Eb:1 7:Gb:b3 9:Ab:4 10:Bbb:b5 11:Bb:5'), w('2:Gb:b3 4:Ab:4 5:Bbb:b5 6:Bb:5 9:Db:b7 11:Eb:1')] },
  { root: 'D', scale: 'half-whole', tuning: 'drop-d', from: 0, to: 12, strings: [
    w('0:D:1 1:Eb:b2 3:E#:#2 4:F#:3 6:G#:#4 7:A:5 9:B:6 10:C:b7 12:D:1'), w('0:A:5 2:B:6 3:C:b7 5:D:1 6:Eb:b2 8:E#:#2 9:F#:3 11:G#:#4 12:A:5'),
    w('0:D:1 1:Eb:b2 3:E#:#2 4:F#:3 6:G#:#4 7:A:5 9:B:6 10:C:b7 12:D:1'), w('1:G#:#4 2:A:5 4:B:6 5:C:b7 7:D:1 8:Eb:b2 10:E#:#2 11:F#:3'),
    w('0:B:6 1:C:b7 3:D:1 4:Eb:b2 6:E#:#2 7:F#:3 9:G#:#4 10:A:5 12:B:6'), w('1:E#:#2 2:F#:3 4:G#:#4 5:A:5 7:B:6 8:C:b7 10:D:1 11:Eb:b2')] },
  { root: 'G#', scale: 'harmonic-minor', tuning: 'drop-d', from: 0, to: 12, strings: [
    w('1:D#:5 2:E:b6 5:Fx:7 6:G#:1 8:A#:2 9:B:b3 11:C#:4'), w('1:A#:2 2:B:b3 4:C#:4 6:D#:5 7:E:b6 10:Fx:7 11:G#:1'),
    w('1:D#:5 2:E:b6 5:Fx:7 6:G#:1 8:A#:2 9:B:b3 11:C#:4'), w('0:Fx:7 1:G#:1 3:A#:2 4:B:b3 6:C#:4 8:D#:5 9:E:b6 12:Fx:7'),
    w('0:B:b3 2:C#:4 4:D#:5 5:E:b6 8:Fx:7 9:G#:1 11:A#:2 12:B:b3'), w('0:E:b6 3:Fx:7 4:G#:1 6:A#:2 7:B:b3 9:C#:4 11:D#:5 12:E:b6')] },
  { root: 'A', scale: 'minor-pentatonic', tuning: 'standard', from: 12, to: 24, strings: [
    w('12:E:5 15:G:b7 17:A:1 20:C:b3 22:D:4 24:E:5'), w('12:A:1 15:C:b3 17:D:4 19:E:5 22:G:b7 24:A:1'),
    w('12:D:4 14:E:5 17:G:b7 19:A:1 22:C:b3 24:D:4'), w('12:G:b7 14:A:1 17:C:b3 19:D:4 21:E:5 24:G:b7'),
    w('13:C:b3 15:D:4 17:E:5 20:G:b7 22:A:1'), w('12:E:5 15:G:b7 17:A:1 20:C:b3 22:D:4 24:E:5')] }
];

// C♯7, borrowed in F♯ minor: degrees counted from F♯.
exports.CHORD_ON_NECK = { root: 'C#', type: '7', key: 'F#', tuning: 'standard', from: 0, to: 12, strings: [
  w('1:E#:7 4:G#:2 7:B:4 9:C#:5'), w('2:B:4 4:C#:5 8:E#:7 11:G#:2'), w('3:E#:7 6:G#:2 9:B:4 11:C#:5'),
  w('1:G#:2 4:B:4 6:C#:5 10:E#:7'), w('0:B:4 2:C#:5 6:E#:7 9:G#:2 12:B:4'), w('1:E#:7 4:G#:2 7:B:4 9:C#:5')] };

const _ = null;
const shape = (root, type, tuning, frets, notes, degrees, bass) => ({ root, type, tuning, frets, notes, degrees, bass });
exports.SHAPES = [
  shape('A', 'min', 'standard', [_, 0, 2, 2, 1, 0], [_, 'A', 'E', 'A', 'C', 'E'], [_, '1', '5', '1', 'b3', '5'], 'A'),
  shape('F#', 'min', 'standard', [2, 4, 4, 2, 2, 2], ['F#', 'C#', 'F#', 'A', 'C#', 'F#'], ['1', '5', '1', 'b3', '5', '1'], 'F#'),
  shape('D', 'maj', 'drop-d', [0, 0, 0, 2, 3, 2], ['D', 'A', 'D', 'A', 'D', 'F#'], ['1', '5', '1', '5', '1', '3'], 'D'),
  shape('G', 'maj', 'drop-d', [5, _, 0, 0, 3, 3], ['G', _, 'D', 'G', 'D', 'G'], ['1', _, '5', '1', '5', '1'], 'G'),
  shape('Bb', 'maj', 'standard', [_, 1, 3, 3, 3, 1], [_, 'Bb', 'F', 'Bb', 'D', 'F'], [_, '1', '5', '1', '3', '5'], 'Bb'),
  shape('Bb', 'maj', 'drop-d', [_, 1, 3, 3, 3, 1], [_, 'Bb', 'F', 'Bb', 'D', 'F'], [_, '1', '5', '1', '3', '5'], 'Bb'),
  shape('E', 'm7b5', 'standard', [_, 7, 8, 7, 8, _], [_, 'E', 'Bb', 'D', 'G', _], [_, '1', 'b5', 'b7', 'b3', _], 'E'),
  shape('C#', '7', 'standard', [_, 4, 3, 4, 2, _], [_, 'C#', 'E#', 'B', 'C#', _], [_, '1', '3', 'b7', '1', _], 'C#'),
  shape('Eb', 'min', 'standard', [_, _, _, 8, 7, 6], [_, _, _, 'Eb', 'Gb', 'Bb'], [_, _, _, '1', 'b3', '5'], 'Eb'),
  shape('G#', 'dim7', 'standard', [4, _, 3, 4, 3, _], ['G#', _, 'F', 'B', 'D', _], ['1', _, 'bb7', 'b3', 'b5', _], 'G#'),
  shape('C', 'maj7', 'standard', [_, 3, 2, 0, 0, 0], [_, 'C', 'E', 'G', 'B', 'E'], [_, '1', '3', '5', '7', '3'], 'C'),
  shape('E', 'min', 'drop-d', [2, 2, 2, 0, 0, 0], ['E', 'B', 'E', 'G', 'B', 'E'], ['1', '5', '1', 'b3', '5', '1'], 'E')
];
// The Standard-tuning E minor shape played in Drop D: string 6 gives D, which is not in the chord.
exports.WRONG_SHAPE = { root: 'E', type: 'min', tuning: 'drop-d', frets: [0, 2, 2, 0, 0, 0], string: 6 };

// Neighbours: the verifier gave the circle's default names and listed where strict spelling differs (its point 7);
// the strict name is used wherever the slot has it (F♯ major: C♯; E♭ minor: A♭m; C♯ major: F♯).
exports.CIRCLE = [
  ['F#', 'natural-minor', 'F#m', 'A', ['Bm', 'C#m'], _], ['F#', 'major', 'F#', 'D#m', ['B', 'C#'], _],
  ['Eb', 'natural-minor', 'Ebm', 'Gb', ['Abm', 'Bbm'], _], ['C', 'major', 'C', 'Am', ['F', 'G'], _],
  ['F', 'major', 'F', 'Dm', ['Bb', 'C'], _], ['A', 'harmonic-minor', 'Am', 'C', ['Dm', 'Em'], _],
  ['Bb', 'mixolydian', 'Eb', _, [], 'Bb'], ['B', 'dorian', 'A', _, [], 'Bm'], ['D#', 'phrygian', 'B', _, [], 'D#m'],
  ['B', 'locrian', 'C', _, [], _], ['E', 'phrygian-dominant', 'Am', _, [], 'E'], ['F', 'lydian-augmented', 'Dm', _, [], _],
  ['C#', 'major', 'C#', 'A#m', ['F#', 'Ab'], _], ['Cb', 'major', 'Cb', 'Abm', ['E', 'Gb'], _],
  ['E', 'blues', 'Em', 'G', ['Am', 'Bm'], _], ['G', 'major-pentatonic', 'G', 'Em', ['C', 'D'], _], ['D', 'whole-tone', _, _, [], _]
];

// Rows of the key card as the verifier's answers read on the card (its "natural minor" is written "minor").
exports.KEY_CARD = [
  { root: 'F#', scale: 'natural-minor', steps: 'W – H – W – W – H – W – W', signature: '3 sharps: F♯ C♯ G♯', Relative: 'A major (same notes)', Parallel: 'F♯ major (same root)' },
  { root: 'Db', scale: 'major', steps: 'W – W – H – W – W – W – H', signature: '5 flats: B♭ E♭ A♭ D♭ G♭', Relative: 'B♭ minor (same notes)', Parallel: 'C♯ minor (same root, strictly D♭ minor)' },
  { root: 'Bb', scale: 'mixolydian', steps: 'W – W – H – W – W – H – W', signature: '3 flats (parent E♭ major): B♭ E♭ A♭', sub: '5th mode of E♭ major · 7 notes', 'Same notes': 'E♭ major · C minor', 'Same root': 'B♭ major · B♭ minor' },
  { root: 'B', scale: 'dorian', steps: 'W – H – W – W – W – H – W', signature: '3 sharps (parent A major): F♯ C♯ G♯', sub: '2nd mode of A major · 7 notes', 'Same notes': 'A major · F♯ minor', 'Same root': 'B major · B minor' },
  { root: 'A', scale: 'harmonic-minor', steps: 'W – H – W – W – H – W+H – H', signature: 'no sharps or flats', Relative: 'C major (same signature)', Parallel: 'A major (same root)' },
  { root: 'G#', scale: 'phrygian', steps: 'H – W – W – W – H – W – W', signature: '4 sharps (parent E major): F♯ C♯ G♯ D♯', sub: '3rd mode of E major · 7 notes', 'Same notes': 'E major · C♯ minor', 'Same root': 'A♭ major (strictly G♯ major) · G♯ minor' },
  { root: 'A', scale: 'minor-pentatonic', steps: 'W+H – W – W – W+H – W', signature: 'no sharps or flats', Relative: 'C major pentatonic (same notes)', Parallel: 'A major pentatonic (same root)' },
  { root: 'C', scale: 'locrian', steps: 'H – W – W – H – W – W – W', signature: '5 flats (parent D♭ major): B♭ E♭ A♭ D♭ G♭', sub: '7th mode of D♭ major · 7 notes', 'Same notes': 'D♭ major · B♭ minor', 'Same root': 'C major · C minor' },
  { root: 'G#', scale: 'major', steps: 'W – W – H – W – W – W – H', signature: '8 sharps: more than 7, so not used in practice. Same sound: A♭ major', Relative: 'F minor (same notes, strictly E♯ minor)', Parallel: 'G♯ minor (same root)' }
];
exports.MODES = [
  { root: 'F#', scale: 'natural-minor', modes: ['A Ionian', 'B Dorian', 'C♯ Phrygian', 'D Lydian', 'E Mixolydian', 'F♯ Aeolian', 'G♯ Locrian'] },
  { root: 'E', scale: 'phrygian-dominant', modes: ['A Harmonic Minor', 'B Locrian ♮6', 'C Ionian ♯5', 'D Dorian ♯4', 'E Phrygian Dominant', 'F Lydian ♯2', 'G♯ Ultralocrian'] }
];
