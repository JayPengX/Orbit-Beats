// 節奏遊戲's quick round and its 試聽 (Jay 12-28: "the single game session is a bit too long killing
// the mood", "listen to part of that song (like real games)").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quickCut, hookAt, QUICK } from '../public/lib/game.mjs';
import { songOf } from '../public/lib/radio.mjs';
import { STYLE_ORDER } from '../public/engine.mjs';

test('a quick round ends as a 副歌 ends, about a minute in; a 副歌 sung twice running is let finish', () => {
  // (100 BPM: a bar is 2.4 s.)
  assert.equal(quickCut([['intro', 4], ['verse', 8], ['pre', 4], ['hook', 8], ['verse', 8], ['hook', 8], ['outro', 4]], 100, 200).toFixed(1), '57.6');
  assert.equal(quickCut([['intro', 8], ['verse', 8], ['hook', 8], ['hook', 8], ['verse', 8], ['hook', 8]], 120, 200).toFixed(1), '64.0');
  // (No 副歌 near a minute: the first section's end after 55 s. A song barely longer: played whole.)
  assert.equal(quickCut([['intro', 8], ['verse', 16], ['verse', 16], ['hook', 8]], 120, 200).toFixed(1), '80.0');
  assert.equal(quickCut([['intro', 4], ['verse', 16], ['hook', 8]], 120, 70), null);
});

test('every genre’s songs: a quick round between 50 s and 90 s, far shorter than the song; 試聽 from its 副歌', () => {
  for (const style of STYLE_ORDER)
    for (let k = 0; k < 6; k++) {
      const f = songOf({ seed: 4.1e9 + k * 99991, style });
      const cut = quickCut(f.plan, f.bpm, f.seconds);
      if (cut == null) continue;
      assert.ok(cut >= QUICK.from && cut <= 90 && cut < f.seconds - QUICK.spare, `${style} ${cut}`);
      const at = hookAt(f.plan, f.bpm);
      assert.ok(at > 0 && at < f.seconds, `${style} 副歌 at ${at}`);
    }
  assert.equal(hookAt([['intro', 4], ['verse', 8]], 100), 0);
});
