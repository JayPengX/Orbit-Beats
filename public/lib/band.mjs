// A written song, played: a score (lib/writer.mjs) in, its sound out. Each
// part goes on its own instrument (a recorded one, or one of lib/tones.mjs)
// and through its own sound tools (lib/strip.mjs), then into one of four
// groups (drums, bass, music, lead), the shared room, plate and echo, and
// the master the app has always used (lib/mix.mjs). No DOM, nothing random.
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
import { master } from './mix.mjs';
import { hitFor, hitsAt, stringsOf, tapeFor, tierOf } from './tapes.mjs';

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
  let p = Math.round(skip * sr), st = ratio;
  for (let i = 0; i < n; i++) {
    if ((vib || from) && !(i & 15)) {
      const t = i / sr;
      let c = 0;
      if (vib) c += vib.cents * Math.sin(2 * Math.PI * vib.hz * t) * Math.min(1, Math.max(0, (t - vib.after) / 0.2));
      if (from) c += from * 100 * Math.max(0, 1 - t / over) ** 1.5;
      st = ratio * 2 ** (c / 1200);
    }
    if (loop && p >= loop[1]) p -= loop[1] - loop[0];
    const j = p | 0, f = p - j;
    if (j + 2 >= x.length) break;
    const a = j ? x[j - 1] : 0, b = x[j], c = x[j + 1], d = x[j + 2];
    let v = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    if (i > off) { const z = 1 - (i - off) * kr; v *= z * z; }
    if (i < kin) v *= i / kin;
    y[i] = v;
    p += st;
  }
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
        const q = l.made(sr, beat, l.of && drum(hitsAt(l.of, 1)[0], sr));
        s = { L: q.L.slice(), R: q.R === q.L ? q.L.slice() : q.R.slice() };
      }
      if (l.eq) T.eq(s.L, sr, l.eq), T.eq(s.R, sr, l.eq);
      if (l.len) for (const x of [s.L, s.R]) { const e = Math.round(l.len * sr), f = Math.round(e * 0.5); for (let i = 0; i < x.length; i++) x[i] *= i < e - f ? 1 : i < e ? Math.cos(((i - e + f) / f) * (Math.PI / 2)) ** 2 : 0; }
      return { ...s, g: dB(l.db || 0), at: Math.round((l.at || 0) * sr) };
    });
    const n = Math.max(...parts.map(p => p.L.length + p.at));
    hit = { L: new Float32Array(n), R: new Float32Array(n), pan: spec.pan || 0, choke: spec.choke || null, ends: !!spec.ends };
    for (const p of parts) for (let i = 0; i < p.L.length; i++) (hit.L[p.at + i] += p.L[i] * p.g), (hit.R[p.at + i] += p.R[i] * p.g);
    if (spec.eq) T.eq(hit.L, sr, spec.eq), T.eq(hit.R, sr, spec.eq);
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

