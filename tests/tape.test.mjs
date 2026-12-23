// 聽's tape (lib/tape.mjs): the songs as one stream, FLAC frames in MP4, for
// one <audio> through Media Source. Every sample comes back as laid down, a
// song follows a song with nothing between, and with nothing made the hook
// plays again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { FRAME, endAt, flacFrame, frameAt, tapeInit, tapeSegment, tapeFragment, tapeFeed, wavPcm, pickStream, aacConfig } from '../public/lib/tape.mjs';
import { encodeWav } from '../public/engine.mjs';
import { RADIO_SR } from '../public/lib/radio.mjs';

const song = (n, f, hold = null) => {
  const pcm = new Int16Array(n * 2);
  for (let i = 0; i < n; i++) (pcm[2 * i] = f(i)), (pcm[2 * i + 1] = -f(i));
  return { pcm, hold };
};
// A frame read back: its header's CRC-8, both channels' samples, its CRC-16.
function readFrame(b) {
  assert.equal(b[0], 0xff);
  assert.equal(b[1], 0xf8);
  let o = 4;
  const lead = b[o];
  o += lead < 0x80 ? 1 : Math.clz32(~(lead << 24)) ;
  o++; // CRC-8
  const out = [[], []];
  for (const ch of [0, 1]) {
    assert.equal(b[o++], 0x02, 'a verbatim subframe');
    for (let j = 0; j < FRAME; j++, o += 2) out[ch].push((((b[o] << 8) | b[o + 1]) << 16) >> 16);
  }
  assert.equal(o + 2, b.length);
  return out;
}

test('a FLAC frame holds its 4096 samples a side exactly, with its checks', () => {
  const s = song(FRAME * 3, i => Math.round(Math.sin(i / 7) * 32767));
  for (const [at, num] of [[0, 0], [FRAME, 200], [FRAME * 2, 70000]]) {
    const [L, R] = readFrame(flacFrame(s.pcm, at, num, RADIO_SR));
    L.forEach((v, j) => assert.equal(v, s.pcm[(at + j) * 2]));
    R.forEach((v, j) => assert.equal(v, s.pcm[(at + j) * 2 + 1]));
  }
});

test('the tape plays one song into the next with nothing between, the hook again while nothing is made, and ⏭ from where it cuts', () => {
  const a = song(30000, i => (i % 1000) + 1, { from: 0.25, to: 0.75 });
  const b = song(20000, i => -((i % 500) + 1));
  const queue = [];
  const feed = tapeFeed(RADIO_SR);
  const take = n => feed.take(n, () => queue.length > 0, () => queue.shift() || null);
  queue.push(a);
  // Nothing after a: up to its outro (0.75 s), back to its hook (0.25 s), and on.
  const one = take(40000);
  assert.deepEqual(one.marks.map(m => [m.at, m.from]), [[0, 0], [24000, 8000], [40000, 8000]]);
  assert.deepEqual([...one.pcm.subarray(0, 48000)], [...a.pcm.subarray(0, 48000)]);
  assert.deepEqual([...one.pcm.subarray(48000, 80000)], [...a.pcm.subarray(16000, 48000)]);
  // b made: a plays on from its hook to its end, b straight after it.
  queue.push(b);
  const two = take(30000);
  assert.equal(two.filled, 30000);
  const fromA = 30000 - 8000;
  assert.deepEqual([...two.pcm.subarray(0, fromA * 2)], [...a.pcm.subarray(8000 * 2)]);
  assert.deepEqual(two.marks.map(m => [m.at, m.item === b, m.from]), [[fromA, true, 0]]);
  assert.deepEqual([...two.pcm.subarray(fromA * 2)], [...b.pcm.subarray(0, (30000 - fromA) * 2)]);
  assert.ok(two.pcm.every(v => v !== 0), 'not one sample of silence between them');
  // ⏭: a from its start, now.
  feed.cut(a);
  const three = take(100);
  assert.deepEqual(three.marks.map(m => [m.at, m.item === a, m.from]), [[0, true, 0]]);
  assert.deepEqual([...three.pcm], [...a.pcm.subarray(0, 200)]);
  // A song after its own opening (`start`): the opening round until it's made, then the song from its start on.
  const open = song(10000, i => (i % 300) + 1, { from: 0, to: 10000 / RADIO_SR });
  const whole = { ...song(40000, i => -((i % 700) + 1)), start: 20000 / RADIO_SR };
  feed.cut(open);
  const five = take(25000);
  assert.deepEqual(five.marks.map(m => [m.at, m.item === open, m.from]), [[0, true, 0], [10000, true, 0], [20000, true, 0]]);
  queue.push(whole);
  const six = take(10000);
  assert.deepEqual(six.marks.map(m => [m.at, m.item === whole, m.from]), [[5000, true, 20000]]);
  assert.deepEqual([...six.pcm.subarray(10000)], [...whole.pcm.subarray(40000, 50000)]);
  // A drag on the bar: a from its sample 12000 on, marked as from there.
  feed.cut(a, 12000);
  const four = take(100);
  assert.deepEqual(four.marks.map(m => [m.at, m.item === a, m.from]), [[0, true, 12000]]);
  assert.deepEqual([...four.pcm], [...a.pcm.subarray(24000, 24200)]);
});

