// What Orbit Beats keeps: on the Orbit Pass, the settings and each kit's
// tempo and the roles set by hand (a kit known by its sound's fingerprint,
// so the same pieces on another phone find them); on this phone, the last
// kit's sound itself (IndexedDB: megabytes, never sent anywhere).
//
// The Pass's payload: { v: 1, settings: { …, at }, kits: { <fp>: { bpm, roles: { <piece>: role }, at } }, taste, game (the rhythm game's records),
// songs, lists } (songs and lists: 資料庫's songs made on the app's own band, as recipes, and 清單; lib/songsync.mjs).

import { STYLES, STYLE_ORDER } from '../engine.mjs';
import { mixOf } from './mix.mjs';
import { levelOk } from './easy.mjs';
import { stationId } from './stations.mjs';
import { songsMap, listsMap, mergeMap, trimSongs } from './songsync.mjs';

// (mood, smart, studioBpm and mix were set on the page but never kept until 2026-10-18: they came back as they open.)
// (level, 2026-10-18: 簡單 / 進階, lib/easy.mjs; radioMood: what 聽 plays, lib/radio.mjs.)
export const SETTING_KEYS = ['count', 'minBars', 'maxBars', 'styles', 'humanize', 'seed', 'bits', 'silenceDb', 'minGap', 'mood', 'smart', 'studioBpm', 'mix', 'level', 'radioMood', 'length'];
// The settings as the page opens them.
export const DEFAULTS = { count: 8, minBars: 25, maxBars: 29, styles: [...STYLE_ORDER], humanize: 100, seed: '', bits: 32, silenceDb: -90, minGap: 0.2, mood: 'all', smart: true, studioBpm: 120, mix: mixOf(null), level: 'simple', radioMood: 'all', length: 180 };
// Each kept setting as it can be used (another phone's, an old version's, a
// typo): a wrong kind or out of range is left as it was.
const CHECK = {
  count: v => Number.isInteger(v) && v >= 1 && v <= 30,
  minBars: v => Number.isInteger(v) && v >= 8 && v <= 64,
  maxBars: v => Number.isInteger(v) && v >= 8 && v <= 64,
  length: v => Number.isInteger(v) && v >= 30 && v <= 480,
  humanize: v => Number.isFinite(v) && v >= 0 && v <= 200,
  seed: v => typeof v === 'string' && /^\d{0,10}$/.test(v),
  bits: v => v === 16 || v === 32,
  silenceDb: v => Number.isFinite(v) && v >= -140 && v <= -20,
  minGap: v => Number.isFinite(v) && v >= 0.02 && v <= 5,
  mood: v => typeof v === 'string' && v.length < 20,
  smart: v => typeof v === 'boolean',
  studioBpm: v => Number.isFinite(v) && v >= 60 && v <= 200,
  level: levelOk,
  radioMood: v => typeof v === 'string' && v.length < 200 && stationId(v) === v
};
export function settingsOf(kept, base = DEFAULTS) {
  const out = { ...base, styles: [...base.styles], mix: mixOf(base.mix) };
  for (const [k, v] of Object.entries(kept && typeof kept === 'object' ? kept : {})) {
    if (k === 'styles') {
      const ok = Array.isArray(v) ? STYLE_ORDER.filter(x => v.includes(x)) : [];
      // (Every one of the first twenty there were kept: every genre there is now.)
      if (ok.length) out.styles = STYLES.slice(0, 20).every(x => v.includes(x)) ? [...STYLE_ORDER] : ok;
    } else if (k === 'mix') out.mix = mixOf(v);
    else if (CHECK[k]?.(v)) out[k] = v;
  }
  if (out.minBars > out.maxBars) [out.minBars, out.maxBars] = [base.minBars, base.maxBars];
  // (Songs were 1:00 by default, now 3:00: a 1:00 kept before that (no len2 mark) moves up; one picked since stays.)
  if (kept && typeof kept === 'object' && !kept.len2 && out.length === 60) out.length = 180;
  return out;
}
// (The newest this many kits; an old one's tempo is heard again if it comes back.)
export const MOST_KITS = 40;

