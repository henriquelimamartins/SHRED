// Texts of the scales (Phase 5, slice 5.3, D198 point 12), checked by the Content verifier; ids as in logic/music.js.
// SOUND: the "Sound" line of the key card. {b5} is written as that degree's note in the key on screen.
export const SOUND = {
  'major': 'The plain major sound; the numbers of all other scales are counted from it',
  'natural-minor': 'The plain minor sound: ♭3, ♭6 and ♭7',
  'major-pentatonic': 'Major without its 4 and 7, so it has no half steps',
  'minor-pentatonic': 'Natural minor without its 2 and ♭6, so it has no half steps',
  'blues': 'Minor pentatonic plus the ♭5 ({b5})',
  'ionian': 'The same notes and sound as major',
  'dorian': 'Minor with a 6 ({6}) instead of ♭6',
  'phrygian': 'Minor with a ♭2 ({b2})',
  'lydian': 'Major with a ♯4 ({#4})',
  'mixolydian': 'Major with a ♭7 ({b7})',
  'aeolian': 'The same notes and sound as natural minor',
  'locrian': 'Minor with a ♭2 ({b2}) and a ♭5 ({b5}), so its home chord is diminished',
  'harmonic-minor': 'Natural minor with a major 7 ({7}) instead of ♭7: a leading tone, and a wide step from ♭6 to 7',
  'locrian-nat6': 'Locrian with a 6 ({6}) instead of ♭6',
  'ionian-sharp5': 'Major with a ♯5 ({#5}), so its home chord is augmented',
  'dorian-sharp4': 'Dorian with a ♯4 ({#4})',
  'phrygian-dominant': 'Phrygian with a major 3 ({3}), so its home chord is major',
  'lydian-sharp2': 'Lydian with a ♯2 ({#2})',
  'ultralocrian': 'Locrian with a ♭4 ({b4}) and a 𝄫7 ({bb7}); its home seventh chord is diminished 7',
  'melodic-minor': 'Natural minor with a major 6 ({6}) and a major 7 ({7}) instead of ♭6 and ♭7',
  'dorian-flat2': 'Dorian with a ♭2 ({b2})',
  'lydian-augmented': 'Lydian with a ♯5 ({#5})',
  'lydian-dominant': 'Lydian with a ♭7 ({b7})',
  'mixolydian-flat6': 'Mixolydian with a ♭6 ({b6})',
  'locrian-nat2': 'Locrian with a 2 ({2}) instead of ♭2',
  'altered': 'Locrian with a ♭4 ({b4}), which sounds like a major 3; used over dominant 7 chords',
  'whole-tone': 'Only whole steps, so no note pulls home strongly',
  'half-whole': 'Half and whole steps in turn; often used over dominant 7 chords',
  'whole-half': 'Whole and half steps in turn; often used over diminished 7 chords'
};
// Positions (slice 5.4, D199), checked by the Content verifier. SYSTEM_WHY: why a scale has fewer systems.
export const SYSTEM_WHY = {
  'major-pentatonic': 'No 4NPS: four notes per string would run off the neck.',
  'minor-pentatonic': 'No 4NPS: four notes per string would run off the neck.',
  'blues': 'No 4NPS: four notes per string would cover almost the whole neck.',
  'whole-tone': 'No CAGED: this scale repeats every 2 frets, so it does not divide into five different shapes. No 4NPS: four notes per string would cover almost the whole neck.',
  'half-whole': 'No CAGED: this scale repeats every 3 frets, so it does not divide into five different shapes.',
  'whole-half': 'No CAGED: this scale repeats every 3 frets, so it does not divide into five different shapes.'
};
export const POSITION_TEXT = {
  caged: 'The letter names an open major chord. Its root usually sits on the same strings as the root here; near the nut and in a few modes it only roughly matches. The letter is not the key, and not a chord to play.',
  three: '3NPS means three notes on every string.',
  four: '4NPS means four notes on every string.',
  slide: 'Most strings are too wide to hold at once: slide with the first finger (for example 1–1–2–4 or 1–1–3–4) or with the fourth (1–2–4–4 or 1–3–4–4).',
  bluesPairs: 'Each pair of strings (6–5, 4–3, 2–1) holds all six notes, so the same fingering repeats on each pair, one octave higher each time.',
  oneShape: 'There is only one shape: moved 2 frets, it gives the same scale.',
  twoShapes: 'There are only two shapes: moved 3 frets, each one gives the same scale.',
  dropD: 'Drop D: the low string plays the same notes two frets higher, so the hand moves up for it.',
  dropDNut: 'At the nut it also adds the lower notes that Drop D makes possible.',
  wide: 'Wide stretch: learn it high up the neck, where the frets are closer together. Shift the hand instead of forcing the reach, and stop if it hurts.'
};
// Other established names (two sources each), shown small in the picker and found by its search.
export const OTHER_NAMES = {
  'locrian-nat6': ['Locrian ♯6'],
  'ionian-sharp5': ['Augmented Major'],
  'dorian-sharp4': ['Dorian ♯11', 'Romanian Minor', 'Altered Dorian', 'Ukrainian Dorian'],
  'phrygian-dominant': ['Phrygian Major', 'Mixolydian ♭2 ♭6'],
  'ultralocrian': ['Super Locrian 𝄫7'],
  'melodic-minor': ['Jazz Minor', 'Ionian ♭3'],
  'lydian-augmented': ['Lydian ♯5'],
  'lydian-dominant': ['Lydian ♭7'],
  'mixolydian-flat6': ['Mixolydian ♭13'],
  'locrian-nat2': ['Locrian ♯2', 'Aeolian ♭5'],
  'altered': ['Super Locrian', 'Diminished Whole Tone', 'Locrian ♭4', 'Altered Dominant']
};
// Found by the search only: one name that fits both diminished scales.
export const SEARCH_ONLY = { 'half-whole': 'Octatonic', 'whole-half': 'Octatonic' };
// Beside the group titles of the picker, and beside the two modes that repeat an everyday scale.
export const GROUP_NOTE = {
  'Everyday': 'Start here', 'Pentatonic & Blues': '5 and 6 notes', 'Greek Modes': 'Modes of the major scale', 'Symmetric': 'Repeat inside the octave'
};
export const SAME_AS = { 'ionian': 'same as Major', 'aeolian': 'same as Natural Minor' };
