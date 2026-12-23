// Trap: half as fast as it is counted, a long low note under everything, hats that run, a cold little tune.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandOf, bound, laid, hands, clear, told } from './page.mjs';
import { FX, hp, pk, hi, lo, rec, made, pluck, air, rhodes, sung, picked, machine, mix, grand, nylon, felt, flute, zither, strings, silk, boom808 } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  // (Two bars to a chord, or one that turns over at the end.)
  loops: [
    chain('6464', 'Am:2 Fmaj7:2'), chain('6423', 'Am:2 Fmaj7:2 Dm7:2 E7:2'), chain('6543', 'Am:2 G:2 Fmaj7:2 E7:2'), chain('6345', 'Am:2 Em7:2 Fmaj7:2 G:2'), chain('2464', 'Dm9:2 Fmaj7:2 Am9:4'), chain('4566', 'Fmaj7:2 G:2 Am:4'),
    chain('2626', 'Dm9:2 Am9:2'), chain('6442', 'Am9:2 Fmaj9:4 Dm9:2'), chain('6623', 'Am:4 Dm7:2 E7:2'), chain('6143', 'Am:2 Cadd9:2 Fmaj7:2 Em7:2'), chain('4623', 'Fmaj7:2 Am:2 Dm7:2 E7:2')
  ],
  // (In half time a phrase is four slow beats: quarters and eighths, and a lot of nothing.)
  hooks: [
    { id: 'cold', a: ['E5:4 D5:2 E5:2 -:4 C5:4 | D5:4 C5:2 A4:4 -:6', 'E5:4 D5:2 E5:2 -:4 G5:4 | D5:4 E5:2 A4:4 -:6'], turn: ['D5:4 E5:2 G5:4 -:6', 'D5:4 E5:2 A4:4 -:6'], b: ['E5:4 D5:2 E5:2 -:4 G5:4 | A5:4 G5:2 E5:4 -:6', 'E5:4 D5:2 E5:2 -:4 B4:4 | D5:4 B4:2 E5:4 -:6'] },
    { id: 'ice', a: 'A5:2 -:2 E5:2 -:2 G5:2 -:2 E5:4 | A5:2 -:2 E5:2 -:2 D5:4 -:4', turn: ['A5:2 -:2 E5:2 -:2 C5:4 -:4', 'A5:2 -:2 E5:2 -:2 G5:4 -:4'], b: ['A5:2 -:2 E5:2 -:2 G5:2 -:2 C6:4 | A5:2 -:2 G5:2 -:2 E5:4 -:4', 'B5:2 -:2 E5:2 -:2 G5:2 -:2 B5:4 | D5:2 -:2 B4:2 -:2 E5:4 -:4'] },
    { id: 'spin', a: 'A4:4t C5:4t E5:4t D5:8 | -:8 E5:4t D5:4t A4:4t', turn: '-:8 D5:4t E5:4t G5:4t', b: ['A4:4t C5:4t E5:4t G5:8 | E5:4t D5:4t E5:4t A4:4 -:4', 'B4:4t D5:4t E5:4t G5:8 | E5:4t D5:4t B4:4t E5:4 -:4'] },
    { id: 'alley', a: '-:4 E5:4 G5:2 E5:4 D5:2 | -:4 A4:4 D5:4 -:4', turn: ['-:4 A4:4 E5:4 -:4', '-:4 C5:4 A4:4 -:4'], b: ['-:4 E5:4 G5:2 A5:4 G5:2 | -:4 E5:4 D5:4 -:4', '-:4 E5:4 G5:2 E5:4 D5:2 | -:4 B4:4 E5:4 -:4'] },
    { id: 'crown', a: 'A4:2 A4:2 E5:4 D5:2 E5:2 G5:4 | A4:2 A4:2 D5:4 E5:4 -:4', turn: 'A4:2 A4:2 D5:4 A4:4 -:4', b: ['A4:2 A4:2 E5:4 D5:2 E5:2 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4', 'B4:2 B4:2 E5:4 D5:2 E5:2 G5:4 | E5:2 D5:2 B4:4 E5:4 -:4'] },
    { id: 'haze', a: 'E5:12 -:4 | D5:4 E5:4 A4:4 -:4', turn: ['D5:4 E5:4 G5:4 -:4', 'D5:4 C5:4 A4:4 -:4'], b: ['E5:12 G5:4 | A5:4 G5:4 E5:4 -:4', 'E5:12 D5:4 | B4:4 D5:4 E5:4 -:4'] },
    { id: 'snake', a: 'E5:2 F5:2 E5:4 -:4 D5:2 E5:2 | A4:8 -:8', turn: ['C5:8 -:8', 'G5:8 -:8', 'E5:8 -:8'], b: ['E5:2 F5:2 E5:4 -:4 G5:2 A5:2 | E5:8 -:8', 'E5:2 F5:2 E5:4 -:4 D5:2 B4:2 | E5:8 -:8'] },
    { id: 'chime', a: 'E5:2 A5:2 E5:2 D5:2 E5:4 -:4 | E5:2 A5:2 E5:2 D5:2 A4:4 -:4', turn: 'E5:2 A5:2 E5:2 D5:2 G5:4 -:4', b: ['E5:2 A5:2 E5:2 D5:2 E5:4 G5:4 | A5:6 G5:2 E5:4 -:4', 'E5:2 G5:2 E5:2 D5:2 E5:4 B4:4 | D5:6 B4:2 E5:4 -:4'] },
    { id: 'river', a: 'A5:6 G5:2 E5:8 | -:4 D5:2 E5:2 G5:4 E5:4', turn: '-:4 D5:2 E5:2 A4:4 -:4', b: ['A5:6 G5:2 E5:4 G5:4 | A5:8 E5:4 -:4', 'B5:6 G5:2 E5:4 D5:4 | B4:8 E5:4 -:4'] },
    { id: 'steps', a: 'C6:4 A5:4 G5:4 E5:4 | G5:6 E5:4 -:6', turn: 'D5:6 E5:4 -:6', b: ['C6:4 A5:4 G5:4 A5:4 | E5:6 D5:4 -:6', 'B5:4 G5:4 E5:4 D5:4 | B4:6 E5:4 -:6'] },
    { id: 'orbit', a: 'A5:2 G5:2 E5:2 G5:2 A5:2 G5:2 E5:2 D5:2 | E5:4 -:12', turn: 'A4:4 -:12', b: ['A5:2 G5:2 E5:2 G5:2 A5:2 G5:2 C6:2 A5:2 | G5:4 E5:4 -:8', 'B5:2 G5:2 E5:2 G5:2 B5:2 G5:2 E5:2 D5:2 | B4:4 E5:4 -:8'] },
    { id: 'dusk', a: 'A4:6 E5:6 D5:4 | A4:6 D5:6 -:4', turn: ['A4:6 E5:6 -:4', 'A4:6 C5:6 -:4'], b: ['A4:6 E5:6 G5:4 | E5:6 D5:6 -:4', 'B4:6 E5:6 G5:4 | D5:6 E5:6 -:4'] },
    { id: 'frost', a: 'A5:2 -:2 G5:2 E5:2 -:4 D5:4 | E5:6 -:10', turn: ['A4:6 -:10', 'D5:6 -:10'], b: ['A5:2 -:2 G5:2 E5:2 -:4 G5:4 | A5:6 -:10', 'E5:2 -:2 D5:2 E5:2 -:4 D5:4 | B4:6 -:10'] },
    { id: 'skyline', a: 'E5:4 G5:4 D5:4 E5:4 | A4:4 -:12', turn: ['G4:4 -:12', 'B4:4 -:12'], b: ['E5:4 G5:4 D5:4 G5:4 | A5:4 G5:4 E5:4 -:4', 'E5:4 D5:4 B4:4 D5:4 | E5:8 -:8'] },
    { id: 'whisper', a: 'E5:4t E5:4t D5:4t E5:8 | -:8 A5:4t G5:4t E5:4t', turn: '-:8 D5:4t E5:4t A4:4t', b: ['E5:4t E5:4t D5:4t G5:8 | A5:4t G5:4t E5:4t D5:4 -:4', 'E5:4t E5:4t D5:4t B4:8 | D5:4t E5:4t D5:4t E5:4 -:4'] },
    { id: 'gate', a: 'E5:2 D5:2 -:4 A4:4 D5:4 | E5:2 D5:2 -:4 G4:4 -:4', turn: 'E5:2 D5:2 -:4 A4:4 -:4', b: ['E5:2 D5:2 -:4 G5:4 E5:4 | D5:2 E5:2 -:4 A4:4 -:4', 'E5:2 D5:2 -:4 B4:4 D5:4 | E5:2 D5:2 -:4 E5:4 -:4'] },
    { id: 'vault', a: 'A4:4 A4:2 E5:2 D5:4 E5:4 | G5:6 E5:4 -:6', turn: 'D5:6 A4:4 -:6', b: ['A4:4 A4:2 E5:2 D5:4 G5:4 | A5:6 E5:4 -:6', 'E5:4 E5:2 D5:2 B4:4 D5:4 | E5:6 B4:4 -:6'] },
    { id: 'smoke', a: 'G5:8 E5:4 D5:4 | E5:4 -:12', turn: 'A4:4 -:12', b: ['G5:8 A5:4 G5:4 | E5:4 D5:4 -:8', 'E5:8 D5:4 B4:4 | E5:4 D5:4 -:8'] }
  ],
  verses: [
    { id: 'mutter', a: 'A4:2 -:2 A4:2 G4:2 A4:4 -:4 | -:8 E4:2 G4:2 A4:4', turn: '-:16', b: ['A4:2 -:2 A4:2 G4:2 D5:4 -:4 | -:16', 'B4:2 -:2 B4:2 G4:2 E4:4 -:4 | -:16'] },
    { id: 'glance', a: '-:4 E5:2 D5:2 A4:4 -:4 | -:16', turn: '-:4 E5:2 D5:2 G4:4 -:4', b: ['-:4 E5:2 D5:2 A4:4 -:4 | -:16', '-:4 E5:2 D5:2 B4:4 -:4 | -:16'] },
    { id: 'pace', a: 'E4:4 A4:4 -:4 G4:4 | A4:6 -:10', turn: '-:16', b: ['E4:4 A4:4 -:4 D5:4 | E5:6 -:10', 'E4:4 B4:4 -:4 D5:4 | E5:6 -:10'] },
    { id: 'static', a: 'A4:2 C5:2 -:4 A4:2 C5:2 -:4 | -:8 G4:4 A4:4', turn: '-:16', b: ['A4:2 C5:2 -:4 D5:2 E5:2 -:4 | -:16', 'B4:2 D5:2 -:4 B4:2 E5:2 -:4 | -:16'] },
    { id: 'doorway', a: 'E5:6 D5:2 A4:4 -:4 | -:4 G4:4 A4:4 -:4', turn: '-:4 G4:4 E4:4 -:4', b: ['E5:6 D5:2 G5:4 -:4 | -:16', 'E5:6 D5:2 B4:4 -:4 | -:16'] }
  ],
  breaks: [
    { id: 'roof', loop: chain('4646b', 'Fmaj7:2 Am9:2 Fmaj7:2 Em7:2'), line: 'E5:8 C5:4 A4:4 | C5:10 -:6 | E5:8 B4:4 C5:4 | A4:10 -:6 | E5:8 C5:4 G5:4 | A5:10 -:6 | G5:8 D5:4 B4:4 | E5:10 -:6' },
    { id: 'rain', loop: chain('2643b', 'Dm9:2 Am9:2 Fmaj9:2 Em7:2'), line: '-:4 F5:4 E5:4 D5:4 | A4:12 -:4 | -:4 E5:4 D5:4 C5:4 | B4:12 -:4 | -:4 C5:4 E5:4 G5:4 | A5:12 -:4 | -:4 G5:4 E5:4 D5:4 | B4:12 -:4' },
    { id: 'signal', loop: chain('6423b', 'Am9:2 Fmaj7:2 Dm9:2 E7:2'), line: 'A4:4 E5:4 D5:4 E5:4 | C5:10 -:6 | A4:4 E5:4 D5:4 E5:4 | G5:10 -:6 | F5:4 E5:4 D5:4 A4:4 | E5:10 -:6 | D5:4 E5:4 G#4:4 B4:4 | E5:10 -:6' }
  ],
  // The keys' figure, slow; the chords let ring.
  riffs: ['0---2---3---2---', '0-2-3---4---3---|0-2-3---5---4---', '4---3---2---3---', '..0---2---3---2-', '3---2-3---2-0---', '0---3---2-3-4---', '4-3-2---4-3-2---'],
  comps: ['X---------------|................', 'X-------X-------|X---------------', 'X---------------|--------X-------', '..X-..X-..X-....|..X-..X-........'],
  // A kick and the long note that is its tail: the same rhythm for both.
  beats: [
    {
      id: 'glide', bpm: [136, 146], bass: 'R-----....R-----|........R-..O---',
      verse: { k: 'X.........X.....|........X...x...', s: '........X.......', h: 'x.x.x.x.x.x.x.x.|x.x.x.x.x.x.4.x.' },
      hook: { k: 'X.........X.....|........X...x...', s: '........X.......', h: 'x.x.x.x.x.x.3.x.|x.x.6...x.x.4.x.|x.x.x.x.x.xxx.x.|8...x.x.x.x.6...', o: '......x.........|................', p: '..............o.|......o.........' }
    },
    {
      id: 'stomp', bpm: [134, 144], bass: 'R---..R-....R---|..R-....R-----n-',
      verse: { k: 'X.....x.....X...|..x.....X.......', s: '........X.......|........X.....o.', h: 'x.x.x.x.x.x.x.x.|x.x.x.3.x.x.x.x.' },
      hook: { k: 'X.....x.....X...|..x.....X.......', s: '........X.......|........X.....o.', h: 'x.x.x.x.x.x.x.4.|x.x.x.3.x.x.6...|x.x.x.x.3.x.x.x.|x.8...x.x.x.x.4.', o: '................|..............x.', q: '....o.......o...' }
    },
    {
      id: 'float', bpm: [130, 140], bass: 'R-------....R---|....R---..R-O---',
      verse: { k: 'X...........x...|....x.....X.....', s: '........X.......', h: '..x...x...x...x.|..x...x...x.3.x.' },
      hook: { k: 'X...........x...|....x.....X.....', s: '........X.......', h: 'x-x-x-x-x-x-x-x-|x-x-4.x-x-x-6...|x-x-x-x-x-3.x-x-|x-x-6...x-x-8...', o: '..........x.....|................', p: '......o.......o.' }
    }
  ],
  fills: [{ s: '........X...X.XX' }, { s: '........X.X.XXXX' }, { s: '........X...8...', k: 'X...............' }, { s: '........X..X..X.', o: '..............x.' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['verse', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['break', 16], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, beat = pick(B.beats), pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mid = pick(B.breaks), talk = second(B.verses, loop, ask.verse, pick);
  const form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(74 - top, 80 - top) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), H = hands(P, { R, LO: 33 - key }), riffs = [pick(B.riffs), pick(B.riffs)], own = pick(B.comps), comp = band.slow && own.startsWith('..') ? B.comps[0] : own;   // (short chords on a sound that swells are hardly there)
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.riff(S, c, riffs[0], { v: 0.75 }); H.pad(S, c, { v: 0.5 }); H.roots(S, c, { from: S.bars / 2, v: 0.62 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.75); else H.sing('soft', S.at + 4, lead.filter(q => q.s >= 64).map(q => ({ ...q, s: q.s - 64 })), 0.65);
      H.fx(S.at + S.bars, 'suck');
    } else if (S.kind === 'verse') {
      H.beat(S, beat.verse, { n: 7, skip: S.more ? '' : 'o' }); H.beat(S, beat.verse, { from: 7, skip: 's' }); H.fill(S, B.fills, { v: 0.85 });
      H.bass(S, c, beat.bass, { v: 0.88, slide: 1 }); H.riff(S, c, riffs[0], { v: 0.7 });
      if (S.more) H.pad(S, c, { v: 0.5 });
      if (talk) H.sing('talk', S.at, talk[1], 0.8);
      if (form[i - 1]?.kind !== 'verse') H.fx(S.at, 'crash', 0.6);
      if (S.more && next.kind === 'hook') H.cut(['kick', 'bass', 'hats', 'riff', 'pad'], end - 8, end);
    } else if (S.kind === 'hook') {
      H.beat(S, beat.hook, { n: 7 }); H.beat(S, beat.hook, { from: 7, skip: 's' }); H.fill(S, B.fills);
      H.bass(S, c, beat.bass, { v: 0.95, slide: 1 }); H.riff(S, c, riffs[1], { v: 0.65 }); H.chords(S, c, comp, { v: 0.75 }); H.sing('lead', S.at, lead, 0.95);
      if (S.more) H.pad(S, c, { v: 0.6 });
      if (S.last) H.under('harm', S.at, lead, c, 0.68);
      P.ride(['riff'], S, -4); H.fx(S.at, 'crash', 0.75); H.fx(S.at, 'boom', 0.7);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.pad(S, m, { v: 0.62 }); H.riff(S, m, riffs[1], { v: 0.72 });
      for (let b = 0; b < S.bars; b += 8) H.sing('soft', S.at + b, line, b ? 0.85 : 0.78);
      if (S.bars > 8) H.roots(S, m, { from: 8, v: 0.7 }), H.beat(S, { h: '..x...x...x...x.', p: '......o.......o.' }, { from: 8, n: 7, v: 0.8 });
      H.fx(S.at, 'crash', 0.6); H.fx(S.at + S.bars, 'rise', 0.75); H.cut(['pad', 'riff', 'soft'], end - 4, end);
    } else {
      H.beat(S, beat.verse, { n: 4 }); H.bass(S, c, beat.bass, { v: 0.8, n: 4 }); H.riff(S, c, riffs[0], { v: 0.7, n: S.bars - 1 }); H.pad(S, c, { v: 0.5, n: S.bars - 1 }); H.sing('soft', S.at + 4, lead.filter(q => q.s < 32), 0.6);
      H.close(S, c, ['riff', 'pad'], { v: 0.6, kick: false });
    }
  });
  clear(P, ['pad', 'chords', 'riff'], ['lead', 'soft', 'harm', 'talk']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, beat: beat.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const KITS = {
  // A short kick that leaves room for its long note, a clap with a snare inside, thin fast hats.
  trap: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 220, end: 52, fall: 0.018, hold: 0.03, len: 0.06, click: 0.5, drive: 1.6 })), rec('brk.kick', { db: -8, eq: [hp(600)], len: 0.08 })], db: 0 },
    s: { layers: [made((V, sr) => V.clap(sr, { hz: 1450, tail: 0.12 })), made((V, sr) => V.crack(sr, { hz: 205, body: 0.8, tone: 0.06, noise: 0.6, tail: 0.1, bright: 0.7 }), { db: -2 }), rec('brk.snare', { db: -8, len: 0.14, eq: [hp(250)] })], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.013, hz: 8000, tone: 0.5 })), rec('tr808.hh', { db: -4, len: 0.04, eq: [hp(5000)] })], db: 0, pan: 0.12 },
    o: { layers: [made((V, sr) => V.tick(sr, { d: 0.09, hz: 7000 })), rec('tr808.oh', { db: -4, len: 0.3, eq: [hp(4500)] })], db: 0, pan: -0.12, choke: ['h'] },
    p: { layers: [rec('tr808.rim', { eq: [hp(500)] })], db: 0, pan: 0.4 }, q: { layers: [made((V, sr) => V.snap(sr))], db: -2, pan: -0.35 }
  },
  // Drier and deeper.
  cellar: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 170, end: 48, fall: 0.022, hold: 0.035, len: 0.07, click: 0.3, drive: 1.2 })), rec('tr808.bd', { db: -8, len: 0.1, eq: [hp(120)] })], db: 0 },
    s: { layers: [rec('punk.snare', { semi: 2, len: 0.16, eq: [hp(200)] }), made((V, sr) => V.clap(sr, { hz: 1200, tail: 0.1, seed: 8 }), { db: -1 })], db: 0 },
    h: { layers: [rec('tr808.hh', { len: 0.05, eq: [hp(4500)] }), made((V, sr) => V.tick(sr, { d: 0.011, hz: 8600, tone: 0.35 }), { db: -3 })], db: 0, pan: 0.12 },
    o: { layers: [rec('tr808.oh', { len: 0.32, eq: [hp(4500)] })], db: 0, pan: -0.12, choke: ['h'] },
    p: { layers: [rec('perc.claves1', { semi: -5, eq: [hp(400)] })], db: -1, pan: 0.4 }, q: { layers: [rec('perc.shaker1', { eq: [hp(3000)] })], db: -3, pan: -0.35 }
  }
};

