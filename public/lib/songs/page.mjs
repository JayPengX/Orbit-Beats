// The page a song is written on: its clock, its parts, and the hands every
// genre's file here uses to put a beat, a bass line, chords or a tune on it.

import { fits, strays, tune, under } from './book.mjs';
import { hitsOf } from '../grooves.mjs';

// A pattern's marks over some bars, round and round: f(s, mark, how long it lasts to the next mark or rest).
export function marks(pattern, bars, f) {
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
export const HARD = { X: 0.95, x: 0.72, o: 0.5, '-': 0.3 };
export const hits = f => Object.assign(f, { kind: 'hits' });

// ---- The page being written on ----

// Where a sixteenth falls, in beats. One swing for everyone: the off sixteenths late by the same share, drums, bass, chords
// and tune alike. (`shuffle`: where in the beat its second eighth falls, 0.5 straight, 0.67 as jazz plays it; `swing` does that
// to the sixteenths. A triplet is even whatever the swing.)
export const clockOf = ({ swing = 0, shuffle = 0 }) => (shuffle ? s => { if (!Number.isInteger(s)) return s / 4; const b = Math.floor(s / 4), p = s - 4 * b; return b + (p < 2 ? (p / 2) * shuffle : shuffle + ((p - 2) / 2) * (1 - shuffle)); } : s => { const k = Math.floor(s), f = s - k; return (k + (k & 1 ? swing : 0) + f) / 4; });
// (`feel`: both as your own beat has them, in place of the genre's; `cast`: who plays a part in place of the band's own, lib/own.mjs.)
export function page(R, { bpm, swing = 0, shuffle = 0 }, { feel, cast } = {}) {
  if (feel) ({ swing, shuffle } = feel);
  const parts = new Map(), kicks = [], rides = {}, sweeps = {}, fills = new Map(), cuts = [], at = clockOf({ swing, shuffle });
  return {
    parts, kicks, rides, sweeps, fills, cuts, at, bpm, cast,
    // A bar whose drums do something of their own: 'fill' its snare and toms, 'build' all of them.
    turn(bar, how = 'fill') { fills.set(bar, how); },
    ms: x => (x * bpm) / 60000,   // milliseconds as beats
    // A note: `s` and `n` in sixteenths, `v` 0 to 1; a small unevenness of touch, the same for the same seed.
    note(id, s, n, m, v, more = {}) { const q = { t: at(s), d: Math.max(0.02, at(s + n) - at(s) - (more.gap ?? 0)), m, v: Math.min(1, v * (0.96 + 0.08 * R.random())), ...more }; delete q.gap; list(id).push(q); return q; },
    hit(id, s, sound, v, more = {}) { list(id).push({ t: at(s) + (more.ms ? (more.ms * bpm) / 60000 : 0), s: sound, v: Math.min(1, v), ...more }); if (sound === 'k' && v > 0.6) kicks.push(at(s)); },
    // The mixer's hand: some parts up or down (dB) for a whole section.
    ride(ids, S, db) { for (const id of ids) (rides[id] ||= [])[S.i] = db; },
    // A filter over a whole group of parts, closing or opening: points [bar, Hz], 15000 open.
    sweep(group, ...points) { (sweeps[group] ||= []).push(...points.map(([bar, hz]) => [bar * 4, hz])); },
    strum(id, s, n, ms, v, more = {}) { list(id).push({ t: at(s), d: at(s + n) - at(s), ms, v, ...more }); },
    list
  };
  function list(id) { if (!parts.has(id)) parts.set(id, []); return parts.get(id); }
}
// A root's bass note, between lo and lo + 11.
export const deep = (pc, lo) => lo + ((((pc - lo) % 12) + 12) % 12);
// The step of the key just under a note: how a bass walks into the next chord.
const SCALE = new Set([0, 2, 4, 5, 7, 9, 11]);
export const stepUnder = (m, key) => { for (let q = m - 1; ; q--) if (SCALE.has((((q - key) % 12) + 12) % 12)) return q; };
// A second voice under a tune: the nearest note of the chord a third to a sixth below.
export function below(m, c) { for (let d = 3; d <= 9; d++) if (c.tone.has((((m - d) % 12) + 12) % 12)) return m - d; return m - 12; }

// A chord leaves out what rubs with the tune over it: a note a half step, or that and some octaves, under one the tune holds.
export function clear(P, chords, tunes) {
  // (By note name, so a chord's note is held only against the ones that can rub with it.)
  const over = Array.from({ length: 12 }, () => []);
  for (const id of tunes) for (const q of P.parts.get(id) || []) if (q.d > 0.4) over[(((q.m - 1) % 12) + 12) % 12].push(q);
  const rubs = q => { const end = q.t + q.d; for (const t of over[((q.m % 12) + 12) % 12]) if (Math.min(t.t + t.d, end) - Math.max(t.t, q.t) > 0.2) return true; return false; };
  for (const id of chords) if (P.parts.has(id)) P.parts.set(id, P.parts.get(id).filter(q => !rubs(q)));
}

// The band that plays it, and the one it was written for: a remix may give a song to another, its tempo stays its own.
export const bandsOf = (bands, ask, pick) => { const own = pick(bands); return { own, band: bands.find(b => b.id === ask.band) || own }; };
export const bandOf = (bands, ask, pick) => bandsOf(bands, ask, pick).band;
// What a song is, known once its choices are drawn and before a note of it is laid.
export const told = (bpm, key, form, band, hook, loop) => ({ bpm, key, minor: minorOf(loop), sections: form, beats: 4 * (form.at(-1).at + form.at(-1).bars), band: band.id, hook: hook.id, loop: loop.id });
// Whether a loop is at home on A minor or on C major: the one it spends longer on, where it starts and ends counted more.
export function minorOf(loop) {
  const on = root => loop.chords.reduce((a, c, i) => a + (c.bass === root ? c.bars + (i === 0 ? 1.5 : 0) + (i === loop.chords.length - 1 ? 0.5 : 0) : 0), 0);
  return on(9) >= on(0);
}
// A hook and a loop it sits on: the seed's own, or the ones asked for (`tune`: another genre's hook, in a remix, or one of your
// own, with the chords found for it as `loop`).
export function pair(B, ask, pick) {
  const own = pick(B.hooks), asked = ask.tune || B.hooks.find(h => h.id === ask.hook), hook = asked && B.loops.some(l => fits(asked, l)) ? asked : own, on = B.loops.filter(l => fits(hook, l)), first = pick(on), loop = ask.loop?.chords ? ask.loop : on.find(l => l.id === ask.loop) || first;
  return { hook, loop, lead: fits(hook, loop) };
}
// Another tune for the same loop, one of those that sit on it: a verse's own. [tune, its notes], or null.
export function second(list, loop, ask, pick) {
  const on = list.map(h => [h, fits(h, loop)]).filter(q => q[1]), own = on.length ? pick(on) : null;
  return ask?.notes ? [ask, ask.notes] : on.find(q => q[0].id === ask) || own;
}
// Nothing plays over C6, where every instrument turns thin and shrill (Jay 10-30): what would goes an octave down, all of it.
// (`shine`: a layer far under its lead that is a part of its sound, as an overtone is.)
const TOP = 84;
// Parts and their instruments together, the notes moved to the song's key.
export function bound(P, band, kits, key, sections, bars, more) {
  const parts = [], hand = id => P.rides[id] && { vol: sections.flatMap(S => { const d = P.rides[id][S.i] || 0; return [[S.at * 4, d], [(S.at + S.bars) * 4 - 0.05, d]]; }) };
  for (const [id, notes] of P.parts) {
    const who = band.parts[id] ? id : id.replace(/\d+$/, ''), its = band.parts[who], spec = P.cast?.(who, its) || its;
    if (!its) throw new Error(`${band.id} has nobody for ${id}`);
    let high = -Infinity;
    for (const q of notes) high = Math.max(high, q.m ?? (Array.isArray(q.ms) ? Math.max(...q.ms) : -Infinity));
    (Array.isArray(spec) ? spec : [spec]).forEach((one, i) => {
      let move = one.play === 'drums' || one.play === 'sound' ? null : key + (one.up || 0);
      if (move !== null && !one.shine) while (high + move > TOP) move -= 12;
      parts.push({ id, key: `${who}.${i}`, ...one, ...hand(id), notes: move === null ? notes : notes.map(q => ({ ...q, ...(q.m != null ? { m: q.m + move } : { ms: q.ms.map(m => m + move) }) })) });
    });
  }
  const groups = Object.keys(P.sweeps).length ? { ...band.groups, ...Object.fromEntries(Object.entries(P.sweeps).map(([g, lp]) => [g, { ...band.groups?.[g], lp }])) } : band.groups;
  return { bpm: P.bpm, beats: bars * 4, key, sections, parts, kicks: P.kicks, kit: { ...kits[band.kit], ...(band.sounds || {}) }, groups, rooms: band.rooms, master: band.master, band: band.id, fills: P.fills, cuts: P.cuts, ...more };
}
// One of a genre's forms, among those that come out near three minutes at this tempo.
export const formOf = (forms, bpm, pick) => { const secs = f => (f.reduce((a, q) => a + q[1], 0) * 240) / bpm, on = forms.filter(f => secs(f) > 160 && secs(f) < 232), near = [...forms].sort((a, b) => Math.abs(secs(a) - 195) - Math.abs(secs(b) - 195)); return pick(on.length ? on : near.slice(0, 1)); };
// The song's form as sections with where they start.
export const laid = (form, bpm, ask = {}) => { let at = 0; return (ask.seconds ? sized(form, bpm, ask.seconds) : form).map(([kind, bars, how = {}], i) => { const s = { kind, bars, at, i, ...how }; at += bars; return s; }); };
// A form near another length: made longer by going round its middle again, shorter by leaving sections of it out;
// the opening, the last hook and the ending stay. (At the least: that hook and the ending.)
export function sized(form, bpm, seconds) {
  const want = (seconds * bpm) / 240, sum = f => f.reduce((a, q) => a + q[1], 0), tune = new Set(['hook', 'drop', 'theme', 'head']), last = form.length - 2 - [...form].slice(0, -1).reverse().findIndex(q => tune.has(q[0]));
  let from = last;
  while (from > 1 && tune.has(form[from - 1][0])) from--;
  const open = form.slice(0, 1), end = form.slice(last), middle = form.slice(1, last), out = [...middle];
  // (Once round is everything between the opening and the last run of hooks.)
  const once = form.slice(1, from);
  while (sum(open) + sum(out) + sum(end) < want && once.length) out.splice(from - 1, 0, ...once);
  const near = f => Math.abs(sum(f) - want);
  let best = [...open, ...out, ...end];
  // (Section by section out of the middle, the later ones first, while that brings it nearer; then the opening.)
  for (let k = out.length - 1; k >= 0; k--) { const less = [...open, ...out.slice(0, k), ...out.slice(k + 1), ...end]; if (sum(best) > want && near(less) < near(best)) out.splice(k, 1), (best = less); }
  if (out.length) return best;
  // (Still longer than asked: without its opening, then its last hook once through, not twice, straight into the ending, and that half as long.)
  for (const less of [f => f.slice(1), f => f.map(q => (tune.has(q[0]) && q[1] > 8 ? [q[0], 8, ...q.slice(2)] : q)), f => f.filter((q, i) => tune.has(q[0]) || i === f.length - 1 || i < f.findIndex(x => tune.has(x[0]))), f => f.map((q, i) => (i === f.length - 1 && q[1] > 4 ? [q[0], q[1] / 2, ...q.slice(2)] : q))])
    if (near(less(best)) < near(best)) best = less(best);
  return best;
}
// A drummer's letters (lib/grooves.mjs): the part each is on, and its sound in the kit.
export const LETTERS = { k: ['kick', 'k'], s: ['snare', 's'], x: ['snare', 'x'], h: ['hats', 'h'], o: ['hats', 'o'], p: ['hats', 'p'], r: ['cymbal', 'r'], b: ['cymbal', 'b'], c: ['cymbal', 'c'], d: ['cymbal', 'd'], t: ['toms', 't'], m: ['toms', 'm'], f: ['toms', 'f'] };

// How long each sweep into the next section is, in sixteenths: it starts that much before the bar it leads to.
export const LEAD = { suck: 12, rise: 64, rise2: 32 };

// ---- The hands ----

// What a programmed drum's letter is played on. (h o hats, p q two small things, z a shaker, r a ride, c a crash.)
// A figure is a roll: over how many sixteenths, how many hits.
const ROLL = { 3: [2, 3], 4: [2, 4], 6: [4, 6], 8: [4, 8] };
const ON = { k: 'kick', s: 'snare', x: 'snare', h: 'hats', o: 'hats', p: 'perc', q: 'perc', z: 'shake', r: 'cymbal', c: 'cymbal', t: 'toms', m: 'toms', f: 'toms' };
// Each puts one part on the page, from bar `from` of a section for `n` bars. (LO: the bass's lowest note, in the key it is written in.
// C2, 36, for a band: lower, a recorded string growls and a phone plays nothing; a club's sub goes down to E1, 28.)
export function hands(P, { R, LO }) {
  const upTo = (S, from, n) => n ?? S.bars - from;
  const H = {
    // A programmed beat: a line for each drum; `skip` leaves some out.
    beat(S, lines, { from = 0, n, skip = '', v = 1 } = {}) {
      for (const [d, line] of Object.entries(lines)) if (!skip.includes(d)) marks(line, upTo(S, from, n), hits((s, c) => H.strike(d, (S.at + from) * 16 + s, c, v * (0.93 + 0.07 * R.random()))));
    },
    // One mark of a drum's line. (A roll swells into the beat after it, or dies away from the one before, a bar about.)
    strike(d, at, c, v) {
      const [over, times] = ROLL[c] || [0, 1];
      for (let i = 0; i < times; i++) { const u = times > 1 ? i / (times - 1) : 0; P.hit(ON[d], at + (over * i) / times, d, (times > 1 ? 0.42 + 0.36 * (at % 32 < 16 ? u : 1 - u) : HARD[c]) * v); }
    },
    // A drummer's bars, round and round; `skip` leaves out what the machine beside him plays.
    live(S, bars, { from = 0, n, skip = '', v = 1, ghost = 1 } = {}) { for (let b = 0, e = upTo(S, from, n); b < e; b++) H.bar(S.at + from + b, bars[b % bars.length], { skip, v, ghost }); },
    bar(at, text, { skip = '', v = 1, ghost = 1, from = 0 } = {}) {
      for (const q of hitsOf(text)) { if (skip.includes(q.l) || q.s < from) continue; const [id, s] = LETTERS[q.l]; P.hit(id, at * 16 + q.s, s, v * (q.l === 'k' ? (q.v > 0.25 ? 0.6 + 0.4 * q.v : 0.45) : q.l === 's' ? (q.v > 0.5 ? 0.7 + 0.3 * q.v : q.v * 0.85 * ghost) : q.l === 'x' ? 0.5 + 0.45 * q.v : 0.32 + 0.6 * q.v), q.ms ? { ms: q.ms } : {}); }
    },
    // A bass line: R the root, O an octave over it, 5 its fifth (under it if it can), 3 and 7 the chord's own, n a step into the next chord, c a half step into it, u a half step into it from above, - held.
    bass(S, chords, pattern, { from = 0, n, id = 'bass', v = 0.85, gap = 0.02, lo = LO, slide = 0 } = {}) {
      marks(pattern, upTo(S, from, n), (s, c, len) => {
        const k = from * 16 + s, q = under(chords, k), next = under(chords, (k + 16 - (k % 16)) % (S.bars * 16)) || q, root = deep(q.bass, lo), to = deep(next.bass, lo), own = (a, b) => (q.tone.has((q.bass + a) % 12) ? a : b);
        const m = c === 'O' ? root + 12 : c === '5' ? root + (q.tone.has((q.bass + 6) % 12) && !q.tone.has((q.bass + 7) % 12) ? 6 : 7) - (root - 5 >= lo ? 12 : 0) : c === '3' ? root + own(4, 3) : c === '7' ? root + own(11, 10) - (root - 2 >= lo ? 12 : 0) : c === 'n' ? stepUnder(to + (to - root < -6 ? 12 : 0), 0) : c === 'c' ? to + (to - root < -6 ? 12 : 0) - 1 : c === 'u' ? to - (to - root > 6 ? 12 : 0) + 1 : root;
        P.note(id, S.at * 16 + k, Math.min(len, S.bars * 16 - k), m, v * (s % 16 === 0 ? 1 : s % 4 === 0 ? 0.95 : 0.88), { gap, ...(slide && c === 'O' ? { from: -12 } : {}) });
      });
    },
    // Chords in a rhythm: X a hit, x a softer one, > the next chord, early and over the bar line, - held.
    chords(S, chords, pattern, { from = 0, n, id = 'chords', v = 0.8, gap = 0.015, up = 0, top = 0, least = 1 } = {}) {
      marks(pattern, upTo(S, from, n), (s, c, len) => {
        const k = from * 16 + s, now = under(chords, k), q = (c === '>' && under(chords, now.s + now.n)) || now, ms = top ? q.notes.slice(-top) : q.notes;
        for (const m of ms) P.note(id, S.at * 16 + k, Math.max(least, Math.min(len, q.s + q.n - k)), m + up, v * (c === 'x' ? 0.72 : 1) * (s % 16 === 0 ? 1 : 0.92), { gap });
      });
    },
    // Chords held as long as they last.
    pad(S, chords, { from = 0, n, id = 'pad', v = 0.6, up = 0 } = {}) { const a = from * 16, b = a + upTo(S, from, n) * 16; for (const c of chords) { const s = Math.max(a, c.s), e = Math.min(b, c.s + c.n); if (e > s) for (const m of c.notes) P.note(id, S.at * 16 + s, e - s, m + up, v); } },
    // A figure on the chord's own notes: 0 to 3 from below, 4 to 7 the same an octave up, - held.
    riff(S, chords, pattern, { from = 0, n, id = 'riff', v = 0.75, least = 2, up = 0 } = {}) {
      marks(pattern, upTo(S, from, n), (s, c, len) => { const k = from * 16 + s, q = under(chords, k), i = +c, z = q.notes.length, j = i % 4; P.note(id, S.at * 16 + k, Math.max(least, len), q.notes[j % z] + 12 * (Math.floor(i / 4) + Math.floor(j / z)) + up, v * (s % 4 ? 0.88 : 1)); });
    },
    // The bass holding each chord's root.
    roots(S, chords, { from = 0, n, id = 'bass', v = 0.75, gap = 0.03 } = {}) { const a = from * 16, b = a + upTo(S, from, n) * 16; for (const c of chords) { const s = Math.max(a, c.s), e = Math.min(b, c.s + c.n); if (e > s) P.note(id, S.at * 16 + s, e - s, deep(c.bass, LO), v, { gap }); } },
    // A tune. (`slide`: how far a note marked ~ comes from.)
    sing(id, bar, notes, v = 0.9, { up = 0, gap = 0.01, slide = -2 } = {}) { for (const q of notes) P.note(id, bar * 16 + q.s, q.n, q.m + up, v * (q.how === "'" ? 1.08 : q.s % 8 === 0 ? 1 : 0.94), { gap, ...(q.how === '~' ? { from: slide } : {}) }); },
    // The tune with a second voice under it, from sixteenth `after` on.
    under(id, bar, notes, chords, v = 0.7, { after = 0, up = 0 } = {}) { const bars = (chords.at(-1).s + chords.at(-1).n) / 16; for (const q of notes) if (q.s >= after) P.note(id, bar * 16 + q.s, q.n, below(q.m, under(chords, q.s % (bars * 16))) + up, v, { gap: 0.01 }); },
    // A few words between a verse's lines: in each of these bars, one of the written licks that sits on its chord.
    answer(id, S, chords, licks, at, v = 0.75) {
      for (const b of at) { const on = licks.map(tune).filter(l => !strays(l.map(q => ({ ...q, s: q.s + b * 16 })), chords).length); if (on.length) H.sing(id, S.at + b, R.choice(on), v); }
    },
    // Home: the loop's first chord, struck in the last bar and left to ring.
    close(S, chords, ids, { v = 0.75, long = 24, bass = 0, kick = true } = {}) {
      const s = (S.at + S.bars - 1) * 16;
      for (const id of ids) for (const m of chords[0].notes) P.note(id, s, long, m, v);
      if (bass) P.note('bass', s, bass, deep(chords[0].bass, LO), v);
      if (kick) P.hit('kick', s, 'k', 0.85);
    },
    // Nothing from some parts between two sixteenths: what starts there goes, what is held into it stops.
    cut(ids, from, to) { P.cuts.push({ ids, from: from / 4, to: to / 4 }); for (const id of ids) { const l = P.parts.get(id); if (l) for (let i = l.length - 1; i >= 0; i--) { if (l[i].t >= from / 4 - 0.01 && l[i].t < to / 4 - 0.01) l.splice(i, 1); else if (l[i].d && l[i].t < from / 4 && l[i].t + l[i].d > from / 4) l[i].d = from / 4 - l[i].t; } } },
    // A snare that comes faster and louder up to the end of a section, over its last `n` bars.
    build(S, n = 4, { s = 's', v = 1, stop = 4 } = {}) { const all = n * 16, a = (S.at + S.bars) * 16 - all; for (let b = 0; b < n; b++) P.turn(a / 16 + b, 'build'); for (let q = 0; q < all - stop; q += q < all / 2 ? 4 : q < all * 0.75 ? 2 : 1) P.hit(ON[s], a + q, s, v * (0.35 + 0.5 * (q / all))); },
    // One written bar of drums before the next section.
    fill(S, bars, { v = 0.9 } = {}) { const lines = R.choice(bars); P.turn(S.at + S.bars - 1); for (const [d, line] of Object.entries(lines)) marks(line, 1, hits((s, c) => H.strike(d, (S.at + S.bars - 1) * 16 + s, c, v))); },
    fx(bar, s, v = 0.8) { P.hit('fx', bar * 16 - (LEAD[s] || 0), s, v); },
    // A record's dust, four bars at a time: before the band is in, never over it.
    dust(S) { for (let b = 0; b < S.bars; b += 4) P.hit('dust', (S.at + b) * 16, 'dust', 1, { d: Math.min(4, S.bars - b) * 4 }); }
  };
  return H;
}
