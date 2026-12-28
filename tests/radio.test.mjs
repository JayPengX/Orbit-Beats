// 聽's parts: what a song is before it's made, what comes next, the cut and the wait at the outro, the stretch made first,
// the maker's way to it; and the engine's fixes that keep any kit's song from going silent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOODS, MEMORY, NEW, FRESH, RADIO_SR, askOf, cutOf, holdOf, isOld, moodStyles, newSeed, radioId, radioPick, radioQueue, seedFrom, songOf, specKey, stretchOf, trackSpec, versionOf } from '../public/lib/radio.mjs';
import { makeSong, STYLE_ORDER, grooveHits, drumKit, analyzeRecording, parseWav } from '../public/engine.mjs';
import { renderClip, voice } from '../public/lib/synth.mjs';
import { maker } from '../public/lib/maker.mjs';
import * as make from '../public/lib/make.mjs';
import { titleAt } from '../public/lib/titles.mjs';

const heard = (mood, n, from = 1) => {
  const songs = [];
  for (let k = 0; k < n; k++) songs.push(radioPick(mood, songs, seedFrom(k * 7919 + from)));
  return songs;
};

test('the next song: a genre of the mood, never the one just played, no tune or title of the last twenty', () => {
  for (const mood of Object.keys(MOODS)) {
    const songs = heard(mood, 60);
    for (const [k, s] of songs.entries()) {
      assert.ok(MOODS[mood].styles.includes(s.style), `${mood}: ${s.style}`);
      assert.equal(s.mood, mood);
      if (k) assert.notEqual(s.style, songs[k - 1].style, `${mood}: two ${s.style} in a row`);
      const near = songs.slice(Math.max(0, k - MEMORY), k), tune = x => `${x.style} ${songOf(x).hook}`;
      assert.ok(!near.some(x => tune(x) === tune(s)), `${mood} #${k}: ${tune(s)} again`);
      assert.ok(!near.some(x => titleAt(x.seed) === titleAt(s.seed)), `${mood} #${k}: a title again`);
    }
    assert.ok(new Set(songs.map(s => s.style)).size >= Math.min(5, MOODS[mood].styles.length), `${mood} varies`);
  }
});

test('one genre asked for plays that genre, another tune each time; one Beats no longer has plays them all', () => {
  assert.deepEqual(moodStyles('style:lofi'), ['lofi']);
  const songs = heard('style:lofi', 15);
  assert.ok(songs.every(s => s.style === 'lofi'));
  assert.equal(new Set(songs.map(s => songOf(s).hook)).size, 15, 'fifteen tunes');
  for (const gone of ['style:techno', 'style:afro', 'classic', 'polka']) {
    assert.deepEqual(moodStyles(gone), STYLE_ORDER, gone);
    assert.ok(STYLE_ORDER.includes(radioPick(gone, []).style), gone);
  }
  assert.equal(radioPick('polka', []).mood, 'all');
  assert.deepEqual(radioQueue(), { ready: [], busy: false, skip: false, gen: 0 });
});

test('a new song is numbered from a thousand million up; one from before, below it, is told apart', () => {
  for (let i = 0; i < 200; i++) { const s = newSeed(); assert.ok(s >= NEW && s < 2 ** 32 && Number.isInteger(s)); }
  // (From 2026-12-29 numbered from FRESH up: more titles and covers; every number before keeps its own.)
  assert.equal(newSeed(() => 0), FRESH);
  assert.ok(newSeed(() => 0.999999999) < 2 ** 32 && FRESH > NEW + 3e9 - 1);
  assert.ok(!isOld(seedFrom(4294967295)) && !isOld(seedFrom(0)));
  assert.ok(isOld(123456) && isOld(NEW - 1) && !isOld(NEW));
  assert.deepEqual([versionOf(5), versionOf(NEW)], [21, 22]);
  assert.equal(songOf({ seed: 123456, style: 'house' }), null, 'known only by what was kept of it');
  assert.equal(songOf({ seed: NEW, style: 'techno' }), null);
});

