// The song maker's worker: lib/make.mjs off the page's thread. Asked
// { id, fn, args }, it answers { id, ok, value } or { id, ok: false, error },
// one call after another, handing its bytes over rather than copying them.
// The recordings a song plays it asks the page for (only a page can decode
// them): { want, files, first }, and is given each as it comes, { want, path,
// sound }, then { want, done }.
import * as make from './make.mjs';

const asked = new Map();
let line = Promise.resolve(), n = 0;
make.setReader((files, first) => new Promise(ok => { asked.set(++n, { ok, got: {} }); self.postMessage({ want: n, files, first }); }));

async function answer({ id, fn, args }) {
  try {
    const value = await make[fn](...args);
    self.postMessage({ id, ok: true, value }, [value?.wav?.buffer, value instanceof Uint8Array ? value.buffer : null].filter(Boolean));
  } catch (error) {
    self.postMessage({ id, ok: false, error: String(error?.message || error) });
  }
}
self.onmessage = ({ data: m }) => {
  if (!m.want) return void (line = line.then(() => answer(m)));
  const a = asked.get(m.want);
  if (!a) return;
  if (m.done) asked.delete(m.want), a.ok(a.got);
  else a.got[m.path] = m.sound;
};
