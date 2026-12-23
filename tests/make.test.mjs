import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as make from '../public/lib/make.mjs';
import { readMidi } from '../public/lib/midi.mjs';
import { MIX, CEILING, BUS_OF } from '../public/lib/mix.mjs';
import { NEW, songOf } from '../public/lib/radio.mjs';
import { STYLES, demoRecording, splitPieces, analyzeRecording, parseWav, makeSong, encodeWav, crc32, renderEvents } from '../public/engine.mjs';

const rec = demoRecording();
const pieces = splitPieces(rec);
const heard = analyzeRecording(pieces, rec.sr);
const kit = { pieces, sr: rec.sr, heard, bpm: heard.bpm, roles: heard.roles };
const recipe = { seed: 4, minBars: 8, maxBars: 8, styles: STYLES, humanize: 100, mix: MIX };

// (Told by yes or no: a difference spelled out, millions of samples long, took all the machine's memory.)
const same = (a, b, what) => assert.ok(a.length === b.length && Buffer.compare(a, b) === 0, what);

// A stored zip's files: [{ name, data }], checking each local header against the central directory.
function unzip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), end = bytes.length - 22;
  assert.equal(v.getUint32(end, true), 0x06054b50);
  const count = v.getUint16(end + 10, true);
  let c = v.getUint32(end + 16, true);
  const out = [];
  for (let k = 0; k < count; k++) {
    assert.equal(v.getUint32(c, true), 0x02014b50);
    const size = v.getUint32(c + 20, true), nlen = v.getUint16(c + 28, true), at = v.getUint32(c + 42, true), crc = v.getUint32(c + 16, true);
    const name = new TextDecoder().decode(bytes.subarray(c + 46, c + 46 + nlen));
    assert.equal(v.getUint32(at, true), 0x04034b50);
    const ln = v.getUint16(at + 26, true);
    const data = bytes.subarray(at + 30 + ln, at + 30 + ln + size);
    assert.equal(crc32(data), crc, name);
    out.push({ name, data });
    c += 46 + nlen;
  }
  return out;
}

test('before a kit: every call says so', async () => {
  await assert.rejects(make.song(recipe), /No kit/);
  await assert.rejects(make.stems(recipe), /No kit/);
  assert.throws(() => make.midi(recipe), /No kit/);
  await assert.rejects(make.song({ jam: [{ i: 0, beat: 0 }] }), /No kit/);
});

test('a song from the demo kit: a WAV, the same as the engine makes, mixed under the ceiling', async () => {
  assert.equal(make.setKit(kit), true);
  const { info, wav } = await make.song(recipe);
  const direct = makeSong(pieces, rec.sr, 4, { analysis: heard, roles: heard.roles, minBars: 8, maxBars: 8, humanize: 1, mix: MIX });
  same(wav, encodeWav(direct.audio, 16), 'as the engine makes it');
  assert.equal(info.mixed, true);
  assert.equal(info.bars, 8);
  const back = parseWav(wav);
  assert.equal(back.sr, rec.sr);
  assert.ok(back.L.every(v => Math.abs(v) <= CEILING + 1e-4));
  const f32 = parseWav((await make.song(recipe, 32)).wav);
  assert.equal(f32.L.length, back.L.length);
  // Each option of a recipe goes through.
  const s = (await make.song({ ...recipe, style: 'phonk', plan: [['intro', 2], ['verse', 4], ['pre', 2], ['hook', 4], ['outro', 2]], detail: 7, humanize: 0, mix: { ...MIX, on: false } })).info;
  assert.deepEqual([s.style, s.detail, s.bars, s.mixed], ['phonk', 7, 14, false]);
  assert.deepEqual(s.plan.map(([t]) => t), ['intro', 'verse', 'pre', 'hook', 'outro']);
  assert.equal((await make.song({ ...recipe, styles: ['trap'], weights: { trap: 5 } })).info.style, 'trap');
});

test('a recipe missing its settings (an old kept song) still makes the song it would have', async () => {
  const bare = await make.song({ seed: 4 });
  assert.ok(parseWav(bare.wav).L.every(Number.isFinite));
  assert.ok(bare.info.peak > 0.1, 'not silent');
  same(bare.wav, (await make.song({ seed: 4, humanize: 100, minBars: 25, maxBars: 29, styles: STYLES, mix: null })).wav, 'every groove Beats ever had, as then');
});

