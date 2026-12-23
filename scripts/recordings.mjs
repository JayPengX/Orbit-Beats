// The recordings the bands play, made ready from their makers' own files:
// public/samples/v3/ and the list of them, public/lib/recordings.mjs
// (lib/tapes.mjs reads it). A song fetches only the ones it plays.
//
//   node scripts/recordings.mjs [folder]      (ffmpeg; the makers' files are kept in `folder`)
//
// scripts/recordings.json is the recipe: for each note, level and take, the
// file it comes from, how many cents that is off (measured two or three ways:
// its period, its strongest overtones, a harmonic fit) and how many dB bring
// it level with its neighbours. Each is cut to its start, put in tune, evened,
// kept as long as any song ever holds it and eased out. The kits are mixed
// here from a drummer's own microphones. After a change to the songs, run this
// again: it adds what they newly need.
//
// (sw.js keeps a recording's address for ever: one that has been published is
// never made anew under the same name. A better one goes in a new folder.)
//
// Licences, for the credits in the app and README: CC0 except where said.
//   bass, guitars, clean guitar   Karoryfer Samples
//   rhodes     jRhodes3d, Jeff Learman (CC BY 4.0)
//   piano      Salamander Grand Piano, Alexander Holm (CC BY 3.0)
//   upright    D. Smolken's double bass (free for any use, his copyright)
//   nylon      Spanish classical guitar, FreePats project
//   wurli, cp80   Greg Sullivan (CC BY 3.0)
//   vibes, zither, felt piano, FM piano, flute   Versilian Studios
//   erhu       sfzinstruments
//   strings    Sonatina Symphonic Orchestra, Mattias Westlund (CC Sampling Plus 1.0)
//   the drums  Naked Drums, Wilkinson Audio (CC BY 4.0)

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import * as T from '../public/lib/strip.mjs';
import { hitsAt, plays } from '../public/lib/tapes.mjs';
import { writeSong, SONGS } from '../public/lib/writer.mjs';
import { makeRng } from '../public/engine.mjs';

const SR = 32000, FROM = process.argv[2] || join(tmpdir(), 'beats-recordings'), OUT = new URL('../public/samples/v3/', import.meta.url).pathname, LIST = new URL('../public/lib/recordings.mjs', import.meta.url).pathname;
const recipe = JSON.parse(readFileSync(new URL('recordings.json', import.meta.url)));

// How each instrument is kept: at most `secs`; its start is where it passes `from` of its peak.
const KEEP = {
  bass: { secs: 3.2, from: 0.08 }, rhodes: { secs: 4.5, from: 0.08 }, gtrL: { secs: 2.6, from: 0.08 }, gtrR: { secs: 2.6, from: 0.08 }, muteL: { secs: 0.4, from: 0.08 }, muteR: { secs: 0.4, from: 0.08 }, clean: { secs: 4, from: 0.08 },
  piano: { secs: 5 }, upright: { secs: 3.2 }, nylon2: { secs: 3.6 }, wurli: { secs: 4 }, cp80: { secs: 4.5 }, vibes2: { secs: 4.5 }, tranh: { secs: 4 }, felt: { secs: 5 }, fm: { secs: 4.5 },
  erhu2: { secs: 5, from: 0.02 }, flute2: { secs: 5, from: 0.02 },
  // (A bowed string is held as long as the note: from its second point back to its first.)
  ens: { secs: 4.4, from: 0.02, loop: { span: 1.7, cross: 0.5, speak: 0.4 } }
};
// The drum machines and hand drums the app had already (public/samples/drums/), one take each.
const HAD = ['tr808', 'electro', 'perc'];

// ---- Files ----

