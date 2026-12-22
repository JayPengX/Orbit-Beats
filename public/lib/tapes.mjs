// The recordings the bands play (samples/v3/, listed in lib/recordings.mjs,
// both made by scripts/recordings.mjs): which one a note or a hit is played
// from, which ones a song needs, and those in hand. The page fetches a song's
// and hands them to the worker that makes it (lib/sampleload.mjs). What isn't
// in hand (offline before a genre was ever heard, the tests) is stood in for:
// the nearest note of the same instrument, else a sound the band makes itself
// (lib/band.mjs), so a song never has a hole in it. No DOM.
//
//   an id: 'bass/36-3-1' (instrument / note - level - take), 'punk/kick-5-1' (kit / drum - level - take), 'tr808/hh'
//   a recording in hand: { x } one side, or { L, R } a drum's two: 32 kHz, 16-bit or floats

import { NOTES, HITS } from './recordings.mjs';

const inHand = new Map();
export const useTapes = list => { for (const [id, x] of Object.entries(list || {})) if (x) inHand.set(id, x); return inHand.size; };
export const dropTapes = ids => { for (const id of ids || [...inHand.keys()]) inHand.delete(id); return inHand.size; };

// Where a recording is: this folder's own, or a drum machine or hand drum the app had already.
export const tapeUrl = (base, id) => `${base}samples/${id.includes('-') ? 'v3' : 'drums'}/${id}.m4a`;
// (A kit's drums are recorded in stereo, everything else on one side.)
export const isStereo = id => id.includes('-') && Boolean(HITS[id.split('/')[0]]);

// ---- Which recording ----

// A note's: the nearest note recorded, at the level its loudness asks for, the takes in turn.
// (The level is only the colour: how loud it sounds is `v`, one curve for the whole instrument.)
export function noteOf(inst, m, v, k, notes = NOTES) {
  const q = notes[inst];
  if (!q) throw new Error(`no recordings of ${inst}`);
  const at = (q.at ||= Object.keys(q.notes).map(Number));
  let near = at[0];
  for (const a of at) if (Math.abs(a - m) < Math.abs(near - m)) near = a;
  // (A note's levels as text, softest first: how many takes each has, '0' one no song plays, '.' one never recorded.)
  const takes = q.notes[near], has = [...takes].flatMap((c, i) => (c === '.' ? [] : [i])), asked = has[Math.min(has.length - 1, Math.floor(v * 0.999 * has.length))];
  const level = +takes[asked] ? asked : has.filter(i => +takes[i]).sort((a, b) => Math.abs(a - asked) - Math.abs(b - asked) || b - a)[0];
  return { id: `${inst}/${near}-${level + 1}-${(k % +takes[level]) + 1}`, near, level, ratio: 2 ** ((m - near) / 12) };
}
// A drum's takes at a loudness: its hardest, middle or softest. `rec` 'kit.drum' -> their ids
export function hitsAt(rec, v, hits = HITS) {
  const [kit, name] = rec.split('.'), all = hits[kit]?.[name];
  if (!all) throw new Error(`no recording ${rec}`);
  if (all === 1) return [`${kit}/${name}`];
  const lv = Object.keys(all).map(Number).sort((a, b) => a - b), at = lv[[0, Math.floor(lv.length / 2), lv.length - 1][tierOf(v)]];
  return Array.from({ length: all[at] }, (_, i) => `${kit}/${name}-${at}-${i + 1}`);
}
export const tierOf = v => (v >= 0.72 ? 2 : v >= 0.4 ? 1 : 0);
// A strum's strings, in the order the pick meets them. -> [{ inst, m, k }]
export function stringsOf(part, q, i) {
  const ms = q.ms || [...(part.add || []).map(k => q.m + k), q.m].filter(m => m >= 40), order = q.up ? [...ms].reverse() : ms;
  return order.map((m, s) => ({ inst: (q.mute ? 'mute' : 'gtr') + part.side, m, k: i * 3 + s + (part.side === 'L' ? 0 : 1) }));
}

