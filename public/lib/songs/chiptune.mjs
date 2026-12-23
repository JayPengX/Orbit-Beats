// Chiptune: a game's sound chip, all grown up: two pulses and a triangle, chords broken into runs, drums made of noise, a tune to whistle.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandOf, bound, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, made, air, sub, body, machine, mix, marimba } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('1564', 'C G Am Fmaj7'), chain('4516', 'Fmaj7 G C Am'), chain('6415', 'Am Fmaj7 C G'), chain('1645', 'C Am Fmaj7 G'), chain('4536', 'Fmaj7 G Em Am'), chain('4156', 'Fmaj7 C G Am'), chain('1345', 'C Em Fmaj7 G'), chain('6145', 'Am C Fmaj7 G'),
    chain('2516', 'Dm G C Am'), chain('4511', 'Fmaj7 G C C'), chain('6543', 'Am G Fmaj7 E7'), chain('1433', 'C Fmaj7 Em Am'), chain('4566', 'Fmaj7 G Am Am')
  ],
  hooks: [
    { id: 'coin', a: 'E5:2 G5:2 A5:2 G5:2 E5:4 D5:4 | E5:2 D5:2 E5:4 G5:4 -:4', turn: 'D5:2 E5:2 D5:4 A4:4 -:4', b: ['E5:2 G5:2 A5:2 G5:2 A5:4 C6:4 | A5:2 G5:2 E5:4 D5:4 -:4', 'E5:2 G5:2 A5:2 G5:2 A5:4 B5:4 | A5:2 G5:2 E5:4 D5:4 -:4', 'E5:2 G5:2 A5:2 G5:2 E5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4'] },
    { id: 'jump', a: 'A4:2 D5:2 E5:4 -:2 E5:2 D5:2 E5:2 | G5:4 E5:4 D5:4 -:4', turn: 'D5:4 E5:4 A4:4 -:4', b: 'A4:2 D5:2 E5:4 -:2 G5:2 E5:2 G5:2 | A5:4 G5:4 E5:4 -:4' },
    { id: 'hero', a: 'E5:4 E5:2 D5:2 E5:4 G5:4 | A5:6 G5:2 E5:4 -:4', turn: ['D5:6 E5:2 D5:4 -:4', 'D5:6 E5:2 B4:4 -:4'], b: ['E5:4 E5:2 D5:2 E5:4 A5:4 | G5:2 A5:2 G5:2 E5:2 D5:4 -:4', 'E5:4 E5:2 D5:2 E5:4 A5:4 | G#5:2 A5:2 G#5:2 E5:2 D5:4 -:4'] },
    { id: 'pixel', a: 'G5:2 E5:2 G5:2 A5:2 G5:4 -:4 | D5:2 E5:2 D5:2 G5:2 E5:4 -:4', turn: ['D5:2 E5:2 D5:2 A4:2 D5:4 -:4', 'D5:2 E5:2 D5:2 B4:2 G#4:4 -:4'], b: ['G5:2 E5:2 G5:2 A5:2 C6:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4', 'G5:2 E5:2 G5:2 A5:2 B5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4', 'G5:2 E5:2 G5:2 A5:2 G5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4', 'G5:2 E5:2 G5:2 A5:2 C6:4 A5:4 | G#5:2 E5:2 D5:4 E5:4 -:4'] },
    { id: 'castle', a: 'A4:2 E5:2 A4:2 D5:2 A4:2 E5:2 D5:4 | E5:4 A4:4 D5:4 -:4', turn: ['E5:4 D5:4 A4:4 -:4', 'E5:4 D5:4 B4:4 -:4'], b: ['A4:2 E5:2 A4:2 G5:2 A4:2 E5:2 G5:4 | A5:4 G5:4 E5:4 -:4', 'A4:2 E5:2 A4:2 G5:2 A4:2 E5:2 G5:4 | G#5:4 E5:4 D5:4 -:4'] },
    { id: 'cloud', a: 'E5:6 D5:2 E5:2 G5:2 A5:4 | G5:6 E5:2 D5:4 -:4', turn: ['E5:6 D5:2 A4:4 -:4', 'E5:6 D5:2 B4:4 -:4'], b: ['E5:6 D5:2 E5:2 G5:2 C6:4 | A5:6 G5:2 E5:4 -:4', 'E5:6 D5:2 E5:2 G5:2 B5:4 | A5:6 G5:2 E5:4 -:4', 'E5:6 D5:2 E5:2 G5:2 A5:4 | G5:2 A5:2 G5:2 E5:2 E5:4 -:4'] },
    { id: 'ladder', a: 'D5:2 E5:2 G5:2 A5:2 G5:2 E5:2 D5:4 | E5:2 G5:2 E5:4 -:8', turn: ['D5:2 E5:2 A4:4 -:8', 'D5:2 E5:2 B4:4 -:8'], b: ['D5:2 E5:2 G5:2 A5:2 C6:2 A5:2 G5:4 | A5:2 G5:2 E5:4 -:8', 'D5:2 E5:2 G5:2 A5:2 B5:2 A5:2 G5:4 | A5:2 G5:2 E5:4 -:8', 'D5:2 E5:2 G5:2 A5:2 C6:2 A5:2 G5:4 | B5:2 G#5:2 E5:4 -:8'] },
    { id: 'bounce', a: 'G5:2 -:2 G5:2 A5:2 G5:2 E5:2 D5:4 | E5:2 -:2 E5:2 G5:2 D5:4 -:4', turn: ['E5:2 -:2 E5:2 D5:2 A4:4 -:4', 'E5:2 -:2 E5:2 D5:2 B4:4 -:4'], b: ['G5:2 -:2 G5:2 A5:2 G5:2 E5:2 A5:4 | G5:2 -:2 E5:2 G5:2 E5:4 -:4', 'G5:2 -:2 G5:2 A5:2 G5:2 E5:2 A5:4 | G#5:2 -:2 E5:2 G#5:2 E5:4 -:4'] },
    { id: 'quest', a: 'A4:4 E5:4 D5:2 E5:2 G5:4 | E5:8 D5:4 -:4', turn: ['D5:8 A4:4 -:4', 'D5:8 B4:4 -:4'], b: ['A4:4 E5:4 D5:2 G5:2 A5:4 | G5:8 E5:4 -:4', 'A4:4 E5:4 D5:2 G5:2 A5:4 | G#5:8 E5:4 -:4'] },
    { id: 'turbo', a: 'E5:2 E5:2 D5:2 E5:2 G5:2 E5:2 D5:2 A4:2 | D5:2 D5:2 E5:4 -:8', turn: 'A4:2 D5:2 G4:4 -:8', b: 'E5:2 E5:2 D5:2 E5:2 G5:2 A5:2 G5:2 E5:2 | A5:2 G5:2 E5:4 -:8' },
    { id: 'save', a: 'G5:3 E5:3 D5:2 E5:4 -:4 | G5:3 E5:3 A5:2 G5:4 -:4', turn: 'E5:3 D5:3 A4:2 D5:4 -:4', b: 'G5:3 E5:3 D5:2 E5:4 G5:4 | A5:3 G5:3 E5:2 D5:4 -:4' },
    { id: 'star', a: 'A5:2 G5:2 A5:2 E5:4 D5:2 E5:4 | G5:2 E5:2 G5:2 D5:4 -:6', turn: 'G5:2 E5:2 D5:2 A4:4 -:6', b: 'A5:2 G5:2 A5:2 E5:4 G5:2 A5:4 | G5:2 E5:2 D5:2 E5:4 -:6' },
    { id: 'garden', a: ['C5:2 E5:2 G5:4 E5:2 D5:2 E5:4 | D5:2 C5:2 A4:4 -:8', 'A4:2 E5:2 G5:4 E5:2 D5:2 E5:4 | D5:2 C5:2 A4:4 -:8'], turn: 'A4:2 E5:2 D5:4 -:8', b: ['C5:2 E5:2 G5:4 E5:2 G5:2 A5:4 | G5:2 E5:2 D5:4 -:8', 'A4:2 E5:2 G5:4 E5:2 G5:2 A5:4 | G5:2 E5:2 D5:4 -:8'] },
    { id: 'slime', a: 'G5:2 G5:2 D5:2 G5:2 -:2 E5:2 A5:4 | G5:2 D5:2 E5:4 D5:4 -:4', turn: 'E5:2 D5:2 G4:4 A4:4 -:4', b: ['G5:2 G5:2 D5:2 G5:2 -:2 A5:2 C6:4 | A5:2 G5:2 E5:4 G5:4 -:4', 'G5:2 G5:2 D5:2 G5:2 -:2 E5:2 A5:4 | A5:2 G5:2 D5:4 E5:4 -:4'] },
    { id: 'dragon', a: 'A4:6 A4:2 E5:4 D5:4 | E5:6 D5:2 A4:4 -:4', turn: 'D5:6 E5:2 G5:4 -:4', b: 'A4:6 A4:2 E5:4 G5:4 | A5:6 G5:2 E5:4 -:4' },
    { id: 'chest', a: 'D5:1 E5:1 G5:2 A5:4 G5:2 E5:2 G5:4 | D5:1 E5:1 G5:2 E5:4 -:8', turn: 'D5:1 E5:1 D5:2 A4:4 -:8', b: ['D5:1 E5:1 G5:2 A5:4 G5:2 A5:2 C6:4 | A5:2 G5:2 E5:4 -:8', 'D5:1 E5:1 G5:2 A5:4 G5:2 E5:2 A5:4 | G5:2 E5:2 D5:4 -:8'] },
    { id: 'heart', a: 'E5:4 G5:4 D5:4 E5:4 | A4:4 D5:4 E5:4 -:4', turn: 'A4:4 E5:4 D5:4 -:4', b: 'E5:4 G5:4 D5:4 G5:4 | A5:4 G5:4 E5:4 -:4' },
    { id: 'boss', a: 'A4:2 A4:2 E5:2 A4:2 D5:2 A4:2 E5:2 D5:2 | A4:2 A4:2 E5:2 G5:2 E5:4 -:4', turn: 'A4:2 A4:2 D5:2 E5:2 D5:4 -:4', b: 'A4:2 A4:2 E5:2 A4:2 G5:2 A4:2 A5:2 G5:2 | E5:2 G5:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'flag', a: 'G5:6 E5:2 A5:4 G5:4 | E5:6 G5:2 D5:4 -:4', turn: 'E5:6 D5:2 A4:4 -:4', b: ['G5:6 E5:2 A5:4 C6:4 | B5:2 A5:2 G5:4 E5:4 -:4', 'G5:6 E5:2 A5:4 G5:4 | A5:2 G5:2 E5:4 D5:4 -:4'] },
    { id: 'warp', a: 'E5:2 D5:2 E5:2 G5:2 A5:2 G5:2 E5:2 G5:2 | D5:4 A4:4 D5:4 -:4', turn: 'D5:4 E5:4 A4:4 -:4', b: 'E5:2 D5:2 E5:2 G5:2 A5:2 G5:2 A5:2 C6:2 | A5:4 G5:4 E5:4 -:4' }
  ],
  verses: [
    { id: 'path', a: 'E4:2 G4:2 A4:4 G4:2 A4:2 D5:4 | A4:4 G4:4 -:8', turn: 'A4:4 D4:4 -:8', b: 'E4:2 G4:2 A4:4 G4:2 A4:2 E5:4 | D5:4 A4:4 -:8' },
    { id: 'shop', a: 'A4:2 -:2 G4:2 -:2 A4:2 D5:2 A4:4 | G4:2 -:2 E4:2 -:2 G4:4 -:4', turn: 'G4:2 -:2 A4:2 -:2 D4:4 -:4', b: 'A4:2 -:2 G4:2 -:2 A4:2 D5:2 E5:4 | D5:2 -:2 A4:2 -:2 G4:4 -:4' },
    { id: 'cave', a: '-:4 A4:4 E4:4 A4:4 | -:4 D5:4 A4:4 -:4', turn: '-:4 G4:4 D4:4 -:4', b: '-:4 A4:4 E4:4 E5:4 | -:4 D5:4 G4:4 -:4' },
    { id: 'keeper', a: 'D4:2 A4:2 G4:2 A4:2 D5:4 A4:4 | G4:2 A4:2 E4:4 -:8', turn: 'G4:2 E4:2 D4:4 -:8', b: 'D4:2 A4:2 G4:2 A4:2 E5:4 D5:4 | A4:2 D5:2 A4:4 -:8' },
    { id: 'tiles', a: 'G4:2 G4:2 A4:2 G4:2 D5:2 -:2 A4:4 | -:8 G4:2 A4:2 D4:4', turn: '-:8 G4:2 E4:2 D4:4', b: 'G4:2 G4:2 A4:2 G4:2 E5:2 -:2 D5:4 | -:8 D5:2 E5:2 A4:4' }
  ],
  breaks: [
    { id: 'water', loop: chain('4536b', 'Fmaj7 G Em Am Fmaj7 G C C'), line: 'A4:6 C5:6 F5:4 | D5:6 B4:6 -:4 | G4:6 B4:6 E5:4 | C5:6 A4:6 -:4 | A4:6 C5:6 F5:4 | G5:6 D5:6 -:4 | E5:6 G5:6 E5:4 | C5:8 -:8' },
    { id: 'level', loop: chain('6543b', 'Am G Fmaj7 E7 Am G Fmaj7 G'), line: 'E5:4 C5:4 A4:4 C5:4 | D5:4 B4:4 G4:4 -:4 | C5:4 A4:4 F4:4 A4:4 | B4:4 G#4:4 E4:4 -:4 | E5:4 C5:4 A4:4 C5:4 | D5:4 B4:4 G4:4 -:4 | F5:4 E5:4 C5:4 A4:4 | D5:8 -:8' },
    { id: 'night', loop: chain('2516b', 'Dm G C Am Dm G Em Am'), line: 'F5:4 E5:2 D5:2 A4:4 D5:4 | B4:4 D5:4 G5:4 -:4 | E5:4 D5:2 C5:2 G4:4 C5:4 | A4:4 C5:4 E5:4 -:4 | F5:4 E5:2 D5:2 A4:4 D5:4 | G5:4 D5:4 B4:4 -:4 | G5:4 E5:4 B4:4 G4:4 | A4:8 -:8' },
    { id: 'bonus', loop: chain('1465b', 'C Fmaj7 Am G C Fmaj7 Dm G'), line: 'G5:2 E5:2 C5:4 G4:4 C5:4 | A4:2 C5:2 F5:4 E5:4 -:4 | E5:2 C5:2 A4:4 E4:4 A4:4 | B4:2 D5:2 G5:4 D5:4 -:4 | G5:2 E5:2 C5:4 G4:4 C5:4 | A5:2 F5:2 C5:4 A4:4 -:4 | F5:2 D5:2 A4:4 D5:4 F5:4 | G5:8 -:8' }
  ],
  // The chip's chords: one note at a time, so fast they are one.
  arps: ['0123012301230123', '0213021302130213', '01230123|43210123', '012.012.012.012.', '0.12.0.12.0.1.2.', '3210321032103210', '0123..0123..0123'],
  comps: ['X...X...X...X...', 'X..X..X.X..X..X.', '..X...X...X...X.', 'X.....X...X.....'],
  basses: ['R-O-R-O-R-O-R-O-', 'R-R-O-R-R-R-O-R-', 'R-..R-O-R-..5-O-', 'R---R-O-..R-5-O-', 'R-R-R-R-O-O-5-5-', 'R--R--O-R--R--5-'],
  beats: [
    { id: 'run', bpm: [142, 158], verse: { k: 'X.....X.X.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' }, hook: { k: 'X.....X.X...x...|X.....X.X.x.....', s: '....X.......X..o', h: 'x-x-x-x-x-x-x-x-' } },
    { id: 'march', bpm: [132, 148], verse: { k: 'X.......X.......', s: '....X.......X...', h: 'x...x...x...x...' }, hook: { k: 'X...x...X...x...', s: '....X..o....X.o.', h: 'x.xxx.x.x.xxx.x.' } },
    { id: 'skip', bpm: [136, 152], verse: { k: 'X..X....X..X....', s: '....X.......X...', h: '..x...x...x...x.' }, hook: { k: 'X..X....X..X..x.', s: '....X.......X...', h: 'x-x.x-x.x-x.x-x.' } }
  ],
  fills: [{ s: '....X...X.X.XXXX' }, { s: 'X.X.X.X.XXXXXXXX' }, { s: '....X..X..X.X.X.' }, { s: '....X...4...4...' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['hook', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 16], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, beat = pick(B.beats), pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mids = pick([0, 1]) ? B.breaks : [...B.breaks].reverse(), talk = second(B.verses, loop, ask.verse, pick);
  const form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(75 - top, 82 - top) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), H = hands(P, { R, LO: 31 - key }), arps = [pick(B.arps), pick(B.arps)], comp = pick(B.comps), low = [pick(B.basses), pick(B.basses)];
  let turn = 0;
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.riff(S, c, arps[0], { v: 0.62, least: 1 }); H.bass(S, c, low[0], { from: 2, v: 0.78 }); H.beat(S, beat.verse, { n: 4, skip: 'ks', v: 0.8 }); H.beat(S, beat.verse, { from: 4, n: 3, v: 0.9 }); H.fill(S, B.fills, { v: 0.85 });
      H.pad(S, c, { v: 0.5 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.75);
    } else if (S.kind === 'verse') {
      H.beat(S, beat.verse, { n: 7 }); H.beat(S, beat.verse, { from: 7, skip: 's' }); H.fill(S, B.fills, { v: 0.88 }); H.bass(S, c, low[0], { v: 0.85 }); H.chords(S, c, comp, { v: 0.68, gap: 0.12 });
      if (talk) H.sing('talk', S.at, talk[1], 0.84);
      H.riff(S, c, arps[0], { v: S.more ? 0.62 : 0.5, least: 1 });
      if (S.more) H.pad(S, c, { v: 0.45 });
      if (S.more && next.kind === 'hook') H.cut(['kick', 'hats', 'bass', 'riff', 'chords'], end - 4, end);
    } else if (S.kind === 'hook') {
      H.beat(S, beat.hook, { n: 7 }); H.beat(S, beat.hook, { from: 7, skip: 's' }); H.fill(S, B.fills); H.bass(S, c, low[1], { v: 0.94 }); H.riff(S, c, arps[1], { v: 0.66, least: 1 }); H.sing('lead', S.at, lead, 0.95);
      if (S.more) H.pad(S, c, { v: 0.55 }), H.chords(S, c, comp, { v: 0.62, gap: 0.12 });
      if (S.last) H.under('harm', S.at, lead, c, 0.7);
      H.fx(S.at, 'crash', 0.7);
    } else if (S.kind === 'break') {
      const mid = mids[turn++ % 2];
      for (let b = 0; b < S.bars; b += 8) { const X = { at: S.at + b, bars: 8 }, m = chordsOver(mid.loop, 8), line = tune(mid.line); H.pad(X, m, { v: 0.6 }); H.riff(X, m, '0.1.2.1.0.1.2.1.', { v: 0.6 }); H.sing('soft', X.at, line, b ? 0.9 : 0.82); H.roots(X, m, { from: b ? 0 : 4, v: 0.7 }); if (b) H.beat(X, { k: 'X.......X.......', h: '..x...x...x...x.' }, { n: 7, v: 0.85 }); }
      H.fill(S, B.fills); H.fx(S.at, 'crash', 0.5);
    } else {
      H.beat(S, beat.verse, { n: 6 }); H.bass(S, c, low[0], { v: 0.8, n: S.bars - 1 }); H.riff(S, c, arps[0], { v: 0.62, n: S.bars - 1, least: 1 }); H.sing('soft', S.at, lead.filter(q => q.s < 64), 0.75);
      H.close(S, c, ['pad', 'chords'], { v: 0.65, long: 14, bass: 8, kick: true });
      for (const [k, m] of [...c[0].notes, c[0].notes[0] + 12].entries()) P.note('riff', end - 16 + k * 1.0, k === 4 ? 10 : 2, m, 0.7);
    }
  });
  clear(P, ['pad', 'chords'], ['lead', 'soft', 'harm', 'talk']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, beat: beat.id, mid: mids[0].id, verse: talk?.[0].id } });
}

