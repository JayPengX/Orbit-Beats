// A song, written: a seed and a genre in, a score out (lib/band.mjs plays
// it). It chooses among whole parts written by hand (lib/songbook.mjs) and
// lays them out as a song; it never makes up a note. No DOM.
//
//   writeSong({ seed, style }) -> score
//
// The one rule on notes is `fits`: a tune's long notes, and those on a beat,
// belong to the chord under them, or that tune isn't played over that loop.

import { makeRng } from '../engine.mjs';
import { KPOP, PUNK, DNB, tune, tonesOf } from './songbook.mjs';
import { GROOVES, FILLS, hitsOf } from './grooves.mjs';
import { BANDS, KITS } from './bands.mjs';

// ---- Reading the book ----

// A loop's chords over some bars: [{ …chord, s, n }], s and n in sixteenths.
export function chordsOver(loop, bars) {
  const out = [];
  for (let s = 0; s < bars * 16; ) for (const c of loop.chords) { if (s >= bars * 16) break; const n = Math.min(c.bars * 16, bars * 16 - s); out.push({ ...c, ...tonesOf(c.name), s, n }); s += n; }
  return out;
}
const under = (chords, s) => chords.find(c => s >= c.s && s < c.s + c.n);
// A hook's eight bars, A A' A B, with one of its written endings each time there is a choice.
function hookNotes(a, turn, b) {
  const A = tune(a), T = tune(turn), E = tune(b), put = (x, off) => x.map(q => ({ ...q, s: q.s + off }));
  return [...put(A, 0), ...put(A.filter(q => q.s < 16), 32), ...put(T, 48), ...put(A, 64), ...put(E, 96)];
}
// Where a tune leaves its chords: held or on a beat and not a note of them, or a half step over one.
export function strays(notes, chords) {
  return notes.filter(q => {
    const c = under(chords, q.s % (chords.at(-1).s + chords.at(-1).n)), pc = q.m % 12;
    if (c.tone.has(pc) || c.soft.has(pc)) return false;
    return q.s % 4 === 0 || q.n >= 4 || (q.n >= 3 && c.tone.has((pc + 11) % 12));
  });
}
// A hook as it goes over a loop, the first of its endings that sits: its notes, or null.
export function fits(hook, loop) {
  const chords = chordsOver(loop, 8), all = x => (Array.isArray(x) ? x : [x]);
  for (const a of all(hook.a)) for (const t of all(hook.turn)) for (const b of all(hook.b)) { const notes = hookNotes(a, t, b); if (!strays(notes, chords).length) return notes; }
  return null;
}
// A pattern's marks over some bars, round and round: f(s, mark, how long it lasts to the next mark or rest).
function marks(pattern, bars, f) {
  const p = pattern.replaceAll('|', ''), n = p.length, all = bars * 16;
  for (let s = 0; s < all; s++) {
    const c = p[s % n];
    if (c === '-' && !HATS.has(f.kind) || c === '.') continue;
    let e = s + 1;
    while (e < all && p[e % n] === '-') e++;
    f(s, c, e - s);
  }
}
const HATS = new Set(['hits']);
// A drum's line: X x o - are how hard; every mark is a hit.
const HARD = { X: 0.95, x: 0.72, o: 0.5, '-': 0.3 };
const hits = f => Object.assign(f, { kind: 'hits' });

// ---- The page being written on ----

