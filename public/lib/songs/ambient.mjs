// Ambient: no beat, only a slow clock. Chords that breathe two bars each, a figure turning over quietly, and a tune of a few long notes that comes back like a thought.

import { chain, tune, chordsOver } from './book.mjs';
import * as V from '../tones.mjs';
import { page, pair, bandsOf, bound, deep, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, made, needle, rhodes, picked, mix, grand, vibes, nylon, felt, flute, strings, fm } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  // (Every chord long enough to walk around in; most of them never quite come home.)
  loops: [
    chain('open', 'Cmaj9 Am9 Fmaj9 G6', { each: 2 }), chain('tide', 'Fmaj9 Cmaj9 Am9 Em7', { each: 2 }), chain('north', 'Fmaj7#11 G6 Am9 Em7', { each: 2 }), chain('still', 'Cmaj9 Fmaj9', { each: 4 }), chain('deep', 'Am9 Fmaj9 Cmaj9 G6', { each: 2 }), chain('halo', 'Dm9 Am9 Fmaj9 Cmaj9', { each: 2 }),
    chain('lift', 'Fmaj9 G6 Em7 Am9', { each: 2 }), chain('rest', 'Cmaj9 Em7 Fmaj9 Am9', { each: 2 }), chain('dusk', 'Am9 Em7 Fmaj9 Dm9', { each: 2 }), chain('stairs', 'Cadd9 G/B Am9 Fmaj9', { each: 2 }), chain('blue', 'Fmaj9 Em7 Dm9 Cmaj9', { each: 2 }), chain('anchor', 'Cadd9 Fmaj9/C G6/C Cadd9', { each: 2 }),
    chain('sail', 'Dm9 G6 Cmaj9 Fmaj9', { each: 2 })
  ],
  hooks: [
    { id: 'dew', a: 'E5:8 G5:8 | D5:12 -:4', turn: 'D5:8 A4:4 -:4', b: 'E5:8 A5:8 | G5:12 -:4' },
    { id: 'fog', a: '-:4 D5:4 E5:4 A5:4 | G5:12 -:4', turn: 'E5:12 -:4', b: '-:4 D5:4 E5:4 G5:4 | D5:12 -:4' },
    { id: 'glass', a: 'A5:6 G5:2 E5:8 | -:4 D5:4 E5:4 -:4', turn: '-:4 D5:4 A4:4 -:4', b: 'A5:6 G5:2 E5:4 G5:4 | D5:12 -:4' },
    { id: 'slowtide', a: 'G4:4 D5:4 E5:8 | -:4 E5:4 D5:4 -:4', turn: '-:4 E5:4 A4:4 -:4', b: 'G4:4 D5:4 G5:8 | E5:4 D5:8 -:4' },
    { id: 'lull', a: 'E5:4 D5:4 E5:4 G5:4 | A4:12 -:4', turn: 'D5:12 -:4', b: 'E5:4 D5:4 E5:4 A5:4 | G5:12 -:4' },
    { id: 'orbit', a: 'D5:6 E5:6 G5:4 | A5:8 -:8', turn: 'E5:8 -:8', b: 'D5:6 E5:6 A5:4 | G5:4 E5:8 -:4' },
    { id: 'feather', a: 'G5:4 D5:4 E5:8 | -:4 D5:4 A4:4 -:4', turn: '-:4 D5:4 G4:4 -:4', b: 'G5:4 D5:4 A5:8 | -:4 G5:4 E5:4 -:4' },
    { id: 'pier', a: '-:8 A4:4 D5:4 | E5:12 -:4', turn: 'D5:12 -:4', b: '-:8 A4:4 E5:4 | G5:8 D5:4 -:4' },
    { id: 'lamplit', a: 'E5:12 D5:4 | G5:8 E5:4 -:4', turn: 'A4:8 D5:4 -:4', b: 'E5:12 D5:4 | A5:4 G5:4 D5:4 -:4' },
    { id: 'snowline', a: 'A5:4 E5:4 D5:4 E5:4 | G5:8 -:8', turn: 'D5:8 -:8', b: 'A5:4 E5:4 D5:4 G5:4 | E5:8 D5:4 -:4' },
    { id: 'drift', a: 'D5:4 A4:4 E5:8 | D5:4 A4:4 G5:4 -:4', turn: 'D5:4 A4:4 D5:4 -:4', b: 'D5:4 A4:4 E5:4 G5:4 | A5:8 G5:4 -:4' },
    { id: 'veil', a: 'G5:16 | E5:6 D5:6 -:4', turn: 'A4:6 D5:6 -:4', b: 'G5:12 A5:4 | E5:6 D5:6 -:4' },
    { id: 'constellation', a: ['E5:4 B4:4 D5:4 G5:4 | A5:8 -:8', 'E5:4 A4:4 D5:4 G5:4 | A5:8 -:8'], turn: 'E5:4 D5:4 -:8', b: ['E5:4 B4:4 D5:4 A5:4 | G5:8 -:8', 'E5:4 A4:4 D5:4 A5:4 | G5:8 -:8'] },
    { id: 'harbour', a: 'D5:8 A4:8 | E5:12 -:4', turn: 'D5:12 -:4', b: 'D5:8 G5:8 | E5:12 -:4' },
    { id: 'moss', a: 'G5:4 E5:12 | A4:4 D5:8 -:4', turn: 'A4:4 E5:8 -:4', b: 'G5:4 E5:12 | A5:4 G5:8 -:4' },
    { id: 'echoes', a: 'E5:4 -:4 D5:4 -:4 | G5:8 -:8', turn: 'A4:8 -:8', b: 'E5:4 -:4 G5:4 -:4 | A5:8 -:8' },
    { id: 'tundra', a: 'A4:8 E5:8 | D5:6 E5:6 -:4', turn: 'G4:6 D5:6 -:4', b: 'A4:8 G5:8 | E5:6 D5:6 -:4' },
    { id: 'kelp', a: '-:4 E5:6 D5:6 | -:4 G5:6 E5:4 -:2', turn: '-:4 D5:6 A4:4 -:2', b: '-:4 E5:6 G5:6 | -:4 A5:6 E5:4 -:2' }
  ],
  breaks: [
    { id: 'underwater', loop: chain('underwater', 'Am9 Dm9 Fmaj9 G6', { each: 2 }), line: 'E5:8 C5:8 | B4:12 -:4 | A4:8 E5:8 | D5:12 -:4 | C5:8 G5:8 | E5:12 -:4 | D5:8 B4:8 | D5:12 -:4' },
    { id: 'firstlight', loop: chain('firstlight', 'Fmaj9 Em7 Am9 Cmaj9', { each: 2 }), line: 'A5:8 G5:8 | E5:12 -:4 | G5:8 D5:8 | B4:12 -:4 | C5:8 E5:8 | G5:12 -:4 | E5:8 D5:8 | G4:12 -:4' },
    { id: 'glasshouse', loop: chain('glasshouse', 'Dm9 G6 Cmaj9 Am9', { each: 2 }), line: 'F5:8 E5:8 | A4:12 -:4 | B4:8 D5:8 | G5:12 -:4 | E5:8 D5:8 | B4:12 -:4 | C5:8 E5:8 | A5:12 -:4' },
    { id: 'farlights', loop: chain('farlights', 'Cmaj9 Fmaj9 Am9 G6', { each: 2 }), line: 'G5:8 E5:8 | D5:12 -:4 | C5:8 A4:8 | E5:12 -:4 | B4:8 E5:8 | G5:12 -:4 | D5:8 B4:8 | G4:12 -:4' }
  ],
  // The figure that turns over: a hand's width of the chord, two bars to come round.
  turns: ['0...2...1...3...', '0...1...2...3...|4...3...2...1...', '0.2...3...1.....|0.2...4...3.....', '0...3.....2.....|1...2.....3.....', '0.1.2.3.....2...', '..0...2...3...1.|..0...2...4...3.', '0...2...3...2...|0...2...4...2...'],
  glints: ['............2...|................', '......3.........|..........2.....', '..............1.|....3...........', '........2.......|............3...']
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['hook', 8], ['verse', 8], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['tease', 8], ['verse', 8], ['hook', 8], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 4], ['verse', 8], ['hook', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 8]],
  [['intro', 8], ['hook', 8], ['break', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, { hook, loop, lead } = pair(B, ask, pick), { own, band } = bandsOf(BANDS, ask, pick), pace = R.int(...own.bpm), bpm = ask.bpm ?? pace, mid = pick(B.breaks);
  const form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(73 - top, 79 - top) + (ask.shift || 0);
  const P = page(R, { bpm }), H = hands(P, { R, LO: 33 - key }), turns = [pick(B.turns), pick(B.turns)], glint = pick(B.glints);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    H.dust(S);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.riff(S, c, turns[0], { v: 0.66, least: 6 }); H.pad(S, c, { v: 0.44 }); H.roots(S, c, { from: S.bars > 4 ? 4 : 2, v: 0.5 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.74); else H.riff(S, c, glint, { id: 'glint', from: S.bars - 4, up: 12, v: 0.5, least: 8 });
    } else if (S.kind === 'verse') {
      H.riff(S, c, turns[0], { v: 0.7, least: 6 }); H.pad(S, c, { v: S.more ? 0.62 : 0.54 }); H.roots(S, c, { v: 0.62 }); H.riff(S, c, glint, { id: 'glint', up: 12, v: 0.58, least: 8 });
      // (The first half of the tune again, far away.)
      if (S.more) H.sing('soft', S.at + 4, lead.filter(q => q.s < 64), 0.66);
    } else if (S.kind === 'hook') {
      H.riff(S, c, turns[S.more ? 1 : 0], { v: 0.6, least: 6 }); H.pad(S, c, { v: S.more ? 0.72 : 0.6 }); H.roots(S, c, { v: 0.7 }); H.sing('lead', S.at, lead, S.more ? 0.94 : 0.88);
      if (S.more) H.riff(S, c, glint, { id: 'glint', up: 12, v: 0.46, least: 8 });
      if (S.last) H.under('harm', S.at, lead, c, 0.7);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars);
      H.pad(S, m, { v: 0.66 }); H.roots(S, m, { v: 0.66 }); H.riff(S, m, turns[1], { v: 0.5, least: 6 }); H.sing('solo', S.at, tune(mid.line), 0.88);
    } else {
      H.pad(S, c, { v: 0.5, n: S.bars - 1 }); H.roots(S, c, { v: 0.52, n: S.bars - 1 }); H.riff(S, c, turns[0], { v: 0.6, n: S.bars - 1, least: 6 }); H.sing('soft', S.at, lead.filter(q => q.s < (S.bars > 4 ? 64 : 32)), 0.7);
      H.close(S, c, ['riff', 'pad'], { v: 0.5, long: 16, kick: false }); P.note('bass', end - 16, 16, deep(c[0].bass, 33 - key), 0.5);
    }
  });
  clear(P, ['pad', 'riff', 'glint'], ['lead', 'soft', 'harm', 'solo']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, mid: mid.id } });
}

