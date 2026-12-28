// 聽 (the radio): endless songs out of nothing. A song is a number and a
// genre: the same two are the same song, note for note, on any phone.
// lib/writer.mjs writes it, lib/band.mjs plays it. Here: the stations, what a
// song is before it's made, which one comes next, and where one gives way to
// the next. No DOM: the page, the worker (lib/make.mjs) and the tests use it.
//
// Numbers under NEW are songs from before there was a writer (2026-12). Kept
// ones stay as they were: lib/old/maker21.mjs makes those, and only the
// worker has it.

import { makeRng, STYLE_ORDER } from '../engine.mjs';
import { SONGS, factsOf, tempoOf } from './writer.mjs';
import { titleAt, FRESH } from './titles.mjs';
import { planOf } from './arrange.mjs';

export const RADIO_SR = 32000;
export const NEW = 1e9;
export const isOld = seed => !(seed >= NEW);
// A new song's number, from `rand` () -> [0, 1), or from a number up to 2^32 (a day's, say).
// (From 2026-12-29 a new song is numbered from FRESH up, under 2^32: its title and cover can take
// the words and shapes added then, while every number before keeps what it always had.)
export { FRESH };
const FRESH_SPAN = 2 ** 32 - FRESH;
export const newSeed = (rand = Math.random) => FRESH + Math.floor(rand() * FRESH_SPAN);
export const seedFrom = n => NEW + (n % 3e9);
export const freshFrom = n => FRESH + (n % FRESH_SPAN);
// (How a number was drawn before FRESH: a song looked for from an older number still finds the same one.)
const olderSeed = rand => NEW + Math.floor(rand() * 3e9);
// The engine that made a song: one kept on the phone from another is made again.
export const RADIO_V = 22;
export const versionOf = seed => (isOld(seed) ? 21 : RADIO_V);

// ---- Stations ----

// 情境: a mood is a few genres (and how loosely 做歌 plays them); the page's 做歌 too.
export const MOODS = {
  all: { zh: '隨機', en: 'Random', styles: STYLE_ORDER, humanize: 100 },
  chill: { zh: '放鬆', en: 'Chill', styles: ['lofi', 'bossa', 'hiphop', 'ballad', 'ambient', 'chinese'], humanize: 130 },
  hype: { zh: '熱血', en: 'Hype', styles: ['punk', 'dnb', 'trap', 'kpop', 'house', 'dembow', 'chiptune'], humanize: 60 },
  groove: { zh: '律動', en: 'Groove', styles: ['house', 'citypop', 'dembow', 'hiphop', 'kpop', 'synthwave'], humanize: 100 },
  pop: { zh: '流行', en: 'Pop', styles: ['kpop', 'citypop', 'punk', 'synthwave', 'ballad', 'chinese', 'house', 'dembow', 'chiptune'], humanize: 90 },
  jazz: { zh: '爵士', en: 'Jazz', styles: ['jazz', 'bossa', 'lofi', 'citypop', 'hiphop'], humanize: 130 }
};
// A mood's genres, or one picked on its own (`style:<id>`). (One Beats no longer has: all of them.)
export const moodStyles = mood => { const one = String(mood).replace(/^style:/, ''); return MOODS[mood]?.styles || (STYLE_ORDER.includes(one) ? [one] : STYLE_ORDER); };
// A station: { mood?, styles?, bpm?: [lo, hi] } narrows the genres to those in the mood, among `styles`, and whose
// songs reach that tempo. Never empty: with none left, the genres asked for, else the mood's.
export function stationStyles({ mood, styles, bpm } = {}) {
  const base = mood ? moodStyles(mood) : STYLE_ORDER, want = Array.isArray(styles) ? styles.filter(x => STYLE_ORDER.includes(x)) : [];
  let list = want.length ? base.filter(x => want.includes(x)) : base;
  if (!list.length) list = want;
  if (Array.isArray(bpm)) list = some(list, x => tempoOf(x)[1] >= bpm[0] && tempoOf(x)[0] <= bpm[1]);
  return list;
}
const some = (list, ok) => { const l = list.filter(ok); return l.length ? l : list; };

