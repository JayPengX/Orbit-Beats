// 今日精選 played goes on through the rest of the picks (Jay 12-28: "When I play everyday's pick it
// should continue to play through the pick instead of generating song play after that").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tapTrack } from '../public/lib/homeview.mjs';
import * as Q from '../public/lib/queue.mjs';

test('a pick tapped plays from the list of picks; a song on its own still plays alone', () => {
  const calls = [];
  const P = { state: () => null, play: t => calls.push(['play', t.id]), playFrom: (t, list) => calls.push(['from', t.id, list.map(x => x.id)]) };
  const picks = ['a', 'b', 'c'].map(id => ({ id, kind: 'radio' }));
  tapTrack({ P }, picks[1], picks);
  tapTrack({ P }, { id: 'z' }, picks);
  tapTrack({ P }, { id: 'y' });
  assert.deepEqual(calls, [['from', 'b', ['a', 'b', 'c']], ['play', 'z'], ['play', 'y']]);
  // (And the list goes on to the next pick, then the one after, not a song made for the radio.)
  let q = Q.playNow(Q.newQueue(), picks[0], Q.listStation(picks, 'a'));
  const order = [];
  for (let r = Q.next(q, { auto: true }); r.item; r = Q.next(q, { auto: true })) (order.push(r.item.id), (q = r.q));
  assert.deepEqual(order, ['b', 'c']);
});
