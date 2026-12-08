// 聽 (the radio): endless songs out of nothing, on the app's own instruments
// (lib/synth.mjs), no kit, no clips, no setup. Each song is its own band:
// a groove from the mood, its tempo, a key (and its mode), a four-chord
// progression, and instruments, drums and hats that suit the groove; written
// as phrases (tunes of eight bars, a question and an answer, as pairs of four-bar
// pieces: chords, an arpeggio, bass lines, hats; a bridge of its own), then arranged
// and mixed by the engine like any kit's song, in sections of four or eight bars
// so every piece stays on its chord. A song runs about two and a half minutes. Songs
// follow each other with no gap: each one is cut just before its last hit,
// and that hit's ring is played under the next one's intro where one runs into the next (lib/tape.mjs). Each
// next song is picked to differ from the last ones (`radioPick`): another
// kind of groove, another tempo, key and mode, other instruments, another
// form. No DOM: the worker makes them (lib/make.mjs), the tests listen to them.

import { withKit, STYLE_KIT, SAMPLED } from './samples.mjs';
import { makeSong, makeRng, analyzeRecording, dressOf, STYLES, FAMILY, SHUFFLE } from '../engine.mjs';
import { voice, renderClip, emptyDrums } from './synth.mjs';
import { noted } from './game.mjs';
import { MIX, mixOf, mixBuses } from './mix.mjs';

export const RADIO_SR = 32000;

// 情境: a mood picks the grooves (and how loose they're played); the page's 做歌 too.
export const MOODS = {
  all: { zh: '隨機', en: 'Random', styles: STYLES, humanize: 100 },
  chill: { zh: '放鬆', en: 'Chill', styles: ['half', 'hiphop', 'boombap', 'afro', 'amapiano', 'lofi', 'reggae', 'bossa', 'neosoul', 'ambient', 'ballad', 'kizomba', 'chinese'], humanize: 130 },
  hype: { zh: '熱血', en: 'Hype', styles: ['trap', 'drill', 'four', 'jersey', 'phonk', 'dnb', 'techno', 'baile', 'rock', 'punk', 'metal', 'dubstep', 'jungle', 'trance', 'hardstyle', 'footwork', 'cinematic'], humanize: 60 },
  groove: { zh: '律動', en: 'Groove', styles: ['house', 'afro', 'dembow', 'amapiano', 'broken', 'funk', 'garage', 'disco', 'citypop', 'highlife', 'cumbia', 'salsa', 'bhangra'], humanize: 100 },
  classic: { zh: '經典', en: 'Classic', styles: ['boombap', 'hiphop', 'half', 'four', 'funk', 'reggae', 'jazz', 'blues', 'gospel', 'disco', 'rock', 'country'], humanize: 140 },
  pop: { zh: '流行', en: 'Pop', styles: ['kpop', 'citypop', 'synthwave', 'disco', 'ballad', 'chinese', 'punk', 'house', 'chiptune', 'dembow', 'country'], humanize: 90 },
  jazz: { zh: '爵士', en: 'Jazz', styles: ['jazz', 'bossa', 'blues', 'gospel', 'neosoul', 'lofi', 'funk', 'citypop'], humanize: 130 },
  world: { zh: '世界', en: 'World', styles: ['samba', 'salsa', 'bossa', 'cumbia', 'kizomba', 'highlife', 'bhangra', 'chinese', 'afro', 'amapiano', 'dembow', 'reggae', 'baile'], humanize: 110 }
};
// A mood's grooves, or one groove picked on its own (`style:<id>`).
export const moodStyles = mood => (MOODS[mood] ? MOODS[mood].styles : STYLES.includes(String(mood).replace(/^style:/, '')) ? [String(mood).replace(/^style:/, '')] : STYLES);

// A station: { mood?, styles?, bpm?: [lo, hi] } narrows the grooves to those in the mood, among
// `styles`, and whose tempo range reaches [lo, hi]. Never empty: with none left, the styles asked for, else the mood's.
export function stationStyles(st = {}) {
  const base = st.mood ? moodStyles(st.mood) : STYLES;
  const want = Array.isArray(st.styles) ? st.styles.filter(x => STYLES.includes(x)) : null;
  let list = want ? base.filter(x => want.includes(x)) : base;
  if (!list.length && want?.length) list = want;
  if (Array.isArray(st.bpm)) {
    const [lo, hi] = st.bpm;
    const tempo = list.filter(x => BAND[x].bpm[1] >= lo && BAND[x].bpm[0] <= hi);
    if (tempo.length) list = tempo;
  }
  return list.length ? list : base;
}

// The kinds of sound the grooves come in: two in a row are never of one kind
// (not trap, then drill, then phonk).
export const SOUND = {
  trap: 'trap', drill: 'trap', phonk: 'trap', dubstep: 'trap', half: 'trap',
  hiphop: 'rap', boombap: 'rap', lofi: 'rap',
  four: 'club', house: 'club', techno: 'club', garage: 'club', trance: 'club', hardstyle: 'club', jersey: 'club', footwork: 'club',
  broken: 'breaks', dnb: 'breaks', jungle: 'breaks',
  dembow: 'latin', baile: 'latin', salsa: 'latin', cumbia: 'latin', samba: 'latin',
  afro: 'afro', amapiano: 'afro', highlife: 'afro', kizomba: 'afro',
  reggae: 'island', bhangra: 'south-asia', chinese: 'east-asia',
  jazz: 'jazz', bossa: 'jazz', blues: 'jazz',
  gospel: 'soul', neosoul: 'soul', funk: 'soul', disco: 'soul',
  rock: 'rock', punk: 'rock', metal: 'rock', country: 'folk',
  citypop: 'pop', kpop: 'pop', synthwave: 'retro', chiptune: 'retro', ballad: 'calm', ambient: 'calm', cinematic: 'score'
};
// How far apart two songs' tempos are: plain, or a half / double-time feel.
const tempoJump = (a, b) => Math.abs(a - b) >= 15 || Math.abs(a / b - 2) < 0.12 || Math.abs(b / a - 2) < 0.12;
const modeName = sp => sp.mode || (sp.key.minor ? 'minor' : 'major');
const planSig = sp => radioPlan(makeRng(sp.seed ^ 0x1b873593), sp.bpm, sp.seconds).map(p => p.join('')).join();
// A radio song's length as it's made: its plan's bars at its tempo (`sp.seconds` is only the length the
// plan is drawn toward: 今日精選 said 3:39 for a song of 2:40).
export const songSeconds = sp => (radioPlan(makeRng(sp.seed ^ 0x1b873593), sp.bpm, sp.seconds).reduce((a, [, b]) => a + b, 0) * 240) / sp.bpm;
// What a song is remembered by, so the next ones can steer clear of it: the verse's chord loop and the hook's (a loop and its turns are one family), the key, the lead and chord instruments, the form, the tempo and the drums' touches.
const marks = sp => ({ fam: progFamily(sp.progV || sp.prog), famB: sp.progB ? progFamily(sp.progB) : null, tonic: sp.key.tonic, lead: sp.lead, chords: sp.chords, chords2: sp.chords2, form: planSig(sp), bpm: sp.bpm, dress: sp.dress.id });
export const MEMORY = 8;
// How much `sp` repeats of the last songs (`mem`: their marks, oldest first): what is near counts the most. 0 is a song with nothing in common.
function clash(sp, mem) {
  const m = marks(sp);
  let c = 0;
  for (let d = 0; d < mem.length; d++) {
    const o = mem[mem.length - 1 - d];
    const w = d === 0 ? 4 : d < 3 ? 2 : 1;
    if (m.fam === o.fam) c += 4 * w;
    if (m.famB && (m.famB === o.famB || m.famB === o.fam)) c += 2 * w;
    if (d < 6 && m.tonic === o.tonic) c += 2 * w;
    if (d < 4 && m.lead === o.lead) c += 2 * w;
    // (The chord instrument is what a song sounds like underneath: none of the last eight, either of the pair, repeats it without a cost.)
    if (m.chords === o.chords) c += 2 * w + 1;
    else if (m.chords === o.chords2 || m.chords2 === o.chords) c += w + 1;
    if (d < 6 && m.form === o.form) c += 0.4 * w;   // (Forms are fewer than they were, so the same one comes round oftener: it counts less.)
    if (d < 3 && Math.abs(m.bpm - o.bpm) < 6) c += w;
    if (m.dress === o.dress) c += 2 * w;
  }
  return c;
}
// How a song differs from the one before it: [tempo, key, mode, chords, lead, form] each true when it does.
export function contrast(a, b) {
  return [tempoJump(a.bpm, b.bpm), a.key.tonic !== b.key.tonic, modeName(a) !== modeName(b), a.chords !== b.chords, a.lead !== b.lead, planSig(a) !== planSig(b)];
}

// The next song's spec: { seed, mood, style }. `recent` is what played
// lately, oldest first (specs, or just their grooves). The groove: one of
// the mood's, none of the last six (fewer in a small mood: its size less five), never of the
// last one's kind or family, one not heard for longest when it can, and
// one whose tempo can jump from the last. Then the seed: the first of a few
// drawn from `seed` whose song differs from the last in tempo (15 BPM or a
// half / double-time feel), key, mode, chord and lead instruments and form,
// and repeats nothing of the last eight (their chord loops, keys, leads, forms,
// tempos and drum touches), else the one that does best. One groove asked for (`style:<id>`): always it.
export function radioPick(mood, recent = [], seed = Math.floor(Math.random() * 1e9), station = null) {
  const styles = station ? stationStyles({ mood, ...station }) : moodStyles(mood);
  // (A tempo station: a seed whose song falls in its range.)
  const fits = station?.bpm ? (s, st) => { const b = radioSpec(s, outMood, st).bpm; return b >= station.bpm[0] && b <= station.bpm[1]; } : () => true;
  const outMood = MOODS[mood] || /^style:/.test(mood) ? mood : 'all';
  const R = makeRng(seed);
  const past = recent.map(x => (typeof x === 'string' ? x : x?.style)).filter(Boolean);
  const prev = recent.length && typeof recent.at(-1) === 'object' && Number.isInteger(recent.at(-1).seed) ? recent.at(-1) : null;
  const specOf = x => radioSpec(x.seed, MOODS[x.mood] || /^style:/.test(x.mood) ? x.mood : 'all', x.style);
  const was = prev && STYLES.includes(prev.style) ? specOf(prev) : null;
  // (The last eight, as far as they are known by their seeds.)
  const mem = recent.slice(-MEMORY).filter(x => typeof x === 'object' && Number.isInteger(x?.seed) && STYLES.includes(x.style)).map(x => marks(specOf(x)));
  const lastBpms = mem.slice(-3).map(x => x.bpm);
  const last = past.at(-1);
  const keep = (pool, ok) => (pool.filter(ok).length ? pool.filter(ok) : pool);
  let pool = styles.filter(s => !past.slice(-Math.min(6, Math.max(1, styles.length - 5))).includes(s));
  if (!pool.length) pool = styles.filter(s => s !== last);
  if (!pool.length) pool = styles;
  if (last) pool = keep(pool, s => SOUND[s] !== SOUND[last] && !FAMILY[last]?.includes(s) && !FAMILY[s]?.includes(last));
  if (was) {
    const jumps = s => tempoJump(BAND[s].bpm[0], was.bpm) || tempoJump(BAND[s].bpm[1], was.bpm);
    // (No groove left that can jump from the last tempo: look again further back in the mood's grooves, the tempo first.)
    if (!pool.some(jumps)) pool = keep(keep(keep(styles.filter(s => s !== last && !past.slice(-2).includes(s) && jumps(s)), s => !past.slice(-3).includes(s)), s => !past.slice(-Math.min(6, Math.max(1, styles.length - 5))).includes(s)), s => !FAMILY[last]?.includes(s) && !FAMILY[s]?.includes(last));
    pool = keep(pool, jumps);
  }
  // (A groove whose tempo is not where the last three were, when there is one.)
  pool = keep(pool, s => lastBpms.every(b => Math.abs((BAND[s].bpm[0] + BAND[s].bpm[1]) / 2 - b) >= 10));
  pool = keep(pool, s => !past.includes(s));
  // (V19: a club, retro, breaks or trap groove half as likely as a band's, so 隨機 and 今日精選 aren't mostly electronic.)
  const style = sound(R, pool, null, s => (ELECTRONIC.has(SOUND[s]) ? 0.5 : 1));
  const out = s => ({ seed: s, mood: outMood, style });
  if (!was) {
    for (let k = 0; k < 60 && !fits(seed, style); k++) seed = R.int(0, 1e9 - 1);
    return out(seed);
  }
  let best = null;
  // (The tempo jump and a new key or mode count most: they are what a listener hears first.)
  for (let k = 0; k < 120; k++) {
    const s = k ? R.int(0, 1e9 - 1) : seed;
    if (!fits(s, style) && (best || k < 119)) continue;
    const sp = radioSpec(s, out(s).mood, style);
    const c = contrast(sp, was);
    const score = c.filter(Boolean).length + (c[0] ? 10 : 0) + (c[1] || c[2] ? 10 : 0) - clash(sp, mem);
    if (!best || score > best.score) best = { s, score };
    if (score === 26) break;
  }
  return out(best.s);
}
// The radio's queue: the stretches made and waiting, whether one is being
// made, whether ⏭ waits for the next, and the mood's generation (what was
// made for a mood since changed is dropped).
export const radioQueue = () => ({ ready: [], busy: false, skip: false, gen: 0 });

// The hats (three one-bar loops: [drum, its 16ths, its level]).
const ALL16 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const E8 = [0, 2, 4, 6, 8, 10, 12, 14];
const OFF8 = [2, 6, 10, 14];
const HATS = [
  [['hat', E8], ['hat', OFF8, 3]], [['hat', ALL16, 3], ['hat', [0, 4, 8, 12], 1]], [['open', OFF8], ['shaker', [1, 3, 5, 7, 9, 11, 13, 15], 3]],
  // (Three more, and a song keeps three of the six, drawn by its seed: `hatsPick`.)
  [['hat', [0, 3, 4, 7, 8, 11, 12, 15]], ['hat', OFF8, 3]], [['shaker', ALL16, 3], ['open', [6, 14]]], [['hat', [0, 2, 4, 6, 8, 10, 12, 13, 14, 15]], ['tamb', [2, 6, 10, 14], 3]]
];
// The drums the newer grooves play on (the first ones keep a kick, an 808 and the snare or clap and hat drawn): kick, the boom under the heavy kick, the hit on the last downbeat (the 808's place), the snares and ticks to choose from.
const ACOUSTIC = { kick: 'kick', boom: 'tom', sub: ['kick', 'crash'] };
const ROCK = { kick: 'rkick', boom: 'rkick', sub: ['rkick', 'crash'], snare: ['rsnare'] };

