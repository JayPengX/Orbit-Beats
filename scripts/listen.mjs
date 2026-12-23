// Songs as WAV files, to listen to: made as the app makes them (ffmpeg reads the recordings), with how loud each one is.
//   node scripts/listen.mjs [genre …] [--songs=1] [--seed=1000000007] [--seconds=60] [--out=<folder>]
// (A seed under 1,000,000,000: a song from before the writer, as it was.)

import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { STYLE_ORDER } from '../public/engine.mjs';
import { radioWav, setReader } from '../public/lib/make.mjs';
import { NEW } from '../public/lib/radio.mjs';
import { read } from './hand.mjs';

const arg = (k, d) => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const genres = process.argv.slice(2).filter(a => !a.startsWith('--')), out = arg('out', join(tmpdir(), 'beats-listen')), seconds = +arg('seconds', 0);
const dB = x => (20 * Math.log10(x)).toFixed(1).padStart(6);
mkdirSync(out, { recursive: true });
setReader(read);
for (const style of genres.length ? genres : STYLE_ORDER)
  for (let k = 0; k < +arg('songs', 1); k++) {
    const seed = +arg('seed', NEW + 7) + k, { info, wav } = await radioWav({ seed, mood: 'all', style, ...(seconds && { seconds }) }), x = new Int16Array(wav.buffer, wav.byteOffset + 44), file = join(out, `${style}-${seed}.wav`);
    let sum = 0, top = 0;
    for (const v of x) (sum += v * v), (top = Math.max(top, Math.abs(v)));
    writeFileSync(file, wav);
    console.log(`${dB(Math.sqrt(sum / x.length) / 32768)} dB RMS ${dB(top / 32768)} dB peak  ${file}  ${info.bpm} BPM, ${info.plan.map(([kind, bars]) => `${kind} ${bars}`).join(', ')}`);
  }
