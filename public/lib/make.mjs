// What a song's made into: the radio's songs, from lib/writer.mjs's scores
// (lib/band.mjs plays them); 做歌's, from the kit in hand; 即興's band and
// takes; and out of any of them its WAV, its parts, a clip of one section, a
// game's charts. The page runs this in a worker (lib/maker.worker.mjs) so a
// song never freezes the screen, or here on the page where workers can't load
// modules; the tests call it directly. No DOM.
//
// Every call may wait: a song's recordings are asked for once it is written
// (setReader), so only what it plays is fetched. A song from before the
// writer is made by the maker of its time, lib/old/maker21.mjs, loaded when
// one is asked for.

import { makeSong, renderEvents, encodeWav, zipParts, loopBeats } from '../engine.mjs';
import { midiFile, scoreTracks, songTracks } from './midi.mjs';
import { ASKS, RADIO_SR, RADIO_V, cutOf, holdOf, isOld, radioId, songOf, stretchOf } from './radio.mjs';
import { writeSong } from './writer.mjs';
import { playScore } from './band.mjs';
import { dropTapes, isStereo, needsOf, seamed, tapePath, useTapes } from './tapes.mjs';
import { retime, clipSpan, partOf } from './remix.mjs';
import { BAND_ROLES, setOf } from './jamset.mjs';
import { laneOf } from './gridbook.mjs';
import { takenApart } from './jamband.mjs';
import { LOOPING, fromOffsets } from './jam.mjs';
import { chartsOf, soundsOf } from './game.mjs';
import { MIX, dbGain, master, mixOf } from './mix.mjs';
import { planCuts } from './rhythm.mjs';

// ---- The recordings ----

// How they are had: read([[path under samples/, 1 for both sides]], first: someone is waiting to hear it) -> { path: sound | null }
let read = async () => ({});
export const setReader = f => (read = f);
// Those in hand, the ones used last at the end: id -> bytes. (A song's are 5 to 20 MB: the next one of its genre finds some here.)
const held = new Map(), HOLD = 24e6;
const bytes = s => Object.values(s).reduce((a, x) => a + x.byteLength, 0);
async function inHand(scores, { from = 0, until = Infinity, first = false } = {}) {
  const ids = new Set(scores.flatMap(s => needsOf(s, until, from))), missing = [...ids].filter(id => !held.has(id));
  if (missing.length) {
    const got = await read(missing.map(id => [tapePath(id), isStereo(id) ? 1 : 0]), first), list = {};
    for (const id of missing) { const s = got[tapePath(id)]; if (!s) continue; if (s.x) seamed(id, s.x); list[id] = s; held.set(id, bytes(s)); }
    useTapes(list);
  }
  let all = 0;
  for (const id of ids) if (held.has(id)) { const b = held.get(id); held.delete(id); held.set(id, b); }
  for (const b of held.values()) all += b;
  for (const [id, b] of held) { if (all <= HOLD || ids.has(id)) break; held.delete(id); dropTapes([id]); all -= b; }
}
// Out of sight, between songs (lib/maker.mjs letGo): what is held of them let go, so the phone keeps the page (and the
// music) rather than closing it for memory. The next song asks again.
export function letGo() { dropTapes(); held.clear(); board = null; before?.letGo(); return true; }

// ---- Songs from before the writer ----

let before = null;
async function old(fn, args, first = false) {
  before ||= await import('./old/maker21.mjs');
  const { files, take } = before.needs(fn, args);
  if (files.length) take(await read(files.map(p => [p, 0]), first));
  return before[fn](...args);
}
const fromBefore = r => Boolean(r && ((r.print === 'radio' && r.radio && isOld(r.radio.seed)) || (r.band && isOld(r.band.seed))));

// ---- The radio's songs ----