// Each groove: its tempo range, its instruments and how its chords and bass
// are played. The newer ones also: how often minor (`minor`), their modes,
// progressions, sevenths (`ext`) and ninths, a scale for the tunes (`tune`:
// pentatonic, blues), the melody's rhythms, an arpeggio's instruments
// (`arps`) and sixteenths (`arp16`), a 16th swing, their drums (`kit`) and hats.
const BAND = {
  four: { bpm: [118, 126], chords: ['pad', 'organ', 'keys', 'piano', 'rhodes', 'clav', 'brass'], leads: ['piano', 'pluck', 'lead', 'bell', 'supersaw'], bass: ['bass'], comp: 'stab8', line: 'off8' },
  hiphop: { bpm: [84, 94], chords: ['keys', 'strings', 'organ', 'piano', 'rhodes', 'guitar', 'nylon', 'vibes'], leads: ['piano', 'vox', 'flute', 'bell', 'pluck'], bass: ['bass', 'subbass'], comp: 'held', line: 'hop' },
  trap: { bpm: [132, 148], chords: ['pad', 'strings', 'bell', 'choir', 'piano', 'harp', 'keys'], leads: ['bell', 'pluck', 'vox', 'flute', 'glass'], bass: ['subbass', 'bass808'], comp: 'held', line: 'long' },
  half: { bpm: [70, 84], chords: ['strings', 'pad', 'keys', 'piano', 'rhodes', 'guitar', 'nylon', 'harp'], leads: ['bell', 'keys', 'guitar', 'kalimba'], bass: ['subbass', 'bass'], comp: 'held', line: 'long' },
  broken: { bpm: [120, 128], chords: ['pad', 'keys', 'rhodes', 'piano', 'clav', 'organ', 'guitar', 'strings'], leads: ['rhodes', 'pluck', 'lead', 'vibes'], bass: ['bass'], comp: 'stab', line: 'hop' },
  house: { bpm: [120, 125], chords: ['organ', 'keys', 'pad', 'piano', 'rhodes', 'clav', 'brass', 'strings'], leads: ['piano', 'vox', 'pluck', 'lead'], bass: ['bass'], comp: 'stab8', line: 'off8' },
  dembow: { bpm: [90, 100], chords: ['pad', 'keys', 'guitar', 'nylon', 'rhodes', 'brass', 'organ'], leads: ['guitar', 'pluck', 'lead', 'steel'], bass: ['subbass', 'bass'], comp: 'stab', line: 'dembow' },
  afro: { bpm: [100, 110], chords: ['keys', 'guitar', 'organ', 'rhodes', 'piano', 'nylon', 'clav', 'marimba'], leads: ['guitar', 'marimba', 'pluck', 'bell', 'kalimba'], bass: ['bass'], comp: 'stab', line: 'afro' },
  drill: { bpm: [138, 144], chords: ['strings', 'pad', 'bell', 'choir', 'piano', 'keys', 'harp'], leads: ['bell', 'vox', 'strings', 'piano', 'pizz'], bass: ['subbass', 'bass808'], comp: 'held', line: 'long' },
  boombap: { bpm: [86, 94], chords: ['keys', 'organ', 'strings', 'piano', 'rhodes', 'clav', 'brass', 'guitar'], leads: ['keys', 'brass', 'guitar', 'sax'], bass: ['bass', 'upright'], comp: 'held', line: 'hop' },
  jersey: { bpm: [136, 144], chords: ['pad', 'organ', 'keys', 'piano', 'brass', 'supersaw'], leads: ['vox', 'pluck', 'lead'], bass: ['subbass', 'bass808'], comp: 'stab8', line: 'long' },
  amapiano: { bpm: [110, 114], chords: ['keys', 'organ', 'pad', 'rhodes', 'piano', 'strings', 'vibes', 'marimba'], leads: ['keys', 'sax', 'marimba', 'pluck', 'bell'], bass: ['subbass'], comp: 'stab', line: 'afro' },
  lofi: { bpm: [72, 84], chords: ['keys', 'guitar', 'strings', 'rhodes', 'piano', 'nylon', 'vibes', 'organ'], leads: ['keys', 'bell', 'guitar', 'vibes', 'kalimba'], bass: ['bass', 'upright'], comp: 'held', line: 'hop' },
  funk: { bpm: [100, 112], chords: ['organ', 'keys', 'brass', 'clav', 'guitar', 'rhodes', 'piano', 'strings'], leads: ['brass', 'lead', 'guitar', 'sax'], bass: ['bass', 'slap'], comp: 'stab', line: 'funk' },
  garage: { bpm: [128, 134], chords: ['organ', 'pad', 'keys', 'rhodes', 'piano', 'strings', 'brass', 'clav'], leads: ['vox', 'pluck'], bass: ['subbass', 'bass'], comp: 'stab8', line: 'off8' },
  dnb: { bpm: [168, 176], chords: ['pad', 'strings', 'rhodes', 'keys', 'piano', 'choir'], leads: ['piano', 'pluck', 'bell', 'lead'], bass: ['subbass', 'bass', 'reese'], comp: 'held', line: 'long' },
  reggae: { bpm: [72, 84], chords: ['organ', 'guitar', 'keys', 'clav', 'piano', 'brass'], leads: ['keys', 'brass', 'guitar', 'harmonica'], bass: ['bass'], comp: 'skank', line: 'drop' },
  phonk: { bpm: [126, 138], chords: ['bell', 'pad', 'strings', 'keys', 'choir', 'organ', 'piano'], leads: ['bell', 'lead', 'vox', 'glass'], bass: ['subbass', 'bass808'], comp: 'held', line: 'long' },
  baile: { bpm: [126, 132], chords: ['pad', 'organ', 'keys', 'brass', 'strings', 'piano'], leads: ['vox', 'lead', 'pluck'], bass: ['subbass'], comp: 'stab8', line: 'off8' },
  techno: { bpm: [124, 132], chords: ['pad', 'organ', 'strings', 'keys', 'supersaw', 'clav'], leads: ['lead', 'pluck', 'bell'], bass: ['bass', 'subbass', 'acid'], comp: 'stab8', line: 'off8' },
  jazz: {
    bpm: [112, 150], chords: ['piano', 'rhodes', 'vibes', 'organ', 'guitar', 'nylon', 'harp'], leads: ['sax', 'vibes', 'piano', 'flute'], arps: ['vibes', 'piano'], bass: ['upright'], comp: 'charleston', line: 'walk',
    minor: 0.3, modes: { minor: ['harm', 'dorian'] }, progs: { major: [[1, 4, 0, 0], [1, 4, 0, 5], [0, 5, 1, 4], [2, 5, 1, 4]], minor: [[1, 4, 0, 0], [0, 3, 1, 4]] }, ext: 1, ninths: 0.6,
    kit: { ...ACOUSTIC, snare: ['brush'], tick: ['ride'] }, hats: [[['ride', [0, 4, 6, 8, 12, 14]], ['hat', [4, 12], 3]], [['ride', [0, 4, 8, 12], 3], ['hat', [4, 12], 3]], [['brush', E8, 3]]]
  },
  bossa: {
    bpm: [64, 76], chords: ['nylon', 'rhodes', 'piano', 'guitar', 'vibes', 'harp'], leads: ['flute', 'sax', 'vibes', 'nylon'], arps: ['nylon', 'vibes'], bass: ['upright', 'bass'], comp: 'bossa', line: 'bossa',
    minor: 0.35, modes: { minor: ['dorian'] }, progs: { major: [[1, 4, 0, 0], [0, 0, 1, 4], [0, 5, 1, 4], [3, 2, 1, 0]], minor: [[0, 3, 1, 4], [0, 5, 1, 4]] }, ext: 1, ninths: 0.5,
    kit: { ...ACOUSTIC, sub: ['kick', 'ride'], snare: ['rim', 'clave'], tick: ['shaker'] }, hats: [[['shaker', ALL16, 3], ['shaker', [0, 4, 8, 12]]], [['hat', E8, 3]], [['clave', [0, 3, 6, 10, 12], 3]]]
  },
  samba: {
    bpm: [96, 108], chords: ['nylon', 'guitar', 'brass', 'piano', 'accordion', 'banjo'], leads: ['flute', 'brass', 'steel', 'sax'], arps: ['nylon', 'pluck'], bass: ['bass', 'upright'], comp: 'montuno', line: 'samba',
    minor: 0.3, progs: { major: [[0, 5, 1, 4], [0, 3, 4, 0], [0, 1, 4, 0]] }, ext: 0.7,
    kit: { kick: 'kick', boom: 'dhol', sub: ['dhol', 'crash'], snare: ['timbale', 'rim'], tick: ['shaker', 'tamb'] }, hats: [[['shaker', ALL16, 3], ['shaker', [3, 7, 11, 15]]], [['tamb', [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], 3]], [['agogo', [0, 2, 5, 7, 10, 12]]]]
  },
  salsa: {
    bpm: [90, 102], chords: ['piano', 'brass', 'guitar', 'organ', 'vibes', 'clav'], leads: ['brass', 'sax', 'flute', 'piano'], arps: ['piano', 'vibes'], bass: ['upright', 'bass'], comp: 'montuno', line: 'tumbao',
    minor: 0.7, modes: { minor: ['harm'] }, progs: { minor: [[0, 3, 4, 0], [0, 4, 0, 4], [0, 3, 6, 4]], major: [[0, 3, 4, 3], [0, 4, 4, 0]] }, ext: 0.3,
    kit: { kick: 'kick', boom: 'conga', sub: ['kick', 'crash'], snare: ['clave'], tick: ['cowbell'] }, hats: [[['clave', [0, 3, 6, 10, 12]], ['cowbell', [0, 4, 8, 12], 3]], [['guiro', E8, 3], ['clave', [0, 3, 6, 10, 12], 3]], [['timbale', [0, 2, 3, 5, 6, 8, 10, 11, 13, 14], 3]]]
  },
  rock: {
    bpm: [108, 140], chords: ['distgtr', 'guitar', 'organ'], leads: ['distgtr', 'lead', 'organ', 'piano'], arps: ['guitar', 'piano'], bass: ['bass'], comp: 'power', line: 'rock8',
    minor: 0.5, modes: { major: ['mixo', 'major', 'major'] }, progs: { major: [[0, 4, 5, 3], [0, 3, 0, 4], [0, 6, 3, 0], [5, 3, 0, 4]], minor: [[0, 5, 6, 0], [0, 6, 5, 6], [0, 3, 5, 6]] }, ext: 0,
    kit: { ...ROCK, tick: ['hat', 'ride'] }, hats: [[['hat', E8], ['hat', OFF8, 3]], [['ride', E8, 3], ['ride', [0, 4, 8, 12]]], [['open', E8, 3]]]
  },
  punk: {
    bpm: [160, 190], chords: ['distgtr'], leads: ['distgtr', 'lead', 'supersaw'], arps: ['guitar'], bass: ['bass'], comp: 'power', line: 'rock8',
    minor: 0.25, progs: { major: [[0, 4, 5, 3], [0, 3, 4, 4], [5, 3, 0, 4], [0, 4, 3, 4]] }, ext: 0,
    kit: { ...ROCK, tick: ['hat'] }, hats: [[['hat', E8]], [['ride', E8, 3]], [['crash', [0], 3], ['open', E8, 3]]]
  },
  metal: {
    bpm: [92, 112], chords: ['distgtr'], leads: ['distgtr', 'strings', 'choir'], arps: ['distgtr', 'pizz'], bass: ['bass', 'reese'], comp: 'chug', line: 'gallop',
    minor: 1, modes: { minor: ['phryg', 'harm', 'minor'] }, progs: { minor: [[0, 1, 0, 6], [0, 5, 6, 0], [0, 0, 5, 6], [0, 6, 5, 1]] }, ext: 0,
    kit: { ...ROCK, tick: ['ride', 'hat'] }, hats: [[['hat', E8]], [['ride', [0, 4, 8, 12]], ['ride', OFF8, 3]], [['crash', [0, 8], 3]]]
  },
  citypop: {
    bpm: [100, 118], chords: ['rhodes', 'piano', 'strings', 'keys', 'guitar', 'brass', 'clav'], leads: ['sax', 'lead', 'brass', 'vibes', 'supersaw'], arps: ['rhodes', 'glass', 'pluck'], bass: ['slap', 'bass'], comp: 'stab', line: 'disco',
    minor: 0.35, modes: { minor: ['dorian'] }, progs: { major: [[3, 4, 2, 5], [3, 4, 0, 5], [1, 4, 0, 5], [5, 3, 4, 0]], minor: [[0, 3, 1, 4], [5, 3, 4, 0]] }, ext: 1, ninths: 0.4,
    kit: { kick: 'kick', boom: 'kick', sub: ['kick', 'crash'], snare: ['snare', 'clap'], tick: ['hat'] }, hats: [[['hat', ALL16, 3], ['hat', E8]], [['hat', E8], ['open', [14], 3]], [['tamb', [4, 12]], ['shaker', ALL16, 3]]]
  },
  // (V19, Jay 2026-10-30: "K-pop doesn't feel like pop, its notes too random". Now the pop loops (I–V–vi–IV, vi–IV–I–V, the
  // royal road IV–V–iii–vi) in major and minor, a pentatonic tune on a sung line's rhythms, plain triads, piano and voice first,
  // the arpeggio on piano only and no bed under the chords: a clean pop record, not every layer at once.)
  kpop: {
    bpm: [116, 128], chords: ['piano', 'supersaw', 'keys', 'guitar', 'strings', 'rhodes'], leads: ['vox', 'piano', 'supersaw', 'lead'], arps: ['piano'], bass: ['bass808', 'subbass', 'bass'], comp: 'stab8', line: 'off8',
    minor: 0.4, tune: 'penta', bare: true, progs: { major: [[0, 4, 5, 3], [5, 3, 0, 4], [3, 4, 2, 5], [0, 5, 3, 4], [3, 4, 0, 5]], minor: [[0, 5, 2, 6], [0, 5, 6, 4], [5, 6, 0, 0], [0, 3, 6, 2]] }, ext: 0.1,
    rhythms: [[0, 2, 4, 8], [0, 4, 6, 8, 12], [2, 4, 8, 10], [0, 3, 6, 8, 12], [0, 8, 10, 12], [0, 4, 8, 10, 12], [2, 6, 8, 12]]
  },
  synthwave: {
    bpm: [84, 110], chords: ['supersaw', 'pad', 'strings', 'keys', 'organ', 'choir'], leads: ['lead', 'chip', 'supersaw', 'sax'], arps: ['pluck', 'supersaw', 'chip'], arp16: true, bass: ['bass', 'acid'], comp: 'pulse', line: 'rock8',
    minor: 0.85, progs: { minor: [[0, 5, 6, 4], [0, 5, 2, 6], [0, 3, 5, 6], [5, 6, 0, 0]] }, ext: 0.2,
    kit: { kick: 'kick', boom: 'kick', sub: ['kick', 'crash'], snare: ['rsnare', 'clap'], tick: ['hat'] }, hats: [[['hat', OFF8]], [['hat', E8, 3], ['hat', OFF8]], [['open', OFF8, 3], ['tamb', [4, 12], 3]]]
  },
  disco: {
    bpm: [114, 124], chords: ['strings', 'clav', 'piano', 'guitar', 'rhodes', 'brass', 'organ'], leads: ['strings', 'brass', 'vox', 'piano'], arps: ['clav', 'guitar', 'strings'], bass: ['slap', 'bass'], comp: 'stab8', line: 'disco',
    minor: 0.5, modes: { minor: ['dorian'] }, progs: { minor: [[0, 3, 0, 3], [0, 5, 3, 4], [0, 3, 6, 4]], major: [[0, 3, 4, 3], [1, 4, 0, 5]] }, ext: 0.7,
    kit: { kick: 'kick', boom: 'kick', sub: ['kick', 'crash'], snare: ['snare', 'clap'], tick: ['hat'] }, hats: [[['open', OFF8], ['hat', [0, 4, 8, 12], 3]], [['hat', ALL16, 3], ['open', OFF8]], [['tamb', [4, 12]], ['shaker', E8, 3]]]
  },
  gospel: {
    bpm: [68, 84], chords: ['organ', 'piano', 'choir', 'rhodes', 'strings', 'brass'], leads: ['choir', 'piano', 'organ', 'vox'], arps: ['piano', 'organ'], bass: ['bass', 'upright'], comp: 'gospel', line: 'walk',
    minor: 0.25, progs: { major: [[3, 4, 2, 5], [0, 3, 4, 0], [0, 2, 3, 4], [5, 1, 4, 0]] }, ext: 1, ninths: 0.5,
    kit: { kick: 'kick', boom: 'kick', sub: ['kick', 'crash'], snare: ['rsnare', 'clap'], tick: ['hat', 'tamb'] }, hats: [[['hat', E8], ['tamb', [4, 12], 3]], [['ride', [0, 4, 6, 8, 12, 14], 3]], [['tamb', E8, 3]]]
  },
  neosoul: {
    bpm: [70, 90], chords: ['rhodes', 'keys', 'choir', 'piano', 'guitar', 'organ', 'vibes'], leads: ['vox', 'rhodes', 'sax', 'guitar', 'flute'], arps: ['rhodes', 'vibes', 'guitar'], bass: ['subbass', 'bass', 'upright'], comp: 'held', line: 'hop',
    minor: 0.75, modes: { minor: ['dorian', 'minor'] }, progs: { minor: [[0, 3, 0, 3], [0, 5, 3, 4], [3, 2, 1, 0]], major: [[3, 2, 1, 0], [1, 4, 0, 5], [3, 4, 2, 5]] }, ext: 1, ninths: 0.7, swing: 0.25,
    kit: { kick: 'kick', boom: 'kick', sub: ['sub'], snare: ['snare', 'rim'], tick: ['hat', 'shaker'] }
  },
  ballad: {
    bpm: [62, 76], chords: ['piano', 'strings', 'harp', 'nylon', 'rhodes', 'pad', 'guitar'], leads: ['piano', 'strings', 'flute', 'vox'], arps: ['piano', 'harp', 'musicbox'], bass: ['bass', 'upright'], comp: 'pulse', line: 'whole',
    minor: 0.3, progs: { major: [[0, 4, 5, 3], [0, 5, 3, 4], [3, 4, 0, 0], [0, 4, 5, 2]] }, ext: 0.4,
    kit: { ...ACOUSTIC, snare: ['rim', 'snare'], tick: ['hat', 'shaker'] }, hats: [[['hat', [0, 4, 8, 12]]], [['hat', E8, 3]], [['shaker', E8, 3]]]
  },
  ambient: {
    bpm: [60, 78], chords: ['pad', 'choir', 'strings', 'glass', 'harp', 'rhodes', 'vibes'], leads: ['glass', 'kalimba', 'musicbox', 'flute', 'vibes'], arps: ['kalimba', 'glass', 'harp', 'musicbox'], bass: ['subbass'], comp: 'held', line: 'whole',
    minor: 0.5, modes: { major: ['major', 'mixo'], minor: ['dorian'] }, progs: { major: [[0, 3, 0, 3], [0, 5, 3, 0], [3, 0, 3, 0]], minor: [[0, 5, 0, 5], [0, 3, 0, 6]] }, ext: 0.8, ninths: 0.6,
    rhythms: [[0, 6, 10], [0, 8], [2, 8, 12], [0, 4, 10]],
    kit: { ...ACOUSTIC, sub: ['kick', 'gong'], snare: ['rim', 'snap'], tick: ['shaker'] }, hats: [[['shaker', [4, 12], 3]], [['shaker', OFF8, 3]], [['tamb', [4], 3]]]
  },
  cinematic: {
    bpm: [70, 92], chords: ['strings', 'choir', 'brass', 'piano', 'harp', 'pad'], leads: ['strings', 'brass', 'choir', 'piano', 'flute'], arps: ['pizz', 'harp', 'piano', 'strings'], arp16: true, bass: ['bass', 'subbass'], comp: 'pulse', line: 'whole',
    minor: 0.9, modes: { minor: ['harm', 'minor'] }, progs: { minor: [[0, 5, 2, 6], [0, 5, 3, 4], [0, 3, 5, 4], [0, 6, 5, 4]] }, ext: 0,
    kit: { kick: 'kick', boom: 'dhol', sub: ['dhol', 'gong'], snare: ['rsnare'], tick: ['shaker'] }, hats: [[['shaker', ALL16, 3]], [['tom', [0, 3, 6, 8, 11, 14]]], [['timbale', [0, 3, 6, 10, 12], 3]]]
  },
  chiptune: {
    bpm: [128, 160], chords: ['chip'], leads: ['chip'], arps: ['chip'], arp16: true, bass: ['tri'], comp: 'stab8', line: 'chip',
    minor: 0.45, progs: { major: [[0, 5, 3, 4], [0, 4, 5, 3], [3, 4, 0, 0]], minor: [[0, 5, 6, 0], [0, 6, 5, 6]] }, ext: 0,
    kit: { kick: 'chipk', boom: 'chipk', sub: ['chipk', 'chipn'], snare: ['chipn'], tick: ['chiph'] }, hats: [[['chiph', E8]], [['chiph', ALL16, 3], ['chiph', [0, 4, 8, 12]]], [['chipn', OFF8, 3]]]
  },
  kizomba: {
    bpm: [84, 96], chords: ['pad', 'rhodes', 'guitar', 'nylon', 'keys', 'piano'], leads: ['sax', 'guitar', 'pluck', 'vox'], arps: ['guitar', 'nylon'], bass: ['subbass', 'bass808'], comp: 'stab', line: 'kizomba',
    minor: 0.75, progs: { minor: [[0, 5, 2, 6], [0, 3, 5, 4], [0, 5, 3, 4]] }, ext: 0.5,
    kit: { kick: 'kick', boom: 'kick', sub: ['sub'], snare: ['snare', 'clap'], tick: ['rim', 'shaker'] }, hats: [[['shaker', E8], ['rim', [2, 3, 10, 11], 3]], [['shaker', ALL16, 3]], [['open', [6, 14], 3]]]
  },
  highlife: {
    bpm: [108, 124], chords: ['guitar', 'organ', 'rhodes', 'piano', 'brass', 'marimba', 'nylon'], leads: ['guitar', 'brass', 'sax', 'marimba'], arps: ['guitar', 'nylon', 'marimba'], bass: ['bass'], comp: 'stab', line: 'afro',
    minor: 0.2, progs: { major: [[0, 3, 4, 0], [0, 4, 3, 4], [0, 3, 0, 4], [0, 5, 3, 4]] }, ext: 0.2,
    kit: { kick: 'kick', boom: 'conga', sub: ['kick', 'crash'], snare: ['rim', 'snare'], tick: ['agogo', 'cowbell', 'shaker'] }, hats: [[['agogo', [0, 2, 5, 7, 10, 13, 15]]], [['shaker', ALL16, 3]], [['conga', [6, 7, 14], 3]]]
  },
  cumbia: {
    bpm: [88, 100], chords: ['accordion', 'guitar', 'organ', 'piano', 'brass', 'nylon'], leads: ['accordion', 'flute', 'brass', 'sax'], arps: ['guitar', 'accordion'], bass: ['bass'], comp: 'stab8', line: 'cumbia',
    minor: 0.55, modes: { minor: ['harm'] }, progs: { minor: [[0, 3, 4, 0], [0, 4, 4, 0], [0, 6, 5, 4]], major: [[0, 4, 4, 0], [0, 3, 4, 0], [0, 3, 4, 4]] }, ext: 0,
    kit: { kick: 'kick', boom: 'conga', sub: ['kick', 'crash'], snare: ['conga'], tick: ['guiro'] }, hats: [[['guiro', [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15]]], [['shaker', E8, 3]], [['conga', [6, 14]], ['open', [2, 10], 3]]]
  },
  bhangra: {
    bpm: [92, 106], chords: ['accordion', 'pad', 'strings', 'guitar', 'organ', 'keys'], leads: ['sitar', 'flute', 'vox', 'lead'], arps: ['sitar', 'pluck'], bass: ['bass', 'subbass'], comp: 'stab', line: 'bhangra',
    minor: 0.3, modes: { major: ['mixo'], minor: ['dorian'] }, progs: { major: [[0, 6, 0, 6], [0, 6, 3, 0], [0, 0, 6, 4]], minor: [[0, 6, 5, 6], [0, 3, 6, 0]] }, ext: 0,
    kit: { kick: 'dhol', boom: 'dhol', sub: ['dhol', 'tamb'], snare: ['clap', 'tabla'], tick: ['tamb'] }, hats: [[['tamb', E8]], [['tabla', [0, 3, 6, 8, 11, 14], 3], ['tamb', [4, 12]]], [['shaker', ALL16, 3]]]
  },
  dubstep: {
    bpm: [138, 142], chords: ['pad', 'supersaw', 'choir', 'strings', 'keys', 'organ'], leads: ['lead', 'supersaw', 'bell', 'vox'], arps: ['pluck', 'bell'], bass: ['reese', 'acid', 'subbass'], comp: 'held', line: 'wobble',
    minor: 0.95, modes: { minor: ['phryg', 'minor'] }, progs: { minor: [[0, 0, 5, 6], [0, 1, 0, 1], [0, 5, 0, 6], [0, 3, 1, 0]] }, ext: 0,
    kit: { kick: 'kick', boom: 'kick', sub: ['sub'], snare: ['rsnare', 'snare'], tick: ['hat'] }
  },
  footwork: {
    bpm: [156, 164], chords: ['pad', 'rhodes', 'vox', 'piano', 'keys', 'strings', 'choir'], leads: ['vox', 'pluck', 'piano'], arps: ['pluck', 'rhodes'], bass: ['bass808', 'subbass'], comp: 'stab', line: 'long', minor: 0.7, ext: 0.4
  },
  jungle: {
    bpm: [160, 174], chords: ['pad', 'strings', 'rhodes', 'keys', 'piano', 'choir', 'organ'], leads: ['pluck', 'bell', 'vox', 'piano'], arps: ['pluck', 'rhodes', 'glass'], bass: ['reese', 'subbass'], comp: 'held', line: 'long',
    minor: 0.8, modes: { minor: ['dorian', 'minor'] }, ext: 0.5,
    kit: { kick: 'kick', boom: 'kick', sub: ['sub'], snare: ['rsnare', 'snare'], tick: ['hat', 'ride'] }, hats: [[['hat', E8]], [['ride', E8, 3]], [['shaker', ALL16, 3], ['open', [14], 3]]]
  },
  trance: {
    bpm: [134, 142], chords: ['supersaw', 'pad', 'piano', 'strings', 'keys'], leads: ['supersaw', 'pluck', 'lead'], arps: ['pluck', 'supersaw'], arp16: true, bass: ['bass', 'acid'], comp: 'gate16', line: 'roll16',
    minor: 0.85, progs: { minor: [[0, 5, 2, 6], [0, 3, 5, 6], [5, 6, 0, 0], [0, 5, 3, 6]] }, ext: 0,
    kit: { kick: 'kick', boom: 'kick', sub: ['sub'], snare: ['clap'], tick: ['hat'] }
  },
  hardstyle: {
    bpm: [148, 156], chords: ['supersaw', 'pad', 'choir', 'strings', 'piano'], leads: ['supersaw', 'lead'], arps: ['supersaw', 'pluck'], bass: ['subbass'], comp: 'stab8', line: 'off8',
    minor: 0.9, modes: { minor: ['harm', 'minor'] }, ext: 0, mix: { drums: -10, hats: -5, bass: -4, pump: 0.2 },
    kit: { kick: 'hardkick', boom: 'hardkick', sub: ['sub'], snare: ['clap'], tick: ['hat'] }, hats: [[['open', OFF8]], [['hat', ALL16, 3]], [['crash', [0], 3], ['open', OFF8, 3]]]
  },
  chinese: {
    bpm: [70, 92], chords: ['piano', 'strings', 'guzheng', 'pad', 'harp'], leads: ['erhu', 'flute', 'guzheng', 'piano'], arps: ['guzheng', 'harp', 'piano'], bass: ['bass', 'subbass'], comp: 'pulse', line: 'long',
    minor: 0.3, tune: 'penta', mix: { keys: 5, bass: 3, drums: -3 }, progs: { major: [[3, 4, 2, 5], [0, 4, 5, 2], [5, 3, 4, 0], [0, 4, 5, 3]], minor: [[0, 5, 6, 2], [0, 5, 3, 4]] }, ext: 0.2,
    kit: { kick: 'kick', boom: 'tom', sub: ['kick', 'gong'], snare: ['snare', 'rim'], tick: ['perc', 'hat'] }, hats: [[['hat', [0, 4, 8, 12]], ['perc', [14], 3]], [['hat', E8, 3]], [['shaker', E8, 3], ['perc', [6], 3]]]
  },
  blues: {
    bpm: [68, 96], chords: ['organ', 'piano', 'guitar', 'rhodes', 'clav'], leads: ['harmonica', 'guitar', 'sax', 'organ'], arps: ['piano', 'guitar'], bass: ['bass', 'upright'], comp: 'charleston', line: 'walk',
    minor: 0.15, modes: { major: ['mixo'], minor: ['dorian'] }, tune: 'blues', progs: { major: [[0, 3, 0, 0], [0, 3, 0, 4], [3, 3, 0, 0], [0, 3, 4, 3]], minor: [[0, 3, 0, 4], [0, 3, 0, 0]] }, ext: 1,
    kit: { ...ACOUSTIC, snare: ['rsnare', 'snare'], tick: ['hat', 'ride'] }, hats: [[['hat', E8]], [['ride', [0, 4, 6, 8, 12, 14]]], [['hat', [4, 12], 3], ['ride', E8, 3]]]
  },
  country: {
    bpm: [96, 124], chords: ['guitar', 'nylon', 'piano', 'banjo', 'organ'], leads: ['banjo', 'harmonica', 'guitar'], arps: ['banjo', 'guitar'], bass: ['bass', 'upright'], comp: 'strum', line: 'boomchick',
    minor: 0.15, progs: { major: [[0, 3, 4, 0], [0, 0, 3, 4], [0, 4, 3, 0], [0, 3, 0, 4]] }, ext: 0,
    kit: { kick: 'kick', boom: 'kick', sub: ['kick', 'crash'], snare: ['brush', 'snare', 'rim'], tick: ['hat', 'tamb'] }, hats: [[['hat', E8]], [['tamb', [4, 12]], ['hat', E8, 3]], [['shaker', ALL16, 3]]]
  }
};
// (V19, Jay 2026-10-30: "you've found why the music is bad, now fix it". The pattern: a groove left to the generic
// choices sounded like every other, and its notes random. The first twenty grooves had no chord loops, no scale for their
// tunes, no rhythms and no minor/major lean of their own: each now has its kind of music's (degrees: 0 the home chord).
// `tune`: the notes a tune keeps to (penta, blues); `rhythms`: a bar's notes, as the music phrases them.)
const POP = { major: [[0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4], [3, 4, 0, 0]], minor: [[0, 5, 2, 6], [0, 5, 6, 4], [5, 6, 0, 0], [0, 3, 6, 2]] };
const DARK = { major: [[0, 3, 0, 4], [0, 5, 3, 4]], minor: [[0, 5, 0, 5], [0, 6, 5, 6], [0, 3, 0, 6], [0, 5, 3, 4], [0, 0, 5, 5]] };
const SOUL = { major: [[3, 2, 1, 0], [1, 4, 0, 5], [0, 3, 1, 4], [3, 4, 2, 5]], minor: [[0, 3, 6, 2], [3, 4, 0, 0], [0, 3, 0, 3], [5, 4, 0, 0]] };
const CLUB = { major: [[0, 3, 0, 3], [0, 4, 5, 3], [1, 4, 0, 0], [5, 3, 0, 4]], minor: [[0, 5, 6, 4], [0, 3, 0, 3], [0, 5, 3, 4], [0, 6, 5, 6]] };
const SUNG = [[0, 2, 4, 8], [0, 4, 6, 8, 12], [2, 4, 8, 10], [0, 3, 6, 8, 12], [0, 8, 10, 12], [2, 6, 8, 12]];
const LAID = [[0, 6, 8], [2, 8, 10], [0, 3, 8, 12], [4, 8, 10, 14], [0, 6, 10], [0, 8]];
const ROLL = [[0, 3, 6, 8, 12], [0, 4, 6, 10], [2, 6, 8, 14], [0, 3, 6, 10, 12], [0, 6, 8, 12, 14]];
const OFFB = [[2, 6, 10, 14], [0, 6, 8, 14], [2, 8, 10], [0, 3, 6, 10, 12], [2, 4, 8, 12]];
const AFRO = [[0, 3, 6, 10, 12], [2, 6, 8, 12], [0, 4, 6, 10], [3, 6, 10, 14], [0, 3, 8, 11]];
const GRAMMAR = {
  hiphop: { minor: 0.7, progs: { major: [[0, 3, 0, 3], [3, 4, 0, 0], [0, 5, 3, 4]], minor: [[0, 0, 5, 5], [0, 3, 0, 3], [0, 5, 2, 6], [0, 6, 5, 6]] }, tune: 'penta', rhythms: LAID, ext: 0.6 },
  boombap: { minor: 0.75, progs: { major: [[0, 3, 0, 3], [3, 4, 0, 0]], minor: [[0, 0, 5, 5], [0, 3, 0, 3], [0, 6, 5, 6], [0, 5, 0, 5]] }, tune: 'penta', rhythms: LAID, ext: 0.6 },
  lofi: { minor: 0.45, progs: SOUL, tune: 'penta', rhythms: [[0, 8], [0, 6, 10], [2, 8, 12], [0, 4, 10], [4, 12], [0, 3, 8]], ext: 1, ninths: 0.5 },
  trap: { minor: 0.95, progs: DARK, tune: 'penta', rhythms: ROLL, ext: 0 },
  drill: { minor: 1, progs: DARK, tune: 'penta', rhythms: ROLL, ext: 0 },
  phonk: { minor: 1, progs: { major: DARK.major, minor: [[0, 0, 5, 5], [0, 5, 6, 0], [0, 5, 0, 5]] }, tune: 'penta', rhythms: ROLL, ext: 0 },
  half: { minor: 0.85, progs: DARK, tune: 'penta', rhythms: LAID, ext: 0.3 },
  house: { minor: 0.5, progs: CLUB, tune: 'penta', rhythms: OFFB, ext: 0.8 },
  four: { minor: 0.5, progs: CLUB, tune: 'penta', rhythms: OFFB, ext: 0.6 },
  garage: { minor: 0.6, progs: { major: CLUB.major, minor: [[0, 5, 3, 4], [0, 3, 6, 5], [0, 5, 6, 4]] }, tune: 'penta', rhythms: OFFB, ext: 0.9 },
  jersey: { minor: 0.8, progs: { major: POP.major, minor: [[0, 5, 2, 6], [0, 6, 5, 6]] }, tune: 'penta', rhythms: ROLL, ext: 0 },
  techno: { minor: 0.85, progs: { major: [[0, 0, 3, 3], [0, 3, 0, 3]], minor: [[0, 0, 5, 5], [0, 6, 0, 6], [0, 0, 0, 5]] }, tune: 'penta', rhythms: OFFB, ext: 0 },
  broken: { minor: 0.5, progs: SOUL, tune: 'penta', rhythms: OFFB, ext: 1, ninths: 0.4 },
  dnb: { minor: 0.7, progs: { major: POP.major, minor: [[0, 5, 3, 4], [0, 3, 5, 6], [0, 5, 6, 4]] }, tune: 'penta', rhythms: SUNG, ext: 0.8 },
  afro: { minor: 0.35, progs: { major: [[0, 3, 4, 3], [0, 5, 3, 4], [3, 4, 0, 0], [1, 4, 0, 0]], minor: [[0, 3, 6, 6], [0, 5, 3, 4], [0, 3, 0, 3]] }, tune: 'penta', rhythms: AFRO, ext: 0.4 },
  amapiano: { minor: 0.5, progs: { major: [[1, 4, 0, 5], [0, 3, 1, 4], [3, 4, 2, 5]], minor: [[0, 3, 6, 2], [0, 5, 3, 4], [3, 4, 0, 0]] }, tune: 'penta', rhythms: AFRO, ext: 0.9, ninths: 0.5 },
  dembow: { minor: 0.8, progs: { major: POP.major, minor: [[0, 5, 2, 6], [0, 6, 5, 6], [0, 3, 6, 2]] }, tune: 'penta', rhythms: AFRO, ext: 0.1 },
  baile: { minor: 0.8, progs: { major: POP.major, minor: [[0, 5, 2, 6], [0, 6, 5, 6], [0, 0, 5, 5]] }, tune: 'penta', rhythms: ROLL, ext: 0 },
  reggae: { minor: 0.4, progs: { major: [[0, 3, 0, 4], [0, 3, 4, 3], [0, 4, 5, 3]], minor: [[0, 3, 0, 3], [0, 6, 0, 6], [0, 3, 6, 6]] }, tune: 'penta', rhythms: LAID, ext: 0 },
  funk: { minor: 0.5, modes: { major: ['mixo'], minor: ['dorian'] }, progs: { major: [[0, 0, 3, 3], [0, 0, 0, 3], [0, 3, 0, 3]], minor: [[0, 0, 3, 3], [0, 3, 0, 3], [0, 0, 0, 3]] }, tune: 'blues', rhythms: [[0, 3, 6, 10], [2, 3, 6, 10, 12], [0, 6, 8, 11, 14], [0, 3, 8, 10]], ext: 1 },
  // (And the newer grooves whose tunes were free over the whole scale, where their music keeps to five notes.)
  rock: { tune: 'penta' }, punk: { tune: 'penta' }, country: { tune: 'penta' }, highlife: { tune: 'penta' }, cumbia: { tune: 'penta' },
  kizomba: { tune: 'penta' }, synthwave: { tune: 'penta' }, dubstep: { tune: 'penta' }, gospel: { tune: 'penta' }, disco: { tune: 'penta' }, citypop: { rhythms: SUNG }
};
for (const [st, g] of Object.entries(GRAMMAR)) Object.assign(BAND[st], g);
export const BAND_STYLES = Object.keys(BAND);
// Four chords, one a bar, as the scale's degrees (0 the home chord).
const PROGS = {
  minor: [[0, 5, 2, 6], [0, 3, 5, 4], [0, 6, 5, 6], [0, 3, 0, 4], [0, 5, 3, 4], [0, 2, 6, 3], [3, 4, 0, 0]],
  major: [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 3], [5, 3, 0, 4], [0, 3, 5, 4], [0, 1, 3, 4], [3, 0, 4, 5]]
};
// More four-chord loops for a hook of its own (the verse keeps PROGS and a groove's own).
const EXTRA = {
  minor: [[0, 3, 5, 4], [0, 6, 5, 4], [0, 3, 6, 2], [0, 5, 6, 0], [5, 6, 0, 0], [0, 2, 6, 5], [0, 4, 5, 3], [0, 5, 3, 6], [2, 6, 3, 0], [0, 6, 3, 4]],
  major: [[0, 4, 5, 2], [0, 2, 3, 4], [1, 4, 0, 5], [0, 3, 1, 4], [0, 5, 1, 4], [0, 3, 0, 4], [5, 4, 3, 4], [0, 4, 3, 4], [3, 5, 0, 4], [0, 2, 5, 4], [5, 3, 4, 0], [3, 2, 5, 4]]
};
// A loop and its turns are one family (I-V-vi-IV is vi-IV-I-V round again).
export const progFamily = p => {
  let best = null;
  for (let i = 0; i < p.length; i++) {
    const r = [...p.slice(i), ...p.slice(0, i)].join('');
    if (best === null || r < best) best = r;
  }
  return best;
};
// How the chords are played in a bar: [16th, length] pairs.
const COMP = {
  held: [[[0, 16]], [[0, 8], [8, 8]]],
  stab: [[[0, 3], [6, 3], [10, 4]], [[0, 2], [3, 2], [8, 3], [14, 2]]],
  stab8: [[[2, 2], [6, 2], [10, 2], [14, 2]], [[0, 3], [4, 3], [8, 3], [12, 3]]],
  skank: [[[4, 2], [12, 2]], [[4, 1], [6, 1], [12, 1], [14, 1]]],
  charleston: [[[0, 3], [6, 2]], [[2, 2], [6, 2], [12, 3]]],
  bossa: [[[0, 2], [3, 2], [6, 2], [10, 2], [12, 2]], [[0, 2], [3, 3], [8, 2], [10, 2], [14, 2]]],
  montuno: [[[0, 2], [3, 2], [6, 2], [8, 2], [11, 2], [14, 2]], [[2, 2], [4, 2], [7, 2], [10, 2], [12, 2], [15, 1]]],
  power: [[[0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 2], [14, 2]], [[0, 3], [3, 3], [6, 2], [8, 3], [11, 3], [14, 2]]],
  chug: [[[0, 1], [1, 1], [2, 1], [4, 2], [6, 1], [7, 1], [8, 1], [10, 2], [12, 1], [13, 1], [14, 2]], [[0, 1], [1, 1], [3, 1], [4, 1], [6, 2], [8, 1], [9, 1], [11, 1], [12, 1], [14, 2]]],
  pulse: [[[0, 4], [4, 4], [8, 4], [12, 4]], [[0, 8], [8, 8]]],
  gate16: [ALL16.map(s => [s, 1]), [[0, 1], [2, 1], [3, 1], [4, 1], [6, 1], [8, 1], [10, 1], [11, 1], [12, 1], [14, 1]]],
  strum: [[[0, 4], [6, 2], [8, 4], [14, 2]], [[0, 2], [4, 2], [6, 2], [10, 2], [12, 2], [14, 2]]],
  gospel: [[[0, 6], [6, 2], [8, 6], [14, 2]], [[0, 3], [3, 1], [4, 4], [10, 2], [12, 4]]]
};
// The bass's rhythm in a bar: [16th, length, the scale step above the chord's root (0 the root, 4 the fifth, 7 the octave)].
const LINES = {
  off8: [[[2, 2, 0], [6, 2, 0], [10, 2, 0], [14, 2, 0]], [[0, 2, 0], [2, 2, 7], [6, 2, 0], [10, 2, 0], [14, 2, 4]]],
  hop: [[[0, 5, 0], [7, 3, 0], [10, 5, 0]], [[0, 3, 0], [3, 4, 0], [10, 2, 4], [12, 4, 0]]],
  long: [[[0, 10, 0], [10, 6, 0]], [[0, 6, 0], [6, 4, 0], [11, 5, 4]]],
  dembow: [[[0, 3, 0], [3, 3, 0], [8, 3, 0], [11, 3, 4]], [[0, 6, 0], [6, 2, 0], [8, 6, 0]]],
  afro: [[[0, 3, 0], [3, 3, 0], [6, 4, 4], [12, 4, 0]], [[0, 4, 0], [6, 2, 0], [10, 2, 4], [12, 3, 0]]],
  funk: [[[0, 2, 0], [3, 1, 7], [6, 2, 0], [7, 1, 0], [10, 2, 4], [14, 2, 7]], [[0, 3, 0], [4, 1, 7], [6, 2, 0], [10, 1, 0], [11, 2, 4], [14, 1, 7]]],
  drop: [[[0, 3, 0], [6, 2, 4], [8, 4, 0], [14, 2, 7]], [[0, 4, 0], [8, 2, 0], [10, 2, 4], [12, 4, 0]]],
  walk: [[[0, 4, 0], [4, 4, 2], [8, 4, 4], [12, 4, 5]], [[0, 4, 0], [4, 4, 4], [8, 4, 6], [12, 4, 7]]],
  bossa: [[[0, 6, 0], [6, 2, 4], [8, 6, 4], [14, 2, 0]], [[0, 6, 0], [6, 2, 0], [8, 6, 4], [14, 2, 4]]],
  tumbao: [[[0, 6, 0], [6, 6, 0], [12, 4, 4]], [[0, 2, 0], [6, 6, 4], [12, 4, 0]]],
  rock8: [E8.map(s => [s, 2, 0]), [[0, 2, 0], [2, 2, 0], [4, 2, 0], [6, 2, 0], [8, 2, 0], [10, 2, 0], [12, 2, 4], [14, 2, 7]]],
  gallop: [[0, 4, 8, 12].flatMap(s => [[s, 1, 0], [s + 1, 1, 0], [s + 2, 2, 0]]), E8.map(s => [s, 2, 0])],
  disco: [E8.map((s, k) => [s, 2, k % 2 ? 7 : 0]), [[0, 1, 0], [2, 2, 7], [4, 1, 0], [6, 2, 7], [8, 1, 0], [10, 2, 7], [12, 1, 0], [14, 2, 4]]],
  boomchick: [[[0, 4, 0], [8, 4, 4]], [[0, 4, 0], [4, 4, 4], [8, 4, 0], [12, 4, 4]]],
  whole: [[[0, 16, 0]], [[0, 8, 0], [8, 8, 4]]],
  roll16: [[1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15].map(s => [s, 1, 0]), [[2, 2, 0], [6, 2, 0], [10, 2, 0], [14, 2, 0]]],
  cumbia: [[[0, 4, 0], [6, 2, 4], [8, 4, 4], [14, 2, 0]], [[0, 4, 0], [4, 4, 4], [8, 4, 0], [12, 2, 4], [14, 2, 4]]],
  kizomba: [[[0, 3, 0], [3, 3, 0], [6, 2, 4], [8, 6, 0], [14, 2, 4]], [[0, 6, 0], [6, 2, 0], [8, 3, 4], [11, 5, 0]]],
  bhangra: [[[0, 3, 0], [3, 3, 0], [6, 2, 7], [8, 3, 0], [11, 3, 0], [14, 2, 4]], [[0, 2, 0], [3, 2, 0], [6, 2, 4], [8, 2, 0], [11, 2, 0], [14, 2, 7]]],
  wobble: [[[0, 6, 0], [6, 2, 0], [8, 8, 0]], [[0, 3, 0], [3, 3, 7], [8, 8, 0]]],
  chip: [[[0, 2, 0], [2, 2, 7], [4, 2, 0], [6, 2, 7], [8, 2, 0], [10, 2, 7], [12, 2, 4], [14, 2, 7]], [[0, 2, 0], [4, 2, 0], [6, 2, 7], [8, 2, 0], [12, 2, 4], [14, 2, 4]]],
  samba: [[[0, 3, 0], [3, 1, 0], [4, 4, 4], [8, 3, 0], [11, 1, 0], [12, 4, 4]], [[0, 4, 0], [6, 2, 4], [8, 4, 0], [14, 2, 4]]]
};
// A melody's rhythm in a bar: the 16ths its notes start on.
const RHYTHMS = [[0, 3, 6, 8, 10, 12], [0, 2, 6, 8, 11, 14], [0, 4, 6, 10, 12], [0, 3, 4, 8, 11, 12, 14], [0, 6, 8, 14], [2, 4, 8, 10, 14], [0, 3, 6, 10]];
const CHILL7 = new Set(['hiphop', 'lofi', 'boombap', 'half', 'funk', 'garage', 'house', 'amapiano']);
// The chord instruments that sustain a held chord by themselves; the plucked and struck ones get a soft pad under, so a long chord never dies away.
const HOLDS = new Set(['pad', 'strings', 'organ', 'choir', 'supersaw', 'accordion', 'brass']);
// The instruments' octaves (their lowest C).
const LOW = {
  keys: 55, pluck: 60, lead: 60, pad: 55, bell: 67, organ: 55, strings: 55, brass: 55, guitar: 52, vox: 60, bass: 36, subbass: 28,
  piano: 55, rhodes: 55, clav: 55, vibes: 60, marimba: 60, kalimba: 60, musicbox: 67, glass: 67, steel: 60, harp: 55, nylon: 52, banjo: 55, guzheng: 60, sitar: 55,
  pizz: 55, erhu: 60, sax: 55, flute: 60, harmonica: 60, accordion: 55, choir: 55, supersaw: 55, chip: 67, tri: 36, bass808: 28, upright: 31, acid: 36, reese: 31, distgtr: 47, slap: 33
};
// The scales a key is played in: its 7 steps from the tonic.
const MODES = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11], phryg: [0, 1, 3, 5, 7, 8, 10] };
// The notes a tune keeps to (the pentatonic's five, the blues' six), from the tonic.
const TUNES = { penta: { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10] }, blues: { major: [0, 3, 5, 6, 7, 10], minor: [0, 3, 5, 6, 7, 10] } };