test("a kit at a tempo set by hand: the song at that tempo, its loops heard again", async () => {
  make.setKit({ ...kit, bpm: 100 });
  try {
    const { info } = await make.song(recipe);
    assert.equal(info.bpm, 100);
    assert.ok(info.seconds > info.beats * 0.6 && info.seconds < info.beats * 0.6 + 6, `${info.seconds}s for ${info.beats} beats`);
    assert.equal(readMidi(make.midi(recipe)).bpm, 100);
  } finally {
    make.setKit(kit);
  }
});

test('stems: a zip of each bus as a WAV, named, summing to the song', async () => {
  const zip = await make.stems(recipe, 32, { title: 'My Song', names: { drums: '鼓' } });
  const files = unzip(zip);
  assert.deepEqual(files.map(f => f.name).sort(), ['My Song - bass.wav', 'My Song - fx.wav', 'My Song - hats.wav', 'My Song - keys.wav', 'My Song - 鼓.wav'].sort());
  const song = parseWav((await make.song(recipe, 32)).wav);
  const parts = files.map(f => parseWav(f.data));
  for (const p of parts) assert.equal(p.L.length, song.L.length);
  let worst = 0;
  for (let j = 0; j < song.L.length; j += 3) {
    let l = 0, r = 0;
    for (const p of parts) { l += p.L[j]; r += p.R[j]; }
    worst = Math.max(worst, Math.abs(l - song.L[j]), Math.abs(r - song.R[j]));
  }
  assert.ok(worst < 1e-5, `stems off the mix by ${worst}`);
  // Unmixed: the buses alone, no fx; the default title.
  const plain = unzip(await make.stems({ ...recipe, mix: { on: false } }));
  assert.deepEqual(plain.map(f => f.name).sort(), ['drums', 'hats', 'bass', 'keys'].map(b => `Orbit Beats - ${b}.wav`).sort());
});

test("MIDI: the song's hits, a track a bus, at the kit's tempo", async () => {
  const m = readMidi(make.midi(recipe, { names: { keys: 'Melody' } }));
  assert.equal(m.bpm, 125);
  assert.deepEqual(m.tracks.map(t => t.name), ['drums', 'hats', 'bass', 'Melody']);
  for (const t of m.tracks) for (const n of t.notes) assert.ok(BUS_OF[heard.roles[n.note - 36]] === ['drums', 'hats', 'bass', 'keys'][n.channel]);
  // The same song with or without the mixer: the same hits.
  const unmixed = readMidi(make.midi({ ...recipe, mix: null }));
  assert.deepEqual(unmixed.tracks.map(t => t.notes), m.tracks.map(t => t.notes));
  assert.ok(m.tracks.every(t => t.notes.length > 0));
});

test("a jam's take: its hits on the grid, mixed as asked; hits on no piece left out", async () => {
  const jam = [{ i: 9, beat: 0 }, { i: 12, beat: 0 }, { i: 11, beat: 1 }, { i: 9, beat: 2 }, { i: 18, beat: 4 }, { i: 99, beat: 1 }, { i: -1, beat: 1 }, { i: 9, beat: -2 }];
  const { info, wav } = await make.song({ jam, mix: MIX });
  assert.equal(info.bars, 2);
  assert.deepEqual(info.plan, [['verse', 2]]);
  assert.equal(info.mixed, true);
  assert.ok(parseWav(wav).L.every(Number.isFinite));
  const r = renderEvents(pieces, rec.sr, 125, heard.roles, jam, { mix: null });
  assert.equal(r.events.length, 5, 'only hits on real pieces, from beat 0');
  const B = (60 / 125) * rec.sr;
  assert.deepEqual(r.events.map(e => e.a), [0, 0, Math.round(B), Math.round(2 * B), Math.round(4 * B)]);
  // A plan given, stems, MIDI.
  assert.deepEqual((await make.song({ jam, plan: [['intro', 1], ['hook', 3]], mix: MIX })).info.plan, [['intro', 1], ['hook', 3]]);
  assert.deepEqual(unzip(await make.stems({ jam, mix: MIX })).map(f => f.name).sort(), ['bass', 'drums', 'fx', 'keys'].map(b => `Orbit Beats - ${b}.wav`), 'no hats played, no hats stem');
  assert.equal(readMidi(make.midi({ jam })).tracks.reduce((s, t) => s + t.notes.length, 0), 5);
  // An empty take: a short silence, not an error.
  const empty = await make.song({ jam: [], mix: MIX });
  assert.equal(empty.info.bars, 1);
  assert.ok(parseWav(empty.wav).L.every(v => v === 0));
  // A long take (over 128 bars, ~4 min at 125): still a song, in 16-bar verses.
  const long = renderEvents(pieces, 8000, 125, heard.roles, [{ i: 9, beat: 0 }, { i: 9, beat: 4 * 140 }], {});
  assert.equal(long.info.bars, 141);
  assert.equal(long.info.plan.reduce((s, [, n]) => s + n, 0), 141);
  assert.ok(long.info.plan.every(([t, n]) => t === 'verse' && n >= 1 && n <= 16));
  assert.throws(() => renderEvents(pieces, rec.sr, 125, heard.roles.slice(1), jam), /a role for each/);
});