async function source({ repo, at, dir }, file) {
  const to = join(FROM, repo, dir, file);
  if (!existsSync(to)) {
    const url = `https://raw.githubusercontent.com/${repo}/${at}/${(dir + file).split('/').map(encodeURIComponent).join('/')}`, r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, Buffer.from(await r.arrayBuffer()));
  }
  return to;
}
const read = (file, sides) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', String(sides), '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return sides === 1 ? [x] : [x.filter((_, i) => !(i & 1)), x.filter((_, i) => i & 1)]; };
function write(id, sides) {
  const n = sides[0].length, x = new Float32Array(n * sides.length), to = `${OUT}${id}.m4a`;
  sides.forEach((s, k) => s.forEach((v, i) => (x[i * sides.length + k] = v)));
  mkdirSync(dirname(to), { recursive: true });
  // (AAC's quick coder: at this rate it leaves the least error of all the ones tried, MP3 included, and whole songs
  // from these files can't be told from ones made of the makers' own.)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', String(sides.length), '-i', '-', '-c:a', 'aac', '-aac_coder', 'fast', '-b:a', sides.length > 1 ? '96k' : '48k', '-fflags', '+bitexact', '-flags:a', '+bitexact', '-map_metadata', '-1', to], { input: Buffer.from(x.buffer) });
}
const each = async (list, f, at = 4) => { const left = [...list]; await Promise.all(Array.from({ length: at }, async () => { while (left.length) await f(left.shift()); })); };

// ---- One note ----

const peakOf = x => x.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
// Played `cents` higher, between its samples by a cubic.
function pitch(x, cents) {
  const r = 2 ** (cents / 1200), n = Math.floor((x.length - 3) / r), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k, a = x[k - 1] || 0, b = x[k], c = x[k + 1], d = x[k + 2]; y[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }
  return y;
}
const ease = (x, from) => { const n = x.length; for (let i = from; i < n; i++) x[i] *= Math.cos(((i - from) / (n - from)) * (Math.PI / 2)) ** 2; return x; };
const middle = x => [...x].sort((a, b) => a - b)[x.length >> 1];
// How loud, over `secs` round each sample.
function around(x, secs) { const w = Math.round(secs * SR), n = x.length, y = new Float64Array(n), v = i => x[i < 0 ? 0 : i >= n ? n - 1 : i] ** 2; let e = 0; for (let i = -(w >> 1); i < w - (w >> 1); i++) e += v(i); for (let i = 0; i < n; i++) { y[i] = Math.sqrt(Math.max(0, e) / w + 1e-12); e += v(i + w - (w >> 1)) - v(i - (w >> 1)); } return y; }
// Bowed for ever: from where the bows really sound, its level steady, the end of the loop faded into what leads up to its start.
function round(x, { span, cross, speak }) {
  const env = around(x, 0.06), top = [...env].sort((a, b) => a - b)[Math.floor(env.length * 0.8)], go = env.findIndex(v => v > speak * top);
  let y = x.slice(Math.max(0, go - Math.round(0.02 * SR))), slow = around(y, 0.5), mid = middle(slow);
  y = y.map((v, i) => v * (mid / Math.max(slow[i], 0.2 * mid)) ** (0.85 * Math.min(1, i / (0.5 * SR))));
  slow = around(y, 0.1); mid = middle(slow);
  let end = y.length - 1;
  while (end > SR * 2 && slow[end] < 0.75 * mid) end -= 160;
  const X = Math.round(cross * SR), b = end - Math.round(0.05 * SR), a = Math.max(X + Math.round(0.35 * SR), b - Math.round(span * SR));
  for (let i = 0; i < X; i++) { const u = ((i / X) * Math.PI) / 2; y[b - X + i] = y[b - X + i] * Math.cos(u) + y[a - X + i] * Math.sin(u); }
  // (A little past the loop's end is what comes after its start, so nothing changes where it goes round.)
  const over = Math.round(0.03 * SR), z = new Float32Array(b + over);
  z.set(y.subarray(0, b)); z.set(y.subarray(a, a + over), b);
  return { y: z, loop: [a, b] };
}
async function note(inst, id, heard) {
  const q = recipe.notes[inst], [file, cents, db] = q.files[id], k = KEEP[inst];
  let [x] = read(await source(q, file), 1), loop = null;
  const pk = peakOf(x), on = x.findIndex(v => Math.abs(v) >= (k.from || 0.06) * pk);
  x = x.subarray(Math.max(0, on - Math.round(0.0015 * SR))).slice(0, Math.round((k.secs + 0.4) * SR));
  let y = pitch(x, -cents).slice(0, Math.round(k.secs * SR));
  if (k.loop) ({ y, loop } = round(y, k.loop));
  else {
    ease(y, Math.round(y.length * 0.75));
    const n = Math.round((heard + 0.15) * SR);
    if (n < y.length) y = ease(y.slice(0, n), n - Math.round(0.15 * SR));
  }
  const g = T.dbOf(db);
  for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, i / 24);
  return { y, loop };
}