// ---- Its kit ----

// (Nothing to hit: only the shore.)
const KITS = { shore: { ...FX, dust: { layers: [made((sr, beat) => V.surf((beat * 16) / sr, sr))], db: 0 } } };

// ---- Its bands ----

// A chord with no beginning and no end: in over a second, out over two, so each melts into the next.
const veil = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'soft', uni: 5, det: 12, wide: 1 }, { w: 'tri', semi: 12, uni: 3, det: 7, wide: 1, g: 0.3 }], amp: [1.1, 2, 0.9, 2], lp: { f, env: 0.35, a: 1.8, d: 2.5, s: 0.75, q: 0.7 }, hp: 190 }, tail: 2.2, ...more });
const halo = (more = {}) => strings({ rel: 1.4, soft: 0.8, slur: 0, eq: [hp(190), pk(420, -1.5, 0.8), lp(2800)], tail: 1.6, ...more });
const floor = (more = {}) => ({ group: 'bass', play: 'low', p: { warm: 0.35, atk: 0.22, rel: 0.9 }, eq: [lp(900)], lv: -20, tail: 1.2, ...more });
// A guitar with a foot on its volume pedal.
const swell = (more = {}) => picked('clean', { group: 'lead', rel: 0.5, soft: 0.22, vib: { hz: 4.6, cents: 8, after: 0.4 }, plate: -7, echo: -11, ...more });
const MIX = mix({ plate: { secs: 4, damp: 4400, pre: 0.035, lowCut: 280 }, echo: { back: 0.45, dark: 2600 }, duck: 0, music: { eq: [hp(100), pk(350, -1.5, 0.8)] }, eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 1.5)] }), SHORE = needle({ db: -33 });
export const BANDS = [
  {
    id: 'feltroom', bpm: [62, 72], kit: 'shore', ...MIX, parts: {
      dust: SHORE, bass: floor(), pad: [veil(1100, { lv: -24.5, plate: -10 }), halo({ lv: -26.5, plate: -9 })], riff: felt({ rel: 0.6, lv: -21, plate: -10, echo: -15 }), glint: vibes({ lv: -24.5, plate: -8, echo: -12, pan: 0.3 }),
      soft: felt({ group: 'lead', rel: 0.6, lv: -19.5, plate: -9, echo: -13 }), lead: [felt({ group: 'lead', rel: 0.6, lv: -18, plate: -9, echo: -13 }), vibes({ group: 'lead', lv: -24, plate: -8 })], harm: halo({ group: 'lead', soft: 0.3, lv: -24, plate: -8 }), solo: flute({ group: 'lead', soft: 0.12, rel: 0.4, lv: -20, plate: -8, echo: -12 })
    }
  },
  {
    id: 'aurora', bpm: [60, 70], kit: 'shore', ...MIX, parts: {
      dust: SHORE, bass: floor(), pad: [veil(1500, { lv: -23, plate: -10 }), halo({ lv: -27, plate: -9 })], riff: rhodes({ rel: 0.6, lv: -21.5, plate: -10, echo: -14 }), glint: fm({ rel: 0.8, lv: -25.5, plate: -8, echo: -12, pan: -0.3 }),
      soft: rhodes({ group: 'lead', rel: 0.6, lv: -20, plate: -9, echo: -13, sway: null }), lead: [swell({ lv: -18.5 }), rhodes({ group: 'lead', rel: 0.6, lv: -24, plate: -9, sway: null })], harm: halo({ group: 'lead', soft: 0.3, lv: -24, plate: -8 }), solo: halo({ group: 'lead', soft: 0.2, slur: 7, lv: -19.5, plate: -8 })
    }
  },
  {
    id: 'lakeside', bpm: [64, 76], kit: 'shore', ...MIX, parts: {
      dust: SHORE, bass: floor(), pad: [veil(1200, { lv: -24.5, plate: -10 }), halo({ lv: -26, plate: -9 })], riff: nylon({ rel: 0.7, lv: -20.5, plate: -11, echo: -15, pan: -0.12 }), glint: vibes({ lv: -24.5, plate: -8, echo: -12, pan: 0.3 }),
      soft: nylon({ group: 'lead', rel: 0.7, lv: -19, plate: -9, echo: -13 }), lead: [flute({ group: 'lead', soft: 0.1, rel: 0.4, lv: -19, plate: -8, echo: -12 }), felt({ group: 'lead', rel: 0.6, lv: -24, plate: -9 })], harm: felt({ group: 'lead', rel: 0.6, lv: -23, plate: -9 }), solo: felt({ group: 'lead', rel: 0.6, lv: -18.5, plate: -9, echo: -13 })
    }
  },
  {
    id: 'satellite', bpm: [66, 78], kit: 'shore', ...MIX, parts: {
      dust: SHORE, bass: floor(), pad: [veil(1300, { lv: -23.5, plate: -10 }), halo({ lv: -27, plate: -9 })], riff: vibes({ rel: 0.9, lv: -22, plate: -10, echo: -14, pan: -0.15 }), glint: grand({ rel: 0.8, lv: -24.5, plate: -8, echo: -12, pan: 0.25 }),
      soft: grand({ group: 'lead', rel: 0.6, lv: -19.5, plate: -9, echo: -13 }), lead: [grand({ group: 'lead', rel: 0.6, lv: -18, plate: -9, echo: -13 }), halo({ group: 'lead', soft: 0.25, slur: 7, lv: -25, plate: -8 })], harm: vibes({ group: 'lead', rel: 0.8, lv: -23.5, plate: -8 }), solo: swell({ lv: -18.5 })
    }
  }
];
