// What the songs are made of, written by hand (Jay 12-21: songs are written,
// not drawn). A song picks whole parts from here; nothing changes a note of
// them but the key. Everything is in C major or A minor; lib/writer.mjs puts
// it together and lib/band.mjs plays it.
//
//   a tune    'G5:3 -:2 A5:2 | …'   note:length in sixteenths, '-' a rest, '|' a bar line
//   a hook    { a, turn, b }        two bars, then how the answer ends (one bar), then the last two
//   a chord   [name, bass note, notes of the voicing]
//   a pattern sixteen marks a bar   X x o - how hard (drums), or what a pattern's own line says

// ---- Notes ----

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const noteOf = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) throw new Error(`not a note: ${s}`); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
// A tune's notes: [{ s (sixteenths from its start), n (sixteenths long), m }], and how long it is in all.
export function tune(text) {
  const out = [];
  let s = 0;
  for (const bar of text.split('|')) {
    const from = s;
    for (const q of bar.trim().split(/\s+/)) {
      const [p, n] = q.split(':');
      if (!(+n > 0)) throw new Error(`no length: ${q}`);
      if (p !== '-') out.push({ s, n: +n, m: noteOf(p) });
      s += +n;
    }
    if ((s - from) % 16) throw new Error(`a bar of ${s - from} sixteenths: ${bar}`);
  }
  out.len = s;
  return out;
}

// ---- Chords ----

const V = text => text.split(' ').map(noteOf);
const C = {
  // (Close voicings around middle C, each a small step from the ones it follows. The bass has the root.)
  Fmaj9: ['Fmaj9', 'F', V('A3 C4 E4 G4')], Fmaj9lo: ['Fmaj9', 'F', V('G3 A3 C4 E4')], Fmaj7: ['Fmaj7', 'F', V('F3 A3 C4 E4')],
  G: ['Gadd9', 'G', V('A3 B3 D4 G4')], Glo: ['Gadd9', 'G', V('G3 A3 B3 D4')], G13: ['G13', 'G', V('F3 A3 B3 E4')], G6: ['G6', 'G', V('G3 B3 D4 E4')], Gsus: ['Gsus4', 'G', V('G3 C4 D4 G4')],
  Em7: ['Em7', 'E', V('G3 B3 D4 G4')], Em7lo: ['Em7', 'E', V('G3 B3 D4 E4')], Em11: ['Em11', 'E', V('G3 A3 B3 D4')],
  Am9: ['Am9', 'A', V('G3 B3 C4 E4')], Am7: ['Am7', 'A', V('A3 C4 E4 G4')], Am7lo: ['Am7', 'A', V('G3 A3 C4 E4')], Am: ['Am', 'A', V('A3 C4 E4 A4')],
  Dm9: ['Dm9', 'D', V('F3 A3 C4 E4')], Cmaj9: ['Cmaj9', 'C', V('E3 G3 B3 D4')], Cadd9: ['Cadd9', 'C', V('G3 C4 D4 E4')], CE: ['C/E', 'E', V('G3 C4 D4 G4')],
  E7: ['E7#9', 'E', V('G#3 B3 D4 G4')], Gm9: ['Gm9', 'G', V('Bb3 D4 F4 A4')], C13: ['C13', 'C', V('Bb3 D4 E4 A4')], D9: ['D9', 'D', V('F#3 A3 C4 E4')], Bbmaj7: ['Bbmaj7', 'Bb', V('A3 Bb3 D4 F4')]
};
// The notes each chord is made of, for the check that a tune sits on it. (tone: at home; soft: colours it, fine on a beat)
const TONES = { Fmaj9: ['FACEG', 'D'], Fmaj7: ['FACE', 'GD'], Gadd9: ['GBDA', 'E'], G13: ['GBDFAE', ''], G6: ['GBDE', 'A'], Gsus4: ['GCD', 'AE'], Em7: ['EGBD', 'A'], Em11: ['EGBDA', ''], Am9: ['ACEGB', 'D'], Am7: ['ACEG', 'BD'], Am: ['ACE', 'GBD'], Dm9: ['DFACE', 'G'], Cmaj9: ['CEGBD', 'A'], Cadd9: ['CEGD', 'AB'], 'C/E': ['CEGD', 'A'], 'E7#9': ['E^BDG', ''], Gm9: ['G%DFA', 'C'], C13: ['CE%DA', 'G'], D9: ['D&ACE', 'BG'], Bbmaj7: ['%DFA', 'CG'], C: ['CEG', 'DAB'], F: ['FAC', 'GDE'], Gmaj: ['GBD', 'AE'], Dm: ['DFA', 'EGC'], Em: ['EGB', 'DA'] };
const SIGN = { '^': 8, '%': 10, '&': 6 };
const pcs = s => new Set([...s].map(c => SIGN[c] ?? PC[c]));
export const tonesOf = name => { const t = TONES[name]; if (!t) throw new Error(`no tones for ${name}`); return { tone: pcs(t[0]), soft: pcs(t[1]) }; };
// A loop: chords in turn, `each` bars long (or its own share of a bar, [chord, bars]).
const loop = (id, each, ...chords) => ({ id, chords: chords.map(c => (Array.isArray(c[0]) ? c : [c, each])).map(([[name, bass, notes], bars]) => ({ name, bass: PC[bass[0]] + (bass[1] === 'b' ? -1 : bass[1] === '#' ? 1 : 0), notes, bars })) });

