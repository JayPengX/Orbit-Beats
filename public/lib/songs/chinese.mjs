// 中國風: a five-note tune, as a zither, an erhu or a flute would bend it, over the piano, the strings and the soft beat of a Taiwanese pop song.

import { chain, tune, chordsOver } from './book.mjs';
import * as V from '../tones.mjs';
import { page, pair, second, bandsOf, bound, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, rec, made, rhodes, bassGuitar, machine, mix, grand, nylon, felt, zither, flute, erhu, strings, silk } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('6415', 'Am7 Fmaj7 Cadd9 G'), chain('4536', 'Fmaj7 G Em7 Am7'), chain('6451', 'Am7 Fmaj7 G Cadd9'), chain('2516', 'Dm7 G Cadd9 Am7'), chain('1645', 'Cadd9 Am7 Fmaj7 G'), chain('6543', 'Am7 G Fmaj7 Em7'),
    chain('canon', 'Cadd9 G/B Am7 Em7/G Fmaj7 C/E Dm7 G'), chain('4321', 'Fmaj7 Em7 Dm7 Cadd9'), chain('6245', 'Am7 Dm7 Fmaj7 G'), chain('long', 'Fmaj7 G Em7 Am7 Dm7 G Cadd9 Cadd9/E'), chain('falling', 'Am7 Am7/G Fmaj7 Em7 Dm7 Em7 Fmaj7 G'), chain('6345', 'Am7 Em7 Fmaj7 G')
  ],
  // (Do, re, mi, so, la; the turns are quick notes on the way down, as a finger on the string makes them.)
  hooks: [
    { id: 'lantern', a: 'E5:3 G5:1 A5:4 G5:2 E5:2 D5:4 | E5:2 D5:1 C5:1 A4:4 D5:4 -:4', turn: 'E5:2 D5:1 C5:1 A4:4 G4:4 -:4', b: 'E5:3 G5:1 A5:4 G5:2 E5:2 G5:4 | A5:2 G5:1 E5:1 D5:4 E5:4 -:4' },
    { id: 'inkstone', a: '-:2 A4:2 D5:2 E5:2 G5:3 E5:1 D5:4 | -:2 A4:2 D5:2 E5:2 D5:4 -:4', turn: '-:2 D5:2 E5:2 D5:2 A4:4 -:4', b: '-:2 A4:2 D5:2 E5:2 G5:3 A5:1 G5:4 | -:2 A5:2 G5:2 E5:2 D5:4 -:4' },
    { id: 'moonwell', a: 'A5:4 G5:1 E5:1 G5:2 E5:4 D5:4 | G5:3 E5:1 D5:2 C5:2 A4:4 -:4', turn: 'G5:3 E5:1 D5:4 G4:4 -:4', b: 'A5:4 G5:1 E5:1 G5:2 E5:4 G5:4 | A5:3 G5:1 E5:2 D5:2 E5:4 -:4' },
    { id: 'willow', a: 'D5:2 E5:2 G5:4 E5:2 D5:2 A4:4 | D5:2 E5:1 D5:1 A4:4 G4:4 -:4', turn: 'D5:2 E5:1 D5:1 G4:4 A4:4 -:4', b: 'D5:2 E5:2 G5:4 A5:2 G5:2 E5:4 | G5:2 E5:1 D5:1 E5:4 D5:4 -:4' },
    { id: 'tearoom', a: 'G5:2 A5:2 G5:2 E5:2 G5:4 D5:4 | E5:4 G5:2 E5:2 D5:4 -:4', turn: 'E5:4 D5:2 C5:2 A4:4 -:4', b: 'G5:2 A5:2 G5:2 E5:2 G5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4' },
    { id: 'stonebridge', a: 'A4:2 E5:4 D5:2 E5:4 G5:4 | D5:2 E5:4 C5:2 A4:4 -:4', turn: 'D5:2 E5:4 D5:2 G4:4 -:4', b: 'A4:2 E5:4 D5:2 E5:4 A5:4 | G5:2 E5:4 D5:2 E5:4 -:4' },
    { id: 'paperkite', a: 'A5:2 G5:2 A5:2 E5:2 G5:4 -:4 | E5:2 D5:2 E5:2 A4:2 D5:4 -:4', turn: 'E5:2 D5:2 E5:2 C5:2 A4:4 -:4', b: 'A5:2 G5:2 A5:2 E5:2 G5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4' },
    { id: 'riversong', a: 'G5:3 A5:1 G5:2 E5:2 D5:4 E5:4 | A4:3 C5:1 D5:4 E5:4 -:4', turn: 'A4:3 C5:1 D5:4 A4:4 -:4', b: 'G5:3 A5:1 G5:2 E5:2 D5:4 G5:4 | A5:3 G5:1 E5:4 D5:4 -:4' },
    { id: 'plumrain', a: '-:4 A4:2 D5:2 E5:4 G5:2 E5:2 | D5:6 C5:2 A4:4 -:4', turn: 'D5:6 E5:2 D5:4 -:4', b: '-:4 A4:2 D5:2 E5:4 G5:2 A5:2 | G5:6 E5:2 D5:4 -:4' },
    { id: 'courtyard', a: 'E5:2 D5:2 E5:2 A5:2 G5:4 E5:4 | D5:2 E5:2 D5:2 C5:2 A4:4 -:4', turn: 'D5:2 E5:2 D5:2 A4:2 G4:4 -:4', b: 'E5:2 D5:2 E5:2 A5:2 G5:4 A5:4 | G5:2 E5:2 G5:2 D5:2 E5:4 -:4' },
    { id: 'silkthread', a: 'D5:4 E5:2 G5:2 A5:6 G5:2 | E5:3 D5:1 E5:2 G5:2 D5:4 -:4', turn: 'E5:3 D5:1 C5:2 D5:2 A4:4 -:4', b: ['D5:4 E5:2 G5:2 A5:4 C6:4 | A5:2 G5:2 E5:4 D5:4 -:4', 'D5:4 E5:2 G5:2 A5:6 G5:2 | A5:2 G5:2 E5:4 D5:4 -:4'] },
    { id: 'firstsnow', a: 'A5:6 G5:2 E5:6 D5:2 | E5:2 D5:1 C5:1 G4:4 A4:4 -:4', turn: 'E5:2 D5:1 C5:1 A4:4 D5:4 -:4', b: 'A5:6 G5:2 E5:6 G5:2 | A5:2 G5:1 E5:1 G5:4 E5:4 -:4' },
    { id: 'swallows', a: 'E5:1 D5:1 A4:2 D5:2 E5:2 G5:4 E5:4 | E5:1 D5:1 A4:2 D5:2 C5:2 D5:4 -:4', turn: 'E5:1 D5:1 A4:2 D5:2 C5:2 A4:4 -:4', b: 'E5:1 D5:1 A4:2 D5:2 E5:2 G5:4 A5:4 | A5:1 G5:1 E5:2 G5:2 D5:2 E5:4 -:4' },
    { id: 'bamboo', a: 'E5:2 D5:2 A4:4 D5:2 E5:2 G5:4 | E5:3 D5:1 A4:4 D5:4 -:4', turn: 'E5:3 D5:1 C5:2 D5:2 A4:4 -:4', b: 'E5:2 D5:2 A4:4 D5:2 G5:2 A5:4 | G5:3 E5:1 D5:4 E5:4 -:4' },
    { id: 'ferry', a: 'G5:3 A5:1 E5:4 G5:4 D5:4 | E5:2 C5:2 D5:4 A4:4 -:4', turn: 'E5:2 C5:2 D5:4 G4:4 -:4', b: 'G5:3 A5:1 E5:4 G5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4' },
    { id: 'roofs', a: 'A4:2 D5:2 E5:4 G5:4 E5:2 D5:2 | A4:2 D5:2 E5:4 D5:4 -:4', turn: 'A4:2 C5:2 D5:4 A4:4 -:4', b: 'A4:2 D5:2 E5:4 G5:4 A5:2 G5:2 | E5:2 D5:2 G5:4 E5:4 -:4' },
    { id: 'crane', a: 'A5:8 G5:2 E5:2 G5:4 | E5:6 D5:2 A4:4 -:4', turn: 'D5:6 E5:2 D5:4 -:4', b: 'A5:8 G5:2 E5:2 A5:4 | G5:6 E5:2 D5:4 -:4' },
    { id: 'persimmon', a: 'D5:3 E5:1 G5:2 A5:2 E5:4 G5:4 | E5:2 D5:2 A4:4 D5:4 -:4', turn: 'C5:2 D5:2 A4:4 G4:4 -:4', b: ['D5:3 E5:1 G5:2 A5:2 E5:4 C6:4 | A5:2 G5:2 E5:4 D5:4 -:4', 'D5:3 E5:1 G5:2 A5:2 E5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4'] },
    { id: 'loom', a: '-:2 E5:2 G5:2 A5:2 D5:4 E5:4 | -:2 G5:2 E5:2 D5:2 A4:4 -:4', turn: '-:2 G4:2 A4:2 C5:2 D5:4 -:4', b: '-:2 E5:2 G5:2 A5:2 D5:4 G5:4 | -:2 A5:2 G5:2 D5:2 E5:4 -:4' },
    { id: 'earlybell', a: 'E5:6 G5:2 D5:4 A4:4 | D5:2 E5:2 G5:4 E5:4 -:4', turn: 'C5:2 D5:2 A4:4 G4:4 -:4', b: 'E5:6 G5:2 D5:4 E5:4 | G5:2 A5:2 G5:4 D5:4 -:4' }
  ],
  // (Half the line said, half left to the zither.)
  verses: [
    { id: 'threshold', a: 'A4:2 G4:2 A4:4 D5:3 C5:1 A4:4 | G4:2 E4:2 G4:4 -:8', turn: 'G4:2 E4:2 D4:4 -:8', b: 'A4:2 G4:2 A4:4 D5:3 C5:1 A4:4 | D5:2 E5:2 D5:4 -:8' },
    { id: 'umbrella', a: 'E4:2 G4:2 A4:4 -:2 A4:2 G4:2 A4:2 | D5:3 C5:1 A4:4 -:8', turn: 'D5:3 C5:1 G4:4 -:8', b: 'E4:2 G4:2 A4:4 -:2 A4:2 D5:2 E5:2 | D5:3 E5:1 D5:4 -:8' },
    { id: 'ferry', a: 'D5:4 A4:2 G4:2 A4:4 -:4 | G4:2 A4:2 D5:4 -:8', turn: 'G4:3 A4:1 E4:4 -:8', b: 'D5:4 A4:2 G4:2 A4:4 D5:4 | E5:2 D5:2 A4:4 -:8' },
    { id: 'scroll', a: '-:4 E4:2 G4:2 A4:3 G4:1 A4:4 | D5:2 C5:2 A4:4 -:8', turn: 'A4:2 G4:2 E4:4 -:8', b: '-:4 E4:2 G4:2 A4:3 C5:1 D5:4 | E5:2 D5:2 G4:4 -:8' },
    { id: 'inkbrush', a: 'A4:3 C5:1 A4:2 G4:2 E4:4 -:4 | G4:2 A4:2 D5:4 -:8', turn: 'G4:2 A4:2 E4:4 -:8', b: 'A4:3 C5:1 A4:2 G4:2 D5:4 -:4 | E5:2 D5:2 G4:4 -:8' },
    { id: 'hawthorn', a: '-:2 D5:2 A4:2 C5:2 G4:4 A4:4 | D4:2 G4:2 A4:4 -:8', turn: 'D4:2 E4:2 G4:4 -:8', b: '-:2 D5:2 A4:2 C5:2 G4:4 D5:4 | E5:3 D5:1 A4:4 -:8' }
  ],
  // What the zither says back.
  licks: ['-:8 E5:2 G5:2 A5:4', '-:8 A5:1 G5:1 E5:2 D5:4', '-:8 D5:2 E5:2 G5:4', '-:8 G5:2 E5:1 D5:1 A4:4', '-:10 D5:1 E5:1 A5:4', '-:8 A4:1 D5:1 E5:2 G5:2 E5:2', '-:8 E5:2 D5:1 C5:1 D5:4'],
  // The climb to the chorus.
  pres: [
    { id: 'steps', loop: chain('steps', 'Dm7 Em7 Fmaj7 Gsus4:.5 G:.5'), line: 'D5:2 E5:2 D5:2 C5:2 A4:4 D5:4 | E5:2 G5:2 E5:2 D5:2 E5:4 -:4 | A4:2 C5:2 E5:4 G5:2 E5:2 C5:4 | D5:4 G5:8 -:4' },
    { id: 'gate', loop: chain('gate', 'Dm7 G Cadd9 E7'), line: 'A4:2 D5:2 F5:4 E5:2 D5:2 A4:4 | B4:2 D5:2 G5:4 E5:2 D5:2 -:4 | E5:2 G5:2 E5:4 D5:2 C5:2 G4:4 | B4:4 D5:4 E5:4 -:4' },
    { id: 'eaves', loop: chain('eaves', 'Fmaj7 G Am7 Gsus4:.5 G:.5'), line: 'C5:4 D5:2 E5:2 A4:4 C5:4 | D5:4 E5:2 G5:2 D5:4 -:4 | E5:4 G5:2 A5:2 E5:4 C5:4 | D5:4 D5:8 -:4' },
    { id: 'stream', loop: chain('stream', 'Am7 Em7 Fmaj7 Gsus4:.5 G:.5'), line: 'E5:2 D5:2 E5:4 A5:4 E5:4 | D5:2 B4:2 D5:4 G5:4 -:4 | C5:2 D5:2 E5:4 A5:3 G5:1 E5:4 | D5:4 G5:8 -:4' }
  ],
  breaks: [
    { id: 'farshore', loop: chain('farshore', 'Am7 Em7 Fmaj7 Cadd9 Dm7 Em7 Fmaj7 Gsus4:.5 G:.5'), line: 'E5:4 A5:6 G5:2 E5:4 | G5:2 E5:2 D5:8 -:4 | C5:4 E5:4 G5:4 A5:4 | G5:3 E5:1 D5:4 C5:4 -:4 | D5:4 A5:6 G5:2 E5:4 | G5:2 A5:2 G5:4 E5:4 -:4 | A5:3 G5:1 E5:4 C5:4 D5:4 | D5:4 G5:8 -:4' },
    { id: 'oldwall', loop: chain('oldwall', 'Fmaj7 G Em7 Am7 Dm7 G Cadd9 E7'), line: 'A5:4 G5:2 E5:2 C5:4 E5:4 | D5:6 E5:2 G5:4 -:4 | G5:4 E5:2 D5:2 B4:4 E5:4 | A4:4 C5:4 E5:4 -:4 | A5:4 G5:2 E5:2 D5:4 F5:4 | G5:6 E5:2 D5:4 -:4 | E5:4 G5:4 E5:2 D5:2 C5:4 | B4:4 E5:8 -:4' },
    { id: 'pavilion', loop: chain('pavilion', 'Cadd9 G/B Am7 Em7 Fmaj7 Cadd9/E Dm7 Gsus4:.5 G:.5'), line: 'G5:4 E5:2 G5:2 C6:4 A5:4 | G5:4 D5:8 -:4 | E5:4 A5:3 G5:1 E5:4 C5:4 | D5:6 B4:2 E5:4 -:4 | C5:4 D5:2 E5:2 A5:6 G5:2 | G5:4 E5:8 -:4 | F5:3 E5:1 D5:4 A4:4 D5:4 | D5:4 G5:8 -:4' },
    { id: 'moongate', loop: chain('moongate', 'Dm7 G Cadd9 Fmaj7 Dm7 Em7 Am7 Gsus4:.5 G:.5'), line: 'A4:4 D5:6 E5:2 F5:4 | G5:3 E5:1 D5:4 B4:4 -:4 | E5:4 G5:6 A5:2 G5:4 | E5:3 D5:1 C5:4 A4:4 -:4 | A4:4 D5:6 E5:2 F5:4 | G5:4 B5:4 G5:4 -:4 | A5:3 G5:1 E5:4 C5:4 E5:4 | D5:4 G5:8 -:4' }
  ],
  // The zither's own figure: up through the chord, then a string or two on the way back.
  riffs: ['0.1.2.3.4...3.2.', '01234.....3.2...', '0...2.3.4.....3.|....3.2.1...2...', '4...3.2.3...2.1.', '..2.3.4...3.2...', '0.2.3.4.3.2.3.2.'],
  comps: ['X-------X---x---', 'X-----x---x-----', 'X---------x-----', 'X-----X-----x---'],
  basses: ['R-------..R---n-', 'R-----5-R-----n-', 'R-----R---5---n-', 'R---..R---R-5---'],
  // The verse's sticks and the chorus's snare. (q: a wood block, one stroke here and there.)
  beats: [
    { id: 'silk', verse: { k: 'X......x..X.....|X......x..X...x.', x: '....X.......X...', h: 'x.o.x.o.x.o.x.o.', q: '..............o.|......o.........' }, hook: { k: 'X......x..X.....|X..x...x..X...x.', s: '....X.......X...', h: 'xoxoxoxoxoxoxoxo', q: '......o.........|..........o...o.' } },
    { id: 'river', verse: { k: 'X.........x.....|X.....x...x.....', x: '........X.......', h: 'x.o.x.o.x.o.x.o.', q: '......o.......o.' }, hook: { k: 'X.........X.....|X.....x...X...x.', s: '........X.......', h: 'xoxoxoxoxoxoxoxo', q: '......o.......o.|..o...........o.' } },
    { id: 'slate', verse: { k: 'X.....x...X.....', x: '....X.......X...', h: 'x...x.o.x...x.o.', q: '..o.............|..o.......o.....' }, hook: { k: 'X..x......X..x..|X..x......X...x.', s: '....X.......X...', h: 'x.xox.o.x.xox.o.', q: '..........o.....|..o.............' } },
    { id: 'drum', verse: { k: 'X.......x.x.....', x: '....X.......X..o', h: 'x.x.x.x.x.x.x.x.', q: '...........o....' }, hook: { k: 'X..x..x...X.....|X..x..x...x..x..', s: '....X.......X...|....X.......X..o', h: 'x.xxx.x.x.xxx.x.', q: '...........o....' } }
  ],
  fills: [{ k: 'X.......X.......', s: '....X.....x.X.xx', h: 'x.o.x.o.........' }, { k: 'X...............', s: '....X...........', t: '........X.x.....', m: '............x...', f: '..............X.' }, { k: 'X......x........', s: '....X.....x.x.X.', h: 'x.o.x.o.x.......' }]
};
// A hand drawn across the strings, five notes to the octave, landing where the next thing starts.
const FIVE = new Set([0, 2, 4, 7, 9]);
function sweep(P, s, n, from, to, v) {
  const ms = [], t0 = P.at(s), t1 = P.at(s + n);
  for (let m = Math.min(from, to); m <= Math.max(from, to); m++) if (FIVE.has(m % 12)) ms.push(m);
  if (to < from) ms.reverse();
  ms.forEach((m, i) => P.list('run').push({ t: t0 + ((t1 - t0) * i) / ms.length, d: 1.6, m, v: v * (0.5 + (0.5 * i) / (ms.length - 1)) }));
}

