// Hip-hop: a real drummer's bars, a few warm chords going round, a short tune with plenty of room.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, bandOf, bound, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, made, air, rhodes, sub, body, sung, picked, drummer, mix, grand, nylon, wurli, vibes, strings, silk, flute, upright, bassGuitar, organ, chops, needle, dusty } from './rack.mjs';
import { GROOVES, FILLS } from '../grooves.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('2626', 'Am9 D13'), chain('4361', 'Fmaj9 E7#9 Am9 Gm9:.5 C13:.5'), chain('2516', 'Dm9 G13 Cmaj9 Am9'), chain('2623', 'Dm9 Am9 Dm9 E7#9'), chain('6423', 'Am9 Fmaj9 Dm9 E7#9'), chain('4323', 'Fmaj9 Em7 Dm9 Em7'),
    chain('6363', 'Am9 Em9'), chain('4466', 'Fmaj9:2 Am9:2'), chain('2266', 'Dm9:2 Am9:2'), chain('1625', 'Cmaj9 Am9 Dm9 G13'), chain('6543', 'Am9 G6 Fmaj9 Em7')
  ],
  hooks: [
    { id: 'stoop', a: '-:2 E5:2 G5:2 A5:3 -:1 G5:2 E5:2 D5:2 | E5:6 -:10', turn: ['-:2 C5:2 D5:2 E5:3 -:1 D5:2 A4:4', '-:2 B4:2 D5:2 E5:3 -:1 D5:2 B4:4'], b: ['-:2 E5:2 G5:2 A5:3 -:1 C6:2 A5:2 G5:2 | A5:6 -:10', '-:2 E5:2 G5:2 A5:3 -:1 G5:2 E5:2 D5:2 | E5:6 -:10'] },
    { id: 'corner', a: ['A5:3 G5:1 E5:4 -:2 D5:1 E5:1 G5:4 | -:4 E5:3 D5:1 C5:2 A4:4 -:2', 'A5:3 G5:1 E5:4 -:2 D5:1 E5:1 G5:4 | -:4 E5:3 D5:1 B4:2 D5:4 -:2'], turn: ['-:4 E5:3 D5:1 A4:2 D5:4 -:2', '-:4 E5:3 D5:1 B4:2 E5:4 -:2'], b: ['A5:3 G5:1 E5:4 -:2 G5:1 A5:1 C6:4 | B5:3 A5:1 G5:2 E5:4 -:6', 'A5:3 G5:1 E5:4 -:2 G5:1 A5:1 B5:4 | A5:3 G5:1 D5:2 E5:4 -:6'] },
    { id: 'park', a: 'E5:3 D5:1 C5:2 A4:4 -:2 C5:2 D5:2 | E5:3 G5:1 E5:4 -:8', turn: ['D5:3 E5:1 D5:4 -:8', 'D5:3 E5:1 B4:4 -:8'], b: ['E5:3 D5:1 C5:2 A4:4 -:2 E5:2 G5:2 | A5:3 G5:1 E5:4 -:8', 'E5:3 D5:1 C5:2 A4:4 -:2 E5:2 G5:2 | D5:3 E5:1 B4:4 -:8'] },
    { id: 'crate', a: 'G5:1 A5:1 -:2 G5:2 E5:2 -:4 D5:2 E5:2 | -:2 G5:2 E5:4 -:8', turn: ['-:2 D5:2 B4:4 -:8', '-:2 D5:2 A4:4 -:8'], b: ['G5:1 A5:1 -:2 G5:2 E5:2 -:4 G5:2 A5:2 | -:2 C6:2 A5:2 G5:4 -:6', 'G5:1 A5:1 -:2 G5:2 E5:2 -:4 G5:2 E5:2 | -:2 D5:2 E5:2 B4:4 -:6'] },
    { id: 'late', a: '-:4 A4:2 C5:2 D5:1 E5:3 D5:2 C5:2 | A4:6 -:10', turn: ['G4:6 -:10', 'B4:6 -:10', 'A4:6 -:10'], b: ['-:4 A4:2 C5:2 D5:1 E5:3 G5:2 E5:2 | D5:3 C5:1 A4:4 -:8', '-:4 A4:2 C5:2 D5:1 E5:3 G5:2 E5:2 | D5:3 E5:1 B4:4 -:8'] },
    { id: 'bench', a: 'C6:4 A5:2 G5:4 E5:2 G5:4 | A5:6 -:10', turn: ['G5:6 -:10', 'E5:6 -:10'], b: 'C6:4 A5:2 G5:4 E5:2 D5:4 | E5:6 -:10' },
    { id: 'blue', a: 'E5:3 D#5:1 D5:2 C5:2 A4:4 -:4 | -:2 C5:2 D5:1 E5:3 -:8', turn: ['-:2 C5:2 D5:1 A4:3 -:8', '-:2 B4:2 D5:1 G4:3 -:8'], b: ['E5:3 D#5:1 D5:2 C5:2 E5:2 G5:4 -:2 | A5:3 G5:1 E5:4 -:8', 'E5:3 D#5:1 D5:2 C5:2 E5:2 G5:4 -:2 | D5:3 B4:1 E5:4 -:8'] },
    { id: 'window', a: 'E5:6 -:2 D5:1 E5:1 G5:2 E5:4 | D5:6 -:10', turn: ['A4:6 -:10', 'B4:6 -:10'], b: 'E5:6 -:2 D5:1 E5:1 G5:2 A5:4 | G5:3 E5:1 D5:2 E5:4 -:6' },
    { id: 'wire', a: 'A5:2 A5:2 -:1 G5:1 A5:2 -:2 E5:2 G5:4 | -:2 E5:2 D5:4 -:8', turn: ['-:2 E5:2 B4:4 -:8', '-:2 D5:2 A4:4 -:8'], b: ['A5:2 A5:2 -:1 G5:1 A5:2 -:2 A5:2 C6:4 | -:2 G5:2 E5:4 -:8', 'A5:2 A5:2 -:1 G5:1 A5:2 -:2 A5:2 B5:4 | -:2 G5:2 E5:4 -:8', 'A5:2 A5:2 -:1 G5:1 A5:2 -:2 E5:2 G5:4 | -:2 D5:2 E5:4 -:8'] },
    { id: 'hum', a: ['A4:4 C5:4 E5:6 -:2 | D5:4 C5:2 D5:4 -:6', 'A4:4 C5:4 E5:6 -:2 | D5:4 B4:2 D5:4 -:6'], turn: ['D5:4 B4:2 G4:4 -:6', 'D5:4 C5:2 A4:4 -:6'], b: ['A4:4 C5:4 E5:6 G5:2 | A5:4 G5:2 E5:4 -:6', 'A4:4 C5:4 E5:6 G5:2 | D5:4 E5:2 B4:4 -:6'] },
    { id: 'tap', a: '-:2 A5:1 A5:1 G5:2 E5:2 -:2 G5:1 G5:1 E5:2 D5:2 | -:2 E5:2 -:2 D5:2 E5:4 -:4', turn: ['-:2 E5:2 -:2 D5:2 A4:4 -:4', '-:2 E5:2 -:2 D5:2 B4:4 -:4'], b: ['-:2 A5:1 A5:1 G5:2 E5:2 -:2 A5:1 A5:1 C6:2 A5:2 | -:2 G5:2 -:2 E5:2 G5:4 -:4', '-:2 A5:1 A5:1 G5:2 E5:2 -:2 A5:1 A5:1 G5:2 E5:2 | -:2 D5:2 -:2 D5:2 E5:4 -:4'] },
    { id: 'steps', a: ['G5:2 E5:1 G5:3 E5:2 D5:4 -:4 | -:4 A4:2 C5:2 D5:2 E5:4 -:2', 'G5:2 E5:1 G5:3 E5:2 D5:4 -:4 | -:4 A4:2 B4:2 D5:2 E5:4 -:2'], turn: ['-:4 A4:2 B4:2 D5:2 B4:4 -:2', '-:4 A4:2 C5:2 D5:2 A4:4 -:2'], b: ['G5:2 E5:1 G5:3 A5:2 G5:4 -:4 | -:4 E5:2 D5:2 C5:2 A4:4 -:2', 'G5:2 E5:1 G5:3 A5:2 G5:4 -:4 | -:4 E5:2 D5:2 D5:2 B4:4 -:2'] },
    { id: 'porch', a: 'D5:2 E5:2 -:2 A5:4 G5:2 E5:4 | -:4 D5:2 E5:2 G5:4 -:4', turn: ['-:4 D5:2 E5:2 A4:4 -:4', '-:4 D5:2 E5:2 B4:4 -:4'], b: 'D5:2 E5:2 -:2 A5:4 G5:2 A5:4 | G5:2 E5:2 -:2 D5:2 E5:4 -:4' },
    { id: 'vinyl', a: 'A4:2 E5:4 D5:2 E5:4 -:4 | A4:2 D5:4 C5:2 A4:4 -:4', turn: ['A4:2 D5:4 E5:2 G5:4 -:4', 'B4:2 D5:4 E5:2 B4:4 -:4'], b: ['A4:2 E5:4 D5:2 E5:4 G5:4 | A5:4 G5:2 E5:6 -:4', 'A4:2 E5:4 D5:2 E5:4 G5:4 | E5:4 D5:2 B4:6 -:4'] },
    { id: 'block', a: 'E5:2 -:1 D5:1 E5:2 G5:2 -:2 E5:2 D5:2 A4:2 | D5:6 -:10', turn: ['G4:6 -:10', 'A4:6 -:10', 'B4:6 -:10'], b: 'E5:2 -:1 D5:1 E5:2 G5:2 -:2 A5:2 G5:2 E5:2 | D5:3 E5:1 D5:4 -:8' },
    { id: 'subway', a: '-:4 G5:2 E5:2 A5:3 G5:1 E5:4 | -:4 D5:2 E5:2 G5:4 -:4', turn: ['-:4 D5:2 E5:2 A4:4 -:4', '-:4 E5:2 D5:2 B4:4 -:4'], b: ['-:4 G5:2 E5:2 A5:3 G5:1 C6:4 | -:4 A5:2 G5:2 E5:4 -:4', '-:4 G5:2 E5:2 A5:3 G5:1 A5:4 | -:4 E5:2 G5:2 D5:4 -:4', '-:4 G5:2 E5:2 A5:3 G5:1 B5:4 | -:4 G5:2 A5:2 E5:4 -:4'] },
    { id: 'mixtape', a: ['A5:2 G5:2 E5:2 G5:4 -:2 E5:4 | D5:2 E5:2 D5:2 A4:4 -:6', 'A5:2 G5:2 E5:2 G5:4 -:2 E5:4 | D5:2 E5:2 D5:2 E5:4 -:6'], turn: ['D5:2 E5:2 G5:2 D5:4 -:6', 'D5:2 E5:2 F#5:2 D5:4 -:6'], b: 'A5:2 G5:2 E5:2 G5:4 -:2 A5:4 | G5:2 E5:2 D5:2 E5:4 -:6' },
    { id: 'lunch', a: ['D5:3 E5:1 G5:2 E5:2 -:4 D5:2 E5:2 | A5:4 G5:2 E5:4 -:6', 'D5:3 E5:1 G5:2 E5:2 -:4 D5:2 E5:2 | G5:4 E5:2 D5:4 -:6'], turn: ['D5:4 E5:2 A4:4 -:6', 'D5:4 E5:2 D5:4 -:6'], b: ['D5:3 E5:1 G5:2 E5:2 -:4 G5:2 A5:2 | C6:4 A5:2 G5:4 -:6', 'D5:3 E5:1 G5:2 E5:2 -:4 G5:2 A5:2 | A5:4 G5:2 E5:4 -:6', 'D5:3 E5:1 G5:2 E5:2 -:4 G5:2 A5:2 | B5:4 G5:2 E5:4 -:6'] },
    { id: 'shade', a: 'A4:6 G5:4 E5:2 D5:4 | -:2 E5:2 D5:2 C5:2 D5:4 -:4', turn: ['-:2 E5:2 D5:2 C5:2 A4:4 -:4', '-:2 E5:2 D5:2 A4:2 B4:4 -:4'], b: 'A4:6 G5:4 E5:2 A5:4 | -:2 G5:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'headphones', a: 'E5:2 G5:2 -:2 E5:2 A5:2 G5:2 -:4 | E5:2 D5:2 -:2 E5:2 D5:4 -:4', turn: ['E5:2 D5:2 -:2 D5:2 A4:4 -:4', 'E5:2 D5:2 -:2 D5:2 B4:4 -:4'], b: ['E5:2 G5:2 -:2 E5:2 A5:2 G5:2 -:2 C6:2 | A5:2 G5:2 -:2 E5:2 G5:4 -:4', 'E5:2 G5:2 -:2 E5:2 A5:2 G5:2 -:2 A5:2 | E5:2 G5:2 -:2 E5:2 D5:4 -:4'] }
  ],
  // What the lead says between a verse's lines: one bar.
  licks: ['-:8 A4:2 C5:2 D5:2 E5:2', '-:6 E5:2 D5:2 C5:2 A4:4', '-:4 G5:1 A5:3 G5:2 E5:2 -:4', '-:10 D5:2 E5:4', '-:6 G5:2 E5:2 D5:2 E5:4', '-:8 D5:1 E5:3 D5:2 B4:2', '-:4 E5:2 D5:2 B4:4 -:4'],
  breaks: [
    { id: 'roof', loop: chain('4323b', 'Fmaj9 Em7 Dm9 Em7'), line: 'E5:4 -:2 C5:2 A4:4 -:4 | D5:4 -:2 B4:2 G4:4 -:4 | F4:2 A4:2 C5:4 E5:4 -:4 | D5:6 B4:6 -:4' },
    { id: 'train', loop: chain('2516b', 'Dm9 G13 Cmaj9 Am9'), line: '-:4 F5:4 E5:4 C5:4 | D5:10 -:6 | -:4 E5:4 D5:4 B4:4 | C5:10 -:6' },
    { id: 'cloud', loop: chain('6464b', 'Am9 Fmaj9'), line: 'E5:6 D5:2 C5:4 -:4 | -:2 A4:2 C5:4 G5:4 -:4 | E5:6 D5:2 C5:4 -:4 | A4:8 -:8' },
    { id: 'laundry', loop: chain('6223b', 'Am9 D9 Dm9 E7#9'), line: 'A4:3 C5:1 E5:4 -:2 D5:2 C5:4 | -:2 A4:2 C5:2 E5:6 -:4 | F5:3 E5:1 D5:4 -:2 C5:2 A4:4 | B4:6 D5:6 -:4' }
  ],
  comps: ['X-----..X-......|X-----..X---....', 'X-------------..', 'X---..X-..X-----', '..X---....X-X---', 'X-......X-X-....', 'X--X------X-----|X--X------..X---'],
  riffs: ['0...2...3.....2.', '3..2....1..2....', '..4.3.2...3.2...', '0..2.3..4..3....', '....3.2.....2.1.|....3.2...4.3...', '4.......3...2...|4.......3.5.4...'],
  bass: ['R---..R-....R-n-', 'R-....R-R---5-n-', 'R--R....R---..n-', 'R-----5-O---5-n-', 'R---..O-R...R-c-', 'R-..R-..R---7-n-'],
  bpm: [84, 95]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 4], ['hook', 8], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 8], ['verse', 8], ['hook', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['hook', 8], ['verse', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, pace = R.int(...B.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mid = pick(B.breaks), groove = GROOVES[pick(band.beats)], swing = band.swing + 0.04 * R.random();
  const form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(74 - top, 80 - top) + (ask.shift || 0);
  const P = page(R, { bpm, swing }, ask), H = hands(P, { R, LO: 33 - key }), comp = pick(B.comps), riffs = [pick(B.riffs), pick(B.riffs)], low = [pick(B.bass), pick(B.bass)], fill = S => { P.turn(S.at + S.bars - 1); H.bar(S.at + S.bars - 1, pick(FILLS.hiphop)); };
  // (The needle down: the band comes out of its own record, and goes back in.)
  P.sweep('music', [0, 1100], [form[0].bars - 1, 2600], [form[0].bars, 15000]);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.dust(S); H.chords(S, c, comp, { v: 0.75 }); H.riff(S, c, riffs[0], { v: 0.65 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.72);
      if (S.bars > 4) H.live(S, groove, { from: 4, n: 3, skip: 'ks', v: 0.8 }), H.roots(S, c, { from: 4, v: 0.6 });
      fill(S);
    } else if (S.kind === 'verse') {
      H.live(S, groove, { n: S.bars - 1 }); fill(S); H.bass(S, c, low[0], { v: 0.85 }); H.chords(S, c, comp, { v: 0.76 }); H.riff(S, c, riffs[0], { from: S.more ? 0 : 4, v: 0.62 });
      H.answer('soft', S, c, B.licks, S.more ? [1, 3, 5, 7] : [3, 7], 0.75);
      // (The floor drops out for half a bar before the last line comes round.)
      if (S.more) H.cut(['kick', 'bass'], (S.at + 4) * 16 - 8, (S.at + 4) * 16);
    } else if (S.kind === 'hook') {
      H.live(S, groove, { n: 7 }); fill(S); H.bass(S, c, low[1], { v: 0.92 }); H.chords(S, c, comp, { v: 0.85 }); H.riff(S, c, riffs[1], { v: 0.55 }); H.sing('lead', S.at, lead, 0.93);
      if (S.more) H.pad(S, c, { v: 0.55 });
      if (S.last) H.under('harm', S.at, lead, c, 0.68);
      P.ride(['riff'], S, -3); P.hit('cymbal', S.at * 16, 'c', 0.55);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.chords(S, m, 'X---------------', { v: 0.75 }); H.pad(S, m, { v: 0.55 }); H.roots(S, m, { from: 2, v: 0.65 });
      for (let b = 0; b < S.bars; b += 4) H.sing('soft', S.at + b, line, 0.8);
      H.live(S, groove, { from: 4, n: 3, skip: 'ks', v: 0.75 }); fill(S);
    } else {
      H.live(S, groove, { n: S.bars - 2 }); H.bass(S, c, low[0], { v: 0.8, n: S.bars - 2 }); H.chords(S, c, comp, { v: 0.76, n: S.bars - 1 }); H.riff(S, c, riffs[0], { v: 0.6, n: S.bars - 1 });
      H.close(S, c, ['chords'], { bass: 10 });
      P.sweep('music', [S.at, 15000], [S.at + S.bars - 1, 1500], [S.at + S.bars, 1100]);
    }
  });
  clear(P, ['pad', 'chords'], ['lead', 'soft', 'harm']);
  return bound(P, band, KITS, key, form, bars, { swing, info: { hook: hook.id, loop: loop.id, mid: mid.id } });
}