// ---- The kits ----

const HP = f => ['hp', f, 0, 0.7], P = (f, db, q = 1) => ['peak', f, db, q], HS = (f, db) => ['high', f, db], LS = (f, db) => ['low', f, db], LP = f => ['lp', f, 0, 0.7];
// Three kits out of one drummer's: punk (tight, loud, close), brk (a break's: drier, higher, crunchy) and club (played
// softly, more of the room than of the close microphones, the cymbals left to ring).
const KITS = {
  punk: {
    kick: { from: 'KICK:center', takes: '5-1 5-2 5-3 3-1', len: 0.42, fade: 0.55, drive: 0.7, comp: { thr: -10, ratio: 3, atk: 0.012, rel: 0.09 }, eq: [P(62, 2.5), P(320, -6, 0.8), P(3600, 5, 0.8), HP(38)], mics: { in: [0], sub: [-9, [LP(130)]], oh: [-22, [HP(300)]], cr: [-17, [HP(90)]], fr: [-13, [HP(90)], 1.3] } },
    snare: { from: 'SNR1:center', takes: '5-1 5-2 5-3 3-1 3-2 1-1 1-2', len: 0.62, fade: 0.6, drive: 0.6, comp: { thr: -12, ratio: 3, atk: 0.008, rel: 0.1 }, eq: [P(205, 3, 1.2), P(445, -5, 2.5), P(900, -2, 1), P(5200, 4, 0.7), HP(110)], mics: { top1: [0], bot: [-5, [HP(250)]], oh: [-8, [HP(250)], 1.2], cr: [-9, [HP(120)]], fr: [-6, [HP(120)], 1.4] } },
    side: { from: 'SIDE:sidestick', takes: '1-1 1-2', len: 0.25, eq: [HP(180), P(1150, -3, 2)], mics: { top1: [0], oh: [-9, [HP(250)]], cr: [-12], fr: [-10, [], 1.3] } },
    hat: { from: 'HH_TGH:tight', takes: '3-1 3-2 3-3 2-1 2-2', len: 0.16, eq: [HP(500), P(950, -3, 1.5), HS(8000, 1)], mics: { di: [0], oh: [-6, [HP(500)], 1.2], cr: [-14, [HP(500)]] } },
    slosh: { from: 'HH_HLF:half', takes: '3-1 3-2 3-3 2-1', len: 0.55, eq: [HP(450), P(700, -3, 1.5), P(5500, -1.5, 1)], mics: { di: [0], oh: [-4, [HP(450)], 1.3], cr: [-10, [HP(400)]] } },
    open: { from: 'HH_OPN:open', takes: '3-1 3-2', len: 0.9, eq: [HP(450), P(560, -3, 1.5), P(5500, -1.5, 1)], mics: { di: [0], oh: [-4, [HP(450)], 1.3], cr: [-10, [HP(400)]] } },
    pedal: { from: 'HH_PDL:pedal', takes: '1-1 1-2', len: 0.16, eq: [HP(600)], mics: { oh: [0, [], 1.2], cr: [-10, [HP(400)]] } },
    ride: { from: 'RD_BOW:bow', takes: '3-1 3-2 2-1', len: 1.6, fade: 0.8, eq: [HP(400), P(461, -4, 3), HS(9000, -2)], mics: { di: [0], oh: [-5, [HP(400)], 1.3] } },
    bell: { from: 'RD_BEL:bell', takes: '1-1 1-2', len: 1.4, fade: 0.8, eq: [HP(400), P(3500, -2)], mics: { di: [0], oh: [-5, [HP(400)], 1.3] } },
    crash: { from: 'CRS1_EDG:edge', takes: '3-1 3-2', len: 2.6, fade: 0.85, eq: [HP(350), P(3800, -3, 0.9), HS(8000, 1.5)], mics: { oh: [0, [], 1.3], cr: [-9, [HP(350)]], fr: [-8, [HP(350)], 1.4] } },
    crash2: { from: 'CRS2_EDG:edge', takes: '3-1 3-2', len: 2.4, fade: 0.85, eq: [HP(350), P(3800, -3, 0.9), HS(8000, 1.5)], mics: { oh: [0, [], 1.3], cr: [-9, [HP(350)]], fr: [-8, [HP(350)], 1.4] } },
    tomH: { from: 'TOM1:center', takes: '3-1 3-2 2-1', len: 0.7, fade: 0.7, drive: 0.5, eq: [HP(80), P(150, 2), P(420, -5, 0.9), P(3800, 4)], mics: { di: [0], oh: [-10, [HP(150)], 1.3], cr: [-13], fr: [-9, [HP(100)], 1.4] } },
    tomM: { from: 'TOM3:center', takes: '3-1 3-2 2-1', len: 0.8, fade: 0.7, drive: 0.5, eq: [HP(60), P(105, 2), P(380, -5, 0.9), P(3800, 4)], mics: { di: [0], oh: [-10, [HP(120)], 1.3], cr: [-13], fr: [-9, [HP(90)], 1.4] } },
    tomL: { from: 'TOM5:center', takes: '3-1 3-2 2-1', len: 0.95, fade: 0.7, drive: 0.5, eq: [HP(45), P(70, 2), P(330, -5, 0.9), P(3500, 4)], mics: { di: [0], oh: [-10, [HP(100)], 1.3], cr: [-13], fr: [-9, [HP(80)], 1.4] } }
  },
  brk: {
    kick: { from: 'KICK:center', takes: '5-1 5-2 3-1', semi: 2, len: 0.3, fade: 0.6, drive: 1.3, comp: { thr: -16, ratio: 4, atk: 0.006, rel: 0.07 }, eq: [P(90, 2), P(330, -3, 0.8), P(3200, 4, 0.8), HP(55)], mics: { in: [0], cr: [-6, [HP(80)]], fr: [-9, [HP(80)], 1.2] } },
    snare: { from: 'SNR2:center', takes: '5-1 5-2 5-3 3-1 3-2 1-1 1-2 1-3', semi: 2, len: 0.34, fade: 0.65, drive: 1.2, comp: { thr: -16, ratio: 4, atk: 0.006, rel: 0.08 }, eq: [P(215, 2, 1.2), P(420, -3, 1.2), P(4800, 4, 0.7), HP(130)], mics: { top1: [0], bot: [-3, [HP(250)]], oh: [-7, [HP(250)], 1.1], cr: [-5, [HP(120)]], fr: [-9, [HP(120)], 1.3] } },
    side: { from: 'SIDE:sidestick', takes: '1-1 1-2', semi: 1, len: 0.2, drive: 0.5, eq: [HP(200), P(1220, -3, 2)], mics: { top1: [0], oh: [-9, [HP(250)]], cr: [-6] } },
    hat: { from: 'HH_CLS:closed', takes: '3-1 3-2 3-3 2-1 2-2', semi: 1, len: 0.14, drive: 0.6, eq: [HP(600), P(960, -3, 1.5)], mics: { di: [0], oh: [-5, [HP(500)], 1.2], cr: [-7, [HP(500)]] } },
    open: { from: 'HH_OPN:open', takes: '3-1 3-2', semi: 1, len: 0.42, fade: 0.7, drive: 0.6, eq: [HP(500), P(590, -3, 1.5)], mics: { di: [0], oh: [-4, [HP(450)], 1.2], cr: [-7, [HP(400)]] } },
    pedal: { from: 'HH_PDL:pedal', takes: '1-1 1-2', semi: 1, len: 0.14, eq: [HP(600)], mics: { oh: [0, [], 1.2], cr: [-8, [HP(400)]] } },
    ride: { from: 'RD_BOW:bow', takes: '3-1 3-2 2-1 2-2', semi: 1, len: 0.9, fade: 0.85, drive: 0.4, eq: [HP(500), P(490, -4, 3)], mics: { di: [0], oh: [-4, [HP(400)], 1.3], cr: [-9, [HP(400)]] } },
    crash: { from: 'CRS2_EDG:edge', takes: '3-1 3-2', len: 2.2, fade: 0.88, drive: 0.4, eq: [HP(400), P(3800, -3, 0.9), HS(8000, 1)], mics: { oh: [0, [], 1.3], cr: [-7, [HP(350)]], fr: [-8, [HP(350)], 1.4] } },
    tomL: { from: 'TOM5:center', takes: '3-1 2-1', semi: 2, len: 0.5, fade: 0.7, drive: 1, eq: [HP(60), P(80, 2), P(360, -4, 0.9), P(3500, 3)], mics: { di: [0], oh: [-10, [HP(100)], 1.2], cr: [-8], fr: [-9, [HP(80)], 1.3] } },
    tomM: { from: 'TOM3:center', takes: '3-1 2-1', semi: 2, len: 0.45, fade: 0.7, drive: 1, eq: [HP(80), P(115, 2), P(400, -4, 0.9), P(3500, 3)], mics: { di: [0], oh: [-10, [HP(100)], 1.2], cr: [-8], fr: [-9, [HP(80)], 1.3] } }
  },
  club: {
    kick: { from: 'KICK:center', takes: '3-1 3-2 2-1 2-2 1-1 1-2', semi: 4, len: 0.5, fade: 0.75, eq: [P(95, 3, 0.9), P(340, -3, 0.8), P(2500, 1, 0.8), HP(45), LP(6000)], mics: { in: [0], sub: [-9, [LP(150)]], oh: [-13, [HP(200)]], cr: [-6, [HP(70)]], fr: [-7, [HP(70)], 1.3] } },
    snare: { from: 'SNR2:center', takes: '4-1 4-2 4-3 2-1 2-2 2-3 1-1 1-2 1-3 1-4', semi: 2, len: 0.5, fade: 0.75, eq: [P(230, 2, 1), P(480, -3, 1.4), P(4200, 2, 0.7), HP(140)], mics: { top1: [0], bot: [-4, [HP(300)]], oh: [-3, [HP(200)], 1.2], cr: [-7, [HP(140)]], fr: [-6, [HP(140)], 1.4] } },
    side: { from: 'SIDE:sidestick', takes: '1-1 1-2 1-3 1-4', semi: 1, len: 0.28, eq: [HP(220), P(1220, -2, 2), HS(7000, 1.5)], mics: { top1: [0], oh: [-4, [HP(250)], 1.2], cr: [-8], fr: [-8, [], 1.3] } },
    hat: { from: 'HH_TGH:tight', takes: '2-1 2-2 2-3 1-1 1-2 1-3', len: 0.16, eq: [HP(700), P(950, -3, 1.5)], mics: { di: [0], oh: [-2, [HP(500)], 1.2], cr: [-10, [HP(500)]] } },
    open: { from: 'HH_HLF:half', takes: '2-1 2-2 1-1', len: 0.6, fade: 0.8, eq: [HP(600), P(700, -3, 1.5)], mics: { di: [0], oh: [-2, [HP(500)], 1.3], cr: [-9, [HP(400)]] } },
    pedal: { from: 'HH_PDL:pedal', takes: '1-1 1-2 1-3 1-4', len: 0.2, eq: [HP(700), HS(8000, 1)], mics: { oh: [0, [], 1.2], di: [-4, [HP(600)]], cr: [-9, [HP(400)]] } },
    ride: { from: 'RD_BOW:bow', takes: '3-1 3-2 3-3 2-1 2-2 2-3 1-1 1-2 1-3', len: 2.4, fade: 0.9, eq: [HP(330), P(461, -4, 3), P(3200, -1.5, 0.8), HS(9000, -1.5)], mics: { di: [0], oh: [-2, [HP(350)], 1.3], cr: [-9, [HP(350)]] } },
    crash: { from: 'CRS1_EDG:edge', takes: '2-1 2-2 1-1', len: 2.8, fade: 0.9, eq: [HP(320), P(3600, -3, 0.9), HS(8500, -1)], mics: { oh: [0, [], 1.3], cr: [-8, [HP(350)]], fr: [-7, [HP(350)], 1.4] } },
    tomH: { from: 'TOM1:center', takes: '2-1 2-2 1-1', semi: 3, len: 0.7, fade: 0.8, eq: [HP(110), P(420, -3, 0.9), P(3500, 1.5)], mics: { di: [0], oh: [-6, [HP(150)], 1.3], cr: [-10], fr: [-7, [HP(100)], 1.4] } },
    tomL: { from: 'TOM5:center', takes: '2-1 2-2 1-1', semi: 4, len: 0.8, fade: 0.8, eq: [HP(70), P(380, -3, 0.9), P(3500, 1.5)], mics: { di: [0], oh: [-6, [HP(120)], 1.3], cr: [-10], fr: [-7, [HP(90)], 1.4] } }
  }
};
// One hit: its microphones, each { name: [dB against the main one, its tools, how wide] }, then the kit's own sound.
const early = ([L, R], secs = 0.12) => { let e = 0; const n = Math.min(L.length, secs * SR); for (let i = 0; i < n; i++) e += L[i] ** 2 + R[i] ** 2; return Math.sqrt(e / 2 / n); };
async function hit(r, take) {
  let L = null, R = null;
  for (const [mic, [db, list = [], width = 1]] of Object.entries(r.mics)) {
    const sides = read(await source(recipe.kits, recipe.kits.files[r.from][mic][take]), 2), n = Math.min(sides[0].length, Math.round(r.len * 1.6 * SR)), [a, b] = sides.map(x => T.eq(x.slice(0, n), SR, list)), g = T.dbOf(db) / (early([a, b]) + 1e-9);
    L ||= new Float32Array(n); R ||= new Float32Array(n);
    for (let i = 0; i < Math.min(n, L.length); i++) { const M = (a[i] + b[i]) / 2, D = ((a[i] - b[i]) / 2) * width; L[i] += g * (M + D); R[i] += g * (M - D); }
  }
  if (r.semi) (L = pitch(L, r.semi * 100)), (R = pitch(R, r.semi * 100));
  T.eq(L, SR, r.eq); T.eq(R, SR, r.eq);
  const pk = Math.max(peakOf(L), peakOf(R));
  for (const x of [L, R]) for (let i = 0; i < x.length; i++) x[i] *= 0.9 / pk;
  if (r.comp) T.squeeze(L, R, SR, r.comp);
  T.drive(L, r.drive || 0); T.drive(R, r.drive || 0);
  const n = Math.min(L.length, Math.round(r.len * SR)), from = Math.round(n * (1 - (r.fade ?? 0.35)));
  return [L, R].map(x => ease(x.slice(0, n), from));
}

