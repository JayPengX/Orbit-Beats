// The instruments a song makes itself (lib/band.mjs plays them next to the
// recorded ones): stacked saws, plucks, leads, pads, basses, bells, the
// electronic drums and the sweeps between sections. Each gives one note or
// hit as stereo Float32Arrays, the same every time for the same arguments.

import { bend, eq, run, section } from './strip.mjs';

const TAU = 2 * Math.PI;
export const hzOf = m => 440 * 2 ** ((m - 69) / 12);

// ---- Waves: one turn of each, with no harmonic over what the sample rate holds ----

// (p25 and p12: a pulse that is up a quarter or an eighth of its turn, as the old game machines had.)
const DUTY = { p25: 0.25, p12: 0.125 };
const TURN = 2048, HARM = [1, 2, 3, 4, 6, 8, 11, 16, 23, 32, 45, 64, 90, 128, 181, 256, 362, 512];
const waves = new Map();
function wave(kind, f, sr) {
  const top = (0.46 * sr) / f;
  let h = 1;
  for (const k of HARM) if (k <= top) h = k;
  const key = `${kind}${h}`;
  let t = waves.get(key);
  if (t) return t;
  t = new Float32Array(TURN + 1);
  for (let k = 1; k <= h; k++) {
    // (soft: a saw with a darker top; pulse: a square's odd harmonics and a little of the even ones.)
    const g = kind === 'saw' ? 0.6 / k : kind === 'soft' ? 0.62 / k ** 1.45 : kind === 'square' ? (k & 1 ? 0.95 / k : 0) : kind === 'tri' ? (k & 1 ? (k & 2 ? -0.81 : 0.81) / (k * k) : 0) : DUTY[kind] ? (1.05 * Math.sin(Math.PI * k * DUTY[kind])) / k : k === 1 ? 1 : 0;
    if (!g) continue;
    // (The last harmonics eased off, so the wave has no ripple at its corner.)
    const e = h > 4 ? Math.cos((Math.PI / 2) * (k / (h + 1)) ** 2) : 1, w = (TAU * k) / TURN;
    let s0 = 0, s1 = Math.sin(w);
    const c2 = 2 * Math.cos(w);
    for (let i = 0; i < TURN; i++) { t[i] += g * e * s0; const s2 = c2 * s1 - s0; s0 = s1; s1 = s2; }
  }
  t[TURN] = t[0];
  waves.set(key, t);
  return t;
}

// Whole numbers from a seed, for the starting phases (a note's own, so it's the same each time).
const mix32 = s => { let t = (s + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const noiseOf = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 2147483648) - 1; }; };

// ---- The one synthesizer: oscillators, a filter and two envelopes ----

