// 即興's built-in set: one of the radio's songs (lib/writer.mjs) taken apart
// into sixteen pads, so the tab plays the moment it opens, with nothing
// recorded. A set is { seed, style }: the song of that number, so a take is
// made again from those two. Its hook's and its verse's parts are loops, all
// on the same chords, so any of them sound right together; one of a group
// plays at a time (the chords, the tunes, the bass lines, the closed hats,
// the beats). The rest are its kit, a drum a pad. Who plays what is here; the
// notes and the sound are lib/jamband.mjs's and lib/make.mjs's. No DOM.

import { STYLE_ORDER, makeRng } from '../engine.mjs';
import { isOld, newSeed, seedFrom, songOf } from './radio.mjs';
import { SONGS } from './writer.mjs';
import { INSTRUMENT_NAMES, DRUM_NAMES } from './synth.mjs';

// The grooves offered, every one, the most played first.
export const SET_STYLES = STYLE_ORDER;
// The set's pieces: four of chords and tunes, the verse's beat and the hook's, two bass lines, three of hats, then the single hits.
export const BAND_ROLES = ['riff', 'riff', 'riff', 'riff', 'beat', 'beat', 'bass', 'bass', 'hat', 'hat', 'hat', 'kick', 'kick', 'sub', 'snare', 'tick', 'roll', 'fill'];
export const BEATS = { verse: 4, hook: 5 };

// Who of the band plays each pad: the chords, the figure on them, the tune, another tune, the bass.
const CAST = {
  '': { chords: ['chords', 'pad'], figure: ['riff'], tune: ['lead'], other: ['soft'], bass: ['bass'] },
  punk: { chords: ['gtrL', 'gtrR'], figure: ['pick'], other: ['harm'] },
  dnb: { chords: ['keys', 'pad'], tune: ['bell'], bass: ['sub', 'reese'] },
  citypop: { chords: ['chords', 'chops'], figure: ['pad'] },
  jazz: { chords: ['chords'], figure: ['pad'], other: ['talk'] },
  bossa: { chords: ['chords'], figure: ['pad'] },
  ballad: { figure: ['riff', 'left'] },
  ambient: { chords: ['pad'], figure: ['riff', 'glint'] }
};
export const castOf = style => ({ ...CAST[''], ...CAST[style] });
// The genres with an open hat of their own over the beat; the others get a shaker.
const OPEN = new Set(['kpop', 'house', 'trap', 'synthwave', 'chiptune', 'dnb', 'punk']);

// ---- What a set is, known before its sound is made ----

// What a part is played on, as people say it.
const ON = { rhodes: 'rhodes', wurli: 'keys', fm: 'keys', cp80: 'keys', felt: 'piano', piano: 'piano', clean: 'guitar', nylon2: 'nylon', tranh: 'guzheng', erhu2: 'erhu', flute2: 'flute', vibes2: 'vibes', ens: 'strings', upright: 'upright', bass: 'bass' };
const SAID = { synth: ['合成器', 'Synth'], chime: ['鐘聲', 'Bells'], low: ['808', '808'], guitar: ['電吉他', 'Electric guitar'], whistle: ['口哨', 'Whistle'] };
// (Sounds made here in a real instrument's likeness.)
const LIKE = { 'house/organ': { chords: 'organ' }, 'jazz/guitar': { chords: 'organ' }, 'kpop/air': { lead: 'whistle' }, 'dembow/marimba': { riff: 'marimba', soft: 'marimba' } };
export function instrumentOf(style, band, id) {
  const spec = SONGS[style].BANDS.find(b => b.id === band)?.parts[id], one = Array.isArray(spec) ? spec[0] : spec;
  const like = LIKE[`${style}/${band}`]?.[id];
  return !one ? null : like ? INSTRUMENT_NAMES[like] || SAID[like] : one.play === 'tape' ? INSTRUMENT_NAMES[ON[one.inst]] || SAID.synth : SAID[one.play] || SAID.synth;
}
// Whether the band's bass is an 808 (a kick with a long note of its own).
const is808 = (style, band) => { const b = SONGS[style].BANDS.find(x => x.id === band)?.parts.bass; return Boolean((Array.isArray(b) ? b[0] : b)?.p?.drop); };

// A set as the screen needs it: { seed, style, bpm, key, band, bars (its chords go round in), names }
export function specOf(set) {
  const { seed, style } = setOf(set), song = songOf({ seed, style }), who = castOf(style), on = id => instrumentOf(style, song.band, id);
  const bars = SONGS[style].BOOK.loops.find(l => l.id === song.loop).chords.reduce((a, c) => a + c.bars, 0);
  return { seed, style, bpm: song.bpm, key: song.key, band: song.band, bars: bars > 4 ? 8 : 4, open: OPEN.has(style), low: is808(style, song.band), held: who.figure[0] === 'pad', names: { chords: on(who.chords[0]), figure: on(who.figure[0]), tune: on(who.tune[0]), other: on(who.other[0]) } };
}
// A set made whole: one kept on the phone from before the new band is the new one of its number; a wrong one, the first groove's.
export function setOf(x) {
  const n = Number.isInteger(x?.seed) && x.seed >= 0 && x.seed <= 4294967295 ? x.seed : 1;
  return { seed: isOld(n) ? seedFrom(n) : n, style: STYLE_ORDER.includes(x?.style) ? x.style : SET_STYLES[0] };
}
// The dice: a fresh set on a groove other than this one's.
export const diceSet = (from, seed = newSeed()) => ({ seed, style: makeRng(seed).choice(SET_STYLES.filter(s => s !== from?.style)) });

