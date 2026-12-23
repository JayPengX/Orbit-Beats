// A song round your own pieces: the beat, tune, bass line and chords made in
// 樂器, in a song one of the genres' bands plays (lib/writer.mjs). They stay
// as you made them: your beat where the song has its drums, your tune as its
// hook, your bass and chords under it; the band brings the rest (its fills
// and breaks, its other parts, the form). They travel in the song's recipe,
// packed small (`own`), so any phone makes the same song from it. No DOM.
//
//   ownOf(clips, turn)       clips of lib/synth.mjs, the oldest first -> { beat, beat2, tune, tune2, bass, chords }, each packed, or null
//   ownFrom(own)             the same as it came from somewhere else, checked, or null
//   withOwn(own, …)          the song written with it (lib/writer.mjs asks)
//   stylesFor(clips, styles, bpm, tempoOf)   the genres for songs on them, the best first
//
// A beat packed: { k: whose drums ('trap/bells'), w, h: swing and shuffle, p: its 808's note, u: [bar], o }, a bar a letter
// a lane and its sixteen steps as eight; notes: { i: instrument, w, h, k: key ('9m', '0'), u: [bar], o }, a bar six letters
// a note (step, note, length, kind). `u` each different bar once, `o` which comes when.

import { makeRng } from '../engine.mjs';
import { ALL_DRUMS, INSTRUMENTS, INSTRUMENT_ROLE, STEPS, chordOf, clipEmpty } from './synth.mjs';
import { chain, chordsOver, fits, hookNotes, nameOf, strays, under } from './songs/book.mjs';
import { clockOf, deep, minorOf } from './songs/page.mjs';
import { kindOf, laneOf, lanesOf, spareOf } from './lanes.mjs';

// ---- Packed ----

const MOST = 32, LINES = 16;   // bars of a beat, and of notes (a hook, and what its verse has)
const r3 = v => Math.round(v * 1000) / 1000;
const once = bars => { const u = [...new Set(bars)]; return { u, o: bars.map(b => u.indexOf(b).toString(36)).join('') }; };
const clock = c => ({ ...(c.swing && { w: r3(c.swing) }), ...(c.shuffle && { h: r3(c.shuffle) }) });
// (A lane's letter is its place in ALL_DRUMS: that order is in songs people keep.)
const packBeat = c => ({
  ...(c.kit && { k: c.kit }), ...clock(c), ...(c.steps.sub?.some(Boolean) && { p: c.pitch || 33 }),
  ...once(Array.from({ length: Math.min(MOST, c.bars) }, (_, b) => ALL_DRUMS.map((lane, i) => { const row = (c.steps[lane] || []).slice(b * STEPS, (b + 1) * STEPS); return row.some(Boolean) ? i.toString(36) + Array.from({ length: 8 }, (_, k) => ((row[2 * k] || 0) * 4 + (row[2 * k + 1] || 0)).toString(16)).join('') : ''; }).join('')))
});
const packNotes = c => ({
  i: c.inst, ...clock(c), k: `${c.key?.tonic ?? 9}${c.key?.minor ?? true ? 'm' : ''}`,
  ...once(Array.from({ length: Math.min(LINES, c.bars) }, (_, b) => c.notes.filter(n => Math.floor(n.step / STEPS) === b).sort((x, y) => x.step - y.step || x.midi - y.midi).slice(0, 64).map(n => (n.step % STEPS).toString(36) + n.midi.toString(36).padStart(2, '0') + Math.min(64, n.len || 1).toString(36).padStart(2, '0') + ((n.chord ? 1 : 0) + (n.lv === 2 ? 2 : n.lv === 3 ? 4 : 0))).join('')))
});

// What a clip is in a song: its beat, its bass line, its chords (most of it three notes and more at once), or a tune.
export function partOfClip(c) {
  if (c.kind === 'drums') return 'beat';
  if (INSTRUMENT_ROLE[c.inst] === 'bass') return 'bass';
  const at = new Map();
  for (const n of c.notes) at.set(n.step, (at.get(n.step) || 0) + (n.chord ? 3 : 1));
  return [...at.values()].filter(n => n >= 3).length > at.size / 2 ? 'chords' : 'tune';
}
// (More of a kind than a song has a place for: the newest first, and `turn` 1, 2, … starts from the one before it, so a
// batch gets round to all of them. A second tune is the verse's, a second beat the quieter parts'.)
export function ownOf(clips, turn = 0) {
  const by = { beat: [], bass: [], chords: [], tune: [] };
  for (const c of clips) if (c && !clipEmpty(c)) by[partOfClip(c)].push(c);
  const nth = (l, k) => l[l.length - 1 - (k % l.length)], own = {};
  for (const [id, l] of Object.entries(by)) {
    if (!l.length) continue;
    const pack = id === 'beat' ? packBeat : packNotes;
    own[id] = pack(nth(l, turn));
    if (l.length > 1 && (id === 'beat' || id === 'tune')) own[`${id}2`] = pack(nth(l, turn + 1));
  }
  return Object.keys(own).length ? own : null;
}

