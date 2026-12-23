// The page's side of the recordings: a file of public/samples/ fetched
// (sw.js keeps it, so it's there offline after the first time) and decoded
// at 32 kHz as 16-bit samples, for whoever plays it: the worker making a
// song (it asks for what that song plays, lib/maker.mjs), and 樂器's own
// instruments and kits (loadBank, loadKit). One that can't be fetched or read
// is null: a sound the band makes itself plays instead.
//
//   recordings(files, { first, gone, each }) -> { path: { x } | { L, R } | null }
//     files: [path, 1 for both sides], a path under samples/ ('v3/bass/36-3-1.m4a')
//     first: someone is waiting to hear it (a song's opening): ahead of a song made ahead
//     gone(): whoever asked no longer wants it: what hasn't started is left
//     each(path, sound): as each comes

import { notesOf, useBanks } from './samples.mjs';
import { needsOf, tapePath } from './tapes.mjs';
import { writeSong } from './writer.mjs';
import { OCTAVE } from './synth.mjs';

const RATE = 32000;
const BASE = new URL('../samples/', import.meta.url).href;

// ---- One thing at a time ----

// (Fetched a few at once: a song's sixty files all together took the phone's whole link on a slow connection, the
// app's own files and a tapped song waiting behind the songs made ahead (3G, 2026-11-05). And decoded two at once, a
// breath between, and none while a finger is on the screen or the page is scrolling: they held the page's thread.)
const FETCH_AT_ONCE = 6, READ_AT_ONCE = 2, QUIET_MS = 400, FETCH_LIMIT = 30000;
const breath = () => new Promise(ok => setTimeout(ok, 0));
let touched = -1e9;
if (globalThis.document?.addEventListener) for (const type of ['touchstart', 'touchmove', 'scroll', 'wheel', 'pointerdown']) document.addEventListener(type, () => (touched = performance.now()), { capture: true, passive: true });
const quiet = async () => { for (let left; (left = touched + QUIET_MS - performance.now()) > 0; ) await new Promise(ok => setTimeout(ok, left)); };
// A door that lets `most` through at once: a job someone is waiting on first, else in the order they came.
function door(most) {
  let on = 0;
  const waiting = [];
  return {
    enter: job => (on < most ? (on++, Promise.resolve()) : new Promise(go => waiting.push({ job, go }))),
    leave() { const i = Math.max(0, waiting.findIndex(w => w.job.first)), [next] = waiting.splice(i, 1); if (next) next.go(); else on--; }
  };
}
const fetching = door(FETCH_AT_ONCE), reading = door(READ_AT_ONCE);

// (The 測試工具's 樂器聲音載入, testing.mjs: 2 s a file, or none.)
async function fetchFile(path) {
  const how = globalThis.ORBIT_TEST?.flags?.instruments;
  if (how === 'fail') throw new Error('test: instruments fail');
  if (how === 'slow') await new Promise(ok => setTimeout(ok, 2000));
  const get = async () => {
    const r = await fetch(BASE + path, { signal: AbortSignal.timeout?.(FETCH_LIMIT) });
    if (!r.ok) throw new Error(String(r.status));
    return r.arrayBuffer();
  };
  const buf = await (here?.has(path) ? get() : timed(get));
  here?.add(path);
  return buf;
}
// (One decoder for every file, not one made for each.)
let ctx = null;
function decoded(buf) {
  const C = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!C) throw new Error('no decoder');
  ctx ||= new C(1, 1, RATE);
  return new Promise((ok, no) => ctx.decodeAudioData(buf, ok, no)?.then?.(ok, no));
}
// How late this browser's decoder starts an .m4a: where a click put exactly a tenth of a second in comes out.
let lag = null;
const lagOf = () => (lag ||= fetchFile('v3/click.m4a').then(decoded).then(a => { const x = a.getChannelData(0); let at = 0; for (let i = 1; i < x.length; i++) if (Math.abs(x[i]) > Math.abs(x[at])) at = i; const late = at - RATE / 10; return Math.abs(late) < 4000 ? late : 0; }).catch(() => ((lag = null), 0)));
// Samples as 16-bit (half the memory of floats, on the page and in the worker they are handed to), from `late` on.
function int16(L, R, late) {
  const n = Math.max(0, L.length - late), x = new Int16Array(n);
  for (let i = Math.max(0, -late); i < n; i++) x[i] = Math.max(-32768, Math.min(32767, Math.round(16384 * (L[i + late] + R[i + late]))));
  return x;
}
async function sound(buf, path, both) {
  const late = path.startsWith('v3/') ? await lagOf() : 0, a = await decoded(buf);
  await breath();
  const L = a.getChannelData(0), R = a.numberOfChannels > 1 ? a.getChannelData(1) : L;
  return both ? { L: int16(L, L, late), R: int16(R, R, late) } : { x: int16(L, R, late) };
}

// ---- Every file once ----

