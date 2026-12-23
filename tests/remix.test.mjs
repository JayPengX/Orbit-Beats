// 重新混音 and 取出片段: each remix choice changes what it should and keeps the rest;
// a clip is the right length for its bars at the tempo, and not silent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STYLE_ORDER, parseWav } from '../public/engine.mjs';
import { bandBase, bandsOf, baseOf, bpmAfter, canOf, clipParts, clipSpan, kindOfRecipe, lengthStep, partOf, radioBase, remix, remixId, remixNow, remixTitle, remixed, retime, speedStep, surprise } from '../public/lib/remix.mjs';
import { NEW, isOld, songOf } from '../public/lib/radio.mjs';
import { RING_BARS } from '../public/lib/length.mjs';
import { writeSong } from '../public/lib/writer.mjs';
import * as make from '../public/lib/make.mjs';

const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };
const own = { seed: NEW + 4242, mood: 'chill', style: 'lofi' }, was = songOf(own), base = baseOf({ print: 'radio', radio: own }, was);
// (How many notes of a tune its hooks have between them.)
const tunes = spec => { const s = writeSong(spec), hooks = s.sections.filter(x => x.kind === 'hook' || x.kind === 'drop'); return s.parts.filter(p => p.group === 'lead').flatMap(p => p.notes).filter(q => hooks.some(S => q.t >= S.at * 4 && q.t < (S.at + S.bars) * 4)).length; };

test("the app's own song in another genre: its own tune, that genre's band and drums; as long as it was", () => {
  for (const style of STYLE_ORDER.filter(s => s !== 'lofi')) {
    const { recipe, changed } = remix(base, { style }), r = recipe.radio, now = songOf(r);
    assert.deepEqual(changed, ['style']);
    assert.deepEqual([r.seed, r.style, r.hook], [own.seed, style, `lofi/${was.hook}`], style);
    assert.ok(bandsOf(style).includes(now.band), style);
    assert.ok(Math.abs(now.seconds - was.seconds) < 25, `${style}: ${now.seconds} s for ${was.seconds}`);
    assert.ok(tunes(r) >= 20, `${style}: ${tunes(r)} notes of a tune in its hooks`);
  }
  // Back in its own genre, it is that tune still.
  const there = remix(base, { style: 'house' }).recipe, back = remix(baseOf(there), { style: 'lofi' }).recipe.radio;
  assert.equal(songOf(back).hook, was.hook);
});

test("its own style is not a change; random never picks it", () => {
  assert.deepEqual(remix(base, { style: 'lofi' }).changed, []);
  assert.deepEqual(remix(base, { style: 'techno' }).changed, [], 'nor is one Beats no longer has');
  for (let i = 0; i < 20; i++) assert.notEqual(remix(base, { style: 'random' }).recipe.radio.style, 'lofi');
});

test('faster and slower move the tempo about 15% and nothing else', () => {
  const up = remix(base, { speed: 1 }).recipe.radio, down = remix(base, { speed: -1 }).recipe.radio;
  assert.equal(up.bpm, Math.round(was.bpm * 1.15));
  assert.equal(down.bpm, Math.round(was.bpm / 1.15));
  for (const r of [up, down]) {
    assert.deepEqual({ ...r, bpm: 0 }, { ...own, bpm: 0 });
    assert.deepEqual([songOf(r).hook, songOf(r).band, songOf(r).bars], [was.hook, was.band, was.bars]);
  }
  assert.ok(speedStep(60, -1) >= 50 && speedStep(190, 1) <= 200);
  // A remix of a remix.
  const twice = remix({ ...base, recipe: { print: 'radio', radio: up }, bpm: up.bpm }, { speed: 1 }).recipe.radio;
  assert.equal(twice.bpm, Math.round(up.bpm * 1.15));
});

test("another of the genre's bands: the same song on other instruments", () => {
  const band = bandsOf('lofi').find(b => b !== was.band), { recipe, changed } = remix(base, { band });
  assert.deepEqual(changed, ['band']);
  assert.deepEqual([songOf(recipe.radio).band, songOf(recipe.radio).hook, songOf(recipe.radio).bpm], [band, was.hook, was.bpm]);
  assert.deepEqual(remix(base, { band: was.band }).changed, []);
  assert.deepEqual(remix(base, { band: 'no such' }).changed, []);
});

