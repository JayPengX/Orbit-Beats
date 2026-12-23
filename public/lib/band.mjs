// A written song, played: a score (lib/writer.mjs) in, its sound out. Each
// part goes on its own instrument (a recorded one, or one of lib/tones.mjs)
// and through its own sound tools (lib/strip.mjs), then into one of four
// groups (drums, bass, music, lead), the shared room, plate and echo, and
// the master. No DOM, nothing random.
//
// How loud each thing comes out of its instrument is known beforehand, a
// number for every part of every band (lib/levels.mjs, measured by
// scripts/levels.mjs), never taken from the song in hand: so any stretch of
// a song made alone is the same sound as in the whole song. The opening a
// tap starts with runs into the song with nothing to hear (`until`), and a
// clip of one section is made without the rest (`from`, `until`, `solo`).
//
//   score: { bpm, beats, parts: [part], kicks: [beat], groups, rooms }
//   part:  { id, group, play, notes, db, pan, …its tools (see `treat`) }
//     play 'drums'  notes { t, s, v, d }          s: a sound of score.kit
//          'synth' | 'chime' | 'low'  { t, d, m, v, … }   p: the instrument
//          'tape'   { t, d, m, v }                a recorded instrument, `inst` (lib/tapes.mjs)
//          'guitar' { t, d, ms, v, mute, up }     strings through one amp, `side`
//          'sound'  { t, s, v }                   a sweep or hit of score.kit
//   t and d in beats, m a MIDI note, v 0 to 1.

import * as T from './strip.mjs';
import * as V from './tones.mjs';
import { CEILING, LOUDNESS, limitGain, loudness } from './mix.mjs';
import { hitFor, hitsAt, stringsOf, tapeFor, tierOf } from './tapes.mjs';
import { LEVELS } from './levels.mjs';

const dB = T.dbOf;
export const RING = 3.2;   // seconds a song rings on after its last beat

// Add a sound into a track from sample `at`: `cut` samples of it at most, its end faded over 8 ms.
function put(out, L, R, at, gl, gr, cut = Infinity, sr = 32000) {
  const a = Math.max(0, -at), n = Math.min(L.length, cut, out.L.length - at), f = cut < L.length ? Math.round(0.008 * sr) : 0;
  const m = n - f, x = out.L, y = out.R;
  for (let i = a; i < m; i++) (x[at + i] += L[i] * gl), (y[at + i] += R[i] * gr);
  for (let i = Math.max(a, m); i < n; i++) { const k = (n - i) / f; x[at + i] += L[i] * gl * k; y[at + i] += R[i] * gr * k; }
}
const panOf = p => { const a = (Math.PI / 4) * (1 + (p || 0)); return [Math.cos(a) * Math.SQRT2, Math.sin(a) * Math.SQRT2]; };

// ---- Recorded notes ----

// One recorded note at another pitch and length: `vib` { hz, cents, after }, `from` semitones it slides in from.
// (`loop`: from its second sample back to its first, for as long as it's held: a string section's bows never stop.)
// (`skip`: seconds of its start left out, for a note slurred onto the last one: no new breath or bow, only `soft` seconds to swell.)
function reel(x, ratio, secs, rel, sr, { vib = null, from = 0, over = 0.05, skip = 0, soft = 0, loop = null } = {}) {
  const n = Math.min(Math.round((secs + rel) * sr), loop ? Infinity : Math.floor((x.length - 4 - skip * sr) / ratio)), y = new Float32Array(Math.max(1, n)), off = secs * sr, kr = 1 / Math.max(1, rel * sr), kin = soft * sr;
  const bendy = vib || from, last = x.length - 2, back = loop ? loop[1] : Infinity, turn = loop ? loop[1] - loop[0] : 0;
  let p = Math.round(skip * sr), st = ratio, end = n;
  // (Sixteen samples at a time: the pitch moves at most that often.)
  for (let i = 0; i < end; ) {
    if (bendy) {
      const t = i / sr;
      let c = 0;
      if (vib) c += vib.cents * Math.sin(2 * Math.PI * vib.hz * t) * Math.min(1, Math.max(0, (t - vib.after) / 0.2));
      if (from) c += from * 100 * Math.max(0, 1 - t / over) ** 1.5;
      st = ratio * 2 ** (c / 1200);
    }
    for (const e = bendy ? Math.min(end, i + 16) : end; i < e; i++) {
      if (p >= back) p -= turn;
      const j = p | 0, f = p - j;
      if (j >= last) { end = i; break; }
      const a = j ? x[j - 1] : 0, b = x[j], c = x[j + 1], d = x[j + 2];
      y[i] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
      p += st;
    }
  }
  for (let i = Math.floor(off) + 1; i < end; i++) { const z = 1 - (i - off) * kr; y[i] *= z * z; }
  for (let i = 0, e = Math.min(end, kin); i < e; i++) y[i] *= i / kin;
  return y;
}
// A recorded instrument's note: { x, ratio, loop, g } (lib/tapes.mjs), or one made here in its place while its recordings aren't in hand.
const recorded = (inst, m, v, k, sr) => tapeFor(inst, m, v, k) || standIn(inst, m, v, sr);