// What a song is without making it: { style, bpm, key, seconds, plan }.
export async function facts(spec) {
  if (!isOld(spec.seed)) return songOf(spec);
  before ||= await import('./old/maker21.mjs');
  return before.facts(spec);
}
// A song, or a stretch of it (`from`, `until`, in beats), or some of its band (`part`: drums, bass, music or lead).
// (The sweeps and crashes between sections go with the drums; a part on its own is without them, and doesn't step aside for a kick it hasn't got.)
const groupOf = p => (p.id === 'fx' ? 'drums' : p.group || 'music');
async function played(spec, { from = 0, until = Infinity, part = 'all', stems = false, first = false } = {}) {
  const { score, info } = written(spec, part);
  await inHand([score], { from, until, first });
  const audio = playScore(score, RADIO_SR, { from, until, stems });
  if (spec.fade && until === Infinity) faded(audio, info);
  return { audio, score, info: { ...info, ...(until === Infinity && { seconds: audio.L.length / RADIO_SR }) } };
}
// Its notes, with everything chosen of it. -> { score, info }
function written(spec, part = 'all') {
  const info = songOf(spec);
  if (!info) throw new Error(`no song ${spec.seed} in ${spec.style}`);
  const { seed, style, mood = 'all' } = spec, asked = Object.fromEntries([...ASKS, 'mute', 'fade'].filter(k => spec[k] != null).map(k => [k, spec[k]])), score = writeSong({ seed, style, ...asked }), out = new Set(spec.mute || []);
  score.parts = score.parts.filter(p => !out.has(groupOf(p)) && (part === 'all' || (p.id !== 'fx' && groupOf(p) === part)));
  if (out.has('drums') || (part !== 'all' && part !== 'drums')) score.kicks = [];
  return { score, info: { ...info, mood, radio: { seed, mood, style, ...asked, v: RADIO_V } } };
}
// An ending that fades away: its last section down to nothing by its last bar's end. (`off`: this audio starts that many samples into the song.)
function faded(audio, info, off = 0) {
  const cut = cutOf(info, RADIO_SR) - off, from = Math.round(cut - ((info.plan.at(-1)[1] * 240) / info.bpm) * RADIO_SR), end = Math.min(audio.L.length, cut);
  for (const t of [audio, ...Object.values(audio.stems || {})]) {
    for (const x of [t.L, t.R]) for (let i = Math.max(0, from); i < end; i++) x[i] *= Math.cos(((i - from) / (cut - from)) * (Math.PI / 2)) ** 2;
    t.L = t.L.subarray(0, end); t.R = t.R.subarray(0, end);
  }
}
// (`as` 'blob', for a phone that plays the songs file by file: the WAV as a Blob, made here: a song's tens of megabytes
// copied into a Blob on the page held its thread while the music played.)
const wavOut = (audio, as) => { const wav = encodeWav(audio, 16); return as === 'blob' ? { blob: new Blob([wav], { type: 'audio/wav' }) } : { wav }; };

