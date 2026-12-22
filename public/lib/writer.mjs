// A song, written: a seed and a genre in, a score out (lib/band.mjs plays
// it). It chooses among whole parts written by hand, one file a genre in
// lib/songs/, and lays them out as a song; it never makes up a note. No DOM.
//
//   writeSong({ seed, style }) -> score

import { makeRng } from '../engine.mjs';
import * as kpop from './songs/kpop.mjs';
import * as punk from './songs/punk.mjs';
import * as dnb from './songs/dnb.mjs';
import * as dembow from './songs/dembow.mjs';
import * as house from './songs/house.mjs';
import * as hiphop from './songs/hiphop.mjs';
import * as trap from './songs/trap.mjs';
import * as lofi from './songs/lofi.mjs';
import * as citypop from './songs/citypop.mjs';
import * as synthwave from './songs/synthwave.mjs';
import * as chiptune from './songs/chiptune.mjs';
import * as jazz from './songs/jazz.mjs';
import * as bossa from './songs/bossa.mjs';
import * as ballad from './songs/ballad.mjs';
import * as ambient from './songs/ambient.mjs';
import * as chinese from './songs/chinese.mjs';

export const SONGS = { kpop, punk, dnb, dembow, house, hiphop, trap, lofi, citypop, synthwave, chiptune, jazz, bossa, ballad, ambient, chinese };

// (`bpm`, `shift`, `seconds`, `band`, `hook`, `loop`, `verse`: asked for, in place of the song's own: a remix, or a check.
// `jam`: its verse on its hook's chords, for the pads of 即興.)
export function writeSong({ seed, style, ...ask }) {
  const score = write(seed, style, ask);
  score.style = style; score.seed = seed;
  return score;
}
// What a song is without writing it, in a fraction of a millisecond: { style, seed, bpm, key (half steps from C major or
// A minor), minor, sections, beats, band, hook, loop }
export const factsOf = ({ seed, style, ...ask }) => ({ style, seed, ...write(seed, style, { ...ask, facts: true }) });
function write(seed, style, ask) {
  if (!SONGS[style]) throw new Error(`no songs written for ${style}`);
  // (`hook` as 'kpop/breeze': another genre's, a remix keeps the song's tune. Nearly all of them sit on every genre's chords.)
  const [from, id] = String(ask.hook || '').split('/'), tune = id && SONGS[from]?.BOOK.hooks.find(h => h.id === id);
  return SONGS[style].write(makeRng(seed ^ 0x2f6e2b1), tune ? { ...ask, tune } : ask);
}
// How slow and how fast a genre's songs go: [lo, hi] BPM.
const paces = new Map();
export function tempoOf(style) {
  if (!paces.has(style)) {
    const { BOOK: { bpm, beats = {} }, BANDS } = SONGS[style], all = [bpm, ...Object.values(beats).map(b => b.bpm), ...BANDS.map(b => b.bpm)].filter(Array.isArray);
    paces.set(style, [Math.min(...all.map(x => x[0])), Math.max(...all.map(x => x[1]))]);
  }
  return paces.get(style);
}