test('a song’s last hit rings under the next only where it runs into it; a tap or ⏭ crossfades, never a crash out of nowhere', () => {
  // (V21, Jay 2026-11-10: "a volume big up and crash when I click on 今日精選". The ring was mixed into whichever
  // song was made next, so a song tapped or skipped to began on the last one's crash.)
  const sr = RADIO_SR;
  const ringy = (n, cut, v, ringV) => {
    const pcm = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) pcm[2 * i] = pcm[2 * i + 1] = i < cut ? v : ringV;
    return { pcm, hold: null, seconds: cut / sr, ring: (n - cut) / sr };
  };
  const a = ringy(20000, 15000, 1000, 28000), b = ringy(20000, 15000, 2000, 28000);
  const queue = [a, b];
  const feed = tapeFeed(sr);
  const take = n => feed.take(n, () => queue.length > 0, () => queue.shift() || null);
  const one = take(17000);
  assert.equal(one.marks[1].at, 15000, 'b starts at a’s cut');
  assert.equal(one.pcm[2 * 14999], 1000);
  assert.ok(one.pcm[2 * 15000] > 2000 && one.pcm[2 * 16999] > 2000, 'a’s ring under b’s start');
  assert.ok(one.pcm.every(v => Math.abs(v) <= 0.891 * 32767 + 1), 'the ring and the start together held under -1 dBFS (the limiter)');
  // A tap: b cut to, from where a plays. b's own start as it is (no ring of a's), a crossfaded out over 0.15 s.
  const c = ringy(20000, 15000, 3000, 28000);
  feed.cut(c, 0, { item: a, at: 5000 });
  const two = take(10000);
  const fade = Math.round(0.15 * sr);
  assert.ok(Math.abs(two.pcm[0] - 1000) < 50, 'a where it was at first');
  assert.ok(Math.abs(two.pcm[2 * fade + 10] - 3000) < 2, 'then c alone');
  assert.ok(two.pcm.subarray(0, 2 * fade).every(v => v >= 950 && v <= 3010), 'nothing louder than either between');
  assert.ok(two.pcm.every(v => v < 10000), 'no ring at all on a cut');
});