// The radio's next song, whole: to its cut (`seconds`, its last bar's end) and what rings on after it (`ring`, seconds),
// which the stream plays under the next song's start (lib/tape.mjs tapeFeed); a song tapped or skipped to starts as it is.
// Files: the ring's first second and a half, eased out, so the file ends soon after its last bar and the next starts.
// -> { id, info, wav | blob, seconds, ring, hold }
export async function radio(spec, after = null, as = 'wav') {
  if (isOld(spec.seed)) return old('radio', [spec, after, as]);
  const { audio, info } = await played(spec), sr = audio.sr, cut = Math.min(cutOf(info, sr), audio.L.length);
  let { L, R } = audio;
  if (as === 'blob') {
    const end = Math.min(L.length, cut + Math.round(1.5 * sr)), ease = Math.round(sr);
    L = L.subarray(0, end); R = R.subarray(0, end);
    for (let i = Math.max(cut, end - ease); i < end; i++) { const g = (end - i) / ease; L[i] *= g; R[i] *= g; }
  }
  return { id: radioId(info.radio), info, ...wavOut({ sr, L, R }, as), seconds: cut / sr, ring: (L.length - cut) / sr, hold: holdOf(info) };
}
// A song's first eight bars, to play while the rest is made: the very start of the song, so the one runs into the other.
// Or eight bars from `at` seconds in it (a tap on one of its sections), from that place's bar line.
// -> { id, info, wav | blob, seconds (the song's), hold, from (s, where in the song it starts), length, quick: true, ends (it's the song's end), ring }
//    (Its sound goes on past `length`: the song's last ring, or a moment to fade across into the whole song with.)
export async function radioStart(spec, as = 'wav', at = 0) {
  if (isOld(spec.seed)) return old('radioStart', [spec, as], true);
  const song = songOf(spec), { from, until, ends } = stretchOf(song, at), beat = 60 / song.bpm, start = from * beat;
  // (From the middle of it: the same notes, but its chorus and its tape's wow are elsewhere in their turn than the whole song's: a tenth of a second more, for the fade.)
  const { audio, info } = await played(spec, { from, until: from && !ends ? until + 0.1 / beat : until, first: true });
  if (spec.fade) faded(audio, info, Math.round(start * RADIO_SR));
  const all = audio.L.length / RADIO_SR, length = Math.min(all, ends ? cutOf(info, RADIO_SR) / RADIO_SR - start : (until - from) * beat);
  // (Gone round only if the song still isn't made: from its second half, never back to its first notes.)
  return { id: radioId(info.radio), info, ...wavOut(audio, as), seconds: song.seconds, hold: { from: length / 2, to: length }, from: start, length, quick: true, ends, ring: ends ? all - length : 0 };
}
// A radio song whole, to keep (歌單) or to list (簡單's 隨機做一批). -> { info, wav }
export async function radioWav(spec) {
  if (isOld(spec.seed)) return old('radioWav', [spec]);
  const { audio, info } = await played(spec);
  return { info, wav: encodeWav(audio, 16) };
}
// 節奏遊戲 (lib/game.mjs): a song's charts, and its opening to begin on (`length` seconds of it) while the rest is made
// (radioWav). (One from before the writer is made whole: `length` null.)
// -> { info, charts: { easy, normal, hard, expert }, wav, length }
export async function game(spec) {
  if (isOld(spec.seed)) return { ...(await old('game', [spec], true)), length: null };
  const { score, info } = written(spec), { wav, length } = await radioStart(spec);
  return { info, wav, length, charts: chartsOf({ sounds: soundsOf(score, info.seconds), bpm: info.bpm, plan: info.plan, seconds: info.seconds }, spec.seed) };
}

// ---- 做歌's songs, from the kit: its pieces, their rate, the analysis, and the tempo and roles in use ----

let kit = null;
export function setKit({ pieces, sr, heard, bpm, roles }) {
  kit = { pieces, sr, roles, bpm, analysis: { ...heard, bpm, loops: heard.analyses.map(a => loopBeats(a, bpm)) } };
  return true;
}
// A recording's beat and where it comes apart (lib/rhythm.mjs), for the page's pieces. (`x`: one channel near 22 kHz.)
export function cuts(x, sr) {
  const { how, bpm, bars, cuts } = planCuts(x, sr);
  return { how, bpm, bars, cuts };
}
const need = () => { if (!kit) throw new Error('No kit'); return kit; };

