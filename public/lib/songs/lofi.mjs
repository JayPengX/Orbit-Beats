// Lo-fi: slow and swung, jazz chords on an old piano, a double bass, a few notes over them, all a little worn.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, bandOf, bound, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, made, air, rhodes, sub, picked, drummer, mix, nylon, wurli, felt, vibes, upright, needle, dusty } from './rack.mjs';
import { GROOVES, FILLS } from '../grooves.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('2516', 'Dm9 G13 Cmaj9 Am9'), chain('4321', 'Fmaj9 Em7 Dm9 Cmaj9'), chain('4361', 'Fmaj9 E7b13 Am9 Gm9:.5 C13:.5'), chain('1625', 'Cmaj9 Am9 Dm9 G13'), chain('4436', 'Fmaj9 Fm6 Em7 Am9'), chain('4343', 'Fmaj9 Em7'),
    chain('6251', 'Am9 Dm9 G13 Cmaj9'), chain('1416', 'Cmaj9 Fmaj9 Cmaj9 Am9'), chain('2511', 'Dm9 G13 Cmaj9 Cmaj9'), chain('4632', 'Fmaj9 Am9 Em7 Dm9'), chain('6262', 'Am9 D9')
  ],
  hooks: [
    { id: 'tea', a: 'E5:6 G5:4 D5:6 | -:4 E5:4 A4:4 -:4', turn: ['-:4 B4:4 G4:4 -:4', '-:4 C5:4 A4:4 -:4'], b: ['E5:6 G5:4 A5:6 | -:4 G5:4 E5:4 -:4', 'E5:6 G5:4 A5:6 | -:4 B4:4 D5:4 -:4'] },
    { id: 'drizzle', a: '-:4 A5:2 G5:4 E5:6 | D5:6 E5:2 -:8', turn: ['A4:6 C5:2 -:8', 'B4:6 D5:2 -:8'], b: ['-:4 A5:2 G5:4 E5:6 | D5:6 C5:2 A4:2 -:6', '-:4 A5:2 G5:4 E5:6 | D5:6 B4:2 G4:2 -:6'] },
    { id: 'lamp', a: 'G5:4 E5:2 D5:4 E5:2 -:4 | A4:4 E5:2 D5:4 -:6', turn: 'A4:4 D5:2 E5:4 -:6', b: ['G5:4 E5:2 D5:4 E5:2 G5:4 | A5:4 G5:2 E5:4 -:6', 'G5:4 E5:2 D5:4 E5:2 G5:4 | D5:4 E5:2 B4:4 -:6'] },
    { id: 'page', a: '-:2 E5:2 D5:2 E5:2 G5:4 -:4 | -:2 E5:2 D5:2 A4:6 -:4', turn: ['-:2 E5:2 D5:2 B4:6 -:4', '-:2 E5:2 D5:2 A4:6 -:4'], b: '-:2 E5:2 D5:2 E5:2 A5:4 G5:4 | E5:6 D5:4 -:6' },
    { id: 'blanket', a: 'A4:2 C5:2 E5:8 -:4 | A4:2 D5:2 E5:6 -:6', turn: ['G4:2 B4:2 D5:6 -:6', 'A4:2 C5:2 D5:6 -:6'], b: ['A4:2 C5:2 E5:4 G5:4 A5:4 | G5:6 E5:4 -:6', 'A4:2 C5:2 E5:4 G5:4 A5:4 | D5:6 B4:4 -:6'] },
    { id: 'cat', a: 'E5:3 D5:1 E5:2 A4:4 -:6 | D5:3 C5:1 D5:2 A4:4 -:6', turn: ['D5:3 E5:1 D5:2 G4:4 -:6', 'D5:3 C5:1 D5:2 E5:4 -:6'], b: ['E5:3 D5:1 E5:2 G5:4 E5:2 A5:4 | G5:3 E5:1 D5:2 E5:4 -:6', 'E5:3 D5:1 E5:2 G5:4 E5:2 A5:4 | D5:3 E5:1 D5:2 B4:4 -:6'] },
    { id: 'steam', a: 'G5:6 -:2 E5:2 G5:2 A5:4 | E5:6 -:10', turn: 'D5:6 -:10', b: ['G5:6 -:2 E5:2 G5:2 A5:4 | G5:4 E5:4 D5:4 -:4', 'G5:6 -:2 E5:2 G5:2 A5:4 | E5:4 D5:4 B4:4 -:4'] },
    { id: 'walk', a: 'E5:2 G5:2 E5:2 D5:4 -:6 | A4:2 E5:2 D5:2 A4:4 -:6', turn: ['A4:2 D5:2 E5:2 G5:4 -:6', 'G4:2 D5:2 E5:2 B4:4 -:6'], b: ['E5:2 G5:2 E5:2 D5:4 E5:2 G5:4 | A5:4 G5:2 E5:4 -:6', 'E5:2 G5:2 E5:2 D5:4 E5:2 G5:4 | D5:4 B4:2 E5:4 -:6'] },
    { id: 'pillow', a: 'A5:4 G5:4 E5:4 -:4 | D5:4 E5:6 -:6', turn: ['D5:4 A4:6 -:6', 'D5:4 B4:6 -:6'], b: 'A5:4 G5:4 E5:4 D5:4 | E5:10 -:6' },
    { id: 'note', a: '-:6 E5:2 G5:4 E5:4 | -:6 D5:2 E5:4 A4:4', turn: ['-:6 D5:2 E5:4 D5:4', '-:6 D5:2 E5:4 B4:4'], b: ['-:6 E5:2 G5:4 A5:4 | -:2 G5:2 E5:4 D5:4 -:4', '-:6 E5:2 G5:4 A5:4 | -:2 G5:2 D5:4 B4:4 -:4'] },
    { id: 'kettle', a: 'E5:4 -:2 E5:2 D5:4 A4:4 | -:2 D5:2 E5:4 -:8', turn: ['-:2 D5:2 A4:4 -:8', '-:2 D5:2 B4:4 -:8'], b: ['E5:4 -:2 E5:2 G5:4 A5:4 | -:2 G5:2 E5:4 D5:2 -:6', 'E5:4 -:2 E5:2 G5:4 A5:4 | -:2 G5:2 D5:4 B4:2 -:6'] },
    { id: 'amber', a: ['E5:4 G5:2 A5:4 G5:2 E5:4 | D5:4 E5:2 G#4:6 -:4', 'E5:4 G5:2 A5:4 G5:2 E5:4 | D5:4 C5:2 G#4:6 -:4', 'E5:4 G5:2 A5:4 G5:2 E5:4 | D5:6 A4:6 -:4'], turn: 'D5:6 -:2 E5:4 -:4', b: 'E5:4 G5:2 A5:4 C6:2 A5:4 | G5:6 -:2 E5:4 -:4' },
    { id: 'violet', a: ['C5:4 E5:2 G5:6 -:4 | G#4:4 C5:2 D5:6 -:4', 'B4:4 E5:2 G5:6 -:4 | A4:4 C5:2 D5:6 -:4', 'B4:4 E5:2 G5:6 -:4 | G4:4 B4:2 D5:6 -:4'], turn: ['A4:4 C5:2 -:2 E5:4 -:4', 'G4:4 B4:2 -:2 E5:4 -:4'], b: ['C5:4 E5:2 G5:4 A5:2 G5:4 | D5:4 C5:2 -:2 E5:4 -:4', 'B4:4 E5:2 G5:4 A5:2 G5:4 | D5:4 B4:2 -:2 E5:4 -:4'] },
    { id: 'moth', a: 'C5:2 E5:2 G5:4 A5:2 G5:4 -:2 | E5:6 D5:4 -:6', turn: ['A4:6 D5:4 -:6', 'B4:6 D5:4 -:6'], b: ['C5:2 E5:2 G5:4 A5:2 C6:4 -:2 | A5:4 G5:2 E5:4 -:6', 'C5:2 E5:2 G5:4 A5:2 G5:4 -:2 | D5:4 E5:2 B4:4 -:6'] },
    { id: 'pencil', a: ['D5:2 E5:2 G5:2 E5:4 -:2 D5:4 | E5:4 G4:2 A4:4 -:6', 'D5:2 E5:2 G5:2 E5:4 -:2 D5:4 | D5:4 C5:2 D5:4 -:6'], turn: ['D5:4 E5:2 G4:4 -:6', 'D5:4 E5:2 A4:4 -:6'], b: ['D5:2 E5:2 G5:2 E5:4 -:2 A5:4 | G5:4 E5:2 D5:4 -:6', 'D5:2 E5:2 G5:2 E5:4 -:2 A5:4 | A5:4 E5:2 D5:4 -:6'] },
    { id: 'window', a: 'G5:4 A5:2 E5:4 -:6 | D5:4 E5:2 A4:4 -:6', turn: 'D5:4 E5:2 D5:4 -:6', b: ['G5:4 A5:2 E5:4 -:2 G5:4 | A5:4 G5:2 E5:4 -:6', 'G5:4 A5:2 E5:4 -:2 G5:4 | E5:4 G5:2 D5:4 -:6'] },
    { id: 'sweater', a: '-:4 D5:4 E5:4 G5:4 | E5:4 D5:4 -:8', turn: ['D5:4 A4:4 -:8', 'D5:4 G4:4 -:8'], b: ['-:4 D5:4 E5:4 A5:4 | G5:4 E5:4 -:8', '-:4 D5:4 E5:4 A5:4 | A5:4 E5:4 -:8'] },
    { id: 'bookmark', a: 'E5:2 D5:4 A4:2 D5:4 -:4 | E5:2 D5:4 G4:2 A4:4 -:4', turn: ['E5:2 D5:4 A4:2 G4:4 -:4', 'E5:2 D5:4 G4:2 A4:4 -:4'], b: ['E5:2 D5:4 E5:2 G5:4 A5:4 | G5:2 E5:4 D5:2 E5:4 -:4', 'E5:2 D5:4 E5:2 G5:4 A5:4 | E5:2 G5:4 E5:2 D5:4 -:4'] },
    { id: 'bus', a: 'A5:6 E5:6 D5:4 | E5:8 -:8', turn: ['A4:8 -:8', 'D5:8 -:8'], b: ['A5:6 E5:6 G5:4 | A5:4 G5:4 E5:4 -:4', 'A5:6 E5:6 G5:4 | A5:4 E5:4 D5:4 -:4'] },
    { id: 'rain', a: '-:2 G5:4 E5:2 D5:6 -:2 | -:2 E5:4 D5:2 A4:4 -:4', turn: ['-:2 E5:4 D5:2 G4:4 -:4', '-:2 E5:4 D5:2 A4:4 -:4'], b: '-:2 G5:4 E5:2 D5:4 E5:4 | -:2 A5:4 G5:2 E5:4 -:4' }
  ],
  licks: ['-:8 A4:2 D5:2 E5:4', '-:6 E5:2 D5:4 A4:4', '-:4 G5:2 E5:4 D5:2 -:4', '-:8 G5:2 E5:4 -:2', '-:4 E5:2 D5:2 B4:4 -:4', '-:10 D5:2 E5:4', '-:6 A4:2 E5:4 D5:4', '-:4 A5:2 G5:2 E5:4 -:4'],
  breaks: [
    { id: 'attic', loop: chain('4321b', 'Fmaj9 Em7 Dm9 Cmaj9'), line: 'A4:4 C5:4 E5:8 | D5:4 B4:4 G4:4 -:4 | F4:4 A4:4 E5:8 | D5:10 -:6' },
    { id: 'pond', loop: chain('2516b', 'Dm9 G13 Cmaj9 Am9'), line: '-:4 F5:4 E5:4 A4:4 | B4:10 -:6 | -:4 E5:4 D5:4 G4:4 | C5:10 -:6' },
    { id: 'snow', loop: chain('4436b', 'Fmaj9 Fm6 Em7 Am9'), line: 'C5:6 A4:6 -:4 | C5:6 G#4:6 -:4 | B4:6 G4:6 -:4 | E5:10 -:6' },
    { id: 'ferry', loop: chain('6251b', 'Am9 Dm9 G13 Cmaj9'), line: 'E5:4 G5:4 B4:8 | A4:4 C5:4 F5:4 -:4 | E5:4 D5:4 B4:8 | G4:10 -:6' }
  ],
  comps: ['X---------..X---', 'X-----..X-------', 'X-------------..', '..X-------X-----', 'X---..X---------', 'X-------X---X---|X--------------.'],
  riffs: ['....2...3...4...', '0...3...2.......', '4...3.......2...', '....3.2.........|....4.3.2.......', '........4.3.2...', '0.2.3...........|........4.3.2...'],
  bass: ['R-----..5---R-n-', 'R-------R---..n-', 'R---..R-O---5---', 'R-----R-..5---n-', 'R-------5-----c-', 'R---..3-5---..n-'],
  bpm: [70, 84]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 4], ['hook', 8], ['verse', 8], ['hook', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 4], ['verse', 8], ['hook', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['tease', 8], ['hook', 8], ['verse', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['verse', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, pace = R.int(...B.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mid = pick(B.breaks), groove = GROOVES[pick(band.beats)], swing = 0.2 + 0.06 * R.random();
  const form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(73 - top, 79 - top) + (ask.shift || 0);
  const P = page(R, { bpm, swing }, ask), H = hands(P, { R, LO: 36 - key }), comps = [pick(B.comps), pick(B.comps)], riff = pick(B.riffs), low = [pick(B.bass), pick(B.bass)], fill = S => { P.turn(S.at + S.bars - 1); H.bar(S.at + S.bars - 1, pick(FILLS.hiphop), { v: 0.8 }); };
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.dust(S); H.chords(S, c, comps[0], { v: 0.72, gap: 0 }); if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.7); else H.riff(S, c, riff, { v: 0.55 });
      H.bar(S.at + S.bars - 1, groove[3], { from: 8, v: 0.8 });
    } else if (S.kind === 'verse') {
      H.live(S, groove, { n: S.bars - 1, v: 0.92 }); if (S.more) fill(S); else H.bar(S.at + S.bars - 1, groove[3], { v: 0.92 });
      H.bass(S, c, low[0], { v: 0.82 }); H.chords(S, c, comps[0], { v: 0.74, gap: 0 }); H.riff(S, c, riff, { v: 0.52, from: S.more ? 0 : 4 }); H.answer('soft', S, c, B.licks, S.more ? [1, 3, 5] : [3, 7], 0.7);
    } else if (S.kind === 'hook') {
      H.live(S, groove, { n: S.bars - 1 }); fill(S); H.bass(S, c, low[1], { v: 0.88 }); H.chords(S, c, comps[1], { v: 0.8, gap: 0 }); H.sing('lead', S.at, lead, 0.9);
      if (S.more) H.pad(S, c, { v: 0.5 }), H.riff(S, c, riff, { v: 0.42 });
      if (S.last) H.under('harm', S.at, lead, c, 0.62, { after: 64 });
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.chords(S, m, 'X---------------', { v: 0.72, gap: 0 }); H.pad(S, m, { v: 0.5 }); H.roots(S, m, { from: 4, v: 0.65 });
      for (let b = 0; b < S.bars; b += 4) H.sing('soft', S.at + b, line, 0.78);
      H.live(S, groove, { from: 4, n: 3, skip: 'ks', v: 0.7 }); H.bar(S.at + S.bars - 1, groove[3], { from: 8, v: 0.8 });
    } else {
      H.live(S, groove, { n: S.bars - 2, v: 0.85 }); H.bass(S, c, low[0], { v: 0.76, n: S.bars - 1 }); H.chords(S, c, comps[0], { v: 0.7, n: S.bars - 1, gap: 0 }); H.sing('soft', S.at, lead.filter(q => q.s < 32), 0.62);
      H.close(S, c, ['chords'], { v: 0.66, bass: 8, kick: false });
    }
  });
  clear(P, ['pad'], ['lead', 'soft', 'harm']);
  return bound(P, band, KITS, key, form, bars, { swing, info: { hook: hook.id, loop: loop.id, mid: mid.id } });
}

