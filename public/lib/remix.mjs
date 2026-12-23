// 重新混音 and 取出片段, the logic with no screen: what a remix changes in a song's
// recipe (and leaves alone), and which stretch and which part of a song a clip is.
// Imported by the song maker's worker (lib/make.mjs): no DOM, and no names/lang/icons/ui.

import { STYLE_ORDER } from '../engine.mjs';
import { noBeat } from './own.mjs';
import { isOld, newSeed, partsOf, seedFrom, songOf, trackSpec } from './radio.mjs';
import { SONGS, tempoOf } from './writer.mjs';
import { recast, specOf } from './jamset.mjs';
import { askedPlan, clampLength } from './length.mjs';
import { barSeconds } from './sections.mjs';

export const SPEED = 1.15;
export const LONGER = 1.5;
export const BPM_MIN = 50;
export const BPM_MAX = 200;
const SPEED_MIN = 0.6;
const SPEED_MAX = 1.6;

// ---- Playing a stretch of audio at another speed (a tape's: the pitch follows) ----

const lin = (x, f) => {
  const n = Math.max(1, Math.round(x.length / f));
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * f;
    const a = Math.floor(p);
    o[i] = x[Math.min(a, x.length - 1)] * (1 - (p - a)) + x[Math.min(a + 1, x.length - 1)] * (p - a);
  }
  return o;
};
// f > 1: faster and shorter. -> { sr, L, R }
export function retime(a, f) {
  const L = lin(a.L, f);
  return { sr: a.sr, L, R: a.R === a.L ? L : lin(a.R, f) };
}

// ---- A clip: one section, one part ----

// The parts a clip of a song can be: a radio song's own, else the mixer's (which of its buses each is made of).
const BUSES_OF = { drums: ['drums', 'hats'], bass: ['bass'], melody: ['keys'], music: ['music'], lead: ['lead'] };
export const clipParts = r => ['all', ...partsOf(kindOfRecipe(r) === 'radio' ? r.radio.seed : 0)];
// Where a section is, in samples: { bar, bars, from, to, seconds } (`k` its place in the plan).
export function clipSpan(plan, bpm, k, sr) {
  let bar = 0;
  for (let i = 0; i < k; i++) bar += plan[i][1];
  const bars = plan[k][1];
  const from = Math.round(barSeconds(bpm, bar) * sr);
  const seconds = barSeconds(bpm, bars);
  return { bar, bars, from, to: from + Math.round(seconds * sr), seconds };
}
// The samples [from, to) of the whole song (`src` an audio) or of the buses a part is made of (`src` the stems);
// exactly to - from long (silence past the end), its edges eased. -> { sr, L, R, peak }
export function partOf(src, part, from, to) {
  const buses = part === 'all' ? [src] : (BUSES_OF[part] || []).map(b => src[b]).filter(Boolean);
  const n = to - from;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (const a of buses) {
    const end = Math.min(to, a.L.length);
    for (let i = from; i < end; i++) {
      L[i - from] += a.L[i];
      R[i - from] += a.R[i];
    }
  }
  const sr = buses[0]?.sr || 32000;
  const fade = Math.min(Math.round(sr * 0.003), n >> 1);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const g = i < fade ? i / fade : n - 1 - i < fade ? (n - 1 - i) / fade : 1;
    L[i] *= g;
    R[i] *= g;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  return { sr, L, R, peak };
}

// ---- A remix ----

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (R, xs) => xs[Math.floor(R() * xs.length) % xs.length];
export const baseTitle = t => String(t).replace(/\s*\((?:Remix|混音)\)\s*$/, '');

// What kind of recipe this is, and so what a remix can do to it.
//   radio: the app's band (recipe.radio: seed, mood, style and the remix's own choices)
//   band:  a jam take on the built-in band (recipe.band + jam)
//   kit:   a song of the user's own pieces (needs them loaded)
//   jam:   a take on the user's own pieces
export const kindOfRecipe = r => (r?.print === 'radio' && r.radio ? 'radio' : r?.band ? 'band' : r?.jam ? 'jam' : 'kit');
// (style: a radio song's own tune, in another genre. band, key, parts, fade: a radio song's, made again: another of its
// genre's bands, its key moved, parts left out, its end faded. sounds: 驚喜's, another band or set.)
const CAN = {
  radio: { style: true, speed: true, sounds: true, length: true, band: true, key: true, parts: true, fade: true },
  band: { style: true, speed: true, sounds: true },
  kit: { style: true, speed: true, sounds: true, length: true },
  jam: { speed: true }
};
// (From before there was a writer: the band it has is the one it keeps, and another style of it is a new song.)
const OLD = { radio: { style: true, speed: true, length: true, key: true, parts: true, fade: true }, band: { speed: true } };
export const canOf = r => { const kind = kindOfRecipe(r); return (isOld(r?.[kind]?.seed) && OLD[kind]) || CAN[kind]; };