// p: { osc: [{ w, semi, g, uni, det (cents, the outermost), wide 0..1 }], amp: [attack, decay, sustain, release],
//      lp: { f, env (octaves), a, d, s, q, key 0..1, vel (octaves), poles 2 | 4 }, hp, vib: { hz, cents, after }, drive, from (glide: [semitones, seconds]), noise }
export function synth(midi, secs, vel, sr, p, salt = 0) {
  const [a, d, s, r] = p.amp, n = Math.max(1, Math.round((secs + r) * sr)), L = new Float32Array(n), R = new Float32Array(n), f0 = hzOf(midi);
  const STEP = 16, blocks = Math.ceil(n / STEP), bendy = p.vib || p.from;
  // (How far the pitch is from the note, block by block: a glide in, a vibrato once it's held.)
  let ratio = null;
  if (bendy) {
    ratio = new Float64Array(blocks + 1);
    for (let b = 0; b <= blocks; b++) {
      const t = (b * STEP) / sr;
      let c = 0;
      if (p.from) c += p.from[0] * 100 * Math.exp((-4 * t) / p.from[1]);
      if (p.vib) c += p.vib.cents * Math.sin(TAU * p.vib.hz * t) * Math.min(1, Math.max(0, (t - p.vib.after) / 0.25));
      ratio[b] = 2 ** (c / 1200);
    }
  }
  let k = 0;
  for (const o of p.osc) {
    const uni = o.uni || 1, base = f0 * 2 ** ((o.semi || 0) / 12), g0 = (o.g ?? 1) / Math.sqrt(uni);
    for (let u = 0; u < uni; u++, k++) {
      const x = uni > 1 ? (2 * u) / (uni - 1) - 1 : 0;   // -1 … 1 across the stack
      // (Uneven detune, as the classic stacks have: the middle ones close, the outer ones further.)
      const cents = (o.cents || 0) + (o.det || 0) * Math.sign(x) * Math.abs(x) ** 1.3, f = base * 2 ** (cents / 1200), t = wave(o.w, f * 1.02, sr);
      const pan = uni > 1 ? (u % 2 ? 1 : -1) * Math.abs(x) * (o.wide ?? 0.8) : (o.pan || 0);
      const gl = g0 * Math.cos((Math.PI / 4) * (1 + pan)) * Math.SQRT2, gr = g0 * Math.sin((Math.PI / 4) * (1 + pan)) * Math.SQRT2;
      const inc = (f * TURN) / sr;
      let ph = (o.sync ? 0 : mix32(midi * 131 + k * 977 + salt * 7919)) * TURN;
      for (let b = 0, i = 0; b < blocks; b++) {
        const e = Math.min(n, i + STEP), st = ratio ? inc * ratio[b] : inc;
        for (; i < e; i++) {
          const j = ph | 0, v = t[j] + (t[j + 1] - t[j]) * (ph - j);
          L[i] += v * gl; R[i] += v * gr;
          ph += st;
          if (ph >= TURN) ph -= TURN;
        }
      }
    }
  }
  if (p.noise) { const z = noiseOf(midi + 7), y = noiseOf(midi + 90); for (let i = 0; i < n; i++) L[i] += z() * p.noise, R[i] += y() * p.noise; }
  // The filter: a state-variable low-pass (zero-delay), once or twice, its cutoff moved every 16 samples.
  if (p.lp) {
    const q = p.lp, kq = 1 / (q.q || 0.8), top = q.f * 2 ** (((q.key || 0) * (midi - 60)) / 12 + (q.vel || 0) * (vel - 0.8)), two = q.poles === 4;
    const st = new Float64Array(8);
    for (let b = 0, i = 0; b < blocks; b++) {
      const t = (b * STEP) / sr, env = !q.env ? 0 : t < q.a ? t / q.a : (q.s || 0) + (1 - (q.s || 0)) * Math.exp(-(t - q.a) / q.d);
      const fc = Math.min(sr * 0.45, env ? top * 2 ** (q.env * env) : top), g = Math.tan((Math.PI * fc) / sr), a1 = 1 / (1 + g * (g + kq)), a2 = g * a1, a3 = g * a2, e = Math.min(n, i + STEP);
      for (; i < e; i++) {
        let v3 = L[i] - st[1], v1 = a1 * st[0] + a2 * v3, v2 = st[1] + a2 * st[0] + a3 * v3;
        st[0] = 2 * v1 - st[0]; st[1] = 2 * v2 - st[1];
        if (two) { v3 = v2 - st[3]; v1 = a1 * st[2] + a2 * v3; const w = st[3] + a2 * st[2] + a3 * v3; st[2] = 2 * v1 - st[2]; st[3] = 2 * w - st[3]; v2 = w; }
        L[i] = v2;
        v3 = R[i] - st[5]; v1 = a1 * st[4] + a2 * v3; v2 = st[5] + a2 * st[4] + a3 * v3;
        st[4] = 2 * v1 - st[4]; st[5] = 2 * v2 - st[5];
        if (two) { v3 = v2 - st[7]; v1 = a1 * st[6] + a2 * v3; const w = st[7] + a2 * st[6] + a3 * v3; st[6] = 2 * v1 - st[6]; st[7] = 2 * w - st[7]; v2 = w; }
        R[i] = v2;
      }
    }
  }
  if (p.hp) { const c = section('hp', p.hp, sr); run(L, c); run(R, c); }
  if (p.drive) for (let i = 0; i < n; i++) (L[i] = bend(L[i] * (1 + p.drive)) * 0.8), (R[i] = bend(R[i] * (1 + p.drive)) * 0.8);
  // The loudness envelope: in by `a`, falling to `s` by `d`, let go of at the note's end.
  const off = secs * sr, kd = 1 / (d * sr), aN = Math.max(1, a * sr), kr = 1 / (Math.max(0.004, r) * sr);
  for (let i = 0; i < n; i++) {
    let e = i < aN ? i / aN : s + (1 - s) * Math.exp(-(i - aN) * kd);
    if (i > off) { const z = 1 - (i - off) * kr; e *= z > 0 ? z * z : 0; }
    L[i] *= e * vel; R[i] *= e * vel;
  }
  return { L, R };
}

// ---- Bells: pairs of sines, one bending the other ----

