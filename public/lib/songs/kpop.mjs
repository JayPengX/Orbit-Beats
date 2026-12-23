// K-pop: bright, syncopated in sixteenths, a hook of a few notes with air round it.

import { C, loop, tune, chordsOver, under, strays } from './book.mjs';
import { page, pair, bandOf, bound, laid, marks, hits, HARD, LEAD, deep, stepUnder, below, clear, told } from './page.mjs';
import { FX, bassGuitar, hp, pk, hi, lo, rec, made, saws, pluck, air, rhodes, sub, body, sung, picked, chops } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  // (No half step inside a chord here: a saw holds it, and it rubs. A Rhodes may have one, as in D&B.)
  loops: [
    loop('4536', 1, C.Fmaj9, C.G, C.Em7, C.Am7lo),
    loop('6415', 1, C.Am7, C.Fmaj9lo, C.Cadd9, C.Glo),
    loop('4321', 1, C.Fmaj9, C.Em7, C.Dm9, C.Cmaj9),
    loop('4361', 1, C.Fmaj9, C.E7, C.Am7, [C.Gm9, 0.5], [C.C13, 0.5]),
    loop('2516', 1, C.Dm9, C.G13, C.Cmaj9, C.Am7lo),
    loop('4561', 1, C.Fmaj9, C.G, C.Am7, C.CE),
    loop('6345', 1, C.Am7, C.Em7lo, C.Fmaj9lo, C.Glo),
    loop('1625', 1, C.Cmaj9, C.Am7lo, C.Dm9, C.G13),
    loop('1345', 1, C.Cadd9, C.Em7lo, C.Fmaj9lo, C.Glo),
    loop('4566', 1, C.Fmaj9, C.G, C.Am7, C.Am7lo),
    loop('2536', 1, C.Dm9, C.G13, C.Em7lo, C.Am7lo)
  ],
  hooks: [
    { id: 'skip', a: 'G5:3 G5:3 A5:2 G5:2 E5:2 -:2 D5:2 | E5:6 -:4 C5:2 D5:2 E5:2', turn: 'D5:6 -:4 C5:2 D5:2 E5:2', b: 'G5:3 G5:3 A5:2 B5:3 A5:3 G5:2 | E5:3 G5:3 A5:6 -:4' },
    { id: 'fall', a: '-:2 E5:2 G5:2 B5:2 C6:3 A5:3 G5:2 | E5:3 G5:3 E5:4 -:6', turn: 'E5:3 G5:3 D5:4 -:6', b: '-:2 E5:2 G5:2 B5:2 C6:3 A5:3 G5:2 | E5:3 D5:3 C5:6 -:4' },
    { id: 'chant', a: 'A4:2 A4:2 C5:2 A4:1 C5:3 D5:2 C5:2 A4:2 | E5:4 D5:2 C5:2 A4:2 -:6', turn: 'E5:4 D5:2 C5:2 D5:2 -:6', b: 'A4:2 A4:2 C5:2 A4:1 C5:3 D5:2 E5:2 G5:2 | A5:3 G5:3 E5:4 -:6' },
    { id: 'call', a: 'C6:2 B5:2 G5:4 -:2 E5:2 G5:2 -:2 | A5:6 -:2 E5:2 D5:2 E5:2 -:2', turn: 'A5:6 -:2 G5:2 E5:2 D5:2 -:2', b: 'C6:2 B5:2 G5:4 -:2 A5:2 B5:2 -:2 | G5:3 A5:3 E5:6 -:4' },
    { id: 'float', a: 'E5:6 D5:2 E5:2 G5:4 D5:2 | B4:6 A4:2 B4:2 -:6', turn: 'D5:6 B4:2 A4:2 -:6', b: 'E5:6 D5:2 E5:2 G5:4 B5:2 | A5:6 G5:2 E5:2 -:6' },
    { id: 'run', a: 'A5:1 G5:1 E5:2 G5:2 E5:1 D5:1 C5:2 D5:2 E5:4 | -:2 G5:2 E5:2 D5:2 E5:4 -:4', turn: '-:2 G5:2 E5:2 D5:2 C5:4 -:4', b: 'A5:1 G5:1 E5:2 G5:2 E5:1 D5:1 C5:2 D5:2 E5:2 G5:2 | A5:3 G5:3 A5:4 -:6' },
    { id: 'bounce', a: '-:2 G5:2 -:2 G5:2 -:2 A5:2 G5:2 E5:2 | -:2 D5:2 -:2 D5:2 E5:4 -:4', turn: '-:2 D5:2 -:2 E5:2 D5:4 -:4', b: '-:2 G5:2 -:2 G5:2 -:2 A5:2 C6:2 A5:2 | G5:6 E5:2 G5:4 -:4' },
    { id: 'leap', a: 'G4:2 G5:4 E5:4 D5:2 C5:2 D5:2 | E5:6 -:2 G4:2 C5:2 D5:2 -:2', turn: 'D5:6 -:2 G4:2 C5:2 D5:2 -:2', b: 'G4:2 G5:4 A5:4 G5:2 E5:2 G5:2 | A5:6 G5:2 E5:4 -:4' },
    { id: 'step', a: 'E5:3 E5:3 D5:2 E5:4 -:2 C5:2 | D5:3 C5:3 A4:4 -:6', turn: 'D5:3 E5:3 G5:4 -:6', b: 'E5:3 E5:3 D5:2 E5:2 G5:2 A5:2 G5:2 | B5:4 A5:2 G5:4 -:6' },
    { id: 'sway', a: 'A5:3 G5:3 E5:3 G5:3 E5:2 D5:2 | E5:3 D5:3 B4:4 -:6', turn: 'E5:3 D5:3 E5:4 -:6', b: 'A5:3 G5:3 E5:3 G5:3 A5:2 B5:2 | G5:3 E5:3 A5:4 -:6' },
    { id: 'spark', a: 'E5:1 G5:1 A5:2 -:2 G5:2 E5:2 G5:2 -:2 D5:2 | E5:6 -:10', turn: 'D5:2 C5:2 A4:4 -:8', b: ['E5:1 G5:1 A5:2 -:2 G5:2 E5:2 G5:2 -:2 A5:2 | B5:3 A5:3 G5:2 -:8', 'E5:1 G5:1 A5:2 -:2 G5:2 E5:2 G5:2 -:2 A5:2 | A5:3 G5:3 E5:2 -:8'] },
    { id: 'glow', a: 'A5:6 G5:2 E5:4 G5:4 | D5:6 E5:2 -:8', turn: 'A4:6 D5:2 -:8', b: ['A5:6 G5:2 E5:4 C6:4 | B5:6 A5:2 -:8', 'A5:6 G5:2 E5:4 C6:4 | A5:6 G5:2 -:8', 'A5:6 G5:2 E5:4 A5:4 | G5:6 E5:2 -:8'] },
    { id: 'wink', a: '-:2 A5:1 A5:1 G5:2 E5:2 -:2 A5:1 A5:1 G5:2 E5:2 | D5:3 E5:3 G5:2 -:8', turn: 'D5:3 E5:3 A4:2 -:8', b: ['-:2 A5:1 A5:1 G5:2 E5:2 -:2 A5:1 A5:1 B5:2 A5:2 | G5:3 E5:3 A5:2 -:8', '-:2 A5:1 A5:1 G5:2 E5:2 -:2 A5:1 A5:1 G5:2 A5:2 | G5:3 E5:3 D5:2 -:8'] },
    { id: 'mirror', a: 'G5:2 C5:2 G5:2 A5:4 G5:2 E5:4 | D5:3 E5:3 D5:4 -:6', turn: 'D5:3 E5:3 A4:4 -:6', b: 'G5:2 C5:2 G5:2 A5:4 G5:2 A5:4 | G5:3 A5:3 E5:4 -:6' },
    { id: 'neon', a: 'D5:2 D5:2 E5:2 G5:4 E5:2 D5:2 E5:2 | -:2 G5:2 A5:2 G5:4 -:6', turn: '-:2 E5:2 D5:2 A4:4 -:6', b: ['D5:2 D5:2 E5:2 G5:4 A5:2 G5:2 A5:2 | -:2 B5:2 A5:2 G5:4 -:6', 'D5:2 D5:2 E5:2 G5:4 A5:2 G5:2 A5:2 | -:2 G5:2 A5:2 E5:4 -:6'] },
    { id: 'tiptoe', a: 'E5:2 -:2 E5:2 D5:2 E5:2 -:2 G5:2 E5:2 | D5:2 -:2 D5:2 A4:2 D5:2 -:6', turn: 'A4:2 -:2 D5:2 E5:2 D5:2 -:6', b: 'E5:2 -:2 E5:2 D5:2 E5:2 -:2 G5:2 A5:2 | G5:2 -:2 E5:2 G5:2 A5:2 -:6' },
    { id: 'horizon', a: 'G4:4 D5:4 E5:6 D5:2 | G5:4 E5:4 D5:4 -:4', turn: 'A4:4 D5:4 E5:4 -:4', b: 'G4:4 D5:4 E5:6 G5:2 | A5:4 G5:4 E5:4 -:4' },
    { id: 'zip', a: 'A5:2 E5:1 G5:3 E5:2 A5:2 E5:1 G5:3 E5:2 | D5:2 E5:2 G5:4 -:8', turn: 'D5:2 E5:2 A4:4 -:8', b: 'A5:2 E5:1 G5:3 E5:2 A5:2 G5:1 A5:3 B5:2 | A5:2 G5:2 E5:4 -:8' },
    { id: 'ferris', a: ['C6:3 G5:3 E5:2 G5:4 E5:4 | D5:3 E5:3 D5:2 -:8', 'A5:3 G5:3 D5:2 G5:4 E5:4 | D5:3 E5:3 D5:2 -:8'], turn: 'A4:3 D5:3 E5:2 -:8', b: ['C6:3 G5:3 E5:2 G5:4 A5:4 | B5:3 A5:3 G5:2 -:8', 'A5:3 G5:3 D5:2 G5:4 A5:4 | A5:3 G5:3 E5:2 -:8'] },
    { id: 'balloon', a: 'D5:2 E5:2 G5:2 A5:2 -:2 G5:2 E5:4 | D5:2 E5:2 D5:2 A4:4 -:6', turn: 'A4:2 D5:2 E5:2 D5:4 -:6', b: 'D5:2 E5:2 G5:2 A5:2 -:2 B5:2 A5:4 | G5:2 A5:2 G5:2 E5:4 -:6' },
    { id: 'heartbeat', a: 'G5:2 G5:1 -:1 G5:2 E5:2 A5:2 G5:2 E5:4 | D5:2 D5:1 -:1 D5:2 A4:2 D5:4 -:4', turn: 'D5:2 D5:1 -:1 E5:2 D5:2 A4:4 -:4', b: ['G5:2 G5:1 -:1 G5:2 E5:2 A5:2 G5:2 A5:4 | B5:2 B5:1 -:1 A5:2 G5:2 E5:4 -:4', 'G5:2 G5:1 -:1 G5:2 E5:2 A5:2 G5:2 A5:4 | A5:2 A5:1 -:1 G5:2 E5:2 D5:4 -:4'] },
    { id: 'swerve', a: 'E5:3 G5:3 A5:3 G5:3 E5:4 | -:2 D5:2 A4:2 D5:2 G5:2 -:6', turn: '-:2 D5:2 E5:2 D5:2 A4:2 -:6', b: 'E5:3 G5:3 A5:3 G5:3 A5:4 | -:2 G5:2 A5:2 G5:2 E5:2 -:6' },
    { id: 'kite', a: 'A5:2 A5:2 A5:2 G5:4 E5:2 G5:2 E5:2 | D5:8 -:8', turn: 'A4:8 -:8', b: 'A5:2 A5:2 A5:2 G5:4 E5:2 G5:2 A5:2 | E5:8 -:8' },
    { id: 'echoes', a: 'G5:2 E5:2 D5:4 -:8 | G5:2 E5:2 A5:4 -:8', turn: 'E5:2 D5:2 A4:4 -:8', b: ['G5:2 E5:2 D5:4 -:2 E5:2 G5:2 A5:2 | B5:4 A5:2 G5:2 A5:4 -:4', 'G5:2 E5:2 D5:4 -:2 E5:2 G5:2 A5:2 | A5:4 G5:2 E5:2 G5:4 -:4'] }
  ],
  // The climb into the hook: its own chords, and a line over them that rises.
  pres: [
    { id: 'stairs', loop: loop('2345', 1, C.Dm9, C.Em7lo, C.Fmaj9lo, C.Gsus), line: 'A4:4 C5:4 D5:2 E5:4 -:2 | G5:4 E5:4 D5:4 -:4 | C5:4 D5:2 E5:4 G5:4 -:2 | G5:4 A5:4 D5:4 -:4' },
    { id: 'knock', loop: loop('4563', 1, C.Fmaj9lo, C.Glo, C.Am7, C.Em7lo), line: 'E5:2 E5:2 E5:2 D5:2 E5:4 -:4 | D5:2 D5:2 D5:2 B4:2 D5:4 -:4 | C5:2 C5:2 C5:2 B4:2 C5:4 E5:4 | D5:4 E5:4 G5:4 -:4' },
    { id: 'lean', loop: loop('2425', 1, C.Dm9, C.Fmaj9lo, C.Am7, C.Gsus), line: '-:4 F5:4 E5:4 D5:4 | E5:8 C5:4 -:4 | -:4 E5:4 D5:4 C5:4 | D5:8 G5:4 -:4' },
    { id: 'glide', loop: loop('4645', 1, C.Fmaj9lo, C.Am7, C.Fmaj9, C.Gsus), line: 'C5:6 D5:2 E5:4 -:4 | E5:6 D5:2 C5:4 -:4 | C5:6 D5:2 E5:4 G5:4 | A5:6 G5:6 -:4' },
    { id: 'tick', loop: loop('2455', 1, C.Dm9, C.Fmaj9lo, C.Gsus, C.Glo), line: 'A4:2 A4:2 C5:2 A4:2 D5:4 -:4 | A4:2 A4:2 C5:2 A4:2 E5:4 -:4 | D5:2 D5:2 E5:2 D5:2 G5:4 -:4 | G5:4 A5:4 B5:4 -:4' }
  ],
  // The bridge: slower, the band gone.
  bridges: [
    { id: 'dusk', loop: loop('4321b', 1, C.Fmaj9, C.Em7, C.Dm9, C.Cmaj9), line: '-:4 E5:4 D5:4 C5:4 | B4:10 -:6 | -:4 C5:4 A4:4 C5:4 | D5:10 -:6' },
    { id: 'window', loop: loop('6425', 1, C.Am7, C.Fmaj9lo, C.Dm9, C.Gsus), line: 'E5:6 D5:6 B4:4 | C5:10 -:6 | A4:6 C5:6 E5:4 | D5:10 -:6' },
    { id: 'snow', loop: loop('1465b', 1, C.Cmaj9, C.Fmaj9, C.Am7lo, C.Gsus), line: 'G4:4 B4:4 D5:4 E5:4 | C5:10 -:6 | E5:6 D5:6 C5:4 | D5:10 -:6' },
    { id: 'letter', loop: loop('2345b', 1, C.Dm9, C.Em7, C.Fmaj9, C.G), line: 'A4:6 C5:6 E5:4 | D5:6 B4:6 -:4 | C5:6 E5:6 G5:4 | A5:6 G5:6 -:4' }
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

// ---- Its songs ----

const FORMS = [
  [['intro', 4], ['verse', 8], ['verse', 8, { more: true }], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { half: true }], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['bridge', 8], ['hook', 8, { thin: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['tease', 8], ['verse', 8], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['bridge', 8], ['pre', 4], ['hook', 8, { more: true, last: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 8], ['verse', 8], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { half: true }], ['verse', 8, { more: true }], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['bridge', 8], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, kind = pick(['four', 'four', 'step', 'club']), beat = B.beats[kind], pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace;
  const { hook, loop, lead } = pair(B, ask, pick), pre = pick(B.pres), bridge = pick(B.bridges);
  // (The verse on the hook's chords, or on others that share its feel.)
  const others = R.random() < 0.45 ? loop : pick(B.loops), verseLoop = ask.jam ? loop : others, band = bandOf(BANDS, ask, pick), top = Math.max(...lead.map(q => q.m)), key = R.int(77 - top, 83 - top) + (ask.shift || 0);
  const P = page(R, { bpm, swing: beat.swing }, ask), form = laid(pick(FORMS), bpm, ask), riffs = [pick(B.riffs), pick(B.riffs)], comp = pick(B.comps), low = [pick(B.bass[kind]), pick(B.bass[kind])], lift = R.random() < 0.35 ? pick([1, 2]) : 0;
  const bars = form.at(-1).at + form.at(-1).bars, LO = 28 - key;   // (the bass's lowest E, in the key it is written in)

  const drums = (S, pat, from, n, skip = []) => { for (const [d, line] of Object.entries(pat)) if (!skip.includes(d)) marks(line, n, hits((s, c) => P.hit({ k: 'kick', s: 'snare', h: 'hats', o: 'hats', z: 'shake', p: 'perc' }[d], (S.at + from) * 16 + s, d, HARD[c] * (0.93 + 0.07 * R.random())))); };
  const bass = (S, chords, pattern, from, n, v = 0.85) => marks(pattern, n, (s, c, len) => {
    const q = under(chords, from * 16 + s), next = under(chords, (from * 16 + s + 16 - (s % 16)) % (S.bars * 16)) || q, root = deep(q.bass, LO), m = c === 'O' ? root + 12 : c === '5' ? (root - 5 >= LO ? root - 5 : root + 7) : c === 'n' ? stepUnder(deep(next.bass, LO) + (deep(next.bass, LO) - root < -6 ? 12 : 0), 0) : root;
    P.note('bass', (S.at + from) * 16 + s, len, m, v * (s % 16 === 0 ? 1 : 0.9), { gap: 0.02 });
  });
  const riff = (S, chords, pattern, from, n, v, id = 'riff') => marks(pattern, n, (s, c) => { const q = under(chords, from * 16 + s), k = +c; P.note(id, (S.at + from) * 16 + s, 2, k < 4 ? q.notes[k] : q.notes[k - 4] + 12, v * (s % 4 ? 0.88 : 1)); });
  const pad = (S, chords, from, to, v, id = 'pad') => { for (const c of chords) if (c.s >= from * 16 && c.s < to * 16) for (const m of c.notes) P.note(id, S.at * 16 + c.s, Math.min(c.n, to * 16 - c.s), m, v); };
  const stabs = (S, chords, pattern, n, v, id = 'chords') => marks(pattern, n, (s, c, len) => { const q = under(chords, s); for (const m of q.notes) P.note(id, S.at * 16 + s, Math.min(len, q.s + q.n - s), m, v * (s % 16 === 0 ? 1 : 0.9), { gap: 0.015 }); });
  const tuneAt = (id, bar, notes, v, up = 0) => { for (const q of notes) P.note(id, bar * 16 + q.s, q.n, q.m + up, v * (q.s % 8 === 0 ? 1 : 0.93), { gap: 0.01 }); };
  const fill = (S, n = 1) => { const b = (S.at + S.bars - n) * 16; P.turn(S.at + S.bars - n); [['....X.......X.xX', '..............x.'], ['....X...x.x.xxXX', ''], ['....X.....x.X.x.', '......x.......x.'], ['....X..x..x.X.XX', '']][Math.floor(R.random() * 4)].forEach((line, i) => marks(line || '................', 1, hits((s, c) => P.hit(i ? 'hats' : 'snare', b + s, i ? 'o' : 's', HARD[c] * 0.9)))); };
  const cut = (id, from, to) => { const l = P.parts.get(id); if (l) for (let i = l.length - 1; i >= 0; i--) { if (l[i].t >= from / 4 - 0.01 && l[i].t < to / 4 - 0.01) l.splice(i, 1); else if (l[i].d && l[i].t < from / 4 && l[i].t + l[i].d > from / 4) l[i].d = from / 4 - l[i].t; } };
  const into = S => { P.hit('fx', S.at * 16, 'crash', 0.8); };
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], up = S.last ? lift : 0, start = P.parts, before = new Map([...start].map(([k, v]) => [k, v.length]));
    if (S.kind === 'intro' || S.kind === 'tease') {
      const c = chordsOver(loop, S.bars);
      riff(S, c, riffs[0], 0, S.bars, 0.75);
      pad(S, c, 0, S.bars, 0.55);
      if (S.kind === 'tease') tuneAt('soft', S.at, lead, 0.7), marks('..x...x...x...x.', 4, hits((s, m) => P.hit('hats', (S.at + 4) * 16 + s, 'h', HARD[m] * 0.8)));
      else if (S.bars > 4) tuneAt('soft', S.at + 4, lead.filter(q => q.s < 32 || (q.s >= 48 && q.s < 64)), 0.65);
      P.hit('fx', (S.at + S.bars) * 16 - LEAD.suck, 'suck', 0.8);
    } else if (S.kind === 'verse') {
      const c = chordsOver(S.half ? loop : verseLoop, S.bars), pat = S.half ? beat.half : S.more ? beat.verseMore : beat.verse;
      drums(S, pat, 0, S.bars - 1); drums(S, pat, S.bars - 1, 1, ['s']); fill(S);
      bass(S, c, low[S.half ? 1 : 0], 0, S.bars, 0.8);
      riff(S, c, riffs[S.half ? 1 : 0], 0, S.bars, S.more ? 0.8 : 0.72, S.half ? 'soft2' : 'riff');
      if (S.more || S.half) pad(S, c, 0, S.bars, 0.5);
      // (An answer at the end of each four bars, where a singer would breathe: the hook's own first bar, low and quiet, if it sits.)
      if (S.more) for (const b of [3, 7]) for (const from of [0, 16, 48]) { const lick = lead.filter(q => q.s >= from && q.s < from + 16).map(q => ({ ...q, s: q.s - from })); if (!strays(lick.map(q => ({ ...q, s: q.s + b * 16 })), c).length) { tuneAt('soft', S.at + b, lick, 0.6, -12); break; } }
      if (form[i - 1]?.kind !== 'verse') into(S);
    } else if (S.kind === 'pre') {
      const c = chordsOver(pre.loop, S.bars), line = tune(pre.line), calm = S.bars === 8 ? 4 : 0;
      pad(S, c, 0, S.bars, 0.62);
      riff(S, c, riffs[0], 0, S.bars, 0.7);
      for (const q of c) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.75, { gap: 0.03 });
      for (let b = 0; b < S.bars; b += 4) tuneAt('soft', S.at + b, line, b ? 0.85 : 0.72);
      if (calm) marks('....X.......X...', calm, hits((s, m) => P.hit('snare', S.at * 16 + s, 's', HARD[m] * 0.8))), marks('x-o-x-o-x-o-x-o-', calm, hits((s, m) => P.hit('shake', S.at * 16 + s, 'z', HARD[m])));
      // The build: hits twice as close every so often, louder, then a beat of nothing.
      const b0 = (S.at + S.bars - 4) * 16;
      for (let b = 0; b < 4; b++) P.turn(b0 / 16 + b, 'build');
      for (let s = 0; s < 60; s += s < 32 ? 4 : s < 48 ? 2 : 1) P.hit('snare', b0 + s, 's', 0.35 + 0.5 * (s / 60)), s < 48 && s % 4 === 0 && P.hit('kick', b0 + s, 'k', 0.8);
      P.hit('fx', (S.at + S.bars) * 16 - LEAD.rise, 'rise', 0.9);
      const stop = (S.at + S.bars) * 16 - 4;
      for (const id of ['pad', 'riff', 'bass', 'soft', 'kick', 'shake']) cut(id, stop, stop + 4);
    } else if (S.kind === 'hook') {
      const c = chordsOver(loop, S.bars);
      if (S.thin) {
        pad(S, c, 0, 8, 0.6); riff(S, c, riffs[1], 0, 8, 0.7, 'soft2'); tuneAt('lead', S.at, lead, 0.82);
        marks('....X.......X...', 7, hits((s, m) => P.hit('snare', S.at * 16 + s, 's', HARD[m] * 0.75))); P.hit('fx', (S.at + 4) * 16, 'rise', 0.8);
        P.turn(S.at + 7, 'build');
        for (let s = 0; s < 16; s += s < 8 ? 2 : 1) P.hit('snare', (S.at + 7) * 16 + s, 's', 0.4 + 0.4 * (s / 16));
        for (const q of c) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.7, { gap: 0.03 });
      } else {
        drums(S, beat.hook, 0, 7); drums(S, beat.hook, 7, 1, ['s', 'o']); fill(S);
        bass(S, c, low[1], 0, 8, 0.95);
        stabs(S, c, comp, 8, 0.85);
        riff(S, c, riffs[1], 0, 8, 0.6);
        if (S.more) pad(S, c, 0, 8, 0.6);
        tuneAt('lead', S.at, lead, 0.95);
        // (The second time round it has company: a voice under it, and over the last phrase an octave.)
        if (S.more) tuneAt('harm', S.at, lead.filter(q => q.s >= (S.last ? 0 : 32)).map(q => ({ ...q, m: below(q.m, under(c, q.s)) })), 0.7);
        into(S); P.hit('fx', S.at * 16, 'boom', 0.8);
        // (The tune is what a hook is for: the figure and the chords step back under it.)
        P.ride(['riff'], S, -4); P.ride(['chords'], S, -1);
      }
    } else if (S.kind === 'bridge') {
      const c = chordsOver(bridge.loop, S.bars), line = tune(bridge.line);
      pad(S, c, 0, S.bars, 0.6); pad(S, c, 0, S.bars, 0.62, 'soft2');
      for (let b = 0; b < S.bars; b += 4) tuneAt('soft', S.at + b, line, 0.8);
      for (const q of c) if (q.s >= 64) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.65, { gap: 0.03 });
      marks('....x.......x...', S.bars - 4, hits((s, m) => P.hit('perc', (S.at + 4) * 16 + s, 'p', HARD[m])));
      into(S); P.hit('fx', (S.at + S.bars) * 16 - LEAD.rise2, 'rise2', 0.7);
      if (next?.kind === 'hook' && !next.thin) for (const id of ['pad', 'soft2', 'bass', 'soft', 'perc']) cut(id, (S.at + S.bars) * 16 - 4, (S.at + S.bars) * 16);
    } else {
      const c = chordsOver(loop, S.bars);
      riff(S, c, riffs[0], 0, S.bars, 0.72); pad(S, c, 0, S.bars, 0.55);
      tuneAt('soft', S.at, lead.filter(q => q.s < 32), 0.7);
      if (S.bars > 4) drums(S, beat.verse, 0, S.bars - 4, ['s']);
      into(S);
      // (Home: the key's own chord, left to ring.)
      const end = (S.at + S.bars) * 16; for (const id of ['riff', 'pad', 'soft']) cut(id, end - 16, end);
      for (const m of [52, 55, 59, 62, 67]) P.note('riff', end - 16, 26, m, 0.8), P.note('pad', end - 16, 26, m, 0.55);
      P.note('bass', end - 16, 22, deep(0, LO), 0.8);
    }
    if (up) for (const [id, l] of P.parts) for (const q of l.slice(before.get(id) || 0)) if (q.m != null) q.m += up;
  });
  clear(P, ['pad', 'chords', 'soft2'], ['lead', 'soft', 'harm']);
  return bound(P, band, KITS, key, form, bars, { swing: beat.swing, info: { hook: hook.id, loop: loop.id, verse: verseLoop.id, pre: pre.id, bridge: bridge.id, beat: kind, lift } });
}