// ---- In place of a recording that isn't here ----

// (Plain and short of the real thing, but in tune, on time and as loud: a song is never left with a hole in it.)
const struck = (bright, ring) => ({ pairs: [{ c: 1, m: 1, i: bright, d: 0.25, g: 1, a: ring }, { c: 2, m: 1, i: bright * 0.6, d: 0.12, g: 0.3, a: ring * 0.5 }], tail: 0.1 });
const plucked = (f, ring) => ({ osc: [{ w: 'saw' }, { w: 'soft', semi: 12, g: 0.3 }], amp: [0.002, ring, 0, 0.1], lp: { f, env: 2, a: 0.001, d: 0.12, s: 0.05, q: 0.8, key: 0.5 } });
const held = (w, f) => ({ osc: [{ w, uni: 3, det: 7 }], amp: [0.06, 0.6, 0.85, 0.1], lp: { f, q: 0.7, key: 0.4 } });
const PLAIN = {
  bass: plucked(300, 0.9), upright: plucked(220, 0.7), gtr: plucked(900, 1.4), mute: plucked(500, 0.12), clean: plucked(900, 0.9), nylon2: plucked(700, 0.8), tranh: plucked(1400, 0.7),
  piano: struck(1, 1.2), rhodes: struck(0.6, 1.4), wurli: struck(0.9, 1), cp80: struck(1.2, 1.1), fm: struck(0.8, 1.3), felt: struck(0.4, 1), vibes2: struck(0.2, 1.6),
  erhu2: held('saw', 1800), flute2: held('tri', 2600), ens: held('soft', 1500)
};
const made = new Map();
function standIn(inst, m, v, sr) {
  const key = `${inst}:${m}:${sr}`;
  let x = made.get(key);
  if (!x) {
    const p = PLAIN[inst] || PLAIN[inst.slice(0, -1)], y = (p.pairs ? V.chime(m, 2.4, 0.8, sr, p) : V.synth(m, 2.4, 0.8, sr, p)).L, n = Math.round(0.35 * sr);
    let e = 0;
    for (let i = 0; i < n; i++) e += y[i] * y[i];
    const g = 0.126 / Math.sqrt(e / n + 1e-12);
    made.set(key, (x = y.map(s => s * g)));
  }
  return { x, ratio: 1, loop: null, g: v ** 1.2 };
}
// A drum's stand-in by its name, whatever kit it's in.
const DRUM = [
  [/kick|^bd/, sr => V.thump(sr)], [/^snare|^sd/, sr => V.crack(sr)], [/^cp/, sr => V.clap(sr)], [/side|^rim|clave/, sr => V.snap(sr)], [/^hat|^pedal|^hh|shaker|tamb|guiro/, sr => V.tick(sr)], [/slosh|^open|^oh/, sr => V.tick(sr, { d: 0.12 })],
  [/ride|bell|^cb|cowbell|agogo/, sr => V.tick(sr, { d: 0.2, tone: 0.8, hz: 5000 })], [/crash|^cr/, sr => V.tick(sr, { d: 0.5, tone: 0.2, hz: 4500 })], [/^tomH|^ht|bongo/, sr => V.thump(sr, { top: 260, end: 150, click: 0.1, len: 0.12 })], [/^tomM|^mt|conga/, sr => V.thump(sr, { top: 200, end: 110, click: 0.1, len: 0.14 })], [/./, sr => V.thump(sr, { top: 150, end: 78, click: 0.1, len: 0.18 })]
];
const drum = (id, sr) => {
  const name = id.split('/')[1];
  return hitFor(id) || (({ L, R }) => ({ L: L.slice(), R: R.slice() }))(DRUM.find(([re]) => re.test(name))[1](sr));
};

// ---- The kit: each sound mixed once from its layers ----

