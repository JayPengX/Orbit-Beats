// City Pop: a drummer and a bass guitar that dance, bright major sevenths, a clean guitar's chops, a tune for driving at night.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandsOf, bound, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, made, air, rhodes, sung, picked, bassGuitar, chops, drummer, mix, grand, vibes, nylon, flute, strings, silk, cp80, fm } from './rack.mjs';
import { GROOVES, FILLS } from '../grooves.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('4536', 'Fmaj9 G13 Em7 Am9'), chain('4361', 'Fmaj9 E7#9 Am9 Gm9:.5 C13:.5'), chain('2536', 'Dm9 G13 Em7 Am9'), chain('4321', 'Fmaj9 Em7 Dm9 Cmaj9'), chain('2516', 'Dm9 G13 Cmaj9 Am9'), chain('4436', 'Fmaj9 Fm6 Em7 Am9'),
    chain('1625', 'Cmaj9 Am9 Dm9 G13'), chain('6345', 'Am9 Em7 Fmaj9 G13'), chain('2345', 'Dm9 Em7 Fmaj9 G13'), chain('4511', 'Fmaj9 G13 Cmaj9 Cmaj9'), chain('4251', 'Fmaj9 Dm9 G13 Cmaj9'), chain('4365', 'Fmaj9 Em7 Am9 D9')
  ],
  hooks: [
    { id: 'neon', a: 'E5:3 G5:3 A5:4 G5:2 E5:4 | D5:3 E5:3 G5:6 -:4', turn: 'D5:3 E5:3 A4:6 -:4', b: ['E5:3 G5:3 A5:4 C6:2 A5:4 | G5:3 E5:3 D5:2 E5:4 -:4', 'E5:3 G5:3 A5:4 C6:2 A5:4 | G5:3 E5:3 D5:2 A4:4 -:4'] },
    { id: 'taxi', a: '-:2 A5:2 G5:2 E5:4 D5:2 E5:4 | -:2 G5:2 E5:2 D5:4 C5:2 A4:4', turn: '-:2 G5:2 E5:2 D5:4 E5:2 G5:4', b: ['-:2 A5:2 G5:2 E5:4 G5:2 A5:4 | -:2 C6:2 A5:2 G5:6 -:4', '-:2 A5:2 G5:2 E5:4 G5:2 A5:4 | -:2 G5:2 E5:2 D5:6 -:4'] },
    { id: 'harbor', a: 'G5:6 A5:2 E5:4 D5:4 | A4:6 D5:2 E5:4 -:4', turn: ['B4:6 D5:2 G4:4 -:4', 'A4:6 C5:2 G4:4 -:4'], b: 'G5:6 A5:2 G5:4 E5:4 | D5:6 E5:2 D5:2 A4:2 -:4' },
    { id: 'skyline', a: 'A5:2 A5:2 -:2 G5:2 A5:2 G5:2 E5:4 | G5:2 G5:2 -:2 E5:2 D5:4 -:4', turn: 'G5:2 G5:2 -:2 E5:2 A4:4 -:4', b: ['A5:2 A5:2 -:2 G5:2 A5:2 C6:2 A5:4 | G5:2 E5:2 -:2 D5:2 E5:4 -:4', 'A5:2 A5:2 -:2 G5:2 A5:2 C6:2 A5:4 | G5:2 E5:2 -:2 D5:2 A4:4 -:4'] },
    { id: 'glass', a: 'E5:4 -:2 E5:2 G5:2 E5:2 D5:4 | -:2 A4:2 D5:2 E5:6 -:4', turn: '-:2 A4:2 D5:2 G5:6 -:4', b: 'E5:4 -:2 E5:2 G5:2 A5:2 G5:4 | -:2 E5:2 D5:2 E5:2 A5:4 -:4' },
    { id: 'cassette', a: 'D5:2 E5:2 G5:4 -:2 A5:2 G5:4 | E5:2 D5:2 E5:4 -:8', turn: 'E5:2 D5:2 A4:4 -:8', b: ['D5:2 E5:2 G5:4 -:2 A5:2 C6:4 | A5:2 G5:2 E5:4 -:8', 'D5:2 E5:2 G5:4 -:2 A5:2 B5:4 | A5:2 G5:2 E5:4 -:8', 'D5:2 E5:2 G5:4 -:2 A5:2 A5:4 | G5:2 E5:2 D5:4 -:8'] },
    { id: 'marina', a: 'E5:10 D5:2 E5:4 | G5:8 -:8', turn: ['D5:8 -:8', 'A4:8 -:8'], b: 'E5:10 G5:2 A5:4 | G5:4 E5:4 D5:4 -:4' },
    { id: 'breeze', a: ['C5:2 D5:2 E5:4 -:2 G5:2 E5:4 | D5:2 C5:2 A4:6 -:6', 'B4:2 D5:2 E5:4 -:2 G5:2 E5:4 | D5:2 B4:2 A4:6 -:6'], turn: 'D5:2 E5:2 G4:6 -:6', b: ['C5:2 D5:2 E5:4 -:2 G5:2 A5:4 | G5:2 E5:2 D5:6 -:6', 'B4:2 D5:2 E5:4 -:2 G5:2 A5:4 | G5:2 E5:2 D5:6 -:6'] },
    { id: 'mirror', a: '-:4 E5:2 D5:2 E5:4 A5:4 | -:4 G5:2 E5:2 D5:4 -:4', turn: '-:4 D5:2 E5:2 A4:4 -:4', b: ['-:4 E5:2 D5:2 E5:4 A5:4 | C6:2 A5:2 G5:2 E5:2 G5:4 -:4', '-:4 E5:2 D5:2 E5:4 A5:4 | B5:2 A5:2 G5:2 E5:2 D5:4 -:4'] },
    { id: 'avenue', a: 'A4:3 C5:3 E5:4 D5:2 E5:4 | G5:3 E5:3 D5:4 -:6', turn: ['G4:3 B4:3 D5:4 -:6', 'A4:3 C5:3 D5:4 -:6'], b: 'A4:3 C5:3 E5:4 G5:2 A5:4 | G5:3 A5:3 E5:4 -:6' },
    { id: 'lights', a: 'E5:1 G5:1 A5:2 G5:4 E5:2 D5:2 E5:4 | E5:1 G5:1 A5:2 G5:4 -:8', turn: 'D5:1 E5:1 G5:2 E5:4 -:8', b: 'E5:1 G5:1 A5:2 G5:4 A5:2 G5:2 E5:4 | D5:2 E5:2 A4:4 -:8' },
    { id: 'driver', a: 'A5:4 G5:2 A5:4 G5:2 E5:4 | D5:4 E5:2 D5:4 -:6', turn: 'D5:4 E5:2 G5:4 -:6', b: 'A5:4 G5:2 A5:4 C6:2 A5:4 | G5:4 E5:2 D5:4 -:6' },
    { id: 'summer', a: 'G5:4 A5:2 G5:2 -:2 E5:2 G5:4 | D5:4 E5:2 D5:2 -:8', turn: 'D5:4 E5:2 A4:2 -:8', b: ['G5:4 A5:2 G5:2 -:2 A5:2 C6:4 | A5:4 G5:2 E5:2 -:8', 'G5:4 A5:2 G5:2 -:2 A5:2 B5:4 | A5:4 G5:2 E5:2 -:8', 'G5:4 A5:2 G5:2 -:2 E5:2 A5:4 | G5:4 E5:2 D5:2 -:8'] },
    { id: 'phone', a: '-:4 -:2 E5:2 E5:2 D5:2 E5:4 | G5:6 E5:4 -:6', turn: 'D5:6 A4:4 -:6', b: '-:4 -:2 E5:2 E5:2 G5:2 A5:4 | G5:6 D5:4 -:6' },
    { id: 'pool', a: 'G5:3 G5:3 A5:4 E5:2 G5:4 | D5:3 D5:3 E5:4 -:6', turn: 'D5:3 E5:3 A4:4 -:6', b: ['G5:3 G5:3 A5:4 C6:2 A5:4 | G5:3 E5:3 D5:4 -:6', 'G5:3 G5:3 A5:4 C6:2 A5:4 | A5:3 E5:3 D5:4 -:6'] },
    { id: 'palmtree', a: 'E5:2 D5:2 E5:2 A5:6 G5:4 | E5:2 D5:2 E5:2 G5:6 -:4', turn: 'E5:2 D5:2 E5:2 A4:6 -:4', b: ['E5:2 D5:2 E5:2 A5:4 C6:2 A5:4 | G5:2 E5:2 D5:2 E5:6 -:4', 'E5:2 D5:2 E5:2 A5:4 C6:2 A5:4 | A5:2 E5:2 D5:2 E5:6 -:4'] },
    { id: 'magazine', a: ['A5:4 -:2 E5:2 G5:4 -:2 D5:2 | E5:4 -:2 D5:2 A4:4 -:4', 'A5:4 -:2 E5:2 G5:4 -:2 D5:2 | E5:4 -:2 D5:2 B4:4 -:4'], turn: ['E5:4 -:2 D5:2 G5:4 -:4', 'E5:4 -:2 D5:2 A4:4 -:4'], b: ['A5:4 -:2 E5:2 G5:4 -:2 A5:2 | C6:4 -:2 A5:2 G5:4 -:4', 'A5:4 -:2 E5:2 G5:4 -:2 A5:2 | B5:4 -:2 A5:2 G5:4 -:4', 'A5:4 -:2 E5:2 G5:4 -:2 A5:2 | E5:4 -:2 G5:2 D5:4 -:4'] },
    { id: 'motel', a: '-:2 D5:2 E5:4 G5:4 A5:4 | -:2 G5:2 E5:4 D5:4 -:4', turn: '-:2 D5:2 E5:4 A4:4 -:4', b: ['-:2 D5:2 E5:4 G5:4 C6:4 | -:2 A5:2 G5:4 E5:4 -:4', '-:2 D5:2 E5:4 G5:4 A5:4 | -:2 G5:2 A5:4 E5:4 -:4'] },
    { id: 'elevator', a: 'D5:4 E5:4 G5:4 A5:4 | E5:6 D5:2 -:8', turn: 'A4:6 D5:2 -:8', b: ['D5:4 E5:4 G5:4 C6:4 | A5:6 G5:2 -:8', 'D5:4 E5:4 G5:4 A5:4 | G5:6 E5:2 -:8'] },
    { id: 'postbox', a: 'G5:2 E5:4 G5:2 A5:2 E5:4 D5:2 | G5:4 -:2 E5:2 D5:2 A4:2 -:4', turn: ['E5:4 -:2 D5:2 A4:4 -:4', 'E5:4 -:2 D5:2 G4:4 -:4'], b: ['G5:2 E5:4 G5:2 A5:2 C6:4 A5:2 | G5:4 -:2 E5:2 D5:4 -:4', 'G5:2 E5:4 G5:2 A5:2 G5:4 A5:2 | G5:4 -:2 D5:2 E5:4 -:4'] }
  ],
  verses: [
    { id: 'curb', a: 'E4:2 G4:2 A4:4 -:4 G4:2 A4:2 | D5:4 A4:4 -:8', turn: 'A4:4 G4:4 -:8', b: 'E4:2 G4:2 A4:4 -:4 A4:2 D5:2 | E5:6 D5:2 -:8' },
    { id: 'radio', a: '-:4 A4:2 A4:2 -:2 G4:2 A4:4 | -:4 D5:4 A4:4 -:4', turn: '-:4 D5:4 E5:4 -:4', b: '-:4 A4:2 A4:2 -:2 D5:2 E5:4 | -:4 G5:4 E5:2 D5:2 -:4' },
    { id: 'coat', a: 'A4:6 G4:2 E4:4 -:4 | G4:4 A4:4 -:8', turn: 'D4:4 E4:4 -:8', b: 'A4:6 D5:2 E5:4 -:4 | D5:4 A4:4 -:8' },
    { id: 'rail', a: 'E5:2 -:2 D5:2 -:2 A4:4 -:4 | -:8 G4:2 A4:2 D5:4', turn: '-:16', b: 'E5:2 -:2 D5:2 -:2 A4:4 -:4 | E5:2 -:2 D5:2 -:2 G4:4 -:4' },
    { id: 'arcade', a: 'D5:2 E5:2 D5:2 A4:6 -:4 | -:2 G4:2 A4:4 -:8', turn: '-:2 G4:2 E4:4 -:8', b: 'D5:2 E5:2 D5:2 G5:6 -:4 | -:2 E5:2 D5:4 -:8' },
    { id: 'stairwell', a: '-:2 E4:2 A4:2 G4:2 A4:4 -:4 | E4:2 G4:2 D5:4 -:8', turn: 'E4:2 G4:2 A4:4 -:8', b: '-:2 E4:2 A4:2 G4:2 D5:4 -:4 | E5:4 D5:4 -:8' }
  ],
  // The climb: chords that rise under a line that waits.
  pres: [
    { id: 'bridge', loop: chain('2345p', 'Dm9 Em7 Fmaj9 G13'), line: 'A4:4 D5:4 F5:6 -:2 | G5:6 E5:4 -:6 | A4:4 E5:4 G5:6 -:2 | A5:8 G5:4 -:4' },
    { id: 'tower', loop: chain('4343p', 'Fmaj9 Em7 Dm9 G13'), line: 'C5:6 A4:2 G5:4 -:4 | B4:6 G4:2 G5:4 -:4 | A4:6 F4:2 F5:4 -:4 | E5:4 F5:4 G5:4 -:4' },
    { id: 'curve', loop: chain('6245p', 'Am9 D9 Fmaj9 G13'), line: '-:4 E5:4 B4:4 C5:4 | -:4 E5:4 F#4:4 A4:4 | -:4 G5:4 E5:4 C5:4 | -:4 A5:4 G5:4 D5:4' }
  ],
  breaks: [
    { id: 'tunnel', loop: chain('4536b', 'Fmaj9 G13 Em7 Am9'), line: 'A5:3 G5:3 E5:4 -:2 C5:4 | B4:3 D5:3 E5:4 -:6 | G5:3 E5:3 D5:4 -:2 B4:4 | C5:3 E5:3 A4:4 -:6' },
    { id: 'pier', loop: chain('4361b', 'Fmaj9 E7#9 Am9 Gm9:.5 C13:.5'), line: 'C5:2 E5:2 G5:6 E5:6 | D5:2 E5:2 G#5:6 -:6 | C5:2 E5:2 G5:6 B4:6 | A4:4 D5:4 E5:4 -:4' },
    { id: 'boardwalk', loop: chain('2536b', 'Dm9 G13 Em7 Am9'), line: 'F5:3 E5:3 C5:4 -:2 A4:4 | B4:3 D5:3 F5:4 -:6 | G5:3 E5:3 D5:4 -:2 B4:4 | C5:2 E5:2 G5:6 -:6' },
    { id: 'lighthouse', loop: chain('4325b', 'Fmaj9 Em7 Dm9 G13'), line: 'C5:4 E5:2 G5:6 A5:4 | G5:4 D5:2 B4:6 -:4 | A4:4 C5:2 E5:6 F5:4 | E5:4 D5:8 -:4' }
  ],
  // (> comes in early, over the bar line, the way this music leans forward.)
  comps: ['X-..x-.X-..X-.>-|--..x-.X-..X-.>-', 'X---..X-..X---..', '..X-..X-..X-..>-|--X-..X-..X-..>-', 'X-----x-..X---x-', 'X---------..X-..|X-..X-..X---....'],
  riffs: ['..1.2...1.3.2...', '2.3.....2.1.....|2.3...4...3.2...', '....4.3.....3.2.', '1..2..3...2.1...', '....2.3.4...3...|....2.3.1.......'],
  // The guitar's chops, on the sixteenths between the beats.
  strum: ['..x..x.X..x..x.X', '...X..x....X..x.', '..xX....x..X..x.', '......xX......xX'],
  basses: ['R-..R.O.R-..5.n.', 'R--R..O.R--R..7.', 'R-R...R-O.R...c.', 'R-..5.O...R-5.n.', 'R-----R.O.R...5.|R-----R.5.7...c.']
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['verse', 8], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8, { more: true }], ['break', 8], ['pre', 4], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, { hook, loop, lead } = pair(B, ask, pick), { own, band } = bandsOf(BANDS, ask, pick), pace = R.int(...own.bpm), bpm = ask.bpm ?? pace, pre = pick(B.pres), mid = pick(B.breaks), talk = second(B.verses, loop, ask.verse, pick), beats = [GROOVES[pick(band.verse)], GROOVES[pick(band.hook)]];
  const form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(75 - top, 81 - top) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), H = hands(P, { R, LO: 36 - key }), comps = [pick(B.comps), pick(B.comps)], riff = pick(B.riffs), strum = pick(B.strum), low = [pick(B.basses), pick(B.basses)], turn = (bar, v = 0.9) => { P.turn(bar); H.bar(bar, pick(FILLS.pop), { v }); }, fill = S => turn(S.at + S.bars - 1);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.chords(S, c, comps[0], { v: 0.72 }); H.chords(S, c, strum, { id: 'chops', from: 4, v: 0.7, top: 3, gap: 0.06 }); H.bass(S, c, low[0], { from: 4, v: 0.78 }); H.live(S, beats[0], { from: 4, n: 3, v: 0.9 }); fill(S);
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.72); else H.riff(S, c, riff, { v: 0.62 });
      H.fx(S.at + S.bars, 'suck', 0.7);
    } else if (S.kind === 'verse') {
      H.live(S, beats[0], { n: S.bars - 1, v: 0.92 }); if (next.kind === 'verse') H.bar(S.at + S.bars - 1, beats[0][3], { v: 0.92 }); else fill(S);
      H.bass(S, c, low[0], { v: 0.84 }); H.chords(S, c, comps[0], { v: 0.7 }); H.chords(S, c, strum, { id: 'chops', v: 0.72, top: 3, gap: 0.06 });
      if (talk) H.sing('talk', S.at, talk[1], 0.8);
      if (S.more) H.pad(S, c, { v: 0.45 }); else if (!talk) H.riff(S, c, riff, { v: 0.5 });
      if (form[i - 1]?.kind !== 'verse') H.fx(S.at, 'crash', 0.5);
    } else if (S.kind === 'pre') {
      const m = chordsOver(pre.loop, S.bars), line = tune(pre.line);
      H.live(S, beats[0], { n: 3, skip: 'o', v: 0.88 }); fill(S); H.roots(S, m, { v: 0.8 }); H.pad(S, m, { v: 0.6 }); H.chords(S, m, 'X-----X-........', { v: 0.72 }); H.sing('soft', S.at, line, 0.82);
      H.fx(S.at + S.bars, 'rise2', 0.6); H.cut(['pad', 'chords', 'bass'], end - 4, end);
    } else if (S.kind === 'hook') {
      H.live(S, beats[1], { n: S.bars - 1 }); fill(S); H.bass(S, c, low[1], { v: 0.92 }); H.chords(S, c, comps[1], { v: 0.82 }); H.chords(S, c, strum, { id: 'chops', v: 0.8, top: 3, gap: 0.06 }); H.sing('lead', S.at, lead, 0.95);
      if (S.more) H.pad(S, c, { v: 0.55 }), H.beat(S, { q: 't...x...x...x...'.replace('t', 'x') }, { v: 0.6 });
      if (S.last) H.under('harm', S.at, lead, c, 0.68);
      H.answer('hits', S, c, ['-:8 -:4 E5:1 -:1 G5:2', '-:8 -:4 G5:1 -:1 A5:2', '-:10 D5:1 -:1 E5:2 G5:2'], S.more ? [1, 3, 5] : [3], 0.75);
      H.fx(S.at, 'crash', 0.8);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.chords(S, m, 'X-----X-..X---..', { v: 0.7 }); H.pad(S, m, { v: 0.55 }); H.bass(S, m, 'R-----R-5---R-n-', { v: 0.78 }); H.live(S, beats[0], { n: S.bars - 1, skip: 'o', v: 0.8 }); fill(S);
      for (let b = 0; b < S.bars; b += 4) H.sing('solo', S.at + b, line, b ? 0.9 : 0.84);
      H.fx(S.at, 'crash', 0.6); H.fx(S.at + S.bars, 'suck', 0.8);
    } else {
      H.live(S, beats[1], { n: S.bars - 2, v: 0.9 }); turn(S.at + S.bars - 2, 0.8); H.bass(S, c, low[0], { v: 0.8, n: S.bars - 1 }); H.chords(S, c, comps[0], { v: 0.7, n: S.bars - 1 }); H.chords(S, c, strum, { id: 'chops', v: 0.68, top: 3, gap: 0.06, n: S.bars - 1 }); H.sing('soft', S.at, lead.filter(q => q.s < 64), 0.7);
      H.close(S, c, ['chords', 'pad'], { v: 0.66, bass: 14, kick: true }); H.fx(S.at, 'crash', 0.6); H.fx(S.at + S.bars - 1, 'crash', 0.45);
    }
  });
  clear(P, ['pad', 'chords'], ['lead', 'soft', 'harm', 'talk', 'solo']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, pre: pre.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const KITS = {
  // A studio kit from the early eighties: dry, close, a fat snare.
  studio: {
    ...FX,
    k: { layers: [rec('brk.kick', { eq: [hp(35), pk(70, 2, 1), pk(3200, 3, 1)] }), made((V, sr) => V.thump(sr, { top: 130, end: 52, fall: 0.026, hold: 0.035, len: 0.09, click: 0.15, drive: 0.7 }), { db: -4 })], db: 0 },
    s: { layers: [rec('brk.snare', { eq: [hp(130), pk(210, 3, 1), pk(4200, 2, 0.9)] }), made((V, sr) => V.clap(sr, { hz: 1350, tail: 0.08 }), { db: -11 })], db: 0 }, x: { layers: [rec('brk.side')], db: -2 },
    h: { layers: [rec('brk.hat', { len: 0.09, eq: [hp(3000), hi(9000, 1.5)] })], db: 0, pan: 0.22 }, o: { layers: [rec('brk.open', { len: 0.3, eq: [hp(3000)] })], db: -1, pan: 0.22, choke: ['h', 'p', 'o'] }, p: { layers: [rec('brk.pedal', { len: 0.08, eq: [hp(2500)] })], db: -4, pan: 0.22 },
    r: { layers: [rec('brk.ride', { len: 0.6 })], db: -4, pan: -0.25 }, b: { layers: [rec('brk.ride', { len: 0.6 })], db: -4, pan: -0.25 }, c: { layers: [rec('punk.crash', { eq: [hp(400)] })], db: -3, pan: -0.2 }, d: { layers: [rec('brk.crash', { eq: [hp(400)] })], db: -3, pan: 0.2 },
    t: { layers: [rec('brk.tomM', { semi: 4 })], db: 0, pan: 0.28 }, m: { layers: [rec('brk.tomM', { semi: 1 })], db: 0, pan: 0.05 }, f: { layers: [rec('brk.tomL')], db: 0, pan: -0.25 },
    q: { layers: [rec('perc.tamb1', { eq: [hp(3000)] })], db: 0, pan: -0.35 }
  }
};

// ---- Its bands ----

const DRUMS = drummer({ kick: -0.5, snare: -2.5, hats: -14, cymbal: -14, toms: -4, perc: -21 }, -15), MIX = mix({
  drums: { comp: { thr: -13, ratio: 2.6, atk: 0.016, rel: 0.1, mix: 0.6 }, drive: 0.2 }, plate: { secs: 1.7, damp: 6000 }, echo: { back: 0.32, dark: 4200 }, duck: 0.2, eq: [lo(90, 0.5), pk(320, -1.2, 0.8), hi(8000, 2.2)]
});
const brass = more => ({ play: 'synth', p: { osc: [{ w: 'saw', uni: 3, det: 10, wide: 0.7 }, { w: 'saw', semi: -12, g: 0.5 }], amp: [0.018, 0.25, 0.6, 0.07], lp: { f: 900, env: 2.1, a: 0.03, d: 0.18, s: 0.45, q: 0.8, vel: 0.8 }, hp: 200 }, ...more });
// (Its middle taken down: a high chord cut short, with all its middle, sounds like a car behind you.)
const twang = more => chops({ eq: [hp(240), pk(900, -4, 0.8), pk(3500, 3, 0.8)], rake: 0.013, ...more });
export const BANDS = [
  {
    id: 'night', bpm: [104, 114], kit: 'studio', verse: ['stroll', 'glide'], hook: ['strut', 'stroll'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -20 }), chords: rhodes({ lv: -18.5, plate: -16, eq: [hp(140), pk(320, -3, 0.8), pk(2000, 3, 0.8), hi(6000, 1.5)] }), chops: twang({ lv: -23 }), pad: silk({ lv: -25.5, plate: -11 }), riff: vibes({ lv: -25, plate: -13, echo: -14, pan: -0.3 }), hits: brass({ lv: -23.5, plate: -13, pan: -0.15 }),
      talk: picked('clean', { group: 'lead', rel: 0.14, lv: -20.5, plate: -14, echo: -15 }), soft: rhodes({ group: 'lead', lv: -19.5, plate: -13, echo: -14, sway: null }), solo: picked('clean', { group: 'lead', rel: 0.16, lv: -19, plate: -12, echo: -13, vib: { hz: 5, cents: 9, after: 0.22 } }),
      lead: [sung({ lv: -18.5 }), picked('clean', { group: 'lead', rel: 0.14, lv: -21.5, plate: -14, echo: -14 })], harm: sung({ lv: -23.5, plate: -13 })
    }
  },
  {
    id: 'glass', bpm: [106, 116], kit: 'studio', verse: ['glide', 'stroll'], hook: ['disco', 'glide'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -20, drive: 0.7, eq: [hp(180), pk(1500, 3, 0.9), lp(5000)] }), chords: fm({ lv: -19, plate: -15 }), chops: twang({ lv: -23.5, pan: 0.34 }), pad: air(2600, { lv: -27, plate: -10 }), riff: fm({ lv: -25.5, plate: -13, echo: -13, pan: -0.3 }), hits: brass({ lv: -23, plate: -13, pan: -0.15 }),
      talk: fm({ group: 'lead', lv: -20.5, plate: -13, echo: -14 }), soft: fm({ group: 'lead', lv: -20, plate: -13, echo: -14 }), solo: flute({ group: 'lead', lv: -19.5, plate: -12, echo: -13 }),
      lead: [sung({ lv: -18.5 }, { osc: [{ w: 'soft', uni: 3, det: 9, wide: 0.8 }, { w: 'tri', semi: 12, g: 0.25 }] }), fm({ group: 'lead', lv: -23, plate: -13, echo: -14 })], harm: brass({ group: 'lead', lv: -25, plate: -13 })
    }
  },
  {
    id: 'grand', bpm: [108, 118], kit: 'studio', verse: ['stroll', 'disco'], hook: ['disco', 'strut'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -20 }), chords: cp80({ lv: -18.5, plate: -16 }), chops: twang({ lv: -23.5 }), pad: silk({ lv: -24.5, plate: -11 }), riff: picked('clean', { rel: 0.06, lv: -25, plate: -14, echo: -14, pan: -0.32 }), hits: brass({ lv: -23.5, plate: -13, pan: -0.1 }),
      talk: nylon({ group: 'lead', lv: -20, plate: -14, echo: -15 }), soft: cp80({ group: 'lead', lv: -20, plate: -13, echo: -14 }), solo: vibes({ group: 'lead', lv: -19.5, plate: -12, echo: -13 }),
      lead: [flute({ group: 'lead', lv: -20, plate: -13, echo: -14 }), sung({ lv: -21.5 })], harm: strings({ group: 'lead', lv: -24.5, plate: -12 })
    }
  },
  {
    id: 'coastline', bpm: [104, 112], kit: 'studio', verse: ['glide', 'stroll'], hook: ['stroll', 'strut'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -20 }), chords: [grand({ lv: -20, plate: -16 }), fm({ lv: -25, plate: -14 })], chops: twang({ lv: -23, pan: -0.3 }), pad: silk({ lv: -25.5, plate: -11 }), riff: rhodes({ lv: -24.5, plate: -13, echo: -14, pan: 0.28 }), hits: brass({ lv: -24, plate: -13, pan: 0.15 }),
      talk: rhodes({ group: 'lead', lv: -20, plate: -14, echo: -15, sway: null }), soft: grand({ group: 'lead', lv: -19.5, plate: -13, echo: -14 }), solo: grand({ group: 'lead', lv: -19, plate: -13, echo: -15 }),
      lead: [picked('clean', { group: 'lead', rel: 0.16, lv: -19.5, plate: -13, echo: -13, vib: { hz: 5, cents: 9, after: 0.22 } }), vibes({ group: 'lead', lv: -24, plate: -12, echo: -14 })], harm: rhodes({ group: 'lead', lv: -23.5, plate: -13, sway: null })
    }
  }
];