test('a song made while its opening plays comes in on the very sample the opening ends at, however far ahead the stream was laid', () => {
  // The opening is the song's own first ten thousand samples (and a little more, to fade across with), laid down going round
  // again and again; the song is ready a second and a half in. Heard: the song, as if it had been there from the start.
  const note = i => ((i * 7919) % 20011) - 10005;
  const len = 40000, whole = { ...song(120000, note), start: len / RADIO_SR }, open = { ...song(len + 3200, note, { from: len / 2 / RADIO_SR, to: len / RADIO_SR }), quick: true, length: len / RADIO_SR };
  for (const [ts, fr] of [[RADIO_SR, FRAME], [RADIO_SR, 1024]]) {
    const queue = [], feed = tapeFeed(RADIO_SR), t = { marks: [], bases: [0], ts, fr, time: 0 }, laid = [];
    const take = n => { const x = feed.take(n, () => queue.length > 0, () => queue.shift() || null); for (const m of x.marks) t.marks.push({ t: (t.time + m.at) / RADIO_SR, item: m.item, from: m.from / RADIO_SR }); laid.push(x.pcm); t.time += n; };
    const all = () => { const out = new Int16Array(laid.reduce((a, x) => a + x.length, 0)); laid.reduce((o, x) => (out.set(x, o), o + x.length), 0); return out; };
    feed.cut(open);
    for (let k = 0; k < 5; k++) take(20 * FRAME);
    assert.ok(t.marks.length > 3, 'laid down round and round');
    whole.start = len / RADIO_SR;
    queue.push(whole);
    const i = t.marks.findIndex(m => m.item === open && m.t > 0.6);
    const e = endAt(t, i, 0.6);
    assert.ok(e.at <= len / RADIO_SR && e.at > len / RADIO_SR - (fr + 1) / ts, 'from the last whole frame before it ends');
    assert.equal(Math.round(e.at * ts) % fr, 0, 'a whole frame');
    const had = all().subarray(0, Math.round(e.at * RADIO_SR) * 2);
    laid.length = 0;
    laid.push(had);
    t.time = Math.round(e.at * RADIO_SR);
    feed.cut(e.item, Math.round(e.from * RADIO_SR));
    take(FRAME * 10);
    const got = all();
    assert.ok(got.every((v, j) => Math.abs(v - whole.pcm[j]) <= 1), 'the song from its first note on, not a sample late');
  }
});

test('what comes in at a mark is laid from the frame before it; not at one about to begin, nor before the first', () => {
  const a = song(50000, i => i % 100), b = song(50000, i => i % 90), t = { marks: [{ t: 0, item: a, from: 0 }, { t: 1.5, item: b, from: 0 }], bases: [0], ts: RADIO_SR, fr: FRAME, time: 50 * FRAME };
  assert.equal(endAt(t, 0, 0), null);
  assert.equal(endAt(t, 1, 1), null, 'half a second to go');
  const e = endAt(t, 1, 0);
  assert.equal(e.item, a);
  assert.equal(e.at, (11 * FRAME) / RADIO_SR);
  assert.equal(e.from, e.at);
});

test('a cut lands on a whole frame, counted from the cut before it, never past what is laid down', () => {
  assert.equal(frameAt([0], 5000, 4096, 100000), 8192);
  assert.equal(frameAt([0], 8192, 4096, 100000), 8192);
  assert.equal(frameAt([0, 10000], 10001, 4096, 100000), 14096);
  // (Two cuts in a row: the second before the first's place counts from the one before that, and stops at it.)
  assert.equal(frameAt([0, 10000], 5000, 4096, 100000), 8192);
  assert.equal(frameAt([0, 10000], 9000, 4096, 100000), 10000);
  assert.equal(frameAt([0], 99999, 4096, 98304), 98304);
});

test('a section on repeat goes round whatever waits, and one asked to leave goes to its end, then on', () => {
  const s = k => k / RADIO_SR, a = { ...song(30000, i => (i % 900) + 1), loop: { from: s(4000), to: s(9000) } }, b = song(9000, i => -((i % 700) + 1)), queue = [b], feed = tapeFeed(RADIO_SR);
  const take = n => feed.take(n, () => queue.length > 0, () => queue.shift() || null);
  feed.cut(a);
  assert.deepEqual(take(20000).marks.map(m => [m.at, m.from]), [[0, 0], [9000, 4000], [14000, 4000], [19000, 4000]]);
  a.loop = { ...a.loop, last: true };
  assert.deepEqual(take(6000).marks.map(m => [m.at, m.item === b, m.from]), [[4000, true, 0]], 'at the end of the section, once');
});

test('a stretch of a song ends at its length, faded across into the whole song', () => {
  const s = k => k / RADIO_SR, a = { ...song(23200, () => 8000), quick: true, length: s(20000) }, b = { ...song(60000, () => 2000), start: s(20000) }, queue = [b], feed = tapeFeed(RADIO_SR);
  feed.cut(a);
  const { pcm, marks } = feed.take(30000, () => queue.length > 0, () => queue.shift() || null);
  assert.deepEqual(marks.map(m => [m.at, m.from]), [[0, 0], [20000, 20000]]);
  assert.equal(pcm[2 * 19999], 8000);
  assert.ok(pcm[2 * 20010] > 7900 && Math.abs(pcm[2 * 21600] - 5000) < 20, 'half across half way');
  assert.equal(pcm[2 * 23300], 2000);
});

