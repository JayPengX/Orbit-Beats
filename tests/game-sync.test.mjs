// Jay 11-29: the rhythm game's records should be on the Orbit Pass, with each song's formula.
import test from 'node:test';
import assert from 'node:assert/strict';
import { decode, encode, merge, mergeGame } from '../public/lib/kits.mjs';

test("the game's records ride on the Pass copy, keyed by each song's recipe; two phones' merge best for best", () => {
  const a = { bests: { '12:all:four:normal': { score: 9000, grade: 'A', at: 1 } }, plays: 3, last: { '12:all:four': 1 }, level: 'normal', at: 1 };
  const b = { bests: { '12:all:four:normal': { score: 9500, grade: 'S', at: 2 }, '7:chill:lofi:easy': { score: 5000, grade: 'B', at: 2 } }, plays: 2, last: { '12:all:four': 2, '7:chill:lofi': 2 }, level: 'hard', at: 2 };
  const back = decode(encode({ ...decode(''), game: a }));
  assert.deepEqual(back.game.bests['12:all:four:normal'].score, 9000);
  const g = mergeGame(a, b);
  assert.equal(g.bests['12:all:four:normal'].score, 9500);
  assert.ok(g.bests['7:chill:lofi:easy']);
  assert.equal(g.plays, 3);
  assert.equal(g.level, 'hard');
  // Through the payload's own merge too.
  assert.equal(merge({ ...decode(''), game: a }, { ...decode(''), game: b }).game.bests['12:all:four:normal'].grade, 'S');
});
