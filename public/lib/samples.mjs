// The recorded sounds 樂器 plays (lib/studio.mjs; the songs have a band of
// their own: lib/band.mjs, lib/tapes.mjs). The instruments its band plays too
// come from the band's recordings (TAPES), the other real ones from the
// MusyngKite soundfont, a major third apart (public/samples/mk/, CC BY-SA 3.0);
// the synths, 8-bit and 808 stay made. A note between two is the nearest one
// played a step or two higher or lower. Its drums are a genre's own kit, each
// mixed as its songs play it (lib/make.mjs gridKit). Brought to the page for
// what is on the grid (lib/sampleload.mjs loadBank, loadKit), and played
// through voice() (lib/synth.mjs). With none here (offline the first time, the
// tests), the made voices play.
//
//   notesOf(inst, lo, hi) -> [{ midi, path }] (the files to play it from; none: a made one)
//   playSample(bank, midi, sr, hold, vel, variant, release) -> Float32Array | null
//   withKit(id, fn)       -> fn() with the drums of that kit

import { NOTES } from './recordings.mjs';
import { noteOf, tapePath } from './tapes.mjs';

// [lowest MIDI note, highest] of those from the soundfont.
const SOUNDFONT = {
  clav: [36, 88], organ: [36, 96], marimba: [44, 96], kalimba: [48, 96], musicbox: [60, 104], glass: [60, 104], bell: [52, 88], steel: [48, 92], harp: [36, 96], distgtr: [40, 84], banjo: [48, 84],
  sitar: [48, 84], pizz: [36, 88], brass: [36, 84], sax: [48, 84], harmonica: [48, 84], accordion: [44, 84], choir: [44, 84], vox: [44, 84], slap: [24, 64]
};
// (The electric piano a real one of 1983, the guzheng its Vietnamese cousin the đàn tranh.)
const TAPES = { piano: 'piano', keys: 'fm', rhodes: 'rhodes', vibes: 'vibes2', nylon: 'nylon2', guitar: 'clean', guzheng: 'tranh', strings: 'ens', erhu: 'erhu2', flute: 'flute2', bass: 'bass', upright: 'upright' };
export const RECORDED = [...Object.keys(TAPES), ...Object.keys(SOUNDFONT)];
export function notesOf(inst, lo = 0, hi = 127) {
  const near = m => m >= lo && m <= hi, tape = TAPES[inst];
  if (tape) return Object.keys(NOTES[tape].notes).map(Number).filter(near).map(m => ({ midi: m, path: tapePath(noteOf(tape, m, 0.7, 0).id) }));
  const [a, b] = SOUNDFONT[inst] || [1, 0], out = [];
  for (let m = Math.ceil(a / 4) * 4; m <= b; m += 4) if (near(m)) out.push({ midi: m, path: `mk/${inst}/${m}.mp3` });
  return out;
}
// How each kind of instrument lets go of a note: a struck or plucked one rings
// on as recorded (only a short note is damped), a held one stops with the hand.
const RINGS = new Set(['piano', 'vibes', 'marimba', 'kalimba', 'musicbox', 'glass', 'bell', 'steel', 'harp', 'nylon', 'guitar', 'banjo', 'guzheng', 'sitar', 'pizz', 'rhodes', 'keys', 'clav']);

// The held instruments (bowed, blown, sung, an organ): a note as long as the hand holds it.
const HELD = new Set(['strings', 'organ', 'erhu', 'brass', 'sax', 'flute', 'harmonica', 'accordion', 'choir', 'vox']);
// A recording's loop: from 1 s in (past the attack) to its end, the last 0.3 s faded into what led up to
// the loop's start (equal power: the two are different moments of one sound, not the same wave).
// -> { at(j) }: the recording's sample j, past the end read from round the loop.
function loopOf(x, sr) {
  const end = x.length - 3;
  const start = Math.round(1 * sr);
  const len = end - start;
  const F = Math.min(Math.round(0.3 * sr), start - 1, len >> 1);
  const at = j => {
    if (j < 0) return undefined;
    if (j >= end) j = start + ((j - start) % len);
    if (j < end - F) return x[j];
    const t = (j - (end - F)) / F;
    return x[j] * Math.cos((t * Math.PI) / 2) + x[j - len] * Math.sin((t * Math.PI) / 2);
  };
  return { at };
}