// A song as it stands, for a remix to start from: { recipe, bpm, seconds, style, key }.
// `info` is the song's own (its tempo, length, groove, key).
export function baseOf(recipe, info = {}) {
  return { recipe, bpm: info.bpm || 0, seconds: info.seconds || 0, style: info.style || null, key: info.key || null };
}
// A radio song's recipe from just what a track says (seed, mood, groove, what was chosen of it; tempo, length, key).
export const radioBase = t => baseOf({ print: 'radio', radio: trackSpec(t) }, t);
// A song of the user's own pieces, remade on the built-in band when those aren't loaded:
// its groove and length kept, its seed (so its key and chords are its own band's).
export function bandBase(recipe, info = {}, fresh = 1) {
  const n = Number.isFinite(recipe?.seed) ? recipe.seed : Number.isFinite(recipe?.band?.seed) ? recipe.band.seed : fresh;
  const radio = { seed: isOld(n) ? seedFrom(Math.abs(Math.trunc(n))) : n, mood: 'all', style: STYLE_ORDER.includes(info.style) ? info.style : STYLE_ORDER[Math.abs(Math.trunc(n)) % STYLE_ORDER.length] };
  if (Number.isFinite(info.seconds) && info.seconds > 0) radio.seconds = clampLength(info.seconds);
  return { recipe: { print: 'radio', radio }, bpm: 0, seconds: info.seconds || 0, style: radio.style, key: null };
}

// The length a Longer / Shorter tap asks for, from the song's (seconds), in whole tens, 0:30 to 8:00.
export const lengthStep = (seconds, dir) => clampLength(dir > 0 ? seconds * LONGER : seconds / LONGER);
// The tempo a Faster / Slower tap asks for.
export const speedStep = (bpm, dir) => clamp(Math.round(dir > 0 ? bpm * SPEED : bpm / SPEED), BPM_MIN, BPM_MAX);
// A song's tempo or length after `k` taps of Faster/Slower or Longer/Shorter (k < 0: the other way).
const steps = (v, k, step) => {
  for (let j = 0; j < Math.abs(k); j++) v = step(v, Math.sign(k));
  return v;
};
export const bpmAfter = (bpm, k) => steps(bpm, k, speedStep);
export const lengthAfter = (seconds, k) => steps(seconds, k, lengthStep);

// The bands of a genre, by their names (lib/names.mjs BAND_NAMES).
export const bandsOf = style => (SONGS[style] ? SONGS[style].BANDS.map(b => b.id) : []);
// What a song stands at now, for the sheet: { bpm, seconds, style, shift, mute, fade, band, key } (the last five a radio song's only).
export function remixNow(base) {
  const r = base.recipe, radio = kindOfRecipe(r) === 'radio' ? r.radio : null, plain = { shift: 0, mute: [], fade: false, band: null };
  if (!radio) return { bpm: base.bpm, seconds: base.seconds, style: base.style, ...plain };
  const f = songOf(radio), was = base.moved || 0, shift = radio.shift || 0;
  return {
    bpm: f?.bpm ?? radio.bpm ?? base.bpm, seconds: f?.seconds ?? radio.seconds ?? base.seconds, style: radio.style, shift, mute: radio.mute || [], fade: radio.fade === true, band: f?.band ?? null,
    key: f?.key ?? (base.key && { ...base.key, tonic: (base.key.tonic + shift - was + 24) % 12 })
  };
}
// What it would stand at with a choice made, before anything is made: the sheet shows it as it's picked.
export const remixed = (base, choice) => remixNow({ ...base, moved: base.recipe.radio?.shift || 0, recipe: remix(base, choice).recipe });
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));

