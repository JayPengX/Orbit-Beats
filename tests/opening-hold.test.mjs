// Beats stuttered a few seconds into nearly every song on an iPhone (Jay 12-28: "okay to the 7th second and it
// will lag a bit"): a tapped song's opening was laid 20 s ahead, its round again too, and when the song itself came
// in some 6 s after the tap that round was taken off the stream again (SourceBuffer.remove). Now the stream holds at
// the opening's end while the song is made, and lays the round only once the end is near.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { holdsAtOpening, OPENING_HOLD } from '../public/lib/tape.mjs';

test('the stream holds at a tapped song’s opening while the song is made, only while its end is far off', () => {
  const step = 2.56;
  // (A 16 s opening, laid to 15.4 s: the next stretch would run past its end.)
  assert.equal(holdsAtOpening({ end: 16, laidTo: 15.4, step, now: 5 }), true);
  // (Its end near: the round is laid after all, so the music never runs out.)
  assert.equal(holdsAtOpening({ end: 16, laidTo: 15.4, step, now: 16 - OPENING_HOLD + 0.1 }), false);
  // (A stretch still inside the opening: laid as ever.)
  assert.equal(holdsAtOpening({ end: 16, laidTo: 10, step, now: 2 }), false);
  assert.ok(OPENING_HOLD >= 4 && OPENING_HOLD <= 10);
});