// A recipe's song: a radio song's { print: 'radio', radio }, a take's on 即興's band { band, jam } or on the kit's pieces
// { jam }, or the kit's own { seed, detail, style, plan, minBars, maxBars, styles, humanize (%), weights, mix }.
// -> { audio, info, stems?, events? }
async function made(recipe, stems = false) {
  const out = recipe.print === 'radio' && recipe.radio ? await played(recipe.radio, { stems }) : recipe.band ? await take(recipe) : ofKit(recipe, stems);
  if (out.audio.stems) out.stems = out.audio.stems;
  return recipe.speed && recipe.speed !== 1 ? slower(out, recipe.speed) : out;
}
// A song played `f` times as fast (the pitch follows, as a tape's does): its audio, stems and clock.
function slower(out, f) {
  const sp = a => a && { ...retime(a, f), peak: a.peak, over: a.over };
  const info = { ...out.info, bpm: Math.round(out.info.bpm * f * 10) / 10, seconds: out.info.seconds / f };
  return { ...out, audio: sp(out.audio), stems: out.stems && Object.fromEntries(Object.entries(out.stems).map(([k, v]) => [k, sp(v)])), info };
}
function ofKit(recipe, stems) {
  const k = need();
  if (recipe.jam) return renderEvents(k.pieces, k.sr, k.bpm, k.roles, recipe.jam, { mix: recipe.mix, stems, plan: recipe.plan || null });
  return makeSong(k.pieces, k.sr, recipe.seed, {
    analysis: k.analysis,
    roles: k.roles,
    minBars: recipe.minBars,
    maxBars: recipe.maxBars,
    styles: recipe.styles,
    humanize: (Number.isFinite(recipe.humanize) ? recipe.humanize : 100) / 100,   // (a recipe without it: as the page opens, not NaN, a silent song)
    detail: recipe.detail ?? null,
    style: recipe.style ?? null,
    weights: recipe.weights ?? null,
    plan: recipe.plan ?? null,
    mix: recipe.mix ?? null,
    stems
  });
}

// -> { info, wav: Uint8Array }
export async function song(recipe, bits = 16) {
  if (fromBefore(recipe)) return old('song', [recipe, bits]);
  const { audio, info } = await made(recipe);
  return { info, wav: encodeWav(audio, bits) };
}
// Each part a WAV, in a zip: "<name> - Drums.wav", …  -> Uint8Array
export async function stems(recipe, bits = 16, { title = 'Orbit Beats', names = {} } = {}) {
  if (fromBefore(recipe)) return old('stems', [recipe, bits, { title, names }]);
  const { stems: parts } = await made(recipe, true);
  const all = zipParts(Object.entries(parts || {}).map(([bus, a]) => ({ name: `${title} - ${names[bus] || bus}.wav`, data: encodeWav(a, bits) })));
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of all) { out.set(p, o); o += p.length; }
  return out;
}
// The song's notes as a MIDI file: a track a part (the app's band), or a bus (the kit's pieces). -> Uint8Array
// (One from before the writer has no notes to give.)
export function midi(recipe, { names = {} } = {}) {
  if (recipe.print === 'radio' && recipe.radio) { const { score } = written(recipe.radio); return midiFile({ bpm: score.bpm, tracks: scoreTracks(score, names) }); }
  const k = need(), { events } = ofKit(recipe, false);
  return midiFile({ bpm: k.bpm * (recipe.speed || 1), tracks: songTracks(events, k.roles, k.pieces, k.sr, k.bpm, names) });
}
// A part of one section of a song, as a loop to keep: `k` the section (its place in info.plan), `part` all or one of its
// parts. (A radio song's section is made on its own; another's is cut out of the whole.)
// -> { wav, seconds, bars, bpm, peak } (peak 0: that part is silent there)
let last = null;
export async function clip(recipe, k, part = 'all') {
  if (fromBefore(recipe)) return old('clip', [recipe, k, part]);
  if (recipe.print === 'radio' && recipe.radio && (recipe.speed || 1) === 1) {
    const { plan, bpm } = songOf(recipe.radio), { bar, bars, seconds, from, to } = clipSpan(plan, bpm, k, RADIO_SR), { audio } = await played(recipe.radio, { from: bar * 4, until: (bar + bars) * 4, part, first: true }), x = partOf(audio, 'all', 0, to - from);
    return { wav: encodeWav(x, 16), seconds, bars, bpm, peak: x.peak };
  }
  const key = JSON.stringify(recipe);
  if (last?.key !== key) last = null;
  last ||= { key, out: await made(recipe, true) };
  const { audio, stems: parts, info } = last.out, span = clipSpan(info.plan, info.bpm, k, audio.sr), x = partOf(part === 'all' ? audio : parts, part, span.from, span.to);
  return { wav: encodeWav(x, 16), seconds: span.seconds, bars: span.bars, bpm: info.bpm, peak: x.peak };
}

// ---- 即興's built-in band (lib/jamset.mjs, lib/jamband.mjs) ----