// ---- Songs on the app's own band ----

const RADIO = { seed: NEW + 31, mood: 'all', style: 'kpop', seconds: 40 }, song = over => ({ print: 'radio', radio: { ...RADIO, ...over } });
const db = x => 10 * Math.log10(x.reduce((a, v) => a + v * v, 0) / x.length + 1e-20);

test("a song on the app's band in parts: four, adding up to it; one left out is gone from it and nothing else is", async () => {
  const files = unzip(await make.stems(song(), 32)), whole = parseWav((await make.song(song(), 32)).wav);
  assert.deepEqual(files.map(f => f.name).sort(), ['bass', 'drums', 'lead', 'music'].map(b => `Orbit Beats - ${b}.wav`));
  const parts = Object.fromEntries(files.map(f => [f.name.match(/- (\w+)/)[1], parseWav(f.data)]));
  let worst = 0;
  for (let j = 0; j < whole.L.length; j += 3) worst = Math.max(worst, Math.abs(Object.values(parts).reduce((a, p) => a + p.L[j], 0) - whole.L[j]));
  assert.ok(worst < 1e-4, `off by ${worst}`);
  for (const [k, p] of Object.entries(parts)) assert.ok(db(p.L) > -45, `${k}: ${db(p.L).toFixed(0)} dB`);
  const m = make.midi(song({ mute: ['drums'] })), all = readMidi(make.midi(song())), less = readMidi(m);
  assert.ok(all.tracks.length > less.tracks.length && less.tracks.every(t => t.notes.every(n => n.channel !== 9)), 'no drums');
  assert.equal(all.bpm, Math.round(songOf(RADIO).bpm));
});

test('a fade: the last section down to nothing by its last bar', async () => {
  const plain = parseWav((await make.song(song(), 32)).wav), x = parseWav((await make.song(song({ fade: true }), 32)).wav), info = songOf(RADIO), sr = x.sr, from = Math.floor((info.bars - info.plan.at(-1)[1]) * (240 / info.bpm) * sr);
  let far = 0;
  for (let j = 0; j < from; j += 5) far = Math.max(far, Math.abs(x.L[j] - plain.L[j]));
  assert.ok(far < 1e-6, 'the same song up to there');
  assert.ok(db(x.L.subarray(x.L.length - sr / 5)) < -40);
});

test('節奏遊戲 gets a song\'s four charts and its opening, before the song is made', async () => {
  const { charts, info, wav, length } = await make.game(RADIO), n = k => charts[k].notes.length;
  assert.equal(info.radio.seed, RADIO.seed);
  assert.ok(length >= (8 * 240) / info.bpm - 0.1 && parseWav(wav).L.length > length * 32000 - 10);
  // (A fast K-pop song has hardly more notes to give 專家 than 困難: a tap or two either way.)
  assert.ok(n('easy') > 5 && n('easy') < n('normal') && n('normal') < n('hard') && n('hard') < 1.05 * n('expert'), ['easy', 'normal', 'hard', 'expert'].map(n).join());
});

test("a take on 即興's band: as long as to where its last loop ends, at a song's loudness, never over", async () => {
  for (const style of ['house', 'jazz']) {
    const band = { seed: NEW + 5, style }, { sp, pieces, roles } = await make.jamBand(band), beat = (60 / sp.bpm) * 32000, long = i => Math.round(pieces[i].L.length / beat);
    const loop = roles.findIndex((r, i) => i > 4 && long(i) >= 16), jam = [{ i: 0, beat: 0 }, { i: loop, beat: 0 }, { i: loop, beat: long(loop) }];
    const { info, wav } = await make.song({ band, jam, mix: MIX }), x = parseWav(wav);
    assert.equal(info.bars, (2 * long(loop)) / 4, `${style}: a loop of ${long(loop)} beats, twice`);
    assert.equal(info.style, style);
    assert.ok(x.L.every(v => Math.abs(v) <= 0.96) && db(x.L) > -26, `${style}: ${db(x.L).toFixed(1)} dB`);
    // The same loop let go of early: to where it was let go.
    assert.equal((await make.song({ band, jam: [{ i: loop, beat: 0, len: 6 }], mix: MIX })).info.bars, 2);
  }
});