// ---- Its kits ----

// The chip has one voice for drums, noise; here it is a little rounder, and the kick is a triangle falling.
const noise = (more = {}) => made((V, sr) => V.crack(sr, { hz: 210, body: 0.55, tone: 0.045, noise: 0.75, tail: 0.075, bright: 0.2, ...more }));
const KITS = {
  chip: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 260, end: 58, fall: 0.026, hold: 0.03, len: 0.07, click: 0.15, drive: 0.8 }))], db: 0 }, s: { layers: [noise()], eq: [lp(7000)], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.014, hz: 6800, tone: 0.1 }))], eq: [lp(9500)], db: 0, pan: 0.12 }, o: { layers: [made((V, sr) => V.tick(sr, { d: 0.06, hz: 6200, tone: 0.1 }))], eq: [lp(9000)], db: 0, pan: 0.12, choke: ['h'] }
  },
  crunch: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 210, end: 52, fall: 0.022, hold: 0.045, len: 0.09, click: 0.3, drive: 1.4 }))], db: 0 }, s: { layers: [noise({ hz: 185, tail: 0.1 }), made((V, sr) => V.clap(sr, { hz: 1250, tail: 0.08 }), { db: -7 })], eq: [lp(7500)], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.018, hz: 7200, tone: 0.2 }))], eq: [lp(10000)], db: 0, pan: 0.12 }, o: { layers: [made((V, sr) => V.tick(sr, { d: 0.07, hz: 6500, tone: 0.2 }))], eq: [lp(9500)], db: 0, pan: 0.12, choke: ['h'] }
  }
};