test('longer and shorter change the length in steps of ten seconds, 0:30 to 8:00', () => {
  for (const dir of [1, -1]) {
    const r = remix(base, { length: dir }).recipe.radio;
    assert.equal(r.seconds, lengthStep(was.seconds, dir));
    assert.ok(Math.abs(songOf(r).seconds - r.seconds) < 25);
  }
  assert.equal(lengthStep(35, -1), 30);
  assert.equal(lengthStep(400, 1), 480);
});

test('key, parts and fade are kept in the recipe; a song with every part left out is refused', () => {
  const { recipe, changed } = remix(base, { shift: 2, mute: ['drums'], fade: true, speed: 2 }), r = recipe.radio;
  assert.deepEqual(changed, ['speed', 'key', 'parts', 'fade']);
  assert.deepEqual([r.shift, r.mute, r.fade, r.bpm], [2, ['drums'], true, bpmAfter(was.bpm, 2)]);
  const now = remixNow(baseOf(recipe));
  assert.deepEqual([now.shift, now.key.tonic, now.mute, now.fade], [2, (was.key.tonic + 2) % 12, ['drums'], true]);
  assert.deepEqual(remix(base, { mute: ['drums', 'bass', 'music', 'lead'] }).changed, []);
  // (Back to the song's own key and every part: nothing of them left in the recipe.)
  const back = remix(baseOf(recipe), { shift: 0, mute: [], fade: false }).recipe.radio;
  assert.ok(!('shift' in back) && !('mute' in back) && !('fade' in back));
  // What the sheet shows as it's picked is what comes of it.
  assert.equal(remixed(base, { shift: -3 }).key.tonic, (was.key.tonic + 9) % 12);
});

test('surprise changes two or three of the four, and only what the song can take', () => {
  for (let i = 0; i < 30; i++) {
    const n = Object.keys(surprise(base)).length;
    assert.ok(n >= 2 && n <= 3);
  }
  const jam = { recipe: { print: 'x', jam: [{ i: 0, beat: 0 }], plan: [['hook', 4]] }, bpm: 100, seconds: 10, style: null };
  assert.deepEqual(Object.keys(surprise(jam)), ['speed']);
});

test('a song from before the writer: its tempo, key, parts, length and fade, as its own maker has them; another genre is a new song', () => {
  const old = { seed: 4242, mood: 'chill', style: 'lofi' }, b = baseOf({ print: 'radio', radio: old }, { bpm: 80, seconds: 150, style: 'lofi', key: { tonic: 2, minor: true } });
  assert.ok(!canOf(b.recipe).band && canOf(b.recipe).key);
  assert.deepEqual(clipParts(b.recipe), ['all', 'drums', 'bass', 'melody']);
  const r = remix(b, { speed: 1, shift: 1, mute: ['melody'] }).recipe.radio;
  assert.deepEqual(r, { ...old, bpm: 92, shift: 1, mute: ['melody'] });
  assert.equal(remixNow({ ...b, recipe: { print: 'radio', radio: r } }).key.tonic, 3);
  const house = remix(b, { style: 'house' }).recipe.radio;
  assert.ok(!isOld(house.seed) && house.style === 'house' && house.seconds === 150);
});

test('kit song: style, sounds, speed and length each set their own field and keep the rest', () => {
  const recipe = { print: 'abc', seed: 7, minBars: 25, maxBars: 29, styles: ['four'], humanize: 100, mix: { on: true }, detail: null, style: 'four', plan: null };
  const kit = baseOf(recipe, { bpm: 100, seconds: 60, style: 'four' });
  assert.equal(kindOfRecipe(recipe), 'kit');
  const keep = (r, ...skip) => { for (const k of Object.keys(recipe)) if (!skip.includes(k)) assert.deepEqual(r[k], recipe[k], k); };
  let r = remix(kit, { style: 'trap' }).recipe;
  assert.equal(r.style, 'trap');
  keep(r, 'style');
  r = remix(kit, { sounds: true }, seq(0.5)).recipe;
  assert.ok(Number.isInteger(r.detail));
  keep(r, 'detail');
  r = remix(kit, { speed: 1 }).recipe;
  assert.ok(Math.abs(r.speed - 1.15) < 1e-9);
  keep(r, 'speed');
  r = remix(kit, { length: 1 }).recipe;
  const long = (x, bpm) => ((x.plan.reduce((a, [, n]) => a + n, 0) + RING_BARS) * 240) / bpm;
  assert.ok(Math.abs(long(r, 100) - 90) < 6, `${long(r, 100)} s`); // (with the last notes' ring)
  keep(r, 'plan');
  // length after a speed-up: the bars are made for the tempo it plays at
  assert.ok(Math.abs(long(remix({ ...kit, recipe: { ...recipe, speed: 1.15 }, bpm: 115 }, { length: 1 }).recipe, 115) - 90) < 6);
});