test("a song's name wherever songs are told apart: its number, mood and genre, and what was chosen of it", () => {
  const plain = { seed: NEW + 5, mood: 'chill', style: 'lofi' }, choice = { ...plain, bpm: 90, shift: 2 };
  assert.equal(specKey(plain), `${NEW + 5}:chill:lofi`);
  assert.equal(askOf(plain), null);
  assert.deepEqual(askOf(choice), { bpm: 90, shift: 2 });
  assert.notEqual(specKey(choice), specKey(plain));
  assert.equal(specKey(choice), specKey({ ...plain, shift: 2, bpm: 90 }), 'in whatever order');
  assert.equal(radioId(choice), `radio:${specKey(choice)}`);
  // (As a queue's track keeps it: what was chosen is its `ask`.)
  assert.deepEqual(trackSpec({ ...plain, title: 'x', ask: { bpm: 90, shift: 2 } }), choice);
});

test('the cut, the wait at the outro, and the stretch made first', () => {
  // The cut: the downbeat after the last bar. The wait: back from the outro's first bar to the last hook's.
  assert.equal(cutOf({ bars: 10, bpm: 120 }, 1000), 20000);
  const plan = [['intro', 4], ['verse', 8], ['hook', 8], ['verse', 8], ['hook', 8], ['outro', 4]];
  assert.deepEqual(holdOf({ bpm: 120, plan }), { from: 28 * 2, to: 36 * 2 });
  assert.equal(holdOf({ bpm: 120, plan: [['verse', 8]] }), null);
  // Its opening: eight bars. A place tapped: from that bar's line, eight bars, to the song's end at most.
  const song = { bpm: 120, plan, bars: 40 };
  assert.deepEqual(stretchOf(song), { from: 0, until: 32, ends: false });
  assert.deepEqual(stretchOf(song, 21), { from: 40, until: 72, ends: false });
  assert.deepEqual(stretchOf(song, 75), { from: 148, until: 160, ends: true });
  assert.deepEqual(stretchOf(song, 999), { from: 152, until: 160, ends: true });
});

test('the maker makes the songs with no kit: its opening is the song from its first sample, its place too, its ring its own', async () => {
  const m = maker('lib/maker.worker.mjs'), spec = { seed: NEW + 9, mood: 'groove', style: 'house' };
  const one = await m.radio(spec), wav = parseWav(one.wav), info = songOf(spec);
  assert.equal(one.id, radioId(spec));
  assert.equal(wav.sr, RADIO_SR);
  assert.ok(Math.abs(one.seconds + one.ring - wav.L.length / RADIO_SR) < 1e-6, 'the whole song, ring and all');
  assert.ok(Math.abs(one.seconds - info.seconds) < 1, "as long as it's said to be before it's made");
  assert.ok(one.hold && one.hold.from < one.hold.to && one.hold.to <= one.seconds);
  assert.deepEqual([one.info.style, one.info.bpm, one.info.hook], ['house', info.bpm, info.hook]);
  const o = await m.radioStart(spec), start = parseWav(o.wav);
  let far = 0;
  for (let j = 0; j < start.L.length; j++) far = Math.max(far, Math.abs(start.L[j] - wav.L[j]));
  assert.ok(far <= 1 / 32768, `the opening is the song: ${far}`);
  assert.ok(o.quick && o.id === one.id && o.length > (8 * 240) / info.bpm - 0.1, 'eight bars of it at least');
  // Played file by file: the ring's first second and a half, easing out.
  const file = await m.radio(spec, null, 'blob'), f = parseWav(new Uint8Array(await file.blob.arrayBuffer()));
  assert.ok(Math.abs(f.L.length / RADIO_SR - (file.seconds + Math.min(1.5, one.ring))) < 0.01);
  assert.ok(Math.abs(f.L.at(-1)) < 0.01);
});

