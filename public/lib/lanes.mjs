// 樂器's drum grid and the songs' kits, the one in the other's words: which
// lane each of a kit's sounds is on (kick, snare, hat, …), what a lane sounds
// like on a genre's kit, and what stands in for a lane that kit has nothing
// for. The grid's drums (lib/make.mjs gridKit), a beat of your own in a song
// (lib/own.mjs), a song's MIDI and its game all read it here. No DOM.
//
//   laneOf(style, sound)   the lane a kit's sound is on ('k' -> 'kick'), or null
//   lanesOf(song)          a kit's lanes: Map lane -> { s, part }, the sound and the channel it's played on
//   spareOf(lane)          for a lane that kit hasn't: { sound, db }
//   kindOf(lane)           'low' | 'mid' | 'top' | 'tom' | 'crash': what it does in a beat

import { ALL_DRUMS, voice } from './synth.mjs';

// A kit's sounds (lib/songs/) as the grid's lanes: the ones every kit shares, then what each genre calls its own.
const LANE = {
  k: 'kick', s: 'snare', x: 'rim', h: 'hat', p: 'hat', o: 'open', z: 'shaker', r: 'ride', b: 'ride', t: 'tom', m: 'tom', f: 'tom',
  bk: 'kick', bs: 'snare', bx: 'rim', bh: 'hat', bp: 'hat', bo: 'open', br: 'ride', bm: 'tom', bf: 'tom'
};
const OWN = {
  kpop: { s: 'clap', p: 'rim' }, house: { s: 'clap', p: 'rim', q: 'conga' }, trap: { s: 'clap', p: 'rim', q: 'snap' }, dembow: { p: 'bongo', q: 'conga' },
  citypop: { q: 'tamb' }, synthwave: { p: 'clap' }, bossa: { t: 'conga', m: 'conga', f: 'conga' }, chinese: { q: 'perc' }
};
// (A lane's own name with a = before it, =2 for a second one: a beat of your own in a song, lib/own.mjs.)
export const laneOf = (style, sound) => (sound[0] === '=' ? sound.replace(/^=2?/, '') : OWN[style]?.[sound] || LANE[sound] || null);

// Which of a kit's sounds each lane is played with, and on which of the band's channels. (Its own drums first, then a
// break's; of its toms the high one.)
const ORDER = 'ksxhozpqrctmf', rank = s => (s.length > 1 ? 99 : ORDER.indexOf(s));
export function lanesOf(song) {
  const channel = {}, lanes = new Map();
  for (const p of song.parts) if (p.play === 'drums') for (const q of p.notes) channel[q.s] ||= p;
  for (const s of Object.keys(channel).sort((a, b) => rank(a) - rank(b))) { const lane = laneOf(song.style, s); if (lane && !lanes.has(lane)) lanes.set(lane, { s, part: channel[s] }); }
  return lanes;
}

// The lanes a genre's kit has no sound for: one from another kit, else the grid's own (lib/synth.mjs); `db`, how loud beside a kick.
const hit = (rec, db, hz) => ({ sound: { layers: [{ rec, ...(hz ? { eq: [['hp', hz, 0, 0.7]] } : {}) }], db: 0 }, db });
const SPARE = {
  rim: hit('punk.side', -9), open: hit('brk.open', -13, 4000), ride: hit('brk.ride', -13), crash: hit('punk.crash', -12, 400), tom: hit('brk.tomM', -4), shaker: hit('perc.shaker1', -18, 3500),
  conga: hit('perc.conga2', -10), bongo: hit('perc.bongo1', -10), clave: hit('perc.claves1', -14, 400), tamb: hit('perc.tamb1', -17, 3000)
};
const MADE = { kick: 0, snare: -3, clap: -4, hat: -14, open: -13, snap: -8, cowbell: -11, perc: -11, timbale: -8, cajon: -4, tabla: -7, guiro: -15, agogo: -12, dhol: -4, brush: -9, rkick: 0, rsnare: -2, hardkick: 0, chipk: 0, chipn: -3, chiph: -14, gong: -9, sub: 0 };
export const SPARES = Object.keys(SPARE);
export const spareOf = lane => (SPARE[lane] ||= { sound: { layers: [{ made: (_, sr) => { const x = voice(lane, 36, sr, 0.25, 0.8); return { L: x, R: x }; } }], db: 0 }, db: MADE[lane] ?? -8 });

const KIND = { kick: 'low', sub: 'low', rkick: 'low', hardkick: 'low', chipk: 'low', snare: 'mid', clap: 'mid', snap: 'mid', rsnare: 'mid', chipn: 'mid', brush: 'mid', rim: 'mid', tom: 'tom', timbale: 'tom', dhol: 'tom', cajon: 'tom', crash: 'crash', gong: 'crash' };
export const kindOf = lane => KIND[lane] || (ALL_DRUMS.includes(lane) ? 'top' : null);
