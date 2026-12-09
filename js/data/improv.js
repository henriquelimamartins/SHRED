// IMPROV: the 5 Gates of the Expression Track (moved unchanged from index.html in Phase 2, slice 2.2).
// Slice 4.8c (D132 point 3, D139): each exercise's lines are separate fields, shown the same way on IMPROVISATION and in
// LIBRARY's Expression Track. The example key leaves (the Daily Transposition Target gives the key): a progression
// becomes `changes` in Roman numerals; a mode or scale becomes `scale`; `tuning` and `meter` keep what the key line said
// when it was not a key; notes named in a rule show their degrees in brackets (since 4.10aa, D182, in today's key).
// Roman numerals and degrees checked by the music-theory verifier (D134). Rule, track and listening texts otherwise
// unchanged until Phase 7 (D132).
// `refs` = the listening references (D140): researched with sources and checked by the content verifier (D134);
// `kind` "verified" = Verified analysis (the musical point is documented), "stylistic" = Stylistic association
// (a fair example of the style or feel, worded as a suggestion). A second, stylistic reference from the owner's world
// is added when the documented one is from outside it or the exercise names a genre it does not represent.
// Slice 4.8c2 (D142): rules may hold {oneString}, {boxFrets} and {boxName}, filled in for the day by views/improv.js
// (string and pentatonic box rotate by day, like the key); chord names in rules carry their numeral; tracks name no fixed key.
// Slice 4.8c3 (D146): Gate 1 and Gate 5 descriptions rewritten (muscle memory is needed; the target is dependence on
// fixed boxes, D145 point 5).
// Slice 4.10aa (D182, AUDIT-4.10 point 101): notes and chords in the rules are written in today's key: each is a
// placeholder {n:<degree>} (degree relative to today's root), spelled by logic/spell.js when the rule is shown.
// Not imported by DAILY's logic beyond the Gate title and the exercise title `t`.
// Slice 4.10ab (D183, AUDIT-4.10 points 95–100, 102): "The" leaves the Gate names; `rule` is a list of sentences, one per
// line; `refs` are { kind, by, song, album, year } plus `note` (and `recorded` / `after` where the line needs them),
// shown on three lines (views/improv.js); hyphens and slashes are made unbreakable / breakable where the text is shown.
// Texts approved by the owner in the project doc TEXTS-4.10ab.md (2026-12-09).


