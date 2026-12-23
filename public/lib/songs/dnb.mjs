// D&B: a fast broken beat, long low notes, chords that breathe, a few bells.

import { C, loop, chordsOver, under } from './book.mjs';
import { page, pair, bandOf, bound, laid, marks, hits, HARD, deep, stepUnder, clear, LEAD, told } from './page.mjs';
import { FX, hp, pk, hi, rec, made, pluck, air, rhodes, sub, body, picked } from './rack.mjs';
import { GROOVES, FILLS, hitsOf } from '../grooves.mjs';

// ---- What it is made of ----

export const BOOK = {
  // (Two bars to a chord: at this speed that is one breath.)
  loops: [
    loop('1637', 2, C.Am9, C.Fmaj9lo, C.Cmaj9, C.G6), loop('4351', 2, C.Fmaj9, C.Em7, C.Am9, C.Em11), loop('4167', 2, C.Dm9, C.Am9, C.Fmaj9lo, C.Em7lo),
    loop('6321', 2, C.Fmaj9, C.Em7, C.Dm9, C.Am9), loop('1346', 2, C.Am9, C.Cmaj9, C.Dm9, C.Fmaj9lo), loop('1746', 2, C.Am9, C.G6, C.Dm9, C.Fmaj9lo),
    loop('1567', 2, C.Am9, C.Em7lo, C.Fmaj9lo, C.G6),
    loop('4567', 2, C.Dm9, C.Em7lo, C.Fmaj9lo, C.G6),
    loop('6137', 2, C.Fmaj9, C.Am9, C.Cmaj9, C.G6),
    loop('3516', 2, C.Cmaj9, C.Em7lo, C.Am9, C.Fmaj9lo)
  ],
  hooks: [
    { id: 'lamp', a: 'E5:6 G5:6 A5:4 | E5:8 -:8', turn: 'D5:8 -:8', b: 'E5:6 G5:6 B5:4 | A5:4 G5:4 E5:4 -:4' },
    { id: 'tide', a: 'A4:3 C5:3 E5:6 D5:4 | E5:8 -:8', turn: 'A4:8 -:8', b: 'A4:3 C5:3 E5:6 G5:4 | A5:8 -:8' },
    { id: 'far', a: 'G5:4 -:2 E5:4 -:2 D5:4 | E5:6 -:10', turn: 'A4:6 -:10', b: 'G5:4 -:2 E5:4 -:2 G5:4 | A5:3 G5:3 E5:4 -:6' },
    { id: 'glass', a: 'A4:2 E5:2 -:2 G5:4 -:2 E5:4 | -:2 D5:2 E5:6 -:6', turn: '-:2 D5:2 A4:6 -:6', b: 'A4:2 E5:2 -:2 G5:4 -:2 A5:4 | -:2 G5:2 E5:6 -:6' },
    { id: 'slow', a: 'E5:10 D5:6 | A4:10 -:6', turn: 'E5:10 -:6', b: 'E5:10 G5:6 | A5:10 -:6' },
    { id: 'drip', a: 'A5:2 -:4 G5:2 -:4 E5:4 | -:4 D5:2 E5:4 -:6', turn: '-:4 D5:2 G4:4 -:6', b: 'A5:2 -:4 G5:2 -:4 E5:4 | G5:3 A5:3 E5:4 -:6' },
    { id: 'moth', a: 'D5:6 E5:6 G5:4 | D5:6 A4:6 -:4', turn: 'E5:6 A4:6 -:4', b: 'D5:6 E5:6 A5:4 | G5:6 E5:6 -:4' },
    { id: 'harbor', a: 'E5:4 A5:4 G5:8 | D5:6 E5:4 -:6', turn: 'D5:6 A4:4 -:6', b: 'E5:4 A5:4 G5:8 | A5:6 E5:4 -:6' },
    { id: 'prism', a: 'A4:3 E5:3 D5:4 -:6 | A4:3 E5:3 G5:4 -:6', turn: 'A4:3 D5:3 E5:4 -:6', b: 'A4:3 E5:3 D5:4 -:2 G5:4 | A5:3 G5:3 E5:4 -:6' },
    { id: 'orbit', a: '-:4 E5:4 D5:4 G5:4 | E5:10 -:6', turn: 'A4:10 -:6', b: '-:4 E5:4 G5:4 A5:4 | G5:6 E5:4 -:6' },
    { id: 'sleet', a: 'G5:2 -:4 G5:2 -:4 E5:4 | D5:2 -:4 E5:6 -:4', turn: 'D5:2 -:4 A4:6 -:4', b: 'G5:2 -:4 G5:2 -:4 A5:4 | G5:2 -:4 E5:6 -:4' },
    { id: 'satellite', a: 'A4:4 E5:6 D5:6 | G4:4 D5:8 -:4', turn: 'G4:4 E5:8 -:4', b: 'A4:4 E5:6 G5:6 | A5:4 E5:8 -:4' },
    { id: 'tunnel', a: 'E5:3 D5:3 E5:3 G5:3 E5:4 | -:4 D5:4 A4:4 -:4', turn: '-:4 D5:4 E5:4 -:4', b: 'E5:3 D5:3 E5:3 G5:3 A5:4 | -:4 G5:4 E5:4 -:4' },
    { id: 'anchor', a: 'D5:8 G5:8 | E5:4 D5:4 A4:4 -:4', turn: 'E5:4 D5:4 G4:4 -:4', b: 'D5:8 G5:8 | A5:4 G5:4 E5:4 -:4' },
    { id: 'signal', a: 'A5:2 A5:2 -:4 G5:4 E5:4 | -:8 D5:4 -:4', turn: '-:8 A4:4 -:4', b: 'A5:2 A5:2 -:4 G5:4 E5:4 | G5:4 A5:4 -:8' },
    { id: 'mist', a: 'E5:12 D5:4 | G5:12 -:4', turn: 'A4:12 -:4', b: 'E5:12 G5:4 | A5:12 -:4' },
    { id: 'comet', a: 'G5:2 A5:2 G5:2 E5:4 D5:2 E5:4 | A4:4 -:12', turn: 'D5:4 -:12', b: 'G5:2 A5:2 G5:2 E5:4 G5:2 A5:4 | E5:4 -:12' },
    { id: 'ember', a: 'A4:6 D5:6 E5:4 | G5:6 D5:4 -:6', turn: 'E5:6 D5:4 -:6', b: 'A4:6 D5:6 E5:4 | A5:6 G5:4 -:6' },
    { id: 'window', a: 'E5:4 -:4 G5:4 -:4 | D5:4 -:4 E5:4 -:4', turn: 'D5:4 -:4 A4:4 -:4', b: 'E5:4 -:4 G5:4 -:4 | A5:4 -:2 G5:2 E5:4 -:4' },
    { id: 'rail', a: 'D5:3 E5:3 G5:4 E5:6 | D5:3 E5:3 A4:4 -:6', turn: 'D5:3 E5:3 G4:4 -:6', b: 'D5:3 E5:3 G5:4 A5:6 | G5:3 E5:3 D5:4 -:6' }
  ],
  // The Rhodes: X a chord, - held; the echo fills what's left.
  comps: ['X-----..........|......X---......', 'X---------......|..X---..........', 'X-....X---......|X-....X-........', '..X-....X-----..|................', 'X-------X-......|..........X---..', 'X---......X-....|..X---..........', 'X-----X---......|......X---......'],
  // A picked figure on the chord, all through the song: 0 to 3 its notes from below, 4 and 5 the lowest two an octave up.
  riffs: ['0..2..3.1..2..4.', '3..2..1.3..2..4.|3..2..1.4..3..2.', '0.2.3.2.4.2.3.2.', '..3..2..4..3..2.', '4...3.2...3.2.1.|4...3.2...4.3.2.', '4.2.3.2.1.2.3.2.', '0..3..2..4..3...|0..3..2..4..5...'],
  // The low end, two bars: R root, O octave over, 5 fifth over, n a step into the next.
  bass: ['R---------R-----|R-------..R-O-n-', 'R-----..R-------|..R---..R---5-n-', 'R---------------|R---------R---n-', 'R---..R---..R---|R---..R---O---n-', 'R-------..R---R-|--..R-----R---n-', 'R-----R-..R-----|R-----R-..O---n-', 'R---------..R---|R-------5-----n-'],
  // The two-step under everything, and the drummer's bars over it.
  step: { k: ['X.........X.....|X.........X.....', 'X.........X.....|X..o......X.....', 'X.........X.....|..X.......X.....'], s: '....X.......X...' },
  breaks: [['amen', 'amenRide'], ['roll', 'amen2'], ['amen2', 'amenRide'], ['step', 'roll'], ['amen', 'roll']],
  bpm: [170, 175]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 16], ['drop', 16], ['drop', 16, { more: true }], ['break', 16], ['drop', 16, { more: true }], ['drop', 16, { last: true, more: true }], ['outro', 8]],
  [['intro', 8], ['build', 8], ['drop', 16], ['drop', 16, { more: true }], ['break', 16], ['build', 8], ['drop', 16, { more: true }], ['drop', 8, { last: true, more: true }], ['outro', 8]],
  [['break', 16], ['drop', 16], ['drop', 16, { more: true }], ['break', 8], ['build', 8], ['drop', 16, { last: true, more: true }], ['drop', 16, { more: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, pace = R.int(...B.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars;
  const top = Math.max(...lead.map(q => q.m)), key = R.int(Math.max(-4, 76 - top), Math.min(5, 83 - top)) + (ask.shift || 0), P = page(R, { bpm }, ask), comp = [pick(B.comps), pick(B.comps)], low = [pick(B.bass), pick(B.bass)], riffs = [pick(B.riffs), pick(B.riffs)], brk = pick(B.breaks), kickLine = pick(B.step.k), LO = 28 - key;
  const step = (S, from, n, v = 1) => { marks(kickLine, n, hits((s, c) => P.hit('kick', (S.at + from) * 16 + s, 'k', HARD[c] * v))); marks(B.step.s, n, hits((s, c) => P.hit('snare', (S.at + from) * 16 + s, 's', HARD[c] * v))); };
  // The drummer over the machine: his hats, ride and ghost notes; his kick and snare too when he plays alone.
  const live = (S, name, from, n, { alone = false, v = 1 } = {}) => { for (let b = 0; b < n; b++) bar(S.at + from + b, GROOVES[name][b % 4], alone, v); };
  const bar = (at, text, alone, v = 1) => { for (const q of hitsOf(text)) { const s = { k: 'bk', s: 'bs', x: 'bx', h: 'bh', p: 'bp', o: 'bo', r: 'br', b: 'br', c: 'c', d: 'c', t: 'bm', m: 'bm', f: 'bf' }[q.l], big = q.l === 'k' || (q.l === 's' && (q.v > 0.5 || q.s % 8 === 4)); if (!alone && big) continue; P.hit(s === 'c' ? 'cymbal' : 'break', at * 16 + q.s, s, v * (q.l === 'k' ? 0.55 + 0.45 * q.v : q.l === 's' ? 0.25 + 0.75 * q.v : 0.3 + 0.6 * q.v), { ms: q.ms }); } };
  const hats = (S, from, n, v) => marks('..x...x...x...x.', n, hits((s, c) => P.hit('hats', (S.at + from) * 16 + s, 'h', HARD[c] * v)));
  const rhodes = (S, chords, from, n, v, k = 0) => marks(comp[k], n, (s, c, len) => { const q = under(chords, from * 16 + s); for (const m of q.notes) P.note('keys', (S.at + from) * 16 + s, Math.max(3, len), m, v * (s % 16 === 0 ? 1 : 0.88)); });
  const pad = (S, chords, from, to, v) => { for (const c of chords) if (c.s >= from * 16 && c.s < to * 16) for (const m of c.notes) if (!c.notes.includes(m + 1)) P.note('pad', S.at * 16 + c.s, c.n, m, v); };
  const riff = (S, chords, from, n, v, k = 0) => marks(riffs[k], n, (s, c) => { const q = under(chords, from * 16 + s), i = +c; P.note('riff', (S.at + from) * 16 + s, 2.4, i < 4 ? q.notes[i] : q.notes[i - 4] + 12, v * (s % 4 ? 0.86 : 1)); });
  const bass = (S, chords, pattern, from, n, ids, v = 0.9) => marks(pattern, n, (s, c, len) => { const k = from * 16 + s, q = under(chords, k), next = under(chords, (k + 16 - (k % 16)) % (S.bars * 16)) || q, r = deep(q.bass, LO), m = c === 'O' ? r + 12 : c === '5' ? r + 7 : c === 'n' && next.bass !== q.bass ? stepUnder(deep(next.bass, LO), 0) : r; for (const id of ids) P.note(id, S.at * 16 + k, len, m, v, { gap: 0.02, ...(c === 'O' ? { from: -12 } : {}) }); });
  const bells = (id, bar, v, up = 0) => { for (const q of lead) P.note(id, bar * 16 + q.s, q.n, q.m + up, v * (q.s % 16 === 0 ? 1 : 0.93)); };
  const fill = at => { P.turn(at); bar(at, pick(FILLS.broken), true); };
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const c = chordsOver(loop, S.bars), next = form[i + 1], end = (S.at + S.bars) * 16;
    if (S.kind === 'intro') {
      pad(S, c, 0, S.bars, 0.6); riff(S, c, 0, S.bars, 0.7); if (S.bars > 8) rhodes(S, c, 8, 8, 0.7);
      if (S.bars > 8) { bells('bell', S.at + 8, 0.7); hats(S, 8, 7, 0.7); live(S, brk[0], 12, 3, { v: 0.7 }); }
      P.hit('fx', end - LEAD.rise, 'rise', 0.8); if (next?.kind === 'drop') fill(S.at + S.bars - 1); P.hit('fx', end - LEAD.suck, 'suck', 0.8);
    } else if (S.kind === 'build') {
      pad(S, c, 0, S.bars, 0.62); rhodes(S, c, 0, S.bars, 0.72); riff(S, c, 0, S.bars, 0.72); hats(S, 0, S.bars - 1, 0.8);
      for (let b = 0; b < S.bars; b++) P.turn(S.at + b, 'build');
      for (let s = 0; s < 124; s += s < 64 ? 8 : s < 96 ? 4 : s < 112 ? 2 : 1) P.hit('snare', S.at * 16 + s, 's', 0.3 + 0.5 * (s / 124));
      P.hit('fx', end - LEAD.rise, 'rise', 0.95);
    } else if (S.kind === 'drop') {
      step(S, 0, S.bars - 1); live(S, S.more ? brk[1] : brk[0], 0, S.bars - 1); fill(S.at + S.bars - 1); P.hit('kick', end - 16, 'k', 0.95);
      hats(S, S.more ? 0 : 8, S.bars - (S.more ? 1 : 9), 0.75);
      bass(S, c, low[S.more ? 1 : 0], 0, S.bars, ['sub', 'reese'], 0.95); rhodes(S, c, 0, S.bars, 0.8, S.more ? 1 : 0); riff(S, c, 0, S.bars, 0.75, S.more ? 1 : 0);
      if (S.more) pad(S, c, 0, S.bars, 0.5);
      // (Eight bars of band before the bells the first time; after that they lead from the start.)
      for (let b = S.more ? 0 : 8; b < S.bars; b += 8) bells('bell', S.at + b, 0.95), S.last && bells('high', S.at + b, 0.6);
      P.hit('fx', S.at * 16, 'boom', 0.9); P.hit('cymbal', S.at * 16, 'c', 0.85);
      if (S.more) P.ride(['riff'], S, -3.5), P.ride(['keys'], S, -1.5);   // (under the bells)
    } else if (S.kind === 'break') {
      pad(S, c, 0, S.bars, 0.66); riff(S, c, 0, S.bars, 0.7); if (S.bars > 8) rhodes(S, c, 8, S.bars - 8, 0.75, 1);
      for (let b = S.bars > 8 && S.at ? 8 : 0; b < S.bars; b += 8) bells('soft', S.at + b, 0.8);
      for (const q of c) if (q.s >= S.bars * 8) P.note('sub', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.6, { gap: 0.05 });
      if (S.bars > 8) live(S, brk[1], 8, 7, { v: 0.6 });
      P.hit('cymbal', S.at * 16, 'c', 0.6); P.hit('fx', end - LEAD.rise, 'rise', 0.8); if (next?.kind === 'drop') fill(S.at + S.bars - 1);
    } else {
      pad(S, c, 0, S.bars, 0.6); riff(S, c, 0, S.bars, 0.7); rhodes(S, c, 0, S.bars - 2, 0.7); live(S, brk[0], 0, 4, { v: 0.7 }); P.hit('cymbal', S.at * 16, 'c', 0.7); P.note('sub', S.at * 16, 32, deep(c[0].bass, LO), 0.7);
    }
  });
  clear(P, ['pad', 'keys'], ['bell', 'soft', 'high']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, breaks: brk.join('+') } });
}