// (V19, Jay 2026-10-30: "they love high instruments; every one has the same chance, so all sound electronic". Measured: the
// main tune on a bell, celesta, kalimba or synth in 41% of songs, a synth pad under 47%. Now each groove's own first-listed
// sounds are drawn most (3, 2, then 1), and a chime or synth that isn't the groove's first a quarter as often (half in club,
// retro, breaks and trap), and the synth pad so even when it is first: a soft bed, not the chords to lead a song on.)
const CHIMES = new Set(['bell', 'glass', 'musicbox', 'kalimba', 'pluck', 'lead', 'supersaw', 'chip', 'steel']);
const ELECTRONIC = new Set(['club', 'retro', 'breaks', 'trap']);
// One of `xs` by those weights, on one draw of R (so every later draw is where it was).
// (`weigh`: weights of its own, in place of the order's and the chimes'.)
function sound(R, xs, style, weigh = null) {
  const w = xs.map((x, i) => (weigh ? weigh(x) : (i === 0 ? 3 : i === 1 ? 2 : 1) * ((CHIMES.has(x) && i > 0) || x === 'pad' ? (ELECTRONIC.has(SOUND[style]) ? 0.5 : 0.25) : 1)));
  let r = R.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < xs.length; i++) if ((r -= w[i]) < 0) return xs[i];
  return xs.at(-1);
}
// What a song is made from: { seed, mood, style }. The style, its tempo, the
// key and everything else from the seed (the page rotates the style so two
// in a row differ, and may name it).
// A song as it is made when its groove is passed on (the game's songs, the
// day's challenge drawn with none): the groove drawn from the seed, then the
// spec for that groove. (radioSpec with no groove draws it first, and its
// tempo and key in another order: 今日挑戰 said 71 BPM and played 76.)
export const playedSpec = (seed, mood = 'all', style = null) => radioSpec(seed, mood, style || radioSpec(seed, mood).style);
export function radioSpec(seed, mood = 'all', style = null) {
  const R = makeRng(seed ^ 0x2545f491);
  const styles = moodStyles(mood);
  const st = style && styles.includes(style) ? style : R.choice(styles);
  const band = BAND[st];
  let c1;
  const minor = R.random() < (band.minor ?? { chill: 0.6, hype: 0.85, groove: 0.5, classic: 0.6 }[mood] ?? 0.65);
  const sp = {
    seed, mood, style: st,
    bpm: R.int(band.bpm[0], band.bpm[1]),
    key: { tonic: R.int(0, 11), minor },
    prog: R.choice(PROGS[minor ? 'minor' : 'major']),
    chords: (c1 = sound(R, band.chords, st)), chords2: sound(R, band.chords.length > 1 ? band.chords.filter(x => x !== c1) : band.chords, st), lead: sound(R, band.leads, st), lead2: R.choice(['pluck', 'bell', 'keys', 'guitar'].filter(x => x !== band.chords[0])), bass: R.choice(band.bass),
    snare: R.choice(['snare', 'clap', 'both']), tick: R.choice(['hat', 'shaker', 'rim']),
    sevenths: CHILL7.has(st) && R.random() < 0.7,
    seconds: R.uniform(60, 150)
  };
  // (The newer grooves' own choices, drawn after, so the first twenty's songs are as they were.)
  const mode = band.modes?.[minor ? 'minor' : 'major'];
  if (mode) sp.mode = R.choice(mode);
  const progs = band.progs?.[minor ? 'minor' : 'major'];
  if (progs) sp.prog = R.choice(progs);
  if (band.arps) sp.lead2 = sound(R, band.arps, st);
  if (band.ext != null) sp.sevenths = R.random() < band.ext;
  if (band.ninths && sp.sevenths) sp.ninths = R.random() < band.ninths;
  if (band.kit) sp.kit = { kick: band.kit.kick || 'kick', boom: band.kit.boom || 'sub', sub: band.kit.sub || ['sub'], snare: R.choice(band.kit.snare || ['snare', 'clap']), tick: R.choice(band.kit.tick || ['hat']) };
  if (sp.kit) Object.assign(sp, { snare: sp.kit.snare, tick: sp.kit.tick });
  if (band.tune) sp.tune = band.tune;
  if (SHUFFLE[st]) sp.shuffle = SHUFFLE[st];
  if (band.swing) sp.swing = band.swing;
  // (The variety's own choices, drawn after, from a stream of their own: the draws above are as they were, so a jam set stays itself.)
  // A hook of its own: another loop of chords (a family other than the verse's) and another lead; the last hook maybe lifted a step or two; the hats three of six; the drums' touches.
  const Q = makeRng(seed ^ 0x3c6ef372);
  const mode2 = minor ? 'minor' : 'major';
  const own = band.progs?.[mode2];
  const pool = (own && new Set(own.map(progFamily)).size > 1 ? own : [...PROGS[mode2], ...EXTRA[mode2]]).filter(x => progFamily(x) !== progFamily(sp.prog));
  sp.progB = pool.length && Q.random() < 0.85 ? Q.choice(pool) : null;
  const others = band.leads.filter(x => x !== sp.lead);
  sp.leadB = others.length && Q.random() < 0.85 ? sound(Q, others, st) : sp.lead;
  sp.lift = Q.random() < 0.6 ? Q.choice([2, 2, 1, 3, 5]) : 0;
  sp.hatsPick = Q.sample(HATS.length, 3).sort((a, b) => a - b);
  sp.dress = dressOf(Q);
  // The bridge's own (a third loop of chords, another lead, other chords) and the song's length, from a stream of their own, drawn last: nothing above moves.
  // Most songs are 2:30 to 3:30; one in five a short form of about 1:30 to 2:00.
  const U = makeRng(seed ^ 0x2f9be6cb);
  const taken = new Set([sp.prog, sp.progB].filter(Boolean).map(progFamily));
  const wide = [...PROGS[mode2], ...EXTRA[mode2]];
  const poolC = (own && new Set(own.map(progFamily)).size > 2 ? own : wide).filter(x => !taken.has(progFamily(x)));
  sp.progC = U.choice(poolC.length ? poolC : wide.filter(x => !taken.has(progFamily(x))));
  const leadsC = band.leads.filter(x => x !== sp.lead && x !== sp.leadB);
  sp.leadC = leadsC.length ? sound(U, leadsC, st) : sp.leadB;
  const chordsC = band.chords.filter(x => x !== sp.chords && x !== sp.chords2);
  sp.chordsC = chordsC.length ? sound(U, chordsC, st) : sp.chords2;
  sp.seconds = U.random() < 0.2 ? U.uniform(85, 115) : U.uniform(165, 225);
  // The arpeggio's instrument from the groove's own band (anything plucked or struck in it), not the same four for every groove; a stream of its own, drawn last.
  if (!band.arps) {
    const A = makeRng(seed ^ 0x510e527f);
    // (V19: the band's own only, no bell or pluck added to every groove: they made hip-hop, house and funk all chime alike.)
    const fits = [...new Set([...band.chords, ...band.leads])].filter(x => ARPY.has(x) && x !== sp.chords && x !== sp.chords2 && x !== sp.lead);
    if (fits.length) sp.lead2 = sound(A, fits, st);
  }
  // A band groove (rock, jazz, funk, city pop, lo-fi …) played by recorded instruments only: a synth voice drawn for it
  // gives way to one of the band's recorded ones (the same part's first, else any), from a stream of its own.
  if (bedFor(st) === 'strings') {
    const S = makeRng(seed ^ 0x1f83d9ab);
    const real = xs => xs.filter(x => SAMPLED[x]);
    const leads = real(band.leads), chords = real(band.chords), any = [...new Set([...leads, ...chords, ...real(band.arps || [])])];
    for (const [k, pool] of [['lead', leads], ['leadB', leads], ['leadC', leads], ['lead2', [...real(band.arps || []), ...chords.filter(x => ARPY.has(x))]], ['chords', chords], ['chords2', chords], ['chordsC', chords]])
      if (sp[k] && !SAMPLED[sp[k]]) {
        // (The chords' three apart, as they were drawn.)
        const taken = k.startsWith('chords') ? ['chords', 'chords2', 'chordsC'].filter(x => x !== k).map(x => sp[x]) : [];
        const fresh = pool.filter(x => !taken.includes(x)), rest = any.filter(x => !taken.includes(x));
        sp[k] = fresh.length ? S.choice(fresh) : rest.length ? S.choice(rest) : pool.length ? S.choice(pool) : sp[k];
      }
  }
  // A song's own way of playing its groove (V15): the chords comped and the bass played one of the groove's
  // kindred ways, its hats changed a little, and now and then a mode of its own; a stream of its own, drawn last.
  const W = makeRng(seed ^ 0x6b43a9b5);
  const compKin = COMP_KIN[band.comp] || [];
  sp.comp = compKin.length && W.random() < 0.45 ? W.choice(compKin) : band.comp;
  const lineKin = LINE_KIN[band.line] || [];
  sp.line = lineKin.length && W.random() < 0.45 ? W.choice(lineKin) : band.line;
  sp.hatTwist = W.int(0, 1e9);
  // (The soft bed under the riffs, in every song, not always the same pad: strings or voices too.)
  sp.intro = W.choice(['arp', 'arp', 'comp', 'pad']);
  songBeat(sp, W);
  // (The band's tone, a song's own: warmer, brighter or as it is.)
  const t = W.random();
  sp.tone = t < 0.35 ? { dark: Math.round(2200 + 4000 * W.random()) } : t < 0.65 ? { bright: Math.round((10 + 20 * W.random())) / 100 } : null;
  // (Never a choir: held voices under a whole song wear on the ears, and sound uneasy.)
  sp.bed = bedFor(st) === 'strings' ? (W.random() < 0.65 ? 'strings' : 'pad') : W.choice(['pad', 'pad', 'strings', 'strings']);
  // (V19: a synth pad under only the club, retro and breaks grooves, and half of trap's; the rest a real string section.)
  if (!ELECTRONIC.has(SOUND[st]) || (SOUND[st] === 'trap' && W.random() < 0.5)) sp.bed = 'strings';
  // (A song's mode only: 即興's sets keep the groove's, so `songMode`, which radioSong and radioIntro play in.)
  // (Dorian, never harmonic minor, here: its augmented step sounds sinister when it isn't the groove's own.)
  if (!band.modes && !sp.mode && W.random() < 0.22) sp.songMode = minor ? 'dorian' : 'mixo';
  // How the song opens (V19), its groove's way, from a stream of its own: 'beat' the band in from the first bar,
  // 'hats' the chords over the hats, 'band' the riff with the drums, 'keys' the chords alone, 'arp' the arpeggio over a pad.
  const O = makeRng(seed ^ 0x9b05688c);
  sp.open = O.choice(OPENS[st] || OPENS[SOUND[st]] || ['keys', 'beat']);
  ownLoops(sp, makeRng(seed ^ 0x5be0cd19));
  return sp;
}
// (V21, Jay 2026-11-10: "it sounds the same if it's the same genre". Measured on ten songs a groove: two songs shared
// 37% of their chord loops (each groove draws from four to eight), 45% of their tune's bar rhythms (each groove's five),
// and every hook the same strings a third under. A song now writes its own: loops grown from how chords move in its
// music (`NEXT`), rhythms of its own grown from its groove's (`songCells`), and its own way of filling out a hook (`texture`).)
// How chords move, by scale degree (0 the home chord): where each goes next, and how often. Major: I ii iii IV V vi
// (no vii°); minor: i III iv v VI VII (no ii°).
const NEXT = {
  major: { 0: { 3: 3, 4: 2, 5: 3, 1: 1.5, 2: 0.7 }, 1: { 4: 4, 3: 1, 5: 0.6 }, 2: { 5: 2, 3: 2, 1: 1 }, 3: { 4: 3, 0: 2, 1: 1, 5: 1.2, 2: 0.5 }, 4: { 0: 3, 5: 3, 3: 1.2, 1: 0.3 }, 5: { 3: 3, 1: 2, 4: 1.5, 2: 1, 0: 0.6 } },
  minor: { 0: { 5: 3, 3: 3, 6: 2, 2: 1, 4: 1 }, 2: { 6: 2, 5: 2, 3: 1.5, 0: 0.5 }, 3: { 4: 2, 0: 2, 6: 2, 5: 1.2 }, 4: { 0: 3, 5: 2 }, 5: { 6: 3, 2: 2, 3: 2, 4: 1.5, 0: 1 }, 6: { 0: 3, 2: 2, 5: 2, 3: 0.5 } }
};
// (The grooves whose music turns on one or two chords: a vamp of their own, never a pop loop.)
const VAMPS = new Set(['hiphop', 'boombap', 'trap', 'drill', 'phonk', 'half', 'dubstep', 'techno', 'funk', 'reggae', 'metal']);
const KEEPS = new Set(['blues', 'chinese', 'country', 'ambient']);
const weighed = (G, w) => {
  const e = Object.entries(w);
  let r = G.random() * e.reduce((a, [, v]) => a + v, 0);
  for (const [k, v] of e) if ((r -= v) < 0) return +k;
  return +e.at(-1)[0];
};
// A loop of four chords, as its music moves them, that comes round to its start; none of the families in `not`.
export function growLoop(G, minor, vamp, not = new Set()) {
  const next = NEXT[minor ? 'minor' : 'major'];
  for (let tries = 0; tries < 30; tries++) {
    let p;
    if (vamp) {
      const x = G.choice(minor ? [5, 3, 6, 2, 4] : [3, 5, 4, 1]);
      p = G.random() < 0.5 ? [0, x, 0, x] : G.random() < 0.6 ? [0, 0, x, x] : [0, 0, 0, x];
    } else {
      p = [G.random() < 0.65 ? 0 : G.choice(minor ? [5, 3] : [5, 3])];
      while (p.length < 4) p.push(G.random() < 0.08 ? p.at(-1) : weighed(G, next[p.at(-1)]));
      if (!next[p[3]]?.[p[0]] && p[3] !== p[0]) continue;
      if (new Set(p).size < 3) continue;
    }
    if (!not.has(progFamily(p))) return p;
  }
  return null;
}
// (A radio song's own loops, on a stream of their own: the jam's sets and the songs' other draws are as they were.
// `progV` the verse's (songKit plays it in place of `prog`, which a jam set keeps), `progB` the hook's, `progC` the bridge's.)
function ownLoops(sp, G) {
  if (KEEPS.has(sp.style)) return;
  const minor = sp.key.minor, vamp = VAMPS.has(sp.style);
  const fams = () => new Set([sp.progV || sp.prog, sp.prog, sp.progB, sp.progC].filter(Boolean).map(progFamily));
  if (G.random() < 0.55) {
    const v = growLoop(G, minor, vamp, new Set([sp.progB, sp.progC].filter(Boolean).map(progFamily)));
    if (v) sp.progV = v;
  }
  if (sp.progB && G.random() < 0.5) sp.progB = growLoop(G, minor, vamp, fams()) || sp.progB;
  if (G.random() < 0.5) sp.progC = growLoop(G, minor, vamp, fams()) || sp.progC;
}
// (Jay 2026-10-30: "every song is a rising sound, then a random string of notes, then drums". Each kind of music opens its own way.)
const OPENS = {
  rap: ['beat', 'beat', 'hats', 'keys'], trap: ['beat', 'hats', 'hats', 'keys'], club: ['beat', 'beat', 'hats'], breaks: ['beat', 'hats'],
  latin: ['beat', 'beat', 'hats'], afro: ['beat', 'hats', 'beat'], island: ['beat', 'band'], 'south-asia': ['beat', 'hats'],
  rock: ['band', 'band', 'keys'], folk: ['band', 'keys'], jazz: ['keys', 'keys', 'band'], soul: ['keys', 'beat'], funk: ['beat', 'band'], disco: ['beat', 'hats'],
  pop: ['keys', 'beat', 'hats'], retro: ['arp', 'beat'], calm: ['keys', 'arp'], score: ['keys', 'arp'], 'east-asia': ['keys', 'arp'], trance: ['arp', 'hats'], synthwave: ['arp', 'beat']
};
// (Riser into a hook: a club or retro record's move, not a jazz trio's or a rock band's.)
const RISES = new Set(['club', 'breaks', 'retro', 'pop', 'trap']);
// (The grooves played as a band on the beat: no soft pad held under their struck chords.)
const BEDLESS = new Set(['club', 'latin', 'afro', 'island', 'rock', 'folk', 'soul', 'breaks', 'jazz', 'south-asia']);
// (Voices humming the second verse: soul, pop and the calm ones; in a rap or club record they were out of place.)
const HUMS = new Set(['soul', 'pop', 'calm', 'score']);
// A piece's tone for its song (sp.tone): `dark`, a gentle low-pass at that many Hz; `bright`, that much more of what's
// over 2.5 kHz. Run round the piece twice, so its end flows into its start as the loop goes round. In place.
function toned(x, tone, sr) {
  if (!tone) return x;
  const L = x.L, n = L.length;
  const c = 1 - Math.exp((-2 * Math.PI * (tone.dark || 2500)) / sr);
  let y = 0;
  for (let i = 0; i < n; i++) y += c * (L[i] - y);
  for (let i = 0; i < n; i++) {
    y += c * (L[i] - y);
    L[i] = tone.dark ? y : L[i] + tone.bright * (L[i] - y);
  }
  return x;
}
// A song's own beat (V16), on its drums' touches (engine.mjs Song.dressed): a kick of its own, ghost snares and ticks,
// every bar or every other, at their own levels; and in one song in three its verses on a kindred groove's beat.
const BEAT_KICK = [[1.5], [2.5], [0.75], [3.5], [1.75, 3.25], [2.25], [0.5, 2.75]];
const BEAT_GHOST = [[0.75], [2.25], [1.25, 3.25], [3.75], [1.75, 2.75]];
const BEAT_TICK = [[0.25, 2.25], [1.75], [0.75, 1.75, 2.75, 3.75], [1.25, 3.25]];
const GROOVE_OK = st => Boolean(BAND[st]);
// (A kick pattern of a song's own, in place of its groove's, for the grooves whose kick isn't what makes them: the
// four-on-the-floor ones, the clave and dhol ones keep theirs.)
const OWN_KICKS = [[0, 1.75, 2.5], [0, 0.75, 2.5, 3.25], [0, 2.25, 2.75], [0, 1.5, 2.5], [0, 0.5, 2, 3.5], [0, 2, 2.75, 3.5], [0, 1.25, 2.5, 3.75], [0, 0.75, 1.5, 2.75], [0, 2.5], [0, 0.75, 2, 2.25]];
const KICK_KEPT = new Set(['four', 'house', 'techno', 'trance', 'hardstyle', 'disco', 'kpop', 'dembow', 'reggae', 'baile', 'jersey', 'amapiano', 'salsa', 'samba', 'bossa', 'cumbia', 'bhangra', 'footwork', 'jazz', 'metal', 'punk', 'ambient', 'cinematic', 'synthwave', 'chiptune', 'kizomba']);
// (A groove played in a song of another tempo: as it is when the tempos are near, at double time in a song half as
// fast, at half time in one twice as fast; false when none of these is near.)
function tempoFit(st, bpm) {
  const [a, b] = BAND[st].bpm, near = v => v >= a - 12 && v <= b + 12;
  return near(bpm) ? null : near(bpm * 2) ? 'double' : near(bpm / 2) ? 'half' : false;
}
const FILLS = [
  [2, 2.5, 3, 3.25, 3.5, 3.75].map((q, i) => ['snare', q, 0.45 + i * 0.1]),
  [['roll', 2, 0.9], ['roll', 2.5, 0.85], ['roll', 3, 0.8], ['roll', 3.5, 0.9], ['kick', 3.75, 0.9]],
  [['kick', 2, 0.9], ['snare', 2.5, 0.7], ['kick', 3, 0.9], ['snare', 3.25, 0.6], ['snare', 3.5, 0.8], ['snare', 3.75, 1]],
  [3, 3.125, 3.25, 3.375, 3.5, 3.625, 3.75, 3.875].map((q, i) => ['snare', q, 0.3 + i * 0.09])
];
function songBeat(sp, W) {
  // (Its kit tuned its own way, a song in two: from about three semitones down to two up.)
  sp.drumTune = W.random() < 0.5 ? 1 : W.choice([0.84, 0.89, 0.94, 1.06, 1.12]);
  const extra = [];
  if (W.random() < 0.6) extra.push(['kick', W.choice(BEAT_KICK), W.choice([1, 2]), 0.8]);
  if (W.random() < 0.5) extra.push(['snare', W.choice(BEAT_GHOST), W.choice([1, 2]), 0.35]);
  if (W.random() < 0.4) extra.push(['tick', W.choice(BEAT_TICK), 1, 0.55]);
  // (V17: the song's own groove family, all through, in two songs in three: a kindred groove's beat, or one a step
  // further out, played at its own tempo against the song's, at half or double time where that is what fits; and in
  // some songs the verses on yet another, so the hook lands on a different beat.)
  const pool = [...new Set((FAMILY[sp.style] || []).flatMap(x => [x, ...(FAMILY[x] || [])]))].filter(x => x !== sp.style && GROOVE_OK(x) && tempoFit(x, sp.bpm) !== false);
  const core = pool.length && W.random() < 0.65 ? W.choice(pool) : null;
  const verse = pool.length && W.random() < 0.3 ? W.choice(pool) : core;
  const f = W.random();
  const free = sp.bpm >= 108 && f < 0.4 ? 'half' : sp.bpm <= 96 && f < 0.35 ? 'double' : null;
  const feelOf = st => (st ? tempoFit(st, sp.bpm) : free);
  const both = W.random() < 0.6;
  const hook = core, feel = feelOf(verse), hookFeel = core ? feelOf(core) : both ? free : null;
  const d = sp.dress;
  // (A fill of its own at the end of every eight bars: a snare run, toms down, or the kick and snare trading.)
  const fills = W.choice([null, ...FILLS]);
  const kicksOf = st => (!KICK_KEPT.has(st || sp.style) && W.random() < 0.5 ? W.choice(OWN_KICKS) : null);
  const vk = kicksOf(verse), hk = kicksOf(hook);
  const own = (x, st, fl, kk) => ({ ...x, extra, ...(fills ? { fills } : {}), ...(st ? { style: st } : {}), ...(fl ? { feel: fl } : {}), ...(kk ? { kicks: kk } : {}) });
  // (And one song in four of a straight groove under 126 BPM shuffled, the whole band: its off-beat eighths late.)
  if (!sp.shuffle && sp.bpm < 126 && W.random() < 0.25) sp.songShuffle = W.choice([0.45, 0.55, 0.66]);
  sp.dress = { ...d, verse: own(d.verse, verse, feel, vk), hook: own(d.hook, hook, hookFeel, hk), last: own(d.last, hook, core ? hookFeel : null, hk), bridge: { ...d.bridge, extra: extra.filter(([x]) => x !== 'kick') } };
}
// The comping and bass rhythms that sit with each other, so a song may take a kindred one in place of its groove's own.
const COMP_KIN = { held: ['pulse', 'gospel'], stab: ['stab8', 'strum', 'charleston'], stab8: ['stab', 'pulse', 'gate16'], pulse: ['held', 'stab8'], skank: ['stab'], strum: ['stab', 'pulse'], montuno: ['stab'], charleston: ['stab', 'held'], gospel: ['held', 'stab'] };
const LINE_KIN = { off8: ['long', 'disco', 'hop'], long: ['whole', 'hop', 'off8'], hop: ['long', 'drop', 'funk'], afro: ['dembow', 'kizomba'], disco: ['funk', 'off8'], funk: ['disco', 'hop'], dembow: ['afro', 'cumbia'], drop: ['hop', 'long'], whole: ['long', 'off8'], cumbia: ['dembow'], kizomba: ['afro', 'long'] };
// A groove's hat lanes changed for one song: a step or two added or left out, now and then another sound on a lane.
const TWIN = { hat: ['shaker', 'tamb'], shaker: ['hat', 'tamb'], tamb: ['shaker'], ride: ['hat'], open: ['hat'] };
function twistLanes(lanes, seed) {
  const T = makeRng(seed);
  return lanes.map(([d, steps, lv]) => {
    let st = [...steps];
    const r = T.random();
    if (r < 0.3) {
      const free = ALL16.filter(x => !st.includes(x) && x % 2 === 1);
      for (let k = T.int(1, 2); k && free.length; k--) st.push(free.splice(T.int(0, free.length - 1), 1)[0]);
    } else if (r < 0.5 && st.length > 3) st.splice(T.int(1, st.length - 1), 1);
    const sound = TWIN[d] && T.random() < 0.2 ? T.choice(TWIN[d]) : d;
    return lv == null ? [sound, st.sort((a, b) => a - b)] : [sound, st.sort((a, b) => a - b), lv];
  });
}
// The soft held chords under a riff: a synth pad for the electronic grooves, recorded strings for a band's.
export const bedFor = style => (STYLE_KIT[style] === 'acoustic' || STYLE_KIT[style] === 'lofi' ? 'strings' : 'pad');
// (What an arpeggio sounds right on: plucked or struck, so each note speaks at once.)
const ARPY = new Set(['pluck', 'bell', 'keys', 'guitar', 'piano', 'rhodes', 'vibes', 'marimba', 'kalimba', 'harp', 'nylon', 'glass', 'musicbox', 'clav', 'steel', 'banjo', 'guzheng', 'pizz', 'sitar', 'chip']);