// ---- Its kits ----

const KITS = {
  // An old record's drums: a wide soft kick, a snare with some box in it, hats without their top.
  dusty: {
    ...FX, dust: dusty(),
    k: { layers: [rec('brk.kick', { eq: [lp(5000)] }), made((V, sr) => V.thump(sr, { top: 125, end: 53, fall: 0.03, hold: 0.04, len: 0.1, click: 0.08, drive: 0.8 }), { db: -2 })], db: 0 },
    s: { layers: [rec('brk.snare', { eq: [hp(150), pk(210, 2.5, 1), hi(7000, -2)] }), made((V, sr) => V.clap(sr, { hz: 1100, tail: 0.06 }), { db: -12 })], db: 0 },
    x: { layers: [rec('brk.side')], db: -1 }, h: { layers: [rec('brk.hat', { len: 0.09, eq: [hp(3000), hi(9000, -3)] })], db: 0, pan: 0.16 }, o: { layers: [rec('brk.open', { len: 0.3, eq: [hp(3000), hi(9000, -3)] })], db: 0, pan: 0.16, choke: ['h', 'p', 'o'] }, p: { layers: [rec('brk.pedal', { len: 0.08, eq: [hp(2500)] })], db: -5, pan: 0.16 },
    r: { layers: [rec('brk.ride', { len: 0.6 })], db: -4, pan: -0.2 }, b: { layers: [rec('brk.ride', { len: 0.6 })], db: -4, pan: -0.2 }, c: { layers: [rec('brk.crash')], db: -2 }, d: { layers: [rec('brk.crash')], db: -2 }, t: { layers: [rec('brk.tomM', { semi: 3 })], db: 0, pan: 0.2 }, m: { layers: [rec('brk.tomM')], db: 0, pan: 0.05 }, f: { layers: [rec('brk.tomL')], db: 0, pan: -0.15 }
  },
  // A drum machine's weight under a drummer's hands.
  heavy: {
    ...FX, dust: dusty(),
    k: { layers: [made((V, sr) => V.thump(sr, { top: 165, end: 47, fall: 0.026, hold: 0.055, len: 0.14, click: 0.3, drive: 1.3 })), rec('brk.kick', { db: -6, eq: [hp(200)], len: 0.12 })], db: 0 },
    s: { layers: [rec('punk.snare', { len: 0.2, eq: [hp(170), hi(8000, -2)] }), made((V, sr) => V.clap(sr, { hz: 1350, tail: 0.09 }), { db: -4 })], db: 0 },
    x: { layers: [rec('punk.side')], db: -1 }, h: { layers: [made((V, sr) => V.tick(sr, { d: 0.018, hz: 7400, tone: 0.3 })), rec('brk.hat', { db: -2, len: 0.06, eq: [hp(4000)] })], db: 0, pan: 0.16 }, o: { layers: [rec('brk.open', { len: 0.25, eq: [hp(4000)] })], db: 0, pan: 0.16, choke: ['h', 'p', 'o'] }, p: { layers: [rec('brk.pedal', { len: 0.06, eq: [hp(3000)] })], db: -6, pan: 0.16 },
    r: { layers: [rec('brk.ride', { len: 0.5 })], db: -5, pan: -0.2 }, b: { layers: [rec('brk.ride', { len: 0.5 })], db: -5, pan: -0.2 }, c: { layers: [rec('brk.crash')], db: -2 }, d: { layers: [rec('brk.crash')], db: -2 }, t: { layers: [rec('punk.tomH')], db: 0, pan: 0.2 }, m: { layers: [rec('punk.tomM')], db: 0, pan: 0.05 }, f: { layers: [rec('punk.tomL')], db: 0, pan: -0.15 }
  }
};

