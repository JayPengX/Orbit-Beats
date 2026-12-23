// 樂器's recorded instruments (lib/samples.mjs): a note as long as the hand holds it, and its files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RECORDED, notesOf, playSample } from '../public/lib/samples.mjs';

// A 3.2 s "recording": a 220 Hz tone that swells in over 0.3 s, then holds.
const SR = 32000;
const rec = () => Float32Array.from({ length: 3.2 * SR }, (_, i) => Math.sin((2 * Math.PI * 220 * i) / SR) * Math.min(1, i / (0.3 * SR)) * 0.5);
const rmsDb = (y, a, z) => {
  let e = 0;
  for (let i = Math.round(a * SR); i < Math.round(z * SR); i++) e += y[i] * y[i];
  return 10 * Math.log10(e / ((z - a) * SR));
};

test('a held note longer than its recording holds to its end (strings, organ, voices): no stop mid-chord', () => {
  const y = playSample({ inst: 'strings', sr: SR, notes: [{ midi: 57, x: rec() }] }, 57, SR, 6, 1, 0, 0.3);
  assert.ok(y.length >= 6.2 * SR, `${(y.length / SR).toFixed(2)} s`);
  for (const t of [1, 3, 4, 5.5]) assert.ok(Math.abs(rmsDb(y, t, t + 0.4) - rmsDb(y, 1, 1.4)) < 1.5, `level at ${t} s`);
  let step = 0;
  for (let i = 1; i < y.length; i++) step = Math.max(step, Math.abs(y[i] - y[i - 1]));
  assert.ok(step < 0.05, `no click: ${step}`);
  // (A struck one rings as recorded, a short held one is not looped.)
  assert.ok(playSample({ inst: 'piano', sr: SR, notes: [{ midi: 57, x: rec() }] }, 57, SR, 6, 1, 0, 0.3).length <= 3.2 * SR);
  assert.ok(playSample({ inst: 'strings', sr: SR, notes: [{ midi: 57, x: rec() }] }, 57, SR, 1, 1, 0, 0.3).length <= 1.31 * SR);
});

test("樂器's recorded sounds: every note's file is in the app", () => {
  const missing = [];
  for (const inst of RECORDED) {
    const notes = notesOf(inst);
    assert.ok(notes.length >= 3, inst);
    for (const { path } of notes) if (!existsSync(new URL(`../public/samples/${path}`, import.meta.url))) missing.push(path);
  }
  assert.deepEqual(missing, []);
  assert.deepEqual(notesOf('sub'), [], 'a made one has none');
});
