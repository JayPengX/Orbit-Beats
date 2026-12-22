// What a listener would notice in the written songs, measured on their scores (the plan of 12-21): does the hook come
// back the same, does the tune rest, do the parts sit together, how much is going on at once, do two songs differ.
//
//   node scripts/song-check.mjs [songs a genre, 40] [genre …]
//
// Exits 1 when a rule of the songs is broken.

import { writeSong, SONGS } from '../public/lib/writer.mjs';
import { fits } from '../public/lib/songs/book.mjs';

// (`run`: a hand drawn across a zither's strings, on no beat but the one it lands on.)
const TUNES = new Set(['lead', 'soft', 'talk', 'harm', 'bell', 'high', 'solo']), LOW = new Set(['bass', 'sub', 'reese']), BEAT = new Set(['kick', 'snare', 'hats', 'shake', 'perc', 'break', 'cymbal', 'toms', 'fx', 'dust', 'run']), SUNG = new Set(['verse', 'hook', 'drop']);
const n = +process.argv[2] || 40, styles = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SONGS);
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), pct = v => `${Math.round(100 * v)}%`;
let bad = 0;
const wrong = (...m) => { bad++; console.log('  WRONG', ...m); };

// How far a moment is from the song's own clock (beats): its sixteenths, swung as it swings, the triplets a tune may use, a roll's faster hits.
function clock(s) {
  const near = (t, step) => Math.abs(t - Math.round(t / step) * step), beat = s.shuffle ? [0, s.shuffle / 2, s.shuffle, (1 + s.shuffle) / 2, 1] : [0, (1 + s.swing) / 4, 0.5, (3 + s.swing) / 4, 1];
  return (t, id) => { const f = t - Math.floor(t + 1e-9), own = Math.min(...beat.map(b => Math.abs(f - b))); return Math.min(own, TUNES.has(id) ? near(t, 1 / 3) : Infinity, id === 'hats' || id === 'snare' || id === 'perc' ? Math.min(near(t, 1 / 8), near(t, 1 / 6), near(t, 1 / 5)) : Infinity); };
}

for (const style of styles) {
  const same = [], sung = [], parts = [], late = [], secs = [], ids = [], rest = [];
  for (let i = 0; i < n; i++) {
    const seed = 1e9 + i, s = writeSong({ seed, style }), beat = 60000 / s.bpm, bars = s.beats / 4, off = clock(s);
    secs.push((s.beats * 60) / s.bpm); ids.push(`${s.info.hook}/${s.info.loop}/${s.band}`);
    const lead = s.parts.find(p => p.id === 'lead' || p.id === 'bell').notes, top = Math.max(...s.parts.filter(p => !p.shine).flatMap(p => p.notes.flatMap(q => (Array.isArray(q.ms) ? q.ms : q.m ?? 0))));
    // The hook, every time it plays: bar by bar against the first time (its key taken out, a last lift is allowed).
    const long = s.info.hookBars || 8, plays = s.sections.filter(q => q.kind === 'hook' || q.kind === 'drop').flatMap(q => Array.from({ length: Math.floor(q.bars / long) }, (_, k) => q.at + long * k)).map(at => lead.filter(q => q.t >= at * 4 - 0.01 && q.t < (at + long) * 4 - 0.01).map(q => ({ t: +(q.t - at * 4).toFixed(4), d: +q.d.toFixed(4), m: q.m }))).filter(a => a.length);
    const bar = (x, b, k) => JSON.stringify(x.filter(q => q.t >= b * 4 - 0.01 && q.t < b * 4 + 3.99).map(q => [q.t, q.d, q.m - k]));
    for (const a of plays.slice(1)) { const up = a[0].m - plays[0][0].m; let ok = 0; for (let b = 0; b < long; b++) if (bar(a, b, up) === bar(plays[0], b, 0)) ok++; same.push(ok / long); if (ok < long) wrong(style, seed, `the hook comes back with ${ok} of ${long} bars the same`); }
    // How much of its verses and hooks has a tune in it; the longest breath in a hook's every two bars.
    let on = 0, all = 0;
    const tunes = s.parts.filter(p => TUNES.has(p.id)).flatMap(p => p.notes), S = s.sections.filter(q => SUNG.has(q.kind));
    for (const q of S) for (let t = q.at * 4; t < (q.at + q.bars) * 4; t += 0.25) { all++; if (tunes.some(x => x.t <= t + 0.05 && x.t + x.d > t + 0.1)) on++; }
    sung.push(on / all);
    for (let b = 0; b < long; b += 2) { let last = b * 4, gap = 0; for (const q of plays[0].filter(q => q.t >= b * 4 - 0.01 && q.t < b * 4 + 7.99)) (gap = Math.max(gap, q.t - last)), (last = Math.max(last, q.t + q.d)); rest.push(Math.max(gap, b * 4 + 8 - last)); }
    // How many things besides the drums and the bass play at once in a verse or a hook.
    for (const q of S) for (let b = q.at; b < q.at + q.bars; b++) parts.push(new Set(s.parts.filter(p => !LOW.has(p.id) && !BEAT.has(p.id) && p.notes.some(x => x.t < b * 4 + 4 && x.t + (x.d || 0) > b * 4)).map(p => p.id.replace(/[LR\d]$/, ''))).size);
    for (const p of s.parts) for (const q of p.notes) { if (p.id !== 'run') late.push([off(q.t, p.id) * beat, p.id, seed]); if (!(q.t >= -0.01) || q.t > s.beats + 0.01) wrong(style, seed, `${p.id} plays at beat ${q.t}`); }
    if (top > 84) wrong(style, seed, 'something over C6');
    if (Math.abs(bars - s.sections.at(-1).at - s.sections.at(-1).bars) > 1e-9) wrong(style, seed, 'sections and bars disagree');
  }
  late.sort((a, b) => b[0] - a[0]);
  if (late[0][0] > 15) wrong(style, late[0][2], `${late[0][1]} is ${late[0][0].toFixed(0)} ms off the beat`);
  if (Math.min(...secs) < 100 || Math.max(...secs) > 250) wrong(style, 'a song too short or too long');
  const B = SONGS[style].BOOK, pairs = B.hooks.map(h => B.loops.filter(l => fits(h, l)).length);
  for (const [i, k] of pairs.entries()) if (!k) wrong(style, `the hook ${B.hooks[i].id} sits on no loop`);
  console.log(`${style.padEnd(9)} ${n} songs, ${Math.round(Math.min(...secs))} to ${Math.round(Math.max(...secs))} s`);
  console.log(`  the hook the same when it returns    ${pct(mean(same))} (worst ${pct(Math.min(...same))})`);
  console.log(`  a tune playing in verses and hooks   ${pct(mean(sung))} of the time (${pct(Math.min(...sung))} to ${pct(Math.max(...sung))})`);
  console.log(`  a breath in every two bars of a hook ${mean(rest).toFixed(1)} beats (shortest ${Math.min(...rest).toFixed(1)})`);
  console.log(`  parts besides drums and bass         ${mean(parts).toFixed(1)} at once (most ${Math.max(...parts)})`);
  console.log(`  furthest off the shared beat         ${late[0][0].toFixed(0)} ms (${late[0][1]})`);
  console.log(`  different songs                      ${new Set(ids).size} of ${n} by hook, chords and band; ${pairs.reduce((a, b) => a + b, 0)} hook and chord pairings`);
}
process.exit(bad ? 1 : 0);
