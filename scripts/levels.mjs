// public/lib/levels.mjs, measured: how loud every part of every band comes out of its own instrument and tools, and
// the band as a whole, over a few songs each. The songs are then made by these numbers (lib/band.mjs), so any stretch
// of one is the same sound alone as in the whole. Run again when a band, an instrument or its tools change.
//
//   node scripts/levels.mjs [genre …]      (needs ffmpeg, to read the recordings; about ten minutes for all)
//   node scripts/levels.mjs --check [genre …]   how far songs come out from these levels, nothing written

import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { SONGS, writeSong } from '../public/lib/writer.mjs';
import { levelsOf, playScore } from '../public/lib/band.mjs';
import { LEVELS } from '../public/lib/levels.mjs';
import { inHand } from './hand.mjs';

const OUT = new URL('../public/lib/levels.mjs', import.meta.url), AT_LEAST = 6, HEARD = 4, MOST = 24;
if (!isMainThread) {
  parentPort.on('message', ({ style, band, seed, check }) => {
    const score = writeSong({ seed, style, band }), sums = new Map(), set = levelsOf(score);
    inHand(score);
    playScore(score, 32000, { set: {}, tell: (k, v, w) => { const q = sums.get(k) || [0, 0]; sums.set(k, [q[0] + v * w, q[1] + w]); } });
    parentPort.postMessage({ told: [...sums].map(([k, [a, w]]) => [k, a / w]), off: check ? [...sums].map(([k, [a, w]]) => [k, a / w - (set[k] ?? NaN)]) : null });
  });
} else {
  const args = process.argv.slice(2), check = args[0] === '--check' && !!args.shift(), styles = args.length ? args : Object.keys(SONGS), idle = [], todo = [], got = structuredClone(LEVELS);
  const ask = job => new Promise((ok, no) => { const go = w => { w.once('message', m => { w.off('error', no); ok(m); const next = todo.shift(); next ? next(w) : idle.push(w); }); w.once('error', no); w.postMessage(job); }; const w = idle.pop(); w ? go(w) : todo.push(go); });
  for (let i = 0; i < 4; i++) idle.push(new Worker(new URL(import.meta.url)));
  await Promise.all(styles.flatMap(style => SONGS[style].BANDS.map(async ({ id: band }) => {
    // (Songs until every part has been heard in a few: some play in one song in five.)
    const heard = new Map(), need = new Set();
    for (let i = 0; i < MOST; i++) for (const p of writeSong({ seed: 1e9 + 104729 * i + 17, style, band }).parts) if (p.lv != null && p.notes.length) need.add(p.key);
    for (let i = 0; i < MOST && (i < AT_LEAST || [...need].some(k => (heard.get(k)?.length || 0) < HEARD)); i += 2) {
      for (const { told, off } of await Promise.all([i, i + 1].map(k => ask({ style, band, seed: 1e9 + 104729 * k + 17, check })))) for (const [k, v] of off || told) heard.set(k, [...(heard.get(k) || []), v]);
    }
    const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
    if (check) { const far = [...heard].map(([k, l]) => [k, Math.max(...l.map(Math.abs))]).filter(([, v]) => !(v < 3)); console.log(`${style}/${band}`.padEnd(22), `loudness off by up to ${Math.max(...heard.get('loud').map(Math.abs)).toFixed(1)} dB`, far.length ? `| parts: ${far.map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')}` : ''); }
    else { got[`${style}/${band}`] = Object.fromEntries([...heard].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, l]) => [k, Math.round(10 * mean(l)) / 10])); console.log(`${style}/${band}`, heard.get('mix').length, 'songs'); }
  })));
  for (const w of idle) w.terminate();
  // (A band that is gone takes its numbers with it.)
  const bands = Object.entries(SONGS).flatMap(([style, { BANDS }]) => BANDS.map(b => `${style}/${b.id}`)).filter(b => got[b]), head = '// Made by scripts/levels.mjs (don\'t edit): how loud each band\'s parts come out of their instruments, in dB, before\n// they are set to where the band wants them; `mix` and `loud`, how far its whole sound is brought up; `dip`, how\n// much of its bite is taken out (lib/band.mjs).\n\n';
  if (!check) writeFileSync(OUT, `${head}export const LEVELS = {\n${bands.map(b => `  '${b}': ${JSON.stringify(got[b]).replace(/"([a-z]\w*)":/gi, '$1:').replaceAll('"', "'")}`).join(',\n')}\n};\n`);
}