// p.pairs: [{ c (the heard one's ratio), m (the bender's), i (how much), d (how fast that dies), g, a (how long it rings) }]
export function chime(midi, secs, vel, sr, p) {
  const n = Math.round((secs + (p.tail || 1.2)) * sr), L = new Float32Array(n), R = new Float32Array(n), f = hzOf(midi), off = secs * sr, rel = (p.tail || 1.2) * sr;
  p.pairs.forEach((q, k) => {
    for (const [out, side] of [[L, -1], [R, 1]]) {
      const w1 = (TAU * f * q.c * 2 ** ((side * (q.wide ?? 2.5)) / 1200)) / sr, w2 = (TAU * f * q.m * 2 ** ((side * -1.5) / 1200)) / sr, ka = Math.exp(-1 / (q.a * sr)), kd = Math.exp(-1 / (q.d * sr));
      let A = (q.g ?? 1) * vel, I = q.i * (0.5 + 0.6 * vel), p1 = 0, p2 = k * 0.7;
      for (let i = 0; i < n; i++) { out[i] += A * Math.sin(p1 + I * Math.sin(p2)); p1 += w1; p2 += w2; A *= ka; I *= kd; }
    }
  });
  const at = Math.round(0.0012 * sr);
  for (let i = 0; i < n; i++) { const e = (i < at ? i / at : 1) * (i > off ? Math.max(0, 1 - (i - off) / rel) ** 2 : 1); L[i] *= e; R[i] *= e; }
  return { L, R };
}

// ---- Low end: a sine with enough harmonics for a phone's speaker to hear ----

// p: { warm 0..1 (the harmonics), drop: [semitones, seconds] (an 808's fall), slide: semitones it comes from, rel, decay }
export function low(midi, secs, vel, sr, p = {}) {
  const rel = p.rel ?? 0.05, n = Math.round((secs + rel) * sr), x = new Float32Array(n), f = hzOf(midi), warm = p.warm ?? 0.4, off = secs * sr;
  let ph = 0;
  const at = Math.max(1, (p.atk ?? 0.004) * sr), kd = p.decay ? 1 / (p.decay * sr) : 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let semi = 0;
    if (p.drop) semi += p.drop[0] * Math.exp(-t / p.drop[1]);
    if (p.slide) semi += p.slide * Math.exp((-5 * t) / (p.over || 0.09));
    ph += (TAU * f * 2 ** (semi / 12)) / sr;
    const s = Math.sin(ph), e = (i < at ? i / at : 1) * (kd ? Math.exp(-i * kd) : 1) * (i > off ? Math.max(0, 1 - (i - off) / (rel * sr)) ** 2 : 1);
    // (Bent a little to one side: an octave and a twelfth over the note, quieter as the note dies.)
    x[i] = ((1 - warm) * s * e + warm * (bend(2.2 * s * e + 0.35 * e) - bend(0.35 * e)) * 0.95) * vel;
  }
  return { L: x, R: x };
}

// ---- Electronic drums ----