// A kit's fingerprint: each source's length and a few hundred of its samples,
// hashed (FNV-1a). The same files give the same print on every phone.
export function fingerprint(sources) {
  let h = 0x811c9dc5;
  const mix = n => {
    h ^= n & 0xff;
    h = Math.imul(h, 0x01000193) >>> 0;
    h ^= (n >>> 8) & 0xff;
    h = Math.imul(h, 0x01000193) >>> 0;
  };
  for (const s of sources) {
    const L = s.L;
    mix(L.length & 0xffff);
    mix(L.length >>> 16);
    const step = Math.max(1, Math.floor(L.length / 256));
    for (let i = 0; i < L.length; i += step) mix(Math.round((L[i] || 0) * 32767) & 0xffff);
  }
  return `k${h.toString(36)}`;
}

// The rhythm game's records (Jay 11-29: "should be synced to Orbit Pass, and the formula of that
// music too"): each song's best at each level, keyed by its recipe (seed:mood:style:level, lib/game.mjs
// bestKey: the song made again from it on any phone), rounds played, each song's last play, the level
// and timing picked (with when). The newest GAME_KEEP songs' bests.
const GAME_KEEP = 300;
const LEVEL_OK = /:(easy|normal|hard|expert)$/;
const askOk = a => Boolean(a) && typeof a === 'object' && !Array.isArray(a) && JSON.stringify(a).length < 4000;
export function gameOf(g) {
  if (!g || typeof g !== 'object') return null;
  const bests = {};
  for (const [k, b] of Object.entries(g.bests || {})) if (LEVEL_OK.test(k) && b && Number.isFinite(b.score)) bests[k] = { score: b.score, grade: String(b.grade || ''), full: Boolean(b.full), combo: Number(b.combo) || 0, at: Number(b.at) || 0, ...(askOk(b.ask) && { ask: b.ask }), ...(typeof b.title === 'string' && b.title && { title: b.title.slice(0, 80) }) };
  const last = Object.fromEntries(Object.entries(g.last || {}).filter(([, t]) => Number.isFinite(t)));
  return { bests, plays: Number(g.plays) || 0, last, ...(g.level ? { level: String(g.level) } : {}), ...(Number.isFinite(g.offset) ? { offset: g.offset } : {}), at: Number(g.at) || 0 };
}
const trimGame = g => {
  if (!g) return null;
  const keep = new Set(Object.entries(g.last || {}).sort((x, y) => y[1] - x[1]).slice(0, GAME_KEEP).map(([k]) => k));
  return { ...g, bests: Object.fromEntries(Object.entries(g.bests).filter(([k]) => keep.has(k.slice(0, k.lastIndexOf(':'))))), last: Object.fromEntries(Object.entries(g.last).filter(([k]) => keep.has(k))) };
};
// Two phones' records as one: each song and level its higher score; the more rounds; each song's later
// play; the level and timing set last.
export function mergeGame(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  const bests = { ...a.bests };
  for (const [k, x] of Object.entries(b.bests || {})) if (!bests[k] || x.score > bests[k].score || (x.score === bests[k].score && x.at > bests[k].at)) bests[k] = x;
  const last = { ...a.last };
  for (const [k, t] of Object.entries(b.last || {})) last[k] = Math.max(last[k] || 0, t);
  const newer = (b.at || 0) > (a.at || 0) ? b : a;
  return { bests, plays: Math.max(a.plays || 0, b.plays || 0), last, ...(newer.level ? { level: newer.level } : {}), ...(Number.isFinite(newer.offset) ? { offset: newer.offset } : {}), at: Math.max(a.at || 0, b.at || 0) };
}
export function decode(text) {
  const none = { v: 1, settings: null, kits: {}, taste: {}, songs: {}, lists: {} };
  try {
    const p = JSON.parse(text || 'null');
    if (!p || p.v !== 1) return none;
    return { v: 1, settings: p.settings && typeof p.settings === 'object' ? p.settings : null, kits: p.kits && typeof p.kits === 'object' ? p.kits : {}, taste: tasteOf(p.taste), songs: songsMap(p.songs), lists: listsMap(p.lists), ...(gameOf(p.game) ? { game: gameOf(p.game) } : {}) };
  } catch {
    return none;
  }
}
export const encode = p => JSON.stringify({ v: 1, settings: p.settings || null, kits: p.kits || {}, taste: p.taste || {}, songs: trimSongs(p.songs || {}), lists: p.lists || {}, ...(p.game ? { game: trimGame(p.game) } : {}) });
// The styles of the songs kept (歌單): { style: how many }, what a batch leans to.
const tasteOf = t => Object.fromEntries(Object.entries(t && typeof t === 'object' ? t : {}).filter(([k, v]) => /^[a-z]+$/.test(k) && Number.isFinite(v) && v > 0).map(([k, v]) => [k, Math.min(999, Math.round(v))]));
export function liked(taste, style, d = 1) {
  const t = { ...taste, [style]: Math.max(0, (taste?.[style] || 0) + d) };
  if (!t[style]) delete t[style];
  return t;
}

