// What an AI app is told about Beats' music (ask.mjs): a song written for one is the app's own, note for note.
import test from 'node:test';
import assert from 'node:assert/strict';
import ask from '../ask.mjs';
import { songsMap, syncable, waiting } from '../public/lib/songsync.mjs';
import { songOf, radioId } from '../public/lib/radio.mjs';
import { STYLE_ORDER } from '../public/lib/names.mjs';

test('a song made is one 資料庫 takes from the Pass and plays, the same each time', async () => {
  const a = await ask.make({ style: 'City Pop', minutes: 2, seed: 4219219154 });
  assert.equal(a.song.style, 'citypop');
  assert.ok(Math.abs(a.song.seconds - 120) < 25, String(a.song.seconds));
  const kept = songsMap({ [a.id]: a.entry })[a.id];
  assert.deepEqual(kept, a.entry);
  const rec = waiting(a.id, kept);
  assert.ok(syncable(rec) && rec.from === 'radio' && radioId(rec.recipe.radio) === a.id);
  const f = songOf(rec.recipe.radio);
  assert.equal(Math.round(f.seconds), a.song.seconds);
  assert.deepEqual((await ask.make({ style: 'citypop', minutes: 2, seed: 4219219154 })).song, a.song);
});

test('a mood and a tempo: a genre of that mood at that tempo', async () => {
  for (let i = 0; i < 20; i++) {
    const { song } = await ask.make({ mood: '放鬆', bpm: 80 });
    assert.equal(song.bpm, 80);
  }
  for (const s of STYLE_ORDER) assert.equal((await ask.make({ style: s })).song.style, s);
});

test('what can’t be made says what can', async () => {
  await assert.rejects(ask.make({ style: '交響樂' }), e => e.say && /lofi/.test(e.message));
  await assert.rejects(ask.make({ style: 'house', bpm: 60 }), e => e.say && /BPM/.test(e.message));
  await assert.rejects(ask.make({ mood: '生氣' }), e => e.say);
  await assert.rejects(ask.make({ bpm: 5000 }), e => e.say);
});

test('the genres, the moods and the day’s own picks', async () => {
  const m = await ask.music({ day: '2026-12-31' });
  assert.equal(m.styles.length, STYLE_ORDER.length);
  assert.ok(m.moods.length && m.picks.length && m.goodNow);
  assert.deepEqual((await ask.music({ day: '2026-12-31' })).picks, m.picks);
});