// ---- Which of them songs play, and for how long ----

// (Every recording there is, as lib/recordings.mjs would list them.)
const all = { notes: {}, hits: {} };
for (const [inst, q] of Object.entries(recipe.notes)) {
  const by = {};
  for (const id of Object.keys(q.files)) { const [m, l] = id.split('-').map(Number); (by[m] ||= Array(q.gain.length).fill(0))[l - 1]++; }
  all.notes[inst] = { notes: Object.fromEntries(Object.entries(by).map(([m, ls]) => [m, ls.map(n => n || '.').join('')])) };
}
for (const [kit, drums] of Object.entries(KITS)) all.hits[kit] = Object.fromEntries(Object.entries(drums).map(([name, r]) => { const n = {}; for (const t of r.takes.split(' ')) n[t[0]] = (n[t[0]] || 0) + 1; return [name, n]; }));
for (const kit of HAD) all.hits[kit] = Object.fromEntries(readdirSync(new URL(`../public/samples/drums/${kit}/`, import.meta.url)).filter(f => f.endsWith('.m4a')).map(f => [f.slice(0, -4), 1]));

const heard = new Map(), kits = new Set(), R = makeRng(7);
for (const style of Object.keys(SONGS)) for (let s = 0; s < 1200; s++) {
  // (Two in three as the radio plays them, one in three as a remix might ask, in another key.)
  const score = writeSong({ seed: 1e9 + R.int(0, 2e9), style, ...(s % 3 ? {} : { shift: R.int(-6, 6) }) });
  plays(score, (id, t, secs) => heard.set(id, Math.max(heard.get(id) || 0, secs)), all);
  // (All a kit has, hit or not: a drum is a few kilobytes, and any song may come to it.)
  kits.add(score.kit);
}
for (const kit of kits) for (const sound of Object.values(kit)) for (const l of sound.layers) for (const rec of [l.rec, l.of]) if (rec) for (const v of [0.2, 0.5, 1]) for (const id of hitsAt(rec, v, all.hits)) heard.set(id, Infinity);