// ---- Its kits ----

const KITS = {
  // A small drum set in the next room.
  worn: {
    ...FX, dust: dusty({ pops: 6 }),
    k: { layers: [rec('brk.kick', { eq: [lp(3200)] }), made((V, sr) => V.thump(sr, { top: 110, end: 50, fall: 0.034, hold: 0.04, len: 0.11, click: 0.04, drive: 0.6 }), { db: -2 })], db: 0 },
    s: { layers: [rec('brk.snare', { semi: -1, eq: [hp(140), pk(200, 2, 1), lp(6500)] }), rec('brk.side', { db: -7, eq: [lp(6000)] })], db: 0 },
    x: { layers: [rec('brk.side', { eq: [lp(6500)] })], db: 0 }, h: { layers: [rec('brk.hat', { len: 0.08, eq: [hp(2500), lp(8500)] })], db: 0, pan: 0.18 }, o: { layers: [rec('brk.open', { len: 0.28, eq: [hp(2500), lp(8500)] })], db: -1, pan: 0.18, choke: ['h', 'p', 'o'] }, p: { layers: [rec('brk.pedal', { len: 0.08, eq: [hp(2000), lp(8000)] })], db: -5, pan: 0.18 },
    r: { layers: [rec('brk.ride', { len: 0.5, eq: [lp(8000)] })], db: -6, pan: -0.2 }, b: { layers: [rec('brk.ride', { len: 0.5, eq: [lp(8000)] })], db: -6, pan: -0.2 }, c: { layers: [rec('brk.crash', { eq: [lp(8000)] })], db: -5 }, d: { layers: [rec('brk.crash', { eq: [lp(8000)] })], db: -5 }, t: { layers: [rec('brk.tomM', { semi: 3 })], db: -1, pan: 0.2 }, m: { layers: [rec('brk.tomM')], db: -1, pan: 0.05 }, f: { layers: [rec('brk.tomL')], db: -1, pan: -0.15 }
  }
};