test("built-in jam take: style moves it to that groove's set, sounds to another set, speed the tape; no length", () => {
  const take = { band: { seed: NEW + 5, style: 'house' }, jam: [{ i: 11, beat: 0 }], plan: [['hook', 4]], mix: {} }, b = baseOf(take, { bpm: 124, seconds: 8, style: 'house' });
  assert.equal(kindOfRecipe(take), 'band');
  assert.equal(remix(b, { style: 'dnb' }).recipe.band.style, 'dnb');
  assert.notEqual(remix(b, { sounds: true }).recipe.band.seed, NEW + 5);
  assert.ok(remix(b, { speed: -1 }).recipe.speed < 1);
  assert.deepEqual(remix(b, { length: 1 }).changed, []);
});

test('pieces not loaded: the built-in band keeps the groove and length', () => {
  const fb = bandBase({ seed: 9 }, { style: 'trap', seconds: 100 }, 1).recipe;
  assert.equal(kindOfRecipe(fb), 'radio');
  assert.deepEqual([fb.radio.style, fb.radio.seconds, isOld(fb.radio.seed)], ['trap', 100, false]);
  assert.ok(STYLE_ORDER.includes(bandBase({ seed: 9 }, { style: 'afro' }, 1).recipe.radio.style), 'a genre that is gone: one there is');
  assert.deepEqual(radioBase({ seed: NEW + 1, mood: 'chill', style: 'lofi', ask: { bpm: 80 } }).recipe.radio, { seed: NEW + 1, mood: 'chill', style: 'lofi', bpm: 80 });
});

test('titles and ids', () => {
  assert.equal(remixTitle('Song'), 'Song (Remix)');
  assert.equal(remixTitle('Song (Remix)'), 'Song (Remix)');
  assert.notEqual(remixId('a', { x: 1 }), remixId('a', { x: 2 }));
  assert.equal(remixId('a', { x: 1 }), remixId('a', { x: 1 }));
});

test('speed on audio: faster is shorter, by the factor', () => {
  const L = Float32Array.from({ length: 200 }, (_, i) => i);
  const a = retime({ sr: 100, L, R: L }, 2);
  assert.equal(a.L.length, 100);
  assert.equal(a.L[10], 20);
  assert.equal(retime({ sr: 100, L, R: L }, 0.5).L.length, 400);
});

test("clip: every section is its bars at the tempo, in every part; the hook's not silent in any", async () => {
  const radio = { seed: NEW + 31, mood: 'all', style: 'kpop', seconds: 60 }, recipe = { print: 'radio', radio }, { plan, bpm } = songOf(radio), k = plan.findIndex(([t]) => t === 'hook');
  assert.deepEqual(clipParts(recipe), ['all', 'drums', 'bass', 'music', 'lead']);
  for (const part of clipParts(recipe)) {
    const c = await make.clip(recipe, k, part), w = parseWav(c.wav), want = (plan[k][1] * 240) / bpm;
    assert.ok(Math.abs(c.seconds - want) < 1e-9);
    assert.equal(w.L.length, Math.round(want * w.sr), part);
    assert.ok(c.peak > 0.01, `${part} is not silent`);
  }
  assert.equal((await make.clip(recipe, 0)).bars, plan[0][1]);
});

test('clip: spans add up, and a part with nothing in it reports silence', () => {
  const plan = [['intro', 4], ['verse', 8]];
  const s0 = clipSpan(plan, 120, 0, 1000);
  const s1 = clipSpan(plan, 120, 1, 1000);
  assert.equal(s0.to, s1.from);
  assert.equal(s1.to - s1.from, 16000);
  const x = { sr: 1000, L: new Float32Array(20000).fill(0.5), R: new Float32Array(20000).fill(0.5) };
  assert.equal(partOf({ drums: x }, 'bass', 0, 1000).peak, 0);
  assert.ok(partOf({ drums: x }, 'drums', 0, 1000).peak > 0.4);
  assert.equal(partOf(x, 'all', 19000, 21000).L.length, 2000); // past the end: silence, same length
});
