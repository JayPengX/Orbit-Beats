// House: a kick on every beat, chords off it, a short tune that comes round again.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, bandOf, bound, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, made, saws, pluck, air, rhodes, sub, body, sung, picked, chops, bassGuitar, machine, organ, grand, vibes, silk } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('6643', 'Am9 Am9 Fmaj9 Em7'), chain('2516', 'Dm9 G13 Cmaj9 Am9'), chain('4536', 'Fmaj9 G6 Em7 Am9'), chain('6425', 'Am9 Fmaj9 Dm9 G13'), chain('4321', 'Fmaj9 Em7 Dm9 Cmaj9'),
    chain('4466', 'Fmaj9:2 Am9:2'), chain('1564', 'Cmaj9 G/B Am7 Fmaj9'), chain('4566', 'Fmaj9 G6 Am9 Am9'), chain('2266', 'Dm9:2 Am9:2'), chain('6245', 'Am9 Dm9 Fmaj9 G6')
  ],
  hooks: [
    { id: 'lift', a: 'E5:3 G5:3 A5:2 -:2 G5:2 E5:4 | D5:3 E5:3 G5:4 -:6', turn: 'D5:3 C5:3 A4:4 -:6', b: 'E5:3 G5:3 A5:2 -:2 C6:2 A5:4 | G5:3 A5:3 E5:4 -:6' },
    { id: 'answer', a: ['-:4 A5:2 G5:2 -:2 E5:2 G5:4 | -:4 D5:2 E5:2 -:2 D5:2 A4:4', '-:4 A5:2 G5:2 -:2 E5:2 G5:4 | -:4 E5:2 D5:2 -:2 E5:2 G5:4'], turn: ['-:4 D5:2 E5:2 -:2 G5:2 E5:4', '-:4 D5:2 E5:2 -:2 G5:2 A5:4'], b: ['-:4 A5:2 G5:2 -:2 C6:2 A5:4 | -:4 G5:2 A5:2 -:2 G5:2 E5:4', '-:4 A5:2 G5:2 -:2 B5:2 A5:4 | -:4 G5:2 A5:2 -:2 G5:2 E5:4'] },
    { id: 'hands', a: 'A5:2 A5:2 -:2 A5:2 G5:2 -:2 E5:2 G5:2 | A5:6 -:4 G5:2 E5:2 D5:2', turn: ['E5:6 -:4 D5:2 C5:2 D5:2', 'E5:6 -:4 D5:2 E5:2 G5:2'], b: 'A5:2 A5:2 -:2 A5:2 C6:2 -:2 B5:2 A5:2 | G5:6 E5:4 -:6' },
    { id: 'glide', a: 'G5:6 E5:6 D5:4 | E5:10 -:6', turn: ['A4:6 C5:4 -:6', 'D5:6 B4:4 -:6'], b: ['G5:6 A5:6 G5:4 | E5:10 -:6', 'G5:6 A5:6 G5:4 | D5:6 E5:4 -:6'] },
    { id: 'door', a: 'C5:2 E5:2 G5:3 E5:3 -:2 D5:2 C5:2 | E5:6 -:10', turn: 'D5:6 -:10', b: 'C5:2 E5:2 G5:3 A5:3 -:2 G5:2 E5:2 | A5:6 G5:4 -:6' },
    { id: 'shoulder', a: '-:2 E5:2 -:1 G5:1 -:2 A5:3 G5:3 E5:2 | -:2 D5:2 -:1 E5:1 -:2 G5:4 -:4', turn: '-:2 D5:2 -:1 C5:1 -:2 A4:4 -:4', b: '-:2 E5:2 -:1 G5:1 -:2 A5:3 C6:3 A5:2 | G5:3 E5:3 D5:2 E5:4 -:4' },
    { id: 'sunrise', a: 'A4:4 C5:2 E5:4 D5:2 C5:2 D5:2 | E5:8 -:4 G5:2 E5:2', turn: 'D5:8 -:8', b: 'A4:4 C5:2 E5:4 G5:2 A5:2 G5:2 | E5:6 D5:2 A4:4 -:4' },
    { id: 'echo', a: 'A5:2 -:4 A5:2 -:4 G5:2 E5:2 | -:2 G5:2 -:4 E5:4 -:4', turn: '-:2 E5:2 -:4 D5:4 -:4', b: 'A5:2 -:4 C6:2 -:4 B5:2 A5:2 | -:2 G5:2 A5:2 G5:2 E5:4 -:4' },
    { id: 'roll', a: 'C6:3 B5:3 A5:2 G5:3 E5:3 G5:2 | A5:4 -:12', turn: 'E5:4 -:12', b: 'C6:3 B5:3 A5:2 G5:3 A5:3 B5:2 | A5:4 G5:2 E5:4 -:6' },
    { id: 'two', a: 'E5:2 G5:4 E5:2 G5:4 A5:2 G5:2 | E5:2 D5:6 -:8', turn: 'E5:2 A4:6 -:8', b: 'E5:2 G5:4 E5:2 G5:4 A5:2 C6:2 | B5:2 A5:6 -:8' },
    { id: 'stairs', a: 'D5:2 E5:2 -:2 E5:2 D5:2 E5:2 -:2 G5:2 | -:2 E5:2 D5:2 B4:2 A4:4 -:4', turn: ['-:2 E5:2 D5:2 C5:2 D5:4 -:4', '-:2 E5:2 D5:2 B4:2 D5:4 -:4'], b: 'D5:2 E5:2 -:2 E5:2 G5:2 A5:2 -:2 C6:2 | -:2 A5:2 G5:2 E5:2 G5:4 -:4' },
    { id: 'pulse', a: 'A5:1 -:1 A5:1 -:1 G5:2 E5:2 -:2 G5:2 -:2 A5:2 | E5:4 -:4 D5:2 E5:2 -:4', turn: 'D5:4 -:4 A4:2 D5:2 -:4', b: 'A5:1 -:1 A5:1 -:1 G5:2 E5:2 -:2 G5:2 -:2 C6:2 | A5:4 -:2 G5:2 E5:4 -:4' },
    { id: 'wave', a: 'E5:4 D5:2 E5:2 A5:4 G5:2 E5:2 | G5:4 D5:4 -:8', turn: 'E5:4 D5:4 -:8', b: 'E5:4 D5:2 E5:2 A5:4 C6:2 A5:2 | G5:4 A5:4 E5:4 -:4' },
    { id: 'swing', a: 'G5:3 A5:3 G5:2 E5:2 D5:2 E5:4 | -:4 G4:2 A4:2 D5:4 -:4', turn: '-:4 D5:2 C5:2 A4:4 -:4', b: 'G5:3 A5:3 G5:2 E5:2 G5:2 A5:4 | -:4 C6:2 A5:2 G5:4 -:4' },
    { id: 'mirrorball', a: 'E5:3 D5:3 E5:2 A5:4 -:4 | E5:3 D5:3 E5:2 G5:4 -:4', turn: 'D5:3 E5:3 D5:2 A4:4 -:4', b: ['E5:3 D5:3 E5:2 A5:4 C6:4 | A5:3 G5:3 E5:2 D5:4 -:4', 'E5:3 D5:3 E5:2 A5:4 G5:4 | E5:3 G5:3 A5:2 E5:4 -:4'] },
    { id: 'terrazza', a: '-:2 D5:2 E5:2 G5:2 E5:4 -:4 | -:2 D5:2 E5:2 G5:2 A5:4 -:4', turn: '-:2 D5:2 E5:2 D5:2 A4:4 -:4', b: ['-:2 D5:2 E5:2 G5:2 E5:4 G5:4 | A5:4 G5:2 E5:2 D5:4 -:4', '-:2 D5:2 E5:2 G5:2 E5:4 A5:4 | G5:4 A5:2 G5:2 E5:4 -:4'] },
    { id: 'corridor', a: 'E5:2 E5:2 -:4 G5:2 G5:2 -:4 | A5:4 G5:2 E5:4 -:6', turn: 'D5:4 E5:2 A4:4 -:6', b: ['E5:2 E5:2 -:4 G5:2 G5:2 -:2 D5:2 | A5:4 G5:2 D5:4 -:6', 'E5:2 E5:2 -:4 G5:2 G5:2 -:2 D5:2 | A5:4 G5:2 E5:4 -:6'] },
    { id: 'saltair', a: 'D5:4 E5:4 A5:6 G5:2 | E5:6 D5:4 -:6', turn: 'E5:6 A4:4 -:6', b: 'D5:4 E5:4 A5:6 G5:2 | A5:6 E5:4 -:6' },
    { id: 'strobe', a: 'G5:1 -:1 G5:1 -:1 A5:2 G5:2 -:4 E5:4 | G5:1 -:1 G5:1 -:1 A5:2 D5:4 -:6', turn: 'E5:1 -:1 E5:1 -:1 D5:2 A4:4 -:6', b: 'G5:1 -:1 G5:1 -:1 A5:2 G5:2 -:4 A5:4 | G5:1 -:1 G5:1 -:1 A5:2 E5:4 -:6' },
    { id: 'afterhours', a: 'A4:2 D5:2 E5:4 A4:2 D5:2 G5:4 | E5:2 D5:2 E5:4 -:8', turn: 'E5:2 D5:2 A4:4 -:8', b: 'A4:2 D5:2 E5:4 A4:2 D5:2 A5:4 | G5:2 E5:2 D5:4 -:8' }
  ],
  // The middle, the drums gone: its own chords, and a slower line over them.
  breaks: [
    { id: 'hush', loop: chain('4321b', 'Fmaj9 Em7 Dm9 Cmaj9'), line: 'E5:8 D5:4 C5:4 | B4:12 -:4 | A4:8 C5:4 D5:4 | E5:12 -:4' },
    { id: 'blue', loop: chain('6325', 'Am9 Em7 Fmaj9 G6'), line: '-:4 E5:4 G5:4 E5:4 | D5:12 -:4 | -:4 C5:4 E5:4 G5:4 | A5:6 G5:6 -:4' },
    { id: 'tide', loop: chain('2466', 'Dm9 Fmaj9 Am9 Am9'), line: 'F5:6 E5:6 D5:4 | C5:6 E5:6 -:4 | B4:6 C5:6 E5:4 | A4:12 -:4' },
    { id: 'dawn', loop: chain('4163', 'Fmaj9 Cmaj9 Am9 Em7'), line: 'A4:6 C5:6 E5:4 | D5:6 B4:6 -:4 | C5:6 E5:6 G5:4 | D5:12 -:4' }
  ],
  // The chords' rhythm, off the beat: X a hit, x a softer one, - held.
  comps: ['X--X--X-..X-..X-', 'X-.X-.X-...X-.X-', '..X-..X-..X-..X-', 'X--.X--.x-X--.x-', 'X-....X---..X-x-', '..X---X-..X---x-|..X---X-....X-X-', 'X--X---.X--X---.'],
  riffs: ['0.2.3.4.3.2.4.3.', '..3.2..4..3.2...', '4..3..2.4..3..5.', '3.3.2.3...4.3.2.', '0..2..3.4..3..2.', '..2..3....4..3..|..2..3....5..4..'],
  bass: ['..R-..R-..R-..R-', 'R--.R-..R--.O-n-', '..R-..R-..O-..n-', 'R-----..R-..O-n-', 'R-..R-.R..R-.Rn-', '..R-.RR-..R-.O5-', 'R--R--R-..R-O-n-'],
  beats: [
    {
      id: 'floor', bpm: [122, 126], swing: 0.06,
      groove: { k: 'X...X...X...X...', o: '..x...x...x...x.', h: 'o-x-o-x-o-x-o-x-', p: '...x..x...x.....|...x..x....x..x.' },
      more: { k: 'X...X...X...X...', s: '....X.......X...', o: '..X...X...X...X.', h: 'o-x-o-x-o-x-o-x-', p: '...x..x...x.....|...x..x....x..x.' },
      hook: { k: 'X...X...X...X...|X...X...X...X..o', s: '....X.......X...|....X.......X..o', o: '..X...X...X...X.', h: 'x-o-x-o-x-o-x-o-', z: 'x-o-x-o-x-o-x-o-', q: '......x..x......|......x..x..x...' }
    },
    {
      id: 'deep', bpm: [120, 124], swing: 0.16,
      groove: { k: 'X...X...X...X...', h: '..x...x...x...x.', p: 'x..x..x...x.x...', z: 'o-x-o-x-o-x-o-x-' },
      more: { k: 'X...X...X...X...', s: '....x.......x...', h: '..x...x...x...x.', p: 'x..x..x...x.x...', z: 'o-x-o-x-o-x-o-x-', q: '.......x......x.|.......x..x...x.' },
      hook: { k: 'X...X...X...X...', s: '....X.......X...', o: '..x...x...x...x.', h: 'x-ox-o-xo-x-o-x-', p: 'x..x..x...x.x...', z: 'x-o-x-o-x-o-x-o-', q: '.......x......x.|.......x..x...x.' }
    },
    {
      id: 'jack', bpm: [124, 128], swing: 0.1,
      groove: { k: 'X...X...X...X...|X...X...X...X.x.', h: 'x.ox..x.x.ox..x.', p: '..x....x..x..x..' },
      more: { k: 'X...X...X...X...|X...X...X...X.x.', s: '....X.......X...|....X..o....X...', h: 'x.ox..x.x.ox..x.', o: '..x...x...x...x.', p: '..x....x..x..x..' },
      hook: { k: 'X...X...X...X...|X...X...X...X.x.', s: '....X.......X...|....X..o....X..o', h: 'x-ox-ox-x-ox-ox-', o: '..X...X...X...X.', p: '..x....x..x..x..', z: 'o-x-o-x-o-x-o-x-', q: 'x.....x.....x...' }
    }
  ],
  fills: [{ s: '....X.......X.XX', q: '........x.xx....' }, { s: '....X..x..X.X.x.' }, { s: '....X.......XxXX', k: 'X...X...X.......' }, { s: '....X...x.x.X.X.', q: '......x..x......' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['groove', 8], ['groove', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['build', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['groove', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['groove', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['groove', 8, { more: true }], ['break', 8], ['build', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['break', 4], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['groove', 8, { more: true }], ['hook', 8], ['groove', 8, { more: true }], ['hook', 8, { more: true }], ['break', 16], ['build', 4], ['hook', 8, { more: true, last: true }], ['hook', 8, { more: true, last: true }], ['groove', 8, { more: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, beat = pick(B.beats), pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mid = pick(B.breaks);
  const form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(76 - top, 82 - top) + (ask.shift || 0);
  const P = page(R, { bpm, swing: beat.swing }, ask), H = hands(P, { R, LO: 28 - key }), comp = [pick(B.comps), pick(B.comps)], riffs = [pick(B.riffs), pick(B.riffs)], low = [pick(B.bass), pick(B.bass)];
  // (The filter over the band: shut at the start, open by the first groove, shut again as it leaves.)
  P.sweep('music', [0, 900], [form[0].bars - 1, 5200], [form[0].bars, 15000]);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.beat(S, beat.groove, { skip: 'op', n: 4 }); H.beat(S, beat.groove, { from: 4, n: 3 }); H.fill(S, B.fills);
      H.chords(S, c, comp[0], { v: 0.7 }); H.pad(S, c, { v: 0.5 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.7); else H.riff(S, c, riffs[0], { from: 4, v: 0.65 });
      H.fx(S.at + S.bars, 'suck');
    } else if (S.kind === 'groove') {
      H.beat(S, S.more ? beat.more : beat.groove, { n: S.bars - 1 }); H.beat(S, S.more ? beat.more : beat.groove, { from: S.bars - 1, skip: 's' }); H.fill(S, B.fills);
      H.bass(S, c, low[0], { v: 0.85 }); H.chords(S, c, comp[0], { v: 0.72 }); H.riff(S, c, riffs[0], { v: S.more ? 0.75 : 0.65, from: S.more ? 0 : 4 });
      if (S.more) H.pad(S, c, { from: 4, v: 0.5 });
      H.fx(S.at, 'crash', 0.7);
    } else if (S.kind === 'hook') {
      H.beat(S, beat.hook, { n: 7 }); H.beat(S, beat.hook, { from: 7, skip: 'so' }); H.fill(S, B.fills);
      H.bass(S, c, low[1], { v: 0.95 }); H.chords(S, c, comp[1], { v: 0.85 }); H.sing('lead', S.at, lead, 0.95);
      if (S.more) H.pad(S, c, { v: 0.58 }), H.riff(S, c, riffs[1], { v: 0.6 }), P.ride(['riff'], S, -3.5);
      if (S.last) H.under('harm', S.at, lead, c, 0.7);
      H.fx(S.at, 'crash'); H.fx(S.at, 'boom', 0.8);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.pad(S, m, { v: 0.62 }); H.chords(S, m, 'X---------------', { v: 0.7 }); H.riff(S, m, riffs[0], { from: S.bars > 4 ? 4 : 0, v: 0.6 });
      for (let b = 0; b < S.bars; b += 4) H.sing('soft', S.at + b, line, 0.8);
      if (S.bars > 8) H.roots(S, m, { from: 8, v: 0.65 }), H.beat(S, { z: 'x-o-x-o-x-o-x-o-', p: beat.groove.p || '...x..x...x.....' }, { from: 8, v: 0.8 });
      H.fx(S.at, 'crash', 0.75); if (next.kind === 'hook') H.fx(S.at + S.bars, 'rise2'), H.cut(['pad', 'chords', 'riff', 'soft'], end - 4, end);
    } else if (S.kind === 'build') {
      // The hook's own tune before its beat is back: soft, over chords that open up.
      H.pad(S, c, { v: 0.6 }); H.chords(S, c, comp[0], { v: 0.72 }); H.sing('soft', S.at, lead.filter(q => q.s < S.bars * 16), 0.85); H.roots(S, c, { v: 0.6 });
      H.beat(S, { k: 'X...X...X...X...', h: '..x...x...x...x.' }, { n: S.bars - 1, v: 0.75 }); H.build(S, 4); H.fx(S.at + S.bars, 'rise', 0.9);
      P.sweep('music', [S.at, 1100], [S.at + S.bars - 1, 7000], [S.at + S.bars, 15000]);
      H.cut(['pad', 'chords', 'riff', 'soft', 'bass', 'kick', 'hats'], end - 4, end);
    } else {
      H.beat(S, beat.more, { n: S.bars - 4, skip: 'o' }); H.beat(S, beat.groove, { from: S.bars - 4, n: 3, skip: 'op' }); H.chords(S, c, comp[0], { v: 0.7, n: S.bars - 1 }); H.riff(S, c, riffs[0], { v: 0.62, n: S.bars - 1 }); H.bass(S, c, low[0], { n: S.bars - 4, v: 0.75 }); H.fx(S.at, 'crash', 0.7);
      // (Home: the loop's first chord, left to ring.)
      for (const m of c[0].notes) P.note('chords', end - 16, 26, m, 0.8), P.note('pad', end - 16, 26, m, 0.5);
      P.note('bass', end - 16, 22, c[0].bass + 12 * Math.ceil((28 - key - c[0].bass) / 12), 0.75); P.hit('kick', end - 16, 'k', 0.9);
    }
  });
  clear(P, ['pad', 'chords'], ['lead', 'soft', 'harm']);
  return bound(P, band, KITS, key, form, bars, { swing: beat.swing, info: { hook: hook.id, loop: loop.id, beat: beat.id, mid: mid.id } });
}

// ---- Its kits ----

const KITS = {
  // A round kick, claps, an open hat that breathes between the beats.
  floor: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 205, end: 48, fall: 0.026, hold: 0.055, len: 0.12, click: 0.4, drive: 1.3 })), rec('punk.kick', { db: -11, eq: [hp(1200)], len: 0.1 })], db: 0 },
    s: { layers: [made((V, sr) => V.clap(sr, { hz: 1250, tail: 0.1 })), rec('brk.snare', { semi: 2, len: 0.14, db: -7, eq: [hp(220)] })], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.018, hz: 7800 })), rec('brk.hat', { db: -5, len: 0.06, eq: [hp(5000)] })], db: -1, pan: 0.14 },
    o: { layers: [made((V, sr) => V.tick(sr, { d: 0.085, hz: 6900 })), rec('brk.open', { db: -3, len: 0.22, eq: [hp(4500)] })], db: 0, pan: -0.08, choke: ['h'] },
    z: { layers: [rec('perc.shaker1', { eq: [hp(3500)] })], db: 0, pan: -0.35 }, p: { layers: [rec('tr808.rim', { eq: [hp(450)] })], db: 0, pan: 0.38 }, q: { layers: [rec('perc.conga2')], db: -1, pan: -0.3 }
  },
  // Lower and drier, for late.
  low: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 160, end: 46, fall: 0.03, hold: 0.06, len: 0.13, click: 0.22, drive: 0.9 })), rec('brk.kick', { db: -10, eq: [hp(900)], len: 0.1 })], db: 0 },
    s: { layers: [made((V, sr) => V.clap(sr, { hz: 1100, tail: 0.07, seed: 8 })), made((V, sr) => V.snap(sr), { db: -5 })], db: 0 },
    h: { layers: [rec('brk.hat', { len: 0.06, eq: [hp(4500)] }), made((V, sr) => V.tick(sr, { d: 0.014, hz: 8200, tone: 0.25 }), { db: -4 })], db: -1, pan: 0.15 },
    o: { layers: [rec('brk.open', { len: 0.2, eq: [hp(4000)] })], db: 0, pan: -0.1, choke: ['h'] },
    z: { layers: [rec('perc.shaker2', { eq: [hp(3500)] })], db: 0, pan: -0.35 }, p: { layers: [rec('perc.claves1', { semi: -4, eq: [hp(500)] })], db: -1, pan: 0.4 }, q: { layers: [rec('perc.bongo2')], db: -1, pan: -0.3 }
  }
};