// The scale's degree d (0 the tonic; 7 an octave up) as a MIDI note from `low`, in the song's mode.
function noteOf(sp, d, low) {
  const steps = MODES[sp.mode] || (sp.key.minor ? MODES.minor : MODES.major);
  const root = low + ((sp.key.tonic - (low % 12) + 12) % 12);
  return root + 12 * Math.floor(d / 7) + steps[((d % 7) + 7) % 7];
}
// A tune's note kept to its scale (pentatonic, blues): the nearest of its notes, lower on a tie.
// `pcs` (V20): what sounds under it then (heardPcs). A tone of that chord is never moved, and a note is
// never moved onto one that grinds against it: the five notes are a colour, not a rule over the chord.
function tuned(sp, m, pcs = null) {
  const set = TUNES[sp.tune]?.[sp.key.minor ? 'minor' : 'major'];
  if (!set || pcs?.has(m % 12)) return m;
  for (const d of [0, -1, 1, -2, 2]) if (set.includes((((m + d - sp.key.tonic) % 12) + 12) % 12) && !(pcs && grinds(m + d, pcs))) return m + d;
  return m;
}
// (V20, Jay 2026-11-10: "it hurts my ear, it's not even musical". Measured: 18% of the tune's and arpeggio's held notes
// sat a half step above a note of the chord under them (a minor ninth: the sound heard as a wrong note), from the
// five-note scale pulling chord tones off the chord, a seventh's root over its seventh, and chords turning mid-bar
// under a pad and bass that didn't. The rule every arranger keeps: a note held over a chord is never a half step
// above one of its notes, and what is on the beat is the chord's.)
const grinds = (m, pcs) => pcs.has((((m - 1) % 12) + 12) % 12);
// Both ways: a half step above or below a chord's note (a part inside the chords' range, an arpeggio).
const rubs = (m, pcs) => grinds(m, pcs) || pcs.has((m + 1) % 12);
// (No tune, chord or arpeggio over C6 (V19): above it every instrument turns thin and shrill, and a song of them
// sounds like a music box. A part that goes over comes down an octave whole, its shape kept; a note still over, alone.)
const CEIL = 84;
const BASSY = new Set(['bass', 'subbass', 'bass808', 'upright', 'slap', 'reese', 'acid', 'tri']);
function underCeil(inst, notes) {
  if (BASSY.has(inst) || !notes.length) return notes;
  let top = Math.max(...notes.map(n => n.midi)), low = Math.min(...notes.map(n => n.midi)), d = 0;
  while (top - d > CEIL && low - d - 12 >= 43) d += 12;
  return d || top > CEIL ? notes.map(n => ({ ...n, midi: n.midi - d - (n.midi - d > CEIL ? 12 * Math.ceil((n.midi - d - CEIL) / 12) : 0) })) : notes;
}
const notesClip = (inst, sp, notes, bars = 4) => ({ kind: 'notes', inst, bars, swing: sp.swing || 0, ...(sp.shuffle ? { shuffle: sp.shuffle } : {}), key: sp.key, notes: underCeil(inst, notes), feel: true });
// The chords, one a bar, in close position (each tone the nearest above the
// instrument's low C: they lead into each other); a distorted guitar plays
// power chords (the root, fifth and octave).
function chordClip(sp, inst, comp) {
  const notes = [];
  const shape = inst === 'distgtr' ? [0, 4, 7] : [0, 2, 4, ...(sp.sevenths ? [6] : []), ...(sp.ninths ? [8] : [])];
  sp.prog.forEach((deg, bar) => {
    const tones = shape.map(x => noteOf(sp, deg + x, LOW[inst]));
    const voiced = inst === 'distgtr' ? tones : tones.map(m => LOW[inst] + 3 + ((((m - LOW[inst] - 3) % 12) + 12) % 12));
    for (const [step, len] of comp) for (const midi of voiced) notes.push({ step: bar * 16 + step, midi, len, lv: 3 });
  });
  return notesClip(inst, sp, notes);
}
// A melody on the chords: each bar from a chord tone, stepping or leaping
// to the next; bars one and three alike (the call), the last bar home.
function melodyClip(R, sp, inst, rhythmA, rhythmB) {
  const notes = [];
  let first = null;
  for (let bar = 0; bar < 4; bar++) {
    const deg = sp.prog[bar];
    const rhythm = bar % 2 ? rhythmB : rhythmA;
    const tones = [deg, deg + 2, deg + 4];
    let line;
    if (bar === 2) line = first.map(d => d - sp.prog[0] + deg);
    else {
      line = [];
      let at = R.choice(tones);
      for (let k = 0; k < rhythm.length; k++) {
        if (k) at = R.random() < 0.6 ? at + R.choice([-1, 1, -2, 2]) : R.choice(tones) + (R.random() < 0.3 ? 7 : 0);
        line.push(Math.max(-2, Math.min(9, at)));
      }
      if (bar === 3) line[line.length - 1] = deg;
      if (bar === 0) first = line;
    }
    rhythm.forEach((step, k) => {
      const next = rhythm[k + 1] ?? 16;
      notes.push({ step: bar * 16 + step, midi: tuned(sp, noteOf(sp, line[k], LOW[inst])), len: Math.max(1, Math.min(4, next - step)), ...(k === 0 ? { lv: 2 } : {}) });
    });
  }
  return notesClip(inst, sp, notes);
}
// The chord's tones up and down, in eighths or sixteenths (or always sixteenths: trance, 8-bit, an ostinato).
function arpClip(R, sp, inst) {
  const fast = sp.bpm < 110;
  const shape = R.choice([[0, 2, 4, 2], [0, 2, 4, 7], [0, 4, 2, 4], [7, 4, 2, 0]]);
  const step = BAND[sp.style].arp16 ? 1 : fast ? 2 : 4;
  const notes = [];
  sp.prog.forEach((deg, bar) => {
    for (let s = 0, k = 0; s < 16; s += step, k++) notes.push({ step: bar * 16 + s, midi: tuned(sp, noteOf(sp, deg + shape[k % shape.length], LOW[inst])), len: step, lv: k % 2 ? 3 : 1 });
  });
  return notesClip(inst, sp, notes);
}
function bassClip(sp, inst, line) {
  const notes = [];
  sp.prog.forEach((deg, bar) => {
    for (const [step, len, tone] of line) notes.push({ step: bar * 16 + step, midi: noteOf(sp, deg + tone, LOW[inst]), len });
  });
  return notesClip(inst, sp, notes);
}
// A bar of hats (or a shaker, a ride, a bell), swung as the song is.
function hatClip(lanes, sp = {}) {
  const c = { ...emptyDrums(1), feel: true };
  if (sp.shuffle) c.shuffle = sp.shuffle;
  for (const [d, steps, lv = 1] of lanes) for (const s of steps) c.steps[d][s] = lv;
  return c;
}
// Parts summed, each at its level `g` and, when it has one, its place `pan` (-1 left to 1 right; the middle as it was).
const sum = (...xs) => {
  const n = Math.max(...xs.map(x => x.L.length));
  const L = new Float32Array(n);
  const wide = xs.some(x => x.pan || x.R !== x.L);
  const R = wide ? new Float32Array(n) : L;
  for (const x of xs) {
    const g = x.g ?? 1, a = ((x.pan || 0) + 1) * (Math.PI / 4);
    const gl = wide ? g * Math.cos(a) * Math.SQRT2 : g, gr = g * Math.sin(a) * Math.SQRT2;
    for (let i = 0; i < x.L.length; i++) L[i] += x.L[i] * gl;
    if (wide) for (let i = 0; i < x.R.length; i++) R[i] += x.R[i] * gr;
  }
  return noted({ L, R }, { parts: xs });   // (its notes ride along for the game, lib/game.mjs)
};
const shot = (inst, sr, midi) => {
  const x = voice(inst, midi, sr);
  return { L: x, R: x };
};