test('two songs on the tape come back sample for sample, as MP4 a player can read', () => {
  const items = [song(90000, i => ((i * 7919) % 50021) - 25010), song(120000, i => ((i * 104729) % 56009) - 28004)];
  const queue = [...items];
  const feed = tapeFeed(RADIO_SR);
  const parts = [tapeInit(RADIO_SR)];
  const laid = [];
  const total = (items[0].pcm.length + items[1].pcm.length) / 2;
  let time = 0;
  for (let k = 0; time + 20 * FRAME <= total; k++) {
    const { pcm } = feed.take(20 * FRAME, () => queue.length > 0, () => queue.shift() || null);
    parts.push(tapeSegment(pcm, 0, 20, { sr: RADIO_SR, time, number: time / FRAME, seq: k + 1 }));
    laid.push(pcm);
    time += 20 * FRAME;
  }
  const want = new Int16Array(time * 2);
  want.set(items[0].pcm);
  want.set(items[1].pcm.subarray(0, time * 2 - items[0].pcm.length), items[0].pcm.length);
  let o = 0;
  for (const p of laid) assert.deepEqual(p, want.subarray(o, (o += p.length)));
  // (Where ffmpeg is installed: read back by a real player.)
  let got = null;
  try {
    const mp4 = Buffer.concat(parts.map(p => Buffer.from(p)));
    const out = execFileSync('ffmpeg', ['-v', 'error', '-f', 'mp4', '-i', 'pipe:0', '-f', 's16le', 'pipe:1'], { input: mp4, maxBuffer: 1e9, stdio: ['pipe', 'pipe', 'ignore'] });
    got = new Int16Array(out.buffer, out.byteOffset, out.length / 2);
  } catch {}
  if (got) assert.ok(got.length === want.length && got.every((v, i) => v === want[i]), 'ffmpeg reads the tape back exactly');
});

test('AAC frames on the tape read back as the same sound (where ffmpeg is installed)', t => {
  const sr = RADIO_SR;
  const n = sr * 2;
  const pcm = new Int16Array(n * 2);
  for (let i = 0; i < n; i++) (pcm[2 * i] = Math.round(Math.sin(i / 11) * 12000)), (pcm[2 * i + 1] = Math.round(Math.sin(i / 17) * 12000));
  let adts;
  try {
    adts = execFileSync('ffmpeg', ['-v', 'error', '-f', 's16le', '-ar', String(sr), '-ac', '2', '-i', 'pipe:0', '-c:a', 'aac', '-f', 'adts', 'pipe:1'], { input: Buffer.from(pcm.buffer), maxBuffer: 1e8, stdio: ['pipe', 'pipe', 'ignore'] });
  } catch {
    return t.skip('no ffmpeg');
  }
  // ADTS frames, their 7-byte headers off: the raw frames an AudioEncoder gives.
  const frames = [];
  for (let o = 0; o + 7 <= adts.length; ) {
    const len = ((adts[o + 3] & 3) << 11) | (adts[o + 4] << 3) | (adts[o + 5] >> 5);
    const head = adts[o + 1] & 1 ? 7 : 9;
    frames.push({ data: new Uint8Array(adts.subarray(o + head, o + len)), dur: 1024 });
    o += len;
  }
  const mp4 = Buffer.concat([tapeInit(sr, { codec: 'aac' }), tapeFragment(frames.slice(0, 30), { time: 0, seq: 1 }), tapeFragment(frames.slice(30), { time: 30 * 1024, seq: 2 })].map(b => Buffer.from(b)));
  const decode = (input, fmt) => execFileSync('ffmpeg', ['-v', 'error', '-f', fmt, '-i', 'pipe:0', '-f', 's16le', '-ac', '2', 'pipe:1'], { input, maxBuffer: 1e8, stdio: ['pipe', 'pipe', 'ignore'] });
  const a = decode(mp4, 'mp4');
  const b = decode(adts, 'aac');
  assert.ok(a.length > n * 3, `decoded ${a.length / 4} samples`);
  // (Same frames, same decoder: the same sound, give or take the decoder's start.)
  const A = new Int16Array(a.buffer, a.byteOffset, a.length / 2);
  const B = new Int16Array(b.buffer, b.byteOffset, b.length / 2);
  let err = 0;
  const m = Math.min(A.length, B.length) - 8192;
  for (let i = 8192; i < m; i++) err = Math.max(err, Math.abs(A[i] - B[i]));
  assert.ok(err < 64, `max difference ${err}`);
  // (ffprobe: every frame there, 1024 apart, in order.)
  const pts = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'frame=pts', '-of', 'csv=p=0', '-f', 'mp4', 'pipe:0'], { input: mp4, stdio: ['pipe', 'pipe', 'ignore'] }).toString().trim().split('\n').map(Number);
  assert.equal(pts.length, frames.length);
  pts.forEach((p, i) => assert.equal(p, i * 1024));
});