function page(R, { bpm, swing = 0 }) {
  const parts = new Map(), kicks = [], rides = {};
  // (One swing for everyone: the off sixteenths late by the same share, drums, bass, chords and tune alike.)
  const at = s => { const k = Math.floor(s), f = s - k; return (k + (k & 1 ? swing : 0) + f) / 4; };
  return {
    parts, kicks, rides, at, bpm,
    ms: x => (x * bpm) / 60000,   // milliseconds as beats
    // A note: `s` and `n` in sixteenths, `v` 0 to 1; a small unevenness of touch, the same for the same seed.
    note(id, s, n, m, v, more = {}) { const q = { t: at(s), d: Math.max(0.02, at(s + n) - at(s) - (more.gap ?? 0)), m, v: Math.min(1, v * (0.96 + 0.08 * R.random())), ...more }; delete q.gap; list(id).push(q); return q; },
    hit(id, s, sound, v, more = {}) { list(id).push({ t: at(s) + (more.ms ? (more.ms * bpm) / 60000 : 0), s: sound, v: Math.min(1, v), ...more }); if (sound === 'k' && v > 0.6) kicks.push(at(s)); },
    // The mixer's hand: some parts up or down (dB) for a whole section.
    ride(ids, S, db) { for (const id of ids) (rides[id] ||= [])[S.i] = db; },
    strum(id, s, n, ms, v, more = {}) { list(id).push({ t: at(s), d: at(s + n) - at(s), ms, v, ...more }); },
    list
  };
  function list(id) { if (!parts.has(id)) parts.set(id, []); return parts.get(id); }
}
// A root's bass note, between lo and lo + 11.
const deep = (pc, lo) => lo + ((((pc - lo) % 12) + 12) % 12);
// The step of the key just under a note: how a bass walks into the next chord.
const SCALE = new Set([0, 2, 4, 5, 7, 9, 11]);
const stepUnder = (m, key) => { for (let q = m - 1; ; q--) if (SCALE.has((((q - key) % 12) + 12) % 12)) return q; };
// A second voice under a tune: the nearest note of the chord a third to a sixth below.
function below(m, c) { for (let d = 3; d <= 9; d++) if (c.tone.has((((m - d) % 12) + 12) % 12)) return m - d; return m - 12; }

// A chord leaves out what rubs with the tune over it: a note a half step, or that and some octaves, under one the tune holds.
function clear(P, chords, tunes) {
  const over = tunes.flatMap(id => P.parts.get(id) || []).filter(q => q.d > 0.4), rubs = q => over.some(t => Math.min(t.t + t.d, q.t + q.d) - Math.max(t.t, q.t) > 0.2 && (((t.m - q.m) % 12) + 12) % 12 === 1);
  for (const id of chords) if (P.parts.has(id)) P.parts.set(id, P.parts.get(id).filter(q => !rubs(q)));
}

// (`bpm`, `key`, `band`, `hook`, `loop`: asked for, in place of the song's own: a remix, or a check.)
export function writeSong({ seed, style, ...ask }) {
  const R = makeRng(seed ^ 0x2f6e2b1), w = { kpop, punk, dnb }[style];
  if (!w) throw new Error(`no songs written for ${style}`);
  const score = w(R, ask);
  score.style = style; score.seed = seed;
  return score;
}
const bandOf = (style, ask, pick) => { const own = pick(BANDS[style]); return BANDS[style].find(b => b.id === ask.band) || own; };
// A hook and a loop it sits on: the seed's own, or the ones asked for.
function pair(B, ask, pick) {
  const own = pick(B.hooks), hook = B.hooks.find(h => h.id === ask.hook) || own, on = B.loops.filter(l => fits(hook, l)), first = pick(on), loop = on.find(l => l.id === ask.loop) || first;
  return { hook, loop, lead: fits(hook, loop) };
}
// Parts and their instruments together, the notes moved to the song's key.
function bound(P, band, key, sections, bars, more) {
  const parts = [], hand = id => P.rides[id] && { vol: sections.flatMap(S => { const d = P.rides[id][S.i] || 0; return [[S.at * 4, d], [(S.at + S.bars) * 4 - 0.05, d]]; }) };
  for (const [id, notes] of P.parts) {
    const base = id.replace(/\d+$/, ''), spec = band.parts[id] || band.parts[base];
    if (!spec) throw new Error(`${band.id} has nobody for ${id}`);
    for (const one of Array.isArray(spec) ? spec : [spec]) {
      const move = one.play === 'drums' || one.play === 'sound' ? null : key + (one.up || 0);
      parts.push({ id, ...one, ...hand(id), notes: move === null ? notes : notes.map(q => ({ ...q, ...(q.m != null ? { m: q.m + move } : { ms: q.ms.map(m => m + move) }) })) });
    }
  }
  return { bpm: P.bpm, beats: bars * 4, key, sections, parts, kicks: P.kicks, kit: { ...KITS[band.kit], ...(band.sounds || {}) }, groups: band.groups, rooms: band.rooms, master: band.master, band: band.id, ...more };
}
// The song's form as sections with where they start.
const laid = form => { let at = 0; return form.map(([kind, bars, how = {}], i) => { const s = { kind, bars, at, i, ...how }; at += bars; return s; }); };

// ---- K-pop ----