// ---- A song's tunes, written out as phrases ----
//
// A song of the radio is not four-bar loops pasted again and again. Each part is
// eight bars: a question (four bars) and its answer (four more), played by the
// engine as two four-bar pieces one after the other. A tune opens its answer on
// its first bar's notes with the tail drawn again; no bar copies the bar two
// before it. The verse's second time, the hook's second time and the lifted last
// hook are each their own variant of the tune, the bridge has a loop of chords
// and a lead of its own. Every note carries its own level and a few ms of
// timing, so no two sound alike. Its streams are its own (`rngOf`), apart from the jam's.

// More bar rhythms for the tunes (the 16ths a bar's notes start on): the old seven, syncopations, pickups, rests on one, a few long notes.
const CELLS = [
  ...RHYTHMS,
  [0, 8], [0, 6, 8], [0, 10], [4, 8, 12], [2, 6, 10, 14], [0, 4, 8, 12], [0, 2, 4, 6, 8, 10, 12, 14],
  [0, 3, 6, 8, 12], [2, 4, 8, 10, 14], [0, 4, 7, 8, 12], [0, 2, 3, 6, 8], [0, 3, 8, 10], [0, 5, 8, 13],
  [1, 4, 8, 11, 14], [0, 4, 10, 12], [0, 7, 10], [4, 6, 10, 12], [2, 3, 6, 10], [0, 2, 6, 10, 12, 14],
  [0, 3, 6, 9, 12], [0, 1, 2, 4, 8, 12], [3, 6, 8, 11, 14], [0, 6, 8, 12, 14], [2, 8, 10, 14]
];
// The lengths a note may have, in 16ths (a note is kept to one of them, so the voices rendered stay few).
const NOTE_LENS = [1, 2, 3, 4, 6, 8, 12];
const lenOf = n => NOTE_LENS.filter(x => x <= n).at(-1) ?? 1;
const rngOf = (sp, k) => makeRng(((sp.seed ^ 0x6a09e667) + Math.imul(k + 1, 0x9e3779b1)) >>> 0);
// The lowest and highest scale degrees a lead plays: from E4 (or the instrument's lowest, if higher) to C6.
// (V20: it was two octaves from the instrument's low C, so half its notes sat inside the chords, where the ear
// can't pick the tune out of them. A lead sings over its chords.)
function rangeOf(sp, inst) {
  const floor = Math.max(62, LOW[inst]);
  let lo = -7, hi = 16;
  while (noteOf(sp, lo, LOW[inst]) < floor) lo++;
  while (noteOf(sp, hi, LOW[inst]) > CEIL) hi--;
  return [lo, hi];
}
// A song's chords turn mid-bar now and then: the bar's second half takes the chord a third above or below, or the fifth,
// which the bass's root still fits. Eight bars (the four chords twice); null where a bar keeps its chord.
function turns(K, comp, prog) {
  return Array.from({ length: 8 }, (_, i) => (K.random() < (i % 2 ? 0.32 : 0.1) && comp !== 'power' && comp !== 'chug' ? prog[i % 4] + K.choice([2, 4, -2]) : null));
}
// Each bar's chords as [{ at, deg }] (the 16th it starts on, and the scale degree of its root).
const slotsOf = (prog, turned) => turned.map((t, i) => [{ at: 0, deg: prog[i % 4] }, ...(t == null ? [] : [{ at: 8, deg: t }])]);
const chordAt = (slots, bar, step) => slots[bar].filter(x => x.at <= step).at(-1).deg;
const slotAt = (slots, bar, step) => slots[bar].filter(x => x.at <= step).at(-1);
// The pitch classes sounding under a tune at a 16th of the block's eight bars: the chord as it is voiced (its
// seventh, ninth or a sus) and the bass's root.
function heardPcs(sp, slots, bar, step) {
  const sl = slotAt(slots, bar, step);
  const pcs = new Set(voicing(sp, 'keys', sl.deg, 0, sl.sus).map(m => m % 12));
  pcs.add(noteOf(sp, slots[bar][0].deg, 36) % 12);
  return pcs;
}
// A tune's note as heard over its chord (V20): one held, or on the beat, that grinds moves to the nearest
// note of the scale that doesn't, a chord tone first when it is on the beat. A quick passing note is left as it is.
function overChord(sp, m, pcs, step, len, low = 0) {
  if (len < 2 && step % 4) return m;
  if (!grinds(m, pcs) && (step % 8 || len < 4 || pcs.has(m % 12) || !rubs(m, pcs))) return m;
  const steps = MODES[sp.mode] || (sp.key.minor ? MODES.minor : MODES.major);
  const inScale = x => steps.includes((((x - sp.key.tonic) % 12) + 12) % 12);
  const ok = [];
  for (let d = 1; d <= 5; d++) for (const x of [m - d, m + d]) if (x >= low && inScale(x) && !grinds(x, pcs)) ok.push(x);
  const chordy = ok.filter(x => pcs.has(x % 12));
  return (step % 4 === 0 && chordy.length ? chordy : ok)[0] ?? m;
}

// A chord's notes: close, drop-2 (the second from the top an octave down) or open (the root an octave down). A distorted guitar: root, fifth, octave.
// `sus`: the third held up a step (a sus4), which the chord's second half lets down.
function voicing(sp, inst, deg, kind, sus = false) {
  if (inst === 'distgtr') return [0, 4, 7].map(x => noteOf(sp, deg + x, LOW[inst]));
  const shape = [0, sus ? 3 : 2, 4, ...(sp.sevenths && !sus ? [6] : []), ...(sp.ninths ? [8] : [])];
  // (V20: voiced from the instrument's low G-ish, three steps lower than before, so the tune has the air above them.)
  const tones = shape.map(x => LOW[inst] + ((((noteOf(sp, deg + x, LOW[inst]) - LOW[inst]) % 12) + 12) % 12));
  // (V20: no note a half step above another of the chord's (a major seventh's root, a flat ninth): it grinds as a
  // pianist never plays it; the bass has the root.)
  const pcs = new Set(tones.map(m => m % 12));
  const close = (tones.length > 3 ? tones.filter(m => !pcs.has((m + 11) % 12)) : tones).sort((a, b) => a - b);
  if (kind === 1 && close.length > 2) close[close.length - 2] -= 12;
  else if (kind === 2) close[0] -= 12;
  return close;
}
// Four bars of chords from bar `from` of the eight: each bar's comping pattern ([16th, length] pairs), its voicing, a level for every stab.
function chordNotes(sp, inst, slots, from, pats, kinds, D, shift = 0) {
  const notes = [];
  pats.forEach((pat, b) => {
    const sl = slots[from + b];
    const events = sl.length > 1 && !pat.some(([s]) => s >= 8) ? [...pat, [8, 8]] : pat;
    for (const [s, l] of events) {
      const slot = sl.length > 1 && s >= sl[1].at ? sl[1] : sl[0];
      const len = Math.max(1, Math.min(l, (slot === sl[0] && sl.length > 1 ? sl[1].at : 16) - s));
      const g = (s === 0 ? 1 : 0.86) * (0.92 + 0.16 * D.random()), dt = (D.random() - 0.5) * 0.006;
      for (const midi of voicing(sp, inst, slot.deg, kinds[b], slot.sus)) notes.push({ step: b * 16 + s, midi: midi + shift, len, lv: 3, g, dt });
    }
  });
  return notes;
}
// A bar's comping pattern played a little differently: the last bar of four pushes into the next, a hit now and then left out (the first is kept).
function varied(pat, b, half, D) {
  if (b === 3 && !pat.some(([s]) => s >= 14)) return [...pat, [14, 2]];
  if ((b + half) % 2 === 1 && pat.length > 2 && D.random() < 0.6) {
    const drop = 1 + Math.floor(D.random() * (pat.length - 1));
    return pat.filter((_, i) => i !== drop);
  }
  return pat;
}
// A comping pattern of a part's own: one hit left out and one anticipation (a short hit a 16th or two before a beat) put in, so the hook does not comp as the verse does.
function fresh(pat, K) {
  let p = pat.map(e => [...e]);
  if (p.length > 3) p.splice(1 + Math.floor(K.random() * (p.length - 1)), 1);
  const free = [6, 10, 14, 2].filter(s => !p.some(([t, l]) => Math.abs(t - s) < 2 || (t < s && t + l > s)));
  if (free.length && K.random() < 0.8) p.push([K.choice(free), 2]);
  return p.sort((a, b) => a[0] - b[0]);
}
const ARP_TOP = 66;
// The chord tones up and down, in eighths or sixteenths, four bars from bar `from`; the last bar turns round.
function arpNotes(sp, inst, slots, from, shape, D) {
  const step = BAND[sp.style].arp16 ? 1 : sp.bpm < 110 ? 2 : 4;
  const notes = [];
  for (let b = 0; b < 4; b++) {
    const sh = b === 3 ? [...shape].reverse() : shape;
    for (let s = 0, k = 0; s < 16; s += step, k++) {
      // (V20: the chord's own notes, as played: one that rubs a half step against another of its notes (a seventh's
      // root) gives way to the next of the shape, and no five-note scale moves them off it.)
      const pcs = heardPcs(sp, slots, from + b, s), deg = chordAt(slots, from + b, s);
      let midi = null;
      for (let j = 0; j < sh.length && midi == null; j++) {
        const m = noteOf(sp, deg + sh[(k + j) % sh.length], LOW[inst]);
        const others = new Set([...pcs].filter(x => x !== m % 12));
        if (!rubs(m, others)) midi = m;
      }
      // (V20: under the tune, never through it: an arpeggio note over E4 comes down an octave, where the chords are.)
      let at = midi ?? noteOf(sp, deg + 2, LOW[inst]);
      while (at > ARP_TOP && at - 12 >= 45) at -= 12;
      notes.push({ step: b * 16 + s, midi: at, len: step, lv: k % 2 ? 3 : 1, g: (s % 8 === 0 ? 1 : 0.85) * (0.9 + 0.2 * D.random()), dt: (D.random() - 0.5) * 0.006 });
    }
  }
  return notes;
}
// A bass line four bars long: bar by bar which of the groove's two lines it plays (the last often the other: a turn).
// `turn`: the last bar turns to the fifth chord halfway (as the chords do), and the bass goes with it.
// Now and then a bar's last eighth walks into the next chord: a step below or above its root.
function bassNotes(sp, inst, lines, plan, D, turn = false) {
  const notes = [];
  plan.forEach((li, bar) => {
    const root = sp.prog[bar], next = bar === 3 ? sp.prog[0] : sp.prog[bar + 1];
    const turned = turn && bar === 3 && root % 7 !== 4;
    const walk = !turned && next !== root && D.random() < 0.55;
    for (const [step, len, tone] of lines[li]) {
      if (walk && step >= 14) continue;
      if (turned && step >= 8) continue;
      notes.push({ step: bar * 16 + step, midi: noteOf(sp, root + tone, LOW[inst]), len: walk && step + len > 14 ? Math.max(1, 14 - step) : turned && step + len > 8 ? Math.max(1, 8 - step) : len, g: (step === 0 ? 1 : 0.9) * (0.95 + 0.1 * D.random()) });
    }
    if (turned) notes.push({ step: bar * 16 + 8, midi: noteOf(sp, 4, LOW[inst]), len: 6, g: 0.95 });
    if (walk) notes.push({ step: bar * 16 + 14, midi: noteOf(sp, next + (D.random() < 0.6 ? -1 : 1), LOW[inst]), len: 2, g: 0.85 });
  });
  return notes;
}