// ---- Its bands ----

const DUSTY = { ...drummer({ snare: -1, hats: -13, cymbal: -14 }, -15) }, MIX = mix({ drums: { comp: { thr: -14, ratio: 3, atk: 0.014, rel: 0.1, mix: 0.7 }, drive: 0.35 }, plate: { secs: 1.5, damp: 4200 }, echo: { back: 0.32, dark: 2800 }, duck: 0.2, eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 1.5)] });
export const BANDS = [
  {
    id: 'rhodes', kit: 'dusty', beats: ['nod', 'ghost'], swing: 0.19, ...MIX, parts: {
      ...DUSTY, dust: needle(), bass: upright(), chords: rhodes({ lv: -17.5, plate: -17, duck: 0.2, duckFor: 0.4, eq: [hp(140), pk(320, -3.5, 0.8), pk(1900, 3, 0.8), hi(6000, 1)] }), riff: picked('clean', { rel: 0.05, eq: [hp(240), pk(480, -3, 0.9), pk(2400, 2, 0.9), lp(6000)], lv: -23.5, pan: 0.3, plate: -16, echo: -17 }),
      pad: air(1700, { lv: -28.5, plate: -10 }), soft: vibes({ group: 'lead', lv: -20.5, plate: -13, echo: -15 }), lead: vibes({ group: 'lead', lv: -22.5, plate: -13, echo: -15 }), harm: rhodes({ group: 'lead', lv: -22, plate: -13, echo: -16, sway: null })
    }
  },
  {
    id: 'piano', kit: 'heavy', beats: ['crisp', 'nod'], swing: 0.15, ...MIX, parts: {
      ...DUSTY, dust: needle(), bass: bassGuitar({ lv: -21.5 }), chords: grand({ rel: 0.16, eq: [hp(170), pk(380, -2.5, 0.8), pk(1800, 2, 0.8), lp(6500)], wow: [0.6, 5], lv: -20, plate: -17, duck: 0.2, duckFor: 0.4 }), riff: chops({ up: 0, lv: -23.5, echo: -18, pan: 0.32 }),
      pad: silk({ lv: -26, plate: -12 }), soft: flute({ group: 'lead', lv: -20.5, plate: -12, echo: -15 }), lead: flute({ group: 'lead', lv: -19, plate: -13, echo: -15 }), harm: strings({ group: 'lead', lv: -23.5, plate: -12 })
    }
  },
  {
    id: 'wurli', kit: 'dusty', beats: ['rolling', 'nod'], swing: 0.17, ...MIX, parts: {
      ...DUSTY, dust: needle(), bass: upright(), chords: wurli({ lv: -18, plate: -17, duck: 0.2, duckFor: 0.4 }), riff: vibes({ lv: -24, pan: -0.25, plate: -14, echo: -16 }), pad: air(1900, { lv: -28.5, plate: -10 }),
      soft: nylon({ group: 'lead', lv: -20, plate: -14, echo: -16 }), lead: nylon({ group: 'lead', lv: -17, plate: -14, echo: -16, vib: { hz: 5, cents: 8, after: 0.25 } }), harm: wurli({ group: 'lead', lv: -22.5, plate: -13, echo: -16, sway: null })
    }
  },
  {
    // The west coast: an organ, a synth bass, a round line over them.
    id: 'coast', kit: 'heavy', beats: ['rolling', 'crisp'], swing: 0.13, ...MIX, parts: {
      ...DUSTY, dust: needle(), bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.6, sync: true }], amp: [0.004, 0.4, 0.65, 0.04], lp: { f: 260, env: 1.6, a: 0.002, d: 0.16, s: 0.3, q: 1, poles: 4, vel: 0.6, key: 0.5 }, drive: 0.4 }, eq: [hp(70), pk(800, 2)], lv: -20.5, duck: 0.25, duckFor: 0.25 }, sub({ lv: -17, duck: 0.35, duckFor: 0.25 }), body({ duck: 0.3, duckFor: 0.25 })],
      chords: rhodes({ lv: -18, plate: -17, duck: 0.2, duckFor: 0.4, eq: [hp(140), pk(320, -3.5, 0.8), pk(1900, 3, 0.8), hi(6000, 1)] }), riff: organ([[-12, 0.4], [0, 1], [7, 0.35], [12, 0.5]], { lv: -25, chorus: { mix: 0.45, ms: 1.6, hz: 1.1 }, pan: -0.2, plate: -15, echo: -16, eq: [hp(220)] }), pad: silk({ lv: -26.5, plate: -12 }),
      soft: rhodes({ group: 'lead', lv: -20, plate: -13, echo: -15, sway: null }), lead: [picked('clean', { group: 'lead', rel: 0.16, lv: -23, plate: -14, echo: -15 }), sung({ lv: -20.5, plate: -14, echo: -14 }, { osc: [{ w: 'soft', uni: 3, det: 7, wide: 0.5 }, { w: 'tri', semi: 12, g: 0.3 }], amp: [0.012, 0.5, 0.8, 0.09], lp: { f: 2600, env: 0.4, a: 0.01, d: 0.3, s: 0.7, q: 0.7 }, vib: { hz: 5.2, cents: 8, after: 0.25 } })], harm: air(2600, { group: 'lead', lv: -24, plate: -10 })
    }
  }
];