// ---- Making them ----

const NOTES = {}, HITS = {}, jobs = [];
for (const [inst, q] of Object.entries(recipe.notes)) {
  // (A level a song plays has all its takes.)
  const levels = new Map();
  for (const [id, secs] of heard) if (id.startsWith(`${inst}/`)) { const [m, l] = id.slice(inst.length + 1).split('-'), at = `${m}-${l}`; levels.set(at, Math.max(levels.get(at) || 0, secs)); }
  if (!levels.size) continue;
  const used = new Set([...levels.keys()].map(k => +k.split('-')[0])), notes = {};
  for (const [m, has] of Object.entries(all.notes[inst].notes)) if (used.has(+m)) notes[m] = [...has].map((c, i) => (c === '.' ? '.' : levels.has(`${m}-${i + 1}`) ? c : '0')).join('');
  NOTES[inst] = { gain: q.gain, notes };
  for (const [at, secs] of levels) for (let t = 1; t <= +all.notes[inst].notes[at.split('-')[0]][at.split('-')[1] - 1]; t++) jobs.push({ inst, id: `${at}-${t}`, secs });
}
for (const id of [...heard.keys()].sort()) {
  const [kit, name] = id.split('/'), drum = name.split('-')[0];
  if (all.hits[kit]) ((HITS[kit] ||= {})[drum] = all.hits[kit][drum]);
}
let made = 0, bytes = 0;
const size = id => statSync(`${OUT}${id}.m4a`).size;
await each(jobs, async ({ inst, id, secs }) => {
  const name = `${inst}/${id}`, loops = KEEP[inst].loop;
  if (loops || !existsSync(`${OUT}${name}.m4a`)) {
    const { y, loop } = await note(inst, id, secs);
    if (loop) (NOTES[inst].loop ||= {})[id.split('-')[0]] = loop;
    if (!existsSync(`${OUT}${name}.m4a`)) write(name, [y]), made++;
  }
  bytes += size(name);
});
const drums = Object.entries(KITS).flatMap(([kit, list]) => Object.entries(list).filter(([name]) => HITS[kit]?.[name]).flatMap(([name, r]) => r.takes.split(' ').map(take => ({ id: `${kit}/${name}-${take}`, r, take }))));
await each(drums, async ({ id, r, take }) => { if (!existsSync(`${OUT}${id}.m4a`)) write(id, await hit(r, take)), made++; bytes += size(id); });
// (A click a tenth of a second in: where a browser's decoder puts it says how late it starts everything, lib/sampleload.mjs.)
if (!existsSync(`${OUT}click.m4a`)) { const x = new Float32Array(SR * 0.3); x[SR * 0.1] = 0.9; write('click', [x]); }

