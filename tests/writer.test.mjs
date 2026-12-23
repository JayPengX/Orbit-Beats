// The songwriter (lib/writer.mjs, lib/songs/): songs are written, not drawn. What a listener would notice is measured by
// scripts/song-check.mjs (the hook comes back note for note, the tune rests, every part on one clock, nothing over C6,
// a song never too short or long): its rules, over some songs of every genre. And: the same number is the same song, what a
// remix asks for changes that alone, and every recording a song plays is in the app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { STYLE_ORDER } from '../public/engine.mjs';
import { SONGS, writeSong } from '../public/lib/writer.mjs';
import { fits } from '../public/lib/songs/book.mjs';
import { needsOf, tapePath } from '../public/lib/tapes.mjs';
import { titleAt, titleOf } from '../public/lib/titles.mjs';

const at = path => new URL(`../${path}`, import.meta.url);
const seeds = (n, from = 0) => Array.from({ length: n }, (_, i) => 1e9 + 104729 * (i + 1) + from);

test('sixteen genres, each with its own songbook; the rules of song-check hold in every one', () => {
  assert.deepEqual(Object.keys(SONGS).sort(), [...STYLE_ORDER].sort());
  const said = execFileSync(process.execPath, [at('scripts/song-check.mjs').pathname, '12'], { encoding: 'utf8' });
  assert.doesNotMatch(said, /WRONG/);
});

test('the same number and genre is the same song, note for note', () => {
  for (const style of STYLE_ORDER) for (const seed of seeds(2)) assert.deepEqual(writeSong({ seed, style }), writeSong({ seed, style }), `${style} ${seed}`);
});

test("a song's hook sits on its chords; only the genre's own band, hook and chords play", () => {
  for (const style of STYLE_ORDER) {
    const { hooks, loops } = SONGS[style].BOOK;
    for (const seed of seeds(12, 5)) {
      const { info, band } = writeSong({ seed, style }), hook = hooks.find(h => h.id === info.hook), loop = loops.find(l => l.id === info.loop);
      assert.ok(hook && loop, `${style} ${seed}: ${info.hook} on ${info.loop}`);
      assert.ok(fits(hook, loop), `${style} ${seed}: ${info.hook} strays from ${info.loop}`);
      assert.ok(band, `${style} ${seed}: a band`);
    }
  }
});

test("every drum a song hits has its sound in its own band's kit (another genre's drums played in three songs of four once)", () => {
  for (const style of STYLE_ORDER) for (const seed of seeds(12, 5)) {
    const s = writeSong({ seed, style }), bad = new Set(s.parts.flatMap(p => p.notes).filter(q => q.s && !s.kit[q.s]).map(q => q.s));
    assert.deepEqual([...bad], [], `${style} ${seed}`);
  }
});

test('what a remix chooses changes that alone', () => {
  for (const style of STYLE_ORDER) {
    const seed = 1e9 + 77, was = writeSong({ seed, style }), notes = s => s.parts.filter(p => p.play !== 'drums').flatMap(p => p.notes.map(q => [p.id, q.t, q.m]));
    const quick = writeSong({ seed, style, bpm: was.bpm + 6 }), up = writeSong({ seed, style, shift: 2 });
    assert.equal(quick.bpm, was.bpm + 6, style);
    assert.deepEqual([quick.info.hook, quick.info.loop, quick.band], [was.info.hook, was.info.loop, was.band], `${style}: faster, the same song`);
    assert.deepEqual([up.info.hook, up.info.loop, up.band, up.beats], [was.info.hook, was.info.loop, was.band, was.beats], `${style}: two steps up, the same song`);
    assert.equal(((up.key - was.key) % 12 + 12) % 12, 2, `${style}: two steps up`);
    assert.equal(notes(up).length, notes(was).length, `${style}: every note still there`);
    const long = writeSong({ seed, style, seconds: 300 }), secs = s => (s.beats * 60) / s.bpm;
    assert.ok(Math.abs(secs(long) - 300) < 25, `${style}: asked for 5:00, ${secs(long).toFixed(0)} s`);
    assert.equal(long.info.hook, was.info.hook, `${style}: longer, the same tune`);
  }
});

test('every recording a song plays is in the app', () => {
  const missing = new Set();
  for (const style of STYLE_ORDER) for (const seed of seeds(6, 9)) for (const id of needsOf(writeSong({ seed, style }))) if (!existsSync(at(`public/samples/${tapePath(id)}`))) missing.add(id);
  assert.deepEqual([...missing], []);
});

test("titles: a number's title never changes (kept songs are known by it), in both languages, over three thousand of them", () => {
  assert.deepEqual([7, 5, 1000000007].map(titleOf), [['微光慢舞', 'Glow Sway'], ['野火煙火', 'Wildfire Fireworks'], ['十七歲', 'Seventeen']]);
  const all = new Set(seeds(20000).map(titleAt));
  assert.ok(all.size > 3000, `${all.size} titles`);
  assert.equal(new Set(seeds(2000).map(s => titleOf(s).join())).size, new Set(seeds(2000).map(titleAt)).size, 'one name, one title');
});
