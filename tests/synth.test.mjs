// The studio's sounds and how a clip goes round (lib/synth.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRUMS, INSTRUMENTS, voice, renderClip, emptyDrums, clipEmpty } from '../public/lib/synth.mjs';
import { splitPieces } from '../public/engine.mjs';

const peak = x => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

test('every drum and instrument sounds, within full scale, and dies away', () => {
  for (const d of [...DRUMS, ...INSTRUMENTS]) {
    const x = voice(d, 57, 48000, 0.25);
    assert.ok(x.length > 1000, d);
    assert.ok(peak(x) > 0.05 && peak(x) <= 1.05, `${d} peak ${peak(x)}`);
    assert.ok(Math.abs(x[x.length - 1]) < 1e-3, `${d} ends quiet`);
  }
});

test('a clip is one piece exactly its bars long, whatever its gaps', () => {
  const clip = emptyDrums(2);
  clip.steps.kick[0] = 1;
  clip.steps.snare[28] = 1;   // a long silence between them
  const r = renderClip(clip, 48000, 120);
  assert.equal(r.L.length, 2 * 4 * 24000);
  const pieces = splitPieces(r);
  assert.equal(pieces.length, 1);
  assert.equal(pieces[0].L.length, r.L.length);
  assert.ok(clipEmpty(emptyDrums()));
  assert.ok(!clipEmpty(clip));
});

test('a clip goes round without a dip: a held chord at its end rings on at the same level', () => {
  // (Jay 2026-10-21: a flicker each time round; the loop's last 3 ms used to be eased to nothing.)
  const clip = { kind: 'notes', inst: 'pad', bars: 1, swing: 0, key: null, notes: [{ step: 12, midi: 60, len: 8 }] };
  const { L } = renderClip(clip, 32000, 120);
  const n = L.length;
  const rms = (a, b) => Math.sqrt(Array.from({ length: b - a }, (_, k) => L[(a + k + n) % n] ** 2).reduce((x, y) => x + y) / (b - a));
  const edge = rms(n - 48, n);
  const before = rms(n - 960, n - 192);
  assert.ok(edge > before * 0.6, `the loop's end ${edge} against ${before} just before`);
  assert.ok(Math.abs(L[0] - L[n - 1]) < 0.05, 'and no step going round');
});