// ---- K-pop: bright, syncopated in sixteenths, a hook of a few notes with air round it ----

export const KPOP = {
  // (No half step inside a chord here: a saw holds it, and it rubs. The Rhodes of the D&B below may have one.)
  loops: [
    loop('4536', 1, C.Fmaj9, C.G, C.Em7, C.Am7lo),
    loop('6415', 1, C.Am7, C.Fmaj9lo, C.Cadd9, C.Glo),
    loop('4321', 1, C.Fmaj9, C.Em7, C.Dm9, C.Cmaj9),
    loop('4361', 1, C.Fmaj9, C.E7, C.Am7, [C.Gm9, 0.5], [C.C13, 0.5]),
    loop('2516', 1, C.Dm9, C.G13, C.Cmaj9, C.Am7lo),
    loop('4561', 1, C.Fmaj9, C.G, C.Am7, C.CE),
    loop('6345', 1, C.Am7, C.Em7lo, C.Fmaj9lo, C.Glo),
    loop('1625', 1, C.Cmaj9, C.Am7lo, C.Dm9, C.G13)
  ],
  hooks: [
    { id: 'skip', a: 'G5:3 G5:3 A5:2 G5:2 E5:2 -:2 D5:2 | E5:6 -:4 C5:2 D5:2 E5:2', turn: 'D5:6 -:4 C5:2 D5:2 E5:2', b: 'G5:3 G5:3 A5:2 B5:3 A5:3 G5:2 | E5:3 G5:3 A5:6 -:4' },
    { id: 'fall', a: '-:2 E5:2 G5:2 A5:2 C6:3 A5:3 G5:2 | A5:3 G5:3 E5:4 -:6', turn: 'A5:3 G5:3 D5:4 -:6', b: '-:2 E5:2 G5:2 A5:2 C6:3 A5:3 G5:2 | E5:3 D5:3 C5:6 -:4' },
    { id: 'chant', a: 'A4:2 A4:2 C5:2 A4:1 C5:3 D5:2 C5:2 A4:2 | E5:4 D5:2 C5:2 A4:2 -:6', turn: 'E5:4 D5:2 C5:2 D5:2 -:6', b: 'A4:2 A4:2 C5:2 A4:1 C5:3 D5:2 E5:2 G5:2 | A5:3 G5:3 E5:4 -:6' },
    { id: 'call', a: 'C6:2 B5:2 G5:4 -:2 E5:2 G5:2 -:2 | A5:6 -:2 E5:2 D5:2 E5:2 -:2', turn: 'A5:6 -:2 G5:2 E5:2 D5:2 -:2', b: 'C6:2 B5:2 G5:4 -:2 A5:2 B5:2 -:2 | G5:3 A5:3 E5:6 -:4' },
    { id: 'float', a: 'E5:6 D5:2 E5:2 G5:4 D5:2 | B4:6 A4:2 B4:2 -:6', turn: 'D5:6 B4:2 A4:2 -:6', b: 'E5:6 D5:2 E5:2 G5:4 B5:2 | A5:6 G5:2 E5:2 -:6' },
    { id: 'run', a: 'A5:1 G5:1 E5:2 G5:2 E5:1 D5:1 C5:2 D5:2 E5:4 | -:2 G5:2 E5:2 D5:2 E5:4 -:4', turn: '-:2 G5:2 E5:2 D5:2 C5:4 -:4', b: 'A5:1 G5:1 E5:2 G5:2 E5:1 D5:1 C5:2 D5:2 E5:2 G5:2 | A5:3 G5:3 A5:4 -:6' },
    { id: 'bounce', a: '-:2 G5:2 -:2 G5:2 -:2 A5:2 G5:2 E5:2 | -:2 D5:2 -:2 D5:2 E5:4 -:4', turn: '-:2 D5:2 -:2 E5:2 D5:4 -:4', b: '-:2 G5:2 -:2 G5:2 -:2 A5:2 C6:2 A5:2 | G5:6 E5:2 G5:4 -:4' },
    { id: 'leap', a: 'G4:2 G5:4 E5:4 D5:2 C5:2 D5:2 | E5:6 -:2 G4:2 C5:2 D5:2 -:2', turn: 'D5:6 -:2 G4:2 C5:2 D5:2 -:2', b: 'G4:2 G5:4 A5:4 G5:2 E5:2 G5:2 | A5:6 G5:2 E5:4 -:4' },
    { id: 'step', a: 'E5:3 E5:3 D5:2 E5:4 -:2 C5:2 | D5:3 C5:3 A4:4 -:6', turn: 'D5:3 E5:3 G5:4 -:6', b: 'E5:3 E5:3 D5:2 E5:2 G5:2 A5:2 G5:2 | B5:4 A5:2 G5:4 -:6' },
    { id: 'sway', a: 'A5:3 G5:3 E5:3 G5:3 E5:2 D5:2 | E5:3 D5:3 B4:4 -:6', turn: 'E5:3 D5:3 E5:4 -:6', b: 'A5:3 G5:3 E5:3 G5:3 A5:2 B5:2 | G5:3 E5:3 A5:4 -:6' }
  ],
  // The climb into the hook: its own chords, and a line over them that rises.
  pres: [
    { id: 'stairs', loop: loop('2345', 1, C.Dm9, C.Em7lo, C.Fmaj9lo, C.Gsus), line: 'A4:4 C5:4 D5:2 E5:4 -:2 | G5:4 E5:4 D5:4 -:4 | C5:4 D5:2 E5:4 G5:4 -:2 | G5:4 A5:4 D5:4 -:4' },
    { id: 'knock', loop: loop('4563', 1, C.Fmaj9lo, C.Glo, C.Am7, C.Em7lo), line: 'E5:2 E5:2 E5:2 D5:2 E5:4 -:4 | D5:2 D5:2 D5:2 B4:2 D5:4 -:4 | C5:2 C5:2 C5:2 B4:2 C5:4 E5:4 | D5:4 E5:4 G5:4 -:4' },
    { id: 'lean', loop: loop('2425', 1, C.Dm9, C.Fmaj9lo, C.Am7, C.Gsus), line: '-:4 F5:4 E5:4 D5:4 | E5:8 C5:4 -:4 | -:4 E5:4 D5:4 C5:4 | D5:8 G5:4 -:4' }
  ],
  // The bridge: slower, the band gone.
  bridges: [
    { id: 'dusk', loop: loop('4321b', 1, C.Fmaj9, C.Em7, C.Dm9, C.Cmaj9), line: '-:4 E5:4 D5:4 C5:4 | B4:10 -:6 | -:4 C5:4 A4:4 C5:4 | D5:10 -:6' },
    { id: 'window', loop: loop('6425', 1, C.Am7, C.Fmaj9lo, C.Dm9, C.Gsus), line: 'E5:6 D5:6 B4:4 | C5:10 -:6 | A4:6 C5:6 E5:4 | D5:10 -:6' }
  ],
  // A verse's figure on the chord's own notes: 0 to 3 the voicing from below, 4 and 5 its lowest two an octave up.
  riffs: [
    '3..2..1.3..2..1.|3..2..1.4..3..2.', '0.2.3.2.4.2.3.2.|0.2.3.2.4.3.2.1.', '..3.2..3..2.3...|..3.2..3..4.3.2.', '3.3..3..2.2..2..|3.3..3..4.4..3..',
    '0..1..2..3..2..1|..2..3..4..3..2.', '4...3.2.....2.3.|4...3.2.........', '..2..3....2..4..|..2..3....3..2..'
  ],
  // The chords' rhythm in the hook: X a hit, - held.
  comps: ['X--X--X-..X-X---', 'X-----X---X-----', '..X-..X-..X-..X-', 'X--X--X---------', 'X-X-..X-X-X-..X-', 'X-------..X-----'],
  // The bass: R the root, O an octave over it, 5 its fifth (below), n a step into the next chord, - held.
  bass: {
    four: ['R-..R-R-..R-..n-', 'R--R--R-..R-O-n-', '..R-..R-..R-..O-', 'R-O-..R-O-..R-n-', 'R-----R-R---O-n-'],
    step: ['R-----..R-R---n-', 'R---..R---..O-n-', 'R-------..R-----', 'R---R-....R---n-'],
    club: ['R---..R-R--R--n-', 'R-------R--R--R-', 'R-..R-..R--R--O-']
  },
  // Each kind of beat: what each drum plays. k kick, s snare and clap, h and o hats, p a small wooden thing, z shaker.
  beats: {
    four: {
      bpm: [118, 128], swing: 0.03,
      verse: { k: 'X.......X.x.....|X.....x.X.......', s: '....X.......X...|....X.......X..o', z: 'x-o-x-o-x-o-x-o-', p: '...o......o..o..|...o......o.....' },
      verseMore: { k: 'X.......X.x.....|X.....x.X.......', s: '....X.......X...|....X.......X..o', h: 'x.o.x.o.x.o.x.o.', z: 'x-o-x-o-x-o-x-o-', p: '...o......o..o..|...o......o.....' },
      hook: { k: 'X...X...X...X...|X...X...X...X..o', s: '....X.......X...', h: 'o-x-o-x-o-x-o-x-', o: '..x...x...x...x.', z: 'x-o-x-o-x-o-x-o-', p: '...o..o....o..o.' },
      half: { k: 'X......x..X.....|X..x......X...x.', s: '........X.......', h: 'x-x-x-xxx-x-x-x-|x-x-xxx-x-x-xxxx', p: '....o.......o...' }
    },
    step: {
      bpm: [122, 128], swing: 0.14,
      verse: { k: 'X.........X.....|X......o..X.....', s: '....X.......X...', h: '..x...x...x...x.', p: '...o.....o.....o|.......o.....o..' },
      verseMore: { k: 'X.........X.....|X......o..X.....', s: '....X.......X...', h: '.-x.-.x-.-x.-.x-', z: 'x-o-x-o-x-o-x-o-', p: '...o.....o.....o|.......o.....o..' },
      hook: { k: 'X.........X....o|X......x..X.....', s: '....X.......X...', h: 'o-x-o-x-o-x-o-x-', o: '......x.......x.', z: 'x-o-x-o-x-o-x-o-', p: '...o...o.o...o.o|.o.....o.o....o.' },
      half: { k: 'X.........X..x..|X.....x...X.....', s: '........X.......', h: 'x-x-xxx-x-x-x-x-|x-x-x-x-x-xxx-xx', p: '......o.......o.' }
    },
    club: {
      bpm: [122, 128], swing: 0.05,
      verse: { k: 'X.......X.......|X.......X..x..x.', s: '....X.......X...', h: '..x...x...x...x.', p: '......o..o......' },
      verseMore: { k: 'X...X...X..X..X.', s: '....X.......X...', h: '..x...x...x...x.', p: '......o..o....o.' },
      hook: { k: 'X...X...X..X..X.', s: '....X.......X...', h: 'o-x-o-x-o-x-o-x-', o: '..x.......x.....', z: 'x-o-x-o-x-o-x-o-', p: '..o..o.o..o..o..' },
      half: { k: 'X.....X...x.....|X.....X....x..x.', s: '........X.......', h: 'x-x-x-x-xxx-x-x-|x-xxx-x-x-x-xxxx', p: '...o......o.....' }
    }
  }
};