function kitOf(kit, sr, beat) {
  const done = new Map();
  return (name, v, k) => {
    const spec = kit[name];
    if (!spec) throw new Error(`no sound ${name}`);
    const recs = spec.layers.filter(l => l.rec), alts = recs.length ? Math.max(...recs.map(l => hitsAt(l.rec, v).length)) : 1, key = `${name}:${recs.length ? tierOf(v) : 0}:${k % alts}`;
    let hit = done.get(key);
    if (hit) return hit;
    const parts = spec.layers.map(l => {
      let s;
      if (l.rec) {
        const takes = hitsAt(l.rec, v);
        s = drum(takes[k % takes.length], sr);
        if (l.semi) { const r = 2 ** (l.semi / 12); s = { L: reel(s.L, r, 60, 0.01, sr), R: reel(s.R, r, 60, 0.01, sr) }; }
      } else {
        const q = l.made(V, sr, beat, l.of && drum(hitsAt(l.of, 1)[0], sr));
        s = { L: q.L.slice(), R: q.R === q.L ? q.L.slice() : q.R.slice() };
      }
      if (l.eq) T.eqBoth(s.L, s.R, sr, l.eq);
      if (l.len) for (const x of [s.L, s.R]) { const e = Math.round(l.len * sr), f = Math.round(e * 0.5); for (let i = 0; i < x.length; i++) x[i] *= i < e - f ? 1 : i < e ? Math.cos(((i - e + f) / f) * (Math.PI / 2)) ** 2 : 0; }
      return { ...s, g: dB(l.db || 0), at: Math.round((l.at || 0) * sr) };
    });
    const n = Math.max(...parts.map(p => p.L.length + p.at));
    hit = { L: new Float32Array(n), R: new Float32Array(n), pan: spec.pan || 0, choke: spec.choke || null };
    for (const p of parts) for (let i = 0; i < p.L.length; i++) (hit.L[p.at + i] += p.L[i] * p.g), (hit.R[p.at + i] += p.R[i] * p.g);
    if (spec.eq) T.eqBoth(hit.L, hit.R, sr, spec.eq);
    if (spec.comp) T.squeeze(hit.L, hit.R, sr, spec.comp);
    if (spec.drive) T.drive(hit.L, spec.drive), T.drive(hit.R, spec.drive);
    // (Every sound of a kit at one level first, by its loudest 30 ms: then `db` says how loud, whatever it's made of.)
    const w = Math.round(0.03 * sr);
    let most = 1e-9;
    for (let i = 0; i < n; i += w >> 1) { let e = 0; for (let j = i, z = Math.min(n, i + w); j < z; j++) e += hit.L[j] ** 2 + hit.R[j] ** 2; most = Math.max(most, e / (2 * w)); }
    // (Then its spike rounded off, as a clipper does: a snare's first millisecond would hold the whole song's level down.)
    const g = 0.25 / Math.sqrt(most), top = 0.56, out = dB(spec.db || 0) * top;
    for (const x of [hit.L, hit.R]) for (let i = 0; i < n; i++) x[i] = T.bend((x[i] * g) / top) * out;
    done.set(key, hit);
    return hit;
  };
}
// ---- Playing a part into a stereo track ----

// (`stop`: nothing that starts from this beat on, nor before the first. Its turn is still counted, so the rest is played as ever.)
function perform(part, out, { sr, beat, kit, stop }) {
  const at = t => Math.round(t * beat), secs = d => (d * beat) / sr, cache = new Map(), kept = (key, make) => { let x = cache.get(key); if (!x) cache.set(key, (x = make())); return x; };
  const N = part.notes;
  if (part.play === 'drums' || part.play === 'sound') {
    const turn = {};
    N.forEach((q, i) => {
      const k = (turn[q.s] = (turn[q.s] ?? -1) + 1);
      if (q.t >= stop || q.t < 0) return;
      const h = kit(q.s, q.v, k), [gl, gr] = panOf(q.pan ?? h.pan), g = part.play === 'sound' ? q.v : q.v ** 1.45;
      // (An open hat closes when the next closed one comes.)
      let cut = q.d ? secs(q.d) * sr : Infinity;
      if (h.choke) for (let j = i + 1; j < N.length && N[j].t - q.t < 4; j++) if (h.choke.includes(N[j].s)) { cut = Math.min(cut, at(N[j].t) - at(q.t)); break; }
      put(out, h.L, h.R, at(q.t), g * gl, g * gr, cut, sr);
    });
    return;
  }
  if (part.play === 'guitar') return strum(part, out, { sr, beat, stop });
  const turn = new Map();
  let last = null;
  N.forEach((q, i) => {
    // (One breath or bow over notes that touch: each glides on from the one before.)
    const slur = part.slur && last && Math.abs(last.t + last.d - q.t) < 0.07 && last.m !== q.m && Math.abs(last.m - q.m) <= part.slur ? last.m - q.m : 0;
    last = q;
    // (A chord under a guitarist's hand: its strings one after another.)
    const late = part.rake ? (turn.set(q.t, (turn.get(q.t) ?? -1) + 1), turn.get(q.t) * part.rake * sr) : 0;
    if (q.t >= stop || q.t < 0) return;
    const d = secs(q.d), key = `${q.m}:${Math.round(d * 250)}:${Math.round(q.v * 20)}:${q.from || 0}`, [gl, gr] = panOf(q.pan ?? part.pan);
    if (part.play === 'tape') {
      const r = recorded(part.inst, q.m, q.v, i, sr), y = reel(r.x, r.ratio, d, part.rel ?? 0.12, sr, { vib: part.vib && d > 0.35 ? part.vib : null, from: q.from || slur, over: slur ? 0.07 : part.over, loop: r.loop, ...(slur ? { skip: part.skip ?? 0.09, soft: 0.03 } : { soft: part.soft || 0 }) });
      put(out, y, y, at(q.t) + Math.round(late), r.g * gl, r.g * gr);
      return;
    }
    const x = kept(key, () => (part.play === 'chime' ? V.chime(q.m, d, q.v, sr, part.p) : part.play === 'low' ? V.low(q.m, d, q.v, sr, { ...part.p, ...(q.from ? { slide: q.from } : {}) }) : V.synth(q.m, d, q.v, sr, q.from ? { ...part.p, from: [q.from, part.p.glide || 0.06] } : part.p)));
    put(out, x.L, x.R, at(q.t) + Math.round(late), gl, gr);
  });
}

