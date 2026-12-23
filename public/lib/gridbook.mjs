// What 樂器 writes for you (🎲, a groove's chip, an empty grid), out of the
// songbook: a beat as one of the genre's songs plays it, and a tune, a bass
// line or chords from its pages, put on the grid's steps and the key's rows.
// No DOM.
//
//   GROOVE_STYLES                          the genres with a beat of their own
//   beatOf(style, seed, bars)              -> a drums clip; its `kit` ('house/<band>') is whose drums it's played on (lib/make.mjs gridKit)
//   tuneOf(key, inst, seed, bars, style)   -> a notes clip in the key
//   kitFor(style)                          the kit of a beat that has none of its own yet
//   paceOf(style)                          how fast that groove goes, BPM

import { STYLE_ORDER, makeRng } from '../engine.mjs';
import { SONGS, factsOf, tempoOf, writeSong } from './writer.mjs';
import { chordsOver, fits } from './songs/book.mjs';
import { minorOf } from './songs/page.mjs';
import { CHORDAL, INSTRUMENT_ROLE, OCTAVE, STEPS, emptyDrums, emptyNotes, scaleRows } from './synth.mjs';

// (氛圍 has no drums.)
export const GROOVE_STYLES = STYLE_ORDER.filter(s => s !== 'ambient');
export const kitFor = style => `${style}/${SONGS[style].BANDS[0].id}`;
export const paceOf = style => { const [lo, hi] = tempoOf(SONGS[style] ? style : 'kpop'); return Math.round((lo + hi) / 2); };

// ---- Beats ----

// A kit's sounds (lib/songs/) as the grid's lanes: the ones every kit shares, then what each genre calls its own.
const LANE = {
  k: 'kick', s: 'snare', x: 'rim', h: 'hat', p: 'hat', o: 'open', z: 'shaker', r: 'ride', b: 'ride', t: 'tom', m: 'tom', f: 'tom',
  bk: 'kick', bs: 'snare', bx: 'rim', bh: 'hat', bp: 'hat', bo: 'open', br: 'ride', bm: 'tom', bf: 'tom'
};
const OWN = {
  kpop: { s: 'clap', p: 'rim' }, house: { s: 'clap', p: 'rim', q: 'conga' }, trap: { s: 'clap', p: 'rim', q: 'snap' }, dembow: { p: 'bongo', q: 'conga' },
  citypop: { q: 'tamb' }, synthwave: { p: 'clap' }, bossa: { t: 'conga', m: 'conga', f: 'conga' }, chinese: { q: 'perc' }
};
export const laneOf = (style, sound) => OWN[style]?.[sound] || LANE[sound] || null;
const FULL = new Set(['verse', 'hook', 'drop', 'groove', 'riff', 'theme', 'head', 'solo']);
export function beatOf(style, seed = 1, bars = 1) {
  if (!GROOVE_STYLES.includes(style)) style = 'kpop';
  const song = writeSong({ seed, style }), clip = { ...emptyDrums(bars), kit: `${style}/${song.band}` };
  const drums = song.parts.filter(p => p.play === 'drums').flatMap(p => p.notes.map(q => ({ s: Math.round(q.t * 4), v: q.v, lane: laneOf(style, q.s) }))).filter(q => q.lane);
  // The verse's bars or the hook's, whichever the seed says of those with a whole beat in them (a crash on the first is left out).
  const from = song.sections.filter(S => FULL.has(S.kind) && S.bars >= bars).map(S => S.at * STEPS), within = at => drums.filter(q => q.s >= at && q.s < at + bars * STEPS);
  const full = Math.max(...from.map(at => within(at).length)), at = makeRng(seed).choice(from.filter(a => within(a).length > full * 0.6)), hits = within(at);
  for (const lane of new Set(hits.map(q => q.lane))) {
    const mine = hits.filter(q => q.lane === lane), top = Math.max(...mine.map(q => q.v));
    // (A ghost of a stroke, too light for the grid's softest, is left out.)
    for (const { s, v } of mine) { const g = (v / top) ** 1.45; if (g > 0.2 && clip.steps[lane][s - at] !== 1) clip.steps[lane][s - at] = g > 0.72 ? 1 : 3; }
  }
  for (let b = 0; b < bars; b++) if (clip.steps.kick[b * STEPS]) clip.steps.kick[b * STEPS] = 2;
  // An 808's long notes are the bass's, on a lane of their own at the first one's pitch.
  if (style === 'trap') {
    const low = song.parts.find(p => p.group === 'bass')?.notes.map(q => ({ s: Math.round(q.t * 4), m: q.m })).filter(q => q.s >= at && q.s < at + bars * STEPS) || [];
    for (const q of low) clip.steps.sub[q.s - at] = 1;
    if (low.length) clip.pitch = Math.max(24, Math.min(48, low[0].m));
  }
  // (Off sixteenths late by the song's own swing; 爵士搖擺 its off eighths.)
  if (song.shuffle) clip.shuffle = (song.shuffle - 0.5) * 4;
  else clip.swing = song.swing || 0;
  return clip;
}