const KPOP_FORMS = [
  [['intro', 4], ['verse', 8], ['verse', 8, { more: true }], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { half: true }], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['bridge', 8], ['hook', 8, { thin: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['tease', 8], ['verse', 8], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['bridge', 8], ['pre', 4], ['hook', 8, { more: true, last: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 8], ['verse', 8], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { half: true }], ['verse', 8, { more: true }], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['bridge', 8], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
function kpop(R, ask) {
  const pick = R.choice, B = KPOP, kind = pick(['four', 'four', 'step', 'club']), beat = B.beats[kind], bpm = ask.bpm ?? R.int(...beat.bpm);
  const { hook, loop, lead } = pair(B, ask, pick), pre = pick(B.pres), bridge = pick(B.bridges);
  // (The verse on the hook's chords, or on others that share its feel.)
  const verseLoop = R.random() < 0.45 ? loop : pick(B.loops), band = bandOf('kpop', ask, pick), top = Math.max(...lead.map(q => q.m)), key = ask.key ?? R.int(77 - top, 83 - top);
  const P = page(R, { bpm, swing: beat.swing }), form = laid(pick(KPOP_FORMS)), riffs = [pick(B.riffs), pick(B.riffs)], comp = pick(B.comps), low = [pick(B.bass[kind]), pick(B.bass[kind])], lift = R.random() < 0.35 ? pick([1, 2]) : 0;
  const bars = form.at(-1).at + form.at(-1).bars, LO = 28 - key;   // (the bass's lowest E, in the key it is written in)

  const drums = (S, pat, from, n, skip = []) => { for (const [d, line] of Object.entries(pat)) if (!skip.includes(d)) marks(line, n, hits((s, c) => P.hit({ k: 'kick', s: 'snare', h: 'hats', o: 'hats', z: 'shake', p: 'perc' }[d], (S.at + from) * 16 + s, d, HARD[c] * (0.93 + 0.07 * R.random())))); };
  const bass = (S, chords, pattern, from, n, v = 0.85) => marks(pattern, n, (s, c, len) => {
    const q = under(chords, from * 16 + s), next = under(chords, (from * 16 + s + 16 - (s % 16)) % (S.bars * 16)) || q, root = deep(q.bass, LO), m = c === 'O' ? root + 12 : c === '5' ? (root - 5 >= LO ? root - 5 : root + 7) : c === 'n' ? stepUnder(deep(next.bass, LO) + (deep(next.bass, LO) - root < -6 ? 12 : 0), 0) : root;
    P.note('bass', (S.at + from) * 16 + s, len, m, v * (s % 16 === 0 ? 1 : 0.9), { gap: 0.02 });
  });
  const riff = (S, chords, pattern, from, n, v, id = 'riff') => marks(pattern, n, (s, c) => { const q = under(chords, from * 16 + s), k = +c; P.note(id, (S.at + from) * 16 + s, 2, k < 4 ? q.notes[k] : q.notes[k - 4] + 12, v * (s % 4 ? 0.88 : 1)); });
  const pad = (S, chords, from, to, v, id = 'pad') => { for (const c of chords) if (c.s >= from * 16 && c.s < to * 16) for (const m of c.notes) P.note(id, S.at * 16 + c.s, Math.min(c.n, to * 16 - c.s), m, v); };
  const stabs = (S, chords, pattern, n, v, id = 'chords') => marks(pattern, n, (s, c, len) => { const q = under(chords, s); for (const m of q.notes) P.note(id, S.at * 16 + s, Math.min(len, q.s + q.n - s), m, v * (s % 16 === 0 ? 1 : 0.9), { gap: 0.015 }); });
  const tuneAt = (id, bar, notes, v, up = 0) => { for (const q of notes) P.note(id, bar * 16 + q.s, q.n, q.m + up, v * (q.s % 8 === 0 ? 1 : 0.93), { gap: 0.01 }); };
  const fill = (S, n = 1) => { const b = (S.at + S.bars - n) * 16; [['....X.......X.xX', '..............x.'], ['....X...x.x.xxXX', ''], ['....X.....x.X.x.', '......x.......x.'], ['....X..x..x.X.XX', '']][Math.floor(R.random() * 4)].forEach((line, i) => marks(line || '................', 1, hits((s, c) => P.hit(i ? 'hats' : 'snare', b + s, i ? 'o' : 's', HARD[c] * 0.9)))); };
  const cut = (id, from, to) => { const l = P.parts.get(id); if (l) for (let i = l.length - 1; i >= 0; i--) { if (l[i].t >= from / 4 - 0.01 && l[i].t < to / 4 - 0.01) l.splice(i, 1); else if (l[i].d && l[i].t < from / 4 && l[i].t + l[i].d > from / 4) l[i].d = from / 4 - l[i].t; } };
  const into = S => { P.hit('fx', S.at * 16, 'crash', 0.8); };

  form.forEach((S, i) => {
    const next = form[i + 1], up = S.last ? lift : 0, start = P.parts, before = new Map([...start].map(([k, v]) => [k, v.length]));
    if (S.kind === 'intro' || S.kind === 'tease') {
      const c = chordsOver(loop, S.bars);
      riff(S, c, riffs[0], 0, S.bars, 0.75);
      pad(S, c, 0, S.bars, 0.55);
      if (S.kind === 'tease') tuneAt('soft', S.at, lead, 0.7), marks('..x...x...x...x.', 4, hits((s, m) => P.hit('hats', (S.at + 4) * 16 + s, 'h', HARD[m] * 0.8)));
      else if (S.bars > 4) tuneAt('soft', S.at + 4, lead.filter(q => q.s < 32 || (q.s >= 48 && q.s < 64)), 0.65);
      P.hit('fx', (S.at + S.bars) * 16, 'suck', 0.8);
    } else if (S.kind === 'verse') {
      const c = chordsOver(S.half ? loop : verseLoop, S.bars), pat = S.half ? beat.half : S.more ? beat.verseMore : beat.verse;
      drums(S, pat, 0, S.bars - 1); drums(S, pat, S.bars - 1, 1, ['s']); fill(S);
      bass(S, c, low[S.half ? 1 : 0], 0, S.bars, 0.8);
      riff(S, c, riffs[S.half ? 1 : 0], 0, S.bars, S.more ? 0.8 : 0.72, S.half ? 'soft2' : 'riff');
      if (S.more || S.half) pad(S, c, 0, S.bars, 0.5);
      // (An answer at the end of each four bars, where a singer would breathe: the hook's own first bar, low and quiet, if it sits.)
      if (S.more) for (const b of [3, 7]) for (const from of [0, 16, 48]) { const lick = lead.filter(q => q.s >= from && q.s < from + 16).map(q => ({ ...q, s: q.s - from })); if (!strays(lick.map(q => ({ ...q, s: q.s + b * 16 })), c).length) { tuneAt('soft', S.at + b, lick, 0.6, -12); break; } }
      if (form[i - 1]?.kind !== 'verse') into(S);
    } else if (S.kind === 'pre') {
      const c = chordsOver(pre.loop, S.bars), line = tune(pre.line), calm = S.bars === 8 ? 4 : 0;
      pad(S, c, 0, S.bars, 0.62);
      riff(S, c, riffs[0], 0, S.bars, 0.7);
      for (const q of c) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.75, { gap: 0.03 });
      for (let b = 0; b < S.bars; b += 4) tuneAt('soft', S.at + b, line, b ? 0.85 : 0.72);
      if (calm) marks('....X.......X...', calm, hits((s, m) => P.hit('snare', S.at * 16 + s, 's', HARD[m] * 0.8))), marks('x-o-x-o-x-o-x-o-', calm, hits((s, m) => P.hit('shake', S.at * 16 + s, 'z', HARD[m])));
      // The build: hits twice as close every so often, louder, then a beat of nothing.
      const b0 = (S.at + S.bars - 4) * 16;
      for (let s = 0; s < 60; s += s < 32 ? 4 : s < 48 ? 2 : 1) P.hit('snare', b0 + s, 's', 0.35 + 0.5 * (s / 60)), s < 48 && s % 4 === 0 && P.hit('kick', b0 + s, 'k', 0.8);
      P.hit('fx', (S.at + S.bars) * 16 - 64, 'rise', 0.9);
      const stop = (S.at + S.bars) * 16 - 4;
      for (const id of ['pad', 'riff', 'bass', 'soft', 'kick', 'shake']) cut(id, stop, stop + 4);
    } else if (S.kind === 'hook') {
      const c = chordsOver(loop, S.bars);
      if (S.thin) {
        pad(S, c, 0, 8, 0.6); riff(S, c, riffs[1], 0, 8, 0.7, 'soft2'); tuneAt('lead', S.at, lead, 0.82);
        marks('....X.......X...', 7, hits((s, m) => P.hit('snare', S.at * 16 + s, 's', HARD[m] * 0.75))); P.hit('fx', (S.at + 4) * 16, 'rise', 0.8);
        for (let s = 0; s < 16; s += s < 8 ? 2 : 1) P.hit('snare', (S.at + 7) * 16 + s, 's', 0.4 + 0.4 * (s / 16));
        for (const q of c) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.7, { gap: 0.03 });
      } else {
        drums(S, beat.hook, 0, 7); drums(S, beat.hook, 7, 1, ['s', 'o']); fill(S);
        bass(S, c, low[1], 0, 8, 0.95);
        stabs(S, c, comp, 8, 0.85);
        riff(S, c, riffs[1], 0, 8, 0.6);
        if (S.more) pad(S, c, 0, 8, 0.6);
        tuneAt('lead', S.at, lead, 0.95);
        // (The second time round it has company: a voice under it, and over the last phrase an octave.)
        if (S.more) tuneAt('harm', S.at, lead.filter(q => q.s >= (S.last ? 0 : 32)).map(q => ({ ...q, m: below(q.m, under(c, q.s)) })), 0.7);
        into(S); P.hit('fx', S.at * 16, 'boom', 0.8);
        // (The tune is what a hook is for: the figure and the chords step back under it.)
        P.ride(['riff'], S, -4); P.ride(['chords'], S, -1);
      }
    } else if (S.kind === 'bridge') {
      const c = chordsOver(bridge.loop, S.bars), line = tune(bridge.line);
      pad(S, c, 0, S.bars, 0.6); pad(S, c, 0, S.bars, 0.62, 'soft2');
      for (let b = 0; b < S.bars; b += 4) tuneAt('soft', S.at + b, line, 0.8);
      for (const q of c) if (q.s >= 64) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, LO), 0.65, { gap: 0.03 });
      marks('....x.......x...', S.bars - 4, hits((s, m) => P.hit('perc', (S.at + 4) * 16 + s, 'p', HARD[m])));
      into(S); P.hit('fx', (S.at + S.bars) * 16 - 32, 'rise2', 0.7);
      if (next?.kind === 'hook' && !next.thin) for (const id of ['pad', 'soft2', 'bass', 'soft', 'perc']) cut(id, (S.at + S.bars) * 16 - 4, (S.at + S.bars) * 16);
    } else {
      const c = chordsOver(loop, S.bars);
      riff(S, c, riffs[0], 0, S.bars, 0.72); pad(S, c, 0, S.bars, 0.55);
      tuneAt('soft', S.at, lead.filter(q => q.s < 32), 0.7);
      if (S.bars > 4) drums(S, beat.verse, 0, S.bars - 4, ['s']);
      into(S);
      // (Home: the key's own chord, left to ring.)
      const end = (S.at + S.bars) * 16; for (const id of ['riff', 'pad', 'soft']) cut(id, end - 16, end);
      for (const m of [52, 55, 59, 62, 67]) P.note('riff', end - 16, 26, m, 0.8), P.note('pad', end - 16, 26, m, 0.55);
      P.note('bass', end - 16, 22, deep(0, LO), 0.8);
    }
    if (up) for (const [id, l] of P.parts) for (const q of l.slice(before.get(id) || 0)) if (q.m != null) q.m += up;
  });
  clear(P, ['pad', 'chords', 'soft2'], ['lead', 'soft', 'harm']);
  return bound(P, band, key, form, bars, { swing: beat.swing, info: { hook: hook.id, loop: loop.id, verse: verseLoop.id, pre: pre.id, bridge: bridge.id, beat: kind, lift } });
}