const hit = (rec, db, hz) => ({ layers: [{ rec, ...(hz ? { eq: [['hp', hz, 0, 0.7]] } : {}) }], db });
const SHAKER = { ...hit('perc.shaker1', 0, 3500), pan: -0.35 };
let board = null;   // the last set made: { id, sp, pieces, marks }
// A set's pieces, 16-bit (made once; the take's song uses the same). -> { sp, pieces: [{ L, R }], roles, sr, marks }
export async function jamBand(set) {
  if (isOld(set?.seed)) return old('jamBand', [set], true);
  const s = setOf(set), id = `${s.seed}:${s.style}`;
  if (board?.id !== id) board = { id, ...(await boardOf(s)) };
  return { sp: board.sp, pieces: board.pieces, roles: BAND_ROLES, sr: RADIO_SR, marks: board.marks };
}
async function boardOf(set) {
  const x = takenApart(set), sr = RADIO_SR, beat = 60 / x.sp.bpm, pieces = BAND_ROLES.map(() => null), SEAM = 0.012;
  // (Nothing here steps aside for a kick or opens a filter: a pad sounds the same whatever else is on.)
  const page = (song, parts, beats) => ({ ...song, beats, sections: [], kicks: [], parts, kit: { z: SHAKER, ...song.kit }, groups: Object.fromEntries(Object.entries(song.groups || {}).map(([k, { lp, ...g }]) => [k, g])) });
  // A loop: written twice over and the second time round kept, so it begins on its own ring (three seconds of it is all
  // there is to hear); its last hundredth of a second runs into what came before its first, and it goes round with no seam.
  const loops = [...x.rounds, ...x.beats].flatMap((job, k) => Object.entries(job.parts).map(([i, [parts, beats]]) => {
    const longest = Math.max(0, ...parts.flatMap(p => p.notes.map(q => q.d || 0)));
    return { i, beats, before: Math.min(beats, longest + 3 / beat), score: page(k < x.rounds.length ? x.song : x.drums, parts.map(p => ({ ...p, notes: [0, beats].flatMap(add => p.notes.map(q => ({ ...q, t: q.t + add }))) })), 2 * beats + 4) };
  }));
  // The single hits one after another on one tape, each with room to ring.
  const slots = [];
  let at = 1;
  for (const h of x.hits) { const long = Math.max(0, ...h.parts.flatMap(p => p.notes.map(q => q.t))), secs = long * beat + (h.i === 13 || h.i === 12 ? 2.8 : 1.1); slots.push({ i: h.i, at, secs, parts: h.parts.map(p => ({ ...p, notes: p.notes.map(q => ({ ...q, t: q.t + at })) })) }); at += Math.ceil((secs + 0.4) / beat); }
  const singles = page(x.drums, slots.flatMap(s => s.parts), at + 4), deep = x.tonic && page(x.song, x.tonic, 12);
  await inHand([...loops.map(l => l.score), singles, ...(deep ? [deep] : [])], { first: true });
  for (const { i, beats, before, score } of loops) {
    if (!score.parts.length) continue;
    const y = playScore(score, sr, { from: beats - SEAM / beat, until: 2 * beats, before }), n = Math.round(beats * beat * sr), f = y.L.length - n;
    pieces[i] = Object.fromEntries(['L', 'R'].map(k => { const p = y[k].slice(f); for (let j = 0; j < f; j++) { const w = (j + 1) / (f + 1), e = n - f + j; p[e] = p[e] * (1 - w) + y[k][j] * w; } return [k, p]; }));
  }
  const tape = playScore(singles, sr, { until: at + 3 }), cut = (y, from, secs) => { const a = Math.round(from * beat * sr), z = Math.min(y.L.length, a + Math.round(secs * sr)), ease = Math.round(0.25 * sr); return Object.fromEntries(['L', 'R'].map(k => { const p = y[k].slice(a, z); for (let j = 0; j < ease; j++) p[p.length - 1 - j] *= j / ease; return [k, p]; })); };
  for (const s of slots) pieces[s.i] = cut(tape, s.at, s.secs);
  if (deep) pieces[13] = cut(playScore(deep, sr, { until: 11 }), 0, 4 * beat + 0.6);
  for (const [i, p] of pieces.entries()) pieces[i] = p ? narrow(p) : (e => ({ L: e, R: e }))(new Float32Array(1));
  // How loud the board is: everything on at once just reaches full scale, no more (nothing after the pads holds it down).
  const full = 32 * beat * sr, on = [5, 9, 10, 6, 0, 2];
  let peak = 0;
  for (let j = 0; j < full; j += 3) { let l = 0, r = 0; for (const i of on) { const p = pieces[i], q = j % p.L.length; l += p.L[q]; r += p.R[q]; } peak = Math.max(peak, Math.abs(l), Math.abs(r)); }
  // (Kept and handed over as 16-bit: half the memory, on the page and here.)
  const g = 32767 * Math.min(1, 0.94 / peak), small = y => { const o = new Int16Array(y.length); for (let j = 0; j < y.length; j++) o[j] = Math.max(-32768, Math.min(32767, Math.round(y[j] * g))); return o; };
  return { sp: x.sp, marks: x.marks, pieces: pieces.map(({ L, R }) => { const l = small(L); return { L: l, R: R === L ? l : small(R) }; }) };
}
const floats = ({ L, R }) => { const f = x => Float32Array.from(x, v => v / 32767), l = f(L); return { L: l, R: R === L ? l : f(R) }; };
// (A piece whose sides are the same to the ear is one side, half the memory: most bass lines.)
function narrow({ L, R }) {
  let both = 0, apart = 0;
  for (let j = 0; j < L.length; j += 2) (both += (L[j] + R[j]) ** 2), (apart += (L[j] - R[j]) ** 2);
  if (apart > both * 1e-4) return { L, R };
  for (let j = 0; j < L.length; j++) L[j] = (L[j] + R[j]) / 2;
  return { L, R: L };
}
// A take on the band: { band: { seed, style }, jam: hits, mix }: what was played, as it was heard, each kind of part moved
// by what the mixer adds to it, and the whole brought to a song's loudness.
async function take(recipe) {
  const { sp, pieces, roles, sr } = await jamBand(recipe.band), used = new Set(recipe.jam.map(h => h.i)), k = fromOffsets(pieces.map((p, i) => (used.has(i) ? floats(p) : { L: new Float32Array(1), R: new Float32Array(1) })), roles, recipe.jam, sp.bpm, sr);
  const { audio, stems: parts, info } = renderEvents(k.pieces, sr, sp.bpm, k.roles, k.hits, { mix: null, stems: true, plan: recipe.plan || null });
  const m = mixOf(recipe.mix), n = audio.L.length, out = { sr, L: new Float32Array(n), R: new Float32Array(n), stems: parts };
  for (const [bus, p] of Object.entries(parts)) {
    const g = m.on ? dbGain(m[bus] - MIX[bus]) : 1;
    p.L = p.L.slice(); p.R = p.R.slice();
    for (let j = 0; j < n; j++) (p.L[j] *= g), (p.R[j] *= g), (out.L[j] += p.L[j]), (out.R[j] += p.R[j]);
  }
  master(out, sr);
  // (Its bars: to where its last loop ends, not where its last hit starts.)
  const beat = (60 / sp.bpm) * sr, ends = recipe.jam.map(h => h.beat + Math.min(h.len ?? Infinity, LOOPING.has(roles[h.i]) ? pieces[h.i].L.length / beat - (h.off || 0) : 1));
  const bars = Math.max(1, Math.ceil(Math.max(...ends) / 4 - 1e-3)), plan = recipe.plan ? info.plan : Array.from({ length: Math.ceil(bars / 16) }, (_, k) => ['verse', Math.min(16, bars - k * 16)]);
  return { audio: out, info: { ...info, bars, plan, key: sp.key, style: sp.style, seconds: n / sr } };
}