// (What a song's recipe says may come from another phone, or an older or newer app: only what can be read is used.)
const BEAT = /^(?:[0-9a-v][0-9a-f]{8}){0,32}$/, NOTES = /^(?:[0-9a-f][0-3][0-9a-z][01][0-9a-z][0-5]){0,64}$/;
function read(p, re) {
  if (!p || !Array.isArray(p.u) || !p.u.length || p.u.length > MOST || !p.u.every(s => typeof s === 'string' && re.test(s)) || typeof p.o !== 'string' || !p.o || p.o.length > MOST || [...p.o].some(c => !(parseInt(c, 36) < p.u.length)) || p.u.every(s => !s)) return null;
  const num = (v, hi) => (Number.isFinite(v) && v > 0 ? Math.min(hi, v) : 0), w = num(p.w, 0.6), h = num(p.h, 0.8);
  return { u: p.u, o: p.o, ...(w && { w }), ...(h && { h }) };
}
const readBeat = p => { const b = read(p, BEAT); return b && { ...b, ...(/^[a-z]+\/[a-z0-9]+$/i.test(p.k) && { k: p.k }), ...(p.p >= 24 && p.p <= 48 && { p: p.p }) }; };
const readNotes = p => { const b = read(p, NOTES), key = /^(\d|1[01])(m?)$/.exec(p?.k); return b && { ...b, i: INSTRUMENTS.includes(p.i) ? p.i : 'keys', k: key ? key[0] : '9m' }; };
export function ownFrom(own) {
  const out = Object.fromEntries([['beat', readBeat], ['beat2', readBeat], ['tune', readNotes], ['tune2', readNotes], ['bass', readNotes], ['chords', readNotes]].map(([k, f]) => [k, f(own?.[k])]).filter(e => e[1]));
  return out.beat || out.tune || out.bass || out.chords ? out : null;
}
// Without its beat: for another genre, which has drums of its own.
export function noBeat(own) { const { beat: _, beat2: __, ...rest } = own || {}; return Object.keys(rest).length ? rest : null; }

// ---- Unpacked ----

const bars = p => [...p.o].map(c => p.u[parseInt(c, 36)]);
// How long it goes round for: one, two, four or eight bars and so on (three bars, and then its first again).
const round = n => { let p = 1; while (p < n) p *= 2; return p; };
const barAt = (list, b) => list[(b % round(list.length)) % list.length];
// Each bar's hits: [{ lane, s, lv }]
const beatOf = p => bars(p).map(text => { const out = []; for (let i = 0; i < text.length; i += 9) for (let k = 0; k < 8; k++) { const v = parseInt(text[i + 1 + k], 16); if (v >> 2) out.push({ lane: ALL_DRUMS[parseInt(text[i], 36)], s: 2 * k, lv: v >> 2 }); if (v & 3) out.push({ lane: ALL_DRUMS[parseInt(text[i], 36)], s: 2 * k + 1, lv: v & 3 }); } return out; });
const keyOf = p => { const [, t, m] = /^(\d+)(m?)$/.exec(p.k); return { tonic: +t, minor: Boolean(m) }; };
// Each bar's notes: [{ s, n, m, lv, held (of a chord) }], a chord's three notes each its own.
const notesOf = p => { const key = keyOf(p); return bars(p).map(text => { const out = []; for (let i = 0; i < text.length; i += 6) { const s = parseInt(text[i], 36), m = parseInt(text.slice(i + 1, i + 3), 36), n = Math.max(1, parseInt(text.slice(i + 3, i + 5), 36)), f = +text[i + 5], lv = f & 2 ? 2 : f & 4 ? 3 : 1; for (const q of f & 1 ? chordOf(m, key) : [m]) out.push({ s, n, m: q, lv }); } return out; }); };
// Both as they go over some bars, from the first: [{ …, s }], s from there.
const over = (list, n) => Array.from({ length: n }, (_, b) => barAt(list, b).map(q => ({ ...q, s: q.s + b * STEPS }))).flat();

// ---- What the songbook is asked for ----

const mod = (a, n) => ((a % n) + n) % n;
// The key the song is written in, in half steps from C major or A minor, so your notes sound where you put them.
const placeOf = ({ tonic, minor }) => mod((minor ? tonic - 9 : tonic) + 8, 12) - 8;
// A tune of yours as a hook: round and round to eight bars. (One bar of it stops for breath in every fourth.) Its highest
// note where a tune can be heard over a band: the octave you wrote it in, unless that's under G4 or over C6.
function hookOf(list, K, id) {
  const one = list.length === 1, notes = over(list, 8).filter(q => !(one && q.s % 64 >= 56)).map(q => ({ ...q, n: Math.min(q.n, 128 - q.s), m: q.m - K }));
  if (one) for (const q of notes) if (q.s % 64 >= 48) q.n = Math.min(q.n, 8 - (q.s % 16));
  const top = Math.max(...notes.map(q => q.m)) + K, by = 12 * (top > 84 ? -Math.ceil((top - 84) / 12) : top < 67 ? Math.ceil((67 - top) / 12) : 0);
  for (const q of notes) q.m += by;
  return { id, notes };
}