// A guitar: every string of a strum into one pickup, the pickup into one amp. `mute`: the hand's heel on the strings.
function strum(part, out, { sr, beat, stop }) {
  const x = out.L, N = part.notes, drift = part.side === 'L' ? 1 : -1;
  N.forEach((q, i) => {
    if (q.t >= stop || q.t < 0) return;
    const t0 = Math.round(q.t * beat), end = Math.round((q.t + q.d) * beat);
    stringsOf(part, q, i).forEach(({ inst, m, k }, s) => {
      const r = recorded(inst, m, q.v, k, sr), start = t0 + Math.round((s * (q.mute ? 0.0025 : part.rake ?? 0.006) + 0.0012 * ((i * 7 + s * 3) % 3) * drift) * sr);
      const y = reel(r.x, r.ratio, Math.max(0.03, (end - start) / sr), q.mute ? 0.02 : 0.03, sr, { vib: part.vib && !q.mute && q.d * beat > 0.3 * sr ? part.vib : null, from: q.from || 0, over: part.over });
      // (A muted string dies in a tenth of a second and loses its top.)
      if (q.mute) { const k = Math.exp(-1 / ((part.chug ?? 0.075) * sr)); let e = 1; for (let j = 0; j < y.length; j++) (y[j] *= e), (e *= k); T.run(y, T.section('lp', 2600, sr)); }
      const g = r.g * (q.mute ? 1.5 : 1) * (s === 0 ? 1 : 0.86), from = Math.max(0, -start);
      for (let j = from, e = Math.min(y.length, x.length - start); j < e; j++) x[start + j] += y[j] * g;
    });
  });
}

// ---- Each part's own tools, in the order a mixer strip has them ----

