// What a listener would notice in the written songs, measured on their scores (the plan of 12-21): does the hook come
// back the same, does the tune rest, do the parts sit together, how much is going on at once, do two songs differ.
//
//   node scripts/song-check.mjs [songs a genre, 40] [genre …]
//
// Exits 1 when a rule of the songbook is broken.

import { writeSong, fits, strays, chordsOver } from '../public/lib/writer.mjs';
import { KPOP, PUNK, DNB } from '../public/lib/songbook.mjs';

const BOOKS = { kpop: KPOP, punk: PUNK, dnb: DNB };
const TUNES = new Set(['lead', 'soft', 'harm', 'bell', 'high']), LOW = new Set(['bass', 'sub', 'reese']), BEAT = new Set(['kick', 'snare', 'hats', 'shake', 'perc', 'break', 'cymbal', 'toms', 'fx']);
const n = +process.argv[2] || 40, styles = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(BOOKS);
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), pct = v => `${Math.round(100 * v)}%`;
let bad = 0;
const wrong = (...m) => { bad++; console.log('  WRONG', ...m); };

for (const style of styles) {
  const same = [], sung = [], parts = [], late = [], secs = [], ids = [], tops = [], rest = [];
  for (let i = 0; i < n; i++) {
    const s = writeSong({ seed: 1e9 + i, style }), beat = 60000 / s.bpm, bars = s.beats / 4;
    secs.push((s.beats * 60) / s.bpm); ids.push(`${s.info.hook}/${s.info.loop}/${s.band}`);
    const lead = s.parts.find(p => p.id === 'lead' || p.id === 'bell').notes;
    // The hook, every time it plays: bar by bar against the first time (its key taken out, a last lift is allowed).
    const plays = s.sections.filter(q => q.kind === 'hook' || q.kind === 'drop').flatMap(q => Array.from({ length: q.bars / 8 }, (_, k) => q.at + 8 * k)).map(at => lead.filter(q => q.t >= at * 4 - 0.01 && q.t < (at + 8) * 4 - 0.01).map(q => ({ t: +(q.t - at * 4).toFixed(5), d: +q.d.toFixed(5), m: q.m }))).filter(a => a.length);
    for (const a of plays.slice(1)) { const up = a[0].m - plays[0][0].m; let ok = 0; for (let b = 0; b < 8; b++) { const w = (x, k) => JSON.stringify(x.filter(q => q.t >= b * 4 && q.t < b * 4 + 4).map(q => [q.t, q.d, q.m - k])); if (w(a, up) === w(plays[0], 0)) ok++; } same.push(ok); if (ok < 8) wrong(style, 1e9 + i, `the hook comes back with ${ok} of 8 bars the same`); }
    // How much of its verses and hooks has a tune in it; the longest breath in a hook's every two bars.
    let on = 0, all = 0;
    const tunes = s.parts.filter(p => TUNES.has(p.id)).flatMap(p => p.notes);
    for (const q of s.sections.filter(q => ['verse', 'hook', 'drop'].includes(q.kind))) for (let t = q.at * 4; t < (q.at + q.bars) * 4; t += 0.25) { all++; if (tunes.some(x => x.t <= t + 0.05 && x.t + x.d > t + 0.1)) on++; }
    sung.push(on / all);
    for (let b = 0; b < 8; b += 2) { let last = b * 4, gap = 0; for (const q of plays[0].filter(q => q.t >= b * 4 && q.t < b * 4 + 8)) (gap = Math.max(gap, q.t - last)), (last = Math.max(last, q.t + q.d)); rest.push(Math.max(gap, b * 4 + 8 - last)); }
    // How many things besides the drums and the bass play at once in a verse or a hook.
    for (const q of s.sections.filter(q => ['verse', 'hook', 'drop'].includes(q.kind))) for (let b = q.at; b < q.at + q.bars; b++) parts.push(new Set(s.parts.filter(p => !LOW.has(p.id) && !BEAT.has(p.id) && p.notes.some(x => x.t < b * 4 + 4 && x.t + (x.d || 0) > b * 4)).map(p => p.id.replace(/[LR\d]$/, ''))).size);
    // Everything on one clock: how far a hit or a note is from the song's own sixteenths, swing and all.
    const grid = t => { const k = Math.round(t * 4 - (Math.round(t * 4 - s.swing / 2) & 1 ? s.swing : 0)); return Math.abs(t - (k + (k & 1 ? s.swing : 0)) / 4); };
    for (const p of s.parts) for (const q of p.notes) late.push([grid(q.t) * beat, p.id]);
    for (const p of s.parts) for (const q of p.notes) { if (!(q.t >= -0.01) || (q.t > s.beats + 0.01)) wrong(style, 1e9 + i, `${p.id} plays at beat ${q.t}`); if (q.m != null && TUNES.has(p.id)) tops.push(q.m); }
    if (Math.max(...lead.map(q => q.m)) > 84) wrong(style, 1e9 + i, 'a tune over C6');
    if (Math.abs(bars - s.sections.at(-1).at - s.sections.at(-1).bars) > 1e-9) wrong(style, 1e9 + i, 'sections and bars disagree');
  }
  late.sort((a, b) => b[0] - a[0]);
  const B = BOOKS[style], pairs = B.hooks.map(h => B.loops.filter(l => fits(h, l)).length);
  for (const [i, k] of pairs.entries()) if (!k) wrong(style, `the hook ${B.hooks[i].id} sits on no loop`);
  console.log(`${style.padEnd(6)} ${n} songs, ${Math.round(Math.min(...secs))} to ${Math.round(Math.max(...secs))} s`);
  console.log(`  the hook the same when it returns    ${mean(same).toFixed(1)} bars of 8 (worst ${Math.min(...same)})`);
  console.log(`  a tune playing in verses and hooks   ${pct(mean(sung))} of the time (${pct(Math.min(...sung))} to ${pct(Math.max(...sung))})`);
  console.log(`  a breath in every two bars of a hook ${mean(rest).toFixed(1)} beats (shortest ${Math.min(...rest).toFixed(1)})`);
  console.log(`  parts besides drums and bass         ${mean(parts).toFixed(1)} at once (most ${Math.max(...parts)})`);
  console.log(`  furthest off the shared beat         ${late[0][0].toFixed(0)} ms (${late[0][1]})`);
  console.log(`  different songs                      ${new Set(ids).size} of ${n} by hook, chords and band; ${pairs.reduce((a, b) => a + b, 0)} hook and chord pairings`);
}
process.exit(bad ? 1 : 0);