// ---- Its bands ----

const DRUMS = drummer({ kick: -1, snare: -4, hats: -16, cymbal: -18 }, -14), MIX = mix({
  drums: { comp: { thr: -16, ratio: 3, atk: 0.016, rel: 0.12, mix: 0.7 }, drive: 0.35, eq: [lp(9500)] }, bass: { eq: [lp(2800)] }, music: { eq: [hp(120), pk(400, -1.5, 0.8), hi(7000, -2)], wow: [0.45, 7] }, lead: { wow: [0.45, 5] },
  plate: { secs: 1.6, damp: 3600 }, echo: { back: 0.3, dark: 2400 }, duck: 0.2, eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 0.5)]
});
export const BANDS = [
  {
    id: 'rhodes', kit: 'worn', beats: ['lazy', 'slouch'], ...MIX, parts: {
      ...DRUMS, dust: needle(), bass: upright(), chords: rhodes({ lv: -17.5, plate: -17, eq: [hp(140), pk(320, -3.5, 0.8), pk(1900, 3, 0.8)] }), riff: vibes({ lv: -25, plate: -14, echo: -16, pan: -0.25 }), pad: air(1500, { lv: -29, plate: -10 }),
      soft: picked('clean', { group: 'lead', lv: -21, plate: -15, echo: -16 }), lead: picked('clean', { group: 'lead', rel: 0.16, lv: -23, plate: -15, echo: -16, vib: { hz: 5, cents: 7, after: 0.3 } }), harm: rhodes({ group: 'lead', lv: -22.5, plate: -14, sway: null })
    }
  },
  {
    id: 'felt', kit: 'worn', beats: ['lazy', 'nod'], ...MIX, parts: {
      ...DRUMS, dust: needle(), bass: upright(), chords: felt({ lv: -18, plate: -17 }), riff: picked('clean', { rel: 0.06, lv: -25, plate: -15, echo: -17, pan: 0.3 }), pad: air(1500, { lv: -28.5, plate: -10 }),
      soft: vibes({ group: 'lead', lv: -21.5, plate: -14, echo: -15 }), lead: vibes({ group: 'lead', lv: -18.5, plate: -14, echo: -15 }), harm: felt({ group: 'lead', lv: -23, plate: -14 })
    }
  },
  {
    id: 'wurli', kit: 'worn', beats: ['slouch', 'ghost'], ...MIX, parts: {
      ...DRUMS, dust: needle(), bass: [{ group: 'bass', play: 'tape', inst: 'bass', rel: 0.08, eq: [hp(90), pk(800, 1.5, 0.9), lp(2600)], comp: { thr: -24, ratio: 3.5, atk: 0.01, rel: 0.12 }, lv: -19.5 }, sub({ p: { warm: 0.3 }, eq: [lp(600)], lv: -19 })], chords: wurli({ lv: -18, plate: -17 }), riff: felt({ lv: -25, plate: -14, echo: -16, pan: 0.25 }), pad: air(1500, { lv: -29, plate: -10 }),
      soft: nylon({ group: 'lead', lv: -20.5, plate: -14, echo: -16 }), lead: nylon({ group: 'lead', lv: -17, plate: -14, echo: -16, vib: { hz: 5, cents: 7, after: 0.3 } }), harm: wurli({ group: 'lead', lv: -23, plate: -14, sway: null })
    }
  },
  {
    id: 'nylon', kit: 'worn', beats: ['nod', 'lazy'], ...MIX, parts: {
      ...DRUMS, dust: needle(), bass: upright(), chords: nylon({ rake: 0.016, lv: -18, plate: -16, pan: -0.12 }), riff: rhodes({ lv: -25, plate: -14, echo: -16, pan: 0.2 }), pad: air(1600, { lv: -28.5, plate: -10 }),
      soft: felt({ group: 'lead', lv: -20.5, plate: -13, echo: -15 }), lead: [felt({ group: 'lead', lv: -22, plate: -13, echo: -15 }), vibes({ group: 'lead', lv: -27, plate: -13, echo: -15 })], harm: vibes({ group: 'lead', lv: -24, plate: -13 })
    }
  }
];