function treat(part, tr, { sr, beat, spans, set, tell }) {
  const { L, R } = tr;
  for (const [a, b] of spans) {
    // (A guitar is one signal up to its amp's speaker.)
    const one = part.play === 'guitar';
    if (part.eq) one ? T.eq(L, sr, part.eq, a, b) : T.eqBoth(L, R, sr, part.eq, a, b);
    if (part.amp) {
      const id = `${part.key}.amp`, hears = dB(measured(part, set, '.amp') ?? 20 * Math.log10(T.loudOf(L, sr, a, b)));
      tell?.(id, 20 * Math.log10(hears), b - a);
      T.amp(L, sr, { ...part.amp, hears }, a, b); if (!one) T.amp(R, sr, { ...part.amp, hears }, a, b);
    }
    if (one) R.set(L.subarray(a, b), a);
    if (part.comp) T.squeeze(L, R, sr, part.comp, a, b);
    if (part.drive) T.drive(L, part.drive, a, b), T.drive(R, part.drive, a, b);
    if (part.after) T.eqBoth(L, R, sr, part.after, a, b);
    if (part.chorus) chorus(L, R, sr, part.chorus, a, b);
    if (part.spread) T.spread(L, R, sr, part.spread, part.spreadOver ?? 250, a, b);
    if (part.wow) wow(L, R, sr, part.wow, a, b);
    if (part.sway) { const w = (2 * Math.PI * part.sway[0]) / sr; for (let i = a; i < b; i++) { const s = part.sway[1] * Math.sin(w * i); L[i] *= 1 + s; R[i] *= 1 - s; } }
  }
  if (part.lp) ride(L, R, sr, part.lp.map(([t, f]) => [t * beat, f]));
}
// The mixer's hand on a part: points [beat, dB], straight lines between them.
function hand({ L, R }, vol, beat, spans) {
  const P = vol.map(([t, d]) => [t * beat, d]);
  for (const [a, b] of spans) {
    let k = 0;
    for (let i = a; i < b; i += 32) {
      while (k < P.length - 1 && P[k + 1][0] <= i) k++;
      const p = P[k], q = P[k + 1], g = dB(!q || i < p[0] ? p[1] : p[1] + ((q[1] - p[1]) * (i - p[0])) / (q[0] - p[0]));
      for (let j = i, e = Math.min(b, i + 32); j < e; j++) (L[j] *= g), (R[j] *= g);
    }
  }
}
// Two slow, shallow copies a side: what makes an electric piano or a clean guitar shimmer.
function chorus(L, R, sr, { mix = 0.35, ms = 2.2, hz = 0.55 } = {}, a, b) {
  const n = b - a, base = 0.011 * sr, deep = (ms / 1000) * sr, l = L.slice(a, b), r = R.slice(a, b), w = (2 * Math.PI * hz) / sr, dry = 1 - mix * 0.3;
  // (The sway of it worked every 16 samples, straight between: it turns in a second or two.)
  for (let i = 0, s0 = 0; i < n; i += 16) {
    const s1 = Math.sin(w * (i + 16)), st = (s1 - s0) / 16;
    for (let k = 0, e = Math.min(16, n - i); k < e; k++) {
      const q = i + k, s = s0 + st * k, p = q - base - deep * (1 + s), u = q - base * 1.3 - deep * (1 - s), j = Math.floor(p), h = Math.floor(u);
      L[a + q] = l[q] * dry + (j < 0 ? 0 : mix * (l[j] + (l[j + 1] - l[j]) * (p - j)));
      R[a + q] = r[q] * dry + (h < 0 ? 0 : mix * (r[h] + (r[h + 1] - r[h]) * (u - h)));
    }
    s0 = s1;
  }
}
// Tape that doesn't run quite evenly: [turns a second, cents], a slow drift and a quicker flutter on it.
function wow(L, R, sr, [hz, cents], a, b) {
  const n = b - a, deep = ((2 ** (cents / 1200) - 1) / (2 * Math.PI * hz)) * sr, fast = deep * 0.06, l = L.slice(a, b), r = R.slice(a, b), w = (2 * Math.PI * hz) / sr, u = w * 9.7;
  for (let i = 0; i < n; i++) {
    const p = i - 4 - deep * (1 + Math.sin(w * i)) - fast * (1 + Math.sin(u * i)), j = Math.floor(p), f = p - j;
    L[a + i] = j < 0 ? 0 : l[j] * (1 - f) + l[j + 1] * f; R[a + i] = j < 0 ? 0 : r[j] * (1 - f) + r[j + 1] * f;
  }
}
// A low-pass that moves: points [sample, Hz], straight lines between them on a log scale; 15 kHz and over is open.
export function ride(L, R, sr, P) {
  const k = 1 / 0.85, st = new Float64Array(4);
  let on = false, c = 0;
  for (let i = 0; i < L.length; i += 32) {
    while (c < P.length - 1 && P[c + 1][0] <= i) c++;
    const p = P[c], q = P[c + 1], f = !q || i < p[0] ? p[1] : p[1] * (q[1] / p[1]) ** ((i - p[0]) / (q[0] - p[0]));
    if (f >= 14900) { on = false; continue; }
    if (on && Math.abs(st[0]) + Math.abs(st[1]) + Math.abs(st[2]) + Math.abs(st[3]) < 1e-12) st.fill(0);
    if (!on) (st[1] = L[i]), (st[3] = R[i]), (st[0] = st[2] = 0), (on = true);
    const g = Math.tan((Math.PI * Math.min(f, sr * 0.46)) / sr), a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
    for (let j = i, e = Math.min(L.length, i + 32); j < e; j++) {
      let v3 = L[j] - st[1], v1 = a1 * st[0] + a2 * v3, v2 = st[1] + a2 * st[0] + a3 * v3;
      st[0] = 2 * v1 - st[0]; st[1] = 2 * v2 - st[1]; L[j] = v2;
      v3 = R[j] - st[3]; v1 = a1 * st[2] + a2 * v3; v2 = st[3] + a2 * st[2] + a3 * v3;
      st[2] = 2 * v1 - st[2]; st[3] = 2 * v2 - st[3]; R[j] = v2;
    }
  }
}