// A song's own bar rhythms for its tunes (V21): six grown from its groove's, each changed once or twice as a player
// would: a note moved an eighth, a beat anticipated by a 16th, a note left out or put in on an eighth, or the first half
// of one with the second of another. At most two notes off the eighths; each its own.
function songCells(M, pool) {
  const out = [];
  for (let tries = 0; out.length < 6 && tries < 60; tries++) {
    let x = [...M.choice(pool)];
    for (let i = M.int(1, 2); i > 0; i--) {
      const r = M.random();
      if (r < 0.4) {
        const k = M.int(0, x.length - 1), at = x[k];
        const t = at + (at % 4 === 0 && at > 0 && M.random() < 0.4 ? -1 : M.choice([-2, 2]));
        if (t >= 0 && t < 16 && !x.includes(t)) x[k] = t;
      } else if (r < 0.6 && x.length > 2) x.splice(M.int(1, x.length - 1), 1);
      else if (r < 0.8) {
        const free = [2, 4, 6, 8, 10, 12, 14].filter(t => !x.includes(t));
        if (free.length) x.push(M.choice(free));
      } else {
        const o = M.choice(pool);
        x = [...x.filter(t => t < 8), ...o.filter(t => t >= 8)];
      }
    }
    x = [...new Set(x)].sort((a, b) => a - b);
    if (x.length < 2 || x.filter(t => t % 2).length > 2 || out.some(c => String(c) === String(x))) continue;
    out.push(x);
  }
  return out;
}
// A tune of eight bars on the chords `c.slots`: the question's four bars, then the answer's. -> { notes, motif }
// The notes: { step (of 128), deg (scale degree), len, g, dt, lv }. `o`: motif (a tune's first bar to keep: a variant of that tune), catchy
// (the second bar repeats the first: a hook), displace (bars two and six start two 16ths late), up (bars played an octave up), start.
function tune(R, D, c, o = {}) {
  const { slots, cells, lo, hi } = c;
  const clamp = d => Math.max(lo, Math.min(hi, d));
  const pick = (not, pool = cells) => {
    const ok = pool.filter(x => !not.includes(x));
    return R.choice(ok.length ? ok : pool);
  };
  // (V20, Jay 2026-11-10: "not even musical". A tune was a fresh random walk in every bar: 12% of bars repeated an
  // earlier bar's rhythm and shape, where a song's tune is built from one idea. Now each tune has a form, the way
  // songs build theirs: a motif (A), the same motif again on the next chord (a sequence: its rhythm and shape, its
  // notes moved onto that chord), a contrast (B, C), and a close (E: the question's, F: the answer's).)
  const FORMS = [
    ['A', 'A', 'B', 'E', 'A', 'A', 'C', 'F'],   // a sentence: the idea, the idea again, a turn, the end
    ['A', 'B', 'A', 'E', 'A', 'B', 'C', 'F'],   // a period: the idea and its reply, twice, the second time ending home
    ['A', 'A', 'B', 'E', 'A', 'A', 'B', 'F']
  ];
  const form = o.catchy ? R.choice([FORMS[0], FORMS[2]]) : R.choice(FORMS);
  const spare = cells.filter(x => x.length <= 4);
  // (A close leaves room to hold its last note: its last note starts by the bar's middle, where there is one.)
  const closes = spare.filter(x => x.at(-1) <= 8).length ? spare.filter(x => x.at(-1) <= 8) : spare.length ? spare : cells;
  const A = o.motif?.cell ?? pick([]);
  const B = pick([A]);
  const C = pick([A, B]);
  const E = pick([A, B, C], closes);
  const F = pick([E, A], closes);
  const cellOf = { A, B, C, E, F };
  const late = x => (x.map(s => s + 2).filter(s => s < 16).length ? x.map(s => s + 2).filter(s => s < 16) : x);
  const cellsOf = form.map((l, bar) => (o.displace && (bar === 1 || bar === 5) ? late(cellOf[l]) : cellOf[l]));
  const tonesOf = d => [d - 7, d - 5, d - 3, d, d + 2, d + 4, d + 7, d + 9, d + 11].filter(t => t >= lo && t <= hi);
  const isTone = (d, cd) => [0, 2, 4].includes((((d - cd) % 7) + 7) % 7);
  const mid = (lo + hi) / 2;
  const move = (prev, st, d) => {
    if (st % 4 === 0 || R.random() < 0.2) {
      const t = tonesOf(d).sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev));
      if (R.random() < 0.12 && t.length > 4) return t[R.int(2, 4)];   // a leap
      const near = t.filter(x => Math.abs(x - prev) <= 3);
      const k = near.length > 1 && (near[0] === prev ? R.random() < 0.6 : R.random() < 0.3) ? 1 : 0;
      return near[k] ?? t[0];
    }
    const dir = prev >= hi - 2 ? -1 : prev <= lo + 2 ? 1 : prev > mid ? (R.random() < 0.65 ? -1 : 1) : R.random() < 0.65 ? 1 : -1;
    return clamp(prev + dir * (R.random() < 0.7 ? 1 : 2));
  };
  // A bar's motif again on this bar's chords: its first note the chord's tone nearest where the motif began, its
  // steps kept, kept in range by octaves, and each note on a beat that isn't the chord's moved to its nearest tone.
  const seqOf = (src, bar, cell) => {
    const s0 = tonesOf(chordAt(slots, bar, cell[0])).sort((a, b) => Math.abs(a - src[0]) - Math.abs(b - src[0]))[0] ?? src[0];
    let line = cell.map((_, k) => src[Math.min(k, src.length - 1)] - src[0] + s0);
    while (Math.max(...line) > hi && Math.min(...line) - 7 >= lo) line = line.map(d => d - 7);
    while (Math.min(...line) < lo && Math.max(...line) + 7 <= hi) line = line.map(d => d + 7);
    return line.map(clamp).map((d, k) => {
      const cd = chordAt(slots, bar, cell[k]);
      return cell[k] % 4 === 0 && !isTone(d, cd) ? tonesOf(cd).sort((a, b) => Math.abs(a - d) - Math.abs(b - d))[0] ?? d : d;
    });
  };
  const toneNear = (bar, st, to) => tonesOf(chordAt(slots, bar, st)).sort((a, b) => Math.abs(a - to) - Math.abs(b - to))[0] ?? clamp(to);
  const degs = [];
  const first = {};
  // (Where it starts, from the bottom of its range: the verse a few steps up, a hook's up around the octave.)
  let prev = clamp(o.start === 'high' ? Math.min(hi - 2, lo + 7) : lo + (o.start ?? 3 + R.int(0, 2)));
  for (let bar = 0; bar < 8; bar++) {
    const cell = cellsOf[bar], letter = form[bar];
    let line = [];
    if (bar === 0 && o.motif) line = o.motif.degs.slice();
    else if (bar === 4) line = degs[0].slice(0, Math.max(1, cell.length - R.int(1, 2)));   // the answer opens on the question's notes, its end drawn again
    else if (first[letter] && letter !== 'E' && letter !== 'F') {
      line = seqOf(first[letter], bar, cell);
      // (A variant's sequence turns its tail another way: its last note to the chord's next tone up or down.)
      if (o.motif && line.length > 1) line[line.length - 1] = tonesOf(chordAt(slots, bar, cell.at(-1))).filter(t => t !== line.at(-1) && Math.abs(t - line.at(-1)) <= 4).sort(() => R.random() - 0.5)[0] ?? line.at(-1);
    }
    // (The question's contrast dips low and the answer's leaps to the top of the range, then falls home: the high point
    // comes late, as a song's does, and the tune spans its range.)
    else if (letter === 'B' && !first.B) line = [toneNear(bar, cell[0], Math.max(Math.min(prev - 3, lo + 2), prev - 5))];
    else if (bar === 6) line = [toneNear(bar, cell[0], Math.min(Math.max(prev + 4, hi - 1), prev + 5))];
    for (let k = line.length; k < cell.length; k++) line.push(move(line.length ? line.at(-1) : prev, cell[k], chordAt(slots, bar, cell[k])));
    line = line.slice(0, cell.length);
    first[letter] ??= line.slice();
    const cd = chordAt(slots, bar, cell.at(-1)), last = line.length - 1;
    const near = xs => xs.filter(t => t >= lo && t <= hi).sort((a, b) => Math.abs(a - (line[last - 1] ?? prev)) - Math.abs(b - (line[last - 1] ?? prev)))[0];
    // (The question stops short on the chord's third or fifth; the answer comes home on its root.)
    if (bar === 3) line[last] = near([cd + 2, cd + 4, cd + 9, cd - 3]) ?? line[last];
    if (bar === 7) line[last] = near([cd, cd + 7, cd - 7]) ?? line[last];
    // (Never the bar two before it again, note for note: one note moved to the chord's next tone, the phrase's last kept.)
    // (As played: a bar the variant lifts an octave is compared lifted.)
    const heard = (b, l) => l.map(d => (o.up?.includes(b) && d + 7 <= hi ? d + 7 : d)).join();
    if (bar >= 2 && String(cell) === String(cellsOf[bar - 2]) && heard(bar, line) === heard(bar - 2, degs[bar - 2])) {
      const k = bar === 3 || bar === 7 ? 0 : last;
      const alt = tonesOf(chordAt(slots, bar, cell[k])).filter(t => heard(bar, [t]) !== heard(bar, [line[k]])).sort((a, b) => Math.abs(a - line[k]) - Math.abs(b - line[k]))[0];
      if (alt != null) line[k] = alt;
    }
    degs.push(line);
    prev = line.at(-1);
  }
  const notes = [];
  degs.forEach((line, bar) => {
    const up = o.up?.includes(bar);
    line.forEach((d, k) => notes.push({ step: bar * 16 + cellsOf[bar][k], deg: up && d + 7 <= hi ? d + 7 : d, bar, k, cell: cellsOf[bar] }));
  });
  notes.sort((a, b) => a.step - b.step);
  return {
    motif: { cell: A, degs: degs[0] },
    notes: notes.map((n, i) => {
      const end = n.step < 64 ? 64 : 128, phraseEnd = (n.bar === 3 || n.bar === 7) && n.k === n.cell.length - 1;
      const cap = phraseEnd ? 12 : n.cell.length <= 3 ? 10 : 6;
      const s = n.step % 16;
      return {
        step: n.step, deg: n.deg, len: lenOf(Math.min(cap, (notes[i + 1]?.step ?? 128) - n.step, end - n.step)),
        g: (s === 0 ? 1 : s % 8 === 0 ? 0.95 : s % 4 === 0 ? 0.9 : 0.78) * (0.88 + 0.24 * D.random()), dt: (D.random() - 0.5) * 0.008,
        ...(n.step % 64 === 0 ? { lv: 2 } : {})
      };
    })
  };
}
// Half of a tune (0 the question, 1 the answer) as a four-bar clip on `inst`.
// (`slots`, V20: each note heard over the chord under it: tuned and overChord.)
const tuneClip = (sp, inst, t, half, slots = null) =>
  notesClip(inst, sp, t.notes.filter(n => n.step >= half * 64 && n.step < half * 64 + 64).map(n => {
    const pcs = slots ? heardPcs(sp, slots, Math.floor(n.step / 16), n.step % 16) : null;
    const m = tuned(sp, noteOf(sp, n.deg, LOW[inst]), pcs);
    return { step: n.step - half * 64, midi: pcs ? overChord(sp, m, pcs, n.step % 16, n.len) : m, len: n.len, g: n.g, dt: n.dt, ...(n.lv ? { lv: n.lv } : {}) };
  }));

// A bar of a drum lane's hits, four bars of it, played with levels: the beat louder, the off-beats softer and now and then a hit left out; the last bar turns (an open hat or a roll).
function hatPiece(lanes, sp, H, clip) {
  const c = { ...emptyDrums(4), feel: true };
  if (sp.shuffle) c.shuffle = sp.shuffle;
  for (const [d, steps, lv = 1] of lanes)
    for (let bar = 0; bar < 4; bar++)
      for (const s of steps) {
        if (bar === 1 && s % 4 && H.random() < 0.18) continue;
        c.steps[d][bar * 16 + s] = lv === 3 ? (H.random() < 0.2 ? 1 : 3) : s % 8 === 0 ? 2 : s % 4 === 0 ? 1 : H.random() < 0.3 ? 3 : 1;
      }
  const d0 = lanes[0][0];
  if (['hat', 'open', 'shaker', 'tamb', 'ride', 'brush'].includes(d0)) {
    if (H.random() < 0.5) [12, 13, 14, 15].forEach((s, k) => (c.steps[d0][48 + s] = [3, 3, 1, 2][k]));
    else c.steps.open[48 + 14] = 1;
  } else c.steps[d0][48 + 15] = 3;
  // (A band's drummer: soft ghost notes on the snare between the beats, now and then.)
  if (bedFor(sp.style) === 'strings' && c.steps.snare && H.random() < 0.6)
    for (let bar = 0; bar < 4; bar++) for (const s of [7, 15]) if (H.random() < 0.45 && !c.steps.snare[bar * 16 + s]) c.steps.snare[bar * 16 + s] = 3;
  // (The hats a little to the right of the middle.)
  return sum({ ...clip(c), pan: 0.2 });
}

