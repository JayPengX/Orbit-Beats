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

export const SONGS = { kpop, punk, dnb, dembow, house, hiphop, trap, lofi };

// (`bpm`, `key`, `band`, `hook`, `loop`: asked for, in place of the song's own: a remix, or a check.)
export function writeSong({ seed, style, ...ask }) {
  if (!SONGS[style]) throw new Error(`no songs written for ${style}`);
  const score = SONGS[style].write(makeRng(seed ^ 0x2f6e2b1), ask);
  score.style = style; score.seed = seed;
  return score;
}