// ---- Its kits ----

const KITS = {
  // K-pop: a tight electronic kick, a clap over a real snare, small bright tops.
  pop: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 235, end: 51, fall: 0.021, hold: 0.05, len: 0.1, click: 0.45, drive: 1.5 })), rec('punk.kick', { db: -9, eq: [hp(1100)], len: 0.12 })], db: 0 },
    s: { layers: [made((V, sr) => V.clap(sr, { hz: 1350, tail: 0.085 })), rec('punk.snare', { semi: 3, len: 0.2, db: -1, eq: [hp(190)] }), made((V, sr) => V.crack(sr, { hz: 215, tone: 0.06, noise: 0.45, tail: 0.08 }), { db: -5 })], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.02, hz: 7600 })), rec('punk.hat', { db: -7, len: 0.07, eq: [hp(5000)] })], db: 0, pan: 0.12 },
    o: { layers: [made((V, sr) => V.tick(sr, { d: 0.075, hz: 7000 })), rec('punk.open', { db: -4, len: 0.2, eq: [hp(4500)] })], db: 0, pan: -0.1, choke: ['h'] },
    z: { layers: [rec('perc.shaker1', { eq: [hp(3500)] })], db: 0, pan: -0.35 },
    p: { layers: [rec('tr808.rim', { eq: [hp(500)] })], db: 0, pan: 0.4 }
  },
  // The lighter one: a round kick, a snap, a rim.
  air: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 170, end: 47, fall: 0.028, hold: 0.06, len: 0.13, click: 0.25, drive: 0.9 })), rec('brk.kick', { db: -10, eq: [hp(900)], len: 0.1 })], db: 0 },
    s: { layers: [made((V, sr) => V.snap(sr), { db: -2 }), rec('brk.snare', { semi: 1, len: 0.16, eq: [hp(200)] }), made((V, sr) => V.clap(sr, { hz: 1700, tail: 0.06, seed: 8 }), { db: -6 })], db: 0 },
    h: { layers: [rec('brk.hat', { len: 0.06, eq: [hp(4500)] }), made((V, sr) => V.tick(sr, { d: 0.016, hz: 8200, tone: 0.25 }), { db: -4 })], db: 0, pan: 0.15 },
    o: { layers: [rec('brk.open', { len: 0.16, eq: [hp(4500)] })], db: 0, pan: -0.12, choke: ['h'] },
    z: { layers: [rec('perc.shaker2', { eq: [hp(3500)] })], db: 0, pan: -0.35 },
    p: { layers: [rec('punk.side', { semi: 4, len: 0.09 })], db: 0, pan: 0.42 }
  }
};

