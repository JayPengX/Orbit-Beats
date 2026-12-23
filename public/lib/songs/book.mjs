// How a song is written down (Jay 12-21: songs are written, not drawn). Every
// genre's own file in this folder holds its tunes, chords, beats and bands in
// these words; everything is in C major or A minor until lib/songs/page.mjs
// moves it to the song's key.
//
//   a tune    'G5:3 -:2 A5:2 | …'   note:length in sixteenths (4t: three in the time of two), '-' a rest, '|' a bar line
//   a hook    { a, turn, b }        two bars, then how the answer ends (one bar), then the last two
//   a chord   [name, bass note, notes of the voicing], or its name alone ('Am9', 'C/E'): `chain` voices it
//   a pattern sixteen marks a bar   X x o - how hard (drums), or what a pattern's own line says

// ---- Notes ----

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const noteOf = s => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) throw new Error(`not a note: ${s}`); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
// A tune's notes: [{ s (sixteenths from its start), n (sixteenths long), m }], and how long it is in all.
export function tune(text) {
  const out = [];
  let s = 0;
  for (const bar of text.split('|')) {
    const from = s;
    for (const q of bar.trim().split(/\s+/)) {
      // (Marks after its length: t a triplet's share, 4t two thirds of 4; ~ slides up into the note, ' leans on it.)
      const [p, len = ''] = q.split(':'), how = /[~']$/.test(len) ? len.at(-1) : '', bare = how ? len.slice(0, -1) : len, n = bare.endsWith('t') ? (+bare.slice(0, -1) * 2) / 3 : +bare;
      if (!(n > 0)) throw new Error(`no length: ${q}`);
      if (p !== '-') out.push(how ? { s, n, m: noteOf(p), how } : { s, n, m: noteOf(p) });
      s = Math.round((s + n) * 1e6) / 1e6;
    }
    s = Math.abs(s - Math.round(s)) < 1e-4 ? Math.round(s) : s;
    if ((s - from) % 16) throw new Error(`a bar of ${s - from} sixteenths: ${bar}`);
  }
  out.len = s;
  return out;
}

// ---- Chords ----

export const V = text => text.split(' ').map(noteOf);
export const C = {
  // (Close voicings around middle C, each a small step from the ones it follows. The bass has the root.)
  Fmaj9: ['Fmaj9', 'F', V('A3 C4 E4 G4')], Fmaj9lo: ['Fmaj9', 'F', V('G3 A3 C4 E4')], Fmaj7: ['Fmaj7', 'F', V('F3 A3 C4 E4')],
  G: ['Gadd9', 'G', V('A3 B3 D4 G4')], Glo: ['Gadd9', 'G', V('G3 A3 B3 D4')], G13: ['G13', 'G', V('F3 A3 B3 E4')], G6: ['G6', 'G', V('G3 B3 D4 E4')], Gsus: ['Gsus4', 'G', V('G3 C4 D4 G4')],
  Em7: ['Em7', 'E', V('G3 B3 D4 G4')], Em7lo: ['Em7', 'E', V('G3 B3 D4 E4')], Em11: ['Em11', 'E', V('G3 A3 B3 D4')],
  Am9: ['Am9', 'A', V('G3 B3 C4 E4')], Am7: ['Am7', 'A', V('A3 C4 E4 G4')], Am7lo: ['Am7', 'A', V('G3 A3 C4 E4')], Am: ['Am', 'A', V('A3 C4 E4 A4')],
  Dm9: ['Dm9', 'D', V('F3 A3 C4 E4')], Cmaj9: ['Cmaj9', 'C', V('E3 G3 B3 D4')], Cadd9: ['Cadd9', 'C', V('G3 C4 D4 E4')], CE: ['C/E', 'E', V('G3 C4 D4 G4')],
  E7: ['E7#9', 'E', V('G#3 B3 D4 G4')], Gm9: ['Gm9', 'G', V('Bb3 D4 F4 A4')], C13: ['C13', 'C', V('Bb3 D4 E4 A4')], D9: ['D9', 'D', V('F#3 A3 C4 E4')], Bbmaj7: ['Bbmaj7', 'Bb', V('A3 Bb3 D4 F4')]
};
// The notes each chord is made of, for the check that a tune sits on it. (tone: at home; soft: colours it, fine on a beat)
const TONES = { Fmaj9: ['FACEG', 'D'], Fmaj7: ['FACE', 'GD'], Gadd9: ['GBDA', 'E'], G13: ['GBDFAE', ''], G6: ['GBDE', 'A'], Gsus4: ['GCD', 'AE'], Em7: ['EGBD', 'A'], Em11: ['EGBDA', ''], Am9: ['ACEGB', 'D'], Am7: ['ACEG', 'BD'], Am: ['ACE', 'GBD'], Dm9: ['DFACE', 'G'], Cmaj9: ['CEGBD', 'A'], Cadd9: ['CEGD', 'AB'], 'C/E': ['CEGD', 'A'], 'E7#9': ['E^BDG', ''], Gm9: ['G%DFA', 'C'], C13: ['CE%DA', 'G'], D9: ['D&ACE', 'BG'], Bbmaj7: ['%DFA', 'CG'], C: ['CEG', 'DAB'], F: ['FAC', 'GDE'], Gmaj: ['GBD', 'AE'], Dm: ['DFA', 'EGC'], Em: ['EGB', 'DA'] };
const SIGN = { '^': 8, '%': 10, '&': 6 };
const pcs = s => new Set([...s].map(c => SIGN[c] ?? PC[c]));
export const tonesOf = name => { const t = TONES[name]; if (!t) throw new Error(`no tones for ${name}`); return { tone: pcs(t[0]), soft: pcs(t[1]) }; };
// A loop: chords in turn, `each` bars long (or its own share of a bar, [chord, bars]).
export const loop = (id, each, ...chords) => ({ id, chords: chords.map(c => (Array.isArray(c[0]) ? c : [c, each])).map(([[name, bass, notes], bars]) => ({ name, bass: PC[bass[0]] + (bass[1] === 'b' ? -1 : bass[1] === '#' ? 1 : 0), notes, bars })) });

// ---- Chords by name ----

// A chord's kind: what a hand plays of it (half steps over its root, which the bass has), what a tune is at home on, what only colours it.
const KINDS = {
  '': [[0, 4, 7], [0, 4, 7], [2, 9]], m: [[0, 3, 7], [0, 3, 7], [2, 5, 10]], sus4: [[0, 5, 7], [0, 5, 7], [2, 9]], sus2: [[0, 2, 7], [0, 2, 7], [4, 9]], add9: [[0, 2, 4, 7], [0, 2, 4, 7], [9]], madd9: [[0, 2, 3, 7], [0, 2, 3, 7], [5, 10]],
  6: [[0, 4, 7, 9], [0, 4, 7, 9], [2]], 69: [[2, 4, 7, 9], [0, 2, 4, 7, 9], []], m6: [[0, 3, 7, 9], [0, 3, 7, 9], [2]], maj7: [[0, 4, 7, 11], [0, 4, 7, 11], [2, 9]], maj9: [[2, 4, 7, 11], [0, 2, 4, 7, 11], [9]], 'maj7#11': [[2, 4, 6, 11], [0, 2, 4, 6, 7, 11], [9]],
  m7: [[0, 3, 7, 10], [0, 3, 7, 10], [2, 5]], m9: [[2, 3, 7, 10], [0, 2, 3, 7, 10], [5]], m11: [[2, 3, 5, 10], [0, 2, 3, 5, 7, 10], []], mmaj7: [[0, 3, 7, 11], [0, 3, 7, 11], [2]],
  7: [[0, 4, 7, 10], [0, 4, 7, 10], [2, 9]], 9: [[2, 4, 7, 10], [0, 2, 4, 7, 10], [9]], 13: [[2, 4, 9, 10], [0, 2, 4, 7, 9, 10], []], '7sus4': [[0, 5, 7, 10], [0, 5, 7, 10], [2, 9]], '9sus4': [[2, 5, 7, 10], [0, 2, 5, 7, 10], [9]],
  '7b9': [[1, 4, 7, 10], [0, 1, 4, 7, 10], []], '7#9': [[3, 4, 7, 10], [0, 3, 4, 7, 10], []], '7b13': [[0, 4, 8, 10], [0, 4, 8, 10], [1, 3]], m7b5: [[0, 3, 6, 10], [0, 3, 6, 10], [5, 8]], dim7: [[0, 3, 6, 9], [0, 3, 6, 9], []]
};
const rootOf = s => { const m = /^([A-G])([#b]?)/.exec(s); return [(PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12, m[0].length]; };
// A chord by its name: { name, root, bass, hand, tone, soft } (notes 0 to 11).
export function named(name) {
  const [head, over] = name.split('/'), [root, n] = rootOf(head), kind = KINDS[head.slice(n)], on = d => (root + d) % 12;
  if (!kind) throw new Error(`no such chord: ${name}`);
  return { name, root, bass: over ? rootOf(over)[0] : root, hand: kind[0].map(on), tone: new Set(kind[1].map(on)), soft: new Set(kind[2].map(on)) };
}
// And its name from its notes (MIDI, any order of them): the kind that has them all and little else, over the root that makes
// it plainest, the lowest note where two would do (A C E G is Am7, from C it is C6). An inversion is the same chord: the
// bass has the root whatever a hand puts lowest.
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export function nameOf(notes) {
  const low = ((Math.min(...notes) % 12) + 12) % 12, has = new Set(notes.map(m => ((m % 12) + 12) % 12));
  let best = null, least = Infinity;
  for (const root of has) Object.entries(KINDS).forEach(([kind, [, tone, soft]], i) => {
    const on = new Set(tone.map(d => (root + d) % 12)), far = [...has].filter(q => !on.has(q)).reduce((a, q) => a + (soft.includes((q - root + 12) % 12) ? 1.5 : 3), 0), short = tone.filter(d => !has.has((root + d) % 12)).reduce((a, d) => a + (d === 7 ? 0.4 : 1), 0), cost = far + short + (root === low ? 0 : 0.5) + i * 0.01;
    if (cost < least) (least = cost), (best = NAMES[root] + kind);
  });
  return best;
}
// Where the hand puts it: the way of stacking its notes that is nearest the chord before, sits round the middle, and has no
// half step in it (nor that and an octave) where a sound holds it; `rub` lets one in, as a pianist does.
function stacked(hand, before, { lo = 52, hi = 74, rub = false, mid = 62 } = {}) {
  let ways = [[]];
  for (const pc of hand) ways = ways.flatMap(w => { const out = []; for (let m = lo + ((((pc - lo) % 12) + 12) % 12); m <= hi; m += 12) out.push([...w, m]); return out; });
  let best = null, least = Infinity;
  for (const way of ways) {
    const w = [...way].sort((a, b) => a - b), span = w.at(-1) - w[0];
    let cost = Math.abs(w.reduce((a, b) => a + b, 0) / w.length - mid) * 0.45 + (span > 16 ? (span - 16) * 1.5 : 0) + (span < 7 ? 2 : 0);
    for (let i = 0; i < w.length; i++) for (let j = i + 1; j < w.length; j++) { const d = w[j] - w[i]; if (d === 1) cost += rub ? 2.5 : 16; if (d === 13) cost += 9; if (d < 3 && w[i] < 55) cost += 3; }
    if (before) cost += 0.7 * w.reduce((a, m) => a + Math.min(...before.map(b => Math.abs(b - m))), 0) + 0.4 * Math.abs(w.at(-1) - before.at(-1));
    if (cost < least) (least = cost), (best = w);
  }
  return best;
}
// A loop from its chords' names, one bar each unless said: 'Am9 Fmaj9 Dm9:2 G13:.5 E7#9:.5'.
export function chain(id, text, how = {}) {
  let before = null;
  return { id, chords: text.trim().split(/\s+/).map(q => { const [name, bars = how.each || 1] = q.split(':'), c = named(name), notes = (before = stacked(c.hand, before, how)); return { name, bass: c.bass, notes, bars: +bars, tone: c.tone, soft: c.soft }; }) };
}

// ---- Reading the book ----

// A loop's chords over some bars: [{ …chord, s, n }], s and n in sixteenths.
export function chordsOver(loop, bars) {
  const out = [];
  for (let s = 0; s < bars * 16; ) for (const c of loop.chords) { if (s >= bars * 16) break; const n = Math.min(c.bars * 16, bars * 16 - s); out.push(c.tone ? { ...c, s, n } : { ...c, ...tonesOf(c.name), s, n }); s += n; }
  return out;
}
export const under = (chords, s) => chords.find(c => s >= c.s && s < c.s + c.n);
// A hook's eight bars, A A' A B, with one of its written endings each time there is a choice.
export function hookNotes(a, turn, b) {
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
// A hook as it goes over a loop, the first of its endings that sits: its notes, or null. (Each pair worked out once:
// the radio looks at dozens of songs before it picks one.)
const sat = new WeakMap();
export function fits(hook, loop) {
  let known = sat.get(hook);
  if (!known) sat.set(hook, (known = new WeakMap()));
  if (!known.has(loop)) known.set(loop, sits(hook, loop));
  return known.get(loop);
}
function sits(hook, loop) {
  if (hook.notes) return hook.notes;   // (a tune of your own, lib/own.mjs: its chords were found for it)
  const chords = chordsOver(loop, 8), all = x => (Array.isArray(x) ? x : [x]);
  for (const a of all(hook.a)) for (const t of all(hook.turn)) for (const b of all(hook.b)) { const notes = hookNotes(a, t, b); if (!strays(notes, chords).length) return notes; }
  return null;
}
