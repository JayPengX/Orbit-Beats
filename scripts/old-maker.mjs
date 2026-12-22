// public/lib/old/maker21.mjs: the songwriter as it was before the songs were written by hand (V21 and older), whole
// and in one file, for the songs people kept from it: a kept song is only its seed and choices, so the code that
// made it has to stay as it was. Bundled once from the commit below and never edited; lib/make.mjs loads it only
// when an old song is made again.
//
//   node scripts/old-maker.mjs      (needs npm's registry, for esbuild)

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const COMMIT = '7e30b34071f1dcb76ce7a6ccfa78a4c9f7f004b2';
const HERE = new URL('..', import.meta.url).pathname, OUT = join(HERE, 'public/lib/old/maker21.mjs'), WAS = mkdtempSync(join(tmpdir(), 'beats-'));
const git = (...a) => execFileSync('git', ['-C', HERE, ...a], { stdio: ['ignore', 'pipe', 'inherit'] });

const ENTRY = `
import { makeRng } from '../engine.mjs';
import * as make from './make.mjs';
import { radioSpec, radioPlan, songSeconds, REMIX_KEYS, bedFor } from './radio.mjs';
import { specOf, setOf } from './jamset.mjs';
import { SAMPLED, sampleNotes, sampleUrl, specInsts, useBanks, bankOf, drumBank, DRUM_KITS, drumUrl, kitBanks } from './samples.mjs';

export const { radio, radioStart, radioWav, game, clip, stems, song, jamBand, letGo } = make;

// What a song is before it's made: its style, tempo, key, length and form.
export function facts({ seed, mood, style }) {
  const sp = radioSpec(seed, mood || 'all', style || null);
  return { style: sp.style, bpm: sp.bpm, key: sp.key, seconds: songSeconds(sp), plan: radioPlan(makeRng(sp.seed ^ 0x1b873593), sp.bpm, sp.seconds) };
}

// The instruments a call plays, as lib/sampleload.mjs worked them out.
const OPENING_DRUMS = /:(hat|open|shaker|tamb)$/;
function radioInsts(spec, opening) {
  if (!spec || !Number.isFinite(spec.seed)) return [];
  const sp = radioSpec(spec.seed, spec.mood || 'all', spec.style || null);
  for (const k of REMIX_KEYS) if (spec[k] != null) sp[k] = spec[k];
  if (opening) return [...new Set([sp.lead2, sp.chords2, sp.bed || bedFor(sp.style)])].filter(i => i && SAMPLED[i]).concat(kitBanks(sp.style).filter(d => OPENING_DRUMS.test(d)));
  return [...specInsts(sp), ...kitBanks(sp.style)];
}
const setInsts = set => { const sp = specOf(setOf(set)); return [...specInsts(sp), ...kitBanks(sp.style)]; };
function instsOf(fn, [r]) {
  if (fn === 'radioStart') return radioInsts(r, true);
  if (fn === 'radio' || fn === 'radioWav' || fn === 'game') return radioInsts(r, false);
  if (fn === 'jamBand') return setInsts(r);
  return r?.print === 'radio' && r.radio ? radioInsts(r.radio, false) : r?.band ? setInsts(r.band) : [];
}
const drumOf = name => { const [, kit, drum] = name.split(':'), layers = DRUM_KITS[kit]?.[drum]; return layers && { layers, url: f => drumUrl('', kit, f).slice(8) }; };
const noteUrl = (inst, m) => sampleUrl('', inst, m).slice(8);   // (under samples/)
const SECONDS = 3.2, SR = 32000;

// For a call: the files it still needs, and what to do with them. -> { files: [path], take(got) }
export function needs(fn, args) {
  const insts = [...new Set(instsOf(fn, args))].filter(i => (i.startsWith('drum:') ? !drumBank(i) && drumOf(i) : !bankOf(i) && SAMPLED[i]));
  const files = insts.flatMap(i => (i.startsWith('drum:') ? [...new Set(drumOf(i).layers.flat())].map(drumOf(i).url) : sampleNotes(i).map(m => noteUrl(i, m))));
  // (An instrument with a file missing plays its made voice, as it always did.)
  const take = got => {
    const x = p => got[p]?.x?.slice(0, Math.round(SECONDS * SR));
    for (const i of insts) {
      if (i.startsWith('drum:')) { const d = drumOf(i), takes = d.layers.map(pair => pair.map(f => x(d.url(f)))); if (takes.flat().every(Boolean)) useBanks({ [i]: { inst: i, sr: SR, takes } }); }
      else { const notes = sampleNotes(i).map(midi => ({ midi, x: x(noteUrl(i, midi)) })); if (notes.every(n => n.x)) useBanks({ [i]: { inst: i, sr: SR, notes } }); }
    }
  };
  return { files, take };
}
`;
try {
  git('worktree', 'add', '--detach', '--force', WAS, COMMIT);
  const at = join(WAS, 'public/lib/entry21.mjs');
  writeFileSync(at, ENTRY);
  execFileSync('npx', ['--yes', 'esbuild@0.25.12', at, '--bundle', '--format=esm', '--target=es2022', '--minify', '--legal-comments=none', `--outfile=${OUT}`], { stdio: 'inherit' });
  writeFileSync(OUT, `// Made by scripts/old-maker.mjs from commit ${COMMIT.slice(0, 7)} (don't edit): the songwriter of the songs kept before 2026-12.\n${readFileSync(OUT, 'utf8')}`);
} finally {
  try { git('worktree', 'remove', '--force', WAS); } catch {}
  rmSync(WAS, { recursive: true, force: true });
}
