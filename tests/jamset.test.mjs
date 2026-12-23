// 即興's built-in sets (lib/jamset.mjs, lib/jamband.mjs): one of the radio's songs on sixteen pads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SET_STYLES, BAND_ROLES, BEATS, FAMILY, bandPads, recast, specOf, setOf, diceSet } from '../public/lib/jamset.mjs';
import { takenApart } from '../public/lib/jamband.mjs';
import { Jam, fromOffsets } from '../public/lib/jam.mjs';
import { NEW, RADIO_SR, isOld, songOf } from '../public/lib/radio.mjs';
import { jamBand, song } from '../public/lib/make.mjs';
import { STYLE_ORDER, ROLES, parseWav } from '../public/engine.mjs';

test('every genre has its set: sixteen pads and two beats, each named, each loop with notes in it, one of a kind at a time', () => {
  assert.deepEqual(SET_STYLES, STYLE_ORDER);
  for (const style of SET_STYLES) for (const seed of [NEW + 7, NEW + 12345, NEW + 99]) {
    const sp = specOf({ seed, style }), all = bandPads(sp), pads = all.filter(p => !p.hidden), at = `${style} ${seed}`;
    assert.deepEqual([sp.style, sp.bpm, sp.band], [style, songOf({ seed, style }).bpm, songOf({ seed, style }).band], at);
    assert.equal(pads.length, 16);
    assert.deepEqual(all.filter(p => p.hidden).map(p => p.i).sort(), Object.values(BEATS).sort(), 'the beats the switch starts');
    assert.equal(new Set(all.map(p => p.i)).size, BAND_ROLES.length, 'every pad a piece of its own');
    for (const p of pads) {
      assert.equal(p.role, BAND_ROLES[p.i]);
      assert.ok(['drum', 'hat', 'bass', 'chords', 'melody'].includes(p.fam));
      assert.ok(p.name.length === 2 && p.name.every(Boolean), `${at}: named in both languages`);
      assert.equal(p.fam === 'drum', !p.loop, `${at}: the one-shots are the drums`);
      if (p.loop) assert.ok([4, 16, 32].includes(p.beats) || p.beats === sp.bars * 4, `${at}: ${p.beats} beats`);
    }
    const groups = Object.groupBy(pads.filter(p => p.group), p => p.group);
    assert.deepEqual(Object.entries(groups).map(([g, l]) => [g, l.length]).sort(), [['bass', 2], ['chords', 2], ['hat', 2], ['melody', 2]]);
    for (const fam of ['chords', 'melody']) assert.ok(pads.find(p => p.fam === fam).sub, `${at}: its instrument named`);
    assert.equal(new Set(pads.map(p => p.name[0])).size, 16, `${at}: no two pads named alike`);
    // What each loop plays: some notes, inside its length.
    const x = takenApart({ seed, style });
    for (const round of [...x.rounds, ...x.beats]) for (const [i, [parts, beats]] of Object.entries(round.parts)) {
      const notes = parts.flatMap(p => p.notes);
      assert.ok(notes.length || (style === 'ambient' && [4, 5, 8, 9].includes(+i)), `${at}: pad ${i} plays nothing`);
      assert.ok(notes.every(q => q.t >= 0 && q.t < beats), `${at}: pad ${i} past its end`);
      assert.equal(beats, all.find(p => p.i === +i).beats, `${at}: pad ${i}`);
    }
  }
  for (const r of BAND_ROLES) assert.ok(ROLES.includes(r) && FAMILY[r]);
});

test('the pieces made for it: as long as the pads say, all of them on together just under full scale', async () => {
  const set = { seed: NEW + 7, style: 'lofi' }, { sp, pieces, roles, sr } = await jamBand(set), beat = (60 / sp.bpm) * sr;
  assert.equal(sr, RADIO_SR);
  assert.deepEqual(roles, BAND_ROLES);
  for (const p of bandPads(sp)) {
    const { L } = pieces[p.i], top = L.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
    if (p.loop) assert.ok(Math.abs(L.length / beat - p.beats) < 0.01, `pad ${p.i}: ${p.beats} beats`);
    assert.ok(top > 300 && top < 32767, `pad ${p.i}: ${top}`);
  }
});