// One choice made on a song: `choice` is { style?: a groove | 'random', speed?: taps (+ faster, - slower), sounds?: true, length?: taps (+ longer, - shorter),
// and on a radio song band?: another of its genre's, shift?: semitones from its own key (-6 to 6), mute?: the parts left out, fade?: true | false }.
// Anything not chosen is left as it was. `rand` is a function () -> [0, 1).
// -> { recipe, changed: ['style', …] } (changed: the choices that took, a style the song is already in not among them)
export function remix(base, choice, rand = Math.random) {
  const kind = kindOfRecipe(base.recipe), can = canOf(base.recipe), changed = [], r = { ...base.recipe }, own = base.recipe.radio?.style || base.recipe.band?.style || base.style;
  const asked = !can.style || !choice.style ? null : choice.style === 'random' ? pick(rand, STYLE_ORDER.filter(s => s !== own)) : choice.style, style = STYLE_ORDER.includes(asked) && asked !== own ? asked : null;
  if (style) changed.push('style');
  if (kind === 'radio') r.radio = radioRemix(base, choice, style, changed, rand);
  else if (kind === 'band') {
    if (style || (can.sounds && choice.sounds)) {
      const was = base.recipe.band, set = { ...was, ...(style && { style }) };
      if (choice.sounds) (set.seed = newSeed(rand)), changed.push('sounds');
      r.band = set;
      r.jam = recast(r.jam, specOf(was), specOf(set));
    }
  } else {
    if (style) r.style = style;
    if (can.sounds && choice.sounds) (r.detail = Math.floor(rand() * 1e9)), changed.push('sounds');
  }
  if (kind !== 'radio' && choice.speed) (r.speed = clamp((r.speed || 1) * SPEED ** choice.speed, SPEED_MIN, SPEED_MAX)), changed.push('speed');
  if (kind !== 'radio' && can.length && choice.length) {
    // (Sections for the length asked at the tempo the song will play at: the pieces' own, times any speed.)
    const at = (base.bpm || 100) / (base.recipe.speed || 1) * (r.speed || 1);
    r.plan = askedPlan(Math.floor(rand() * 1e9), at, lengthAfter(base.seconds, choice.length));
    changed.push('length');
  }
  return { recipe: r, changed };
}
function radioRemix(base, choice, style, changed, rand) {
  let radio = { ...base.recipe.radio };
  delete radio.v;
  const now = () => remixNow({ ...base, recipe: { print: 'radio', radio } }), can = canOf(base.recipe);
  if (style) radio = inStyle(radio, style, now());
  if (choice.speed) (radio.bpm = bpmAfter(now().bpm, choice.speed)), changed.push('speed');
  const bands = isOld(radio.seed) ? [] : bandsOf(radio.style), band = choice.band || (can.sounds && choice.sounds && pick(rand, bands.filter(b => b !== now().band)));
  if (bands.includes(band) && band !== now().band) (radio.band = band), changed.push('band');
  if (choice.length) (radio.seconds = lengthAfter(radio.plan ? now().seconds : radio.seconds ?? now().seconds, choice.length)), delete radio.plan, changed.push('length');
  if (Number.isFinite(choice.shift)) {
    const k = clamp(Math.round(choice.shift), -6, 6);
    if (k !== (radio.shift || 0)) (radio.shift = k), changed.push('key');
    if (!radio.shift) delete radio.shift;
  }
  if (Array.isArray(choice.mute)) {
    // (Never all of them: a song with nothing in it.)
    const parts = partsOf(radio.seed), m = parts.filter(p => choice.mute.includes(p));
    if (m.length < parts.length && !sameSet(m, radio.mute || [])) {
      radio.mute = m;
      if (!m.length) delete radio.mute;
      changed.push('parts');
    }
  }
  if (typeof choice.fade === 'boolean' && choice.fade !== (radio.fade === true)) {
    radio.fade = choice.fade;
    if (!choice.fade) delete radio.fade;
    changed.push('fade');
  }
  return radio;
}
// A song in another genre: its own tune, on that genre's chords and drums, by one of its bands; as long as it was; at its
// tempo where the genre plays that fast, or half or twice it, else at the genre's own. (The mood it was made for may not
// hold the new genre: it plays under 'all'. One from before the writer has no written tune to carry: it's a new song. One on
// pieces of your own keeps them, but for its beat: the genre has its own.)
function inStyle({ seed, style: from, hook, seconds, mute, fade, own, ...more }, style, now) {
  const [lo, hi] = tempoOf(style), bpm = [1, 2, 0.5].map(k => Math.round(now.bpm * k)).find(b => b >= lo * 0.94 && b <= hi * 1.06), old = isOld(seed), parts = mute?.flatMap(p => (p === 'melody' ? ['music', 'lead'] : [p])), mine = own && noBeat(own);
  const its = () => { const h = songOf({ seed, style: from, own, ...more }).hook; return h.includes('/') ? h : `${from}/${h}`; }, tune = old || mine?.tune ? null : hook || its();
  return { seed: old ? seedFrom(seed) : seed, mood: 'all', style, seconds: seconds ?? clampLength(now.seconds), ...(tune && { hook: tune }), ...(mine && { own: mine }), ...(bpm && { bpm }), ...(parts && { mute: parts }), ...(fade && { fade }) };
}

// Surprise me: two or three of the choices the song can take, each a random way.
export function surprise(base, rand = Math.random) {
  const can = canOf(base.recipe);
  const names = ['style', 'speed', 'sounds', 'length'].filter(n => can[n]);
  const n = Math.min(names.length, rand() < 0.5 ? 2 : 3);
  const chosen = [];
  while (chosen.length < n) {
    const i = Math.floor(rand() * names.length) % names.length;
    chosen.push(names.splice(i, 1)[0]);
  }
  const choice = {};
  for (const c of chosen) choice[c] = c === 'style' ? 'random' : c === 'sounds' ? true : rand() < 0.5 ? 1 : -1;
  return choice;
}

// A remix's id: the song's, and what was done (the same remix again is the same song).
export const remixId = (id, recipe) => `${id}:rx${[...JSON.stringify(recipe)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36)}`;
export const remixTitle = t => `${baseTitle(t)} (Remix)`;