test('聽 streams only where Media Source takes a codec and, for AAC or Opus, the phone can pack it; else files, saying why', async () => {
  const env = (types, enc = null) => ({
    ManagedMediaSource: { isTypeSupported: t => types.some(x => t.includes(x)) },
    ...(enc && { AudioEncoder: { isConfigSupported: async c => ({ supported: enc.includes(c.codec) }) } })
  });
  // (macOS Safari: no FLAC through Media Source; AAC through it, and packed.)
  assert.equal((await pickStream(32000, { env: env(['mp4a'], ['mp4a.40.2']) })).codec, 'aac');
  assert.equal((await pickStream(32000, { env: env(['flac', 'mp4a'], ['mp4a.40.2']) })).codec, 'flac');
  assert.equal((await pickStream(32000, { env: env(['opus'], ['opus']) })).codec, 'opus');
  const none = await pickStream(32000, { env: env(['mp4a']) });
  assert.deepEqual([none.path, none.reason], ['files', 'flac: Media Source no; aac: no AudioEncoder; opus: Media Source no']);
  const no = await pickStream(32000, { env: env(['mp4a', 'opus'], ['vorbis']) });
  assert.equal(no.path, 'files');
  assert.match(no.reason, /aac: AudioEncoder no at 32000 Hz; opus: AudioEncoder no/);
  assert.equal((await pickStream(32000, { env: {} })).reason, 'no Media Source');
});

test("AAC's config is the encoder's own, found also inside the descriptors some encoders give (an esds box, its ES_Descriptor); the init carries it as ffmpeg and Apple lay it out", () => {
  const es = Uint8Array.from(Buffer.from('0380808025000100048080801740150000000001f4000001f4000580808005129056e5000680808001020000', 'hex'));
  const box = Uint8Array.from([0, 0, 0, 8 + 4 + es.length, ...Buffer.from('esds'), 0, 0, 0, 0, ...es]);
  assert.deepEqual(aacConfig(new Uint8Array([0x12, 0x90]), 32000), [0x12, 0x90]);
  assert.deepEqual(aacConfig(new DataView(new Uint8Array([0x11, 0x90]).buffer), 32000), [0x11, 0x90]);
  assert.deepEqual(aacConfig(es, 32000), [0x12, 0x90, 0x56, 0xe5, 0x00]);
  assert.deepEqual(aacConfig(box, 32000), [0x12, 0x90, 0x56, 0xe5, 0x00]);
  assert.deepEqual(aacConfig(box.subarray(8), 32000), [0x12, 0x90, 0x56, 0xe5, 0x00]);
  assert.deepEqual(aacConfig(null, 32000), [0x12, 0x90]);   // (AAC-LC, 32 kHz, stereo)
  assert.deepEqual(aacConfig(null, 48000), [0x11, 0x90]);
  const init = Buffer.from(tapeInit(32000, { codec: 'aac', description: es }));
  const at = init.indexOf('esds');
  // (ES_Descriptor, lengths in four bytes, ES_ID 1; DecoderSpecificInfo the encoder's 5 bytes.)
  assert.equal(init.subarray(at + 8, at + 15).toString('hex'), '03808080250001');
  assert.ok(init.includes(Buffer.from('0580808005129056e500', 'hex')));
  assert.equal(init.subarray(4, 12).toString(), 'ftypiso5');
});