test('a set kept made whole; the dice always lands on another groove, the same for the same seed', () => {
  assert.deepEqual(setOf({ seed: NEW + 42, style: 'dnb' }), { seed: NEW + 42, style: 'dnb' });
  // One kept from before the new band is the new one of its number; a genre gone, the first.
  assert.ok(!isOld(setOf({ seed: 42, style: 'dnb' }).seed));
  assert.deepEqual(setOf({ seed: 42, style: 'dnb' }), setOf({ seed: 42, style: 'dnb' }));
  for (const bad of [null, { seed: -3, style: 'polka' }, { seed: 'x', style: 'techno' }]) assert.equal(setOf(bad).style, SET_STYLES[0]);
  const seen = new Set();
  for (let k = 0; k < 600; k++) {
    const from = { seed: NEW + k, style: SET_STYLES[k % SET_STYLES.length] }, next = diceSet(from, NEW + k);
    assert.notEqual(next.style, from.style);
    assert.deepEqual(diceSet(from, NEW + k), next);
    seen.add(next.style);
  }
  assert.equal(seen.size, SET_STYLES.length, 'every groove comes up');
  assert.deepEqual(specOf({ seed: NEW + 5, style: 'bossa' }), specOf({ seed: NEW + 5, style: 'bossa' }));
});

test("a take on another set: its loops come round as that one's do, in the stretches they played; hits where they were", () => {
  const was = specOf({ seed: NEW + 7, style: 'lofi' }), now = specOf({ seed: NEW + 7, style: 'house' }), beats = (sp, i) => bandPads(sp).find(p => p.i === i).beats;
  const hits = [{ i: 11, beat: 1.5 }, ...[0, 1].map(k => ({ i: 6, beat: k * beats(was, 6) })), { i: 10, beat: 4 }], out = recast(hits, was, now);
  assert.deepEqual(out.filter(h => h.i === 11), [{ i: 11, beat: 1.5 }]);
  assert.deepEqual(out.filter(h => h.i === 10), [{ i: 10, beat: 4 }]);
  const played = out.filter(h => h.i === 6).reduce((a, h) => a + (h.len ?? beats(now, 6) - (h.off || 0)), 0);
  assert.equal(played, 2 * beats(was, 6), 'as long as it played');
  assert.deepEqual(recast(hits, was, was).filter(h => h.i === 6), hits.filter(h => h.i === 6), 'on its own set: the same take');
});

test('loops in a group: one at a time, switched on the bar; a four-bar part joined late plays from that bar of itself', () => {
  const j = new Jam();
  j.record(0);
  const A = { group: 'melody', phase: true };
  for (const [i, group] of [[0, 'chords'], [6, 'bass']]) {
    const r = j.toggle(i, 0, 16, { group, phase: true });
    assert.ok(r.on && r.at === 0 && !r.off.length);
  }
  assert.deepEqual(j.due(0, 4), [{ i: 0, beat: 0, lp: true }, { i: 6, beat: 0, lp: true }]);
  // Melody at beat 5: from bar 3 (beat 8), its bar 3 (8 beats in); the chords play on under it.
  assert.deepEqual(j.toggle(2, 5, 16, A), { on: true, at: 8, off: [] });
  assert.deepEqual(j.due(4, 20), [{ i: 2, beat: 8, off: 8, lp: true }, { i: 0, beat: 16, lp: true }, { i: 6, beat: 16, lp: true }, { i: 2, beat: 16, lp: true }]);
  assert.ok(j.loops.has(0), 'the chords go on with the melody');
  // A one-bar hat loop is never joined partway.
  j.toggle(8, 21, 4, { group: 'hat', phase: true });
  assert.deepEqual(j.due(20, 28).filter(h => h.i === 8), [{ i: 8, beat: 24, lp: true }]);
  // Stopped (all off at 28), then the take ends at 32.
  assert.deepEqual(j.stopAll(26).off.sort(), [0, 2, 6, 8]);
  j.record(29);
  j.due(28, 40);
  const [take] = j.done;
  const of = i => take.hits.filter(h => h.i === i);
  assert.deepEqual(of(0), [{ i: 0, beat: 0, len: 16 }, { i: 0, beat: 16, len: 12 }], 'the chords play through the melody');
  assert.deepEqual(of(2), [{ i: 2, beat: 8, off: 8, len: 8 }, { i: 2, beat: 16, len: 12 }]);
  assert.deepEqual(of(6), [{ i: 6, beat: 0, len: 16 }, { i: 6, beat: 16, len: 12 }]);
  assert.deepEqual(of(8), [{ i: 8, beat: 24, len: 4 }]);
  assert.equal(take.beats, 32);
  // A kit's loops (no phase) are as they were: no cut, no offset.
  const k = new Jam();
  k.record(0);
  k.toggle(1, 0, 8);
  k.toggle(1, 2, 8);
  k.due(0, 8);
  k.end(6);
  assert.deepEqual(k.done[0].hits, [{ i: 1, beat: 0 }]);
});