// How loud a track is while it plays, dB RMS: its fifths of a second, the quiet ones left out.
function levelOf({ L, R }, spans, sr) {
  const w = Math.round(0.2 * sr), P = [];
  for (const [a, b] of spans) for (let i = a; i < b; i += w) { let e = 0, k = 0; for (let j = i, z = Math.min(b, i + w); j < z; j += 2) (e += L[j] * L[j] + R[j] * R[j]), k++; if (k) P.push(e / (2 * k)); }
  const all = P.reduce((x, y) => x + y, 0) / (P.length || 1), loud = P.filter(p => p > 0.15 * all);
  return 10 * Math.log10(loud.reduce((x, y) => x + y, 0) / (loud.length || 1) + 1e-12);
}

// Where a part sounds: its stretches of notes, `tail` seconds of ring after each (a gap under 2 s is no gap).
function spansOf(notes, beat, sr, n, tail) {
  const out = [];
  for (const q of [...notes].sort((a, b) => a.t - b.t)) {
    const a = Math.max(0, Math.round(q.t * beat) - 256), b = Math.min(n, Math.round((q.t + (q.d || 0)) * beat + tail * sr)), last = out.at(-1);
    if (last && a <= last[1] + 2 * sr) last[1] = Math.max(last[1], b); else out.push([a, b]);
  }
  return out;
}
// How far everything steps aside for the kick: down before it lands, back over `beats`. -> a curve 0 (down) to 1, every 16 samples
function pumpOf(kicks, beat, n, sr, beats) {
  const c = new Float32Array(Math.ceil(n / 16) + 1).fill(1), len = (beats * beat) / 16, pre = Math.round((0.004 * sr) / 16);
  for (const t of kicks) {
    const a = Math.round((t * beat) / 16);
    for (let i = -pre; i < len; i++) { const j = a + i; if (j < 0 || j >= c.length) continue; const u = i < 0 ? -i / pre : i / len, g = i < 0 ? u : u * u * (3 - 2 * u); if (g < c[j]) c[j] = g; }
  }
  return c;
}

// A part's stretch into its group: at its level, no higher than `top`, aside for the kick (`dip`), and a share into each room (`to`).
// (The track holds both sides' sum once it has been laid down, for the rooms: they listen in mono.)
function lay(tr, bus, to, a, b, { gl, gr, top, dip, deep }) {
  const x = tr.L, y = tr.R, u = bus.L, v = bus.R, o = top ? 1 / top : 0;
  for (let i = a; i < b; i++) {
    let l = x[i] * gl, r = y[i] * gr;
    if (top) (l = T.bend(l * o) * top), (r = T.bend(r * o) * top);
    if (dip) { const k = 1 - deep * (1 - dip[i >> 4]); l *= k; r *= k; }
    u[i] += l; v[i] += r;
    x[i] = l + r;
  }
  for (const [s, g] of to) add(s, x, g, a, b);
}
function add(out, x, g, a = 0, b = x.length) { for (let i = a; i < b; i++) out[i] += x[i] * g; }