// (Four notes to a chord at the least, its lowest again on top of a triad: some genres' hands play all four one by one.)
const four = loop => ({ ...loop, chords: loop.chords.map(c => (c.notes.length > 3 ? c : { ...c, notes: [...c.notes, c.notes[0] + 12] })) });
// Your chords as a loop of the songbook's: each by name, voiced by the hand that voices all of them, for as long as it lasts
// (to the beat: one played just before the bar line is the next bar's).
function loopOf(list, K) {
  const all = round(Math.min(8, list.length)) * STEPS, at = new Map();
  for (const q of over(list, all / STEPS)) { if (!at.has(q.s)) at.set(q.s, new Set()); at.get(q.s).add(q.m - K); }
  const found = [...at].sort((a, b) => a[0] - b[0]).map(([s, ms]) => ({ s, ms: [...ms].sort((a, b) => a - b) })), full = found.filter(e => new Set(e.ms.map(m => mod(m, 12))).size > 2), out = [];
  for (const { s, ms } of full) {
    const from = out.length ? Math.round(s / 4) * 4 : 0, name = nameOf(ms);
    if (from >= all || out.at(-1)?.name === name) continue;
    if (out.at(-1)?.from === from) out.at(-1).name = name; else out.push({ from, name });
  }
  const same = out.filter((q, i) => q.name !== out[i - 1]?.name);
  return same.length ? four(chain('own', same.map((q, i) => `${q.name}:${((same[i + 1]?.from ?? all) - q.from) / STEPS}`).join(' '))) : null;
}

// Chords for a tune or a bass line that has none: a loop from the genre's book (or another's) that it sits on, else one
// found for it, chord by chord. The seed says which, of those that will do.
const RICH = new Set(['lofi', 'jazz', 'bossa', 'hiphop', 'citypop', 'house', 'dnb', 'ambient']), SLOW = new Set(['dnb', 'trap', 'ambient']);
// (A tune written with no chords in mind may touch a note outside them now and then; never one a half step over theirs.)
const lies = (notes, loop) => { const c = chordsOver(loop, 8), off = strays(notes, c); return off.length <= notes.length / 8 && !off.some(q => under(c, q.s).tone.has(mod(q.m + 11, 12))); };
function loopFor({ tune, bass, minor }, { style, seed, SONGS }) {
  const R = makeRng(seed ^ 0x3c6ef372), rooted = l => !bass || chordsOver(l, 8).every(c => { const q = bass.find(b => b.s >= c.s && b.s < c.s + c.n); return !q || mod(q.m, 12) === c.bass; });
  const of = s => SONGS[s].BOOK.loops.filter(l => minorOf(l) === minor && (!tune || lies(tune, l)) && rooted(l)), mine = of(style);
  if (mine.length > 1) return R.choice(mine);
  // (Pop-punk's have no hand to play them, guitars take the roots: they stay its own.)
  const others = Object.keys(SONGS).filter(s => s !== style && s !== 'punk' && RICH.has(s) === RICH.has(style)).flatMap(of).map(four), found = harmonized({ tune, bass, minor }, { style, R });
  return R.choice([...mine, ...mine, ...R.sample(others.length, Math.min(3, others.length)).map(i => others[i]), found]);
}
// The way through the key's six chords that the notes like best: a chord a bar (two in D&B and trap, half a bar where the
// bass moves), at home at the start, ready to come round again at the end, never one chord for more than two bars; the second
// half another way than the first where the notes don't mind.
const CHORDS = { rich: ['Cmaj9', 'Dm9', 'Em7', 'Fmaj9', 'G13', 'Am9'], plain: ['Cadd9', 'Dm7', 'Em7', 'Fmaj7', 'G', 'Am7'] };
function harmonized({ tune, bass, minor }, { style, R }) {
  const long = SLOW.has(style) && !bass ? 32 : 8, notes = tune || [], span = q => (q.length ? Math.max(...q.map(x => x.s)) : 0);
  const names = CHORDS[RICH.has(style) ? 'rich' : 'plain'], book = chain('x', names.join(' ')).chords, same = l => l.every(q => l.some(x => x.s === (q.s + 64) % 128 && x.m === q.m)), all = long === 32 || !same(notes) || (bass && !same(bass)) ? 128 : 64, N = all / long, most = 32 / long;
  const likes = book.map((c, k) => Array.from({ length: N }, (_, u) => {
    let v = 0.3 * R.random();
    const from = u * long, to = from + long;
    for (const q of notes) {
      const len = Math.min(q.s + q.n, to) - Math.max(q.s, from), pc = mod(q.m, 12);
      if (len <= 0) continue;
      const w = (Math.min(8, len) / 4) * (q.s % 4 === 0 ? 1.25 : 0.8) * (q.s === from ? 1.3 : 1);
      v += w * (c.tone.has(pc) ? 1 : c.tone.has((pc + 11) % 12) ? -1.2 : c.soft.has(pc) ? 0.25 : -0.7);
    }
    const low = bass?.find(q => q.s >= from && q.s < to);
    if (low) { const pc = mod(low.m, 12); v += pc === c.bass ? 3 : c.tone.has(pc) ? 0.4 : -2; }
    if (u === 0) v += k === (minor ? 5 : 0) ? 0.7 : k === 5 || k === 3 ? 0.3 : 0;
    if (u === N - 1) v += k === 4 ? 0.4 : k === 2 || k === 1 ? 0.15 : 0;
    return v;
  }));
  // (The best way to each chord at each place, and how long it has been held there.)
  const step = (a, b, u) => (a === b ? (long === 8 && u % 2 ? 0.9 : -0.2) : (long === 8 && u % 2 ? -0.9 : 0) + ({ 5: 0.25, 7: 0.2, 2: 0.15, 10: 0.15 }[mod(book[b].bass - book[a].bass, 12)] || 0.1));
  let best = new Map(book.map((_, k) => [`${k}:1`, { v: likes[k][0], way: [k] }]));
  for (let u = 1; u < N; u++) {
    const next = new Map();
    for (const [at, { v, way }] of best) { const [a, held] = at.split(':').map(Number); for (let k = 0; k < book.length; k++) { const h = k === a ? held + 1 : 1; if (h > most) continue; const w = v + likes[k][u] + step(a, k, u) - (u >= N / 2 && way[u - N / 2] === k ? 0.8 : 0), id = `${k}:${h}`; if (!(next.get(id)?.v >= w)) next.set(id, { v: w, way: [...way, k] }); } }
    best = next;
  }
  const { way } = [...best.values()].reduce((a, b) => (b.v > a.v ? b : a)), out = [];
  for (const k of way) if (out.at(-1)?.[0] === k) out.at(-1)[1]++; else out.push([k, 1]);
  return four(chain(`found-${way.map(k => k + 1).join('')}`, out.map(([k, n]) => `${names[k]}:${(n * long) / STEPS}`).join(' ')));
}
// A hook of the songbook's for chords of yours: one of the genre's that sits on them, else another's, else the one of the
// genre's that leaves them least. (`asked`: the one a remix keeps.)
function hookFor(loop, asked, { style, seed, SONGS }) {
  const R = makeRng(seed ^ 0x1b873593), on = (s, far) => SONGS[s].BOOK.hooks.filter(h => fits(h, loop)).map(h => ({ id: far ? `${s}/${h.id}` : h.id, notes: fits(h, loop) })), first = x => (Array.isArray(x) ? x[0] : x), plain = h => hookNotes(first(h.a), first(h.turn), first(h.b));
  if (asked) return { id: asked.id, notes: fits(asked, loop) || plain(asked) };
  const mine = on(style), all = mine.length > 1 ? mine : [...mine, ...Object.keys(SONGS).filter(s => s !== style).flatMap(s => on(s, true))];
  if (all.length) return R.choice(all);
  const c = chordsOver(loop, 8), near = SONGS[style].BOOK.hooks.map(h => ({ id: h.id, notes: plain(h) })).map(h => ({ ...h, off: strays(h.notes, c).length })).sort((a, b) => a.off - b.off);
  return near[Math.floor(R.random() * Math.min(3, near.length))];
}