// ---- What a song is, before it's made ----

// What was chosen of a song besides its seed, mood and genre (a remix, a length asked for), or null; a song from a queue's
// track or 最近播放's entry (what was chosen is its `ask` there); and its name wherever songs are told apart.
export const askOf = ({ seed, mood, style, v, ...rest }) => { const ask = Object.fromEntries(Object.entries(rest).filter(e => e[1] != null).sort(([a], [b]) => (a < b ? -1 : 1))); return Object.keys(ask).length ? ask : null; };
export const trackSpec = t => ({ seed: t.seed, mood: t.mood || 'all', style: t.style, ...t.ask });
export function specKey(spec) {
  const ask = askOf(spec), key = `${spec.seed}:${spec.mood || 'all'}:${spec.style}`;
  return ask ? `${key}:${[...JSON.stringify(ask)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36)}` : key;
}
export const radioId = spec => `radio:${specKey(spec)}`;
// A song: { seed, mood, style } and what a remix chose of it (bpm, seconds, shift, band, hook, mute, fade), or your own
// pieces in it (`own`, lib/own.mjs), or its sections in your order (`plan`, lib/arrange.mjs).
// -> { style, bpm, bars, seconds, plan: [[section, bars]], key: { tonic, minor }, band, hook, loop }, or null: one from
// before the writer, known only by what was kept of it.
const looked = new Map();
export const ASKS = ['bpm', 'seconds', 'shift', 'band', 'hook', 'own', 'plan'];
export function songOf(spec) {
  if (!spec || isOld(spec.seed) || !SONGS[spec.style]) return null;
  const { seed, style } = spec, ask = Object.fromEntries(ASKS.filter(k => spec[k] != null).map(k => [k, spec[k]])), k = JSON.stringify([seed, style, ask]);
  if (!looked.has(k)) {
    const f = factsOf({ seed, style, ...ask }), bars = f.beats / 4;
    if (looked.size > 400) looked.clear();
    looked.set(k, { style, bpm: f.bpm, bars, seconds: (bars * 240) / f.bpm, plan: planOf(f.sections), key: { tonic: (((f.key + (f.minor ? 9 : 0)) % 12) + 12) % 12, minor: f.minor }, band: f.band, hook: f.hook, loop: f.loop });
  }
  return looked.get(k);
}
// The stretch of a new song made alone, to play while the rest is: its opening (eight bars, never into its last section), or
// eight bars from the bar line of `at` seconds in it. In beats; `ends`: it reaches the song's last bar.
const STRETCH = 32;
export function stretchOf({ plan, bars, bpm }, at = 0) {
  const from = 4 * Math.max(0, Math.min(bars - 2, Math.floor((at * bpm) / 240 + 0.02)));
  const until = from ? Math.min(from + STRETCH, 4 * bars) : Math.max(8, Math.min(STRETCH, 4 * (bars - plan.at(-1)[1])));
  return { from, until, ends: until >= 4 * bars };
}

// ---- The next song ----

// The kinds of sound the genres come in: two in a row are never of one kind when it can be helped.
const KIND = { trap: 'trap', hiphop: 'rap', lofi: 'rap', house: 'club', dnb: 'breaks', dembow: 'latin', chinese: 'east', jazz: 'jazz', bossa: 'jazz', punk: 'rock', citypop: 'pop', kpop: 'pop', synthwave: 'retro', chiptune: 'retro', ballad: 'calm', ambient: 'calm' };
const ELECTRONIC = new Set(['trap', 'club', 'breaks', 'retro']);
// How far apart two tempos are: plain, or a half / double-time feel.
const jumps = (a, b) => Math.abs(a - b) >= 15 || Math.abs(a / b - 2) < 0.12 || Math.abs(b / a - 2) < 0.12;
// How far back the radio looks: no tune comes round again within this many songs, while its genre has others.
export const MEMORY = 20;
const TRIES = 80;

