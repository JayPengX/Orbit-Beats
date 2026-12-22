// The sound tools a song's parts go through (lib/band.mjs): filters, a
// compressor, saturation, a guitar amp and its cabinet, a plate and a room,
// an echo. Every one works on Float32Arrays in place, over [from, to) only,
// so a part that rests costs nothing. No DOM, no random numbers: the same
// song always comes out the same.

const TAU = 2 * Math.PI;
export const dbOf = d => 10 ** (d / 20);

// ---- Filters (the audio EQ cookbook's second-order sections) ----

// One section: kind lp | hp | bp | peak | low | high (shelves), at `f` Hz.
export function section(kind, f, sr, { q = Math.SQRT1_2, db = 0 } = {}) {
  const w = (TAU * Math.min(f, sr * 0.47)) / sr, cs = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (db / 40);
  let b0, b1, b2, a0, a1, a2;
  if (kind === 'lp') (b0 = (1 - cs) / 2), (b1 = 1 - cs), (b2 = b0), (a0 = 1 + al), (a1 = -2 * cs), (a2 = 1 - al);
  else if (kind === 'hp') (b0 = (1 + cs) / 2), (b1 = -1 - cs), (b2 = b0), (a0 = 1 + al), (a1 = -2 * cs), (a2 = 1 - al);
  else if (kind === 'bp') (b0 = al), (b1 = 0), (b2 = -al), (a0 = 1 + al), (a1 = -2 * cs), (a2 = 1 - al);
  else if (kind === 'peak') (b0 = 1 + al * A), (b1 = -2 * cs), (b2 = 1 - al * A), (a0 = 1 + al / A), (a1 = -2 * cs), (a2 = 1 - al / A);
  else {
    const s = 2 * Math.sqrt(A) * al, k = kind === 'low' ? 1 : -1;
    b0 = A * (A + 1 - k * (A - 1) * cs + s);
    b1 = k * 2 * A * (A - 1 - k * (A + 1) * cs);
    b2 = A * (A + 1 - k * (A - 1) * cs - s);
    a0 = A + 1 + k * (A - 1) * cs + s;
    a1 = -k * 2 * (A - 1 + k * (A + 1) * cs);
    a2 = A + 1 + k * (A - 1) * cs - s;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
// (What rings on in a filter once its sound has stopped is dropped as soon as it is under FAINT, looked at every
// 64 samples: left to fade for ever, numbers that small are many times slower to work with.)
const FAINT = 1e-12, faint = v => v < FAINT && v > -FAINT;
export function run(x, [b0, b1, b2, a1, a2], from = 0, to = x.length) {
  let s1 = 0, s2 = 0;
  for (let i = from; i < to; ) {
    for (const e = Math.min(to, i + 64); i < e; i++) {
      const v = x[i], y = b0 * v + s1;
      s1 = b1 * v - a1 * y + s2;
      s2 = b2 * v - a2 * y;
      x[i] = y;
    }
    if (faint(s1) && faint(s2)) s1 = s2 = 0;
  }
  return x;
}
// Several at once: [[kind, Hz, dB or null, q], …].
const sections = (sr, list) => list.map(([kind, f, db = 0, q]) => section(kind, f, sr, { db: db || 0, ...(q ? { q } : {}) }));
export function eq(x, sr, list, from = 0, to = x.length) {
  for (const c of sections(sr, list)) run(x, c, from, to);
  return x;
}
// The same on both sides in one go, two sections a pass (half the time: a song spends most of its own in here).
export function eqBoth(L, R, sr, list, from = 0, to = L.length) {
  const C = sections(sr, list);
  let k = 0;
  if (C.length & 1) runBoth(L, R, C[k++], from, to);
  for (; k < C.length; k += 2) runTwo(L, R, C[k], C[k + 1], from, to);
}
function runBoth(L, R, [b0, b1, b2, a1, a2], from, to) {
  let s1 = 0, s2 = 0, t1 = 0, t2 = 0;
  for (let i = from; i < to; ) {
    for (const e = Math.min(to, i + 64); i < e; i++) {
      const v = L[i], w = R[i], y = b0 * v + s1, z = b0 * w + t1;
      s1 = b1 * v - a1 * y + s2; t1 = b1 * w - a1 * z + t2;
      s2 = b2 * v - a2 * y; t2 = b2 * w - a2 * z;
      L[i] = y; R[i] = z;
    }
    if (faint(s1) && faint(s2) && faint(t1) && faint(t2)) s1 = s2 = t1 = t2 = 0;
  }
}
function runTwo(L, R, [b0, b1, b2, a1, a2], [c0, c1, c2, d1, d2], from, to) {
  let s1 = 0, s2 = 0, t1 = 0, t2 = 0, p1 = 0, p2 = 0, q1 = 0, q2 = 0;
  for (let i = from; i < to; ) {
    for (const e = Math.min(to, i + 64); i < e; i++) {
      const v = L[i], w = R[i], y = b0 * v + s1, z = b0 * w + t1;
      s1 = b1 * v - a1 * y + s2; t1 = b1 * w - a1 * z + t2;
      s2 = b2 * v - a2 * y; t2 = b2 * w - a2 * z;
      const m = c0 * y + p1, n = c0 * z + q1;
      p1 = c1 * y - d1 * m + p2; q1 = c1 * z - d1 * n + q2;
      p2 = c2 * y - d2 * m; q2 = c2 * z - d2 * n;
      L[i] = m; R[i] = n;
    }
    if (faint(s1) && faint(s2) && faint(t1) && faint(t2)) s1 = s2 = t1 = t2 = 0;
    if (faint(p1) && faint(p2) && faint(q1) && faint(q2)) p1 = p2 = q1 = q2 = 0;
  }
}

// ---- Levels ----

// A soft clip: straight at low levels, bent in near full scale (a fast tanh, right to 1 % up to 3).
export const bend = v => (v > 3 ? 1 : v < -3 ? -1 : (v * (27 + v * v)) / (27 + 9 * v * v));
// Drive a sound into it: louder parts bend first, the loudness kept near what it was.
export function drive(x, amount, from = 0, to = x.length) {
  if (!amount) return x;
  const g = 1 + amount, o = 1 / bend(g * 0.7) * 0.7;
  for (let i = from; i < to; i++) x[i] = bend(x[i] * g) * o;
  return x;
}
// A compressor on L and R together: `thr` and `knee` in dB, times in seconds; `mix` under 1 leaves some of the
// dry sound in (parallel compression). The gain is worked every 8 samples and eased between. (`also`: other tracks
// turned down with it, by what this one does.)
export function squeeze(L, R, sr, { thr = -18, ratio = 3, atk = 0.01, rel = 0.12, knee = 6, gain = 0, mix = 1, also = null } = {}, from = 0, to = L.length) {
  const STEP = 8, cA = 1 - Math.exp(-STEP / (atk * sr)), cR = 1 - Math.exp(-STEP / (rel * sr)), slope = 1 - 1 / ratio, mk = dbOf(gain);
  // (Under this nothing is held back, so nothing is worked out.)
  const calm = dbOf(thr - knee / 2), nep = -Math.LN10 / 20, two = R !== L;
  let env = 0, g0 = 1;
  for (let i = from; i < to; i += STEP) {
    const e = Math.min(to, i + STEP);
    let p = 0;
    for (let j = i; j < e; j++) { const a = Math.abs(L[j]), b = Math.abs(R[j]); if (a > p) p = a; if (b > p) p = b; }
    let want = 0;
    if (p > calm) { const over = 20 * Math.log10(p + 1e-9) - thr; want = 2 * over < -knee ? 0 : 2 * Math.abs(over) <= knee ? (slope * (over + knee / 2) ** 2) / (2 * knee) : slope * over; }
    env += (want > env ? cA : cR) * (want - env);
    if (env < 1e-7) env = 0;
    const g1 = 1 - mix + mix * (env ? Math.exp(env * nep) : 1) * mk, st = (g1 - g0) / STEP;
    if (g0 !== 1 || st) for (let j = i, g = g0 + st; j < e; j++, g += st) { L[j] *= g; if (two) R[j] *= g; if (also) for (const t of also) (t.L[j] *= g), (t.R[j] *= g); }
    g0 = g1;
  }
}

// ---- Width ----

// A mono part set wide without a hole in the middle: two short, different all-pass smears of what is over `hz`, one a side.
export function spread(L, R, sr, amount, hz = 250, from = 0, to = L.length) {
  if (!amount) return;
  const n = to - from, c = 1 - Math.exp((-TAU * hz) / sr);
  const hi = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) { const m = (L[from + i] + R[from + i]) * 0.5; lp += c * (m - lp); if (!(i & 63) && faint(lp)) lp = 0; hi[i] = m - lp; }
  for (const [d, g] of [[0.0047, 0.55], [0.0113, 0.5], [0.0181, 0.45]]) allpass(hi, Math.round(d * sr), g);
  for (let i = 0; i < n; i++) { const s = hi[i] * amount; L[from + i] += s; R[from + i] -= s; }
}
function allpass(x, d, g) {
  const ring = new Float32Array(d);
  let p = 0;
  for (let i = 0; i < x.length; i++) { const z = ring[p], w = x[i] - g * z, v = faint(w) ? 0 : w; ring[p] = v; x[i] = z + g * v; if (++p === d) p = 0; }
}

// ---- The guitar amp ----

// Twice the samples and back, so what the valves add over the top doesn't fold down as fizz.
const HALF = (() => {   // a 23-tap half-band low-pass (Blackman): every other tap is nothing
  const N = 23, m = 11, h = [];
  for (let k = 0; k < N; k++) { const t = k - m; h.push((t === 0 ? 0.5 : Math.sin((Math.PI * t) / 2) / (Math.PI * t)) * (0.42 - 0.5 * Math.cos((TAU * k) / (N - 1)) + 0.08 * Math.cos((2 * TAU * k) / (N - 1)))); }
  const s = h.reduce((a, b) => a + b, 0);
  return h.map(v => v / s);
})();
const TAPS = [];
for (let k = 0; k < 11; k += 2) TAPS.push(HALF[k]);   // the even taps; the middle one is 0.5
function up2(x, from, to) {
  const n = to - from, y = new Float32Array(2 * n);
  for (let i = 0; i < n; i++) {
    y[2 * i + 1] = i >= 5 ? x[from + i - 5] : 0;   // (the middle tap)
    let s = 0;
    for (let k = 0; k < 6; k++) { const a = i - k, b = i - 11 + k; s += TAPS[k] * ((a >= 0 ? x[from + a] : 0) + (b >= 0 ? x[from + b] : 0)); }
    y[2 * i] = 2 * s;
  }
  return y;
}
function down2(y, x, from, to) {
  const n = to - from;
  for (let i = 0; i < n; i++) {
    const c = 2 * i;
    let s = 0.5 * (c - 11 >= 0 ? y[c - 11] : 0);
    for (let k = 0; k < 6; k++) { const a = c - 2 * k, b = c - 22 + 2 * k; s += TAPS[k] * ((a >= 0 ? y[a] : 0) + (b >= 0 ? y[b] : 0)); }
    x[from + i] = s;
  }
}
// A valve stage: bent one way a little sooner than the other (the even harmonics that make it warm).
const valve = (v, bias) => bend(v + bias) - bend(bias);
// How loud a guitar is as it plays, its twentieths of a second, the quiet ones left out.
export function loudOf(x, sr, from = 0, to = x.length) {
  const w = Math.round(0.05 * sr), P = [];
  for (let i = from; i < to; i += w) { let e = 0; const z = Math.min(to, i + w); for (let j = i; j < z; j += 2) e += x[j] * x[j]; P.push((2 * e) / (z - i)); }
  const all = P.reduce((a, v) => a + v, 0) / (P.length || 1), loud = P.filter(v => v > 0.1 * all);
  return Math.sqrt(loud.reduce((a, v) => a + v, 0) / (loud.length || 1)) || 1;
}
// The whole amp, on a guitar's dry sum (its strings together, as a pickup hears a chord). `drive`: how many dB it is
// pushed into the valves: 0 clean, 6 just breaking up, 11 a rock rhythm; `sing` adds a second stage, for a lead that
// holds. (It hears every guitar at one level, so the same drive always sounds the same.) The low end tightened first
// and the middle pushed, then a closed four-speaker cabinet with a microphone in front: nothing under 80 Hz, a dip
// where it honks, the bite at 2 to 4 kHz, gone over 5 kHz.
export function amp(x, sr, { drive = 10, sing = 0, tight = 100, push = 3, low = 0, mid = 0, bite = 0, dark = 0, hears = 0 } = {}, from = 0, to = x.length) {
  const rms = hears || loudOf(x, sr, from, to);
  eq(x, sr, [['hp', tight, 0, 0.75], ['peak', 800, push, 0.7], ['lp', 7000, 0, 0.7]], from, to);
  const y = up2(x, from, to), pre = (0.2 / rms) * dbOf(drive);
  for (let i = 0; i < y.length; i++) y[i] = valve(y[i] * pre, 0.15);
  if (sing) {
    eq(y, sr * 2, [['hp', 95, 0, 0.7], ['lp', 9000, 0, 0.6]]);
    const more = dbOf(sing);
    for (let i = 0; i < y.length; i++) y[i] = valve(y[i] * more, -0.12);
  }
  down2(y, x, from, to);
  eq(x, sr, [
    ['hp', 78, 0, 0.8], ['peak', 140, 3 + low, 0.9], ['peak', 480, -2.5 + mid, 0.9], ['peak', 1250, -1.5 + mid, 1.2],
    ['peak', 2500, 2 + bite, 1.1], ['peak', 3900, bite, 2.2], ['lp', 5200 - 1500 * dark, 0, 0.9], ['lp', 6000 - 1800 * dark, 0, 0.6], ['lp', 9500, 0, 0.7]
  ], from, to);
  return x;
}

// ---- Rooms and echoes ----

// A plate (Dattorro's figure of eight, 1997): the send in mono, wide out. `secs` how long it rings (to -60 dB),
// `damp` Hz where its top dies, `pre` seconds before it starts; what comes back is added into L and R by `gain`.
// (Every delay line lives in one ring that all of them walk round together, so a step is a few reads and no checks.)
export function plate(send, L, R, sr, { secs = 1.8, damp = 5200, pre = 0.012, gain = 1, lowCut = 220, width = 1 } = {}) {
  const k = sr / 29761, n = send.length, S = v => Math.max(1, Math.round(v * k));
  let next = 0;
  const line = len => { const at = next; next += len + 2; return at; };
  const nP = Math.max(1, Math.round(pre * sr)), n1 = S(142), n2 = S(107), n3 = S(379), n4 = S(277), nM1 = S(672), nM2 = S(908), nD1 = S(4453), nD2 = S(4217), nA1 = S(1800), nA2 = S(2656), nD3 = S(3720), nD4 = S(3163);
  const P = line(nP), i1 = line(n1), i2 = line(n2), i3 = line(n3), i4 = line(n4), m1 = line(nM1 + 24), d1 = line(nD1), a1 = line(nA1), d3 = line(nD3), m2 = line(nM2 + 24), d2 = line(nD2), a2 = line(nA2), d4 = line(nD4);
  let size = 1;
  while (size < next) size <<= 1;
  const M = size - 1, b = new Float32Array(size);
  const loop = (nM1 + nD1 + nA1 + nD3 + nM2 + nD2 + nA2 + nD4) / 2 / sr;
  const decay = Math.min(0.94, 10 ** ((-3 * loop) / secs / 2)), g2 = Math.min(0.5, Math.max(0.25, decay + 0.15));
  const cd = 1 - Math.exp((-TAU * damp) / sr), cl = 1 - Math.exp((-TAU * lowCut) / sr), cb = 1 - Math.exp((-TAU * 9000) / sr);
  // (Where each side listens in the tank.)
  const l1 = d2 + S(266), l2 = d2 + S(2974), l3 = a2 + S(1913), l4 = d4 + S(1996), l5 = d1 + S(1990), l6 = a1 + S(187), l7 = d3 + S(1066);
  const r1 = d1 + S(353), r2 = d1 + S(3627), r3 = a1 + S(1228), r4 = d3 + S(2673), r5 = d2 + S(2111), r6 = a2 + S(335), r7 = d4 + S(121);
  const near = 0.6 * gain * (1 - 0.5 * (1 - width)), far = 0.6 * gain * 0.5 * (1 - width);
  let lp1 = 0, lp2 = 0, hp = 0, bw = 0, fb1 = 0, fb2 = 0, p = 0, o1 = 0, o2 = 0, t1 = 0, t2 = 0;
  for (let i = 0; i < n; i++) {
    // (Two of its all-passes drift a little in length, so it never rings on one note.)
    if (!(i & 31)) {
      const w = (TAU * i) / sr, x1 = nM1 + 10 * (1 + Math.sin(w * 0.83)), x2 = nM2 + 10 * (1 + Math.sin(w * 1.07 + 1));
      o1 = m1 + Math.floor(x1); t1 = x1 % 1; o2 = m2 + Math.floor(x2); t2 = x2 % 1;
    }
    b[(p + P) & M] = send[i];
    let x = b[(p + P + nP) & M], z, v;
    hp += cl * (x - hp);
    x = bw += cb * (x - hp - bw);
    if (!x || faint(x)) { x = 0; if (faint(hp)) hp = bw = 0; }
    z = b[(p + i1 + n1) & M]; v = x - 0.75 * z; b[(p + i1) & M] = v; x = z + 0.75 * v;
    z = b[(p + i2 + n2) & M]; v = x - 0.75 * z; b[(p + i2) & M] = v; x = z + 0.75 * v;
    z = b[(p + i3 + n3) & M]; v = x - 0.625 * z; b[(p + i3) & M] = v; x = z + 0.625 * v;
    z = b[(p + i4 + n4) & M]; v = x - 0.625 * z; b[(p + i4) & M] = v; x = z + 0.625 * v;
    z = b[(p + o1) & M] * (1 - t1) + b[(p + o1 + 1) & M] * t1; v = x + fb2 + 0.7 * z; b[(p + m1) & M] = v;
    b[(p + d1) & M] = z - 0.7 * v;
    lp1 += cd * (b[(p + d1 + nD1) & M] - lp1);
    z = b[(p + a1 + nA1) & M]; v = lp1 * decay - g2 * z; b[(p + a1) & M] = v;
    b[(p + d3) & M] = z + g2 * v;
    const next1 = b[(p + d3 + nD3) & M] * decay;
    z = b[(p + o2) & M] * (1 - t2) + b[(p + o2 + 1) & M] * t2; v = x + fb1 + 0.7 * z; b[(p + m2) & M] = v;
    b[(p + d2) & M] = z - 0.7 * v;
    lp2 += cd * (b[(p + d2 + nD2) & M] - lp2);
    z = b[(p + a2 + nA2) & M]; v = lp2 * decay - g2 * z; b[(p + a2) & M] = v;
    b[(p + d4) & M] = z + g2 * v;
    fb2 = b[(p + d4 + nD4) & M] * decay;
    fb1 = next1;
    const l = b[(p + l1) & M] + b[(p + l2) & M] - b[(p + l3) & M] + b[(p + l4) & M] - b[(p + l5) & M] - b[(p + l6) & M] - b[(p + l7) & M];
    const r = b[(p + r1) & M] + b[(p + r2) & M] - b[(p + r3) & M] + b[(p + r4) & M] - b[(p + r5) & M] - b[(p + r6) & M] - b[(p + r7) & M];
    L[i] += l * near + r * far;
    R[i] += r * near + l * far;
    p = (p - 1) & M;
  }
}

// A small room: early echoes off the walls (different ones each side), then a short tail.
const WALLS = [[[0.0073, 0.62], [0.0131, 0.5], [0.0197, 0.42], [0.0289, 0.32], [0.0367, 0.25]], [[0.0089, 0.6], [0.0151, 0.48], [0.0223, 0.4], [0.0313, 0.3], [0.0401, 0.22]]];
function walls(x, out, [d0, d1, d2, d3, d4], [g0, g1, g2, g3, g4]) {
  for (let i = 0; i < d4; i++) out[i] += (i >= d0 ? x[i - d0] * g0 : 0) + (i >= d1 ? x[i - d1] * g1 : 0) + (i >= d2 ? x[i - d2] * g2 : 0) + (i >= d3 ? x[i - d3] * g3 : 0);
  for (let i = d4, n = x.length; i < n; i++) out[i] += x[i - d0] * g0 + x[i - d1] * g1 + x[i - d2] * g2 + x[i - d3] * g3 + x[i - d4] * g4;
}
export function room(send, L, R, sr, { secs = 0.5, damp = 5000, gain = 1 } = {}) {
  [L, R].forEach((out, s) => walls(send, out, WALLS[s].map(([t]) => Math.round(t * sr)), WALLS[s].map(([, g]) => g * gain * 0.7)));
  plate(send, L, R, sr, { secs, damp, pre: 0.018, gain: gain * 0.7, lowCut: 160 });
}

// An echo in time with the song, bouncing side to side: `left` and `right` seconds, each repeat darker (`dark` Hz) and thinner.
export function echo(send, L, R, sr, { left = 0.36, right = 0.24, back = 0.35, gain = 1, dark = 3200, thin = 350 } = {}) {
  const dl = Math.max(1, Math.round(left * sr)), dr = Math.max(1, Math.round(right * sr)), a = new Float32Array(dl), b = new Float32Array(dr);
  const c = 1 - Math.exp((-TAU * dark) / sr), h = 1 - Math.exp((-TAU * thin) / sr);
  let p = 0, q = 0, l1 = 0, l2 = 0, h1 = 0, h2 = 0;
  for (let i = 0; i < send.length; i++) {
    const x = a[p], y = b[q];
    l1 += c * (send[i] + y * back - l1); h1 += h * (l1 - h1);
    l2 += c * (x - l2); h2 += h * (l2 - h2);
    if (!(i & 63)) { if (faint(l1) && faint(h1)) l1 = h1 = 0; if (faint(l2) && faint(h2)) l2 = h2 = 0; }
    a[p] = l1 - h1; b[q] = l2 - h2;
    if (++p === dl) p = 0;
    if (++q === dr) q = 0;
    L[i] += x * gain;
    R[i] += y * gain;
  }
}