// ---- Who plays it ----

// Your instrument, as the genres' bands have it: [band, its part]. The ones none of them has are played by the band's own.
const SINGS = {
  piano: 'bossa/cafe:lead.0', rhodes: 'ballad/lamplight:soft.0', keys: 'citypop/glass:soft.0', vibes: 'bossa/vibes:lead.0', guitar: 'jazz/guitar:lead.0', nylon: 'bossa/guitars:lead.0', flute: 'bossa/flute:lead.0', erhu: 'chinese/lantern:solo.0',
  guzheng: 'chinese/courtyard:lead.0', strings: 'ballad/letters:solo.0', lead: 'dembow/piano:lead.0', pluck: 'house/glass:soft.0', supersaw: 'synthwave/drive:lead.0', chip: 'chiptune/hero:lead.0', marimba: 'dembow/marimba:soft.0', distgtr: 'punk/loud:lead.0',
  bell: 'dnb/liquid:bell.0', glass: 'trap/bells:lead.0', musicbox: 'trap/bells:lead.0', kalimba: 'dembow/marimba:soft.0', steel: 'dnb/liquid:bell.0', pad: 'dnb/deep:soft.0', harp: 'bossa/guitars:lead.0', choir: 'dnb/deep:soft.0', vox: 'kpop/air:lead.0'
};
const HOLDS = {
  piano: 'hiphop/piano:chords.0', rhodes: 'lofi/rhodes:chords.0', keys: 'citypop/glass:chords.0', organ: 'house/organ:chords.0', guitar: 'dembow/guitarra:chords.0', nylon: 'lofi/nylon:chords.0', strings: 'ballad/letters:pad.1', pad: 'dnb/dawn:pad.0', choir: 'dnb/dawn:pad.0',
  accordion: 'house/organ:chords.0', supersaw: 'kpop/bright:chords.0', lead: 'synthwave/drive:chords.0', pluck: 'kpop/neon:soft.0', chip: 'chiptune/hero:chords.0', vibes: 'jazz/vibes:lead.0', marimba: 'dembow/marimba:soft.0', bell: 'chiptune/town:chords.0', glass: 'chiptune/town:chords.0', musicbox: 'chiptune/town:chords.0', harp: 'lofi/nylon:chords.0'
};
const WALKS = { bass: 'citypop/night:bass', upright: 'lofi/rhodes:bass', subbass: 'trap/keys:bass', bass808: 'trap/bells:bass', tri: 'chiptune/hero:bass', acid: 'house/glass:bass', slap: 'kpop/gloss:bass' };
const DEEP = new Set(['subbass', 'bass808', 'reese', 'acid', 'tri']);
// (In the band's own room, and as loud as what it stands in for: a tune is a tune in every genre.)
function castOf(own, style, SONGS) {
  const find = at => { const [id, part] = at.split(':'), [s, b] = id.split('/'), [name, i] = part.split('.'), all = [].concat(SONGS[s].BANDS.find(x => x.id === b).parts[name]); return (i ? [all[+i]] : all).map((spec, k) => ({ ...spec, of: `${id}:${name}.${i ?? k}` })); };
  const [sing, hold, low] = style === 'dnb' ? ['bell', 'keys', 'sub'] : ['lead', 'chords', 'bass'], cast = {};
  if (SINGS[own.tune?.i]) cast[sing] = { who: find(SINGS[own.tune.i]), near: [-20.5, -17.5], group: 'lead' };
  if (HOLDS[own.chords?.i]) cast[hold] = { who: find(HOLDS[own.chords.i]), near: [-22, -18.5], group: 'music' };
  if (WALKS[own.bass?.i]) { cast[low] = { who: find(WALKS[own.bass.i]), group: 'bass' }; if (style === 'dnb') cast.reese = { who: [] }; }
  return (id, its) => {
    const c = cast[id], first = [].concat(its)[0];
    if (!c) return null;
    const { plate, echo, room, duck, duckFor } = first || {}, all = [].concat(its).reduce((a, s) => a + 10 ** ((s.lv ?? -40) / 10), 0), lv = c.near && Math.max(c.near[0], Math.min(c.near[1], 10 * Math.log10(all)));
    return c.who.map((s, k) => ({ ...s, group: c.group, key: `own-${id}.${k}`, ...(c.near && { lv, plate, echo, room, duck, duckFor }) }));
  };
}