// ---- Pop-punk: eighths, a tune you could shout, three chords and one that hurts ----

const pow = (name, root) => [name, root, []];
const P = { C: pow('C', 'C'), F: pow('F', 'F'), G: pow('Gmaj', 'G'), Am: pow('Am', 'A'), Dm: pow('Dm', 'D'), Em: pow('Em', 'E') };
export const PUNK = {
  loops: [
    loop('1564', 1, P.C, P.G, P.Am, P.F), loop('1465', 1, P.C, P.F, P.Am, P.G), loop('6415', 1, P.Am, P.F, P.C, P.G), loop('1645', 1, P.C, P.Am, P.F, P.G),
    loop('1345', 1, P.C, P.Em, P.F, P.G), loop('4156', 1, P.F, P.C, P.G, P.Am), loop('4561', 1, P.F, P.G, P.Am, P.C)
  ],
  // Under the verse: often only two chords, so the hook's four feel wide.
  verses: [loop('1145', 1, P.C, P.C, P.F, P.G), loop('1414', 2, P.C, P.F), loop('6644', 2, P.Am, P.F), loop('1155', 1, P.C, P.C, P.G, P.F), loop('6451', 1, P.Am, P.F, P.G, P.C)],
  pres: [loop('4545', 1, P.F, P.G, P.F, P.G), loop('2456', 1, P.Dm, P.F, P.G, P.G), loop('6545', 1, P.Am, P.G, P.F, P.G)],
  // (Where a phrase has two endings, the first that sits on the song's chords is the one it keeps.)
  hooks: [
    { id: 'sing', a: 'E5:2 E5:2 E5:2 D5:2 C5:4 D5:2 E5:2 | G5:6 E5:2 D5:4 -:4', turn: ['G5:6 E5:2 C5:4 -:4', 'B4:4 D5:4 G5:4 -:4'], b: ['E5:2 E5:2 E5:2 G5:2 A5:4 G5:4 | E5:4 D5:4 C5:4 -:4', 'E5:2 E5:2 E5:2 G5:2 A5:4 G5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'climb', a: ['G4:2 C5:2 E5:4 D5:2 C5:2 D5:4 | B4:2 D5:2 G5:4 D5:4 -:4', 'G4:2 C5:2 E5:4 D5:2 C5:2 D5:4 | A4:2 C5:2 G5:4 E5:4 -:4'], turn: ['A4:2 C5:2 A5:4 G5:4 -:4', 'B4:2 D5:2 A5:4 G5:4 -:4'], b: ['G4:2 C5:2 E5:4 G5:2 E5:2 D5:4 | A4:2 C5:2 D5:4 C5:4 -:4', 'G4:2 C5:2 E5:4 G5:2 E5:2 D5:4 | B4:2 D5:2 B5:4 G5:4 -:4'] },
    { id: 'push', a: 'C5:3 C5:3 C5:2 D5:2 E5:4 G5:2 | -:2 G5:2 E5:2 C5:2 D5:4 -:4', turn: ['-:2 G5:2 E5:2 D5:2 C5:4 -:4', '-:2 G5:2 E5:2 D5:2 G5:4 -:4'], b: 'C5:3 C5:3 C5:2 D5:2 E5:4 G5:2 | A5:6 G5:6 -:4' },
    { id: 'high', a: 'C6:4 B5:2 G5:2 A5:4 G5:2 E5:2 | D5:6 E5:2 G5:4 -:4', turn: ['A5:6 G5:2 E5:4 -:4', 'A5:6 G5:2 D5:4 -:4'], b: ['C6:4 B5:2 G5:2 A5:4 G5:4 | E5:2 D5:4 C5:6 -:4', 'C6:4 B5:2 G5:2 A5:4 G5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'again', a: ['E5:2 D5:2 E5:4 G5:2 E5:2 D5:4 | B4:4 D5:4 G5:4 -:4', 'E5:2 D5:2 E5:4 G5:2 E5:2 D5:4 | C5:4 D5:4 G5:4 -:4'], turn: ['C5:4 A4:4 C5:4 -:4', 'D5:4 B4:4 D5:4 -:4'], b: ['E5:2 D5:2 E5:4 G5:2 A5:2 G5:4 | A5:4 G5:4 E5:4 -:4', 'E5:2 D5:2 E5:4 G5:2 A5:2 G5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'lean', a: ['A5:4 A5:2 G5:2 E5:4 D5:2 E5:2 | C5:4 D5:4 C5:4 -:4', 'A5:4 A5:2 G5:2 E5:4 D5:2 E5:2 | D5:4 B4:4 D5:4 -:4'], turn: ['C5:4 D5:4 E5:4 -:4', 'D5:4 E5:4 G5:4 -:4'], b: ['A5:4 A5:2 G5:2 E5:4 G5:4 | A5:2 G5:2 E5:4 D5:4 -:4', 'A5:4 A5:2 G5:2 E5:4 G5:4 | A5:2 G5:2 E5:4 G5:4 -:4'] },
    { id: 'gallop', a: ['G5:2 G5:2 G5:2 E5:2 G5:4 E5:4 | D5:2 D5:2 D5:2 B4:2 D5:4 -:4', 'G5:2 G5:2 G5:2 E5:2 G5:4 E5:4 | C5:2 C5:2 C5:2 A4:2 C5:4 -:4'], turn: ['C5:2 C5:2 C5:2 A4:2 C5:4 -:4', 'D5:2 D5:2 D5:2 E5:2 D5:4 -:4'], b: ['G5:2 G5:2 G5:2 E5:2 G5:4 A5:4 | A5:4 G5:2 E5:2 C5:4 -:4', 'G5:2 G5:2 G5:2 E5:2 G5:4 A5:4 | B5:4 A5:2 G5:2 D5:4 -:4'] },
    { id: 'drop', a: ['G5:6 E5:2 C5:4 E5:4 | D5:6 B4:2 G4:4 -:4', 'G5:6 E5:2 C5:4 E5:4 | F5:6 E5:2 C5:4 -:4'], turn: ['E5:6 C5:2 A4:4 -:4', 'B4:6 D5:2 G5:4 -:4'], b: ['G5:6 E5:2 C5:4 E5:4 | F5:4 E5:4 C5:4 -:4', 'G5:6 E5:2 C5:4 E5:4 | D5:4 E5:4 G5:4 -:4'] }
  ],
  // The rhythm guitars: X a chord left to ring, x one under the heel of the hand, - held.
  strums: {
    verse: ['x-x-x-x-x-x-x-x-', 'X-x-x-X-x-x-X-x-', 'x-x-x-x-x-x-X-x-', 'X-x-x-x-X-x-x-x-'],
    hook: ['X-X-X-X-X-X-X-X-', 'X-----X-X-X-X-X-', 'X-----X---X-X-X-', 'X---X-X---X-X-X-'],
    pre: ['X-------X-------', 'X---------------', 'X-----X---------'],
    wide: ['X---------------|--------X-------', 'X---------------']
  },
  // A picked figure under a verse: 0 the root, 1 its fifth, 2 the octave, 3 the third over it, 4 the fifth over that.
  riffs: ['2.3.4.3.2.3.4.3.', '0.2.1.2.3.2.1.2.', '4.3.2.1.4.3.2.1.', '2.2.4.2.3.2.1.2.', '3...2.3...4.3.2.'],
  bass: ['R-R-R-R-R-R-R-R-|R-R-R-R-R-R-R-n-', 'R-R-R-R-R-R-5-n-', 'R---R-R-R---R-n-', 'R-R-R-O-R-R-R-n-'],
  // Which of the drummer's bars play where.
  beats: [
    { bpm: [160, 176], verse: 'shut', more: 'toms', pre: 'toms', hook: 'open', last: 'ride' },
    { bpm: [166, 180], verse: 'shut', more: 'shut', pre: 'toms', hook: 'open2', last: 'open' },
    { bpm: [168, 184], verse: 'toms', more: 'shut', pre: 'ride', hook: 'open', last: 'skateOpen' },
    { bpm: [172, 185], verse: 'skate', more: 'skate', pre: 'toms', hook: 'open2', last: 'skateOpen' }
  ],
  // Half the speed under the bridge.
  slow: { k: 'X.........x.....|X.....x...X.....', s: '........X.......', r: 'x...x...x...x...' }
};

// ---- D&B: a fast broken beat, long low notes, chords that breathe, a few bells ----

export const DNB = {
  // (Two bars to a chord: at this speed that is one breath.)
  loops: [
    loop('1637', 2, C.Am9, C.Fmaj9lo, C.Cmaj9, C.G6), loop('4351', 2, C.Fmaj9, C.Em7, C.Am9, C.Em11), loop('4167', 2, C.Dm9, C.Am9, C.Fmaj9lo, C.Em7lo),
    loop('6321', 2, C.Fmaj9, C.Em7, C.Dm9, C.Am9), loop('1346', 2, C.Am9, C.Cmaj9, C.Dm9, C.Fmaj9lo), loop('1746', 2, C.Am9, C.G6, C.Dm9, C.Fmaj9lo)
  ],
  hooks: [
    { id: 'lamp', a: 'E5:6 G5:6 A5:4 | E5:8 -:8', turn: 'D5:8 -:8', b: 'E5:6 G5:6 B5:4 | A5:4 G5:4 E5:4 -:4' },
    { id: 'tide', a: 'A4:3 C5:3 E5:6 D5:4 | E5:8 -:8', turn: 'A4:8 -:8', b: 'A4:3 C5:3 E5:6 G5:4 | A5:8 -:8' },
    { id: 'far', a: 'G5:4 -:2 E5:4 -:2 D5:4 | E5:6 -:10', turn: 'A4:6 -:10', b: 'G5:4 -:2 E5:4 -:2 G5:4 | A5:3 G5:3 E5:4 -:6' },
    { id: 'glass', a: 'A4:2 E5:2 -:2 G5:4 -:2 E5:4 | -:2 D5:2 E5:6 -:6', turn: '-:2 D5:2 A4:6 -:6', b: 'A4:2 E5:2 -:2 G5:4 -:2 A5:4 | -:2 G5:2 E5:6 -:6' },
    { id: 'slow', a: 'E5:10 D5:6 | A4:10 -:6', turn: 'E5:10 -:6', b: 'E5:10 G5:6 | A5:10 -:6' },
    { id: 'drip', a: 'A5:2 -:4 G5:2 -:4 E5:4 | -:4 D5:2 E5:4 -:6', turn: '-:4 D5:2 G4:4 -:6', b: 'A5:2 -:4 G5:2 -:4 E5:4 | G5:3 A5:3 E5:4 -:6' }
  ],
  // The Rhodes: X a chord, - held; the echo fills what's left.
  comps: ['X-----..........|......X---......', 'X---------......|..X---..........', 'X-....X---......|X-....X-........', '..X-....X-----..|................', 'X-------X-......|..........X---..'],
  // A picked figure on the chord, all through the song: 0 to 3 its notes from below, 4 and 5 the lowest two an octave up.
  riffs: ['0..2..3.1..2..4.', '3..2..1.3..2..4.|3..2..1.4..3..2.', '0.2.3.2.4.2.3.2.', '..3..2..4..3..2.', '4...3.2...3.2.1.|4...3.2...4.3.2.'],
  // The low end, two bars: R root, O octave over, 5 fifth over, n a step into the next.
  bass: ['R---------R-----|R-------..R-O-n-', 'R-----..R-------|..R---..R---5-n-', 'R---------------|R---------R---n-', 'R---..R---..R---|R---..R---O---n-', 'R-------..R---R-|--..R-----R---n-'],
  // The two-step under everything, and the drummer's bars over it.
  step: { k: ['X.........X.....|X.........X.....', 'X.........X.....|X..o......X.....', 'X.........X.....|..X.......X.....'], s: '....X.......X...' },
  breaks: [['amen', 'amenRide'], ['roll', 'amen2'], ['amen2', 'amenRide'], ['step', 'roll'], ['amen', 'roll']],
  bpm: [170, 175]
};