// ---- Its bands ----

const kpopDrums = {
  kick: { group: 'drums', play: 'drums', db: 0 }, snare: { group: 'drums', play: 'drums', db: -2, room: -15, plate: -24 }, hats: { group: 'drums', play: 'drums', db: -13.5, tail: 0.6 },
  shake: { group: 'drums', play: 'drums', db: -21, tail: 0.6 }, perc: { group: 'drums', play: 'drums', db: -15, room: -14, echo: -20, tail: 1 }, fx: { group: 'music', play: 'sound', db: -7, plate: -16, tail: 8 }
};
const kpopMix = {
  groups: { drums: { comp: { thr: -10, ratio: 2.2, atk: 0.018, rel: 0.09, mix: 0.6 }, drive: 0.15 }, bass: { comp: { thr: -20, ratio: 3, atk: 0.012, rel: 0.12 } }, music: { eq: [hp(130), pk(400, -1.5, 0.8)] }, lead: {} },
  rooms: { plate: { secs: 1.7, damp: 5600, pre: 0.022, gain: 0.9, lowCut: 300 }, room: { secs: 0.35, gain: 0.8 }, echo: { back: 0.32, gain: 0.8, dark: 3600 }, duck: 0.35 },
  master: { eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 2)] }
};

export const BANDS = [
  {
    id: 'bright', kit: 'pop', ...kpopMix, parts: {
      ...kpopDrums,
      bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.5, sync: true }], amp: [0.003, 0.3, 0.6, 0.04], lp: { f: 240, env: 2.3, a: 0.001, d: 0.11, s: 0.25, q: 1.1, poles: 4, vel: 0.8, key: 0.5 }, drive: 0.5 }, eq: [hp(90), pk(900, 2, 1)], lv: -19.5, duck: 0.5, duckFor: 0.4 }, sub({ lv: -17, duck: 0.75, duckFor: 0.45 }), body({ duck: 0.6, duckFor: 0.45 })],
      chords: [saws(4600, { lv: -21.5, duck: 0.72, duckFor: 0.8, plate: -17, eq: [pk(380, -2, 0.8), hi(7000, 1.5)] }), chops({ lv: -21.5 })],
      pad: air(2400, { lv: -28, duck: 0.6, duckFor: 0.9, plate: -11 }),
      riff: picked('clean', { rel: 0.09, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.4 }, lv: -22, plate: -16, echo: -16, duck: 0.2 }),
      soft: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 6, wide: 0.6 }, { w: 'saw', uni: 3, det: 9, wide: 0.8, g: 0.35 }], amp: [0.004, 0.5, 0.35, 0.14], lp: { f: 1500, env: 1.2, a: 0.002, d: 0.2, s: 0.3, q: 0.8 }, hp: 200 }, lv: -21.5, plate: -12, echo: -13 },
      soft2: rhodes({ lv: -22, plate: -14, duck: 0.2 }),
      lead: [sung({ lv: -20 }), picked('clean', { group: 'lead', lv: -20.5, plate: -14, echo: -14, vib: { hz: 5, cents: 7, after: 0.25 } }), { group: 'lead', play: 'chime', up: 12, shine: true, p: { tail: 0.4, pairs: [{ c: 1, m: 2, i: 0.35, d: 0.12, g: 1, a: 0.28 }] }, eq: [hp(500)], lv: -30, plate: -12, echo: -14 }],
      harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 5, det: 14, wide: 1 }], amp: [0.006, 0.5, 0.6, 0.1], lp: { f: 1500, env: 1.4, a: 0.002, d: 0.2, s: 0.4, q: 0.8 }, hp: 280 }, lv: -23, plate: -13, echo: -18, duck: 0.2 }
    }
  },
  {
    id: 'air', kit: 'air', ...kpopMix, parts: {
      ...kpopDrums,
      bass: [sub({ p: { warm: 0.55 }, lv: -16, duck: 0.55, duckFor: 0.35 }), body({ lv: -19, duck: 0.5, duckFor: 0.35 }), { group: 'bass', play: 'synth', p: { osc: [{ w: 'tri', sync: true }, { w: 'saw', g: 0.3, sync: true }], amp: [0.003, 0.25, 0.35, 0.04], lp: { f: 420, env: 1.8, a: 0.001, d: 0.09, s: 0.2, q: 0.9, poles: 4 } }, eq: [hp(110)], lv: -23, duck: 0.3 }],
      chords: [chops({ lv: -20.5, pan: -0.25 }), rhodes({ lv: -25, duck: 0.3, duckFor: 0.5, plate: -16, echo: -20 })],
      pad: air(3000, { lv: -27, duck: 0.5, duckFor: 0.8, plate: -10 }),
      riff: { play: 'tape', inst: 'piano', rel: 0.12, eq: [hp(220), pk(450, -2, 0.9)], comp: { thr: -26, ratio: 3, atk: 0.01, rel: 0.12 }, lv: -22, plate: -13, echo: -15, duck: 0.2 },
      soft: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 7, wide: 0.7 }, { w: 'square', g: 0.18 }], amp: [0.012, 0.6, 0.5, 0.16], lp: { f: 1900, env: 0.8, a: 0.004, d: 0.25, s: 0.4, q: 0.8 }, hp: 200, vib: { hz: 5, cents: 7, after: 0.3 } }, lv: -21, plate: -11, echo: -13 },
      soft2: pluck(800, { lv: -23.5, echo: -14, plate: -15, spread: 0.3 }),
      lead: sung({ lv: -18, plate: -12, echo: -13 }, { osc: [{ w: 'sine' }, { w: 'tri', g: 0.35, uni: 3, det: 8, wide: 0.8 }], amp: [0.014, 0.6, 0.7, 0.13], lp: { f: 3000, env: 0.3, a: 0.01, d: 0.3, s: 0.6, q: 0.7 } }),
      harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 9, wide: 1 }, { w: 'saw', uni: 3, det: 12, wide: 1, g: 0.3 }], amp: [0.01, 0.5, 0.5, 0.12], lp: { f: 1600, env: 1, a: 0.003, d: 0.2, s: 0.4, q: 0.8 }, hp: 260 }, lv: -23, plate: -11, echo: -17, duck: 0.15 }
    }
  },
  {
    id: 'gloss', kit: 'pop', ...kpopMix, sounds: { s: { layers: [rec('punk.snare', { semi: 1, len: 0.3 }), made((V, sr) => V.clap(sr, { hz: 1500, tail: 0.07 }), { db: -4 })], db: 0 }, p: { layers: [rec('perc.conga2')], db: 0, pan: 0.4 } }, parts: {
      ...kpopDrums,
      bass: bassGuitar(),
      chords: [chops({ lv: -21, pan: 0.35 }), rhodes({ lv: -22.5, duck: 0.3, plate: -18, pan: -0.25 })],
      pad: air(2600, { lv: -28, duck: 0.4, duckFor: 0.8, plate: -11 }),
      riff: { play: 'tape', inst: 'clean', rel: 0.09, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], comp: { thr: -26, ratio: 3.5, atk: 0.004, rel: 0.1 }, chorus: { mix: 0.4 }, lv: -22, plate: -16, echo: -17, pan: 0.25 },
      soft: rhodes({ group: 'lead', up: 0, lv: -20, plate: -12, echo: -14, sway: null }),
      soft2: rhodes({ lv: -22, plate: -14 }),
      lead: [picked('clean', { group: 'lead', lv: -19, plate: -14, echo: -14, vib: { hz: 5, cents: 7, after: 0.25 } }), sung({ lv: -22 })],
      harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 3, det: 9, wide: 0.9 }], amp: [0.02, 0.6, 0.7, 0.1], lp: { f: 1300, env: 1.3, a: 0.02, d: 0.25, s: 0.5, q: 0.9 }, hp: 260 }, lv: -23, plate: -13, echo: -18 }
    }
  },
  {
    id: 'neon', kit: 'pop', ...kpopMix, sounds: { p: { layers: [rec('perc.claves1', { semi: -3 })], db: 0, pan: 0.4 } }, parts: {
      ...kpopDrums,
      bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', uni: 2, det: 9, wide: 0.3 }, { w: 'square', g: 0.5 }], amp: [0.003, 0.4, 0.7, 0.04], lp: { f: 320, env: 1.9, a: 0.002, d: 0.16, s: 0.35, q: 1.2, poles: 4, vel: 0.8 }, drive: 1.1 }, eq: [hp(110), pk(1100, 2, 1)], lv: -19, duck: 0.55, duckFor: 0.45 }, sub({ p: { warm: 0.4 }, lv: -17, duck: 0.75, duckFor: 0.5 }), body({ duck: 0.6, duckFor: 0.5 })],
      chords: [saws(2600, { lv: -22, duck: 0.8, duckFor: 0.95, plate: -15, echo: -22, eq: [pk(320, -2, 0.8)] }), chops({ lv: -22, echo: -16 })],
      pad: air(1700, { lv: -28, duck: 0.6, duckFor: 0.9, plate: -10 }),
      riff: pluck(620, { lv: -22, duck: 0.3, echo: -13, plate: -17, spread: 0.3 }),
      soft: pluck(1100, { group: 'lead', lv: -21, plate: -12, echo: -12 }),
      soft2: air(2200, { lv: -23, plate: -11, echo: -16 }),
      lead: sung({ lv: -17.5, echo: -12.5 }, { osc: [{ w: 'tri', uni: 3, det: 7, wide: 0.6 }, { w: 'square', semi: -12, g: 0.22 }, { w: 'soft', uni: 3, det: 11, wide: 0.9, g: 0.5 }], amp: [0.005, 0.4, 0.5, 0.11] }),
      harm: pluck(1400, { group: 'lead', lv: -22.5, plate: -13, echo: -15, spread: 0.4 })
    }
  }
];