test('its parts add up to it, and a clip is its bars at the tempo', async () => {
  const spec = { seed: NEW + 21, mood: 'all', style: 'lofi', seconds: 60 }, recipe = { print: 'radio', radio: spec }, info = songOf(spec);
  const k = info.plan.findIndex(([t]) => t === 'hook'), c = await make.clip(recipe, k), x = parseWav(c.wav);
  assert.equal(c.bars, info.plan[k][1]);
  assert.equal(x.L.length, Math.round(((c.bars * 240) / info.bpm) * RADIO_SR));
  assert.ok(c.peak > 0.2);
  for (const part of ['drums', 'bass', 'music', 'lead']) assert.ok((await make.clip(recipe, k, part)).peak > 0.02, part);
  assert.ok((await make.stems(recipe)) instanceof Uint8Array);
});

// A kit with a four-bar riff and no phrases, and drums.
const SR = 16000;
const BPM = 120;
const riffClip = { kind: 'notes', inst: 'keys', bars: 4, swing: 0, key: { tonic: 9, minor: true }, notes: [0, 16, 32, 48].map((step, k) => ({ step, midi: 57 + k * 2, len: 16 })) };
const longKit = () => {
  const riff = renderClip(riffClip, SR, BPM);
  const hat = renderClip({ kind: 'drums', bars: 1, swing: 0, pitch: 33, steps: { hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0] } }, SR, BPM);
  const shot = d => ({ L: voice(d, 36, SR), R: voice(d, 36, SR) });
  const pieces = [riff, hat, shot('kick'), shot('snare'), shot('hat')];
  return { pieces, roles: ['riff', 'hat', 'kick', 'snare', 'tick'] };
};

test('a break with nothing short enough to fit is never silent: the shortest phrase still plays', () => {
  const { pieces, roles } = longKit();
  const analysis = analyzeRecording(pieces, SR, { bpm: BPM });
  assert.equal(analysis.loops[0], 16, 'a four-bar riff');
  for (let seed = 1; seed <= 12; seed++) {
    const { events } = makeSong(pieces, SR, seed, { analysis, roles, bpm: BPM, plan: [['intro', 4], ['verse', 4], ['break', 2], ['hook', 4], ['outro', 4]], humanize: 0 });
    const inBreak = events.filter(e => e.beat >= 32 && e.beat < 40);
    assert.ok(inBreak.some(e => e.i === 0), `seed ${seed}: the riff plays in the break`);
  }
});

test("an intro with hats first brings a long riff in so it ends with the intro, never running over the verse's", () => {
  const { pieces, roles } = longKit();
  const analysis = analyzeRecording(pieces, SR, { bpm: BPM });
  let hatsFirst = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { events } = makeSong(pieces, SR, seed, { analysis, roles, bpm: BPM, plan: [['intro', 4], ['verse', 8], ['hook', 8], ['outro', 4]], humanize: 0 });
    for (const e of events.filter(x => x.i === 0 && x.beat < 16)) assert.ok(e.beat + 16 <= 16 + 1e-9, `seed ${seed}: a riff at beat ${e.beat} runs over the verse`);
    if (events.some(x => x.i === 1 && x.beat === 0)) hatsFirst++;
  }
  assert.ok(hatsFirst > 0, 'some intros start on the hats');
});

test("trap's snare is on 3 of every bar (it had none)", () => {
  const kit = drumKit(['kick', 'snare', 'sub', 'tick', 'riff']);
  const hits = grooveHits('trap', kit, 2, 1);
  for (const bar of [0, 1]) assert.ok(hits.some(h => h.i === kit.snare && h.beat === bar * 4 + 2), `bar ${bar}`);
});

test('a worker that stops answering: its calls are answered on the page, not left waiting', async () => {
  const workers = [];
  globalThis.Worker = class {
    constructor() {
      this.dead = false;
      workers.push(this);
    }
    postMessage() {}
    terminate() {
      this.dead = true;
    }
  };
  try {
    const m = maker('x', { limit: 30 });
    const one = await m.radio({ seed: NEW + 3, mood: 'chill', style: 'lofi', seconds: 60 }, null);
    assert.ok(workers[0].dead, 'the silent worker let go');
    assert.equal(one.info.style, 'lofi');
  } finally {
    delete globalThis.Worker;
  }
});