export const GROUPS = ['drums', 'bass', 'music', 'lead'];
// The song before its master. `until`: only what is heard up to that beat; `solo`: only these parts or groups;
// `set`: the levels to go by, what it lacks measured from what is played; `tell(name, dB, how much of it)` hears them;
// `apart`: an object to be given each group on its own as well, its rooms with it: together they are the song.
// -> { L, R }
export function mixScore(score, sr = 32000, { until = Infinity, solo = null, set = levelsOf(score), tell = null, apart = null } = {}) {
  // (What starts just past the end counts too: the master listens that far ahead.)
  const beat = (60 / score.bpm) * sr, stop = until + LOOK * (sr / beat), n = Math.ceil(until < score.beats ? until * beat + LOOK * sr : score.beats * beat + RING * sr), mk = () => ({ L: new Float32Array(n), R: new Float32Array(n) });
  const out = mk(), bus = mk(), tr = mk(), send = { plate: null, room: null, echo: null }, kit = kitOf(score.kit, sr, beat), pumps = new Map(), rm = score.rooms || {}, sec = 60 / score.bpm;
  const pump = b => { if (!pumps.has(b)) pumps.set(b, pumpOf(score.kicks || [], beat, n, sr, b)); return pumps.get(b); };
  for (const group of GROUPS) {
    const parts = score.parts.filter(p => (p.group || 'music') === group && p.notes.some(q => q.t < stop && q.t >= 0) && (!solo || solo.includes(p.id) || solo.includes(group)));
    if (!parts.length) continue;
    bus.L.fill(0); bus.R.fill(0);
    for (const part of parts) {
      const spans = spansOf(part.notes.filter(q => q.t < stop && q.t >= 0), beat, sr, n, part.tail ?? 3);
      perform(part, tr, { sr, beat, kit, stop });
      treat(part, tr, { sr, beat, spans, set, tell });
      const own = part.lv == null ? 0 : measured(part, set) ?? levelOf(tr, spans, sr);
      if (part.lv != null) tell?.(part.key, own, spans.reduce((a, [x, y]) => a + y - x, 0));
      const g = dB(part.lv != null ? part.lv - own : part.db || 0), [gl, gr] = part.play === 'guitar' ? panOf(part.pan).map(v => v * g) : [g, g], dip = part.duck ? pump(part.duckFor ?? 0.5) : null, deep = part.duck || 0;
      if (part.vol) hand(tr, part.vol, beat, spans);   // (after its level is taken: `lv` is how loud it is with the hand at rest)
      // (No note of a part more than 11 dB over the part itself: a pick's click, or a chord struck all at once, rounded off.)
      const top = part.lv != null ? dB(part.lv + (part.peak ?? 11)) : 0;
      const to = ['plate', 'room', 'echo'].filter(k => part[k] != null).map(k => [(send[k] ||= new Float32Array(n)), dB(part[k]) * 0.5]);
      for (const [a, b] of spans) lay(tr, bus, to, a, b, { gl, gr, top, dip, deep });
      // (Whatever rang past its span is dropped too: the track starts clean for the next part.)
      tr.L.fill(0); tr.R.fill(0);
    }
    const q = score.groups?.[group] || {};
    if (q.eq) T.eqBoth(bus.L, bus.R, sr, q.eq);
    if (q.comp) T.squeeze(bus.L, bus.R, sr, q.comp);
    if (q.drive) T.drive(bus.L, q.drive), T.drive(bus.R, q.drive);
    if (q.wow) wow(bus.L, bus.R, sr, q.wow, 0, n);
    if (q.lp) ride(bus.L, bus.R, sr, q.lp.map(([t, f]) => [t * beat, f]));
    const g = dB(q.db || 0);
    add(out.L, bus.L, g); add(out.R, bus.R, g);
    if (apart) { const own = (apart[group] = mk()); add(own.L, bus.L, g); add(own.R, bus.R, g); rooms(own); }
  }
  if (!apart) rooms();
  return out;

  // The shared rooms, stepping aside for the kick a little as well. (The echo goes on into the plate, if any of the song does.)
  function rooms(own = null) {
    bus.L.fill(0); bus.R.fill(0);
    if (send.echo) { T.echo(send.echo, bus.L, bus.R, sr, { left: sec * 0.75, right: sec * 0.5, ...rm.echo }); if (score.parts.some(p => p.plate != null)) { send.plate ||= new Float32Array(n); for (let i = 0; i < n; i++) send.plate[i] += (bus.L[i] + bus.R[i]) * 0.18; } }
    if (send.plate) T.plate(send.plate, bus.L, bus.R, sr, rm.plate);
    if (rm.duck) { const c = pump(0.5); for (let i = 0; i < n; i++) { const k = 1 - rm.duck * (1 - c[i >> 4]); bus.L[i] *= k; bus.R[i] *= k; } }
    if (send.room) T.room(send.room, bus.L, bus.R, sr, rm.room);
    for (const o of own ? [out, own] : [out]) add(o.L, bus.L, 1), add(o.R, bus.R, 1);
    send.echo = send.plate = send.room = null;
  }
}
// A song from beat `from` on, as a song of its own: what came before is left out, all the rest stays in its place.
function later(score, from) {
  const on = l => l?.map(([t, v]) => [t - from, v]);
  return {
    ...score, beats: score.beats - from, kicks: score.kicks.map(t => t - from),
    parts: score.parts.map(p => ({ ...p, ...(p.vol && { vol: on(p.vol) }), ...(p.lp && { lp: on(p.lp) }), notes: p.notes.map(q => ({ ...q, t: q.t - from })) })),
    groups: score.groups && Object.fromEntries(Object.entries(score.groups).map(([k, g]) => [k, g.lp ? { ...g, lp: on(g.lp) } : g]))
  };
}
// How loud a part comes out of its instrument, as measured: in its own band, or (`of`: 'bossa/cafe:lead.0') in the one it was
// borrowed from, for a tune of yours on your own instrument (lib/own.mjs).
function measured(part, set, more = '') {
  const [band, key] = (part.of || '').split(':');
  return key ? LEVELS[band]?.[key + more] : set[part.key + more];
}
// The levels a band was measured at (lib/levels.mjs).
export const levelsOf = score => LEVELS[`${score.style}/${score.band}`] || {};
const LOOK = 0.05;   // seconds the limiter and the glue look past where an opening ends