// ---- The pads ----

// Four rows of four: drums, more drums, the beat's loops, the music.
// fam: the pad's colour; group: one of it plays at a time; loop: its length in beats ('round': as long as the chords go round).
const LAYOUT = [
  { i: 11, fam: 'drum', name: () => DRUM_NAMES.kick },
  { i: 14, fam: 'drum', name: () => DRUM_NAMES.snare },
  { i: 15, fam: 'drum', name: () => DRUM_NAMES.hat },
  { i: 13, fam: 'drum', name: sp => (sp.low ? DRUM_NAMES.sub : DRUM_NAMES.crash) },
  { i: 12, fam: 'drum', name: () => ['重拍', 'Boom'] },
  { i: 16, fam: 'drum', name: () => ['滾奏', 'Roll'] },
  { i: 17, fam: 'drum', name: () => ['過門', 'Fill'] },
  { i: 10, fam: 'hat', loop: 4, name: sp => (sp.open ? DRUM_NAMES.open : DRUM_NAMES.shaker) },
  { i: 8, fam: 'hat', loop: 16, group: 'hat', name: () => ['主歌鈸', 'Verse hats'] },
  { i: 9, fam: 'hat', loop: 16, group: 'hat', name: () => ['副歌鈸', 'Hook hats'] },
  { i: 6, fam: 'bass', loop: 'round', group: 'bass', name: () => ['副歌貝斯', 'Hook bass'] },
  { i: 7, fam: 'bass', loop: 'round', group: 'bass', name: () => ['主歌貝斯', 'Verse bass'] },
  { i: 0, fam: 'chords', loop: 'round', group: 'chords', name: () => ['副歌和弦', 'Hook chords'], on: 'chords' },
  { i: 1, fam: 'chords', loop: 'round', group: 'chords', name: sp => (sp.held ? ['長音', 'Held chords'] : ['點綴', 'Riff']), on: 'figure' },
  { i: 2, fam: 'melody', loop: 32, group: 'melody', name: () => ['副歌旋律', 'Hook tune'], on: 'tune' },
  { i: 3, fam: 'melody', loop: 32, group: 'melody', name: () => ['第二旋律', 'Second tune'], on: 'other' }
];
// The pads of a set: [{ i, role, loop, beats, fam, name: [zh, en], sub: [zh, en] | null, group, phase }], and its two
// beats, `hidden`: loops the drums' switch starts, not pads.
// A loop of the set keeps step with the chords (phase): joined on a later bar it plays from that bar of itself.
export function bandPads(sp) {
  const beats = p => (p.loop === 'round' ? sp.bars * 4 : p.loop || 4), pad = p => ({ i: p.i, role: BAND_ROLES[p.i], loop: Boolean(p.loop), beats: beats(p), fam: p.fam, name: p.name(sp), sub: (p.on && sp.names[p.on]) || null, group: p.group || null, phase: Boolean(p.loop) });
  return [...LAYOUT.map(pad), ...Object.values(BEATS).map(i => ({ ...pad({ i, fam: 'drum', loop: 16, group: 'beat', name: () => DRUM_NAMES.kick }), hidden: true }))];
}
// The colour of a kit's pad, by its role.
export const FAMILY = { riff: 'chords', phrase: 'melody', bass: 'bass', beat: 'drum', hat: 'hat', fill: 'drum', kick: 'drum', sub: 'drum', snare: 'drum', roll: 'drum', tick: 'drum' };

// A take's hits on another set (a remix): its loops come round as that one's do, longer or shorter, in the stretches they
// played, all keeping step; single hits stay where they were. `was`, `now`: the two sets, as specOf gives them.
export function recast(hits, was, now) {
  const from = new Map(bandPads(was).map(p => [p.i, p])), to = new Map(bandPads(now).map(p => [p.i, p])), loops = hits.filter(h => from.get(h.i)?.loop), out = hits.filter(h => !from.get(h.i)?.loop).map(h => ({ ...h }));
  const long = loops.reduce((a, h) => (!a || from.get(h.i).beats > from.get(a.i).beats ? h : a), null), zero = long ? long.beat - (long.off || 0) : 0, spans = new Map();
  // (A loop's hits, each where the one before it ends, are one stretch of it playing.)
  for (const h of [...loops].sort((a, b) => a.beat - b.beat)) {
    const end = h.beat + (h.len ?? from.get(h.i).beats - (h.off || 0)), list = spans.get(h.i) || spans.set(h.i, []).get(h.i), last = list.at(-1);
    if (last && Math.abs(last.end - h.beat) < 1e-6 && last.g === h.g) last.end = end;
    else list.push({ at: h.beat, end, g: h.g });
  }
  for (const [i, list] of spans) for (const { at, end, g } of list) {
    const beats = to.get(i).beats;
    for (let t = at; t < end - 1e-6; ) {
      const off = (((t - zero) % beats) + beats) % beats, len = Math.min(beats - off, end - t);
      out.push({ i, beat: t, ...(off > 1e-6 && { off }), ...(len < beats - off && { len }), ...(g != null && { g }) });
      t += len;
    }
  }
  return out.sort((a, b) => a.beat - b.beat);
}