// ---- Pop-punk ----

const PUNK_FORMS = [
  [['riff', 8], ['verse', 8], ['verse', 8, { more: true }], ['pre', 8], ['hook', 16], ['riff', 4], ['verse', 8, { more: true }], ['pre', 8], ['hook', 16], ['bridge', 16], ['hook', 16, { last: true }], ['end', 2]],
  [['cold', 8], ['riff', 4], ['verse', 16, { more: true }], ['pre', 4], ['hook', 16], ['verse', 8, { more: true }], ['pre', 4], ['hook', 16], ['bridge', 8], ['cold', 8], ['hook', 16, { last: true }], ['end', 2]],
  [['riff', 8], ['verse', 16], ['hook', 8], ['verse', 8, { more: true }], ['pre', 8], ['hook', 16], ['bridge', 16], ['pre', 4], ['hook', 16, { last: true }], ['riff', 4], ['end', 2]]
];
const LETTERS = { k: ['kick', 'k'], s: ['snare', 's'], x: ['snare', 'x'], h: ['hats', 'h'], o: ['hats', 'o'], p: ['hats', 'p'], r: ['cymbal', 'r'], b: ['cymbal', 'b'], c: ['cymbal', 'c'], d: ['cymbal', 'd'], t: ['toms', 't'], m: ['toms', 'm'], f: ['toms', 'f'] };
function punk(R, ask) {
  const pick = R.choice, B = PUNK, beat = pick(B.beats), bpm = ask.bpm ?? R.int(...beat.bpm), { hook, loop, lead } = pair(B, ask, pick);
  const verse = pick(B.verses), pre = pick(B.pres), band = bandOf('punk', ask, pick), form = laid(pick(PUNK_FORMS)), bars = form.at(-1).at + form.at(-1).bars;
  // (The guitars' lowest string is E: the key puts the hook's roots on the low strings and its tune where a guitar sings.)
  const top = Math.max(...lead.map(q => q.m)), keys = [-5, -4, -3, -2, 0, 2].filter(k => top + k <= 81 && top + k >= 74), key = ask.key ?? pick(keys.length ? keys : [-3]);
  const P = page(R, { bpm }), strumV = pick(B.strums.verse), strumH = pick(B.strums.hook), strumP = pick(B.strums.pre), wide = pick(B.strums.wide), riff = pick(B.riffs), low = [pick(B.bass), pick(B.bass)];
  const E = 40 - key;   // the low string, in the key it is written in
  const shape = pc => { const r = deep(pc, E); return [r, r + 7, r + 12]; };
  const drums = (at, name, n) => { for (let b = 0; b < n; b++) play(at + b, GROOVES[name][b % 4]); };
  const play = (bar, text, from = 0) => { for (const q of hitsOf(text)) { if (q.s < from) continue; const [id, s] = LETTERS[q.l]; P.hit(id, bar * 16 + q.s, s, q.l === 'k' ? (q.v > 0.22 ? 0.72 + 0.28 * q.v : 0.5) : q.l === 's' ? (q.v > 0.5 ? 0.8 + 0.2 * q.v : q.v * 0.8) : 0.35 + 0.6 * q.v, { ms: q.ms }); } };
  const fill = bar => play(bar, pick(FILLS.punk));
  const guitars = (S, chords, pattern, from, n, v, ids = ['gtrL', 'gtrR']) => marks(pattern, n, (s, c, len) => { const q = under(chords, from * 16 + s), left = q.s + q.n - (from * 16 + s); for (const id of ids) P.strum(id, (S.at + from) * 16 + s, Math.min(len, left), c === 'x' ? shape(q.bass).slice(0, 2) : shape(q.bass), v * (s % 4 === 0 ? 1 : 0.9), { mute: c === 'x', up: c === 'X' && len <= 2 && s % 4 === 2 }); });
  const bass = (S, chords, pattern, from, n, v = 0.88) => marks(pattern, n, (s, c, len) => { const k = from * 16 + s, q = under(chords, k), next = under(chords, (k + 16 - (k % 16)) % (S.bars * 16)) || q, r = deep(q.bass, 28 - key); P.note('bass', S.at * 16 + k, len, c === 'O' ? r + 12 : c === '5' ? r + 7 : c === 'n' && next.bass !== q.bass ? stepUnder(deep(next.bass, 28 - key), 0) : r, v * (s % 4 === 0 ? 1 : 0.92), { gap: 0.03 }); });
  const picked = (S, chords, from, n, v, id = 'pick') => marks(riff, n, (s, c) => { const q = under(chords, from * 16 + s), r = shape(q.bass)[0], third = q.tone.has((q.bass + 4) % 12) ? 16 : 15; P.note(id, (S.at + from) * 16 + s, 2, [r, r + 7, r + 12, r + third, r + 19][+c], v * (s % 4 === 0 ? 1 : 0.88)); });
  const sing = (id, bar, notes, v, up = 0) => { for (const q of notes) P.note(id, bar * 16 + q.s, q.n, q.m + up, v * (q.s % 8 === 0 ? 1 : 0.94), { gap: 0.02, ...(q.n >= 4 && q.s % 32 === 0 ? { from: -2 } : {}) }); };
  const crash = (bar, v = 0.9) => P.hit('cymbal', bar * 16, 'c', v);

  form.forEach((S, i) => {
    const next = form[i + 1], c = chordsOver(S.kind === 'verse' ? verse : S.kind === 'pre' ? pre.chords ? pre : pre : loop, S.bars);
    if (S.kind === 'riff') {
      // The hook's tune on guitar: alone with one guitar at first, then with everyone.
      const alone = S.at === 0 && S.bars === 8 ? 4 : 0;
      sing('lead', S.at, lead.filter(q => q.s < S.bars * 16), 0.85);
      if (alone) { guitars(S, c, 'x-x-x-x-x-x-x-x-', 0, 4, 0.75, ['gtrL']); fill(S.at + 3); }
      guitars(S, c, strumH, alone, S.bars - alone, 0.95); bass(S, c, low[0], alone, S.bars - alone);
      drums(S.at + alone, beat.hook, S.bars - alone - 1); fill(S.at + S.bars - 1); crash(S.at + alone);
    } else if (S.kind === 'cold') {
      guitars(S, c, 'X-------X-------', 0, 8, 0.8, ['gtrL']); sing('lead', S.at, lead, 0.8); fill(S.at + 7);
      if (S.at) picked(S, c, 0, 7, 0.6);
    } else if (S.kind === 'verse') {
      const half = S.bars === 16 ? 8 : S.bars;
      guitars(S, c, strumV, 0, S.bars, 0.8, S.more ? ['gtrL', 'gtrR'] : ['gtrL']); bass(S, c, low[0], 0, S.bars, 0.82);
      picked(S, c, S.more ? 0 : half === S.bars ? 0 : 8, S.more ? S.bars : S.bars - (half === S.bars ? 0 : 8), 0.62);
      for (let b = 0; b < S.bars; b += 8) { drums(S.at + b, S.more && b ? beat.more : beat.verse, 7); fill(S.at + b + 7); }
      crash(S.at, 0.7);
      // (An amp makes a muted string as loud as an open chord: the hand on the mixer is what lets the hook in.)
      P.ride(['gtrL', 'gtrR'], S, S.more ? -3 : -4); P.ride(['snare', 'toms'], S, -2.5); P.ride(['kick', 'bass', 'hats'], S, -1);
    } else if (S.kind === 'pre') {
      guitars(S, c, strumP, 0, S.bars, 0.88); bass(S, c, 'R-R-R-R-R-R-R-R-', 0, S.bars, 0.85); drums(S.at, beat.pre, S.bars - 1); fill(S.at + S.bars - 1); crash(S.at, 0.8);
      P.ride(['gtrL', 'gtrR', 'snare', 'toms'], S, -1);
    } else if (S.kind === 'hook') {
      guitars(S, c, strumH, 0, S.bars, 1); bass(S, c, low[1], 0, S.bars, 0.95);
      for (let b = 0; b < S.bars; b += 8) {
        drums(S.at + b, S.last && b ? beat.last : beat.hook, 7); fill(S.at + b + 7); crash(S.at + b, 1);
        sing('lead', S.at + b, lead, 0.95);
        // (The second time round, a second guitar under the tune.)
        if (b) sing('harm', S.at + b, lead.map(q => ({ ...q, m: below(q.m, under(c, q.s)) })), 0.8);
      }
    } else if (S.kind === 'bridge') {
      // Half the speed and room to breathe, then everything back.
      const n = S.bars, calm = n - 4;
      picked(S, c, 0, n, 0.7); for (const q of c) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, 28 - key), 0.75, { gap: 0.03 });
      for (const [d, id, s] of [['k', 'kick', 'k'], ['s', 'snare', 's'], ['r', 'cymbal', 'r']]) marks(B.slow[d], calm - (n > 8 ? 0 : 0), hits((q, m) => P.hit(id, S.at * 16 + q, s, HARD[m] * (d === 'r' ? 0.6 : 0.95))));
      if (n > 8) guitars(S, c, wide, 8, n - 8, 0.8);
      for (let s = 0; s < 64; s += s < 32 ? 4 : 2) P.hit('toms', (S.at + calm) * 16 + s, 'f', 0.45 + 0.4 * (s / 64)), P.hit('snare', (S.at + calm) * 16 + s, 's', 0.3 + 0.5 * (s / 64));
      crash(S.at, 0.8);
    } else {
      guitars(S, c, 'X---------------|----------------', 0, 1, 1); P.strum('gtrL', S.at * 16, 24, shape(0), 1); P.strum('gtrR', S.at * 16, 24, shape(0), 1);
      P.note('bass', S.at * 16, 24, deep(0, 28 - key), 1); P.hit('kick', S.at * 16, 'k', 1); crash(S.at, 1); P.hit('cymbal', S.at * 16, 'd', 0.9);
    }
    // (One beat of nothing before a hook.)
    if (next?.kind === 'hook' && S.kind !== 'cold') for (const id of ['gtrL', 'gtrR', 'bass', 'pick']) for (const q of P.parts.get(id) || []) { const stop = next.at * 4 - 1; if (q.t < stop && q.t + q.d > stop) q.d = stop - q.t; else if (q.t >= stop && q.t < next.at * 4 - 0.01) q.v = 0; }
  });
  for (const [id, l] of P.parts) P.parts.set(id, l.filter(q => q.v > 0));
  return bound(P, band, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, verse: verse.id, pre: pre.id, beat: beat.hook } });
}

