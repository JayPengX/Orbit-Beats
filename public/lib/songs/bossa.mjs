// Bossa nova: a nylon guitar with the whole band in its hand, a stick on the rim, and a tune that leans back.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandsOf, bound, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, rhodes, picked, drummer, mix, grand, vibes, nylon, flute, upright, silk } from './rack.mjs';

// ---- What it is made of ----

const own = { rub: true, mid: 61, lo: 50, hi: 73 };
export const BOOK = {
  loops: [
    chain('2516', 'Dm9 G13 Cmaj9 A7b9', own), chain('1225', 'Cmaj9 D13 Dm9 G13', own), chain('6225', 'Am9 D13 Dm9 G13', own), chain('4436', 'Fmaj9 Fm6 Em7 Am9', own), chain('minor', 'Am9 Am9 Dm9 E7b9', own), chain('3625', 'Em7 A7b9 Dm9 G13', own),
    chain('fall', 'Am9 Gm9 Fmaj9 E7b9', own), chain('long', 'Cmaj9:2 D13:2 Dm9 G13 Cmaj9 G13', own), chain('4321', 'Fmaj9 Em7 Dm9 Cmaj9', own), chain('1425', 'Cmaj9 Fmaj9 Dm9 G13', own), chain('6251', 'Am9 Dm9 G13 Cmaj9', own),
    chain('blue', 'Am9 Am9 Dm9 Dm9 Bm7b5 E7b9 Am9 Am9', own)
  ],
  // (A tune here comes in after the beat and hangs over it.)
  hooks: [
    { id: 'shore', a: '-:2 E5:4 D5:2 E5:2 D5:4 A4:2 | D5:10 -:6', turn: '-:2 E5:4 D5:2 A4:8', b: ['-:2 E5:4 D5:2 E5:2 G5:4 A5:2 | G5:6 E5:6 -:4', '-:2 E5:4 D5:2 E5:2 G5:4 A5:2 | G5:6 D5:6 -:4'] },
    { id: 'awning', a: 'G5:6 E5:2 G5:2 E5:4 D5:2 | E5:6 A4:6 -:4', turn: ['D5:6 G4:6 -:4', 'D5:6 B4:6 -:4'], b: ['G5:6 E5:2 G5:2 A5:4 G5:2 | E5:6 D5:6 -:4', 'G5:6 E5:2 G5:2 A5:4 G5:2 | E5:6 G4:6 -:4'] },
    { id: 'tide', a: 'E5:3 D5:3 A4:4 D5:4 E5:2 | -:2 G5:4 E5:4 -:6', turn: ['-:2 E5:4 D5:4 -:6', '-:2 E5:4 A4:4 -:6'], b: 'E5:3 D5:3 A4:4 D5:4 G5:2 | -:2 A5:4 G5:4 -:6' },
    { id: 'hammock', a: 'A5:8 G5:2 E5:4 G5:2 | -:2 E5:4 D5:2 A4:4 -:4', turn: ['-:2 E5:4 D5:2 G4:4 -:4', '-:2 E5:4 D5:2 B4:4 -:4'], b: ['A5:8 G5:2 E5:4 G5:2 | -:2 A5:4 G5:2 E5:4 -:4', 'A5:8 G5:2 E5:4 G5:2 | -:2 A5:4 G5:2 D5:4 -:4'] },
    { id: 'terrace', a: ['-:4 A4:2 C5:2 E5:4 D5:4 | -:2 A4:4 G4:4 -:6', '-:4 A4:2 B4:2 E5:4 D5:4 | -:2 A4:4 G4:4 -:6'], turn: ['-:2 D5:4 A4:4 -:6', '-:2 D5:4 B4:4 -:6'], b: ['-:4 A4:2 C5:2 E5:4 G5:4 | -:2 A5:4 G5:4 E5:4 -:2', '-:4 A4:2 B4:2 E5:4 G5:4 | -:2 A5:4 G5:4 E5:4 -:2', '-:4 A4:2 C5:2 E5:4 G5:4 | -:2 A5:4 G5:4 D5:4 -:2'] },
    { id: 'pebble', a: 'E5:2 E5:2 -:2 E5:2 D5:2 E5:4 G5:2 | -:2 D5:4 A4:6 -:4', turn: ['-:2 D5:4 G4:6 -:4', '-:2 D5:4 B4:6 -:4'], b: ['E5:2 E5:2 -:2 E5:2 G5:2 A5:4 G5:2 | -:2 E5:4 D5:6 -:4', 'E5:2 E5:2 -:2 E5:2 G5:2 A5:4 G5:2 | -:2 E5:4 G4:6 -:4'] },
    { id: 'parasol', a: 'G5:4 A5:2 G5:4 E5:2 D5:4 | E5:10 -:6', turn: ['D5:10 -:6', 'A4:10 -:6', 'E5:10 -:6'], b: 'G5:4 A5:2 G5:4 E5:2 G5:4 | A5:6 G5:4 -:6' },
    { id: 'verandah', a: 'D5:6 E5:2 -:2 A4:4 D5:2 | E5:8 -:8', turn: ['D5:8 -:8', 'A4:8 -:8', 'E5:8 -:8'], b: 'D5:6 E5:2 -:2 G5:4 E5:2 | A5:8 G5:4 -:4' },
    { id: 'lagoon', a: 'A4:2 D5:2 E5:4 -:2 E5:4 D5:2 | -:2 A4:2 D5:2 A4:4 -:6', turn: '-:2 A4:2 D5:2 G4:4 -:6', b: ['A4:2 D5:2 E5:4 -:2 G5:4 E5:2 | -:2 G5:2 A5:2 G5:4 -:6', 'A4:2 D5:2 E5:4 -:2 G5:4 E5:2 | -:2 G5:2 E5:2 D5:4 -:6'] },
    { id: 'postcard', a: 'E5:10 G5:2 E5:4 | D5:6 A4:2 D5:4 -:4', turn: ['D5:6 A4:2 G4:4 -:4', 'E5:6 B4:2 G4:4 -:4'], b: ['E5:10 G5:2 A5:4 | G5:6 E5:2 D5:4 -:4', 'E5:10 G5:2 A5:4 | G5:6 E5:2 G4:4 -:4'] },
    { id: 'linen', a: '-:2 G5:2 E5:4 D5:4 E5:4 | -:2 G5:2 E5:4 A4:4 -:4', turn: ['-:2 G5:2 D5:4 G4:4 -:4', '-:2 G5:2 E5:4 B4:4 -:4'], b: ['-:2 G5:2 E5:4 G5:4 A5:4 | -:2 G5:2 E5:4 D5:4 -:4', '-:2 G5:2 E5:4 G5:4 A5:4 | -:2 G5:2 E5:4 G4:4 -:4'] },
    { id: 'gull', a: 'A5:4 G5:2 A5:4 E5:6 | -:4 G5:2 E5:4 D5:6', turn: ['-:4 E5:2 D5:4 A4:6', '-:4 E5:2 D5:4 G4:6'], b: 'A5:4 G5:2 A5:4 E5:6 | -:4 D5:2 E5:4 G5:6' },
    { id: 'siesta', a: 'E5:6 D5:6 A4:4 | G4:10 -:6', turn: ['A4:10 -:6', 'D5:10 -:6'], b: ['E5:6 D5:6 G5:4 | A5:4 G5:6 -:6', 'E5:6 D5:6 G5:4 | E5:4 D5:6 -:6'] },
    { id: 'sail', a: 'E5:4 D5:2 E5:4 G5:6 | -:2 E5:4 D5:4 -:6', turn: ['-:2 D5:4 A4:4 -:6', '-:2 E5:4 A4:4 -:6', '-:2 D5:4 B4:4 -:6'], b: ['E5:4 D5:2 E5:4 A5:6 | -:2 G5:4 E5:4 -:6', 'E5:4 D5:2 E5:4 A5:6 | -:2 F5:4 E5:4 -:6'] },
    { id: 'balcony', a: ['-:2 A5:4 G5:4 E5:6 | D5:4 A4:6 -:6', '-:2 A5:4 G5:4 E5:6 | D5:4 C5:6 -:6'], turn: ['D5:4 G4:6 -:6', 'E5:4 G4:6 -:6', 'D5:4 B4:6 -:6'], b: ['-:2 A5:4 G5:4 A5:6 | G5:4 E5:6 -:6', '-:2 A5:4 G5:4 A5:6 | D5:4 E5:6 -:6'] },
    { id: 'sandals', a: ['D5:3 E5:3 G5:4 E5:4 D5:2 | -:2 E5:4 A4:4 -:6', 'D5:3 E5:3 G5:4 E5:4 D5:2 | -:2 D5:4 A4:4 -:6'], turn: ['-:2 D5:4 G4:4 -:6', '-:2 E5:4 G4:4 -:6', '-:2 D5:4 B4:4 -:6'], b: ['D5:3 E5:3 G5:4 A5:4 G5:2 | -:2 E5:4 D5:4 -:6', 'D5:3 E5:3 G5:4 A5:4 G5:2 | -:2 G5:4 E5:4 -:6'] },
    { id: 'pier', a: ['G5:10 E5:2 D5:4 | E5:6 -:10', 'G5:10 E5:2 D5:4 | D5:6 -:10'], turn: ['A4:6 -:10', 'B4:6 -:10'], b: ['G5:10 A5:2 G5:4 | E5:6 D5:4 -:6', 'G5:10 A5:2 G5:4 | A5:6 E5:4 -:6'] },
    { id: 'coconut', a: ['A4:2 E5:4 E5:2 D5:4 E5:4 | -:2 G5:4 E5:4 D5:2 -:4', 'A4:2 E5:4 E5:2 D5:4 E5:4 | -:2 D5:4 C5:4 A4:2 -:4'], turn: ['-:2 E5:4 D5:4 A4:2 -:4', '-:2 E5:4 G4:4 A4:2 -:4'], b: ['A4:2 E5:4 E5:2 G5:4 A5:4 | -:2 G5:4 E5:4 D5:2 -:4', 'A4:2 E5:4 E5:2 G5:4 A5:4 | -:2 E5:4 D5:4 E5:2 -:4'] },
    { id: 'afternoon', a: ['E5:6 G5:6 D5:4 | E5:6 A4:4 -:6', 'E5:6 G5:6 D5:4 | D5:6 C5:4 -:6'], turn: ['D5:6 G4:4 -:6', 'E5:6 G4:4 -:6', 'D5:6 B4:4 -:6'], b: ['E5:6 G5:6 A5:4 | G5:6 D5:4 -:6', 'E5:6 G5:6 A5:4 | G5:6 E5:4 -:6', 'E5:6 G5:6 A5:4 | E5:6 D5:4 -:6'] }
  ],
  // The second tune, played by someone else while the first one rests.
  verses: [
    { id: 'stairs', a: 'E4:4 G4:4 A4:6 -:2 | -:4 D5:4 A4:6 -:2', turn: ['-:4 A4:4 G4:6 -:2', '-:4 E5:4 A4:6 -:2'], b: ['E4:4 G4:4 A4:6 -:2 | -:4 E5:4 D5:6 -:2', 'E4:4 G4:4 A4:6 -:2 | -:4 E5:4 A4:6 -:2'] },
    { id: 'letters', a: ['A4:2 A4:2 G4:2 A4:4 D5:6 | -:16', 'A4:2 A4:2 E4:2 A4:4 D5:6 | -:16'], turn: '-:16', b: ['A4:2 A4:2 G4:2 A4:4 E5:6 | D5:6 A4:6 -:4', 'A4:2 A4:2 G4:2 A4:4 E5:6 | E5:6 A4:6 -:4'] },
    { id: 'window', a: '-:2 D5:4 A4:4 G4:6 | -:2 A4:4 G4:4 E4:6', turn: ['-:2 A4:4 G4:4 D4:6', '-:2 A4:4 G4:4 E4:6'], b: ['-:2 D5:4 A4:4 D5:6 | -:2 E5:4 D5:4 A4:6', '-:2 D5:4 A4:4 D5:6 | -:2 G5:4 E5:4 A4:6'] },
    { id: 'coffee', a: 'G4:6 A4:6 -:4 | -:8 A4:4 D5:4', turn: '-:16', b: ['G4:6 A4:6 -:4 | -:4 E5:4 D5:4 -:4', 'G4:6 A4:6 -:4 | -:4 G5:4 E5:4 -:4'] },
    { id: 'tiles', a: ['E4:4 A4:6 G4:6 | -:2 A4:4 D5:4 -:6', 'E4:4 A4:6 G4:6 | -:2 A4:4 C5:4 -:6'], turn: ['-:2 A4:4 E4:4 -:6', '-:2 B4:4 D5:4 -:6'], b: ['E4:4 A4:6 D5:6 | -:2 E5:4 A4:4 -:6', 'E4:4 A4:6 D5:6 | -:2 E5:4 G4:4 -:6'] },
    { id: 'lamplight', a: ['-:4 G4:2 A4:4 D5:6 | A4:6 G4:4 -:6', '-:4 G4:2 A4:4 D5:6 | A4:6 C5:4 -:6'], turn: ['A4:6 E4:4 -:6', 'B4:6 D5:4 -:6', 'A4:6 D4:4 -:6'], b: ['-:4 G4:2 A4:4 E5:6 | D5:6 A4:4 -:6', '-:4 G4:2 A4:4 E5:6 | E5:6 D5:4 -:6'] }
  ],
  breaks: [
    { id: 'rain', loop: chain('rain', 'Fmaj9 Fmaj9 Fm6 Fm6 Em7 Am9 Dm9 G13', own), line: 'A4:6 C5:4 E5:6 | G5:10 -:6 | Ab4:6 C5:4 D5:6 | F5:10 -:6 | E5:6 D5:4 B4:6 | C5:6 B4:4 A4:6 | F4:6 A4:4 E5:6 | D5:10 -:6' },
    { id: 'mist', loop: chain('mist', 'Bbmaj9 Bbmaj9 Am9 Am9 Gm9 C13 Fmaj9 E7b9', own), line: 'D5:6 F5:4 D5:6 | C5:10 -:6 | C5:6 E5:4 C5:6 | B4:10 -:6 | Bb4:6 D5:4 F5:6 | E5:6 D5:4 A4:6 | A4:6 C5:4 E5:6 | D5:6 B4:6 -:4' },
    { id: 'ferry', loop: chain('ferry', 'Dm9 Dm9 Em7 Em7 Fmaj9 Fmaj9 G13 G13', own), line: '-:2 F4:4 A4:4 C5:6 | E5:10 -:6 | -:2 G4:4 B4:4 D5:6 | G5:10 -:6 | -:2 A4:4 C5:4 E5:6 | G5:6 A5:8 -:2 | -:2 G5:4 F5:4 D5:6 | E5:6 D5:6 -:4' },
    { id: 'dockside', loop: chain('dockside', 'Cmaj9 Cmaj9 Dm9 Dm9 Em7 A7b9 Dm9 G13', own), line: 'E5:6 D5:4 B4:6 | G4:10 -:6 | F5:6 E5:4 C5:6 | A4:10 -:6 | G5:6 E5:4 D5:6 | C#5:6 E5:4 G5:6 | F5:6 E5:4 D5:6 | B4:10 -:6' }
  ],
  // The guitar's right hand, the fingers against the thumb: two bars round.
  hand: ['..X..X..X..X..x.|X...X..X..X...x.', 'X..X..X...X..X..|..X..X..X...X...', 'X..X...X..X..X..|X..X..X...X...>-', '..X..X....X..X..|X..X..X...X..X..'],
  comps: ['X-----..........|....X---........', '......X---......|X-----......x-..', 'X---------------', '....X-----......|..X---......X---'],
  basses: ['R-----5-R-----5-', 'R-----5-5-----R-|R-----5-R-----n-', 'R-----R-5-----5-', 'R-----5-R---..c-|R-----5-R-----5-'],
  // The stick on the rim, in its two-bar round; the feet and the shaker under it.
  beats: [
    { x: 'x.....x.....x...|....x.....x.....', k: 'x.....o.x.....o.', h: '....o.......o...', z: 'o-x-o-x-o-x-o-x-' },
    { x: '....x.....x.....|x.....x.....x...', k: 'x.....o.x.....o.', h: '....o.......o...', z: 'x-o-x-o-x-o-x-o-' },
    { x: 'x.....x.....x...|....x.......x...', k: 'x.....x.x.....x.', h: 'o.o.o.o.o.o.o.o.', z: '..o...o...o...o.' },
    { x: 'x.....x...x.....|..x.....x.......', k: 'x.....o.x.....o.', h: '....o.......o...', r: 'x...o.x.o...x.o.' }
  ],
  fills: [{ x: 'x.....x.....x.x.', k: 'x.....o.x.....o.' }, { x: '....x...........', t: '..........o.x...', f: '..............x.', k: 'x.....o.x.....o.' }, { s: '..........o.x.x.', x: 'x.....x.........', k: 'x.....o.x.....o.' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['verse', 8], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, { hook, loop, lead } = pair(B, ask, pick), { own, band } = bandsOf(BANDS, ask, pick), pace = R.int(...own.bpm), bpm = ask.bpm ?? pace, mid = pick(B.breaks), talk = second(B.verses, loop, ask.verse, pick), beat = pick(B.beats);
  const form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(74 - top, 80 - top) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), H = hands(P, { R, LO: 35 - key }), hand = [pick(B.hand), pick(B.hand)], comp = pick(B.comps), low = [pick(B.basses), pick(B.basses)];
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], c = chordsOver(loop, S.bars), play = (more = {}) => { H.beat(S, beat, { n: S.bars - 1, ...more }); H.beat(S, beat, { from: S.bars - 1, skip: 'xk' }); H.fill(S, B.fills, { v: 0.85 }); };
    if (S.kind === 'intro' || S.kind === 'tease') {
      // (The guitar alone for two bars, then the bass, then the stick.)
      H.chords(S, c, hand[0], { v: 0.8, gap: 0.03 }); H.beat(S, { x: beat.x, z: beat.z || beat.h }, { from: 4, n: 4, v: 0.85 }); H.bass(S, c, low[0], { from: 2, v: 0.78 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.76);
    } else if (S.kind === 'verse') {
      play({ v: 0.92 }); H.bass(S, c, low[0], { v: 0.84 }); H.chords(S, c, hand[0], { v: 0.76, gap: 0.03 });
      if (talk) H.sing('talk', S.at, talk[1], 0.84);
      if (S.more) H.chords(S, c, comp, { id: 'keys', v: 0.62 });
    } else if (S.kind === 'hook') {
      play(); H.bass(S, c, low[1], { v: 0.88 }); H.chords(S, c, hand[1], { v: 0.8, gap: 0.03 }); H.sing('lead', S.at, lead, 0.92);
      if (S.more) H.chords(S, c, comp, { id: 'keys', v: 0.66 });
      if (S.last) H.under('harm', S.at, lead, c, 0.7), H.pad(S, c, { v: 0.45 });
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars);
      play({ v: 0.9 }); H.bass(S, m, low[0], { v: 0.84 }); H.chords(S, m, hand[0], { v: 0.72, gap: 0.03 }); H.pad(S, m, { v: 0.55 }); H.sing('solo', S.at, tune(mid.line), 0.88);
    } else {
      H.beat(S, beat, { n: S.bars - 2 }); H.beat(S, { x: beat.x }, { from: S.bars - 2, n: 1, v: 0.8 }); H.bass(S, c, low[0], { v: 0.8, n: S.bars - 1 }); H.chords(S, c, hand[0], { v: 0.76, n: S.bars - 1, gap: 0.03 }); H.sing('soft', S.at, lead.filter(q => q.s < 64), 0.8);
      H.close(S, c, ['chords', 'keys'], { v: 0.7, bass: 14, kick: true });
    }
  });
  clear(P, ['pad', 'keys', 'chords'], ['lead', 'soft', 'harm', 'talk', 'solo']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const KITS = {
  // Played with the fingertips: a rim, a shaker, a bass drum like a heartbeat.
  rim: {
    ...FX,
    k: { layers: [rec('club.kick', { eq: [lp(1800)] })], db: 0 }, s: { layers: [rec('club.snare')], db: -2 }, x: { layers: [rec('club.side')], db: 0, pan: -0.08 }, h: { layers: [rec('club.pedal')], db: -4, pan: 0.25 }, o: { layers: [rec('club.open', { len: 0.4 })], db: -4, pan: 0.25, choke: ['h'] },
    z: { layers: [rec('perc.shaker1', { eq: [hp(2500), hi(8000, -2)] })], db: 0, pan: 0.32 }, r: { layers: [rec('club.ride', { len: 0.25 })], db: -3, pan: -0.22 }, c: { layers: [rec('club.crash')], db: -4, pan: 0.2 },
    t: { layers: [rec('perc.conga1', { eq: [hp(120)] })], db: 0, pan: 0.25 }, m: { layers: [rec('perc.conga2', { eq: [hp(120)] })], db: 0, pan: 0.2 }, f: { layers: [rec('perc.conga2', { semi: -3, eq: [hp(100)] })], db: 0, pan: 0.15 }
  }
};

// ---- Its bands ----

const DRUMS = drummer({ kick: -6, snare: -6, hats: -17, cymbal: -14, toms: -9, shake: -19 }, -13), MIX = mix({
  drums: { comp: { thr: -14, ratio: 1.8, atk: 0.02, rel: 0.12, mix: 0.5 }, drive: 0 }, bass: { comp: { thr: -20, ratio: 2.5, atk: 0.014, rel: 0.14 } }, music: { eq: [hp(100), pk(320, -1.5, 0.8)] },
  plate: { secs: 1.6, damp: 5400, pre: 0.018 }, room: { secs: 0.45, gain: 0.9 }, echo: { back: 0.2, dark: 3000 }, duck: 0, eq: [lo(90, 0.8), pk(300, -1, 0.8), hi(8000, 1.8)]
});
const bass = upright({ lv: -17 }, { lv: -20 }), guitar = more => nylon({ lv: -18.5, plate: -18, room: -17, pan: -0.14, rake: 0.006, ...more });
export const BANDS = [
  {
    id: 'flute', bpm: [122, 138], kit: 'rim', ...MIX, parts: {
      ...DRUMS, bass, chords: guitar(), keys: rhodes({ lv: -23.5, plate: -14, pan: 0.2 }), pad: silk({ lv: -26.5, plate: -11 }), talk: rhodes({ group: 'lead', lv: -19, plate: -14, sway: null }), soft: flute({ group: 'lead', lv: -19.5, plate: -12, room: -18 }), lead: flute({ group: 'lead', lv: -19, plate: -12, room: -18 }), harm: rhodes({ group: 'lead', lv: -23.5, plate: -13, sway: null }), solo: vibes({ group: 'lead', lv: -19, plate: -13, room: -18 })
    }
  },
  {
    id: 'cafe', bpm: [118, 134], kit: 'rim', ...MIX, parts: {
      ...DRUMS, bass, chords: guitar(), keys: grand({ lv: -24.5, plate: -15, pan: 0.2 }), pad: silk({ lv: -27, plate: -11 }), talk: vibes({ group: 'lead', lv: -19.5, plate: -13, room: -18 }), soft: grand({ group: 'lead', lv: -18.5, plate: -15, room: -17 }), lead: grand({ group: 'lead', lv: -18.5, plate: -15, room: -17 }), harm: vibes({ group: 'lead', lv: -23.5, plate: -13 }), solo: flute({ group: 'lead', lv: -19.5, plate: -12, room: -18 })
    }
  },
  {
    id: 'vibes', bpm: [124, 140], kit: 'rim', ...MIX, parts: {
      ...DRUMS, bass, chords: guitar({ pan: 0.14 }), keys: rhodes({ lv: -24, plate: -14, pan: -0.2 }), pad: silk({ lv: -27, plate: -11 }), talk: grand({ group: 'lead', lv: -19.5, plate: -15, room: -17 }), soft: vibes({ group: 'lead', lv: -19, plate: -13, room: -18 }), lead: vibes({ group: 'lead', lv: -18.5, plate: -13, room: -18 }), harm: grand({ group: 'lead', lv: -23.5, plate: -15, room: -17 }), solo: grand({ group: 'lead', lv: -18.5, plate: -15, room: -17 })
    }
  },
  {
    id: 'guitars', bpm: [116, 132], kit: 'rim', ...MIX, parts: {
      ...DRUMS, bass, chords: guitar({ pan: -0.22 }), keys: rhodes({ lv: -24, plate: -14, pan: 0.2 }), pad: silk({ lv: -26.5, plate: -11 }), talk: flute({ group: 'lead', lv: -19.5, plate: -12, room: -18 }), soft: nylon({ group: 'lead', rel: 0.18, lv: -18.5, plate: -14, room: -17, pan: 0.12 }), lead: nylon({ group: 'lead', rel: 0.18, lv: -18, plate: -14, room: -17, pan: 0.12, vib: { hz: 5, cents: 6, after: 0.25 } }), harm: nylon({ group: 'lead', rel: 0.18, lv: -22.5, plate: -14, room: -17, pan: 0.2 }),
      solo: picked('clean', { group: 'lead', rel: 0.12, eq: [hp(150), pk(450, 1, 0.8), lp(4200)], chorus: null, lv: -19, plate: -14, room: -17 })
    }
  }
];
