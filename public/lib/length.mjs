// A song's length as people say it: minutes and seconds (0:30 to 8:00), never bars.
// Bars are worked out from the tempo when the song is made.
import { makeRng } from '../engine.mjs';

export const LENGTH_MIN = 30;
export const LENGTH_MAX = 480;
export const LENGTH_STEP = 10;
export const LENGTH_PRESETS = [30, 60, 120, 180, 240, 360];
export const clampLength = v => (Number.isFinite(+v) ? Math.max(LENGTH_MIN, Math.min(LENGTH_MAX, Math.round(+v / LENGTH_STEP) * LENGTH_STEP)) : 60);
// 90 -> "1:30"
// (Rounded once, as a whole: minutes floored and seconds rounded apart, 59.5
// read 0:00 and 119.6 read 1:00, the player's clock a minute short each turn.)
export const clock = s => {
  const n = Math.round(Math.max(0, s || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};
// Whole bars for a length at a tempo (an even number, 8 or more).
export const barsFor = (seconds, bpm) => Math.max(8, Math.round((seconds * bpm) / 240 / 2) * 2);
// How a kit's batch asks the engine for it: up to 64 bars, a range of a bar or two (the
// engine draws a form that fits); longer, no range: a plan of sections (askedPlan).
export function kitLength(seconds, bpm) {
  const bars = barsFor(seconds, bpm);
  return bars <= 64 ? { minBars: Math.max(8, bars - 2), maxBars: bars, plan: null } : { minBars: 25, maxBars: 29, plan: true };
}
// Those sections, at a length asked for, drawn from the batch's seed (the same 種子 makes the same songs again): verse and
// hook pairs, a break or a bridge between every three, so it isn't the same eight bars for minutes; every one of them four
// or eight bars, so four-bar loops stay on their chords. (The last notes ring on for RING_BARS after the ending: counted.)
export const RING_BARS = 3.5;
export function askedPlan(seed, bpm, seconds) {
  const R = makeRng(Number.isFinite(seed) ? (seed ^ 0x2c1b3c6d) >>> 0 : Math.floor(Math.random() * 1e9)), bars = Math.max(6, Math.min(400, Math.round(((seconds * bpm) / 240 - RING_BARS) / 2) * 2));
  if (bars < 24) {
    // (A short one: an intro, a verse, a hook, an outro.)
    const end = bars < 8 ? 1 : 2, n = Math.max(2, Math.floor((bars - 2 * end) / 2));
    return [['intro', end], ['verse', n], ['hook', bars - 2 * end - n], ['outro', end]];
  }
  const pre = R.random() < 0.5, unit = pre ? 20 : 16, body = [];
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
// Tempo in everyday words: 慢 / 中 / 快 (Slow / Medium / Fast).
export const speedKey = bpm => (bpm < 95 ? 'slow' : bpm < 125 ? 'mid' : 'fast');