// The song's band, for a song of the radio: the pieces, their roles and `parts`, which pieces each section plays. Every riff, phrase and bass piece is four bars
// (the engine plays an eight-bar part as two of them, one after the other). tests/phrases.test.mjs reads `tunes`.
function songKit(sp, sr, { lift = true, introOnly = false } = {}) {
  // (V21: the song's own verse loop, where it has one: a jam set keeps `prog`.)
  if (sp.progV) sp = { ...sp, prog: sp.progV };
  const band = BAND[sp.style];
  const compName = sp.comp || band.comp;
  const comp = COMP[compName];
  const lines = LINES[sp.line || band.line];
  const clip = c => noted(toned(renderClip(c, sr, sp.bpm), c.kind === 'drums' ? null : sp.tone, sr), { clip: c });   // (its notes ride along for the game)
  const D = rngOf(sp, 0), H = rngOf(sp, 1);
  const pieces = [];
  const roles = [];
  const add = (p, role) => (pieces.push(p), roles.push(role), pieces.length - 1);
  const shot = (inst, midi) => {
    const x = voice(inst, midi, sr);
    return { L: x, R: x };
  };
  const tunes = {};
  const RC = rngOf(sp, 11);
  const ownCells = songCells(RC, band.rhythms || CELLS.filter(x => x.length <= 5 - (sp.bpm >= 150 ? 2 : sp.bpm >= 125 ? 1 : 0)));
  // (V21: the song's own way of filling out its hooks: which instrument sings with the tune, how far under it, and who hums the second verse.)
  const TX = rngOf(sp, 12);
  const SUNG_BY = ['strings', 'brass', 'sax', 'flute', 'harmonica', 'accordion', 'erhu', 'vox', 'organ'];
  // (Only an instrument the song already plays: its recording is the one loaded for it, lib/samples.mjs specInsts.)
  const sung = [...new Set([sp.chords, sp.chords2, sp.chordsC, sp.lead, sp.lead2, sp.leadC])].filter(x => SUNG_BY.includes(x) && x !== sp.leadB);
  const harmBy = TX.random() < 0.3 || !sung.length ? 'strings' : TX.choice(sung);
  const harm3By = TX.random() < 0.5 ? 'strings' : harmBy;
  const [dd2, dd3] = TX.choice([[-2, -5], [-5, -2], [-7, -2], [-2, -7], [-5, -7]]);
  const humBy = TX.choice(['vox', 'vox', harmBy]);
  const shortCells = RC.sample(CELLS.filter(x => x.length <= 3).length, 2).map(i => CELLS.filter(x => x.length <= 3)[i]);
  // One set of chords with all its parts: its chords (an instrument, a comping pattern, a half), its arpeggio, its bed of pad, a bass and tunes.
  const block = (spX, K, { catchy = false, maxNotes = 6, leadX, bass = true, oct = 0, own = false, bedOf = sp.bed || bedFor(sp.style) }) => {
    const pat = own ? comp.map(c => fresh(c, K)) : comp;
    const slots = slotsOf(spX.prog, turns(K, compName, spX.prog));
    // (The eighth bar turns round to the fifth chord halfway through: the section closes and leans into the next.)
    if (slots[7].length === 1 && slots[7][0].deg % 7 !== 4 && compName !== 'power' && compName !== 'chug') slots[7] = [slots[7][0], { at: 8, deg: 4 }];
    // (A part of its own holds its fourth bar's chord suspended for half the bar and lets it down: the question's end leans.)
    if (own && slots[3].length === 1) slots[3] = [{ ...slots[3][0], sus: true }, { at: 8, deg: slots[3][0].deg }];
    // (The soft pad under a riff is voiced another way each half, so it is not the same in every piece.)
    // (V20: the bed turns with the chords: held under a chord that had moved on, it ground against it.)
    const beds = [0, 1].map(half => clip(notesClip(bedOf, spX, chordNotes(spX, bedOf, slots, half * 4, Array(4).fill(COMP.held[0]), [0, 1, 2, 1].map(x => (half ? (x + 1) % 3 : x)), D, oct))));
    const under = (x, inst, half) => ((compName === 'held' && HOLDS.has(inst)) || BEDLESS.has(SOUND[sp.style]) || band.bare ? x : sum(x, { ...beds[half], g: 0.3 }));
    const memo = new Map();
    const once = (key, make) => (memo.has(key) ? memo.get(key) : (memo.set(key, make()), memo.get(key)));
    const chords = (inst, primary, half) =>
      once(`c${inst}${primary}${half}`, () => {
        const pats = [0, 1, 2, 3].map(b => varied(pat[(primary + [[0, 0, 0, 1], [1, 0, 1, 0]][half][b]) % 2], b, half, D));
        const kinds = [0, 1, 2, 3].map(() => (D.random() < 0.5 ? 0 : D.random() < 0.75 ? 1 : 2));
        return { ...under(clip(notesClip(inst, spX, chordNotes(spX, inst, slots, half * 4, pats, kinds, D, oct))), inst, half), pan: -0.25 };
      });
    const shapes = K.sample(4, 2).map(i => [[0, 2, 4, 2], [0, 2, 4, 7], [0, 4, 2, 4], [7, 4, 2, 0]][i]);
    const arp = (inst, half) => once(`a${inst}${half}`, () => clip(notesClip(inst, spX, arpNotes(spX, inst, slots, half * 4, shapes[half], D))));
    const [lo, hi] = rangeOf(spX, leadX);
    // (V21: the song's own rhythms, grown from its groove's, and two short ones to close on.)
    const most = band.rhythms ? 6 : maxNotes - (sp.bpm >= 150 ? 2 : sp.bpm >= 125 ? 1 : 0);
    const mine = ownCells.filter(x => x.length <= most);
    const cells = mine.length >= 3 ? [...mine, ...shortCells] : band.rhythms ? [...band.rhythms, ...CELLS.filter(x => x.length <= 3)] : CELLS.filter(x => x.length <= most);
    const make = o => tune(K, D, { slots, cells, lo, hi }, { catchy, ...o });
    const tunes8 = [];
    const mel = (t, half) => once(`m${tunes8.indexOf(t) < 0 ? tunes8.push(t) - 1 : tunes8.indexOf(t)}${half}`, () => clip(tuneClip(spX, leadX, t, half, slots)));
    const lowBass = !bass ? null : half => once(`b${half}`, () => clip(notesClip(sp.bass, spX, bassNotes(spX, sp.bass, lines, half ? [0, 1, 0, 1] : [0, 0, 0, 1], D, half === 1 && slots[7].length > 1 && slots[7][1].deg === 4))));
    // The tune again on another instrument, `dd` scale steps away (-2 a third under it, 7 an octave over): a harmony or a doubling.
    const harm = (t, half, inst, dd) => once(`h${tunes8.indexOf(t) < 0 ? tunes8.push(t) - 1 : tunes8.indexOf(t)}${half}${inst}${dd}`, () => clip(tuneClip(spX, inst, { notes: t.notes.map(n => ({ ...n, deg: n.deg + dd })) }, half, slots)));
    return { beds, chords, arp, make, mel, harm, bass: lowBass };
  };
  const ratio = (x, g) => ({ ...x, g });
  // (Where each sits: the chords a little left, the arpeggio right, the tune in the middle.)
  const arpAt = (x, g) => ({ ...x, g, pan: 0.4 });

  // ---- base: the pieces the engine hears first, one of each role (the rest are cousins of these) ----
  // The verse: chords with the lead, then the second time through its own variant of the tune.
  const V = block(sp, rngOf(sp, 2), { maxNotes: 5, leadX: sp.lead });
  // (Its opening alone, made in a moment, so the song can start while the rest is made: lib/radio.mjs radioIntro.)
  // The intro (and the opening the radio plays while the song is made), one of three ways a song may open (V15): the
  // arpeggio over a pad with the chords in, the chords comped over the pad, or the pad up front with the arpeggio soft to one side.
  const introOf = half => {
    const ch = half ? V.chords(sp.chords, 0, 1) : V.chords(sp.chords2, 1, 0);
    // (V19: the other ways in are the chords alone, the engine adding the hats or the band: lib/engine.mjs `introDrums`.)
    if (sp.open && sp.open !== 'arp') return ratio(half ? ch : V.chords(sp.chords, 0, 0), sp.open === 'keys' ? 1.15 : 1);
    if (sp.intro === 'comp') return sum(ratio(V.beds[half], 1.1), ch);
    if (sp.intro === 'pad') return sum(ratio(V.beds[half], 1.5), arpAt(V.arp(sp.lead2, half), 0.45), ratio(ch, 0.5));
    return sum(V.arp(sp.lead2, half), ratio(V.beds[half], 1.3), ratio(ch, 0.9));
  };
  if (introOnly) return { intro: introOf(0), hat: hatPiece(twistLanes((band.hats || sp.hatsPick.map(i => HATS[i]))[0], sp.hatTwist ?? 0), sp, H, clip) };
  const tV1 = V.make({}), tV2 = V.make({ motif: tV1.motif, displace: true });
  tunes.verse1 = tV1.notes; tunes.verse2 = tV2.notes;
  // (The first verse opens bare, the tune over a held bed alone, and its chords come in at its fifth bar: the song starts small and grows.)
  const bare = !sp.open || sp.open === 'arp' || sp.open === 'keys';
  // (V21: a song's own way of filling out its first verse: as it was, thin (the tune over its bed all eight bars, the
  // chords first heard in the hook) or led by its arpeggio (the chords soft under it in the answer).)
  const AR = rngOf(sp, 13);
  const verseTex = AR.choice(['as', 'as', 'thin', 'arp']), hookTex = AR.choice(['as', 'double', 'answer']);
  const v1b = verseTex === 'thin' && bare ? sum({ ...V.beds[1], g: 0.75, pan: -0.25 }, ratio(V.mel(tV1, 1), 0.9), arpAt(V.arp(sp.lead2, 1), 0.35))
    : verseTex === 'arp' ? sum(ratio(V.chords(sp.chords2, 1, 1), 0.55), ratio(V.mel(tV1, 1), 0.9), arpAt(V.arp(sp.lead2, 1), 0.85))
    : sum(V.chords(sp.chords2, 1, 1), ratio(V.mel(tV1, 1), 0.9), arpAt(V.arp(sp.lead2, 1), 0.5));
  const verse1 = [bare ? sum({ ...V.beds[0], g: 0.75, pan: -0.25 }, ratio(V.mel(tV1, 0), 0.9)) : sum(V.chords(sp.chords, 0, 0), ratio(V.mel(tV1, 0), 0.9)), v1b];
  // (The second verse comes back changed: voices humming its tune an octave under, to one side.)
  const hum = h => ({ ...V.harm(tV2, h, humBy, -7), g: 0.3, pan: -0.3 });
  const hums = !sp.open || HUMS.has(SOUND[sp.style]);
  const verse2 = [sum(V.chords(sp.chords2, 1, 0), ratio(V.mel(tV2, 0), 0.9), arpAt(V.arp(sp.lead2, 0), 0.5), ...(hums ? [hum(0)] : [])), sum(V.chords(sp.chords, 0, 1), ratio(V.mel(tV2, 1), 0.9), ...(hums ? [hum(1)] : []))];
  const i0 = add(verse1[0], 'riff');
  add(sum(V.mel(tV2, 0), ratio(V.beds[0], 1.1)), 'phrase');
  const vBass = [V.bass(0), V.bass(1)];
  add(vBass[0], 'bass');
  // The hats: three of six, each four bars with levels, a hit left out and a turn at the end.
  const hats = (band.hats || sp.hatsPick.map(i => HATS[i])).map((lanes, k) => hatPiece(twistLanes(lanes, (sp.hatTwist ?? 0) + k), sp, H, clip));
  add(hats[0], 'hat');
  // The drums: the kit's (a kick, the heavy one with an 808 or a boom under it, the 808 or a last big hit), the snare, the tick.
  const k = sp.kit;
  const tonic808 = 28 + ((sp.key.tonic - 4 + 12) % 12);
  const kick = k?.kick || 'kick';
  add(shot(kick), 'kick');
  const subOf = tonic => (k ? sum(...k.sub.map((v, j) => ({ ...shot(v, tonic), g: j ? 0.6 : 1 }))) : shot('sub', tonic));
  add(subOf(tonic808), 'sub');
  add(sp.snare === 'both' ? sum(shot('snare'), { ...shot('clap'), g: 0.7 }) : shot(sp.snare), 'snare');
  add(shot(sp.tick), 'tick');
  const snare = k ? sp.snare : 'snare';
  // A roll of the snare getting louder, over one beat.
  const roll = emptyDrums(1);
  [3, 3, 1, 2].forEach((lv, s) => (roll.steps[snare][s] = lv));
  const rolled = clip(roll).L.subarray(0, Math.round((60 / sp.bpm) * sr));
  add({ L: rolled, R: rolled }, 'roll');
  // A fill of a whole bar: toms falling into a snare build (the song has one of two).
  const fillA = emptyDrums(1);
  for (const s of [6, 8, 10, 11]) fillA.steps.tom[s] = s === 8 ? 2 : 1;
  [12, 13, 14, 15].forEach((s, j) => (fillA.steps[snare][s] = [3, 1, 1, 2][j]));
  fillA.steps[kick][0] = 1;
  const fillB = emptyDrums(1);
  for (let s = 8; s < 16; s++) fillB.steps[snare][s] = [3, 3, 3, 3, 1, 1, 2, 2][s - 8];
  fillB.steps[kick][0] = 1; fillB.steps[kick][8] = 1;
  add(clip(fillA), 'fill');
  const base = pieces.length;
  add(clip(fillB), 'fill');

  // ---- the rest ----
  const at = add;
  const parts = {};
  // The intro (introOf, above). The verse's two parts; the verse again, its own.
  parts.intro = [at(introOf(0), 'riff'), at(introOf(1), 'riff')];
  parts.verse = [i0, at(verse1[1], 'riff')];
  parts.verse2 = verse2.map(p => at(p, 'riff'));
  at(sum(V.arp(sp.lead2, 1), ratio(V.beds[0], 1.1)), 'phrase');
  at(vBass[1], 'bass');
  for (const h of hats.slice(1)) at(h, 'hat');
  at(sum(shot(kick), { ...shot(k?.boom || 'sub', tonic808), g: 0.5 }), 'kick');
  // A crash on the first beat of each verse, hook, bridge and outro, and on the last hit: where a drummer marks a new section.
  parts.crash = at(sum({ ...shot('crash'), g: 0.6 }), 'tick');
  // A swell into every hook: the crash played backwards, one bar long, rising to the hook's first beat (the engine places it).
  {
    const c = shot('crash').L, bar = Math.round((240 / sp.bpm) * sr), w = new Float32Array(bar);
    for (let i = 0; i < bar; i++) {
      const k = bar - 1 - i;
      if (k < c.length) w[i] = c[k] * 0.55 * Math.min(1, i / (bar * 0.4));
    }
    if (!sp.open || RISES.has(SOUND[sp.style])) parts.swell = at({ L: w, R: w }, 'tick');
  }
  if (sp.open === 'beat' || sp.open === 'band') parts.introDrums = 'full';
  else if (sp.open === 'hats') parts.introDrums = 'hats';

  // The hook: another loop of chords when the spec has one, its lead, its bass. Its second time its own variant of the tune, fuller.
  const spB = { ...sp, prog: sp.progB || sp.prog };
  const HX = block(spB, rngOf(sp, 3), { catchy: true, maxNotes: 4, leadX: sp.leadB, bass: Boolean(sp.progB), own: true, bedOf: 'strings' });
  const tH1 = HX.make({ start: 'high' }), tH2 = HX.make({ motif: tH1.motif, displace: true, up: [4, 5, 6, 7] });

  tunes.hook1 = tH1.notes; tunes.hook2 = tH2.notes;
  // (Its first hook its own way too: as it was, the tune doubled an octave under by the instrument that sings with it,
  // or the answer's arpeggio given way to that instrument a third under the tune.)
  const dbl = h => (hookTex === 'double' ? [{ ...HX.harm(tH1, h, harmBy, -7), g: 0.32, pan: -0.2 }] : []);
  parts.hook = [
    at(sum(HX.chords(sp.chords2, 0, 0), HX.mel(tH1, 0), ...dbl(0)), 'riff'),
    at(sum(HX.chords(sp.chords, 1, 1), ratio(HX.mel(tH1, 1), 0.85), ...dbl(1), hookTex === 'answer' ? { ...HX.harm(tH1, 1, harmBy, -2), g: 0.3, pan: 0.3 } : arpAt(HX.arp(sp.lead2, 1), 0.6)), 'riff')
  ];
  // (The hook again, fuller: a harmony a third under its tune, on strings to one side.)
  const third = (t, h, g) => ({ ...HX.harm(t, h, harmBy, dd2), g, pan: 0.3 });
  parts.hook2 = [
    at(sum(HX.chords(sp.chords, 1, 0), ratio(HX.mel(tH2, 0), 0.9), arpAt(HX.arp(sp.lead2, 0), 0.6), third(tH2, 0, 0.38)), 'riff'),
    at(sum(HX.chords(sp.chordsC, 0, 1), ratio(HX.mel(tH2, 1), 0.9), arpAt(HX.arp(sp.lead2, 1), 0.7), third(tH2, 1, 0.38)), 'riff')
  ];
  // (Its third time a third variant: the tune's motif answered low then high, strings a sixth under it and the arpeggio held back.)
  const tH3 = HX.make({ motif: tH1.motif, displace: true, up: [2, 3, 6, 7] });
  tunes.hook3 = tH3.notes;
  const sixth = (t, h, g) => ({ ...HX.harm(t, h, harm3By, dd3), g, pan: -0.3 });
  parts.hook3 = [
    at(sum(HX.chords(sp.chordsC, 0, 0), ratio(HX.mel(tH3, 0), 0.9), sixth(tH3, 0, 0.32), arpAt(HX.arp(sp.lead2, 1), 0.45)), 'riff'),
    at(sum(HX.chords(sp.chords2, 1, 1), ratio(HX.mel(tH3, 1), 0.9), sixth(tH3, 1, 0.32), third(tH3, 1, 0.3)), 'riff')
  ];
  // The outro: the hook's chords and the first half of its tune, softly, over its pad: the song ends on what it is known by.
  parts.outro = [
    at(sum(ratio(HX.chords(sp.chords2, 0, 0), 0.7), ratio(HX.mel(tH1, 0), 0.6), ratio(HX.beds[0], 0.9)), 'riff'),
    at(sum(ratio(HX.chords(sp.chords, 1, 1), 0.6), ratio(HX.beds[1], 0.9), arpAt(HX.arp(sp.lead2, 1), 0.4)), 'riff')
  ];
  // The pre-hook: chords of its own climbing to the fifth chord (IV IV V V, or the like), the verse's lead rising over them, so the hook arrives.
  {
    const P = rngOf(sp, 7);
    const minor = sp.key.minor;
    const progP = P.choice(minor ? [[5, 5, 6, 6], [3, 3, 4, 4], [5, 6, 3, 4], [3, 5, 6, 6]] : [[3, 3, 4, 4], [5, 3, 4, 4], [1, 3, 4, 4], [3, 5, 3, 4]]);
    const Pb = block({ ...sp, prog: progP }, P, { maxNotes: 4, leadX: sp.lead, bass: false });
    const tP = Pb.make({ up: [2, 3] });
    tunes.pre = tP.notes;
    parts.pre = [at(sum(Pb.chords(sp.chords2, 0, 0), ratio(Pb.mel(tP, 0), 0.85), arpAt(Pb.arp(sp.lead2, 0), 0.55), ratio(Pb.beds[0], 0.5)), 'riff')];
  }
  parts.layer = at(sum(arpAt(HX.arp(sp.lead2, 0), 0.8), ratio(HX.beds[0], 0.2)), 'riff');
  // (Its bass follows the hook's chords only when they are not the verse's.)
  if (sp.progB) parts.hookBass = [0, 1].map(h => at(HX.bass(h), 'bass'));

  // The bridge: a loop of chords of its own, other chords, its own lead and a bass to suit; quieter, higher, longer notes.
  const spC = { ...sp, prog: sp.progC };
  const C = block(spC, rngOf(sp, 5), { maxNotes: 4, leadX: sp.leadC, own: true, bedOf: sp.bed === 'strings' ? 'pad' : 'strings' });
  const tC = C.make({ start: 5 });
  tunes.bridge = tC.notes;
  parts.bridge = [
    at(sum(C.chords(sp.chordsC, 0, 0), ratio(C.mel(tC, 0), 0.95)), 'riff'),
    at(sum(C.chords(sp.chordsC, 1, 1), ratio(C.mel(tC, 1), 0.95), arpAt(C.arp(sp.lead2, 1), 0.5)), 'riff')
  ];
  parts.bridgeBass = [0, 1].map(h => at(C.bass(h), 'bass'));

  if (lift) {
    // The last hook, lifted a step or two (or not lifted, when the song is not): the hook's tune once more, its own variant (an octave up in the answer), its own bass and 808.
    const spL = { ...spB, key: { ...sp.key, tonic: (sp.key.tonic + (sp.lift || 0)) % 12 } };
    const tonicL = 28 + ((spL.key.tonic - 4 + 12) % 12);
    const L = block(spL, rngOf(sp, 6), { catchy: true, maxNotes: 4, leadX: sp.leadB, oct: 12, own: true });
    const t3 = L.make({ motif: tH1.motif, up: [4, 5, 6, 7] });
    tunes.lift = t3.notes;
    // (The last hook the fullest: the tune doubled an octave up on vibes, soft, and its harmony under it.)
    // (V19: no vibes an octave over it: they sat at C7, the shrill top of every last hook.)
    const lift = (t, h) => [...(sp.open ? [] : [{ ...L.harm(t, h, 'vibes', 7), g: 0.2, pan: -0.35 }]), { ...L.harm(t, h, harmBy, dd2), g: 0.38, pan: 0.3 }];
    parts.lift = [
      at(sum(L.chords(sp.chords2, 0, 0), L.mel(t3, 0), arpAt(L.arp(sp.lead2, 0), 0.5), ...lift(t3, 0)), 'riff'),
      at(sum(L.chords(sp.chordsC, 1, 1), ratio(L.mel(t3, 1), 0.9), arpAt(L.arp(sp.lead2, 1), 0.7), ...lift(t3, 1)), 'riff')
    ];
    parts.liftBass = [0, 1].map(h => at(L.bass(h), 'bass'));
    parts.liftSub = at(subOf(tonicL), 'sub');
    // (V20: a song that went up a key for its last hook ends in that key: its outro dropping back down sounded like a mistake.)
    if (sp.lift) {
      const O = block(spL, rngOf(sp, 8), { catchy: true, maxNotes: 4, leadX: sp.leadB, own: true });
      const tO = O.make({ motif: tH1.motif });
      parts.outro = [
        at(sum(ratio(O.chords(sp.chords2, 0, 0), 0.7), ratio(O.mel(tO, 0), 0.6), ratio(O.beds[0], 0.9)), 'riff'),
        at(sum(ratio(O.chords(sp.chords, 1, 1), 0.6), ratio(O.beds[1], 0.9), arpAt(O.arp(sp.lead2, 1), 0.4)), 'riff')
      ];
      parts.outroLifted = true;
    }
  }
  // (`like`: for each piece after the first `base`, the one of those it is a cousin of, so the song needs hearing only those.)
  return { pieces, roles, parts, base, like: roles.slice(base).map(r => roles.indexOf(r)), tunes };
}

// The song's band as pieces and their roles: [{ L, R }], [role]. The jam's set is these
// alone. A song of the radio (`song`: true) has more after them, and `parts`, which
// pieces each section plays: a second verse, a hook of its own (another loop of chords,
// another lead, a bass to suit), the last hook lifted a step or two with its own bass and
// 808 (`lift`: false when the plan has one hook), a layer of its arpeggio.
export function radioKit(sp, sr = RADIO_SR, opts = {}) {
  // (Its drums from the groove's recorded kit, when its hits are here: lib/samples.mjs.)
  return withKit(sp.style, () => kitOf(sp, sr, opts), opts.song ? sp.drumTune ?? 1 : 1);
}
function kitOf(sp, sr, { song = false, lift = true, introOnly = false } = {}) {
  if (song) return songKit(sp, sr, { lift, introOnly });
  const R = makeRng(sp.seed ^ 0x68e31da4);
  const band = BAND[sp.style];
  const clip = c => noted(renderClip(c, sr, sp.bpm), { clip: c });
  const comp = COMP[band.comp];
  const rhythms = band.rhythms || RHYTHMS;
  const [ra, rb, rc] = [R.choice(rhythms), R.choice(rhythms), R.choice(rhythms)];
  // A soft held pad under every riff that does not hold its own chords (an off-beat stab, a pulse): no bar of a riff is ever empty.
  const bed = clip(chordClip(sp, bedFor(sp.style), COMP.held[0]));
  const under = (x, inst) => (band.comp === 'held' && HOLDS.has(inst) ? x : sum(x, { ...bed, g: 0.3 }));
  const chords = under(clip(chordClip(sp, sp.chords, comp[0])), sp.chords);
  const chords2 = under(clip(chordClip(sp, sp.chords2, comp[1])), sp.chords2);
  const melody = clip(melodyClip(R, sp, sp.lead, ra, rb));
  const melody2 = clip(melodyClip(R, sp, sp.lead, rc, ra));
  const arp = clip(arpClip(R, sp, sp.lead2));
  const pieces = [];
  const roles = [];
  const add = (p, role) => (pieces.push(p), roles.push(role));
  // The riffs: each set of chords with the arpeggio, and with each melody (none thin, so no intro sounds empty).
  add(sum(chords, { ...arp, g: 0.6 }), 'riff');
  add(sum(chords2, { ...arp, g: 0.8 }), 'riff');
  add(sum(chords2, melody), 'riff');
  add(sum(chords, { ...melody2, g: 0.9 }), 'riff');
  // The phrases (breaks, intros): a melody, the arpeggio, each over a soft held pad (so a break's rests never fall silent).
  add(sum(melody, { ...bed, g: 0.4 }), 'phrase');
  add(sum(arp, { ...bed, g: 0.4 }), 'phrase');
  for (const line of LINES[band.line]) add(clip(bassClip(sp, sp.bass, line)), 'bass');
  // The hats: eighths, sixteenths with accents, off-beat open hats (or the groove's own).
  for (const lanes of band.hats || HATS.slice(0, 3)) add(clip(hatClip(lanes, sp)), 'hat');
  // The drums: the kit's (a kick, the heavy one with an 808 or a boom under it, the 808 or a last big hit), the snare, the tick.
  const k = sp.kit;
  const tonic808 = 28 + ((sp.key.tonic - 4 + 12) % 12);
  const kick = k?.kick || 'kick';
  add(shot(kick, sr), 'kick');
  add(sum(shot(kick, sr), { ...shot(k?.boom || 'sub', sr, tonic808), g: 0.5 }), 'kick');
  add(k ? sum(...k.sub.map((v, j) => ({ ...shot(v, sr, tonic808), g: j ? 0.6 : 1 }))) : shot('sub', sr, tonic808), 'sub');
  add(sp.snare === 'both' ? sum(shot('snare', sr), { ...shot('clap', sr), g: 0.7 }) : shot(sp.snare, sr), 'snare');
  add(shot(sp.tick, sr), 'tick');
  const snare = k ? sp.snare : 'snare';
  const roll = emptyDrums(1);
  for (const s of [0, 1, 2, 3]) roll.steps[snare][s] = 3;
  const rolled = clip(roll).L.subarray(0, Math.round((60 / sp.bpm) * sr));
  add({ L: rolled, R: rolled }, 'roll');
  const fill = hatClip([['tom', [0, 3, 6]], [snare, [8, 10, 12, 13, 14, 15]], [kick, [0]], ['crash', [0], 3]]);
  add(clip(fill), 'fill');
  return { pieces, roles };
}