// ---- The song ----

const feelOf = p => (p?.h ? { swing: 0, shuffle: Math.min(0.75, 0.5 + p.h / 4) } : p?.w ? { swing: p.w, shuffle: 0 } : null);
// `go(ask)`: the genre's writer; `kitSong(style, band)`: any song by a band, for its drums. -> the score, or with `ask.facts` what it is
export function withOwn(own, { seed, style, ask, go, kitSong, SONGS }) {
  const main = own.tune || own.chords || own.bass, key = main && keyOf(main), K = key && placeOf(key), to = { style, seed, SONGS }, low = own.bass && notesOf(own.bass).map(l => l.map(q => ({ ...q, m: q.m - K }))), subs = own.beat && !own.bass && bars(own.beat).some(b => /^(?:.{9})*7/.test(b)), more = { ...ask };
  // (The swing is your beat's, or the one you gave your notes; else the genre's own.)
  more.feel = own.beat ? feelOf(own.beat) || { swing: 0, shuffle: 0 } : feelOf(own.tune) || feelOf(own.chords) || feelOf(own.bass) || undefined;
  if (own.tune) more.tune = hookOf(notesOf(own.tune), K, 'own');
  let loop = own.chords ? loopOf(notesOf(own.chords), K) : null;
  loop ||= own.tune || low ? loopFor({ tune: more.tune?.notes, bass: low && over(low, 8), minor: key.minor }, to) : null;
  if (loop) more.loop = loop;
  if (loop && !own.tune) more.tune = hookFor(loop, ask.tune, to);
  more.jam = Boolean(own.bass || own.chords || subs);
  // (A second tune of yours is what the verse has, where it sits on the same chords.)
  const rest = own.tune && (own.tune2 ? notesOf(own.tune2) : own.tune.o.length > 8 ? notesOf(own.tune).slice(8) : null), verse = rest && hookOf(rest, K, 'own2');
  if (verse && lies(verse.notes, loop)) more.verse = verse;
  more.cast = castOf(own, style, SONGS);
  if (main) more.shift = K - go({ ...more, shift: 0, facts: true }).key + (ask.shift || 0);
  const it = go(more);
  if (key) it.minor = key.minor;
  if (ask.facts) return it;
  it.style = style;
  const used = loop || SONGS[style].BOOK.loops.find(l => l.id === it.info.loop);
  if (more.feel) Object.assign(it, more.feel);
  if (own.tune) accents(it, more.tune.notes);
  if (own.chords) comped(it, own.chords, used, ask.shift || 0);
  if (own.bass) bassed(it, notesOf(own.bass), used, ask.shift || 0, DEEP.has(own.bass.i));
  if (own.beat) drummed(it, own, used, kitSong);
  return it;
}