// The settings as kept: only the known keys, with when they were set.
export function keptSettings(settings, at = Date.now()) {
  const out = { at, len2: true };
  for (const k of SETTING_KEYS) if (settings[k] !== undefined && !(typeof settings[k] === 'number' && Number.isNaN(settings[k]))) out[k] = settings[k];
  return out;
}

// Two payloads as one: the newer settings; each kit the newer of the two;
// the newest MOST_KITS.
export function merge(a, b) {
  const settings = !a.settings ? b.settings : !b.settings ? a.settings : (b.settings.at || 0) > (a.settings.at || 0) ? b.settings : a.settings;
  const kits = { ...a.kits };
  for (const [fp, k] of Object.entries(b.kits || {})) if (!kits[fp] || (k.at || 0) > (kits[fp].at || 0)) kits[fp] = k;
  const newest = Object.entries(kits)
    .sort((x, y) => (y[1].at || 0) - (x[1].at || 0))
    .slice(0, MOST_KITS);
  // (Taste: each style's larger count, the phones' kept songs not added twice.)
  const taste = { ...(a.taste || {}) };
  for (const [k, v] of Object.entries(b.taste || {})) taste[k] = Math.max(taste[k] || 0, v);
  // (Songs and lists: each the later change, lib/songsync.mjs.)
  return { v: 1, settings, kits: Object.fromEntries(newest), taste, songs: mergeMap(a.songs, b.songs), lists: mergeMap(a.lists, b.lists), ...(a.game || b.game ? { game: mergeGame(a.game || null, b.game || null) } : {}) };
}

// A kit's entry: its tempo when set by hand (or as heard, to skip hearing it
// again), and only the roles set by hand.
export function kitEntry(bpm, roles, edited, at = Date.now()) {
  const set = {};
  for (const i of edited) if (roles[i]) set[i] = roles[i];
  return { bpm, roles: set, at };
}

// ---- This phone's copy of the last kit (IndexedDB) ----------------------------------

