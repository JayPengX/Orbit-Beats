// What 樂器 writes for you (lib/gridbook.mjs): a genre's own beat and tune, out of the songs' pages, on the grid's steps and rows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROOVE_STYLES, beatOf, kitFor, paceOf, tuneOf } from '../public/lib/gridbook.mjs';
import { laneOf } from '../public/lib/lanes.mjs';
import { ALL_DRUMS, BAR_CHOICES, CHORDAL, INSTRUMENTS, OCTAVE, SCALES, clipEmpty, clipOf, renderClip } from '../public/lib/synth.mjs';
import { STYLE_ORDER, analyzeRecording, splitPieces } from '../public/engine.mjs';
import { SONGS } from '../public/lib/writer.mjs';
import * as make from '../public/lib/make.mjs';

const lanes = c => ALL_DRUMS.filter(d => c.steps[d].some(Boolean));

test("a beat for every genre that has drums: on the grid, on one of its own songs' kits, a harder downbeat; the same for the same seed", () => {
  assert.deepEqual(GROOVE_STYLES, STYLE_ORDER.filter(s => s !== 'ambient'));
  for (const style of GROOVE_STYLES) for (const bars of BAR_CHOICES) for (let seed = 1; seed <= 6; seed++) {
    const c = beatOf(style, seed, bars), at = `${style} ${seed}, ${bars} bars`;
    assert.deepEqual(c, beatOf(style, seed, bars), at);
    assert.deepEqual(clipOf(c), c, `${at}: a valid clip`);
    assert.ok(lanes(c).length >= 2, `${at}: ${lanes(c)}`);
    assert.ok(lanes(c).some(l => ['kick', 'ride', 'hat', 'shaker', 'rim'].includes(l)), at);
    for (const lane of ALL_DRUMS) {
      assert.equal(c.steps[lane].length, 16 * bars);
      // (Off, normal, soft; an accent only where a bar begins on the kick.)
      assert.ok(c.steps[lane].every((v, s) => [0, 1, 3].includes(v) || (v === 2 && lane === 'kick' && s % 16 === 0)), `${at}: ${lane}`);
    }
    const [genre, band] = c.kit.split('/');
    assert.equal(genre, style);
    assert.ok(SONGS[style].BANDS.some(b => b.id === band), `${at}: ${c.kit}`);
    assert.ok((c.swing || 0) >= 0 && (c.swing || 0) <= 0.6 && (!c.shuffle || style === 'jazz'), `${at}: swing ${c.swing}`);
  }
  assert.ok(GROOVE_STYLES.every(s => new Set([1, 2, 3, 4, 5, 6].map(k => JSON.stringify(beatOf(s, k, 1).steps))).size > 1), 'another seed, another beat');
  assert.equal(beatOf('techno', 2, 1).kit.split('/')[0], 'kpop', 'one Beats no longer has: K-pop');
  assert.ok(GROOVE_STYLES.every(s => kitFor(s).startsWith(`${s}/`) && paceOf(s) >= 60 && paceOf(s) <= 185));
  assert.equal(laneOf('house', 's'), 'clap');
  assert.equal(laneOf('house', 'dust'), null);
});

test('what makes a genre: the kick on every beat in House, the clap or snare on 2 and 4 in K-pop, the ride in Jazz', () => {
  let four = 0, back = 0, ride = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const h = beatOf('house', seed, 1).steps.kick, k = beatOf('kpop', seed, 1).steps, j = beatOf('jazz', seed, 1).steps;
    four += [0, 4, 8, 12].every(s => h[s]);
    back += [4, 12].every(s => k.clap[s] || k.snare[s]);
    ride += j.ride.some(Boolean) || j.hat.some(Boolean);
  }
  assert.ok(four >= 18 && back >= 15 && ride === 20, `${four} ${back} ${ride}`);
});

test("a kit's drums as its songs mix them: a hard and a soft take of each lane, never silent", async () => {
  for (const style of ['kpop', 'jazz']) {
    const kit = await make.gridKit(kitFor(style)), used = new Set([1, 2, 3].flatMap(k => lanes({ steps: beatOf(style, k, 1).steps })).filter(l => l !== 'sub'));
    assert.ok(Object.keys(kit.lanes).length >= 4, style);
    for (const [lane, { hard, soft }] of Object.entries(kit.lanes)) {
      const top = x => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
      assert.ok(ALL_DRUMS.includes(lane) && top(hard) > 500 && top(soft) > 100, `${style} ${lane}`);
    }
    for (const lane of used) assert.ok(kit.lanes[lane], `${style}: ${lane} has a drum`);
  }
});

test('tunes, bass lines and chords: in the key, on the rows, in the bars, for every instrument; the same for the same seed', () => {
  for (const inst of INSTRUMENTS) for (const bars of BAR_CHOICES) for (const key of [{ tonic: 0, minor: false }, { tonic: 6, minor: true }]) for (const style of ['kpop', 'bossa']) {
    const m = tuneOf(key, inst, bars * 13, bars, style), at = `${inst}, ${bars} bars, ${style}`;
    assert.deepEqual(m, tuneOf(key, inst, bars * 13, bars, style), at);
    assert.deepEqual([m.bars, m.inst, m.key], [bars, inst, key]);
    assert.ok(m.notes.length >= 2, `${at}: ${m.notes.length} notes`);
    const scale = key.minor ? SCALES.minor : SCALES.major;
    for (const n of m.notes) {
      assert.ok(Number.isInteger(n.step) && n.step >= 0 && n.step < 16 * bars && n.len >= 1 && n.step + n.len <= 16 * bars, `${at}: ${JSON.stringify(n)}`);
      assert.ok(scale.includes((n.midi - key.tonic + 120) % 12), `${at}: ${n.midi} in the key`);
      assert.ok(n.midi >= OCTAVE[inst] - 12 && n.midi <= OCTAVE[inst] + 24, `${at}: ${n.midi}`);
    }
    assert.equal(m.notes.every(n => n.chord), CHORDAL.has(inst), at);
    assert.deepEqual(clipOf(m), m, at);
  }
  // A tune goes with every genre, and there are many of each.
  for (const style of STYLE_ORDER) assert.ok(new Set(Array.from({ length: 12 }, (_, k) => JSON.stringify(tuneOf({ tonic: 9, minor: true }, 'piano', k + 1, 2, style).notes))).size >= 5, style);
});

test('a tune written for you is heard as a loop of its bars, a beat as one piece', () => {
  const tune = splitPieces(renderClip(tuneOf({ tonic: 0, minor: false }, 'keys', 4, 1), 48000, 120)), beat = splitPieces(renderClip(beatOf('house', 1, 2), 48000, 120));
  assert.equal(analyzeRecording(tune, 48000, { bpm: 120 }).loops[0], 4);
  assert.deepEqual([tune.length, beat.length], [1, 1]);
  assert.ok(!clipEmpty(beatOf('house', 1, 2)));
});
