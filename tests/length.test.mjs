import test from 'node:test';
import assert from 'node:assert/strict';
import { askedPlan, clock, clampLength, barsFor, kitLength, LENGTH_PRESETS, LENGTH_MIN, LENGTH_MAX, RING_BARS, speedKey } from '../public/lib/length.mjs';
import { songOf } from '../public/lib/radio.mjs';
import { makeRng, planOf, planSong, STYLE_ORDER } from '../public/engine.mjs';

test('lengths read as minutes and seconds, clamped to 0:30 to 8:00', () => {
  assert.equal(clock(30), '0:30');
  assert.equal(clock(125), '2:05');
  // The player's fractional time: never a minute short at the turn (59.5 read 0:00).
  assert.deepEqual([58.9, 59.5, 59.8, 119.6, 179.7].map(clock), ['0:59', '1:00', '1:00', '2:00', '3:00']);
  assert.deepEqual(LENGTH_PRESETS.map(clock), ['0:30', '1:00', '2:00', '3:00', '4:00', '6:00']);
  assert.equal(clampLength(5), LENGTH_MIN);
  assert.equal(clampLength(9999), LENGTH_MAX);
  assert.equal(clampLength(64), 60);
  assert.equal(clampLength('x'), 60);
  assert.equal(speedKey(80), 'slow');
  assert.equal(speedKey(110), 'mid');
  assert.equal(speedKey(140), 'fast');
});

test('bars come from the tempo, and long songs become a plan', () => {
  assert.equal(barsFor(60, 120), 30);
  assert.deepEqual(kitLength(60, 120), { minBars: 28, maxBars: 30, plan: null });
  assert.equal(kitLength(480, 120).plan, true);
  assert.ok(kitLength(30, 70).maxBars >= 8);
  for (let b = 8; b <= 64; b += 2) assert.ok(planSong(makeRng(b), b - 2 < 8 ? 8 : b - 2, b).length >= 3, `a form fits ${b} bars`);
});

test('a song asked for at a length is about that long, in whole sections, the same song', () => {
  for (const style of STYLE_ORDER) for (const seconds of [30, 60, 120, 180, 240, 360, 480]) {
    const spec = { seed: 1e9 + 77, style }, was = songOf(spec), s = songOf({ ...spec, seconds });
    assert.ok(Math.abs(s.seconds - seconds) < 25, `${style}: asked for ${clock(seconds)}, ${clock(s.seconds)}`);
    assert.deepEqual([s.hook, s.band, s.bpm], [was.hook, was.band, was.bpm], style);
    assert.equal(s.plan.reduce((a, [, n]) => a + n, 0), s.bars);
    // (A hook in it, however short.)
    assert.ok(s.plan.some(([k]) => k === 'hook' || k === 'drop'), `${style} ${seconds}`);
  }
});

test('a batch song of your own pieces at a long length: the same 種子, the same sections (they were drawn at random each time)', () => {
  assert.ok(kitLength(180, 120).plan);
  assert.deepEqual(askedPlan(868613560, 120, 180), askedPlan(868613560, 120, 180));
  assert.ok(new Set([1, 2, 3, 4, 5, 6].map(s => JSON.stringify(askedPlan(s, 120, 180)))).size > 1);
  // About as long as asked, its ring counted, in sections the engine takes.
  for (const bpm of [70, 100, 140, 176]) for (const seconds of [30, 60, 120, 240, 360, 480]) for (let seed = 0; seed < 8; seed++) {
    const plan = askedPlan(seed, bpm, seconds), bars = plan.reduce((a, [, n]) => a + n, 0);
    assert.ok(Math.abs(bars + RING_BARS - (seconds * bpm) / 240) <= 5, `${bpm} BPM ${seconds}s: ${bars} bars`);
    assert.doesNotThrow(() => planOf(plan));
    assert.deepEqual([plan[0][0], plan.at(-1)[0]], ['intro', 'outro']);
  }
});
