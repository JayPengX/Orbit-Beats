// The recordings a score plays, read from this repo's own files (ffmpeg) and put in hand, for the scripts that make
// songs outside the app. (The app's own way: lib/sampleload.mjs.)

import { execFileSync } from 'node:child_process';
import { isStereo, needsOf, seamed, tapeUrl, useTapes } from '../public/lib/tapes.mjs';

const HERE = new URL('../public/', import.meta.url).pathname, have = new Set();
export function inHand(score, until) {
  for (const id of needsOf(score, until)) {
    if (have.has(id)) continue;
    have.add(id);
    const two = isStereo(id), b = execFileSync('ffmpeg', ['-v', 'error', '-i', tapeUrl(HERE, id), '-ac', two ? '2' : '1', '-ar', '32000', '-f', 's16le', '-'], { maxBuffer: 1 << 28 }), x = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    useTapes({ [id]: two ? { L: x.filter((_, i) => !(i & 1)), R: x.filter((_, i) => i & 1) } : { x: seamed(id, x) } });
  }
}
