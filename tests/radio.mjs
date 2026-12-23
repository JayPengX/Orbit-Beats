// What the never-silent tests share: a song of each genre as the radio plays it, and how loud it is moment by moment.
// (Node has no decoder for the recordings: the songs here are played by the sounds the band makes in their place, as on a
// phone with no connection.)
import { writeSong } from '../public/lib/writer.mjs';
import { playScore } from '../public/lib/band.mjs';
import { cutOf, songOf, RADIO_SR } from '../public/lib/radio.mjs';

// -> { info, audio: the song and its ring, cut: the sample its last bar ends on (or its last sound, just before) }
export function made(style, seed) {
  const spec = { seed, mood: 'all', style }, info = songOf(spec), audio = playScore(writeSong(spec), RADIO_SR);
  return { info, audio, cut: Math.min(audio.L.length, cutOf(info, RADIO_SR)) };
}
// The stretches quieter than `db` dBFS (RMS over 50 ms, every 10 ms) longer
// than `longer` seconds. -> [[from, seconds]]
export function quietRuns({ L, R }, sr, { db = -45, longer = 0.25 } = {}) {
  const win = Math.round(0.05 * sr), hop = Math.round(0.01 * sr), lim = 10 ** (db / 20);
  const runs = [];
  let start = -1;
  for (let i = 0; i + win <= L.length; i += hop) {
    let e = 0;
    for (let j = i; j < i + win; j++) e += L[j] * L[j] + R[j] * R[j];
    const quiet = Math.sqrt(e / (2 * win)) < lim;
    if (quiet && start < 0) start = i;
    if (!quiet && start >= 0) runs.push([start, i + win]), (start = -1);
  }
  if (start >= 0) runs.push([start, L.length]);
  return runs.map(([a, b]) => [a / sr, (b - a) / sr]).filter(([, s]) => s > longer);
}
// A song's sound, checked: every moment sounds, never past full scale, about as loud as the others.
export function sounds(assert, style, seed) {
  const { info, audio, cut } = made(style, seed), who = `${style} ${seed}`;
  const holes = quietRuns({ L: audio.L.subarray(0, cut), R: audio.R.subarray(0, cut) }, RADIO_SR);
  assert.deepEqual(holes, [], `${who}: quiet at ${holes.map(([at, s]) => `${at.toFixed(2)} s for ${s.toFixed(2)} s`).join(', ')}`);
  let peak = 0, e = 0;
  for (let i = 0; i < cut; i++) (peak = Math.max(peak, Math.abs(audio.L[i]), Math.abs(audio.R[i]))), (e += audio.L[i] ** 2 + audio.R[i] ** 2);
  assert.ok(Number.isFinite(e), `${who}: a number that isn't one`);
  assert.ok(peak <= 0.95, `${who}: peak ${peak.toFixed(3)}`);
  const db = 10 * Math.log10(e / (2 * cut));
  assert.ok(db > -18 && db < -11, `${who}: ${db.toFixed(1)} dB`);
  assert.ok(info.seconds >= 100 && info.seconds <= 250, `${who}: ${info.seconds.toFixed(0)} s`);
  assert.ok(cut > cutOf(info, RADIO_SR) - RADIO_SR, `${who}: its last bar whole`);
}