// ---- Tunes ----

// The bars of a genre's hooks that lie on the grid as they are: eight rows, whole steps, over a loop in the same mode.
const pages = new Map();
function tunesOf(style, minor, bars) {
  const key = `${style}${minor}${bars}`;
  if (pages.has(key)) return pages.get(key);
  const { hooks, loops } = SONGS[style].BOOK, low = minor ? 9 : 0, rows = new Set(scaleRows(low, minor, 60, 8).map((m, _, all) => m - all[0])), out = [];
  for (const hook of hooks) {
    const notes = loops.filter(l => minorOf(l) === minor).map(l => fits(hook, l)).find(Boolean);
    if (!notes) continue;
    for (const from of bars === 4 ? [0] : [0, 4]) {
      const mine = notes.filter(q => q.s >= from * STEPS && q.s < (from + bars) * STEPS).map(q => ({ ...q, s: q.s - from * STEPS }));
      if (mine.length < 3 * bars || mine.length > 9 * bars || mine.some(q => !Number.isInteger(q.s))) continue;
      const least = Math.min(...mine.map(q => q.m)), shift = 12 * Math.floor((least - low) / 12);
      if (mine.every(q => rows.has(q.m - shift - low))) out.push(mine.map(q => ({ step: q.s, up: q.m - shift - low, len: Math.max(1, Math.min(bars * STEPS - q.s, Math.round(q.n))) })));
    }
  }
  pages.set(key, out);
  return out;
}
export function tuneOf({ tonic = 9, minor = true } = {}, inst = 'keys', seed = 1, bars = 1, style = 'kpop') {
  const rng = makeRng(seed), rows = scaleRows(tonic, minor, OCTAVE[inst] ?? 60, 8), clip = emptyNotes(inst, bars, { tonic, minor }), own = SONGS[style] ? style : 'kpop';
  const put = (step, up, len, more = {}) => clip.notes.push({ step, midi: rows[0] + up, len, ...more });
  if (INSTRUMENT_ROLE[inst] === 'bass') {
    // A song's own bass line under its hook, its roots brought into the grid's octave.
    const inMode = Array.from({ length: 60 }, (_, k) => (seed + k * 7919) >>> 0).find(s => factsOf({ seed: s, style: own }).minor === minor) ?? seed, song = writeSong({ seed: inMode, style: own });
    const part = song.parts.find(p => p.group === 'bass'), low = song.key + (minor ? 9 : 0), up = m => { const d = (((m - low) % 12) + 12) % 12; return d; };
    const from = song.sections.filter(S => FULL.has(S.kind) && S.bars >= bars).map(S => S.at * STEPS), at = from.find(a => part?.notes.some(q => q.t * 4 >= a && q.t * 4 < a + STEPS)) ?? 0;
    const notes = (part?.notes || []).map(q => ({ s: Math.round(q.t * 4), m: q.m, n: Math.max(1, Math.round(q.d * 4)) })).filter(q => q.s >= at && q.s < at + bars * STEPS), scale = new Set(rows.map(m => m - rows[0]));
    let last = null;
    for (const q of notes) {
      let d = up(q.m);
      if (!scale.has(d)) continue;
      // (A jump of an octave stays one, where the grid has it: the root at the top.)
      if (d === 0 && last !== null && q.m - last >= 12) d = 12;
      put(q.s - at, d, Math.min(q.n, bars * STEPS - (q.s - at)));
      last = q.m;
    }
    if (clip.notes.length) return clip;
  }
  if (CHORDAL.has(inst)) {
    // One of its chord loops, a chord to a bar (two to a bar where the grid is shorter than the loop).
    const scale = new Set(rows.map(m => m - rows[0])), base = minor ? 9 : 0, up = c => (((c.bass - base) % 12) + 12) % 12, each = bars === 4 ? 1 : 0.5;
    const on = SONGS[own].BOOK.loops.filter(l => minorOf(l) === minor && chordsOver(l, 4).every(c => scale.has(up(c)))), loop = on.length && rng.choice(on);
    if (loop) {
      for (const c of chordsOver(loop, bars / each)) if (c.s * each < bars * STEPS && Number.isInteger(c.s * each)) put(c.s * each, up(c), Math.max(1, Math.round(c.n * each)), { chord: true });
      return clip;
    }
  }
  // (The genre's own where it has enough that fit; else any written one.)
  const mine = tunesOf(own, minor, bars);
  for (const q of rng.choice(mine.length >= 8 ? mine : STYLE_ORDER.flatMap(s => tunesOf(s, minor, bars)))) put(q.step, q.up, q.len);
  return clip;
}
