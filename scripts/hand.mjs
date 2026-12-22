// The recordings a song plays, read from this repo's own files (ffmpeg), for the scripts and the tests that make songs
// outside the app. (The app's own way: lib/sampleload.mjs.)

import { execFileSync } from 'node:child_process';
import { isStereo, needsOf, seamed, tapePath, useTapes } from '../public/lib/tapes.mjs';

const HERE = new URL('../public/samples/', import.meta.url).pathname;
// A file under samples/ as 16-bit samples at 32 kHz: one side, or both.
export function soundOf(path, both) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', HERE + path, '-ac', both ? '2' : '1', '-ar', '32000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 }), x = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  return both ? { L: x.filter((_, i) => !(i & 1)), R: x.filter((_, i) => i & 1) } : { x };
}
// For lib/make.mjs: setReader(read).
export const read = async files => Object.fromEntries(files.map(([path, both]) => [path, soundOf(path, both)]));
// For lib/band.mjs: a score's put in hand.
const have = new Set();
export function inHand(score, until) {
  for (const id of needsOf(score, until)) {
    if (have.has(id)) continue;
    have.add(id);
    const s = soundOf(tapePath(id), isStereo(id));
    if (s.x) seamed(id, s.x);
    useTapes({ [id]: s });
  }
}