// ---- Its bands ----

const MIX = mix({ music: { eq: [hp(150), lp(7500)] }, lead: { eq: [lp(8000)] }, plate: { secs: 1.2, damp: 4800 }, echo: { back: 0.3, dark: 3800 }, duck: 0.2, eq: [lo(90, 0.5), pk(2800, -1.5, 0.8), hi(8000, 0.5)] }), DRUMS = machine({ kick: 2, snare: -1.5, hats: -14.5, cymbal: -13 });
// A pulse wave: its width is its colour. (Softened over 3 kHz: a real chip's edge, without the headache.)
const pulse = (w, f, more = {}, p = {}) => ({ play: 'synth', p: { osc: [{ w }], amp: [0.002, 0.3, 0.6, 0.03], lp: { f, env: 0.4, a: 0.001, d: 0.12, s: 0.6, q: 0.7, vel: 0.5 }, hp: 160, ...p }, ...more });
const chipBass = (more = {}) => [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'tri', sync: true }, { w: 'square', g: 0.12, sync: true }], amp: [0.002, 0.6, 0.8, 0.025] }, eq: [hp(50), lp(2600)], lv: -15, duck: 0.15, duckFor: 0.2, ...more }, body({ lv: -19, duck: 0.15, duckFor: 0.2 })];
const VIB = { vib: { hz: 5.8, cents: 13, after: 0.18 } };
export const BANDS = [
  {
    id: 'hero', kit: 'chip', ...MIX, parts: {
      ...DRUMS, bass: chipBass(), chords: pulse('p25', 1700, { lv: -21.5, plate: -18, pan: -0.25 }, { amp: [0.002, 0.12, 0.2, 0.03] }), riff: pulse('p12', 1900, { lv: -23, plate: -18, echo: -17, pan: 0.3 }, { amp: [0.002, 0.09, 0.25, 0.02] }), pad: pulse('p25', 1100, { lv: -26, plate: -12 }, { osc: [{ w: 'p25', uni: 3, det: 9, wide: 1 }], amp: [0.03, 0.8, 0.8, 0.12] }),
      talk: pulse('p25', 2400, { group: 'lead', lv: -23, plate: -13, echo: -13 }, { osc: [{ w: 'p25', uni: 3, det: 9, wide: 0.8 }], ...VIB }), soft: pulse('p25', 1900, { group: 'lead', lv: -21.5, plate: -11, echo: -11 }, { osc: [{ w: 'p25', uni: 3, det: 8, wide: 0.8 }, { w: 'tri', g: 0.7 }], ...VIB }), lead: pulse('p25', 2600, { group: 'lead', lv: -22, plate: -14, echo: -12 }, { osc: [{ w: 'p25', uni: 2, det: 6, wide: 0.6 }, { w: 'tri', g: 0.5 }], amp: [0.002, 0.18, 0.28, 0.04], ...VIB }), harm: pulse('p25', 1900, { group: 'lead', lv: -26, plate: -15, echo: -16, pan: -0.2 }, VIB)
    }
  },
  {
    id: 'town', kit: 'chip', ...MIX, parts: {
      ...DRUMS, bass: chipBass({ lv: -15.5 }), chords: marimba({ lv: -20.5, plate: -16, pan: -0.2 }), riff: pulse('p25', 1300, { lv: -23.5, plate: -16, echo: -16, pan: 0.3 }, { amp: [0.002, 0.1, 0.2, 0.03] }), pad: air(1700, { lv: -26, plate: -11 }),
      talk: pulse('p25', 2000, { group: 'lead', lv: -22.5, plate: -12, echo: -13 }, { osc: [{ w: 'p25', uni: 3, det: 9, wide: 0.8 }], ...VIB }), soft: pulse('p25', 1700, { group: 'lead', lv: -22, plate: -10, echo: -11 }, { osc: [{ w: 'p25', uni: 3, det: 9, wide: 0.8 }], ...VIB }), lead: pulse('p25', 2400, { group: 'lead', lv: -21.5, plate: -12, echo: -12 }, { osc: [{ w: 'p25', uni: 3, det: 9, wide: 0.8 }, { w: 'p25', semi: -12, g: 0.4 }], ...VIB }), harm: pulse('p25', 1500, { group: 'lead', lv: -27, plate: -14, echo: -16, pan: -0.2 }, VIB)
    }
  },
  {
    id: 'castle', kit: 'crunch', ...MIX, parts: {
      ...DRUMS, bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'square', sync: true }], amp: [0.002, 0.3, 0.55, 0.025], lp: { f: 420, env: 1.4, a: 0.001, d: 0.1, s: 0.35, q: 0.9, poles: 4, vel: 0.6, key: 0.4 } }, eq: [hp(60)], lv: -16.5, duck: 0.2, duckFor: 0.2 }, sub({ lv: -16, duck: 0.25, duckFor: 0.2 })],
      chords: pulse('p12', 1500, { lv: -22, plate: -17, pan: -0.25 }, { amp: [0.002, 0.14, 0.25, 0.03] }), riff: pulse('p25', 1500, { lv: -22.5, plate: -17, echo: -15, pan: 0.3 }, { amp: [0.002, 0.08, 0.2, 0.02] }), pad: pulse('square', 900, { lv: -26.5, plate: -12 }, { osc: [{ w: 'square', uni: 3, det: 10, wide: 1 }], amp: [0.03, 0.8, 0.8, 0.12] }),
      talk: pulse('square', 1700, { group: 'lead', lv: -23, plate: -13, echo: -13 }, { osc: [{ w: 'square', uni: 3, det: 8, wide: 0.8 }], ...VIB }), soft: pulse('p25', 1700, { group: 'lead', lv: -23, plate: -13, echo: -13 }, VIB), lead: pulse('square', 2000, { group: 'lead', lv: -22, plate: -15, echo: -13 }, { osc: [{ w: 'square' }, { w: 'p25', uni: 2, det: 7, wide: 0.6, g: 0.5 }], ...VIB }), harm: pulse('p25', 1700, { group: 'lead', lv: -26, plate: -15, echo: -16, pan: -0.2 }, VIB)
    }
  },
  {
    id: 'space', kit: 'crunch', ...MIX, parts: {
      ...DRUMS, bass: chipBass({ lv: -15.5 }), chords: pulse('p25', 1300, { lv: -21.5, plate: -14, echo: -18, pan: -0.2 }, { osc: [{ w: 'p25', uni: 3, det: 9, wide: 0.9 }], amp: [0.002, 0.2, 0.25, 0.05] }), riff: { play: 'chime', p: { tail: 0.3, pairs: [{ c: 1, m: 2, i: 0.8, d: 0.08, g: 1, a: 0.2 }] }, eq: [hp(300)], lv: -23.5, plate: -14, echo: -13, spread: 0.3 }, pad: air(2300, { lv: -25, plate: -10 }),
      talk: pulse('p25', 1800, { group: 'lead', lv: -23.5, plate: -14, echo: -12 }, VIB), soft: { group: 'lead', play: 'chime', p: { tail: 0.5, pairs: [{ c: 1, m: 2, i: 0.6, d: 0.2, g: 1, a: 0.5 }] }, eq: [hp(250)], lv: -22.5, plate: -11, echo: -12 }, lead: pulse('p25', 2200, { group: 'lead', lv: -22, plate: -13, echo: -12 }, { osc: [{ w: 'p25', uni: 3, det: 8, wide: 0.7 }, { w: 'tri', g: 0.6 }], ...VIB }), harm: air(2600, { group: 'lead', lv: -26.5, plate: -11 })
    }
  }
];
