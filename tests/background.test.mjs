// Orbit Beats out of sight (Jay 2026-11-10: the music stopped in the background while he used the other
// Orbit apps and swiped them off). iOS closes the heaviest background pages when the app in front wants
// memory, and WebKit lets a web app's audio session go between sounds unless the page names it. So:
// the workers let go of their recorded instruments when the page is out of sight (handed back at the
// next call), and the app's sound is music ('playback') from its first sound, never as it opens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { maker } from '../public/lib/maker.mjs';
import * as make from '../public/lib/make.mjs';
import { bankOf, bankGen, useBanks } from '../public/lib/samples.mjs';

const bank = inst => ({ inst, sr: 32000, notes: [{ midi: 60, x: new Int16Array(3200) }] });

test('a worker lets go of its instruments (and the notes made from them), and is handed them again', () => {
  useBanks({ piano: bank('piano'), bass: bank('bass') });
  assert.ok(bankOf('piano') && bankOf('bass'));
  const gen = bankGen();
  assert.equal(make.letGo(), 2);
  assert.equal(bankOf('piano'), null);
  assert.ok(bankGen() > gen, 'the notes rendered before are not used again');
  assert.equal(make.letGo(), 0, 'nothing to let go: nothing changes');
  useBanks({ piano: bank('piano') });
  assert.ok(bankOf('piano'));
  make.letGo();
});

test('letGo goes in line with the calls: one already handed its instruments is made with them, the next is handed them again', async () => {
  const workers = [];
  class FakeWorker {
    constructor() {
      this.sent = [];
      workers.push(this);
    }
    postMessage(m) {
      this.sent.push(m);
      // (Answered at once, as the worker does, in order.)
      queueMicrotask(() => this.onmessage({ data: { id: m.id, ok: true, value: m.fn } }));
    }
    terminate() {}
  }
  globalThis.Worker = FakeWorker;
  try {
    const prep = async (fn, args, sent) => (fn === 'radio' && !sent.has('piano') ? (sent.add('piano'), { piano: bank('piano') }) : null);
    const m = maker('lib/maker.worker.mjs', { prep });
    const first = m.radio({ seed: 1 }, null);
    assert.equal(m.letGo(), true);
    const second = m.radio({ seed: 2 }, 'radio:1');
    await Promise.all([first, second]);
    await new Promise(r => setTimeout(r, 20));
    assert.deepEqual(workers[0].sent.map(s => s.fn), ['setSamples', 'radio', 'letGo', 'setSamples', 'radio']);
    // (The page's maker, with no worker: never lets go, its instruments are the page's own.)
    delete globalThis.Worker;
    assert.equal(maker('x', { prep }).letGo(), false);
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