// ---- Its songs ----

const FORMS = [
  [['tease', 4], ['verse', 8], ['pre', 4], ['hook', 8], ['verse', 8, { more: true }], ['pre', 4, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 4], ['verse', 8], ['hook', 8], ['verse', 8, { more: true }], ['pre', 4, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 4], ['hook', 8], ['verse', 8, { more: true }], ['pre', 4, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['tease', 4], ['verse', 8], ['pre', 4], ['hook', 8], ['turn', 4], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, { hook, loop, lead } = pair(B, ask, pick), { own, band } = bandsOf(BANDS, ask, pick), pace = R.int(...own.bpm), bpm = ask.bpm ?? pace, its = pick(band.beats), beat = B.beats.find(b => b.id === its), pre = pick(B.pres), mid = pick(B.breaks), talk = second(B.verses, loop, ask.verse, pick), swing = 0.06 + 0.08 * R.random();
  const form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(75 - top, 80 - top) + (ask.shift || 0);
  const P = page(R, { bpm, swing }), H = hands(P, { R, LO: 36 - key }), riffs = [pick(B.riffs), pick(B.riffs)], comp = pick(B.comps), low = [pick(B.basses), pick(B.basses)];
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars), up = (v = 0.7, n = 4) => sweep(P, end - n, n, 57, 79, v);
    if (S.kind === 'intro' || S.kind === 'tease' || S.kind === 'turn') {
      H.riff(S, c, riffs[0], { v: 0.72, least: 4 }); H.pad(S, c, { v: 0.42 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead.filter(q => q.s < 64), 0.78);
      if (S.kind === 'turn') H.beat(S, beat.verse, { n: 3, v: 0.85 }), H.bass(S, c, low[0], { v: 0.8 }), H.answer('soft', S, c, B.licks, [0, 2], 0.8), H.fill(S, B.fills, { v: 0.8 });
      if (S.kind === 'intro') H.answer('soft', S, c, B.licks, [1, 3], 0.75);
      if (S.kind !== 'turn') sweep(P, 0, 3, 79, 57, 0.55), P.hit('fx', 0, 'gong', 0.5);
    } else if (S.kind === 'verse') {
      H.beat(S, beat.verse, { n: S.bars - 1, v: 0.92 }); if (S.more) H.fill(S, B.fills, { v: 0.85 }); else H.beat(S, beat.verse, { from: S.bars - 1, v: 0.9 });
      H.bass(S, c, low[0], { v: 0.84 }); H.chords(S, c, 'X---------------', { v: 0.66 }); if (talk) H.sing('talk', S.at, talk[1], 0.86);
      H.answer('soft', S, c, B.licks, talk ? (S.more ? [1, 5, 7] : [3, 7]) : [1, 3, 5, 7], 0.76); H.pad(S, c, { from: S.more ? 0 : 4, v: 0.42 });
      if (!talk || S.more) H.riff(S, c, riffs[0], { v: 0.5, least: 4 });
      if (next.kind === 'hook') up(0.72);
    } else if (S.kind === 'pre') {
      const m = chordsOver(pre.loop, S.bars);
      H.chords(S, m, 'X-------x-------', { v: 0.7 }); H.pad(S, m, { v: S.more ? 0.6 : 0.5 }); H.bass(S, m, 'R-------------n-', { v: 0.8 }); H.sing('talk', S.at, tune(pre.line), 0.88);
      H.beat(S, S.more ? beat.verse : { k: 'X.......X.......', h: 'x.o.x.o.x.o.x.o.' }, { n: S.bars - 1, v: 0.88 }); H.fill(S, B.fills, { v: 0.85 }); up(0.8); H.fx(S.at + S.bars, 'suck', 0.4);
    } else if (S.kind === 'hook') {
      H.beat(S, beat.hook, { n: S.bars - 1 }); H.fill(S, B.fills); H.bass(S, c, low[1], { v: 0.92 }); H.chords(S, c, comp, { v: 0.78 }); H.riff(S, c, riffs[1], { v: S.more ? 0.52 : 0.44, least: 4 }); H.pad(S, c, { v: S.more ? 0.66 : 0.52 }); H.sing('lead', S.at, lead, 0.94);
      if (S.last) H.under('harm', S.at, lead, c, 0.7);
      H.fx(S.at, 'crash', S.more ? 0.5 : 0.38);
      if (next.kind === 'hook') up(0.6);
    } else if (S.kind === 'break') {
      // (The beat steps out; one instrument tells it alone, then the drums walk back in.)
      const m = chordsOver(mid.loop, S.bars);
      H.pad(S, m, { v: 0.62 }); H.chords(S, m, 'X-------------x-', { v: 0.62 }); H.riff(S, m, riffs[0], { v: 0.45, least: 4 }); H.sing('solo', S.at, tune(mid.line), 0.92); H.roots(S, m, { n: 4, v: 0.66 }); H.bass(S, m, low[1], { from: 4, v: 0.84 }); H.beat(S, beat.verse, { from: 4, n: 3, v: 0.92 }); H.fill(S, B.fills); up(0.82); H.fx(S.at + S.bars, 'suck', 0.45);
    } else {
      H.riff(S, c, riffs[0], { v: 0.6, n: S.bars - 1, least: 4 }); H.pad(S, c, { v: 0.45, n: S.bars - 1 }); H.roots(S, c, { v: 0.62, n: S.bars - 1 }); H.sing('soft', S.at, lead.filter(q => q.s < 48), 0.76);
      sweep(P, end - 16, 6, 45, 76, 0.6); H.close(S, c, ['chords', 'pad'], { v: 0.6, long: 16, bass: 14, kick: false });
    }
  });
  clear(P, ['pad', 'chords', 'riff'], ['lead', 'soft', 'harm', 'talk', 'solo']);
  return bound(P, band, KITS, key, form, bars, { swing, info: { hook: hook.id, loop: loop.id, beat: beat.id, pre: pre.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const KITS = {
  // Soft and round: a kick with weight, a stick on the rim or a snare with a hand clap in it, a wood block far off.
  hall: {
    ...FX, gong: { layers: [rec('club.crash', { semi: -9, eq: [lp(4200)] })], db: -4 },
    k: { layers: [rec('punk.kick', { eq: [pk(70, 2, 1), lp(5000)] }), made(sr => V.thump(sr, { top: 130, end: 50, fall: 0.03, hold: 0.05, len: 0.13, click: 0.06, drive: 0.8 }), { db: -2 })], db: 0 },
    s: { layers: [rec('punk.snare', { semi: -1, len: 0.24, eq: [hp(140), pk(200, 1.5, 1), hi(8000, -1.5)] }), made(sr => V.clap(sr, { hz: 1200, tail: 0.1 }), { db: -8 })], db: 0 }, x: { layers: [rec('club.side')], db: 0 },
    h: { layers: [rec('punk.hat', { len: 0.08, eq: [hp(3500), hi(9000, -1)] })], db: 0, pan: 0.2 }, o: { layers: [rec('punk.open', { len: 0.3, eq: [hp(3000)] })], db: -1, pan: 0.2, choke: ['h', 'o'] }, q: { layers: [rec('perc.claves1', { semi: -9, eq: [lp(4500)] })], db: 0, pan: -0.35 },
    c: { layers: [rec('punk.crash')], db: -2, pan: -0.2 }, t: { layers: [rec('punk.tomH')], db: 0, pan: 0.25 }, m: { layers: [rec('punk.tomM')], db: 0 }, f: { layers: [rec('punk.tomL')], db: 0, pan: -0.25 }
  }
};

// ---- Its bands ----

const DRUMS = machine({ kick: -1.5, snare: -3.5, hats: -17, perc: -20, cymbal: -14, toms: -4 }), RUN = zither({ lv: -23, plate: -11, echo: -15, pan: -0.15 });
const MIX = mix({ drums: { comp: { thr: -14, ratio: 2.4, atk: 0.016, rel: 0.11, mix: 0.6 }, drive: 0.15 }, plate: { secs: 2.4, damp: 5200, pre: 0.028 }, echo: { back: 0.32, dark: 3200 }, duck: 0.15, music: { eq: [hp(100), pk(350, -1.5, 0.8)] } });
export const BANDS = [
  {
    id: 'lantern', bpm: [76, 90], kit: 'hall', beats: ['silk', 'slate'], ...MIX, parts: {
      ...DRUMS, run: RUN, bass: bassGuitar({ lv: -21.5 }), riff: [nylon({ lv: -22, plate: -14, pan: -0.2 }), zither({ up: 12, lv: -27, plate: -11, pan: 0.2 })], chords: grand({ lv: -22, plate: -14 }), pad: silk({ lv: -26, plate: -10 }),
      talk: grand({ group: 'lead', lv: -18.5, plate: -13 }), soft: zither({ group: 'lead', lv: -19.5, plate: -12, echo: -15 }), lead: [erhu({ lv: -20 }), flute({ group: 'lead', lv: -23.5, plate: -11 })], harm: strings({ group: 'lead', lv: -23.5, plate: -10 }), solo: erhu({ lv: -19.5 })
    }
  },
  {
    id: 'inkwash', bpm: [72, 86], kit: 'hall', beats: ['river', 'silk'], ...MIX, parts: {
      ...DRUMS, run: RUN, bass: bassGuitar({ lv: -21.5 }), riff: felt({ lv: -21.5, plate: -13 }), chords: grand({ lv: -22.5, plate: -14 }), pad: silk({ lv: -25, plate: -10 }),
      talk: nylon({ group: 'lead', rel: 0.18, lv: -18.5, plate: -13 }), soft: zither({ group: 'lead', lv: -19.5, plate: -12, echo: -15 }), lead: [flute({ group: 'lead', lv: -19, plate: -11, echo: -15 }), zither({ group: 'lead', lv: -22.5, plate: -12 })], harm: strings({ group: 'lead', lv: -23, plate: -10 }), solo: flute({ group: 'lead', lv: -19, plate: -10, echo: -14 })
    }
  },
  {
    id: 'courtyard', bpm: [80, 92], kit: 'hall', beats: ['drum', 'slate'], ...MIX, parts: {
      ...DRUMS, run: RUN, bass: bassGuitar({ lv: -21 }), riff: nylon({ lv: -22.5, plate: -14, pan: 0.2 }), chords: rhodes({ lv: -20.5, plate: -15 }), pad: silk({ lv: -26.5, plate: -11 }),
      talk: flute({ group: 'lead', lv: -19.5, plate: -12, echo: -15 }), soft: zither({ group: 'lead', lv: -19.5, plate: -12, echo: -15 }), lead: [zither({ group: 'lead', lv: -20, plate: -12, echo: -14 }), felt({ group: 'lead', lv: -23, plate: -13 })], harm: rhodes({ group: 'lead', lv: -22.5, plate: -13, sway: null }), solo: erhu({ lv: -19.5 })
    }
  },
  {
    id: 'moongate', bpm: [72, 84], kit: 'hall', beats: ['river', 'silk'], ...MIX, parts: {
      ...DRUMS, run: RUN, bass: bassGuitar({ lv: -21.5 }), riff: grand({ lv: -22.5, plate: -14 }), chords: nylon({ lv: -23, plate: -14, rake: 0.014, pan: 0.22 }), pad: silk({ lv: -25, plate: -10 }),
      talk: felt({ group: 'lead', lv: -18, plate: -12 }), soft: zither({ group: 'lead', lv: -19.5, plate: -12, echo: -15 }), lead: [grand({ group: 'lead', lv: -19, plate: -12 }), strings({ group: 'lead', lv: -22, plate: -9, slur: 7 })], harm: flute({ group: 'lead', lv: -23, plate: -11 }), solo: zither({ group: 'lead', lv: -18.5, plate: -11, echo: -14 })
    }
  }
];
