// Synthwave: a machine bass in eighths, a snare in a big shut room, slow bright chords, and one long line over the road at night.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandOf, bound, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, pk, hi, lo, rec, made, saws, pluck, air, sung, picked, sub, body, machine, mix, fm, felt } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('6415', 'Am Fmaj7 C G'), chain('6545', 'Am G Fmaj7 G'), chain('4566', 'Fmaj7 G Am Am'), chain('6345', 'Am Em Fmaj7 G'), chain('2645', 'Dm Am Fmaj7 G'), chain('6154', 'Am C G Fmaj7'), chain('4156', 'Fmaj7 C G Am'),
    chain('6453', 'Am Fmaj7 G Em'), chain('1564', 'Cadd9 G Am Fmaj7'), chain('6415x', 'Am:2 Fmaj7:2 C:2 G:2'), chain('4536', 'Fmaj7 G Em Am'), chain('6264', 'Am Dm Am Fmaj7')
  ],
  hooks: [
    { id: 'sunset', a: 'E5:6 G5:2 A5:8 | G5:4 E5:4 D5:4 -:4', turn: 'G5:4 E5:4 A4:4 -:4', b: ['E5:6 G5:2 A5:4 C6:4 | A5:4 G5:4 E5:4 -:4', 'E5:6 G5:2 A5:4 B5:4 | A5:4 G5:4 E5:4 -:4', 'E5:6 G5:2 A5:8 | G5:2 A5:2 G5:4 E5:4 -:4'] },
    { id: 'grid', a: 'A4:4 E5:6 D5:2 E5:4 | G5:6 E5:2 D5:4 -:4', turn: 'D5:6 E5:2 A4:4 -:4', b: 'A4:4 E5:6 D5:2 G5:4 | A5:8 G5:4 -:4' },
    { id: 'laser', a: 'A5:2 G5:2 E5:4 -:2 G5:2 E5:2 D5:2 | E5:8 -:8', turn: 'D5:8 -:8', b: 'A5:2 G5:2 E5:4 -:2 G5:2 A5:2 G5:2 | A5:8 -:8' },
    { id: 'highway', a: 'E5:3 E5:3 E5:2 D5:4 E5:4 | G5:3 G5:3 E5:2 D5:4 -:4', turn: 'D5:3 D5:3 E5:2 A4:4 -:4', b: 'E5:3 E5:3 E5:2 G5:4 A5:4 | G5:3 E5:3 D5:2 E5:4 -:4' },
    { id: 'polaroid', a: 'G5:8 E5:6 D5:2 | E5:12 -:4', turn: 'D5:12 -:4', b: 'G5:8 A5:6 G5:2 | E5:8 D5:4 -:4' },
    { id: 'dash', a: '-:4 A4:2 D5:2 E5:4 G5:4 | E5:6 D5:2 -:8', turn: 'A4:6 G4:2 -:8', b: '-:4 A4:2 D5:2 E5:4 A5:4 | G5:6 E5:2 -:8' },
    { id: 'mirage', a: 'E5:4 D5:4 A4:8 | -:4 D5:4 E5:4 G5:4', turn: '-:4 D5:4 E5:4 D5:4', b: 'E5:4 D5:4 G5:8 | -:4 A5:4 G5:4 E5:4' },
    { id: 'chrome', a: 'A5:6 E5:2 G5:6 D5:2 | E5:8 -:8', turn: 'A4:8 -:8', b: 'A5:6 E5:2 G5:6 A5:2 | A5:8 G5:4 -:4' },
    { id: 'palm', a: 'E5:2 G5:4 E5:2 D5:4 E5:4 | -:4 D5:2 E5:2 A4:4 -:4', turn: '-:4 D5:2 E5:2 G4:4 -:4', b: 'E5:2 G5:4 A5:2 G5:4 E5:4 | -:4 G5:2 E5:2 D5:4 -:4' },
    { id: 'vector', a: 'A4:2 C5:2 E5:2 A5:6 -:4 | G5:6 E5:6 -:4', turn: 'G5:6 D5:6 -:4', b: 'A4:2 C5:2 E5:2 A5:6 G5:4 | E5:6 D5:6 -:4' },
    { id: 'midnight', a: ['C5:6 D5:2 E5:8 | D5:4 C5:4 A4:4 -:4', 'C5:6 D5:2 E5:8 | D5:4 B4:4 A4:4 -:4', 'B4:6 D5:2 E5:8 | D5:4 C5:4 A4:4 -:4'], turn: ['D5:4 B4:4 G4:4 -:4', 'D5:4 C5:4 A4:4 -:4'], b: ['C5:6 D5:2 E5:4 G5:4 | A5:4 G5:4 E5:4 -:4', 'B4:6 D5:2 E5:4 G5:4 | A5:4 G5:4 E5:4 -:4'] },
    { id: 'pulse', a: 'E5:2 -:2 E5:2 D5:2 E5:4 -:4 | G5:2 -:2 G5:2 E5:2 D5:4 -:4', turn: 'D5:2 -:2 D5:2 E5:2 A4:4 -:4', b: 'E5:2 -:2 E5:2 G5:2 A5:4 -:4 | G5:2 -:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'comet', a: 'E5:12 G5:4 | A5:6 G5:2 E5:4 -:4', turn: 'D5:6 E5:2 D5:4 -:4', b: ['E5:12 G5:4 | A5:6 C6:2 A5:4 -:4', 'E5:12 G5:4 | A5:6 B5:2 G5:4 -:4'] },
    { id: 'arcade', a: 'E5:3 D5:3 E5:2 G5:4 E5:4 | A5:3 G5:3 E5:2 D5:4 -:4', turn: 'D5:3 E5:3 D5:2 A4:4 -:4', b: 'E5:3 D5:3 E5:2 G5:4 A5:4 | G5:3 A5:3 G5:2 E5:4 -:4' },
    { id: 'coupe', a: 'A4:6 E5:6 D5:4 | E5:6 G5:6 -:4', turn: 'D5:6 A4:6 -:4', b: 'A4:6 E5:6 G5:4 | A5:6 G5:6 -:4' },
    { id: 'skyway', a: 'G5:4 E5:2 D5:2 E5:6 -:2 | G5:4 E5:2 D5:2 A4:4 -:4', turn: 'D5:4 E5:2 D5:2 G4:4 -:4', b: 'G5:4 E5:2 D5:2 E5:4 G5:4 | A5:4 G5:2 E5:2 D5:4 -:4' },
    { id: 'tailfin', a: 'A5:4 A5:2 G5:2 E5:6 D5:2 | E5:4 -:12', turn: 'D5:4 -:12', b: 'A5:4 A5:2 G5:2 E5:4 G5:4 | A5:8 -:8' },
    { id: 'nightbus', a: '-:2 E5:2 G5:4 A5:4 G5:4 | -:2 D5:2 E5:4 G5:4 -:4', turn: '-:2 D5:2 E5:4 A4:4 -:4', b: ['-:2 E5:2 G5:4 A5:4 C6:4 | -:2 A5:2 G5:4 E5:4 -:4', '-:2 E5:2 G5:4 A5:4 G5:4 | -:2 A5:2 G5:4 E5:4 -:4'] },
    { id: 'cruise', a: 'D5:8 E5:4 G5:4 | A5:6 G5:2 E5:4 -:4', turn: 'E5:6 D5:2 A4:4 -:4', b: 'D5:8 E5:4 A5:4 | G5:6 E5:2 D5:4 -:4' },
    { id: 'overpass', a: 'E5:2 A5:2 G5:2 A5:2 E5:4 D5:4 | E5:2 G5:2 E5:2 D5:2 A4:4 -:4', turn: 'E5:2 G5:2 E5:2 D5:2 G4:4 -:4', b: 'E5:2 A5:2 G5:2 A5:2 E5:4 G5:4 | A5:2 G5:2 E5:2 G5:2 D5:4 -:4' }
  ],
  verses: [
    { id: 'mono', a: 'A4:4 G4:2 A4:2 -:8 | D5:4 A4:4 -:8', turn: 'G4:4 A4:4 -:8', b: 'A4:4 G4:2 A4:2 -:8 | E5:4 D5:4 -:8' },
    { id: 'radar', a: '-:8 E4:4 G4:4 | A4:8 -:8', turn: 'D4:8 -:8', b: '-:8 A4:4 D5:4 | E5:8 -:8' },
    { id: 'tail', a: 'E5:2 D5:2 A4:4 -:8 | -:16', turn: '-:16', b: 'E5:2 D5:2 G4:4 -:8 | -:16' },
    { id: 'mile', a: 'E4:6 G4:6 A4:4 | -:16', turn: '-:16', b: 'E4:6 G4:6 D5:4 | E5:6 D5:6 -:4' },
    { id: 'dial', a: 'D5:4 A4:4 G4:4 A4:4 | -:16', turn: 'D4:4 E4:4 -:8', b: 'D5:4 A4:4 D5:4 E5:4 | -:16' },
    { id: 'taillight', a: '-:4 A4:2 A4:2 D5:4 A4:4 | -:4 G4:2 A4:2 E4:4 -:4', turn: '-:4 G4:2 A4:2 D4:4 -:4', b: '-:4 A4:2 A4:2 E5:4 D5:4 | -:4 G4:2 A4:2 D5:4 -:4' }
  ],
  breaks: [
    { id: 'ocean', loop: chain('4156b', 'Fmaj7:2 C:2 G:2 Am:2'), line: 'A4:8 C5:4 E5:4 | E5:12 -:4 | G4:8 C5:4 E5:4 | D5:12 -:4 | B4:8 D5:4 G5:4 | G5:12 -:4 | A5:8 G5:4 E5:4 | E5:12 -:4' },
    { id: 'neon', loop: chain('2645b', 'Dm:2 Am:2 Fmaj7:2 G:2'), line: 'F5:6 E5:2 D5:4 A4:4 | A4:12 -:4 | E5:6 D5:2 C5:4 A4:4 | A4:12 -:4 | C5:6 D5:2 E5:4 G5:4 | A5:12 -:4 | G5:6 A5:2 G5:4 D5:4 | D5:12 -:4' },
    { id: 'dunes', loop: chain('6145b', 'Am:2 C:2 Fmaj7:2 G:2'), line: 'E5:6 D5:2 C5:4 A4:4 | C5:12 -:4 | G5:6 E5:2 D5:4 C5:4 | E5:12 -:4 | A5:6 G5:2 E5:4 C5:4 | E5:12 -:4 | D5:6 E5:2 G5:4 B5:4 | A5:12 -:4' },
    { id: 'blackout', loop: chain('4265b', 'Fmaj7:2 Dm:2 Am:2 G:2'), line: '-:8 C5:4 E5:4 | A4:12 -:4 | -:8 D5:4 F5:4 | A5:12 -:4 | -:8 E5:4 G5:4 | E5:12 -:4 | -:8 D5:4 E5:4 | G5:12 -:4' }
  ],
  // The arpeggio, in sixteenths or eighths, up and round.
  arps: ['0123012301230123', '0213021302130213', '0.1.2.3.4.3.2.1.', '01230123|43210123', '0.2.1.3.0.2.1.3.', '4321432143214321', '0..1..2..3..4.2.'],
  comps: ['X---------------', 'X-----X-----X---', 'X-------X-------', 'X..X..X.X..X..X.'],
  beats: [
    {
      id: 'cruise', bpm: [98, 112], basses: ['R.R.R.R.R.R.R.R.', 'R.R.R.R.R.R.O.O.', 'R.R.R.O.R.R.R.O.'],
      verse: { k: 'X.......X.......', s: '....X.......X...', h: 'x.o.x.o.x.o.x.o.' }, hook: { k: 'X.......X.......|X.....X.X.......', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.', o: '..............x.|................', p: '..........x.....' }
    },
    {
      id: 'chase', bpm: [108, 118], basses: ['R.RRR.RRR.RRR.RR', 'RRORRRORRRORRROR', 'R.R.O.R.R.R.O.R.'],
      verse: { k: 'X...X...X...X...', s: '....X.......X...', h: '..x...x...x...x.' }, hook: { k: 'X...X...X...X...', s: '....X.......X...', h: 'x-x-x-x-x-x-x-x-', o: '..x...x...x...x.' }
    },
    {
      id: 'haze', bpm: [84, 96], basses: ['R.R.R.R.R.R.R.R.', 'R-......R-..R.R.', 'R.R.R.R.R.5.O.5.'],
      verse: { k: 'X.........X.....', s: '....X.......X...', h: 'x...x...x...x...' }, hook: { k: 'X.........X.....|X.....X...X.....', s: '....X.......X...', h: 'x.o.x.o.x.o.x.o.', o: '................|..............x.', p: '......x.........' }
    }
  ],
  fills: [{ s: '....X...........', t: '........X.X.....', m: '............X...', f: '..............X.' }, { s: '....X.......XXXX' }, { s: '....X...........', t: '........XX......', m: '..........XX....', f: '............X.X.' }, { s: '....X.....X.X.X.' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8], ['hook', 8, { more: true }], ['break', 16], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, beat = pick(B.beats), pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mid = pick(B.breaks), talk = second(B.verses, loop, ask.verse, pick);
  const form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(75 - top, 81 - top) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), H = hands(P, { R, LO: 33 - key }), arps = [pick(B.arps), pick(B.arps)], comps = [pick(B.comps), pick(B.comps)], low = [pick(beat.basses), pick(beat.basses)];
  P.sweep('music', [0, 700], [form[0].bars - 1, 6000], [form[0].bars, 15000]);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.riff(S, c, arps[0], { v: 0.72, least: 1 }); H.pad(S, c, { v: 0.6 }); H.bass(S, c, low[0], { from: 4, v: 0.72 }); H.beat(S, { k: beat.verse.k }, { from: 4, n: 3, v: 0.9 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.72);
      H.fill(S, B.fills, { v: 0.85 }); H.fx(S.at + S.bars, 'rise2', 0.6);
    } else if (S.kind === 'verse') {
      H.beat(S, beat.verse, { n: 7 }); H.beat(S, beat.verse, { from: 7, skip: 's' }); H.fill(S, B.fills, { v: 0.9 });
      H.bass(S, c, low[0], { v: 0.84 }); H.riff(S, c, arps[0], { v: 0.68, least: 1 });
      if (S.more) H.pad(S, c, { v: 0.5 });
      if (talk) H.sing('talk', S.at, talk[1], 0.8);
      if (form[i - 1]?.kind !== 'verse') H.fx(S.at, 'crash', 0.6);
      if (next.kind === 'hook') H.fx(S.at + S.bars, 'suck', 0.8);
    } else if (S.kind === 'hook') {
      H.beat(S, beat.hook, { n: 7 }); H.beat(S, beat.hook, { from: 7, skip: 'so' }); H.fill(S, B.fills);
      H.bass(S, c, low[1], { v: 0.94 }); H.chords(S, c, comps[1], { v: 0.85 }); H.sing('lead', S.at, lead, 0.95, { slide: -2 });
      if (S.more) H.riff(S, c, arps[1], { v: 0.6, least: 1 }), H.pad(S, c, { v: 0.5 }), P.ride(['riff'], S, -3);
      if (S.last) H.under('harm', S.at, lead, c, 0.7);
      H.fx(S.at, 'crash', 0.9); H.fx(S.at, 'boom', 0.6);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.pad(S, m, { v: 0.65 }); H.riff(S, m, '0...1...2...3...', { v: 0.65 });
      for (let b = 0; b < S.bars; b += 8) H.sing('soft', S.at + b, line, b ? 0.88 : 0.8);
      if (S.bars > 8) H.roots(S, m, { from: 8, v: 0.7 }), H.beat(S, { k: 'X.......X.......', h: 'x...x...x...x...' }, { from: 8, n: 7, v: 0.85 });
      else H.roots(S, m, { from: 4, v: 0.65 });
      H.fill(S, B.fills); H.fx(S.at, 'crash', 0.7); H.fx(S.at + S.bars, 'rise2', 0.8);
    } else {
      H.beat(S, beat.verse, { n: 4 }); H.bass(S, c, low[0], { v: 0.76, n: 4 }); H.riff(S, c, arps[0], { v: 0.62, n: S.bars - 1, least: 1 }); H.pad(S, c, { v: 0.52, n: S.bars - 1 }); H.sing('soft', S.at + 4, lead.filter(q => q.s < 32), 0.65);
      H.close(S, c, ['pad', 'chords'], { v: 0.6, bass: 10, kick: true }); H.fx(S.at, 'crash', 0.7);
      P.sweep('music', [S.at + S.bars - 4, 15000], [S.at + S.bars - 1, 2600], [S.at + S.bars, 2000]);
    }
  });
  clear(P, ['pad', 'chords', 'riff'], ['lead', 'soft', 'harm', 'talk']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, beat: beat.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const TOM = (semi, pan) => ({ layers: [made((V, sr) => V.thump(sr, { top: 300 * 2 ** (semi / 12), end: 92 * 2 ** (semi / 12), fall: 0.06, hold: 0.05, len: 0.1, click: 0.1, drive: 0.7 })), made((V, sr) => V.gated(sr, { hz: 120 * 2 ** (semi / 12), secs: 0.2, body: 0.3, noise: 0.3 }), { db: -10 })], db: 0, pan });
const KITS = {
  // The drum computer of 1984 and its shut room.
  gate: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 190, end: 50, fall: 0.024, hold: 0.05, len: 0.1, click: 0.45, drive: 1.3 })), rec('punk.kick', { db: -10, eq: [hp(1000)], len: 0.12 })], db: 0 },
    s: { layers: [made((V, sr) => V.gated(sr, { secs: 0.24 })), rec('brk.snare', { semi: -1, db: -5, len: 0.2 })], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.02, hz: 8000, tone: 0.35 })), rec('electro.hh', { db: -5, len: 0.06, eq: [hp(5000)] })], db: 0, pan: 0.15 }, o: { layers: [made((V, sr) => V.tick(sr, { d: 0.1, hz: 7000 })), rec('electro.oh', { db: -5, len: 0.28, eq: [hp(4500)] })], db: 0, pan: 0.15, choke: ['h'] },
    p: { layers: [made((V, sr) => V.clap(sr, { hz: 1300, tail: 0.1 }))], db: 0, pan: -0.25 }, t: TOM(7, 0.35), m: TOM(3, 0), f: TOM(-2, -0.35)
  },
  // Drier and darker.
  night: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 165, end: 47, fall: 0.026, hold: 0.055, len: 0.11, click: 0.3, drive: 1.1 }))], db: 0 },
    s: { layers: [made((V, sr) => V.gated(sr, { hz: 160, secs: 0.17, bright: 0.2 })), made((V, sr) => V.clap(sr, { hz: 1200, tail: 0.1 }), { db: -5 })], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.016, hz: 7600, tone: 0.3 }))], db: 0, pan: 0.15 }, o: { layers: [made((V, sr) => V.tick(sr, { d: 0.08, hz: 6600 }))], db: 0, pan: 0.15, choke: ['h'] },
    p: { layers: [rec('tr808.rim', { eq: [hp(450)] })], db: 0, pan: -0.3 }, t: TOM(5, 0.35), m: TOM(1, 0), f: TOM(-4, -0.35)
  }
};