const line = o => JSON.stringify(o).replaceAll('"', "'").replace(/'(\w+)':/g, '$1:').replaceAll(',', ', ').replaceAll(':', ': ');
writeFileSync(LIST, `// The recordings the bands play. Made by scripts/recordings.mjs: change that, not this.
// (lib/tapes.mjs reads it: a note's levels softest first, how many takes each has, 0 one no song plays, . one never recorded;
// \`gain\` what brings each level to the instrument's own, \`loop\` the two samples a bowed one goes round between.)

export const NOTES = {
${Object.entries(NOTES).map(([inst, q]) => `  ${inst}: { gain: ${line(q.gain)}, notes: ${line(q.notes)}${q.loop ? `, loop: ${line(Object.fromEntries(Object.entries(q.loop).sort((a, b) => a[0] - b[0])))}` : ''} }`).join(',\n')}
};
// (A drum's takes at each of its loudnesses; 1: a drum machine's or a hand drum's only one, in samples/drums/.)
export const HITS = {
${Object.entries(HITS).map(([kit, list]) => `  ${kit}: ${line(list)}`).join(',\n')}
};
`);
console.log(`${jobs.length} notes and ${drums.length} drum hits, ${(bytes / 1e6).toFixed(1)} MB in all; ${made} made now`);