// ---- Its bands ----

const MIX = mix({ bass: { comp: { thr: -16, ratio: 2, atk: 0.02, rel: 0.12 } }, plate: { secs: 2.8, damp: 4400, pre: 0.03 }, echo: { back: 0.42, dark: 3000 }, duck: 0.25, eq: [lo(70, 0.5), pk(300, -1, 0.8), hi(8000, 2)] }), DRUMS = machine({ snare: -1, hats: -14, perc: -14 });
export const BANDS = [
  {
    id: 'bells', kit: 'trap', ...MIX, parts: {
      ...DRUMS, bass: boom808(), chords: felt({ lv: -22.5, plate: -12, echo: -16 }), riff: { play: 'chime', up: 12, p: { tail: 1.2, pairs: [{ c: 1, m: 3.5, i: 0.35, d: 0.25, g: 1, a: 0.9 }, { c: 2, m: 7, i: 0.25, d: 0.05, g: 0.12, a: 0.3 }] }, eq: [hp(350)], lv: -24, plate: -10, echo: -11, pan: 0.2 },
      pad: air(1500, { lv: -26, plate: -8 }), talk: felt({ group: 'lead', lv: -20, plate: -12, echo: -14 }), soft: felt({ group: 'lead', lv: -19, plate: -10, echo: -12 }),
      lead: { group: 'lead', play: 'chime', p: { tail: 1, pairs: [{ c: 1, m: 1, i: 0.5, d: 0.7, g: 1, a: 1 }, { c: 1, m: 3, i: 0.7, d: 0.1, g: 0.4, a: 0.4 }, { c: 2, m: 5, i: 0.4, d: 0.05, g: 0.1, a: 0.2 }] }, eq: [hp(250), pk(900, 1.5, 0.8)], lv: -19.5, plate: -11, echo: -11 }, harm: air(2600, { group: 'lead', lv: -25, plate: -9, echo: -14 })
    }
  },
  {
    id: 'keys', kit: 'cellar', slow: true, ...MIX, parts: {
      ...DRUMS, bass: boom808({ p: { warm: 0.6, drop: [7, 0.02], decay: 1.3, rel: 0.09, over: 0.12 } }), chords: silk({ lv: -24, plate: -11 }), riff: grand({ rel: 0.2, eq: [hp(170), pk(380, -2.5, 0.8), pk(2200, 1.5, 0.9)], lv: -20.5, plate: -11, echo: -15, pan: -0.15 }),
      pad: air(1400, { lv: -26.5, plate: -8 }), talk: grand({ group: 'lead', lv: -20, plate: -11, echo: -13 }), soft: grand({ group: 'lead', lv: -18.5, plate: -10, echo: -12 }),
      lead: [sung({ lv: -20, plate: -11, echo: -11 }, { osc: [{ w: 'soft', uni: 3, det: 9, wide: 0.8 }, { w: 'sine', g: 0.7 }] }), grand({ group: 'lead', lv: -22, plate: -11, echo: -13 })], harm: strings({ group: 'lead', lv: -24, plate: -10 })
    }
  },
  {
    id: 'strings', kit: 'trap', ...MIX, parts: {
      ...DRUMS, bass: boom808(), chords: picked('clean', { rel: 0.2, rake: 0.014, eq: [hp(200), pk(450, -3, 0.9), pk(2500, 2, 0.9)], lv: -22.5, plate: -12, echo: -15, pan: 0.3 }), riff: nylon({ rel: 0.2, lv: -19.5, plate: -12, echo: -14, pan: -0.15 }),
      pad: air(1700, { lv: -27, plate: -8 }), talk: nylon({ group: 'lead', lv: -19.5, plate: -12, echo: -13 }), soft: nylon({ group: 'lead', lv: -18.5, plate: -10, echo: -12 }),
      lead: [picked('clean', { group: 'lead', rel: 0.16, lv: -20, plate: -11, echo: -12, vib: { hz: 5, cents: 8, after: 0.25 } }), sung({ lv: -23, plate: -11, echo: -12 })], harm: nylon({ group: 'lead', lv: -22.5, plate: -11, echo: -13 })
    }
  },
  {
    id: 'zither', kit: 'cellar', ...MIX, parts: {
      ...DRUMS, bass: boom808(), chords: rhodes({ lv: -21, plate: -12, echo: -15 }), riff: pluck(640, { lv: -22.5, plate: -11, echo: -11, spread: 0.3 }), pad: air(1500, { lv: -26, plate: -8 }),
      talk: rhodes({ group: 'lead', lv: -19.5, plate: -12, echo: -13, sway: null }), soft: flute({ group: 'lead', lv: -21, plate: -10, echo: -12 }), lead: [zither({ group: 'lead', lv: -22.5, plate: -11, echo: -12, vib: { hz: 5, cents: 10, after: 0.25 } }), sung({ lv: -25, plate: -11, echo: -12 })], harm: zither({ group: 'lead', lv: -25, plate: -10, echo: -13 })
    }
  }
];
