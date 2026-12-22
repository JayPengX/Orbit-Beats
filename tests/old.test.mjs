// Songs kept from the songwriter before 2026-12 (lib/old/maker21.mjs, frozen): the same song for ever. Each is known
// by how loud every tenth of a second of it is, taken from the app as it was then (with no recordings in hand, so
// its made voices play, the same in every check).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as old from '../public/lib/old/maker21.mjs';

function print(wav) {
  const x = new Int16Array(wav.buffer.slice(wav.byteOffset + 44, wav.byteOffset + 44 + ((wav.length - 44) & ~1))), w = 6400, out = [];
  for (let i = 0; i < x.length; i += w) { let e = 1; for (let j = i, z = Math.min(x.length, i + w); j < z; j++) e += x[j] * x[j]; out.push(Math.round(100 * Math.log10(e))); }
  return `${x.length} ${createHash('sha256').update(out.join()).digest('hex').slice(0, 12)}`;
}
const kpop = { seed: 420017, mood: 'all', style: 'kpop' };
const WAS = {
  'a song': [() => old.radioWav(kpop), '9789442 f8b8348e5db3'],
  'its opening': [() => old.radioStart(kpop), '1007214 5d189c063981'],
  'its melody as a clip': [() => old.clip({ print: 'radio', radio: kpop }, 3, 'melody'), '1007214 05fb5dd346ba'],
  'a genre that has gone, remixed': [() => old.radioWav({ seed: 5150, mood: 'world', style: 'afro', bpm: 112, shift: 2, seconds: 60, mute: ['bass'] }), '4077746 d504b6add9f1'],
  'a take on a set of pads': [() => old.song({ band: { seed: 7, style: 'house' }, jam: [{ i: 11, beat: 0, d: 0 }, { i: 6, beat: 0, d: 0 }, { i: 14, beat: 1, d: 0 }], mix: null }), '531512 2f3968daa61e']
};
for (const [what, [make, is]] of Object.entries(WAS)) test(`an old song is still the same: ${what}`, () => assert.equal(print(make().wav), is));

test('what an old song is, before it is made', () => {
  const f = old.facts({ seed: 99, mood: 'groove', style: null });
  assert.deepEqual([f.style, f.bpm, f.key, Math.round(f.seconds), f.plan.length], ['bhangra', 92, { tonic: 10, minor: false }, 177, 10]);
});
test('the files it needs, under samples/', () => {
  const { files } = old.needs('radio', [kpop]);
  assert.ok(files.length > 60 && files.every(f => /^(mk|v2|drums)\/[a-z0-9]+\/[\w-]+\.(mp3|m4a)$/i.test(f)), files.find(f => !/^(mk|v2|drums)\//.test(f)));
  assert.deepEqual(old.needs('radio', [{ seed: 'x' }]).files, []);
});