// ---- Its bands ----

const MIX = {
  groups: { drums: { comp: { thr: -10, ratio: 2.2, atk: 0.018, rel: 0.09, mix: 0.6 }, drive: 0.15 }, bass: { comp: { thr: -20, ratio: 3, atk: 0.012, rel: 0.12 } }, music: { eq: [hp(130), pk(400, -1.5, 0.8)] }, lead: {} },
  rooms: { plate: { secs: 1.9, damp: 5400, pre: 0.022, gain: 0.95, lowCut: 300 }, room: { secs: 0.35, gain: 0.8 }, echo: { back: 0.38, gain: 0.9, dark: 3600 }, duck: 0.4 },
  master: { eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 2)] }
};
const roundBass = (more = {}) => [organ([[0, 1], [12, 0.6], [19, 0.3], [24, 0.14]], { group: 'bass', eq: [hp(60), lp(2600)], lv: -18.5, duck: 0.45, duckFor: 0.35, ...more }, { amp: [0.002, 0.2, 0.42, 0.04], drive: 0.5 }), sub({ lv: -17, duck: 0.7, duckFor: 0.45 })];
export const BANDS = [
  {
    id: 'piano', kit: 'floor', ...MIX, parts: {
      ...machine({ hats: -12.5 }), bass: roundBass(),
      chords: [grand({ rel: 0.07, eq: [hp(190), pk(380, -3, 0.8), pk(2600, 3, 0.9), hi(6500, 2)], comp: { thr: -24, ratio: 4, atk: 0.005, rel: 0.1 }, drive: 0.2, lv: -18.5, plate: -18, duck: 0.35, duckFor: 0.5 }), grand({ up: 12, rel: 0.07, eq: [hp(400), pk(2600, 2, 0.9)], lv: -27, plate: -14, duck: 0.35, duckFor: 0.5 })],
      pad: [...silk({ lv: -26, plate: -12, duck: 0.5, duckFor: 0.8 }), air(2600, { lv: -29, duck: 0.6, duckFor: 0.9, plate: -11 })],
      riff: picked('clean', { rel: 0.09, eq: [hp(220), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.4 }, lv: -23, plate: -16, echo: -15, duck: 0.2, pan: 0.2 }),
      soft: rhodes({ group: 'lead', lv: -20, plate: -12, echo: -13, sway: null }),
      lead: [sung({ lv: -18 }), { group: 'lead', play: 'chime', up: 12, shine: true, p: { tail: 0.4, pairs: [{ c: 1, m: 2, i: 0.35, d: 0.12, g: 1, a: 0.28 }] }, eq: [hp(500)], lv: -30, plate: -12, echo: -14 }],
      harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 5, det: 14, wide: 1 }], amp: [0.006, 0.5, 0.6, 0.1], lp: { f: 1500, env: 1.4, a: 0.002, d: 0.2, s: 0.4, q: 0.8 }, hp: 280 }, lv: -23.5, plate: -13, echo: -18, duck: 0.2 }
    }
  },
  {
    id: 'deep', kit: 'low', ...MIX, parts: {
      ...machine({ hats: -13.5, perc: -13 }), bass: [sub({ p: { warm: 0.5 }, lv: -15.5, duck: 0.5, duckFor: 0.35 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.35 })],
      chords: rhodes({ lv: -17.5, duck: 0.4, duckFor: 0.6, plate: -15, echo: -17, eq: [hp(150), pk(300, -3.5, 0.8), pk(1800, 3.5, 0.8), hi(6000, 1.5)] }), pad: air(1900, { lv: -26.5, duck: 0.6, duckFor: 0.9, plate: -10 }),
      riff: vibes({ lv: -22.5, plate: -13, echo: -13, duck: 0.2, pan: -0.2 }), soft: vibes({ group: 'lead', lv: -20, plate: -11, echo: -12 }),
      lead: sung({ lv: -21, plate: -12, echo: -12 }, { osc: [{ w: 'sine' }, { w: 'tri', g: 0.35, uni: 3, det: 8, wide: 0.8 }], amp: [0.014, 0.6, 0.7, 0.13], lp: { f: 3000, env: 0.3, a: 0.01, d: 0.3, s: 0.6, q: 0.7 } }),
      harm: air(2600, { group: 'lead', lv: -25, plate: -10, echo: -16 })
    }
  },
  {
    id: 'organ', kit: 'floor', ...MIX, sounds: { q: { layers: [rec('perc.conga1')], db: -1, pan: -0.3 } }, parts: {
      ...machine({ hats: -12.5 }), bass: bassGuitar(),
      chords: organ([[-12, 0.5], [0, 1], [7, 0.45], [12, 0.6], [19, 0.3], [24, 0.22]], { lv: -20, chorus: { mix: 0.45, ms: 1.6, hz: 1.1 }, sway: [1.1, 0.12], plate: -17, duck: 0.4, duckFor: 0.5, eq: [hp(190), pk(700, -2, 0.8), hi(5000, 1)] }),
      pad: air(2600, { lv: -28, duck: 0.6, duckFor: 0.9, plate: -11 }), riff: chops({ up: 0, lv: -22, echo: -17, pan: 0.32 }), soft: rhodes({ group: 'lead', lv: -20, plate: -12, echo: -13, sway: null }),
      lead: [picked('clean', { group: 'lead', lv: -19.5, plate: -14, echo: -13, vib: { hz: 5, cents: 7, after: 0.25 } }), sung({ lv: -21 })],
      harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 9, wide: 1 }, { w: 'saw', uni: 3, det: 12, wide: 1, g: 0.3 }], amp: [0.01, 0.5, 0.5, 0.12], lp: { f: 1600, env: 1, a: 0.003, d: 0.2, s: 0.4, q: 0.8 }, hp: 260 }, lv: -23, plate: -11, echo: -17, duck: 0.15 }
    }
  },
  {
    id: 'glass', kit: 'floor', ...MIX, parts: {
      ...machine({ hats: -13 }), bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.5, sync: true }], amp: [0.003, 0.3, 0.6, 0.04], lp: { f: 240, env: 2.1, a: 0.001, d: 0.12, s: 0.25, q: 1.1, poles: 4, vel: 0.8, key: 0.5 }, drive: 0.5 }, eq: [hp(90), pk(900, 2, 1)], lv: -20, duck: 0.5, duckFor: 0.4 }, sub({ lv: -17, duck: 0.75, duckFor: 0.45 }), body({ duck: 0.6, duckFor: 0.45 })],
      chords: saws(3400, { lv: -20.5, duck: 0.8, duckFor: 0.9, plate: -15, eq: [pk(360, -2, 0.8), hi(7000, 1.5)] }), pad: air(2400, { lv: -27, duck: 0.6, duckFor: 0.9, plate: -10 }),
      riff: pluck(760, { lv: -22, duck: 0.3, echo: -12.5, plate: -16, spread: 0.3 }), soft: pluck(1100, { group: 'lead', lv: -20.5, plate: -12, echo: -12 }),
      lead: [sung({ lv: -22 }, { osc: [{ w: 'tri', uni: 3, det: 7, wide: 0.6 }, { w: 'square', semi: -12, g: 0.22 }, { w: 'soft', uni: 3, det: 11, wide: 0.9, g: 0.5 }], amp: [0.005, 0.4, 0.5, 0.11] }), pluck(1500, { group: 'lead', lv: -24.5, plate: -13, echo: -13, spread: 0.3 })],
      harm: pluck(1400, { group: 'lead', lv: -23, plate: -13, echo: -15, spread: 0.4 })
    }
  }
];