// ---- Its bands ----

const MIX = mix({ plate: { secs: 2.6, damp: 5200, pre: 0.03 }, echo: { back: 0.42, dark: 3400 }, duck: 0.35, music: { eq: [hp(130), pk(400, -1.5, 0.8)] }, eq: [lo(80, 0.8), pk(320, -1.2, 0.8), hi(8000, 2)] }), DRUMS = machine({ snare: -2, hats: -15, perc: -16, toms: -3, cymbal: -12 });
const motor = (more = {}, p = {}) => [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'saw', det: 7, uni: 2, wide: 0.2, g: 0.6, sync: true }, { w: 'square', semi: -12, g: 0.45, sync: true }], amp: [0.002, 0.22, 0.4, 0.03], lp: { f: 380, env: 1.9, a: 0.001, d: 0.12, s: 0.28, q: 1.1, poles: 4, vel: 0.8, key: 0.5 }, drive: 0.5, ...p }, eq: [hp(80), pk(900, 2)], lv: -19, duck: 0.3, duckFor: 0.3, ...more }, sub({ lv: -17, duck: 0.45, duckFor: 0.3 }), body({ duck: 0.35, duckFor: 0.3 })];
// The lead: two saws and a third an octave under, leaning into the echo.
const road = (more = {}, p = {}) => ({ group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 3, det: 9, wide: 0.7 }, { w: 'soft', semi: -12, g: 0.5 }, { w: 'tri', g: 0.6 }], amp: [0.014, 0.6, 0.78, 0.16], lp: { f: 1500, env: 0.9, a: 0.02, d: 0.35, s: 0.55, q: 0.8, vel: 0.6 }, hp: 200, vib: { hz: 5.4, cents: 11, after: 0.3 }, ...p }, comp: { thr: -20, ratio: 2.5, atk: 0.01, rel: 0.1 }, lv: -18, plate: -11, echo: -10, ...more });
const choir = (f, more) => ({ ...saws(f), p: { osc: [{ w: 'saw', uni: 5, det: 14, wide: 1 }, { w: 'soft', semi: -12, uni: 3, det: 9, wide: 0.8, g: 0.4 }], amp: [0.06, 0.8, 0.85, 0.3], lp: { f, env: 0.5, a: 0.15, d: 0.8, s: 0.7, q: 0.7 }, hp: 200 }, ...more });
export const BANDS = [
  {
    id: 'drive', kit: 'gate', ...MIX, parts: {
      ...DRUMS, bass: motor(), chords: saws(1500, { lv: -21, plate: -13, duck: 0.35, duckFor: 0.5 }), pad: choir(1100, { lv: -25, plate: -11, duck: 0.4, duckFor: 0.7 }), riff: pluck(760, { lv: -23, plate: -14, echo: -12, spread: 0.35, duck: 0.2 }),
      talk: pluck(900, { group: 'lead', lv: -20.5, plate: -13, echo: -11 }), soft: air(3000, { group: 'lead', p: { osc: [{ w: 'soft', uni: 3, det: 9, wide: 0.8 }, { w: 'tri', g: 0.7 }], amp: [0.03, 0.8, 0.8, 0.3], lp: { f: 2400, env: 0.3, a: 0.05, d: 0.5, s: 0.7, q: 0.7 }, hp: 200 }, lv: -20, plate: -9, echo: -10 }), lead: road({ lv: -20 }), harm: road({ lv: -25 })
    }
  },
  {
    id: 'glow', kit: 'gate', ...MIX, parts: {
      ...DRUMS, bass: motor({ lv: -19.5 }, { drive: 0.3 }), chords: saws(1500, { lv: -22, plate: -12, duck: 0.35, duckFor: 0.6 }), pad: air(1900, { lv: -24.5, plate: -9, duck: 0.35, duckFor: 0.7 }), riff: { play: 'chime', p: { tail: 0.6, pairs: [{ c: 1, m: 2, i: 0.6, d: 0.15, g: 1, a: 0.5 }, { c: 2, m: 5, i: 0.3, d: 0.05, g: 0.12, a: 0.15 }] }, eq: [hp(260)], lv: -24.5, plate: -12, echo: -11, spread: 0.35 },
      talk: fm({ group: 'lead', lv: -20.5, plate: -12, echo: -11 }), soft: felt({ group: 'lead', lv: -19.5, plate: -10, echo: -10 }), lead: [picked('clean', { group: 'lead', rel: 0.18, lv: -21, plate: -11, echo: -11, vib: { hz: 5, cents: 10, after: 0.22 } }), fm({ group: 'lead', lv: -24, plate: -10, echo: -12 })], harm: fm({ group: 'lead', lv: -23.5, plate: -10, echo: -12 })
    }
  },
  {
    id: 'strings', kit: 'night', ...MIX, parts: {
      ...DRUMS, bass: motor(), chords: choir(1700, { lv: -21.5, plate: -11, duck: 0.35, duckFor: 0.6 }), pad: air(1700, { lv: -26, plate: -9 }), riff: picked('clean', { rel: 0.07, eq: [hp(220), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.45 }, lv: -23, plate: -13, echo: -11, pan: 0.2 }),
      talk: picked('clean', { group: 'lead', rel: 0.14, lv: -20.5, plate: -13, echo: -11 }), soft: picked('clean', { group: 'lead', rel: 0.2, lv: -19.5, plate: -10, echo: -10 }), lead: [picked('clean', { group: 'lead', rel: 0.18, lv: -20, plate: -11, echo: -11, vib: { hz: 5, cents: 10, after: 0.22 } }), road({ lv: -21 })], harm: road({ lv: -24 })
    }
  },
  {
    id: 'dream', kit: 'night', ...MIX, parts: {
      ...DRUMS, bass: motor({ lv: -20 }, { lp: { f: 300, env: 1.5, a: 0.001, d: 0.14, s: 0.3, q: 0.9, poles: 4, vel: 0.6, key: 0.5 } }), chords: saws(1100, { lv: -21.5, plate: -11, duck: 0.35, duckFor: 0.6 }), pad: choir(900, { lv: -25, plate: -9 }), riff: pluck(1100, { lv: -24, plate: -12, echo: -10, spread: 0.4 }),
      talk: felt({ group: 'lead', lv: -20, plate: -11, echo: -11 }), soft: felt({ group: 'lead', lv: -19, plate: -9, echo: -10 }), lead: sung({ lv: -19, plate: -10, echo: -10 }, { osc: [{ w: 'tri', uni: 3, det: 7, wide: 0.6 }, { w: 'soft', uni: 3, det: 10, wide: 0.9, g: 0.7 }, { w: 'sine', semi: -12, g: 0.4 }], amp: [0.02, 0.6, 0.8, 0.2] }), harm: air(2600, { group: 'lead', lv: -24, plate: -9 })
    }
  }
];