function perform(part, out, { sr, beat, kit }) {
  const at = t => Math.round(t * beat), secs = d => (d * beat) / sr, cache = new Map(), kept = (key, make) => { let x = cache.get(key); if (!x) cache.set(key, (x = make())); return x; };
  const N = part.notes;
  if (part.play === 'drums' || part.play === 'sound') {
    const turn = {};
    N.forEach((q, i) => {
      const h = kit(q.s, q.v, (turn[q.s] = (turn[q.s] ?? -1) + 1)), [gl, gr] = panOf(q.pan ?? h.pan), g = part.play === 'sound' ? q.v : q.v ** 1.45;
      // (An open hat closes when the next closed one comes.)
      let cut = q.d ? secs(q.d) * sr : Infinity;
      if (h.choke) for (let j = i + 1; j < N.length && N[j].t - q.t < 4; j++) if (h.choke.includes(N[j].s)) { cut = Math.min(cut, at(N[j].t) - at(q.t)); break; }
      put(out, h.L, h.R, at(q.t) - (h.ends ? h.L.length : 0), g * gl, g * gr, cut, sr);
    });
    return;
  }
  if (part.play === 'guitar') return strum(part, out, { sr, beat });
  const turn = new Map();
  let last = null;
  N.forEach((q, i) => {
    // (One breath or bow over notes that touch: each glides on from the one before.)
    const slur = part.slur && last && Math.abs(last.t + last.d - q.t) < 0.07 && last.m !== q.m && Math.abs(last.m - q.m) <= part.slur ? last.m - q.m : 0;
    last = q;
    // (A chord under a guitarist's hand: its strings one after another.)
    const late = part.rake ? (turn.set(q.t, (turn.get(q.t) ?? -1) + 1), turn.get(q.t) * part.rake * sr) : 0;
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
function strum(part, out, { sr, beat }) {
  const x = out.L, N = part.notes, drift = part.side === 'L' ? 1 : -1;
  N.forEach((q, i) => {
    const t0 = Math.round(q.t * beat), stop = Math.round((q.t + q.d) * beat);
    stringsOf(part, q, i).forEach(({ inst, m, k }, s) => {
      const r = recorded(inst, m, q.v, k, sr), start = t0 + Math.round((s * (q.mute ? 0.0025 : part.rake ?? 0.006) + 0.0012 * ((i * 7 + s * 3) % 3) * drift) * sr);
      const y = reel(r.x, r.ratio, Math.max(0.03, (stop - start) / sr), q.mute ? 0.02 : 0.03, sr, { vib: part.vib && !q.mute && q.d * beat > 0.3 * sr ? part.vib : null, from: q.from || 0, over: part.over });
      // (A muted string dies in a tenth of a second and loses its top.)
      if (q.mute) { const k = Math.exp(-1 / ((part.chug ?? 0.075) * sr)); let e = 1; for (let j = 0; j < y.length; j++) (y[j] *= e), (e *= k); T.run(y, T.section('lp', 2600, sr)); }
      const g = r.g * (q.mute ? 1.5 : 1) * (s === 0 ? 1 : 0.86), from = Math.max(0, -start);
      for (let j = from, e = Math.min(y.length, x.length - start); j < e; j++) x[start + j] += y[j] * g;
    });
  });
}

// ---- Each part's own tools, in the order a mixer strip has them ----

function treat(part, tr, { sr, beat, spans }) {
  const { L, R } = tr;
  for (const [a, b] of spans) {
    const both = f => { f(L); if (part.play !== 'guitar') f(R); };
    if (part.eq) both(x => T.eq(x, sr, part.eq, a, b));
    if (part.amp) both(x => T.amp(x, sr, part.amp, a, b));
    if (part.play === 'guitar') for (let i = a; i < b; i++) R[i] = L[i];
    if (part.comp) T.squeeze(L, R, sr, part.comp, a, b);
    if (part.drive) T.drive(L, part.drive, a, b), T.drive(R, part.drive, a, b);
    if (part.after) T.eq(L, sr, part.after, a, b), T.eq(R, sr, part.after, a, b);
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
  const n = b - a, base = 0.011 * sr, deep = (ms / 1000) * sr, l = L.slice(a, b), r = R.slice(a, b), w = (2 * Math.PI * hz) / sr;
  const read = (x, p) => { const j = Math.floor(p), f = p - j; return j < 0 ? 0 : x[j] * (1 - f) + x[j + 1] * f; };
  for (let i = 0; i < n; i++) { const s = Math.sin(w * i); L[a + i] = l[i] * (1 - mix * 0.3) + mix * read(l, i - base - deep * (1 + s)); R[a + i] = r[i] * (1 - mix * 0.3) + mix * read(r, i - base * 1.3 - deep * (1 - s)); }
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

export const GROUPS = ['drums', 'bass', 'music', 'lead'];
// The whole song. -> { L, R, groups? } before the master
export function mixScore(score, sr = 32000, { solo = null } = {}) {
  const beat = (60 / score.bpm) * sr, n = Math.ceil(score.beats * beat + RING * sr), mk = () => ({ L: new Float32Array(n), R: new Float32Array(n) });
  const out = mk(), bus = mk(), tr = mk(), send = { plate: null, room: null, echo: null }, kit = kitOf(score.kit, sr, beat), pumps = new Map();
  const pump = b => { if (!pumps.has(b)) pumps.set(b, pumpOf(score.kicks || [], beat, n, sr, b)); return pumps.get(b); };
  for (const group of GROUPS) {
    const parts = score.parts.filter(p => (p.group || 'music') === group && p.notes.length && (!solo || solo.includes(p.id)));
    if (!parts.length) continue;
    bus.L.fill(0); bus.R.fill(0);
    for (const part of parts) {
      const spans = spansOf(part.notes, beat, sr, n, part.tail ?? 3);
      perform(part, tr, { sr, beat, kit });
      treat(part, tr, { sr, beat, spans });
      const g = dB(part.lv != null ? part.lv - levelOf(tr, spans, sr) : part.db || 0), [gl, gr] = part.play === 'guitar' ? panOf(part.pan).map(v => v * g) : [g, g], dip = part.duck ? pump(part.duckFor ?? 0.5) : null, deep = part.duck || 0;
      if (part.vol) hand(tr, part.vol, beat, spans);   // (after its level is taken: `lv` is how loud it is with the hand at rest)
      // (No note of a part more than 11 dB over the part itself: a pick's click, or a chord struck all at once, rounded off.)
      const top = part.lv != null ? dB(part.lv + (part.peak ?? 11)) : 0, soft = top ? v => T.bend(v / top) * top : v => v;
      const to = ['plate', 'room', 'echo'].filter(k => part[k] != null).map(k => [(send[k] ||= new Float32Array(n)), dB(part[k]) * 0.5]);
      for (const [a, b] of spans) {
        for (let i = a; i < b; i++) {
          const k = dip ? 1 - deep * (1 - dip[i >> 4]) : 1, l = soft(tr.L[i] * gl) * k, r = soft(tr.R[i] * gr) * k;
          bus.L[i] += l; bus.R[i] += r;
          for (const [s, v] of to) s[i] += (l + r) * v;
        }
        tr.L.fill(0, a, b); tr.R.fill(0, a, b);
      }
      // (Whatever rang past its span is dropped too: the track starts clean for the next part.)
      tr.L.fill(0); tr.R.fill(0);
    }
    const q = score.groups?.[group] || {};
    if (q.eq) T.eq(bus.L, sr, q.eq), T.eq(bus.R, sr, q.eq);
    if (q.comp) T.squeeze(bus.L, bus.R, sr, q.comp);
    if (q.drive) T.drive(bus.L, q.drive), T.drive(bus.R, q.drive);
    if (q.wow) wow(bus.L, bus.R, sr, q.wow, 0, n);
    if (q.lp) ride(bus.L, bus.R, sr, q.lp.map(([t, f]) => [t * beat, f]));
    const g = dB(q.db || 0);
    for (let i = 0; i < n; i++) (out.L[i] += bus.L[i] * g), (out.R[i] += bus.R[i] * g);
  }
  // The shared rooms, stepping aside for the kick a little as well.
  bus.L.fill(0); bus.R.fill(0);
  const rm = score.rooms || {}, sec = 60 / score.bpm;
  if (send.echo) { T.echo(send.echo, bus.L, bus.R, sr, { left: sec * 0.75, right: sec * 0.5, ...rm.echo }); if (send.plate) for (let i = 0; i < n; i++) send.plate[i] += (bus.L[i] + bus.R[i]) * 0.18; }
  if (send.plate) T.plate(send.plate, bus.L, bus.R, sr, rm.plate);
  if (rm.duck) { const c = pump(0.5); for (let i = 0; i < n; i++) { const k = 1 - rm.duck * (1 - c[i >> 4]); bus.L[i] *= k; bus.R[i] *= k; } }
  if (send.room) T.room(send.room, bus.L, bus.R, sr, rm.room);
  for (let i = 0; i < n; i++) (out.L[i] += bus.L[i]), (out.R[i] += bus.R[i]);
  return out;
}
// The song finished: the mix's own balance, a little glue, then the app's master (its loudness, its ceiling).
export function playScore(score, sr = 32000, opts = {}) {
  const { L, R } = mixScore(score, sr, opts), m = score.master || {};
  T.eq(L, sr, [['hp', 27, 0, 0.7], ...(m.eq || [])]); T.eq(R, sr, [['hp', 27, 0, 0.7], ...(m.eq || [])]);
  let pk = 0;
  for (let i = 0; i < L.length; i += 3) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const g = pk ? 0.9 / pk : 1;
  for (let i = 0; i < L.length; i++) (L[i] *= g), (R[i] *= g);
  T.squeeze(L, R, sr, { thr: -13, ratio: 1.8, atk: 0.03, rel: 0.16, knee: 8, ...m.comp });
  master({ L, R }, sr);
  // (It ends once it has died away, under -45 dBFS, not some silent seconds later.)
  const w = Math.round(0.05 * sr), faint = 2 * w * 10 ** -4.5;
  let end = L.length;
  for (let e = 0; end > w && e < faint; ) { e = 0; for (let i = end - w; i < end; i++) e += L[i] * L[i] + R[i] * R[i]; if (e < faint) end -= w; }
  for (let i = 0, f = Math.min(end, 2 * w); i < f; i++) { const k = i / f; L[end - 1 - i] *= k; R[end - 1 - i] *= k; }
  return { sr, L: L.slice(0, end), R: R.slice(0, end) };
}