// ---- What a song needs ----

// Every recording a score plays: each(id, the beat it starts on, how many seconds of it are heard).
export function plays(score, each, { notes = NOTES, hits = HITS } = {}) {
  const beat = 60 / score.bpm, note = (inst, m, v, k, t, secs) => { const r = noteOf(inst, m, v, k, notes); each(r.id, t, secs * r.ratio); };
  for (const part of score.parts) {
    const turn = {};
    part.notes.forEach((q, i) => {
      if (part.play === 'tape') note(part.inst, q.m, q.v, i, q.t, q.d * beat + (part.rel ?? 0.12) + (part.slur ? part.skip ?? 0.09 : 0));
      else if (part.play === 'guitar') for (const s of stringsOf(part, q, i)) note(s.inst, s.m, q.v, s.k, q.t, q.d * beat + 0.03);
      else if (part.play === 'drums' || part.play === 'sound') {
        const k = (turn[q.s] = (turn[q.s] ?? -1) + 1);
        for (const l of score.kit[q.s].layers) {
          if (l.rec) { const ids = hitsAt(l.rec, q.v, hits); each(ids[k % ids.length], q.t, Infinity); }
          if (l.of) each(hitsAt(l.of, 1, hits)[0], q.t, Infinity);
        }
      }
    });
  }
}
// The recordings it needs from beat `from` to beat `until`, those heard first first. -> [id]
// (A little to either side: what still rings from before it, and what its master hears coming.)
export function needsOf(score, until = Infinity, from = 0) {
  const first = new Map();
  plays(score, (id, t) => { if (t >= from - 8 && t < until + 0.2 && !(first.get(id) <= t)) first.set(id, t); });
  return [...first].sort((a, b) => a[1] - b[1]).map(([id]) => id);
}

// ---- Those in hand ----

// A bowed recording's end made one with its start once it's decoded: what a coder leaves of the two differs by a hair,
// and would tick each time round. (Floats or 16-bit, changed in place.)
export function seamed(id, x) {
  const [inst, rest] = id.split('/'), loop = NOTES[inst]?.loop?.[parseInt(rest)];
  if (!loop) return x;
  const [a, b] = loop, n = 256;
  for (let i = 1; i <= n; i++) x[b - n - 1 + i] += (x[a - n - 1 + i] - x[b - n - 1 + i]) * (i / n);
  for (let i = b; i < x.length && i - b + a < b; i++) x[i] = x[i - b + a];
  return x;
}

// What a note is played from now: its own recording, or the nearest of its instrument in hand (a fifth away at most).
// -> { x, ratio, loop, g } | null
export function tapeFor(inst, m, v, k) {
  const { gain, loop } = NOTES[inst];
  let { id, near, level } = noteOf(inst, m, v, k), q = inHand.get(id);
  if (!q) {
    let best = 8;
    for (const [other, x] of inHand) {
      if (!other.startsWith(`${inst}/`)) continue;
      const [at, l] = other.slice(inst.length + 1).split('-').map(Number), far = Math.abs(at - m) + Math.abs(l - 1 - level) * 0.1;
      if (Math.abs(at - m) <= 7 && far < best) (best = far), (near = at), (level = l - 1), (q = x);
    }
    if (!q) return null;
  }
  return { x: q.x, ratio: 2 ** ((m - near) / 12), loop: loop?.[near] || null, g: (gain[level] * v ** 1.2) / (q.x instanceof Int16Array ? 32768 : 1) };
}
// A drum's recording as floats of its own, to be shaped by its kit: { L, R } | null
const floats = x => (x instanceof Int16Array ? Float32Array.from(x, v => v / 32768) : x.slice());
export function hitFor(id) {
  const q = inHand.get(id);
  if (!q) return null;
  const L = floats(q.L || q.x);
  return { L, R: q.R ? floats(q.R) : L.slice() };
}