// Where the song is all there: its verses and hooks, whatever the genre calls them.
const FULL = new Set(['verse', 'hook', 'drop', 'groove', 'riff']), HOOK = new Set(['hook', 'drop']);
const LIFT = [0, 0.8, 0.95, 0.5];   // how hard a normal hit, an accent and a soft one is
const barOf = t => Math.floor(t / 4 + 0.01);

// The notes you leaned on, or touched lightly, in the tune.
function accents(score, notes) {
  if (notes.every(q => q.lv === 1)) return;
  const at = clockOf(score), by = new Map();
  for (const S of score.sections) for (let b = 0; b < S.bars; b += 8) for (const q of notes) by.set(Math.round(at((S.at + b) * STEPS + q.s) * 500), q.lv);
  for (const p of score.parts) if (p.id === 'lead' || p.id === 'bell') p.notes = p.notes.map(q => ({ ...q, v: q.v * [1, 0.88, 1, 0.6][by.get(Math.round(q.t * 500)) || 0] }));
}

// The bars of a song's full sections where the band stands on this loop: only there is a line of yours in its place.
function standing(score, loop) {
  const low = score.parts.find(p => p.group === 'bass' && !p.up) || score.parts.find(p => p.group === 'bass'), on = new Map();
  for (const S of score.sections) {
    if (!FULL.has(S.kind)) continue;
    const c = chordsOver(loop, S.bars), root = b => mod(under(c, b * STEPS).bass + score.key, 12), own = Array.from({ length: S.bars }, (_, b) => (low?.notes || []).filter(q => barOf(q.t) === S.at + b)), played = own.map((l, b) => (l.length ? l.some(q => { const s = Math.min(S.bars * STEPS - 1, Math.max(0, Math.round((q.t - S.at * 4) * 4))); return mod(q.m, 12) === mod(under(c, s).bass + score.key, 12) || mod(q.m, 12) === root(b); }) : null)), n = played.filter(x => x !== null).length;
    if (n && played.filter(Boolean).length >= 0.75 * n) for (let b = 0; b < S.bars; b++) on.set(S.at + b, { S, b, c, v: own[b].length ? own[b].reduce((a, q) => a + q.v, 0) / own[b].length : 0 });
  }
  return on;
}
// Some parts' notes in some bars, in place of what they had. (`cuts`: where the band stops for a moment, so do they.)
function put(score, parts, on, notes, stops) {
  const cuts = score.cuts.filter(c => c.ids.some(id => stops.has(id))), quiet = t => cuts.some(c => t >= c.from - 0.01 && t < c.to - 0.01), ends = q => Math.min(q.d, ...cuts.filter(c => q.t < c.from && q.t + q.d > c.from).map(c => c.from - q.t));
  const mine = notes.filter(q => !quiet(q.t)).map(q => ({ ...q, d: ends(q) }));
  for (const p of parts) {
    const kept = p.notes.filter(q => !on.has(barOf(q.t))).map(q => { const next = barOf(q.t) + 1; return q.t + q.d > next * 4 && on.has(next) ? { ...q, d: Math.min(q.d, next * 4 - q.t) } : q; });
    p.notes = [...kept, ...mine.map(q => ({ ...q, m: q.m + (p.up || 0) }))].sort((a, b) => a.t - b.t);
  }
}
// Your bass line where the band's was, as you wrote it. (Its lowest note no lower than a bass guitar's, or for a deep one a club's.)
function bassed(score, list, loop, shift, deepOne) {
  const on = standing(score, loop), at = clockOf(score), lows = list.flat().map(q => q.m), least = Math.min(...lows) + shift, by = 12 * (least < (deepOne ? 28 : 33) ? Math.ceil(((deepOne ? 28 : 33) - least) / 12) : least > 50 ? -Math.ceil((least - 50) / 12) : 0), notes = [];
  for (const [bar, { S, b, v }] of on) if (v) for (const q of barAt(list, b)) { const s = bar * STEPS + q.s, e = Math.min(s + q.n, (S.at + S.bars) * STEPS); notes.push({ t: at(s), d: Math.max(0.05, at(e) - at(s) - 0.02), m: q.m + shift + by, v: Math.min(1, v * [1, 0.97, 1.08, 0.7][q.lv]) }); }
  put(score, score.parts.filter(p => p.group === 'bass'), new Set([...on].filter(([, x]) => x.v).map(([bar]) => bar)), notes, new Set(['bass', 'sub', 'reese']));
}
// Your chords in your own rhythm in the hooks, where you gave them one: more than a chord held for a bar.
function comped(score, own, loop, shift) {
  const list = notesOf(own), hits = list.map(l => new Set(l.map(q => q.s)).size), part = score.parts.filter(p => p.id === (score.style === 'dnb' ? 'keys' : 'chords'));
  if (!part.length || hits.reduce((a, n) => a + n, 0) < 1.5 * list.length) return;
  const on = new Map([...standing(score, loop)].filter(([, x]) => HOOK.has(x.S.kind))), at = clockOf(score), all = list.flat().map(q => q.m), mid = all.reduce((a, m) => a + m, 0) / all.length + shift, by = 12 * Math.round((62 - mid) / 12), notes = [];
  for (const [bar, { S, b }] of on) for (const q of barAt(list, b)) { const s = bar * STEPS + q.s, e = Math.min(s + q.n, (S.at + S.bars) * STEPS); notes.push({ t: at(s), d: Math.max(0.05, at(e) - at(s) - 0.02), m: q.m + shift + (Math.abs(mid - 62) > 9 ? by : 0), v: [1, 0.8, 0.95, 0.55][q.lv] }); }
  put(score, part, new Set(on.keys()), notes, new Set(['chords', 'keys']));
}