// ---- Its kits ----

const KITS = {
  // D&B: a hard, short kick and snare made for the speed, and a drummer's kit pitched up over them.
  dnb: {
    ...FX,
    k: { layers: [made((V, sr) => V.thump(sr, { top: 260, end: 56, fall: 0.017, hold: 0.035, len: 0.075, click: 0.6, drive: 1.8 })), rec('brk.kick', { db: -5, eq: [hp(140)], len: 0.16 })], db: 0 },
    s: { layers: [made((V, sr) => V.crack(sr, { hz: 205, body: 0.9, tone: 0.075, noise: 0.7, tail: 0.1, bright: 0.8 })), rec('brk.snare', { eq: [hp(170)] }), made((V, sr) => V.clap(sr, { hz: 1800, tail: 0.05 }), { db: -9 })], db: 0 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.024, hz: 7800 })), rec('brk.hat', { db: -3, eq: [hp(4000)] })], db: 0, pan: 0.14 },
    bk: { layers: [rec('brk.kick')], db: 0 }, bs: { layers: [rec('brk.snare')], db: 0 }, bx: { layers: [rec('brk.side')], db: -2 }, bh: { layers: [made((V, sr) => V.tick(sr, { d: 0.02, hz: 7000 })), rec('brk.hat', { db: -4, len: 0.08, eq: [hp(3500)] })], db: 0, pan: -0.2 }, bo: { layers: [made((V, sr) => V.tick(sr, { d: 0.07, hz: 6800 })), rec('brk.open', { db: -4, len: 0.25, eq: [hp(3500)] })], db: 0, pan: -0.2, choke: ['bh', 'bp', 'bo'] }, bp: { layers: [rec('brk.pedal', { eq: [hp(3000)], len: 0.08 })], db: -4, pan: -0.2 },
    br: { layers: [made((V, sr) => V.tick(sr, { d: 0.03, hz: 7600, tone: 0.3, seed: 15 })), rec('brk.ride', { db: -8, len: 0.18, eq: [hp(4000)] })], db: -3, pan: 0.25 }, bm: { layers: [rec('brk.tomM')], db: 0, pan: 0.1 }, bf: { layers: [rec('brk.tomL')], db: 0, pan: -0.1 }, c: { layers: [rec('brk.crash')], db: 0 }
  }
};