// (The last ones read are kept, for the song after its opening, or the next one with the same band.)
const KEEP = 40e6;   // bytes
const kept = new Map(), jobs = new Map();
const bytes = s => Object.values(s).reduce((a, x) => a + x.byteLength, 0);
let held = 0;
function keep(path, s) {
  if (kept.has(path)) (held -= bytes(kept.get(path))), kept.delete(path);
  kept.set(path, s); held += bytes(s);
  for (const [old, x] of kept) { if (held <= KEEP || old === path) break; kept.delete(old); held -= bytes(x); }
}
export function forgetRecordings() { kept.clear(); held = 0; }

function load(path, both, first, gone) {
  const had = kept.get(path);
  if (had) return keep(path, had), Promise.resolve(had);
  const old = jobs.get(path);
  // (Asked for already, for a song made ahead: whoever is waiting on it now has it first.)
  if (old) return (old.first ||= first), old.gone.push(gone), old.got;
  const job = { first, gone: [gone] }, wanted = () => { if (job.gone.every(g => g())) throw new Error('not wanted'); };
  const through = async (d, f) => { await d.enter(job); try { wanted(); return await f(); } finally { d.leave(); } };
  job.got = through(fetching, () => fetchFile(path))
    .then(buf => through(reading, async () => { await quiet(); const s = await sound(buf, path, both); await breath(); return s; }))
    .then(s => (keep(path, s), s), () => null)
    .finally(() => jobs.delete(path));
  jobs.set(path, job);
  return job.got;
}
export async function recordings(files, { first = false, gone = () => false, each = null } = {}) {
  const got = await Promise.all(files.map(async ([path, both]) => { const s = await load(path, both, first, gone); if (!gone()) await each?.(path, s); return [path, s]; }));
  return Object.fromEntries(got);
}

// ---- With no connection, or a weak one ----

// The recordings kept on this phone, by path (sw.js keeps each for good); null while the connection is a good one.
let here = null, weak = false;
async function look() {
  if (!weak && globalThis.navigator?.onLine !== false) return void (here = null);
  const kept = await caches.open('orbit-beats-samples-v1').then(c => c.keys()).catch(() => []);
  here = new Set(kept.map(r => new URL(r.url).pathname.split('/samples/')[1]));
}
for (const on of ['offline', 'online']) globalThis.addEventListener?.(on, look);
look();
// How fast they come, over each stretch with some on their way: under 80 KB a second is a weak connection. (Told from 60 KB
// of them, or five seconds: a link that says it's there and brings nothing is one too.)
let coming = 0, since = 0, came = 0;
async function timed(get) {
  if (!coming++) (since = performance.now()), (came = 0);
  try {
    const buf = await get();
    came += buf.byteLength;
    return buf;
  } finally {
    const ms = performance.now() - since, slow = came / ms < 80;
    if (!--coming && (came > 60000 || ms > 5000) && slow !== weak) (weak = slow), look();
  }
}
// The next song, `pick()`. Then, of eight of them, the one with the most of its recordings here. What it lacks without a
// connection is played from the nearest note there is (lib/tapes.mjs): after ten songs heard, a few in a hundred.
export function pickHere(pick) {
  if (!here) return pick();
  let best = null;
  for (let k = 0; k < 8 && !(best?.n > 0.95); k++) {
    const song = pick(), files = needsOf(writeSong(song)).map(tapePath), n = files.filter(f => here.has(f)).length / (files.length || 1);
    if (!best || n > best.n) best = { song, n };
  }
  return best.song;
}

// ---- 樂器's instruments and kits (lib/samples.mjs), played on the page itself ----

// What isn't here yet is made (lib/synth.mjs); what couldn't be had is asked for again the next time.
const banks = new Map(), SECONDS = 3.2;
const once = (id, get) => { if (!banks.has(id)) banks.set(id, get().then(list => (list ? (useBanks(list), true) : (banks.delete(id), false)), () => (banks.delete(id), false))); return banks.get(id); };
// An instrument's notes around where the grid plays it. -> true once its recordings are in
export const loadBank = inst => {
  const files = notesOf(inst, (OCTAVE[inst] ?? 60) - 12, (OCTAVE[inst] ?? 60) + 32);
  return files.length ? once(inst, async () => {
    const got = await recordings(files.map(f => [f.path, 0]), { first: true });
    return files.every(f => got[f.path]) && [{ inst, sr: RATE, notes: files.map(({ midi, path }) => ({ midi, x: got[path].x.slice(0, SECONDS * RATE) })) }];
  }) : Promise.resolve(false);
};
// A genre's kit, mixed by the song maker. (`setKits(id => lib/make.mjs gridKit)`: the page says which.)
let mixed = async () => null;
export const setKits = f => (mixed = f);
export const loadKit = id => (id ? once(`kit:${id}`, async () => { const k = await mixed(id); return k && Object.entries(k.lanes).map(([lane, takes]) => ({ inst: `drum:${id}:${lane}`, sr: k.sr, takes })); }) : Promise.resolve(false));
// All that some clips play, waited for so long at most.
export const soundsOf = (clips, limit = 6000) => Promise.race([Promise.all(clips.map(c => (c.kind === 'drums' ? loadKit(c.kit) : loadBank(c.inst)))), new Promise(ok => setTimeout(ok, limit))]);
