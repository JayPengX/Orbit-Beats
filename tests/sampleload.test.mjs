// lib/sampleload.mjs: the recordings a song plays fetched a few at a time, in the order asked, a song someone is waiting
// on first (all at once, they took the phone's whole link on a slow connection, the app's own files and a tapped song
// behind the songs made ahead); each file once; and with no connection, a song whose sounds are here.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const started = [], held = new Map(), box = { inFlight: 0, most: 0, fail: null, cached: [] };
const nameOf = url => String(url).split('/samples/')[1];
globalThis.fetch = url =>
  new Promise((ok, no) => {
    const path = nameOf(url);
    if (path !== 'v3/click.m4a') box.most = Math.max(box.most, ++box.inFlight), started.push(path);
    const done = () => { if (path !== 'v3/click.m4a') box.inFlight--; box.fail?.test(path) ? no(new Error('offline')) : ok(new Response(new Uint8Array(20000))); };
    if (path === 'v3/click.m4a') done();
    else held.set(path, done);
  });
globalThis.OfflineAudioContext = class {
  decodeAudioData(buf, ok) {
    ok({ length: 4000, sampleRate: 32000, numberOfChannels: 2, getChannelData: () => { const x = new Float32Array(4000); x[3200] = 1; return x; } });
  }
};
globalThis.caches = { open: async () => ({ keys: async () => box.cached.map(p => ({ url: `https://example.com/beats/samples/${p}` })) }) };
const { forgetRecordings, loadBank, pickHere, recordings } = await import('../public/lib/sampleload.mjs');
const { notesOf } = await import('../public/lib/samples.mjs');
const { needsOf, tapePath } = await import('../public/lib/tapes.mjs');
const { writeSong } = await import('../public/lib/writer.mjs');
const settle = () => new Promise(done => setTimeout(done, 5));
const flush = async () => { do { for (const [k, go] of [...held]) held.delete(k), go(); await settle(); } while (held.size); };
const files = (name, n) => Array.from({ length: n }, (_, k) => [`v3/${name}/${k}-3-1.m4a`, 0]);

test('six at a time, in the order asked, a song someone is waiting on first; a file asked for twice comes once', async () => {
  const got = [], ahead = recordings(files('ahead', 14)), now = recordings(files('now', 8), { first: true, each: (path, s) => got.push([path, s.x.length]) }), also = recordings(files('ahead', 3));
  await settle();
  assert.equal(started.length, 6);
  await flush();
  const [a, b, c] = await Promise.all([ahead, now, also]);
  assert.ok(box.most <= 6, `${box.most} at once`);
  assert.deepEqual(started, [...files('ahead', 6), ...files('now', 8), ...files('ahead', 14).slice(6)].map(f => f[0]));
  assert.deepEqual([Object.keys(a).length, Object.keys(b).length, Object.keys(c).length], [14, 8, 3]);
  assert.equal(got.length, 8, 'each handed over as it came');
  assert.ok(a['v3/ahead/0-3-1.m4a'].x instanceof Int16Array);
  // Kept for the next song: not fetched again, until let go.
  await recordings(files('now', 8));
  assert.equal(started.length, 22);
  forgetRecordings();
  const again = recordings(files('now', 2));
  await settle();
  await flush();
  await again;
  assert.equal(started.length, 24);
});

test("one that can't be had is null, the rest come; what nobody wants any more isn't fetched", async () => {
  box.fail = /lost/;
  const got = recordings([['v3/lost/1-3-1.m4a', 0], ['v3/both/1-3-1.m4a', 1]]);
  await settle();
  await flush();
  const x = await got;
  assert.equal(x['v3/lost/1-3-1.m4a'], null);
  assert.ok(x['v3/both/1-3-1.m4a'].L && x['v3/both/1-3-1.m4a'].R, 'both its sides');
  box.fail = null;
  let gone = false;
  const n = started.length, skipped = recordings(files('skipped', 20), { gone: () => gone });
  await settle();
  gone = true;
  await flush();
  await skipped;
  assert.equal(started.length - n, 6, 'those on their way, no more');
});

test("樂器's instrument: every note around its grid, once", async () => {
  const n = started.length, piano = loadBank('piano'), again = loadBank('piano');
  await settle();
  await flush();
  assert.deepEqual([await piano, await again], [true, true]);
  assert.equal(started.length - n, notesOf('piano', 48, 92).length);
  assert.equal(await loadBank('sub'), false, 'a made one has none');
});

test('with no connection the next song is one whose recordings are here; with a good one, just the next', async () => {
  const seeds = [7, 8, 9, 10, 11, 12, 13, 14].map(k => ({ seed: 1e9 + k * 7919, style: 'jazz' })), from = list => { let k = 0; return () => list[k++ % list.length]; };
  assert.equal(pickHere(from(seeds)), seeds[0]);
  box.cached = needsOf(writeSong(seeds[5])).map(tapePath);
  Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true });
  // (The page is told as the phone goes offline; here, by looking again.)
  const { pickHere: pick } = await import('../public/lib/sampleload.mjs?offline');
  await settle();
  assert.equal(pick(from(seeds)), seeds[5]);
});
