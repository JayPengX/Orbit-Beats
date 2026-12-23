// 編排: a written song's sections in another order, repeated, longer or shorter, or left out. The song is written as ever
// and its sections moved whole, so every note is one it already had. No DOM.
//
//   planOf(sections)          -> [[section, bars]], by the names every screen knows
//   laidOut(sections, plan)   -> the sections as the plan has them, each with the one it's taken from (`of`)
//   arranged(score, plan)     -> the score in that order

const PLAIN = { tease: 'intro', cold: 'break', riff: 'break', turn: 'break', groove: 'verse', build: 'pre', drop: 'hook', end: 'outro' };
// (A song that opens on its riff, or on a break, opens on an intro.)
const plainOf = (kind, i) => (i || ['verse', 'hook', 'drop'].includes(kind) ? PLAIN[kind] || kind : 'intro');
export const planOf = sections => sections.map(({ kind, bars }, i) => [plainOf(kind, i), bars]);

// (A section the song hasn't got: the nearest thing it has.)
const NEAR = { intro: ['break', 'verse'], verse: ['hook'], pre: ['verse'], hook: ['verse'], bridge: ['break', 'pre', 'verse'], break: ['bridge', 'intro', 'verse'], outro: ['break', 'verse'] };
export const planOk = p => Array.isArray(p) && p.length > 0 && p.length <= 32 && p.every(q => Array.isArray(q) && NEAR[q[0]] && Number.isInteger(q[1]) && q[1] > 0 && q[1] <= 32);
export function laidOut(sections, plan) {
  const by = {}, turn = {};
  sections.forEach((S, i) => (by[plainOf(S.kind, i)] ||= []).push(S));
  let at = 0;
  return plan.map(([kind, bars], i) => {
    const has = [kind, ...NEAR[kind]].find(k => by[k]) || Object.keys(by)[0], list = by[has], k = (turn[has] = (turn[has] ?? -1) + 1), of = list[Math.min(k, list.length - 1)], S = { ...of, at, bars, i, of };
    at += bars;
    return S;
  });
}
const EARLY = 0.06;   // beats: a drummer a hair before the bar line is still in the bar
export function arranged(score, plan) {
  const sections = laidOut(score.sections, plan), end = sections.reduce((a, S) => a + S.bars * 4, 0), moves = [];
  // (Longer than it was: round again from its start.)
  for (const S of sections) for (let o = 0; o < S.bars; o += S.of.bars) moves.push({ from: S.of.at * 4, to: (S.at + o) * 4, n: Math.min(S.of.bars, S.bars - o) * 4, stop: S === sections.at(-1) ? Infinity : (S.at + S.bars) * 4 });
  const times = l => moves.flatMap(m => l.filter(t => t >= m.from - EARLY && t < m.from + m.n - EARLY).map(t => t - m.from + m.to));
  const notes = l => moves.flatMap(m => l.filter(q => q.t >= m.from - EARLY && q.t < m.from + m.n - EARLY).map(q => { const t = Math.max(0, q.t - m.from + m.to); return { ...q, t, ...(q.d && { d: Math.max(0.05, Math.min(q.d, m.stop - t)) }) }; })).sort((a, b) => a.t - b.t);
  // (A hand on the mixer, a filter: where it stood at each section's start and end, and all it did between.)
  const at = (l, t) => { const k = l.findIndex(p => p[0] > t); if (k === 0) return l[0][1]; if (k < 0) return l.at(-1)[1]; const [a, b] = [l[k - 1], l[k]]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0] || 1); };
  const line = l => l && moves.flatMap(m => [[m.to, at(l, m.from)], ...l.filter(p => p[0] > m.from && p[0] < m.from + m.n - 0.02).map(p => [p[0] - m.from + m.to, p[1]]), [m.to + m.n - 0.01, at(l, m.from + m.n - 0.01)]]);
  return {
    ...score, sections, beats: end, kicks: times(score.kicks),
    parts: score.parts.map(p => ({ ...p, notes: notes(p.notes), ...(p.vol && { vol: line(p.vol) }), ...(p.lp && { lp: line(p.lp) }) })).filter(p => p.notes.length),
    groups: score.groups && Object.fromEntries(Object.entries(score.groups).map(([k, g]) => [k, g.lp ? { ...g, lp: line(g.lp) } : g]))
  };
}