export const IMPROV_GATES = [
  {
    title: "Horizontal Prison",
    desc: "Leave the boxes: expressive melodies along the neck.",
    exercises: [
      { t: "1. One-String Doom",
        track: "Heavy Stoner/Doom drone",
        rule: [
          "Only the {oneString} string, for 3 full minutes.",
          "Find the 1, ♭3, 5 and ♭7 along it ({n:1}, {n:b3}, {n:5}, {n:b7}).",
          "Connect the notes with slides, never by crossing strings."
        ],
        refs: [
          { kind: "verified", by: "Adrian Smith (Iron Maiden)", song: "Wasted Years", album: "Somewhere in Time", year: "1986",
            note: "The intro riff runs along the high E string, from the 12th fret down to the 2nd, against the open string: one string carrying a whole melody." },
          { kind: "stylistic", by: "Tony Iommi (Black Sabbath)", song: "Snowblind", album: "Vol. 4", year: "1972",
            note: "Put this on for the slow, heavy doom feel the drone track aims at, and listen for how the lead lines move along the neck." }
        ] },
      { t: "2. The 4-Fret Box",
        track: "Slow minor blues vamp",
        rule: [
          "Stay between frets {boxFrets} (it changes daily).",
          "That's {boxName}.",
          "Use all 6 strings, but your hand cannot shift along the neck.",
          "Bend hard to reach notes that aren't under your fingers."
        ],
        refs: [
          { kind: "verified", by: "David Gilmour (Pink Floyd)", song: "Comfortably Numb", album: "The Wall", year: "1979",
            note: "The outro solo: most of it stays in the first B-minor-pentatonic shape (frets 7–10), and wide bends, some a tone and a half, reach notes outside the box." }
        ] },
      { t: "3. The Singing Acoustic Slide",
        changes: "i – VI – VII",
        track: "Clean/Acoustic vamp",
        rule: [
          "Pick the string once per beat.",
          "All other notes MUST be slides, hammer-ons or pull-offs."
        ],
        refs: [
          { kind: "stylistic", by: "Tony Iommi (Black Sabbath)", song: "Planet Caravan", album: "Paranoid", year: "1970",
            note: "On a soft, jazz-inflected tone, listen for slides and hammer-ons/pull-offs joining the notes of the lead lines." }
        ] },
      { t: "4. Pre-Bending the Fuzz",
        track: "Massive Fuzz Stoner track",
        rule: [
          "Every phrase must START with a pre-bend."
        ],
        refs: [
          { kind: "verified", by: "Tony Iommi (Black Sabbath)", song: "Warning", album: "Black Sabbath", year: "1970",
            note: "In the long solo, listen for pre-bends: the string is bent before it is picked, then released down to the note." }
        ] }
    ]
  },
  {
    title: "Chord Tone Architect",
    desc: "Kill the lag: land exactly on the changes.",
    descOneLine: true,
    exercises: [
      { t: "1. The Target 3rd",
        changes: "i – VI – III – VII",
        track: "Prog ballad loop",
        rule: [
          "You must land on the 3rd of the chord EXACTLY on Beat 1.",
          "(i {n:1}m → {n:b3} (♭3), VI {n:b6} → {n:1} (1), III {n:b3} → {n:5} (5), VII {n:b7} → {n:2} (2)).",
          "Play freely in between, but nail that target."
        ],
        refs: [
          { kind: "verified", by: "David Gilmour (Pink Floyd)", song: "Time", album: "The Dark Side of the Moon", year: "1973",
            note: "Over F♯m–A–E, listen for the bend up to C♯, the 3rd of A, then the release to B as E arrives." }
        ] },
      { t: "2. Chromatic Enclosures",
        changes: "i – VI – iv – V7",
        track: "Vamp matching the progression",
        rule: [
          "Pick a target: a note of the next chord.",
          "On Beat 4 and its 'and', play a fret above and below the target.",
          "Then land on the target on Beat 1."
        ],
        refs: [
          { kind: "stylistic", by: "Charlie Parker", song: "Kim", album: "Now's the Time", recorded: true, year: "1952",
            note: "Alto sax, not guitar: listen for short figures that circle a chord tone from above and below before landing on it." },
          { kind: "stylistic", by: "Guthrie Govan", song: "Erotic Cakes", album: "Erotic Cakes", year: "2006",
            note: "Listen for passing notes that lead into the main melody notes." }
        ] },
      { t: "3. Arpeggio Outlining",
        changes: "i – VI – V7 – i",
        track: "Heavy mid-tempo",
        rule: [
          "NO SWEEPING.",
          "Alternate-pick arpeggio lines that spell out each chord.",
          "When the V7 ({n:5}7) hits, you must emphasize the {n:7} (7)."
        ],
        refs: [
          { kind: "verified", by: "John Petrucci", song: "Glasgow Kiss", album: "Suspended Animation", year: "2005",
            note: "Listen for fast arpeggios on the top three strings, played with alternate picking rather than sweep picking." }
        ] },
      { t: "4. The Vocal Orchestration",
        changes: "I – IV – V",
        scale: "Major",
        track: "Epic rock ballad",
        rule: [
          "Do not play 'licks'.",
          "Imagine you are a singer.",
          "Play a verse melody, breathe, then a chorus melody.",
          "Keep it singable."
        ],
        refs: [
          { kind: "verified", by: "Brian May (Queen)", song: "Bohemian Rhapsody", album: "A Night at the Opera", year: "1975",
            note: "May set out to \"sing a verse on the guitar\": a new melody he heard in his head first. Listen for phrases you could sing back." }
        ] },
      { t: "5. The Sludge to Dominant Turn",
        changes: "i5 – VII5 – VI5 – V7",
        track: "Classic Doom turnaround",
        rule: [
          "Play absolute filthy pentatonic sludge over the first 3 chords.",
          "On the V7 ({n:5}7), switch to {n:1} harmonic minor.",
          "Target its raised 7th ({n:7}, 7)."
        ],
        refs: [
          { kind: "verified", by: "Carlos Santana", song: "Smooth", album: "Supernatural", year: "1999",
            note: "Over Am–F–E7, listen for A natural minor on Am and F, then A harmonic minor, with its G♯, only when E7 arrives." },
          { kind: "stylistic", by: "Matt Pike (High on Fire)", song: "Snakes for the Divine", album: "Snakes for the Divine", year: "2010",
            note: "Listen for dirty, sludgy riffing and how the leads break out of it." }
        ] }
    ]
  },
  {
    title: "Rhythmic Displacer",
    desc: "Break the square: end phrases where the ear doesn't expect.",
    exercises: [
      { t: "1. The Groove Metal Shift",
        track: "90 bpm Groove Metal",
        rule: [
          "Write a heavy 4-note lick.",
          "In Bar 1, start it on Beat 1.",
          "In Bar 2, start the same lick on the 'and' of Beat 2.",
          "In Bar 3, start it on Beat 4."
        ],
        refs: [
          { kind: "verified", by: "Dimebag Darrell (Pantera)", song: "Primal Concrete Sledge", album: "Cowboys from Hell", year: "1990",
            note: "The palm-muted figure repeats every three 16th notes against the 4/4 drums, so each repeat starts on a different part of the beat." }
        ] },
      { t: "2. Sustain Beyond the Barline",
        tuning: "B Standard",
        track: "50 bpm Sludge/Doom",
        rule: [
          "Play a slow phrase but NEVER end it on Beat 4 or Beat 1.",
          "Let the final bend ring (or feed back).",
          "Hold it into Beat 2 or 3 of the next bar."
        ],
        refs: [
          { kind: "stylistic", by: "Thomas V Jäger (Monolord)", song: "The Siren of Yersinia", album: "Your Time to Shine", year: "2021",
            note: "At Monolord's slow tempo, listen for how long chords and lead notes ring, and whether they stop at the bar line or carry past it." }
        ] },
      { t: "3. The Texas Drag",
        scale: "Blues",
        track: "Slow Blues shuffle",
        rule: [
          "Play only triplets, slightly 'behind the beat' (late).",
          "Don't rush.",
          "Make the backing track wait for you."
        ],
        refs: [
          { kind: "stylistic", by: "Albert King", song: "Blues Power", album: "Live Wire/Blues Power", year: "1968",
            note: "A slow live blues with sparse, unhurried phrasing: listen for where each phrase starts against the beat." }
        ] },
      { t: "4. Odd-Meter Survival",
        meter: "7/8",
        track: "Prog Metal",
        rule: [
          "Improvise without getting lost.",
          "Count 1-2-3-4-1-2-3.",
          "Land your heavy vibrato notes on the 1 of every other bar."
        ],
        refs: [
          { kind: "verified", by: "Opeth", song: "Deliverance", album: "Deliverance", year: "2002",
            note: "The intro riff, the first breakdown and the first solo are in 7/8 (grouped 2-2-3), mostly 4/4 elsewhere. Count seven through the first solo." }
        ] }
    ]
  },
  {
    title: "Modal Alchemist",
    desc: "Turn theory into emotion: command colors without leaving the key.",
    exercises: [
      { t: "1. Desert Rock Dorian",
        changes: "i – IV",
        scale: "Dorian",
        track: "Vamp matching the progression",
        rule: [
          "Focus purely on the Dorian major 6th ({n:6}, 6).",
          "Alternate minor pentatonic dirt with floating Dorian melodies."
        ],
        refs: [
          { kind: "verified", by: "David Gilmour (Pink Floyd)", song: "Breathe", album: "The Dark Side of the Moon", year: "1973",
            note: "The verse alternates Em and A (i–IV), a Dorian sound: listen for the C♯ in the A chord and the floating steel-guitar lines above it." },
          { kind: "stylistic", by: "Sean McVay (King Buffalo)", song: "Longing to Be the Mountain", album: "Longing to Be the Mountain", year: "2018",
            note: "Put this on for the spacious psych and stoner mood the vamp aims at." }
        ] },
      { t: "2. Death Metal Dominant",
        changes: "i – V",
        scale: "Harmonic minor",
        track: "Vamp matching the progression",
        rule: [
          "Over the i ({n:1}m), play natural minor.",
          "On the V ({n:5}), play a V7 ({n:5}7) or vii°7 ({n:7} dim7) arpeggio.",
          "Focus on the sinister drop from {n:1} (1) to {n:7} (7)."
        ],
        refs: [
          { kind: "verified", by: "Randy Rhoads (Ozzy Osbourne)", song: "Mr. Crowley", album: "Blizzard of Ozz", year: "1980",
            note: "In D minor, the solos mix D natural and D harmonic minor: listen for the C♯, the raised 7th, pulling the line back to D." },
          { kind: "stylistic", by: "Chuck Schuldiner (Death)", song: "Voice of the Soul", album: "The Sound of Perseverance", year: "1998",
            note: "Put on this short instrumental for the dark, minor-key melodic mood." }
        ] },
      { t: "3. Oppressive Phrygian/Locrian",
        track: "Single-note chug on the root",
        rule: [
          "Abuse the ♭2 ({n:b2}), shared by Phrygian and Locrian.",
          "Add Locrian's ♭5 ({n:b5}) for the tritone.",
          "Sound dissonant and terrifying, but never 'wrong'."
        ],
        refs: [
          { kind: "verified", by: "Tony Iommi (Black Sabbath)", song: "Black Sabbath", album: "Black Sabbath", year: "1970",
            note: "G, its octave, then C♯, a tritone above G: the ♭5 sound." },
          { kind: "verified", by: "James Hetfield (Metallica)", song: "Seek & Destroy", album: "Kill 'Em All", year: "1983",
            note: "The opening riff works off A with a Phrygian colour, which leans on the ♭2." }
        ] },
      { t: "4. Mixolydian Classic Rock",
        changes: "I7 – IV7",
        scale: "Mixolydian",
        track: "Vamp matching the progression",
        rule: [
          "Over the I7 ({n:1}7), mix {n:3} (3) and {n:b3} (♭3).",
          "Bend the minor 3rd slightly sharp for blues-rock tension.",
          "Over the IV7 ({n:4}7), play {n:b3} (♭3), never {n:3} (3)."
        ],
        refs: [
          { kind: "verified", by: "Eric Clapton (Cream)", song: "Crossroads", album: "Wheels of Fire", year: "1968", after: " (live)",
            note: "In A: listen for the quick C-to-C♯ hammer-on, ♭3 to 3, that Clapton keeps returning to across the five solo choruses." }
        ] },
      { t: "5. The Opeth Diminished Run",
        track: "Dark prog metal",
        rule: [
          "Link two heavy riffs with dim7 arpeggios (stacked minor 3rds).",
          "Build speed gradually."
        ],
        refs: [
          { kind: "verified", by: "Fredrik Åkesson (Opeth)", song: "Heir Apparent", album: "Watershed", year: "2008",
            note: "His solo mixes harmonic minor with diminished ideas and closes with a string-skipping diminished arpeggio lick." }
        ] },
      { t: "6. Space Rock Lydian",
        scale: "Lydian",
        track: "Ambient major drone on the root",
        rule: [
          "Target the ♯4 ({n:#4}) above all.",
          "Let notes ring out with heavy delay and reverb.",
          "Create a floating sensation."
        ],
        refs: [
          { kind: "verified", by: "Joe Satriani", song: "Flying in a Blue Dream", album: "Flying in a Blue Dream", year: "1989",
            note: "Built on C Lydian: listen for the F♯, the ♯4 that makes the major key float." },
          { kind: "stylistic", by: "Blood Incantation", song: "Inner Paths (to Outer Space)", album: "Hidden History of the Human Race", year: "2019",
            note: "Put on this meditative, psychedelic interlude for the floating, spacious mood the drone track aims at." }
        ] }
    ]
  },
  {
    title: "Total Audiation",
    desc: "The Master Level: your ear leads and your hands follow.",
    exercises: [
      { t: "1. The Slash Sing-Along",
        track: "Any melodic backing track",
        rule: [
          "Put the pick down.",
          "Sing/hum a 2-bar melody.",
          "Pick up the guitar and find those exact notes on the very first try.",
          "Repeat."
        ],
        refs: [
          { kind: "verified", by: "George Benson", song: "This Masquerade", album: "Breezin'", year: "1976",
            note: "On the album version he scat-sings in unison with his own guitar lines: voice and fingers play the same notes." },
          { kind: "stylistic", by: "Slash (Guns N' Roses)", song: "Sweet Child o' Mine", album: "Appetite for Destruction", year: "1987",
            note: "Hum the slow part of the solo back before you look for it on the neck." }
        ] },
      { t: "2. Vocal Call & Response",
        scale: "Blues",
        track: "Slow Blues",
        rule: [
          "Play a lick.",
          "Then, attempt to sing a 'response' to that lick.",
          "Then play that response.",
          "Keep the conversation going."
        ],
        refs: [
          { kind: "verified", by: "B.B. King", song: "Three O'Clock Blues", album: "RPM single", year: "1951",
            note: "He sings a line, then answers it with a short guitar phrase. Treat each lick you play as the answer to the line before it." },
          { kind: "stylistic", by: "John Mayer", song: "Gravity", album: "Continuum", year: "2006",
            note: "Listen for how the lead guitar breathes and pauses around the vocal, like a second voice." }
        ] },
      { t: "3. Unaccompanied Soloing",
        track: "NONE",
        rule: [
          "Play for 3 minutes with no backing track.",
          "Your playing alone must carry rhythm, changes and melody."
        ],
        refs: [
          { kind: "verified", by: "Eddie Van Halen (Van Halen)", song: "Eruption", album: "Van Halen", year: "1978",
            note: "It grew out of his live solo guitar spot. After the band's opening, from 0:57 the tapped arpeggios outline a classical-style cadence on the guitar alone." }
        ] },
      { t: "4. The Free Expression Flow",
        track: "10-minute complex Prog track",
        rule: [
          "Improvise freely.",
          "Mix in Dorian 6ths and harmonic minor 7ths.",
          "Add chromatic approaches and displaced rhythms.",
          "Don't stop to think."
        ],
        refs: [
          { kind: "stylistic", by: "The Allman Brothers Band", song: "In Memory of Elizabeth Reed", album: "At Fillmore East", year: "1971",
            note: "After the written themes, Betts, Gregg Allman and Duane solo in turn: listen for long, unhurried improvised lines." },
          { kind: "stylistic", by: "Opeth", song: "Ghost of Perdition", album: "Ghost Reveries", year: "2005",
            note: "Listen for how it moves between acoustic, death metal and prog passages without losing its thread." }
        ] }
    ]
  }
];