test('a take’s hits joined partway become pieces of their own, the loop from that beat on', () => {
  const L = Float32Array.from({ length: 100 }, (_, k) => k);
  const pieces = [{ L, R: L }, { L: new Float32Array(10), R: new Float32Array(10) }];
  const out = fromOffsets(pieces, ['riff', 'kick'], [{ i: 0, beat: 0 }, { i: 0, beat: 4, off: 2, len: 1 }, { i: 1, beat: 1 }, { i: 0, beat: 8, off: 2 }], 60, 10);
  assert.equal(out.pieces.length, 3, 'one piece for each part joined, however often');
  assert.deepEqual(out.roles, ['riff', 'kick', 'riff']);
  assert.equal(out.pieces[2].L[0], 20, '2 beats at 60 BPM, 10 samples a second: 20 samples in');
  assert.deepEqual(out.hits, [{ i: 0, beat: 0 }, { i: 2, beat: 4, len: 1 }, { i: 1, beat: 1 }, { i: 2, beat: 8 }]);
  assert.equal(out.pieces[0], pieces[0], 'the rest as they were');
});

test('a take on the built-in set is a song made from its seed and groove, each loop as it was heard', async () => {
  const set = { seed: NEW + 7, style: 'lofi' }, b = await jamBand(set), B = (60 / b.sp.bpm) * b.sr;
  // The tune joined on its bar 2, for a bar, is exactly that bar of it (at a song's loudness: one gain for all of it).
  const { info, wav } = await song({ band: set, jam: [{ i: 2, beat: 0, off: 4, len: 4 }], plan: null, mix: null }, 32), { L } = parseWav(wav.buffer), from = Math.round(4 * B), was = b.pieces[2].L;
  assert.deepEqual([info.style, info.key, info.bars], ['lofi', b.sp.key, 1]);
  let ab = 0, aa = 0, bb = 0;
  for (let k = 200; k < 3.8 * B; k++) (ab += L[k] * was[from + k]), (aa += L[k] ** 2), (bb += was[from + k] ** 2);
  assert.ok(ab / Math.sqrt(aa * bb) > 0.999, `alike: ${ab / Math.sqrt(aa * bb)}`);
  assert.ok(Math.abs(L[Math.round(4 * B) + 400] || 0) < 1e-4, 'and cut where it stopped');
});

test('the chords and the melodies are groups of their own: one of each plays together, two of a kind still take turns', () => {
  const j = new Jam();
  j.toggle(0, 0, 16, { group: 'chords', phase: true });
  assert.deepEqual(j.toggle(2, 0, 16, { group: 'melody', phase: true }).off, [], 'a melody leaves the chords alone');
  assert.deepEqual(j.toggle(1, 4, 16, { group: 'chords', phase: true }).off, [0], 'chords 2 replaces chords 1');
  assert.deepEqual(j.toggle(3, 4, 16, { group: 'melody', phase: true }).off, [2]);
});