const DB = 'orbit-beats';
const STORE = 'kit';
// (Version 2: the songs kept, 歌單, each its WAV and how it was made.)
const SONGS = 'songs';
// (Version 3: kits kept by name, 我的套組.)
const NAMED = 'named';
function open() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no IndexedDB'));
    const req = indexedDB.open(DB, 3);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(SONGS)) db.createObjectStore(SONGS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(NAMED)) db.createObjectStore(NAMED, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function run(mode, fn, store = STORE) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const req = fn(tx.objectStore(store));
      tx.oncomplete = () => resolve(req?.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
// { sources: [{ name, sr, L, R }], at }: R left out when it's L (mono).
export const saveLast = sources =>
  run('readwrite', s => s.put({ at: Date.now(), sources: sources.map(x => ({ name: x.name, sr: x.sr, L: x.L, R: x.R === x.L ? null : x.R, ...(x.whole ? { whole: true } : {}) })) }, 'last')).catch(() => {});
export async function loadLast() {
  const kept = await run('readonly', s => s.get('last')).catch(() => null);
  return kept?.sources?.length ? kept.sources.map(x => ({ name: x.name, sr: x.sr, L: x.L, R: x.R || x.L, ...(x.whole ? { whole: true } : {}) })) : null;
}
export const forgetLast = () => run('readwrite', s => s.delete('last')).catch(() => {});

// ---- The songs kept (歌單): on this phone only, never sent anywhere ----------------
// { id, name, at, info, recipe: { print, seed, detail, style, plan, minBars, maxBars, styles, humanize, mix } | { print, jam, plan, mix } | { print: 'radio', radio } | { print: 'band', band, jam, mix },
//   sound: Blob, form: 'aac' | 'opus' | 'mono' | 'wav', sr, seconds } (lib/pack.mjs). (Kept before: { bits: 16, wav: Blob }, packed by 歌單瘦身.)
// (The 測試工具's 手機空間滿了, testing.mjs: a write refused as a full phone refuses it.)
const full = () => globalThis.ORBIT_TEST?.flags?.storageFull && Promise.reject(new DOMException('test: storage full', 'QuotaExceededError'));
export const saveSong = song => full() || run('readwrite', s => s.put(song), SONGS);
export const deleteSong = id => run('readwrite', s => s.delete(id), SONGS);
export const getSong = id => run('readonly', s => s.get(id), SONGS);
// (A packed copy waits under TEMP + its id until it's read back whole; never listed.)
const TEMP = 'slim:';
export const tempId = id => TEMP + id;
// (A refused read throws: it is no list, never "nothing kept", lib/library.mjs readAll.)
export async function listSongs() {
  const all = (await run('readonly', s => s.getAll(), SONGS)) || [];
  return all.filter(x => !String(x.id).startsWith(TEMP)).sort((a, b) => b.at - a.at);
}
// The song `id` given the packed copy at its temp id, in one go: as it is
// now (a rename meanwhile kept), its old sound gone; nothing if it was taken
// out meanwhile. The temp copy goes either way. -> the record, or undefined
export const swapSong = (id, fields) =>
  run(
    'readwrite',
    s => {
      const out = { result: undefined };
      const g = s.get(id);
      g.onsuccess = () => {
        if (g.result) {
          const rest = { ...g.result };
          delete rest.wav;
          delete rest.bits;
          out.result = { ...rest, ...fields };
          s.put(out.result);
        }
        s.delete(TEMP + id);
      };
      return out;
    },
    SONGS
  );
// The temp copies of a slimming cut short (the tab closed).
export const dropTemps = () => run('readwrite', s => s.delete(IDBKeyRange.bound(TEMP, TEMP + '\uffff')), SONGS);
export async function renameSong(id, name) {
  const song = await run('readonly', s => s.get(id), SONGS);
  if (song) await saveSong({ ...song, name });
}

// ---- Kits kept by name (我的套組): on this phone only, never sent anywhere ----------
// lib/kitops.mjs's namedKit: { id, name, at, bpm, count, roles, sources: [{ name, sr, L, R }] }
export const saveNamed = kit => full() || run('readwrite', s => s.put(kit), NAMED);
export const deleteNamed = id => run('readwrite', s => s.delete(id), NAMED);
export async function listNamed() {
  const all = (await run('readonly', s => s.getAll(), NAMED).catch(() => null)) || [];
  return all.sort((a, b) => b.at - a.at);
}
export async function renameNamed(id, name) {
  const kit = await run('readonly', s => s.get(id), NAMED);
  if (kit) await saveNamed({ ...kit, name });
}
