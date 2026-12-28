// More titles and covers (Jay 12-28: "make more orbit beats music cover and music name"), for songs
// numbered from FRESH up only: every song before keeps its title, its cover and its day's picks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { coverSvg } from '../public/lib/cover.mjs';
import { titleOf, titleAt, FRESH } from '../public/lib/titles.mjs';
import { dailyPicks } from '../public/lib/stations.mjs';
import { newSeed } from '../public/lib/radio.mjs';

const h = x => createHash('sha256').update(x).digest('hex').slice(0, 12);
const OLD = [0, 7, 99, 420017, 1e9, 1e9 + 12345, 2.5e9 + 7, 3999999999];

test('a song from before keeps its cover, its title and its day’s picks (taken before the change)', () => {
  assert.equal(h(OLD.map(s => coverSvg({ seed: s, style: 'house', title: 'x', key: { tonic: 3, minor: true }, bpm: 120 })).join()), '3f114a165f12');
  assert.equal(h(Array.from({ length: 5000 }, (_, i) => titleOf(i * 799999 + 3).join()).join()), '0f36bdab93e7');
  assert.equal(h(JSON.stringify([dailyPicks('2026-12-28'), dailyPicks('2026-11-02')])), '52183ef04b98');
});

test('a fresh song: many more titles, one name one title, no word said twice; new shapes on its cover', () => {
  const seeds = Array.from({ length: 40000 }, (_, i) => newSeed(() => (i * 0.6180339887) % 1));
  assert.ok(seeds.every(s => s >= FRESH && s < 2 ** 32));
  const keys = new Map();
  for (const s of seeds) {
    const t = titleOf(s), k = titleAt(s);
    assert.ok(!keys.has(k) || keys.get(k) === t.join(), k);
    keys.set(k, t.join());
    if (t[1] !== 'Heart Heart') assert.equal(new Set(t[1].split(' ')).size, t[1].split(' ').length, t[1]);
  }
  assert.ok(keys.size > 7000, `${keys.size} titles`);
  const svgs = seeds.slice(0, 300).map(seed => coverSvg({ seed, style: 'house' }));
  // (confetti's bits are the only shapes with a 2px corner.)
  assert.ok(svgs.some(x => x.includes('rx="2"')) && !OLD.some(seed => coverSvg({ seed, style: 'house' }).includes('rx="2"')));
  assert.ok(new Set(svgs).size === svgs.length);
  // (From 2026-12-29 the day's picks are fresh songs.)
  assert.ok(dailyPicks('2026-12-29').every(p => p.seed >= FRESH));
});