const env = (i, sr, d) => Math.exp(-i / (d * sr));
// A kick: a sine falling from `top` to `end` Hz, its click on top. p: { top, end, fall, hold, len, click, drive }
export function thump(sr, { top = 210, end = 50, fall = 0.024, hold = 0.045, len = 0.17, click = 0.35, drive = 1.2, low: lo = 1 } = {}) {
  const n = Math.round((hold + len * 5) * sr), x = new Float32Array(n), z = noiseOf(31);
  let ph = 0, c = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, f = end + (top - end) * Math.exp(-t / fall) + 900 * Math.exp(-t / 0.0024) * click;
    ph += (TAU * f) / sr;
    const a = t < hold ? 1 : Math.exp(-(t - hold) / len);
    c += 0.5 * (z() - c);
    x[i] = bend(Math.sin(ph) * a * (1 + drive) * lo) + c * click * 0.7 * Math.exp(-t / 0.003);
  }
  const f = Math.round(0.02 * sr);
  for (let i = 0; i < f; i++) x[n - 1 - i] *= i / f;
  return { L: x, R: x };
}
// A clap: four hands a few hundredths apart, then the room they're in; a different one each side.
export function clap(sr, { hz = 1500, tail = 0.13, seed = 5, bright = 0 } = {}) {
  const n = Math.round(tail * 5 * sr), side = s => {
    const z = noiseOf(seed * 97 + s), x = new Float32Array(n), hits = [0, 0.0095 + s * 0.001, 0.0195 - s * 0.0012, 0.0285 + s * 0.0008].map(t => Math.round(t * sr));
    for (let i = 0; i < n; i++) {
      let a = 0;
      hits.forEach((h, k) => { if (i >= h) a = Math.max(a, (k < 3 ? 0.8 : 1) * env(i - h, sr, k < 3 ? 0.0055 : 0.02)); });
      if (i >= hits[3]) a = Math.max(a, 0.34 * env(i - hits[3], sr, tail));
      x[i] = z() * a;
    }
    return eq(x, sr, [['hp', 650, 0, 0.8], ['peak', hz, 11, 1.4], ['peak', hz * 2.3, 5, 1.2], ['lp', 9500 + 3000 * bright, 0, 0.7]]);
  };
  return { L: side(0), R: side(1) };
}
// A snare: two drum-skin tones under a burst of noise.
export function crack(sr, { hz = 190, body = 0.8, tone = 0.09, noise = 0.8, tail = 0.12, seed = 9, bright = 0.5 } = {}) {
  const n = Math.round(Math.max(tone, tail) * 5.5 * sr), L = new Float32Array(n), R = new Float32Array(n), zl = noiseOf(seed), zr = noiseOf(seed + 40), nl = new Float32Array(n), nr = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = 0.75 * env(i, sr, tail) + 0.5 * env(i, sr, 0.012); nl[i] = zl() * a; nr[i] = zr() * a; }
  for (const x of [nl, nr]) eq(x, sr, [['hp', 900, 0, 0.7], ['peak', 3400, 4 + 3 * bright, 0.8], ['lp', 11000, 0, 0.7]]);
  let p1 = 0, p2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, up = 1 + 0.9 * Math.exp(-t / 0.006);
    p1 += (TAU * hz * up) / sr; p2 += (TAU * hz * 1.72 * up) / sr;
    const b = body * bend(1.6 * (Math.sin(p1) * env(i, sr, tone) + 0.55 * Math.sin(p2) * env(i, sr, tone * 0.6)));
    L[i] = b + noise * nl[i]; R[i] = b + noise * nr[i];
  }
  return { L, R };
}
// A snare in a big room whose door is shut on it: the noise stays loud, then is cut off.
export function gated(sr, { hz = 178, secs = 0.24, body = 0.8, noise = 0.55, seed = 19, bright = 0.4 } = {}) {
  const n = Math.round((secs + 0.05) * sr), x = crack(sr, { hz, body, tone: 0.1, noise: 0.5, tail: 0.05, seed, bright }), side = k => {
    const z = noiseOf(seed * 71 + k), y = new Float32Array(n), src = k ? x.R : x.L;
    for (let i = 0; i < n; i++) { const t = i / sr; y[i] = z() * noise * (t < secs ? 0.9 - 0.45 * (t / secs) : 0.45 * Math.max(0, 1 - (t - secs) / 0.045) ** 2) * Math.min(1, t / 0.004); }
    eq(y, sr, [['hp', 420, 0, 0.7], ['peak', 1500, 3, 0.8], ['lp', 6500 + 2500 * bright, 0, 0.7]]);
    for (let i = 0; i < n && i < src.length; i++) y[i] += src[i];
    return y;
  };
  return { L: side(0), R: side(1) };
}
// A finger snap: a very short burst, high and dry.
export function snap(sr, seed = 3) {
  const c = clap(sr, { hz: 2300, tail: 0.045, seed, bright: 1 });
  for (const x of [c.L, c.R]) eq(x, sr, [['hp', 1100, 0, 0.9], ['peak', 2100, 7, 3]]);
  return c;
}
// An electronic hat: six squares that never meet, and air. `d` how long it rings.
export function tick(sr, { d = 0.028, tone = 0.45, seed = 11, hz = 7200 } = {}) {
  const n = Math.round(d * 6 * sr), L = new Float32Array(n), R = new Float32Array(n), zl = noiseOf(seed), zr = noiseOf(seed + 3), F = [205.3, 304.4, 369.6, 522.7, 540, 800].map(f => (f * 1.9) / sr);
  for (let i = 0; i < n; i++) {
    let m = 0;
    for (const f of F) m += (i * f) % 1 < 0.5 ? 1 : -1;
    const a = 0.7 * env(i, sr, d) + 0.3 * env(i, sr, d * 0.25);
    L[i] = (m * 0.17 * tone + zl() * 0.8 * (1 - tone)) * a; R[i] = (m * 0.17 * tone + zr() * 0.8 * (1 - tone)) * a;
  }
  for (const x of [L, R]) eq(x, sr, [['hp', hz, 0, 0.9], ['hp', hz * 0.7, 0, 0.7]]);
  return { L, R };
}

// ---- Between sections ----

