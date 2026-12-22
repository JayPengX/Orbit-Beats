// What 即興's pads play (lib/jamset.mjs says which and who): the set's song
// written with its verse on its hook's chords, and taken apart. The hook's
// chords, bass and tune; the figure under the verse; another of the book's
// tunes that sits on the same chords, on another of the band's instruments;
// the verse's beat and the hook's, and the hats of each; every drum of the
// kit alone. Notes only (lib/make.mjs has them played). No DOM.

import { makeRng } from '../engine.mjs';
import { SONGS, writeSong } from './writer.mjs';
import { chordsOver, fits } from './songs/book.mjs';
import { castOf, specOf } from './jamset.mjs';

const HOOK = new Set(['hook', 'drop']), VERSE = new Set(['verse', 'groove', 'break']);
const mod = (a, n) => ((a % n) + n) % n;

// -> { sp, song, drums, loops: [{ i, id, beats, parts }], hits: [{ i, beats, parts }], marks }
export function takenApart(set) {
  const sp = specOf(set), { seed, style, bars } = sp, song = writeSong({ seed, style, jam: true }), book = SONGS[style].BOOK, band = SONGS[style].BANDS.find(b => b.id === song.band), who = castOf(style), R = makeRng(seed ^ 0x51f3a7);
  const loop = book.loops.find(l => l.id === song.info.loop), chords = chordsOver(loop, bars), long = bars * 4;
  // (Notes on one of the band's instruments, every one of the sounds it is made of.)
  const on = (id, notes) => [band.parts[id]].flat().filter(Boolean).map((one, k) => ({ id, key: `${id}.${k}`, ...one, notes: notes.map(q => ({ ...q, m: q.m + (one.up || 0) })) }));
  const sections = kinds => song.sections.filter(S => kinds.has(S.kind) && !S.thin && !S.last);
  // What some parts play from a section's start, and the section where they play the most.
  const from = (S, ids, beats, ok = () => true) => song.parts.filter(p => ids.includes(p.id)).map(({ vol, lp, ...p }) => ({ ...p, notes: p.notes.filter(q => q.t >= S.at * 4 - 0.06 && q.t < S.at * 4 + beats - 0.06 && ok(q, p)).map(q => ({ ...q, t: Math.max(0, q.t - S.at * 4), ...(q.d && { d: Math.min(q.d, S.at * 4 + beats - q.t + 1) }) })) })).filter(p => p.notes.length);
  const count = parts => parts.reduce((a, p) => a + p.notes.length, 0);
  const most = (list, ids, beats, ok) => { let best = [], n = 0; for (const S of list) if (S.bars * 4 >= beats) { const got = from(S, ids, beats, ok), k = count(got); if (k > n * 1.05) (best = got), (n = k); } return best; };
  const hook = sections(HOOK), verse = sections(VERSE), all = [...hook, ...verse, ...song.sections.filter(S => ['intro', 'tease', 'riff', 'cold', 'bridge'].includes(S.kind))];
  // (Held chords, a chord's notes as long as it lasts, and the bass's roots.)
  const held = id => on(id, chords.flatMap(c => c.notes.map(m => ({ t: c.s / 4, d: c.n / 4 - 0.05, m: m + song.key, v: 0.6 }))));

  const first = who.figure[0] === 'pad' ? most([...hook, ...verse], who.chords, long) : most(hook, who.chords, long), harmony = first.length ? first : most(all, who.chords, long), figure = who.figure[0] === 'pad' ? held('pad') : most(all, who.figure, long);
  const tune = most(hook, who.tune, 32), low = most(hook, who.bass, long);

  // Another tune on the same chords: one of the book's other hooks, from the same song written with it, in this one's key.
  const others = book.hooks.filter(h => h.id !== song.info.hook && fits(h, loop));
  let second = [];
  if (others.length) {
    const alt = writeSong({ seed, style, jam: true, hook: R.choice(others).id, loop: loop.id }), S = alt.sections.find(q => HOOK.has(q.kind) && !q.thin && !q.last), it = alt.parts.find(p => p.id === who.tune[0]);
    let move = mod(song.key - alt.key + 6, 12) - 6 - (it.up || 0);
    const notes = it.notes.filter(q => q.t >= S.at * 4 - 0.06 && q.t < S.at * 4 + (S.bars > 8 ? 64 : 32) - 0.06), start = S.bars > 8 && notes[0]?.t >= S.at * 4 + 31 ? S.at * 4 + 32 : S.at * 4, own = notes.filter(q => q.t < start + 32 - 0.06);
    if (Math.max(...own.map(q => q.m)) + move > 84) move -= 12;
    second = on(band.parts[who.other[0]] ? who.other[0] : who.tune[0], own.map(q => ({ ...q, t: Math.max(0, q.t - start), m: q.m + move })));
  }
  // Another bass line: the verse's, when it moves differently; else the roots held, or, where the first is only that, in eighths.
  const spots = parts => new Set((parts[0]?.notes || []).map(q => Math.round(q.t * 4))), alike = (a, b) => { const x = spots(a), y = spots(b), both = [...x].filter(t => y.has(t)).length; return both / Math.max(1, x.size + y.size - both); };
  const lines = verse.map(S => from(S, who.bass, long)).filter(p => count(p) >= bars * 2), walk = lines.find(p => alike(p, low) < 0.7);
  const root = c => { const pcs = low.flatMap(p => (p.up ? [] : p.notes)).map(q => q.m).filter(m => mod(m - c.bass - song.key, 12) === 0); return pcs.length ? Math.min(...pcs) : null; };
  const busy = spots(low).size > bars * 1.5, steps = busy ? c => [[0, c.n]] : c => Array.from({ length: c.n / 2 }, (_, k) => [k * 2, 1.6]);
  const plain = who.bass.flatMap(id => on(id, chords.flatMap(c => { const m = root(c); return m == null ? [] : steps(c).map(([s, n]) => ({ t: (c.s + s) / 4, d: n / 4 - 0.04, m, v: s % 4 ? 0.68 : 0.8 })); })));

  // The drums. (A genre with none of its own borrows a Lo-fi drummer, at its own tempo.)
  const D = song.kit.k ? song : writeSong({ seed, style: 'lofi', bpm: song.bpm, jam: true }), kit = D.song === song ? band : SONGS[D.style].BANDS.find(b => b.id === D.band);
  const top = (q, p) => (p.id === 'break' ? /^b[hopr]$/.test(q.s) : p.id === 'cymbal' ? !/^[cd]$/.test(q.s) : p.id === 'hats' || p.id === 'shake'), beat = (q, p) => !top(q, p) && !/^[cd]$/.test(q.s), DRUMS = ['kick', 'snare', 'toms', 'perc', 'break', 'cymbal', 'hats', 'shake'];
  const played = (kinds, ok) => { for (const S of D.sections.filter(q => kinds.has(q.kind) && !q.thin && !q.last && !q.half)) { const got = D.parts.filter(p => DRUMS.includes(p.id)).map(({ vol, ...p }) => ({ ...p, notes: p.notes.filter(q => q.t >= S.at * 4 - 0.06 && q.t < S.at * 4 + 16 - 0.06 && ok(q, p)).map(q => ({ ...q, t: Math.max(0, q.t - S.at * 4) })) })).filter(p => p.notes.length); if (count(got) >= 8) return got; } return null; };
  const strike = (part, notes) => [kit.parts[part]].flat().map((one, k) => ({ id: part, key: `${part}.${k}`, ...one, notes }));
  const line = (part, s, v, each) => strike(part, Array.from({ length: 16 / each }, (_, k) => ({ t: k * each, s, v: v * (k % 2 ? 0.7 : 1) })));
  const beats = { hook: played(HOOK, beat) }, hats = { hook: played(HOOK, top) || line('hats', 'h', 0.72, 0.5), verse: played(VERSE, top) || line('hats', 'h', 0.62, 0.5) };
  beats.verse = played(VERSE, beat) || beats.hook;
  const swing = (D.swing || 0) / 4, quick = !sp.open, layer = quick ? strike(kit.parts.shake ? 'shake' : 'hats', Array.from({ length: 16 }, (_, k) => ({ t: k / 4 + (k & 1 ? swing : 0), s: 'z', v: k % 4 === 0 ? 0.72 : k % 2 ? 0.34 : 0.5 }))) : strike(D.kit.o ? 'hats' : 'break', [0.5, 1.5, 2.5, 3.5].map(t => ({ t, s: D.kit.o ? 'o' : 'bo', v: 0.7 })));

  // The single hits.
  const K = 'kick', S = 'snare', has = s => Boolean(D.kit[s]), drum = (s, part, t, v = 0.95) => strike(part, [{ t, s, v }]);
  // (A band with no sweeps of its own, a punk one, crashes its cymbal and hits its floor tom.)
  const crash = kit.parts.fx ? ['crash', 'fx'] : ['c', 'cymbal'], boom = kit.parts.fx ? ['boom', 'fx'] : ['f', 'toms'];
  const tom = has('t') && has('f') ? [['t', 'toms'], ['m', 'toms'], ['f', 'toms']] : [['s', S], ['s', S], ['s', S]], roll = [0, 1, 2, 3].map(k => drum('s', S, k / 4, 0.45 + 0.15 * k)).flat();
  const fill = [[0, 'k', K, 0.95], [0, ...tom[0], 0.8], [0.75, ...tom[0], 0.72], [1.5, ...tom[1], 0.8], [2, 's', S, 0.8], [2.5, ...tom[1], 0.72], [3, ...tom[2], 0.85], [3.25, ...tom[2], 0.72], [3.5, 's', S, 0.85], [3.75, 's', S, 0.95]].flatMap(([t, s, part, v]) => drum(s, part, t, v));
  const tonic = who.bass.flatMap(id => on(id, [{ t: 0, d: 3, m: root({ bass: song.info && chords[0].bass }) ?? Math.min(...low.flatMap(p => p.notes.map(q => q.m))), v: 0.95 }]));
  const hits = [
    { i: 11, parts: drum('k', K, 0) }, { i: 14, parts: drum('s', S, 0) }, { i: 15, parts: drum('h', 'hats', 0, 0.8) }, { i: 12, parts: [...drum('k', K, 0), ...drum(...boom, 0, 0.9)] },
    { i: 16, parts: roll }, { i: 17, parts: fill }, ...(sp.low ? [] : [{ i: 13, parts: drum(...crash, 0, 0.9) }])
  ];
  // What the kick and snare pads light to: [pad, beat] of each beat.
  const marks = p => (p || []).flatMap(q => q.notes.filter(n => /^b?[ks]$/.test(n.s) && n.v > 0.45).map(n => [n.s.endsWith('k') ? 11 : 14, n.t]));
  return {
    sp, song, drums: D, hits, tonic: sp.low ? tonic : null,
    rounds: [
      { beats: 32, parts: { 0: [harmony, long], 6: [low, long], 2: [tune, 32] } },
      { beats: 32, parts: { 1: [figure, long], 7: [walk || plain, long], 3: [second, 32] } }
    ],
    beats: [{ parts: { 5: [beats.hook, 16] } }, { parts: { 4: [beats.verse, 16] } }, { parts: { 9: [hats.hook, 16] } }, { parts: { 8: [hats.verse, 16] } }, { parts: { 10: [layer, 4] } }],
    marks: { 4: marks(beats.verse), 5: marks(beats.hook) }
  };
}