// { seed, mood, style }: the song after `recent` (what played lately, oldest first: songs, or just their genres).
// The genre: one of the mood's, not heard in the last few, of another kind and another tempo than the last. Then, of
// many songs of it, the one that shares least with what was heard: another tune than the last twenty, another band
// than the genre's last three, other chords, another tempo, key and form; and never a title of the last twenty. (The
// first looked at is `seed` itself.)
export function radioPick(mood, recent = [], seed = newSeed(), station = null) {
  const R = makeRng(seed), styles = station ? stationStyles({ mood, ...station }) : moodStyles(mood), under = MOODS[mood] || /^style:/.test(mood) ? mood : 'all';
  const past = recent.map(x => (typeof x === 'string' ? x : x?.style)).filter(Boolean), last = past.at(-1), was = songOf(recent.at(-1));
  let pool = styles.filter(s => !past.slice(-Math.min(6, Math.ceil(styles.length / 2) - 1) || past.length).includes(s));
  pool = some(pool, s => KIND[s] !== KIND[last]);
  if (was) pool = some(pool, s => tempoOf(s).some(b => jumps(b, was.bpm)));
  pool = some(pool, s => !past.includes(s));
  // (A machine's genre half as likely as a band's, so 隨機 and 今日精選 aren't mostly electronic.)
  const weight = s => (ELECTRONIC.has(KIND[s]) ? 1 : 2);
  let at = R.random() * pool.reduce((a, s) => a + weight(s), 0);
  const style = pool.find(s => (at -= weight(s)) < 0) || pool.at(-1);

  const heard = recent.slice(-MEMORY).map(songOf).filter(Boolean).reverse(), own = heard.filter(f => f.style === style);
  const titles = new Set(recent.slice(-MEMORY).filter(x => x?.seed != null).map(x => titleAt(x.seed)));
  // (How many songs ago: 1 the last one.)
  const ago = (list, same) => { const i = list.findIndex(same); return i < 0 ? Infinity : i + 1; };
  const score = f =>
    (station?.bpm && (f.bpm < station.bpm[0] || f.bpm > station.bpm[1]) ? -100 : 0) +
    2 * Math.min(MEMORY, ago(own, o => o.hook === f.hook)) + 8 * Math.min(3, ago(own, o => o.band === f.band) - 1) + 2 * Math.min(4, ago(own, o => o.loop === f.loop) - 1) +
    (!was || jumps(f.bpm, was.bpm) ? 6 : 0) + (f.key.tonic !== was?.key.tonic ? 4 : 0) + (f.key.minor !== was?.key.minor ? 2 : 0) + (own[0]?.plan.length !== f.plan.length ? 2 : 0);
  const MOST = 2 * MEMORY + 24 + 8 + 14;
  let best = null;
  for (let k = 0; k < TRIES && !(best?.n >= MOST); k++) {
    const s = k || isOld(seed) ? (seed >= FRESH ? newSeed : olderSeed)(R.random) : seed, n = score(songOf({ seed: s, style })) - (titles.has(titleAt(s)) ? MOST : 0);
    if (!best || n > best.n) best = { s, n };
  }
  return { seed: best.s, mood: under, style };
}
// The radio's queue: the songs made and waiting, whether one is being made, whether ⏭ waits for the next, and the
// station's generation (what was made for one since changed is dropped).
export const radioQueue = () => ({ ready: [], busy: false, skip: false, gen: 0 });

// ---- From one song to the next ----

// Where a song gives way to the next: its last bar's end, on the beat, its last chord ringing on under the next one's start. -> samples
export const cutOf = (info, sr) => Math.max(1, Math.round(((info.bars * 240) / info.bpm) * sr));
// Where the radio can wait for the next song without stopping: back from the outro's start to the last hook's (both
// bar lines). -> { from, to } in seconds, or null
export function holdOf({ plan, bpm }) {
  let at = 0, hook = null, outro = null;
  for (const [type, bars] of plan) { if (type === 'hook') hook = at; if (type === 'outro') outro = at; at += bars; }
  const bar = 240 / bpm;
  return hook == null || !(outro > hook) ? null : { from: hook * bar, to: outro * bar };
}

// The parts a remix may leave out, and a clip can be of. (The chords and the tune were one in the songs from before.)
export const partsOf = seed => (isOld(seed) ? ['drums', 'bass', 'melody'] : ['drums', 'bass', 'music', 'lead']);