// Air rising into a downbeat: noise through a filter that opens, louder all the way, and a tone climbing under it.
export function rise(secs, sr, { from = 400, to = 9000, tone = 0, seed = 21 } = {}) {
  const n = Math.round(secs * sr), side = s => {
    const z = noiseOf(seed + s * 17), x = new Float32Array(n);
    let a = 0, b = 0, ph = s, g = 0, k1 = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      // (A band-pass that climbs with it, wide enough to stay air and not a whistle.)
      if (!(i & 15)) (g = Math.tan((Math.PI * Math.min(from * (to / from) ** u, sr * 0.42)) / sr)), (k1 = 1 / (1 + g * (g + 1.1)));
      const v3 = z() - b, v1 = k1 * (a + g * v3), v2 = b + g * v1;
      a = 2 * v1 - a; b = 2 * v2 - b;
      if (tone) ph += (TAU * tone * 2 ** (u * 2)) / sr;
      x[i] = (0.55 * v1 + (tone ? 0.12 * Math.sin(ph) : 0)) * (0.06 + 0.94 * u ** 2.2);
    }
    const f = Math.round(0.012 * sr);
    for (let i = 0; i < f; i++) x[n - 1 - i] *= i / f;
    return x;
  };
  return { L: side(0), R: side(1) };
}
// The other way: air falling away after a downbeat.
export function fall(secs, sr, opts = {}) {
  const x = rise(secs, sr, { from: 300, to: 7000, seed: 33, ...opts });
  x.L.reverse(); x.R.reverse();
  return x;
}
// A deep hit under a new section: a slow kick and its rumble.
export function boom(sr, { end = 38, len = 0.55 } = {}) {
  const x = thump(sr, { top: 120, end, fall: 0.05, hold: 0.05, len, click: 0.05, drive: 0.6 });
  return x;
}
// A record's dust: small pops, a few loud ones among them, and the needle's breath.
export function dust(secs, sr, { pops = 8, hiss = 0.03, seed = 41 } = {}) {
  const n = Math.round(secs * sr), L = new Float32Array(n), R = new Float32Array(n), z = noiseOf(seed), u = () => (z() + 1) / 2;
  let a = 0, b = 0;
  for (let i = 0; i < n; i++) (a += 0.25 * (z() - a)), (b += 0.25 * (z() - b)), (L[i] = a * hiss), (R[i] = b * hiss);
  for (let k = 0; k < secs * pops; k++) {
    const at = Math.floor(u() * (n - 80)), g = 0.12 + 0.88 * u() ** 6, side = u(), len = 3 + 14 * u() ** 2, w = 0.5 + 1.6 * u();
    for (let i = 0; i < 70; i++) { const s = g * Math.cos(w * i) * Math.exp(-i / len); L[at + i] += s * (1 - 0.7 * side); R[at + i] += s * (0.3 + 0.7 * side); }
  }
  return { L: eq(L, sr, [['hp', 500, 0, 0.7], ['lp', 7000, 0, 0.7]]), R: eq(R, sr, [['hp', 500, 0, 0.7], ['lp', 7000, 0, 0.7]]) };
}
// A far shore: two slow waves of soft noise, each side its own, ending as quiet as it began so the next can follow on.
export function surf(secs, sr, { hz = 620, seed = 23, floor = 0.22, waves = 2 } = {}) {
  const n = Math.round(secs * sr), one = s => {
    const x = new Float32Array(n), z = noiseOf(s), off = s % 5 ? 0.06 : -0.06;
    let a = 0, b = 0, c = 0;
    for (let i = 0; i < n; i++) {
      // (In quicker than it goes out.)
      const u = ((i / n) * waves) % 1, w = u < 0.4 + off ? u / (0.4 + off) : (1 - u) / (0.6 - off), e = w * w * (3 - 2 * w), k = 1 - Math.exp((-2 * Math.PI * hz * (0.55 + 0.9 * e)) / sr);
      a += k * (z() - a); b += k * (a - b); c += 0.004 * (b - c);
      x[i] = (b - c) * (floor + (1 - floor) * e);
    }
    return x;
  };
  return { L: one(seed), R: one(seed + 7) };
}
// Any sound backwards, ending on the beat (a crash sucked in before a downbeat).
export function backwards({ L, R }, secs, sr) {
  const n = Math.round(secs * sr), m = Math.min(L.length, n), f = Math.round(0.006 * sr);
  const take = x => { const y = new Float32Array(n); for (let i = 0; i < m; i++) y[n - 1 - i] = x[i]; for (let i = 0; i < n; i++) y[i] *= Math.min(1, (i / n) * 1.2) ** 1.5; for (let i = 0; i < f; i++) y[n - 1 - i] *= i / f; return y; };
  return { L: take(L), R: take(R) };
}
