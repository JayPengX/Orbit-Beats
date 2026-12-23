// 聽: a song of every genre, never silent: no quarter second under -45 dBFS (Jay), none past full scale, all about as
// loud. (Half the genres here, half in radio-b.test.mjs: the two run side by side.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STYLE_ORDER } from '../public/engine.mjs';
import { sounds } from './radio.mjs';

test('every genre, first half: a song that never falls silent, never clips, as loud as the rest', () => {
  for (const [i, style] of STYLE_ORDER.entries()) if (i % 2 === 0) sounds(assert, style, 1e9 + 7919 * (i + 1));
});