// ---- Your beat in the song ----

// Bar by bar, where the genre has its drums: your lanes of the kinds it plays there (all of them in a hook), its fills and
// builds its own, and what your beat leaves out a hook's drummer still plays. On the drums you made it on.
function drummed(score, own, loop, kitSong) {
  const at = clockOf(score), beats = [own.beat, own.beat2 || own.beat].map(p => ({ p, bars: beatOf(p), n: p === own.beat ? '' : '2' })), kinds = new Set(beats[0].bars.flat().map(q => kindOf(q.lane))), low = own.bass ? null : standing(score, loop);
  const parts = score.parts.filter(p => p.play === 'drums'), theirs = new Map(), hits = parts.flatMap(p => p.notes.map(q => { const lane = laneOf(score.style, q.s), h = { q, p, kind: lane ? kindOf(lane) : 'crash', small: q.s === 'z' || q.s === 'q' }, b = barOf(q.t); if (!theirs.has(b)) theirs.set(b, []); theirs.get(b).push(h); return h; }));
  const mean = l => l.reduce((a, h) => a + h.q.v, 0) / (l.length || 1), loud = l => mean(l.filter(h => h.kind === 'low' || h.kind === 'mid').length ? l.filter(h => h.kind === 'low' || h.kind === 'mid') : l), most = Math.max(...score.sections.filter(S => HOOK.has(S.kind) && !S.thin).map(S => mean(Array.from({ length: S.bars }, (_, b) => theirs.get(S.at + b) || []).flat().filter(h => h.kind === 'low' || h.kind === 'mid'))), 0.01);
  const gone = new Set(), mine = [], sub = [], voices = new Map();
  let run = 0;
  score.sections.forEach((S, i) => {
    // (A section that goes on from one of its kind goes on with your beat too: all of a long one is heard.)
    run = score.sections[i - 1]?.kind === S.kind ? run + score.sections[i - 1].bars : 0;
    const whole = HOOK.has(S.kind) && !S.thin, beat = beats[whole || !own.beat2 ? 0 : 1];
    for (let b = 0; b < S.bars; b++) {
      const bar = S.at + b, their = (theirs.get(bar) || []).filter(h => h.kind !== 'crash'), turn = score.fills.get(bar), its = barAt(beat.bars, run + b);
      if (turn === 'build' || their.length < 3 || !its.length) continue;
      const has = new Set(their.map(h => h.kind)), soft = Math.max(0.75, Math.min(1, loud(their) / most)), fill = turn === 'fill';
      // (What of theirs stays: a fill's snare and toms; what your beat has none of; and as a hook grows, the shaker.)
      const stays = h => (fill && (h.kind === 'mid' || h.kind === 'tom')) || (!kinds.has(h.kind) && h.kind !== 'tom') || (whole && h.small && (S.more || S.last) && !its.some(q => q.lane === 'shaker' || q.lane === 'tamb'));
      for (const h of their) if (!stays(h)) gone.add(h.q);
      for (const { lane, s, lv } of its) {
        const kind = kindOf(lane);
        if (lane === 'sub') { if (low?.has(bar)) sub.push({ bar, s, lv, x: low.get(bar) }); continue; }
        if (fill ? kind === 'mid' || kind === 'tom' : !whole && !has.has(kind) && !(kind === 'tom' && has.has('mid')) && kind !== 'crash') continue;
        const t = at(bar * STEPS + s), touch = 1 + 0.04 * Math.sin(bar * 7.3 + s * 2.9 + lane.length * 1.7);
        mine.push({ id: `${beat.n}${lane}`, lane, kind, t, bar, whole, v: Math.min(1, LIFT[lv] * soft * touch * (lane === 'hat' && s % 2 ? 0.85 : 1)) });
      }
    }
  });
  if (!mine.length && !sub.length) return;
  // The band stops for a beat, and so do you.
  const STOPS = { kick: 'low', snare: 'mid', hats: 'top', perc: 'top', shake: 'top', toms: 'tom' }, stopped = q => score.cuts.some(c => q.t >= c.from - 0.01 && q.t < c.to - 0.01 && c.ids.some(id => id === 'break' || STOPS[id] === q.kind));
  // Each lane's sound: that of the kit you made it on, on that band's channel; one it hasn't got, another kit's.
  const kitOf = p => { const [style, band] = (p.k || '').split('/'); return kitSong(style, band) || kitSong(score.style, score.band); }, kits = beats.map(b => { const song = kitOf(b.p); return { song, lanes: lanesOf(song) }; });
  const voiceOf = q => {
    if (!voices.has(q.id)) {
      const two = q.id[0] === '2', { song, lanes } = kits[two ? 1 : 0], it = lanes.get(q.lane), spare = it ? null : spareOf(q.lane), { vol: _, notes: __, ...channel } = it?.part || (q.lane === 'open' && lanes.get('hat')?.part) || { id: `own-${q.lane}`, group: 'drums', play: 'drums', db: spare.db, room: -16, tail: q.kind === 'crash' ? 3 : 1 };
      score.kit[`=${q.id}`] = it ? { ...song.kit[it.s], ...(song.kit[it.s].choke && { choke: [two ? '=2hat' : '=hat'] }) } : q.lane === 'open' && lanes.has('hat') ? { ...spare.sound, db: spare.db - (channel.db || 0), choke: [two ? '=2hat' : '=hat'] } : spare.sound;
      voices.set(q.id, { channel, at: `${two ? 2 : ''}${channel.id}`, db: (channel.db || 0) + (score.kit[`=${q.id}`].db || 0) });
    }
    return voices.get(q.id);
  };
  score.kit = { ...score.kit };
  const kept = mine.filter(q => !stopped(q)), own_ = new Map(), power = (db, v) => 10 ** ((db + 20 * 1.45 * Math.log10(Math.max(v, 0.01))) / 10);
  for (const q of kept) { const x = voiceOf(q); if (!own_.has(x.at)) own_.set(x.at, { ...x.channel, key: `own-${x.at}`, notes: [] }); own_.get(x.at).notes.push({ t: q.t, s: `=${q.id}`, v: q.v }); }
  // (Its kick and snare as loud as the ones they stand in for, within a few dB either way: a full beat would push the whole
  // song down, a sparse one get lost under a band that is used to more.)
  const heavy = k => k === 'low' || k === 'mid', hooks = new Set(kept.filter(q => q.whole).map(q => q.bar)), a = kept.filter(q => hooks.has(q.bar) && heavy(q.kind)).reduce((e, q) => e + power(voiceOf(q).db, q.v), 0), b = hits.filter(h => gone.has(h.q) && hooks.has(barOf(h.q.t)) && heavy(h.kind)).reduce((e, h) => e + power((h.p.db || 0) + (score.kit[h.q.s]?.db || 0), h.q.v), 0), down = a && b ? Math.max(-4, Math.min(3, 10 * Math.log10(b / a))) : 0;
  for (const p of parts) p.notes = p.notes.filter(q => !gone.has(q));
  for (const p of own_.values()) { const like = parts.find(x => x.id === p.id && x.vol); score.parts.push({ ...p, db: (p.db || 0) + down, notes: p.notes.sort((x, y) => x.t - y.t), ...(like && { vol: like.vol }) }); }
  score.parts = score.parts.filter(p => p.play !== 'drums' || p.notes.length);
  score.kicks = [...new Set([...parts.flatMap(p => p.notes).filter(q => q.s === 'k' && q.v > 0.6), ...kept.filter(q => q.kind === 'low' && q.v > 0.6)].map(q => q.t))].sort((x, y) => x - y);
  // An 808 in your beat is the song's bass, on the root of each chord.
  if (sub.length) {
    const on = new Set(sub.map(q => q.bar)), pitch = own.beat.p || 33, all = sub.map(q => ({ ...q, g: q.bar * STEPS + q.s })).sort((x, y) => x.g - y.g);
    put(score, score.parts.filter(p => p.group === 'bass'), new Set([...low.keys()].filter(bar => on.has(bar) || on.has(bar - 1) || on.has(bar + 1))), all.map((q, i) => { const { S, b, c } = q.x, end = Math.min(all[i + 1]?.g ?? Infinity, q.g + 12, (S.at + S.bars) * STEPS); return { t: at(q.g), d: Math.max(0.1, at(end) - at(q.g) - 0.02), m: deep(mod(under(c, b * STEPS + q.s).bass + score.key, 12), pitch - 5), v: [0, 0.9, 1, 0.65][q.lv] }; }), new Set(['bass', 'sub', 'reese']));
  }
}

// ---- Which genres ----

// The genre your beat was made in, if it's among those asked for; else the ones that go at your tempo (or at half or twice
// it), the nearest first: with a beat the first few alone, a different drummer's groove at a stranger tempo is no help to it.
export function stylesFor(clips, styles, bpm, tempoOf) {
  const beat = clips.filter(c => c.kind === 'drums' && !clipEmpty(c)).at(-1), own = beat?.kit?.split('/')[0];
  if (own && styles.includes(own)) return [own];
  const far = s => { const [lo, hi] = tempoOf(s), off = b => (b < lo ? lo / b : b > hi ? b / hi : 1) - 1; return Math.min(off(bpm), 0.02 + off(bpm * 2), 0.02 + off(bpm / 2)); }, all = styles.filter(s => !beat || s !== 'ambient'), by = [...(all.length ? all : ['kpop'])].sort((a, b) => far(a) - far(b)), near = by.filter(s => far(s) < 0.12);
  return near.length ? near : by.slice(0, 2);
}
