// The page's way to lib/make.mjs: through its worker (lib/maker.worker.mjs)
// when the browser runs module workers, else on the page. Every call is a
// promise either way, answered in the order asked.
//
// `limit`: nothing heard from the worker for this long (ms) while it has
// something to do, and it is taken as gone: the page makes it itself.
// `read(files, how)`: fetches and decodes the recordings a song plays
// (lib/sampleload.mjs recordings). The worker knows which once it has written
// the song, and asks; they are handed over one by one as they come.
// `restart()`: what's being made is dropped (its calls reject with
// 'cancelled') and a fresh worker takes the next call at once: a song tapped
// never waits behind one made ahead.

// (The page keeps its own for the next worker, so a copy goes: a file at a time, each a moment's work.)
const copied = s => s && Object.fromEntries(Object.entries(s).map(([k, x]) => [k, x.slice()]));
const buffersOf = s => (s ? Object.values(s).map(x => x.buffer) : []);

// (On the page, too, one call after another: each has its recordings in hand while it waits for more.)
let line = Promise.resolve();
const inLine = job => { const done = line.then(job); line = done.catch(() => {}); return done; };

export function maker(url, { limit = 90000, read = async () => ({}) } = {}) {
  let worker = null, local = null, n = 0, last = null, watch = 0, reading = 0;
  const waiting = new Map();   // a call's id -> { resolve, reject, retry }
  const fallback = async () => {
    if (!local) (local = await import('./make.mjs')).setReader(async (files, first) => Object.fromEntries(Object.entries(await read(files, { first })).map(([k, s]) => [k, copied(s)])));
    return local;
  };
  // (While it waits for recordings nothing is wrong with it, however slow the network.)
  const tick = () => { clearTimeout(watch); if (worker && waiting.size && !reading) watch = setTimeout(giveUp, limit); };
  function open() {
    let w = null;
    try { w = new Worker(url, { type: 'module' }); } catch {}
    worker = w; reading = 0;
    if (!w) return;
    w.onmessage = e => {
      if (w !== worker) return;
      const m = e.data;
      if (m.want) return void hand(w, m);
      const asked = waiting.get(m.id);
      if (!asked) return;
      waiting.delete(m.id); tick();
      if (m.ok) asked.resolve(m.value);
      else asked.reject(new Error(m.error));
    };
    // (A worker that can't start, a module it can't load, or one that stops answering (killed for memory, say): the
    // page does it from then on, and what was asked is asked again, never left waiting.)
    w.onerror = e => { e.preventDefault?.(); if (w === worker) giveUp(); };
  }
  open();
  // The recordings the worker asks for: { want: its ask's number, files, first }
  async function hand(w, { want, files, first }) {
    const gone = () => w !== worker;
    reading++; tick();
    await read(files, { first, gone, each: (path, s) => { if (gone()) return; const c = copied(s); w.postMessage({ want, path, sound: c }, buffersOf(c)); } }).catch(() => {});
    if (gone()) return;
    w.postMessage({ want, done: true });
    reading--; tick();
  }
  function drop() { const all = [...waiting.values()]; waiting.clear(); clearTimeout(watch); worker.terminate(); worker = null; return all; }
  function giveUp() { if (worker) for (const w of drop()) w.retry(); }
  const call = (fn, ...args) =>
    new Promise((resolve, reject) => {
      // (A call that throws on the page rejects: never left waiting.)
      const onPage = () => inLine(() => fallback().then(m => m[fn](...args))).then(resolve, reject);
      if (!worker) return onPage();
      const id = ++n;
      waiting.set(id, { resolve, reject, retry: () => (fn !== 'setKit' && last ? fallback().then(m => m.setKit(last)).then(onPage, reject) : onPage()) });
      worker.postMessage({ id, fn, args });
      tick();
    });
  // A fresh worker now, what this one held let go: for one used now and then.
  function reset() {
    if (!worker || waiting.size) return false;
    drop(); open();
    return true;
  }
  function restart() {
    if (!worker || !waiting.size) return false;
    const dropped = drop();
    open();
    if (worker && last) call('setKit', last).catch(() => {});
    for (const w of dropped) w.reject(new Error('cancelled'));
    return true;
  }
  // What the worker holds between songs let go (its recordings, the notes made from them), once it's done with what
  // it was asked. Never on the page.
  function letGo() {
    if (!worker) return false;
    call('letGo').catch(() => {});
    return true;
  }
  // (The 測試工具's 歌都做不出來, testing.mjs.)
  const ask = fn => (...args) => (globalThis.ORBIT_TEST?.flags?.makeFail ? Promise.reject(new Error('test: making fails')) : call(fn, ...args));
  return {
    restart, reset, letGo,
    busy: () => waiting.size > 0,
    setKit: k => ((last = k), call('setKit', k)),
    ...Object.fromEntries(['song', 'stems', 'midi', 'radio', 'radioStart', 'radioWav', 'facts', 'game', 'clip', 'jamBand', 'gridKit', 'cuts'].map(fn => [fn, ask(fn)]))
  };
}