// Its sections, every one four or eight bars (so the four-bar loops stay on
// their chords): an intro, verse–hook pairs (pre-hooks maybe), a break or
// bridge, and an outro; about `seconds` long.
export const RING_BARS = 3.5;
// A batch song's sections at a length asked for, drawn from its seed: the
// same 種子 makes the same songs again (they were drawn at random, so a long
// one came out another song each time).
export const askedPlan = (seed, bpm, seconds) => radioPlan(makeRng(Number.isFinite(seed) ? (seed ^ 0x2c1b3c6d) >>> 0 : Math.floor(Math.random() * 1e9)), bpm, seconds, true);
export function radioPlan(R, bpm, seconds = 90, asked = false) {
  // (A length asked for: from 8 bars to 400, 8 minutes at 100 BPM. The radio's own songs: 24 to 96, 1:30 to 3:30 or so.)
  // (The last notes ring on for about RING_BARS after the outro: an asked length counts them.)
  const bars = asked ? Math.max(6, Math.min(400, Math.round(((seconds * bpm) / 240 - RING_BARS) / 2) * 2)) : Math.max(24, Math.min(96, Math.round((seconds * bpm) / 240 / 4) * 4));
  if (bars < 24) {
    // (A short one: an intro, a verse, a hook, an outro.)
    const end = bars < 8 ? 1 : 2;
    const n = Math.max(2, Math.floor((bars - 2 * end) / 2));
    return [['intro', end], ['verse', n], ['hook', bars - 2 * end - n], ['outro', end]];
  }
  if (asked) return longPlan(R, bars);
  return formPlan(R, bars);
}
// The radio's own songs: a verse–hook pair or two, a bridge (eight bars on chords and a tune of its own)
// and a break before the last hook, which may come twice. Every part is four or eight bars, so the loops stay on their chords.
// (The intro is four bars: with eight the engine may open on the hats alone for four, and they fall quiet between hits.)
// V verse, H hook, B bridge, K break (four bars); a pre-hook (four bars) may come before any hook that follows a verse.
const SHAPES = ['VH', 'VHKH', 'VHBH', 'VHVH', 'VHBKH', 'VHKHBH', 'VHVHKH', 'VHKHVH', 'VHVHBH', 'VHVHKHH', 'VHVHBKH', 'VHVHBHH', 'VHKHVHH', 'VHVHBKHH',
  // (V15: more shapes, so songs don't share one: a hook first, two verses before the first hook, a bridge after the first hook, the break late.)
  'HVHBH', 'HVHKHH', 'VVHBH', 'VVHVHKH', 'VHBVHH', 'VHVHHBH', 'VHHVHKH', 'HVHVHBKH', 'VVHBVHH', 'VHBHVHKH',
  'VHVHBVHH', 'VHVHKVHBHH', 'HVHVHBVHH', 'VHVHBHKHH', 'VVHVHBKHH', 'VHKHVHBHH', 'HVHBVHKHH'];
const SHAPE_BARS = { V: 8, H: 8, B: 8, K: 4 };
// (Every way of every shape, worked out once; and, for each length, the shapes near it: the same picks, without
// counting every way again on each song a screen draws.)
const FORM_WAYS = SHAPES.flatMap(shape => {
  const pairs = (shape.match(/VH/g) || []).length;
  const base = [...shape].reduce((a, c) => a + SHAPE_BARS[c], 0);
  const ways = [];
  for (let pre = 0; pre < 1 << pairs; pre++) {
    let pres = 0;
    for (let k = 0; k < pairs; k++) if (pre & (1 << k)) pres++;
    for (const intro of [4]) for (const outro of [4, 8]) ways.push({ shape, pre, intro, outro, total: intro + outro + base + 4 * pres });
  }
  return ways;
});
const FORM_NEAR = new Map();
function formNear(bars) {
  if (FORM_NEAR.has(bars)) return FORM_NEAR.get(bars);
  // Every shape that comes near the length wanted; a shape picked by chance among them (each shape as likely, whatever
  // its ways of pre-hooks and outros), then one of its ways. (A long song with no bridge or break is left out.)
  const near = new Map();
  let best = null;
  for (const { shape, pre, intro, outro, total } of FORM_WAYS) {
    const bad = (bars >= 40 && !/[BK]/.test(shape)) || (bars >= 56 && !shape.includes('B'));
    if (total > 96) continue;
    const way = { shape, pre, intro, outro };
    const score = Math.abs(total - bars) + (outro === 8 ? 1.5 : 0) + (bad ? 8 : 0);
    if (!best || score < best.score) best = { score, ...way };
    if (!bad && total <= bars + 4 && total >= bars - Math.max(8, bars * 0.22)) (near.get(shape) || near.set(shape, []).get(shape)).push(way);
  }
  const found = { groups: [...near.values()], best };
  FORM_NEAR.set(bars, found);
  return found;
}
export function formPlan(R, bars) {
  const names = { V: 'verse', H: 'hook', B: 'bridge', K: 'break' };
  const found = formNear(bars);
  let best = found.best;
  if (found.groups.length) {
    const ways = R.choice(found.groups);
    best = R.choice(ways);
  }
  const { shape, pre, intro, outro } = best;
  const body = [];
  let pair = 0;
  [...shape].forEach((c, k) => {
    if (c === 'H' && shape[k - 1] === 'V') {
      if (pre & (1 << pair++)) body.push(['pre', 4]);
    }
    body.push([names[c], SHAPE_BARS[c]]);
  });
  return [['intro', intro], ...body, ['outro', outro]];
}
// A length asked for: pairs, a break or a bridge between every three, so it isn't the same eight bars for minutes.
function longPlan(R, bars) {
  const pre = R.random() < 0.5;
  const unit = pre ? 20 : 16;
  const body = [];
  let pairs = 0;
  for (let used = 0; ; pairs++) {
    const gap = pairs && pairs % 3 === 0 ? 4 : 0;
    if (pairs && used + gap + unit > bars - 8) break;
    if (gap) body.push([pairs % 2 ? 'bridge' : 'break', 4]);
    body.push(['verse', 8], ...(pre ? [['pre', 4]] : []), ['hook', 8]);
    used += gap + unit;
  }
  let rest = bars - 8 - body.reduce((a, [, n]) => a + n, 0);
  const turn = [R.choice(['break', 'bridge']), 4];
  if (pairs === 1 && rest >= 12) body.push(turn, ['hook', 8]), (rest -= 12);
  else if (pairs > 1 && rest >= 4) body.splice(body.length - 1, 0, turn), (rest -= 4);
  while (rest >= 8) body.push(['hook', 8]), (rest -= 8);
  if (rest >= 4) body.splice(pre ? 3 : 2, 0, [turn[0] === 'break' ? 'bridge' : 'break', 4]);
  return [['intro', 4], ...body, ['outro', 4]];
}

// The mixer, a little different by mood.
const MIXES = {
  chill: { reverb: 0.35, delay: 0.25, pump: 0.2 },
  hype: { reverb: 0.18, delay: 0.15, pump: 0.4 },
  groove: { reverb: 0.22, delay: 0.2, pump: 0.45 },
  classic: { reverb: 0.2, delay: 0.12, pump: 0.25 },
  pop: { reverb: 0.22, delay: 0.18, pump: 0.35 },
  jazz: { reverb: 0.3, delay: 0.1, pump: 0.1 },
  world: { reverb: 0.24, delay: 0.16, pump: 0.25 }
};

// What a remix may set on a song's spec: its tempo, its lead and its two chord instruments
// (the rest follows from the seed and the groove).
export const REMIX_KEYS = ['bpm', 'lead', 'chords', 'chords2'];
// The instruments a groove's band may play: { leads, chords }.
export const bandSounds = style => ({ leads: [...(BAND[style]?.leads || [])], chords: [...(BAND[style]?.chords || [])] });
// Each song mixed a little its own way (V15): the room, the echo, the pump, the width and the parts' levels moved
// by its seed, from a stream of its own, around its groove's and mood's mix.
function songMix(seed, m) {
  const X = makeRng(seed ^ 0x7c5e2b11);
  const by = (v, lo, hi) => v * (lo + (hi - lo) * X.random());
  const db = (v, d) => v + (X.random() * 2 - 1) * d;
  return { ...m, reverb: by(m.reverb, 0.6, 1.5), delay: by(m.delay, 0.4, 1.6), pump: by(m.pump, 0.6, 1.4), width: Math.min(1, by(m.width, 0.6, 1.6)), keys: db(m.keys, 2), bass: db(m.bass, 1.5), drums: db(m.drums, 1.5), hats: db(m.hats - 1.5, 2.5) };
}
// Easy on the ears (V18): long listening tires on the bite between 2 and 5 kHz and on a bright top, more than on
// loudness. The whole song, mix and stems alike (so they still sum), gets a gentle shelf down over 7 kHz, and a
// broad dip at 3.2 kHz as deep as the song is sharp: its 2–5 kHz against its 200 Hz–2 kHz brought down to about
// -10 dB (1 to 8 dB of dip), so a bright groove is evened out with a warm one. The first track is the one heard.
// In place.
const SHARP = -10;
export function eased(tracks, sr) {
  const [mix] = tracks;
  const n = mix.L.length;
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) mono[i] = (mix.L[i] + (mix.R ?? mix.L)[i]) / 2;
  const energy = (lo, hi) => {
    const x = Float32Array.from(mono);
    biquad(x, rbj('hp', lo, 0.7, 0, sr));
    biquad(x, rbj('lp', hi, 0.7, 0, sr));
    let e = 0;
    for (let i = 0; i < n; i++) e += x[i] * x[i];
    return e;
  };
  const bite = 10 * Math.log10((energy(2000, 5000) + 1e-12) / (energy(200, 2000) + 1e-12));
  const dip = -Math.min(8, Math.max(1, 1 + (bite - SHARP) * 1.4));
  const filters = [rbj('peak', 3200, 0.8, dip, sr), rbj('shelf', 7000, 0.7, -2.5, sr)];
  let peak = 0;
  for (const t of tracks)
    for (const x of t.R && t.R !== t.L ? [t.L, t.R] : [t.L])
      for (const f of filters) biquad(x, f);
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(mix.L[i]), Math.abs((mix.R ?? mix.L)[i]));
  // (A dip can lift a peak a hair: back under the ceiling, every track alike.)
  if (peak > 0.891) for (const t of tracks) for (const x of t.R && t.R !== t.L ? [t.L, t.R] : [t.L]) for (let i = 0; i < x.length; i++) x[i] *= 0.891 / peak;
  return dip;
}
// A filter's coefficients (the Audio EQ Cookbook's): a high- or low-pass, a peak, a high shelf. -> [b0, b1, b2, a1, a2]
function rbj(kind, f, q, db, sr) {
  const w = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr, cs = Math.cos(w), sn = Math.sin(w), A = 10 ** (db / 40);
  let b, a;
  if (kind === 'peak') {
    const al = sn / (2 * q);
    b = [1 + al * A, -2 * cs, 1 - al * A];
    a = [1 + al / A, -2 * cs, 1 - al / A];
  } else if (kind === 'shelf') {
    const al = (sn / 2) * Math.sqrt((A + 1 / A) * (1 / q - 1) + 2), r = 2 * Math.sqrt(A) * al;
    b = [A * (A + 1 + (A - 1) * cs + r), -2 * A * (A - 1 + (A + 1) * cs), A * (A + 1 + (A - 1) * cs - r)];
    a = [A + 1 - (A - 1) * cs + r, 2 * (A - 1 - (A + 1) * cs), A + 1 - (A - 1) * cs - r];
  } else {
    const al = sn / (2 * q), k = kind === 'hp' ? 1 + cs : 1 - cs;
    b = kind === 'hp' ? [k / 2, -k, k / 2] : [k / 2, k, k / 2];
    a = [1 + al, -2 * cs, 1 - al];
  }
  return [b[0] / a[0], b[1] / a[0], b[2] / a[0], a[1] / a[0], a[2] / a[0]];
}
function biquad(x, [b0, b1, b2, a1, a2]) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    x[i] = y;
  }
}
// The song's level by section, as a band plays it: the verses held back, the pre-hook rising into the hook, the hooks
// full, the bridge between (a beat's glide at each change). On the mix and its stems alike.
const LEVEL = { verse: 0.78, bridge: 0.86 };
function shape(song, bpm) {
  const { audio, stems, info } = song;
  const sr = audio.sr, bar = (240 / bpm) * sr, glide = Math.round(bar / 4);
  const at = [];
  let b = 0;
  for (const [t, L] of info.plan) at.push({ t, from: Math.round(b * bar), to: Math.round((b += L) * bar) });
  const levelOf = k => LEVEL[at[k]?.t] ?? 1;
  const tracks = [audio, ...Object.values(stems || {})];
  at.forEach(({ t, from, to }, k) => {
    const g0 = levelOf(k), prev = k ? levelOf(k - 1) : g0;
    for (let i = from; i < to; i++) {
      // (The pre-hook climbs from the verse's level to the hook's; elsewhere the last level glides into this one.)
      const g = t === 'pre' ? prev + (1 - prev) * ((i - from) / (to - from)) : i - from < glide && prev !== g0 && at[k - 1]?.t !== 'pre' ? prev + (g0 - prev) * ((i - from) / glide) : g0;
      if (g === 1) continue;
      for (const x of tracks) {
        if (i < x.L.length) x.L[i] *= g;
        if (x.R !== x.L && i < x.R.length) x.R[i] *= g;
      }
    }
  });
}

// The parts a remix may leave out, and the pieces each is.
export const PART_LIST = ['drums', 'bass', 'melody'];
const PART_ROLES = { drums: ['beat', 'hat', 'fill', 'kick', 'snare', 'tick', 'roll', 'sub'], bass: ['bass', 'sub'], melody: ['riff', 'phrase'] };
// One song. -> { audio, info } (info: makeSong's, and the spec's key, mood and plan)
// (20, 2026-11-10: tunes built from a motif and kept off the chords' half steps; songs kept from 19 are made again.)
// (21, 2026-11-10: a song's own loops, rhythms and hook harmony; its ring kept with it, not mixed into the next: songs kept from 20 started on the last one's crash.)
export const RADIO_V = 21;
export function radioSong(spec, sr = RADIO_SR, stems = false) {
  const { seed, mood = 'all', style = null } = spec;
  const over = REMIX_KEYS.filter(k => spec[k] != null).map(k => [k, spec[k]]);
  const sp = Object.assign(radioSpec(seed, mood, style), Object.fromEntries(over));
  if (sp.songMode) sp.mode = sp.songMode;
  if (sp.songShuffle) sp.shuffle = sp.songShuffle;
  // (A remix's key, parts and fade: `shift` semitones, the parts left out, the outro fading away.)
  const shift = Number.isFinite(spec.shift) ? Math.max(-6, Math.min(6, Math.round(spec.shift))) : 0;
  if (shift) sp.key = { ...sp.key, tonic: (sp.key.tonic + shift + 12) % 12 };
  const mute = Array.isArray(spec.mute) ? PART_LIST.filter(p => spec.mute.includes(p)) : [];
  const fade = spec.fade === true;
  const R = makeRng(seed ^ 0x1b873593);
  // (`seconds`: a length asked for, 0:30 to 8:00, in place of the song's own.)
  const asked = Number.isFinite(spec.seconds);
  const plan = radioPlan(R, sp.bpm, asked ? spec.seconds : sp.seconds, asked);
  const { pieces, roles, parts: arrange, base, like } = radioKit(sp, sr, { song: true, lift: plan.filter(([t]) => t === 'hook').length > 1 });
  // (Hearing the first pieces is enough: the rest are the same lengths, in other chords.)
  const heard = analyzeRecording(pieces.slice(0, base), sr, { bpm: sp.bpm });
  const analysis = { ...heard, analyses: [...heard.analyses, ...like.map(i => heard.analyses[i])], loops: [...heard.loops, ...like.map(i => heard.loops[i])], roles: [...heard.roles, ...like.map(i => heard.roles[i])] };
  // (A part left out: its pieces silent, after they're heard, so the song is arranged as it was. With no drums, nothing pumps.)
  const quiet = new Set(mute.flatMap(p => PART_ROLES[p]));
  const played = quiet.size ? pieces.map((p, i) => (quiet.has(roles[i]) ? { L: new Float32Array(p.L.length), R: new Float32Array(p.L.length) } : p)) : pieces;
  const song = makeSong(played, sr, seed, {
    analysis, roles, bpm: sp.bpm, styles: moodStyles(mood), style: sp.style,
    humanize: (MOODS[mood]?.humanize ?? 100) / 100, plan, ...(sp.songShuffle ? { shuffle: sp.songShuffle } : {}), mix: mixOf({ ...songMix(seed, { ...MIX, ...MIXES[mood], ...BAND[sp.style].mix }), ...(mute.includes('drums') ? { pump: 0 } : {}), ...(fade ? { fade: true } : {}) }), stems, arrange, varied: sp.dress, key: sp.key
  });
  shape(song, sp.bpm);
  eased([song.audio, ...Object.values(song.stems || {})], sr);
  // (A remix's own choices ride along in `radio`, so the song is made again as it was. `v`: the
  // engine that made it; a song kept from before RADIO_V is cut from its own sound, not made again.)
  // (`events`, `roles` and each piece's `tune`: what plays when, for the game's charts.)
  return { audio: song.audio, stems: song.stems, events: song.events, roles, tunes: pieces.map(p => p.tune || null), info: { ...song.info, key: sp.key, mood, radio: { seed, mood, style: sp.style, ...Object.fromEntries(over), ...(asked ? { seconds: spec.seconds } : {}), ...(shift ? { shift } : {}), ...(mute.length ? { mute } : {}), ...(fade ? { fade } : {}), v: RADIO_V } } };
}

// A song's opening, eight bars, made in a fraction of the time the song takes: its arpeggio over its pad and
// chords, its first hats, opening up as the song's intro does, at about the intro's level. The radio plays
// it (round again if need be) while the song is made, and the song comes in after it at its own ninth bar
// (`start`). Only for a song as it is (no remix). -> { audio, info, bars, seconds (the whole song's, about) }
export const OPENING_BARS = 8;
export function radioIntro(spec, sr = RADIO_SR) {
  const { seed, mood = 'all', style = null } = spec;
  const sp = radioSpec(seed, mood, style);
  if (sp.songMode) sp.mode = sp.songMode;
  if (sp.songShuffle) sp.shuffle = sp.songShuffle;
  const plan = radioPlan(makeRng(seed ^ 0x1b873593), sp.bpm, sp.seconds, false);
  const { intro, hat } = radioKit(sp, sr, { song: true, introOnly: true });
  // (Eight bars: long enough on a phone for the song to be made behind it, so it seldom has to go round.)
  const B = (60 / sp.bpm) * sr, n = Math.round(OPENING_BARS * 4 * B);
  const into = (x, bL, bR, g = 1) => {
    for (let i = 0; i < n; i++) (bL[i] += x.L[i % x.L.length] * g), (bR[i] += x.R[i % x.R.length] * g);
    return true;
  };
  const { L, R } = mixBuses((bus, bL, bR) => (bus === 'keys' ? into(intro, bL, bR) : bus === 'hats' ? into(hat, bL, bR) : false), { sr, B, n, plan: [['intro', 0, 4]], mix: mixOf({ ...MIXES[mood], ...BAND[sp.style].mix }) });
  eased([{ L, R }], sr);
  // (At about the level a song's intro plays at: its RMS -20 dB, never past -1 dB.)
  let e = 0, peak = 0;
  for (let i = 0; i < n; i++) (e += (L[i] * L[i] + R[i] * R[i]) / 2), (peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])));
  const rms = Math.sqrt(e / n);
  const g = rms > 0 ? Math.min(10 ** (-20 / 20) / rms, 0.89 / peak) : 1;
  for (let i = 0; i < n; i++) (L[i] *= g), (R[i] *= g);
  const bars = plan.reduce((a, [, b]) => a + b, 0);
  return { audio: { sr, L, R }, bars: OPENING_BARS, seconds: (bars * 240) / sp.bpm, info: { style: sp.style, bpm: sp.bpm, key: sp.key, mood, plan, radio: { seed, mood, style: sp.style, v: RADIO_V } } };
}

// Where the song is cut for the next one to come in: just before its last
// hit (the downbeat after the outro). -> samples
export const cutOf = (info, sr) => Math.max(1, Math.round(((info.bars * 4 * 60) / info.bpm - 0.06) * sr));

// One stretch of the radio: the song from its start to its cut, its first
// moments under the last song's ring (`tail`, what came after that one's
// cut), the song rising in over them. The ring passes untouched; a peak the
// two make together is eased under full scale. -> { L, R, tail }
export function segment(audio, cut, tail = null) {
  const sr = audio.sr;
  const n = Math.min(cut, audio.L.length);
  const L = audio.L.slice(0, n);
  const R = audio.R === audio.L ? L.slice() : audio.R.slice(0, n);
  if (tail) {
    const m = Math.min(n, tail.L.length);
    const rise = Math.max(1, Math.min(m, Math.round(1.2 * sr)));
    for (let j = 0; j < m; j++) {
      const g = j < rise ? Math.sin((j / rise) * (Math.PI / 2)) : 1;
      L[j] = soft(L[j] * g + tail.L[j]);
      R[j] = soft(R[j] * g + tail.R[j]);
    }
  }
  const end = audio.L.length;
  return { L, R, tail: { L: audio.L.slice(n, end), R: audio.R.slice(n, end) } };
}
// Under 0.9 as it was; above, bent smoothly towards 1.
const soft = x => (Math.abs(x) <= 0.9 ? x : Math.sign(x) * (0.9 + 0.1 * Math.tanh((Math.abs(x) - 0.9) / 0.1)));

// Where the radio can wait for the next song without stopping: back from the
// outro's start to the last hook's (both bar lines). -> { from, to } in seconds
export function holdOf(info) {
  const bar = (60 * 4) / info.bpm;
  let at = 0;
  let hook = null;
  let outro = null;
  for (const [t, n] of info.plan) {
    if (t === 'hook') hook = at;
    if (t === 'outro') outro = at;
    at += n;
  }
  return hook == null || outro == null ? null : { from: hook * bar, to: outro * bar };
}