// ---- Its bands ----

const dnbDrums = {
  kick: { group: 'drums', play: 'drums', db: 0 }, snare: { group: 'drums', play: 'drums', db: -0.5, room: -14, plate: -22 }, hats: { group: 'drums', play: 'drums', db: -14, tail: 0.6 },
  break: { group: 'drums', play: 'drums', db: -7, eq: [hp(190)], comp: { thr: -20, ratio: 4, atk: 0.004, rel: 0.06, gain: 4 }, drive: 0.7, after: [hi(6000, 1.5)], room: -18, tail: 1 }, cymbal: { group: 'drums', play: 'drums', db: -8, plate: -20, tail: 3 }, fx: { group: 'music', play: 'sound', db: -7, plate: -14, tail: 8 }
};
const dnbMix = {
  groups: { drums: { comp: { thr: -10, ratio: 2.5, atk: 0.012, rel: 0.07, mix: 0.6 }, drive: 0.25 }, bass: { comp: { thr: -18, ratio: 2.5, atk: 0.015, rel: 0.1 } }, music: { eq: [hp(150), pk(350, -1.5, 0.8)] }, lead: {} },
  rooms: { plate: { secs: 2.6, damp: 5200, pre: 0.03, gain: 1, lowCut: 320 }, room: { secs: 0.4, gain: 0.8 }, echo: { back: 0.45, gain: 1, dark: 3400 }, duck: 0.3 },
  master: { eq: [pk(300, -1, 0.8), hi(8000, 2.5)] }
};