// One note from the recorded ones: the nearest, played faster or slower (a
// four-point curve between samples, so a moved note stays clean), held
// `hold` seconds then let go over `release`; a softer one darker (`vel`), the
// second take (`variant`) a few cents off and started a hair later in the
// recording, so a repeated note is never the same twice.
export function playSample(bank, midi, sr, hold, vel = 0.7, variant = 0, release = 0.3) {
  if (!bank?.notes?.length) return null;
  let near = bank.notes[0];
  for (const n of bank.notes) if (Math.abs(n.midi - midi) < Math.abs(near.midi - midi)) near = n;
  const cents = variant ? (midi % 2 ? 2 : -2) : 0;
  const rate = 2 ** ((midi - near.midi + cents / 100) / 12) * (bank.sr / sr);
  const x = near.x;
  // (Kept as 16-bit samples (lib/sampleload.mjs), or floats.)
  const S = x instanceof Int16Array ? 1 / 32768 : 1;
  const from = variant ? Math.round(0.0015 * bank.sr) : 0;
  const ring = RINGS.has(bank.inst);
  // (Struck: as long as it rings, up to the hold and a long tail; held: the hold and its release.)
  const want = ring ? Math.max(hold + release, Math.min(hold + 2.2, 2.6)) : hold + release;
  // (A held one longer than its recording (3.2 s kept): its steady part played round again, each turn
  // crossfaded into the next, so a long string chord holds to its end instead of stopping mid-chord.)
  const loop = HELD.has(bank.inst) && x.length > 1.6 * bank.sr && from + want * sr * rate > x.length - 3 ? loopOf(x, bank.sr) : null;
  const n = Math.max(1, loop ? Math.round(want * sr) : Math.min(Math.round(want * sr), Math.floor((x.length - from - 3) / rate)));
  const out = new Float32Array(n);
  const at = loop ? loop.at : null;
  const h = Math.round(hold * sr);
  const k = Math.exp(-4 / (Math.max(0.03, ring ? Math.max(release, Math.min(1.2, hold * 0.8 + 0.25)) : release) * sr));
  const fadeIn = Math.max(1, Math.round(0.0015 * sr));
  let g = 1;
  let p = from;
  for (let i = 0; i < n; i++) {
    const j = Math.floor(p);
    const t = p - j;
    const a = at ? at(j - 1) ?? at(j) : x[j - 1] ?? x[j];
    const b = at ? at(j) : x[j];
    const c = at ? at(j + 1) ?? b : x[j + 1] ?? b;
    const d = at ? at(j + 2) ?? c : x[j + 2] ?? c;
    // (Catmull-Rom between b and c.)
    const v = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    if (i >= h) g *= k;
    out[i] = v * S * g * (i < fadeIn ? i / fadeIn : 1);
    p += rate;
  }
  // (The last moment eased to nothing: no click where the recording or the note ends.)
  const ease = Math.min(n, Math.round(0.006 * sr));
  for (let i = 0; i < ease; i++) out[n - 1 - i] *= i / ease;
  // A softer hit is darker: one pole, its corner from 2.5 kHz (soft) to open (hard).
  if (vel < 0.95) {
    const hz = 2500 + 16000 * vel * vel;
    const cf = 1 - Math.exp((-2 * Math.PI * Math.min(hz, sr * 0.45)) / sr);
    let s = 0;
    for (let i = 0; i < n; i++) out[i] = s += cf * (out[i] - s);
  }
  return out;
}

// ---- The banks: an instrument's { inst, sr, notes: [{ midi, x }] }, a kit's drum { inst: 'drum:<kit>:<lane>', sr, takes: { hard, soft } } ----
const BANKS = new Map();
export const bankOf = inst => BANKS.get(inst) || null;
export function useBanks(list) { for (const b of list) BANKS.set(b.inst, b); }

// The kit playing now ('house/<band>'), and its bank for a drum.
let kitNow = null;
export function withKit(id, fn) {
  const was = kitNow;
  kitNow = id || null;
  try {
    return fn();
  } finally {
    kitNow = was;
  }
}
export const drumBank = drum => (kitNow && BANKS.get(`drum:${kitNow}:${drum}`)) || null;
// One hit of it at the phone's rate, a soft one its own recording.
export function playDrum(bank, sr, vel = 0.7) {
  const x0 = vel < 0.5 ? bank.takes.soft : bank.takes.hard, rate = bank.sr / sr, out = new Float32Array(Math.max(1, Math.floor((x0.length - 2) / rate)));
  for (let i = 0; i < out.length; i++) { const p = i * rate, j = Math.floor(p), t = p - j; out[i] = (x0[j] + t * (x0[j + 1] - x0[j])) / 32768; }
  return out;
}
