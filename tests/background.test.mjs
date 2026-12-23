// Orbit Beats out of sight (Jay 2026-11-10: the music stopped in the background while he used the other
// Orbit apps and swiped them off). iOS closes the heaviest background pages when the app in front wants
// memory, and WebKit lets a web app's audio session go between sounds unless the page names it. So:
// the workers let go of the recordings they hold when the page is out of sight (asked for again at the
// next song), and the app's sound is music ('playback') from its first sound, never as it opens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { maker } from '../public/lib/maker.mjs';
import * as make from '../public/lib/make.mjs';
import { NEW } from '../public/lib/radio.mjs';

test('the maker lets go of the recordings it holds between songs, and asks for them again', async () => {
  const asks = [];
  make.setReader(async files => (asks.push(files.map(f => f[0])), Object.fromEntries(files.map(([path, both]) => [path, both ? { L: new Int16Array(6400), R: new Int16Array(6400) } : { x: new Int16Array(6400) }]))));
  try {
    const spec = { seed: NEW + 11, mood: 'all', style: 'jazz', seconds: 40 };
    await make.radioStart(spec);
    assert.ok(asks[0].length > 5);
    await make.radioStart(spec);
    assert.equal(asks.length, 1, 'in hand: not asked for twice');
    make.letGo();
    await make.radioStart(spec);
    assert.deepEqual([...asks[1]].sort(), [...asks[0]].sort(), 'let go, then the same again');
  } finally {
    make.letGo();
    make.setReader(async () => ({}));
  }
});

test('letGo goes in line with the calls, after what is being made; the page, making songs itself, never lets go', async () => {
  const workers = [];
  class FakeWorker {
    constructor() {
      this.sent = [];
      workers.push(this);
    }
    postMessage(m) {
      this.sent.push(m);
      queueMicrotask(() => this.onmessage({ data: { id: m.id, ok: true, value: m.fn } }));
    }
    terminate() {}
  }
  globalThis.Worker = FakeWorker;
  try {
    const m = maker('lib/maker.worker.mjs');
    const first = m.radio({ seed: NEW + 1 }, null);
    assert.equal(m.letGo(), true);
    const second = m.radio({ seed: NEW + 2 }, null);
    await Promise.all([first, second]);
    assert.deepEqual(workers[0].sent.map(s => s.fn), ['radio', 'letGo', 'radio']);
    delete globalThis.Worker;
    assert.equal(maker('x').letGo(), false);
  } finally {
    delete globalThis.Worker;
  }
});

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('the sound is music from the first sound (every sound starts through quiet()), not as the app opens; the microphone records on auto', () => {
  // (Only inside functions: no line at the module's top level sets it.)
  for (const line of app.split('\n')) assert.ok(!/^(navigator\.audioSession|soundAs\()/.test(line), line);
});

// Jay 2026-11-11: "Orbit Beats is fighting my audio even when I started playing live video in Orbit Law… unacceptable".
// Another sound taking the phone stops Orbit Beats, and nothing in it starts the sound again by itself: only a tap.
test('Beats yields to another sound and never takes the phone back by itself', () => {
  // (The only resumes left come from a tap: the pointerdown in the page, ▶, a seek, the share sheet Beats opened.)
  for (const line of app.split('\n').filter(l => /ctx\.resume\(\)/.test(l))) assert.match(line, /pointerdown|const audioCtx|if \(ctx\.state !== 'running'\) ctx\.resume/, line);
});