export const BANDS = [
  {
    id: 'liquid', kit: 'dnb', ...dnbMix, parts: {
      ...dnbDrums, sub: [sub({ p: { warm: 0.35 }, lv: -15, duck: 0.55, duckFor: 0.22 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.22 })],
      reese: { group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', cents: -9, pan: -0.5 }, { w: 'saw', cents: 9, pan: 0.5 }, { w: 'saw', semi: 12, cents: 4, g: 0.35 }], amp: [0.012, 1, 0.9, 0.05], lp: { f: 420, env: 0.9, a: 0.12, d: 0.5, s: 0.4, q: 0.9, poles: 4 }, drive: 0.7 }, eq: [hp(130)], lv: -26, duck: 0.5, duckFor: 0.25 },
      keys: rhodes({ lv: -18.5, plate: -13, echo: -14, duck: 0.25, duckFor: 0.3 }), pad: air(2200, { lv: -27, plate: -9, duck: 0.4, duckFor: 0.5 }),
      riff: picked('clean', { rel: 0.09, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.4 }, lv: -22, plate: -13, echo: -14 }),
      bell: { group: 'lead', play: 'chime', p: { tail: 1.1, pairs: [{ c: 1, m: 1, i: 0.5, d: 0.9, g: 1, a: 1.1 }, { c: 1, m: 3, i: 0.9, d: 0.12, g: 0.45, a: 0.5 }, { c: 2, m: 5, i: 0.5, d: 0.06, g: 0.12, a: 0.3 }] }, eq: [hp(250), pk(900, 1.5, 0.8)], lv: -19, plate: -11, echo: -10, duck: 0.12 },
      high: air(3800, { group: 'lead', up: 0, lv: -24, plate: -9, echo: -14 }),
      soft: rhodes({ group: 'lead', lv: -18.5, plate: -10, echo: -10, sway: null })
    }
  },
  {
    id: 'deep', kit: 'dnb', ...dnbMix, parts: {
      ...dnbDrums, sub: [sub({ p: { warm: 0.45 }, lv: -14.5, duck: 0.6, duckFor: 0.22 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.22 })],
      reese: { group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', cents: -14, pan: -0.7 }, { w: 'saw', cents: 13, pan: 0.7 }, { w: 'square', g: 0.4 }], amp: [0.01, 1, 0.9, 0.05], lp: { f: 560, env: 1.2, a: 0.2, d: 0.6, s: 0.4, q: 1.1, poles: 4 }, drive: 1.4 }, eq: [hp(140), pk(700, 2, 1)], lv: -19.5, duck: 0.55, duckFor: 0.25 },
      keys: { play: 'synth', p: { osc: [{ w: 'saw', uni: 5, det: 14, wide: 1 }], amp: [0.004, 0.3, 0.2, 0.2], lp: { f: 900, env: 2, a: 0.002, d: 0.16, s: 0.1, q: 0.9, poles: 4 }, hp: 200 }, lv: -20, plate: -11, echo: -12, duck: 0.3, duckFor: 0.35 }, pad: air(1700, { lv: -26, plate: -9, duck: 0.45, duckFor: 0.5 }),
      riff: picked('clean', { rel: 0.03, eq: [hp(260), pk(500, -3, 0.9), pk(2200, 2, 0.9)], chorus: { mix: 0.25 }, lv: -22.5, plate: -12, echo: -12 }),
      bell: pluck(1300, { group: 'lead', lv: -19, plate: -11, echo: -9.5, duck: 0.12, spread: 0.3 }),
      high: { group: 'lead', play: 'chime', p: { tail: 0.9, pairs: [{ c: 1, m: 1, i: 0.4, d: 0.6, g: 1, a: 0.8 }] }, eq: [hp(300)], lv: -24, plate: -9, echo: -12 },
      soft: air(2600, { group: 'lead', lv: -19.5, plate: -10, echo: -11 })
    }
  },
  {
    id: 'dawn', kit: 'dnb', ...dnbMix, parts: {
      ...dnbDrums, sub: [sub({ p: { warm: 0.4 }, lv: -15, duck: 0.55, duckFor: 0.22 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.22 })],
      reese: { group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', cents: -8, pan: -0.4 }, { w: 'saw', cents: 8, pan: 0.4 }], amp: [0.01, 1, 0.9, 0.05], lp: { f: 380, env: 0.8, a: 0.1, d: 0.5, s: 0.4, q: 0.8, poles: 4 }, drive: 0.5 }, eq: [hp(130)], lv: -23, duck: 0.5, duckFor: 0.25 },
      keys: { play: 'tape', inst: 'clean', rel: 0.25, rake: 0.012, eq: [hp(180), pk(420, -3, 0.9), pk(2500, 2, 0.9)], comp: { thr: -26, ratio: 3, atk: 0.01, rel: 0.12 }, chorus: { mix: 0.45 }, lv: -19, plate: -11, echo: -12, duck: 0.2, duckFor: 0.3 }, pad: air(3000, { lv: -25.5, plate: -9, duck: 0.4, duckFor: 0.5 }),
      riff: { play: 'tape', inst: 'piano', rel: 0.14, eq: [hp(220), pk(450, -2, 0.9)], comp: { thr: -26, ratio: 3, atk: 0.01, rel: 0.12 }, lv: -22, plate: -11, echo: -13 },
      bell: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 6, wide: 0.7 }, { w: 'saw', uni: 3, det: 11, wide: 0.9, g: 0.35 }], amp: [0.004, 0.5, 0.3, 0.3], lp: { f: 1700, env: 1.4, a: 0.002, d: 0.2, s: 0.25, q: 0.8, key: 0.3 }, hp: 240 }, lv: -18.5, plate: -11, echo: -10, duck: 0.12 },
      high: air(3600, { group: 'lead', lv: -24, plate: -9, echo: -14 }),
      soft: rhodes({ group: 'lead', lv: -18.5, plate: -10, echo: -10, sway: null })
    }
  }
];