// The master: the mix's own balance and a little glue; the whole brought to the loudness every song has, bent in
// softly; then easy on the ears for an hour of it (the bite round 3 kHz dipped as far as this band is sharp, and the
// top a little down); then held under the ceiling. In place. (`apart`: its stems, given the same, so they still sum to it.)
function finish({ L, R }, sr, m, { set, tell, apart = [] }) {
  const all = [{ L, R }, ...apart], n = L.length, each = f => { for (const t of all) f(t.L, t.R); };
  each((l, r) => T.eqBoth(l, r, sr, [['hp', 27, 0, 0.7], ...(m.eq || [])]));
  let pk = 0;
  if (set.mix == null) for (let i = 0; i < n; i += 3) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const mix = set.mix ?? (pk ? 20 * Math.log10(0.9 / pk) : 0), g = dB(mix);
  tell?.('mix', mix, 1);
  each((l, r) => { for (let i = 0; i < n; i++) (l[i] *= g), (r[i] *= g); });
  T.squeeze(L, R, sr, { thr: -13, ratio: 1.8, atk: 0.03, rel: 0.16, knee: 8, ...m.comp, also: apart });
  const loud = set.loud ?? 10 * Math.log10(loudness(L, R, sr) + 1e-12), up = dB(LOUDNESS - loud), was = apart.length ? new Float32Array(n) : null;
  tell?.('loud', loud, 1);
  for (let i = 0; i < n; i++) { const l = L[i] * up, r = R[i] * up, a = Math.max(Math.abs(l), Math.abs(r)), k = 1 / Math.sqrt(1 + (a * a) / 1.69); L[i] = l * k; R[i] = r * k; if (was) was[i] = up * k; }
  const dip = set.dip ?? -sharp(L, R, sr);
  tell?.('dip', dip, 1);
  for (const t of apart) for (let i = 0; i < n; i++) (t.L[i] *= was[i]), (t.R[i] *= was[i]);
  each((l, r) => T.eqBoth(l, r, sr, [['peak', 3200, dip, 0.8], ['high', 7000, -2.5, 0.59]]));
  const hold = limitGain(L, R, sr, CEILING);
  each((l, r) => { for (let i = 0; i < n; i++) (l[i] *= hold[i]), (r[i] *= hold[i]); });
}
// How many dB of its bite a sound can do without: its 2 to 5 kHz against its 200 Hz to 2 kHz, brought to about -10 dB; 1 to 8.
function sharp(L, R, sr) {
  const in_ = (lo, hi) => { const x = L.map((v, i) => (v + R[i]) / 2); T.eq(x, sr, [['hp', lo, 0, 0.7], ['lp', hi, 0, 0.7]]); let e = 0; for (const v of x) e += v * v; return e + 1e-12; };
  return Math.min(8, Math.max(1, 1 + (10 * Math.log10(in_(2000, 5000) / in_(200, 2000)) + 10) * 1.4));
}

// The whole song, finished. -> { sr, L, R }, and `stems` when asked for: { drums, bass, music, lead } as they are in it
// (`from`, `until`: that stretch of beats exactly, the same sound as there in the song: `before` beats of what leads to it are made and let go.)
export function playScore(score, sr = 32000, { from = 0, until = Infinity, before = 8, stems = false, ...opts } = {}) {
  const set = opts.set ?? levelsOf(score), base = Math.max(0, from - before), apart = stems ? {} : null, at = t => Math.round(((t * 60) / score.bpm) * sr);
  const { L, R } = mixScore(base ? later(score, base) : score, sr, { ...opts, set, until: until - base, apart });
  finish({ L, R }, sr, score.master || {}, { set, tell: opts.tell, apart: Object.values(apart || {}) });
  const end = until < score.beats ? at(until - base) : endOf(L, R, sr, Object.values(apart || {})), start = at(from - base), part = t => ({ sr, L: t.L.slice(start, end), R: t.R.slice(start, end) });
  return { ...part({ L, R }), ...(apart && { stems: Object.fromEntries(Object.entries(apart).map(([k, t]) => [k, part(t)])) }) };
}
// (It ends once it has died away, under -45 dBFS, not some silent seconds later: eased out over its last tenth.)
function endOf(L, R, sr, apart) {
  const w = Math.round(0.05 * sr), faint = 2 * w * 10 ** -4.5;
  let end = L.length;
  for (let e = 0; end > w && e < faint; ) { e = 0; for (let i = end - w; i < end; i++) e += L[i] * L[i] + R[i] * R[i]; if (e < faint) end -= w; }
  for (const t of [{ L, R }, ...apart]) for (let i = 0, f = Math.min(end, 2 * w); i < f; i++) { const k = i / f; t.L[end - 1 - i] *= k; t.R[end - 1 - i] *= k; }
  return end;
}