// ---- D&B ----

const DNB_FORMS = [
  [['intro', 16], ['drop', 16], ['drop', 16, { more: true }], ['break', 16], ['drop', 16, { more: true }], ['drop', 16, { last: true, more: true }], ['outro', 8]],
  [['intro', 8], ['build', 8], ['drop', 16], ['drop', 16, { more: true }], ['break', 16], ['build', 8], ['drop', 16, { more: true }], ['drop', 8, { last: true, more: true }], ['outro', 8]],
  [['break', 16], ['drop', 16], ['drop', 16, { more: true }], ['break', 8], ['build', 8], ['drop', 16, { last: true, more: true }], ['drop', 16, { more: true }], ['outro', 8]]
];
function dnb(R, ask) {
  const pick = R.choice, B = DNB, bpm = ask.bpm ?? R.int(...B.bpm), { hook, loop, lead } = pair(B, ask, pick), band = bandOf('dnb', ask, pick), form = laid(pick(DNB_FORMS)), bars = form.at(-1).at + form.at(-1).bars;
  const top = Math.max(...lead.map(q => q.m)), key = ask.key ?? R.int(Math.max(-4, 76 - top), Math.min(5, 83 - top)), P = page(R, { bpm }), comp = [pick(B.comps), pick(B.comps)], low = [pick(B.bass), pick(B.bass)], riffs = [pick(B.riffs), pick(B.riffs)], brk = pick(B.breaks), kickLine = pick(B.step.k), LO = 28 - key;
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
  const fill = at => bar(at, pick(FILLS.broken), true);

  form.forEach((S, i) => {
    const c = chordsOver(loop, S.bars), next = form[i + 1], end = (S.at + S.bars) * 16;
    if (S.kind === 'intro') {
      pad(S, c, 0, S.bars, 0.6); riff(S, c, 0, S.bars, 0.7); if (S.bars > 8) rhodes(S, c, 8, 8, 0.7);
      if (S.bars > 8) { bells('bell', S.at + 8, 0.7); hats(S, 8, 7, 0.7); live(S, brk[0], 12, 3, { v: 0.7 }); }
      P.hit('fx', end - 64, 'rise', 0.8); if (next?.kind === 'drop') fill(S.at + S.bars - 1); P.hit('fx', end, 'suck', 0.8);
    } else if (S.kind === 'build') {
      pad(S, c, 0, S.bars, 0.62); rhodes(S, c, 0, S.bars, 0.72); riff(S, c, 0, S.bars, 0.72); hats(S, 0, S.bars - 1, 0.8);
      for (let s = 0; s < 124; s += s < 64 ? 8 : s < 96 ? 4 : s < 112 ? 2 : 1) P.hit('snare', S.at * 16 + s, 's', 0.3 + 0.5 * (s / 124));
      P.hit('fx', end - 64, 'rise', 0.95);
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
      P.hit('cymbal', S.at * 16, 'c', 0.6); P.hit('fx', end - 64, 'rise', 0.8); if (next?.kind === 'drop') fill(S.at + S.bars - 1);
    } else {
      pad(S, c, 0, S.bars, 0.6); riff(S, c, 0, S.bars, 0.7); rhodes(S, c, 0, S.bars - 2, 0.7); live(S, brk[0], 0, 4, { v: 0.7 }); P.hit('cymbal', S.at * 16, 'c', 0.7); P.note('sub', S.at * 16, 32, deep(c[0].bass, LO), 0.7);
    }
  });
  clear(P, ['pad', 'keys'], ['bell', 'soft', 'high']);
  return bound(P, band, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, breaks: brk.join('+') } });
}