// ---- 樂器's drums (lib/studio.mjs) ----

// The grid's lanes a genre's kit has no sound for: one from another kit. (What isn't here either, 樂器 makes itself.)
const SPARE = {
  rim: hit('punk.side', -9), open: hit('brk.open', -13, 4000), ride: hit('brk.ride', -13), crash: hit('punk.crash', -12, 400), tom: hit('brk.tomM', -4), shaker: hit('perc.shaker1', -18, 3500),
  conga: hit('perc.conga2', -10), bongo: hit('perc.bongo1', -10), clave: hit('perc.claves1', -14, 400), tamb: hit('perc.tamb1', -17, 3000)
};
// How a kit 'house/<band>' sounds on the grid: each of its drums as the band's own channel plays it, room and all, normal
// and soft, a normal kick reaching 0.7. -> { sr, lanes: { kick: { hard, soft }, … } }, 16-bit
export async function gridKit(id) {
  const [style, band] = id.split('/'), song = writeSong({ seed: 1, style, band }), beat = 60 / song.bpm, sounds = new Map(), channel = {};
  for (const p of song.parts) if (p.play === 'drums') for (const q of p.notes) channel[q.s] ||= p;
  // (Its own drums first, then the break's; of its toms the high one.)
  const ORDER = 'ksxhozpqrctmf', rank = s => (s.length > 1 ? 99 : ORDER.indexOf(s));
  for (const s of Object.keys(channel).sort((a, b) => rank(a) - rank(b))) { const lane = laneOf(style, s); if (lane && !sounds.has(lane)) sounds.set(lane, { s, part: channel[s] }); }
  const plain = { group: 'drums', play: 'drums', key: 'spare.0', id: 'spare', db: 0, tail: 3 }, spare = Object.entries(SPARE).filter(([lane]) => !sounds.has(lane));
  for (const [lane, { db }] of spare) sounds.set(lane, { s: `+${lane}`, part: { ...plain, id: `spare-${lane}`, key: `spare-${lane}.0`, db } });
  // One after another on one tape, each with room to ring.
  const HARD = 0.86, SOFT = 0.52, slots = [], parts = new Map();
  let at = 1;
  for (const [lane, { s, part }] of sounds) for (const [how, v] of [['hard', HARD], ['soft', SOFT]]) {
    const secs = lane === 'crash' ? 2.6 : lane === 'ride' || lane === 'open' ? 1.4 : 0.9;
    if (!parts.has(part.key)) parts.set(part.key, { ...part, vol: null, notes: [] });
    parts.get(part.key).notes.push({ t: at, s, v }); slots.push({ lane, how, v, at, secs }); at += Math.ceil(secs / beat) + 1;
  }
  const score = { ...song, beats: at + 2, sections: [], kicks: [], parts: [...parts.values()], groups: Object.fromEntries(Object.entries(song.groups || {}).map(([k, { lp, ...g }]) => [k, g])), kit: { ...song.kit, ...Object.fromEntries(spare.map(([lane, x]) => [`+${lane}`, { ...x, db: 0 }])) } };
  await inHand([score], { first: true });
  const tape = playScore(score, RADIO_SR, { until: at }), lanes = {};
  const cut = slots.map(({ lane, how, v, at: t, secs }) => {
    const a = Math.round(t * beat * RADIO_SR), x = new Float32Array(Math.round(secs * RADIO_SR)), ease = Math.round(0.15 * RADIO_SR);
    // (The grid sets how loud a soft one is itself.)
    for (let i = 0; i < x.length; i++) x[i] = (((tape.L[a + i] || 0) + (tape.R[a + i] || 0)) / 2) * (HARD / v) ** 1.45 * Math.min(1, (x.length - i) / ease);
    return { lane, how, x };
  });
  const kick = cut.find(c => c.lane === 'kick' && c.how === 'hard')?.x || cut[0].x, g = (0.7 * 32767) / Math.max(1e-6, kick.reduce((a, v) => Math.max(a, Math.abs(v)), 0));
  for (const { lane, how, x } of cut) (lanes[lane] ||= {})[how] = Int16Array.from(x, v => Math.max(-32768, Math.min(32767, Math.round(v * g))));
  return { sr: RADIO_SR, lanes };
}
