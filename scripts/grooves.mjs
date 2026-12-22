// Real drummers' bars, made into lib/grooves.mjs: `node scripts/grooves.mjs <the Groove MIDI Dataset's folder>`
// (https://magenta.tensorflow.org/datasets/groove, CC BY 4.0, Google LLC; its MIDI files only). Each bar keeps who hit
// what, how hard, and a third of how early or late, so it leans like a person and still sits with the band. Nothing learns
// from them: the bars picked here are played back.
import { readFileSync, writeFileSync } from 'node:fs';

const DIR = process.argv[2];
if (!DIR) throw new Error('where is the dataset? node scripts/grooves.mjs <folder>');
// name: [file, the bars (from 0, in order), a word on it, { a drum's letter: how much louder }]
const PICK = {
  // Punk, at 144 and 140
  open: ['drummer1/session2/62_punk_144_beat_4-4.mid', [33, 34, 35, 38], 'backbeat, open hats on the beat'],
  open2: ['drummer1/session2/62_punk_144_beat_4-4.mid', [57, 58, 61, 63], 'backbeat, open hats, busier kick'],
  shut: ['drummer1/session2/62_punk_144_beat_4-4.mid', [41, 42, 43, 46], 'backbeat, closed hats on the beat'],
  ride: ['drummer1/session2/62_punk_144_beat_4-4.mid', [79, 83, 91, 93], 'backbeat, ride on the beat'],
  toms: ['drummer1/session2/62_punk_144_beat_4-4.mid', [107, 111, 113, 109], 'backbeat over the floor tom'],
  skate: ['drummer1/session2/32_punk_140_beat_4-4.mid', [19, 20, 30, 31], 'double time, closed hats'],
  skateOpen: ['drummer1/session2/32_punk_140_beat_4-4.mid', [13, 14, 26, 27], 'double time, open hats'],
  // Broken beats, at 170
  amen: ['drummer1/session1/80_dance-breakbeat_170_beat_4-4.mid', [17, 18, 25, 26], 'broken beat, closed hats'],
  amen2: ['drummer1/session1/80_dance-breakbeat_170_beat_4-4.mid', [23, 24, 21, 22], 'broken beat, answered'],
  roll: ['drummer1/session1/81_dance-breakbeat_170_beat_4-4.mid', [18, 19, 28, 29], 'broken beat, rolling'],
  amenRide: ['drummer1/session1/80_dance-breakbeat_170_beat_4-4.mid', [47, 48, 55, 56], 'broken beat, ride'],
  step: ['drummer1/session1/81_dance-breakbeat_170_beat_4-4.mid', [9, 10, 12, 13], 'two-step, sixteenth hats'],
  // Hip-hop, 86 to 94
  nod: ['drummer8/session2/9_hiphop_86_beat_4-4.mid', [3, 6, 8, 10], 'backbeat, eighth hats'],
  crisp: ['drummer3/session2/26_hiphop_92_beat_4-4.mid', [6, 13, 2, 14], 'backbeat, the kick late in the bar'],
  ghost: ['drummer8/session1/14_hiphop_94_beat_4-4.mid', [4, 5, 8, 9], 'ghost notes, the second snare late'],
  rolling: ['drummer1/eval_session/6_hiphop-groove6_87_beat_4-4.mid', [4, 6, 8, 12], 'backbeat, sixteenth hats'],
  // Slow, 70 and 75
  lazy: ['drummer8/session1/23_hiphop_70_beat_4-4.mid', [1, 3, 8, 7], 'backbeat, hats off the beat'],
  slouch: ['drummer7/session2/87_hiphop_75_beat_4-4.mid', [2, 4, 13, 16], 'backbeat, sixteenth hats'],
  // City pop, 102 to 120
  disco: ['drummer1/session3/6_dance-disco_120_beat_4-4.mid', [5, 9, 11, 10], 'four on the floor, sixteenth hats'],
  strut: ['drummer1/eval_session/2_funk-groove2_105_beat_4-4.mid', [4, 6, 9, 10], 'a busy kick, ghost notes'],
  glide: ['drummer7/session3/65_funk_112_beat_4-4.mid', [3, 4, 6, 8], 'backbeat, eighth hats, ghost notes', { k: 2 }],
  stroll: ['drummer1/eval_session/10_soul-groove10_102_beat_4-4.mid', [2, 4, 8, 9], 'backbeat, eighth hats'],
  // Ballads, 63 and 83
  soft: ['drummer7/session3/11_pop-soft_83_beat_4-4.mid', [5, 6, 10, 2], 'backbeat, slow eighth hats', { k: 2 }],
  slow: ['drummer7/session3/39_rock-indie_63_beat_4-4.mid', [5, 7, 9, 3], 'backbeat, sixteenth hats', { k: 2 }],
  wide: ['drummer7/session3/22_pop-soft_83_beat_4-4.mid', [5, 9, 5, 2], 'backbeat, ride on the beat', { k: 2 }]
};
// One bar into the next section, each from its own take.
const FILLS = {
  punk: ['drummer1/session2/62_punk_144_beat_4-4.mid:36', 'drummer1/session2/62_punk_144_beat_4-4.mid:44', 'drummer1/session2/62_punk_144_beat_4-4.mid:32', 'drummer1/session2/40_punk_128_fill_4-4.mid:0', 'drummer1/session2/68_punk_144_fill_4-4.mid:0', 'drummer1/session2/70_punk_144_fill_4-4.mid:0', 'drummer1/session2/72_punk_144_fill_4-4.mid:0', 'drummer1/session2/75_punk_144_fill_4-4.mid:0', 'drummer1/session2/78_punk_144_fill_4-4.mid:0', 'drummer1/session2/32_punk_140_beat_4-4.mid:16'],
  broken: ['drummer1/session1/80_dance-breakbeat_170_beat_4-4.mid:20', 'drummer1/session1/80_dance-breakbeat_170_beat_4-4.mid:44', 'drummer1/session1/80_dance-breakbeat_170_beat_4-4.mid:52', 'drummer1/session1/81_dance-breakbeat_170_beat_4-4.mid:3', 'drummer1/session1/81_dance-breakbeat_170_beat_4-4.mid:7'],
  hiphop: ['drummer8/session2/10_hiphop_86_beat_4-4.mid:14', 'drummer8/session2/10_hiphop_86_beat_4-4.mid:18', 'drummer3/session2/26_hiphop_92_beat_4-4.mid:15', 'drummer3/session2/26_hiphop_92_beat_4-4.mid:11', 'drummer8/session2/10_hiphop_86_beat_4-4.mid:23'],
  pop: ['drummer1/session3/6_dance-disco_120_beat_4-4.mid:8', 'drummer1/session3/6_dance-disco_120_beat_4-4.mid:12', 'drummer1/session1/111_funk_95_fill_4-4.mid:0', 'drummer1/session1/119_funk_95_fill_4-4.mid:0', 'drummer1/session1/117_funk_95_fill_4-4.mid:0', 'drummer1/session1/133_funk-fast_125_fill_4-4.mid:0', 'drummer1/session1/137_funk-fast_125_fill_4-4.mid:0', 'drummer1/session1/141_funk-fast_125_fill_4-4.mid:0'],
  soft: ['drummer7/session3/22_pop-soft_83_beat_4-4.mid:6', 'drummer7/session3/23_pop-soft_83_beat_4-4.mid:6', 'drummer7/session3/11_pop-soft_83_beat_4-4.mid:7', 'drummer7/session3/39_rock-indie_63_beat_4-4.mid:10', 'drummer7/session3/11_pop-soft_83_beat_4-4.mid:3']
};
// The kit the dataset was played on (Roland TD-11), as a letter each: kick, snare, side stick, hats (shut, open, foot), ride,
// its bell, two crashes, toms from the high one down.
const LETTER = { 36: 'k', 38: 's', 40: 's', 37: 'x', 42: 'h', 22: 'h', 44: 'p', 46: 'o', 26: 'o', 51: 'r', 59: 'r', 53: 'b', 49: 'c', 55: 'c', 57: 'd', 52: 'd', 48: 't', 50: 't', 45: 'm', 47: 'm', 43: 'f', 58: 'f' };

// A MIDI file's hits: [{ beat, note, vel }] and its tempo.
function readMidi(file) {
  const b = readFileSync(file), tpq = b.readUInt16BE(12);
  let o = 14, bpm = 120;
  const ev = [];
  while (o < b.length) {
    const end = o + 8 + b.readUInt32BE(o + 4);
    let p = o + 8, tick = 0, run = 0;
    const vlq = () => { let v = 0, c; do { c = b[p++]; v = (v << 7) | (c & 127); } while (c & 128); return v; };
    while (p < end) {
      tick += vlq();
      let st = b[p];
      if (st & 128) p++, (run = st < 0xf0 ? st : run); else st = run;
      if (st === 0xff) { const type = b[p++], n = vlq(); if (type === 0x51) bpm = 60000000 / b.readUIntBE(p, 3); p += n; }
      else if (st === 0xf0 || st === 0xf7) { const n = vlq(); p += n; }
      else { const kind = st >> 4, a = b[p++], v = kind === 12 || kind === 13 ? 0 : b[p++]; if (kind === 9 && v > 0) ev.push({ beat: tick / tpq, note: a, vel: v }); }
    }
    o = end;
  }
  return { bpm, ev: ev.sort((x, y) => x.beat - y.beat) };
}
const files = new Map();
function take(name) {
  if (files.has(name)) return files.get(name);
  const { bpm, ev } = readMidi(`${DIR}/${name}`), ms = 60000 / bpm / 4;
  const hits = ev.filter(e => LETTER[e.note]).map(e => { const q = e.beat * 4, s = Math.round(q); return { s, l: LETTER[e.note], v: e.vel, off: (q - s) * ms }; });
  // (How early the whole take sits is the recording's, not the drummer's.)
  const mid = hits.map(h => h.off).sort((a, b) => a - b)[hits.length >> 1];
  for (const h of hits) h.off = Math.round(Math.max(-8, Math.min(8, (h.off - mid) * 0.33)));
  files.set(name, hits);
  return hits;
}
// A bar as text: step, letter, how hard (0 to 99), how late in ms, one hit after another: `0k61-2 4s97 …`.
// (`lift`: a drum the pads heard too softly, brought up.)
function bar(name, k, lift = {}) {
  const best = new Map();
  for (const h of take(name)) if (h.s >= k * 16 && h.s < k * 16 + 16) { const key = `${h.s - k * 16}${h.l}`; if (!best.has(key) || best.get(key).v < h.v) best.set(key, h); }
  return [...best].sort((a, b) => a[1].s - b[1].s || a[0].localeCompare(b[0])).map(([key, h]) => `${key}${Math.max(1, Math.min(99, Math.round((h.v / 127) * 99 * (lift[h.l] || 1))))}${h.off ? (h.off > 0 ? '+' : '') + h.off : ''}`).join(' ');
}
const lines = ['// Real drummers\' bars, by scripts/grooves.mjs from the Groove MIDI Dataset (Google LLC, CC BY 4.0,', '// https://magenta.tensorflow.org/datasets/groove). A hit: its sixteenth (0 to 15), the drum\'s letter (k kick, s snare,', '// x side stick, h o p hats shut, open and by foot, r ride, b its bell, c d crashes, t m f toms), how hard (0 to 99), how late (ms).', '', 'export const GROOVES = {'];
for (const [name, [file, bars, note, lift]] of Object.entries(PICK)) lines.push(`  // ${note}`, `  ${name}: [`, bars.map(k => `    '${bar(file, k, lift)}'`).join(',\n'), '  ],');
lines[lines.length - 1] = '  ]';
lines.push('};', '// One bar into the next section.', 'export const FILLS = {');
for (const [name, list] of Object.entries(FILLS)) lines.push(`  ${name}: [`, list.map(q => { const [f, k] = q.split(':'); return `    '${bar(f, +k)}'`; }).join(',\n'), '  ],');
lines[lines.length - 1] = '  ]';
lines.push('};', '', '// A bar\'s hits: [{ s, l, v (0 to 1), ms }]', "export const hitsOf = bar => bar.split(' ').map(q => { const m = /^(\\d+)([a-z])(\\d+)([+-]\\d+)?$/.exec(q); return { s: +m[1], l: m[2], v: +m[3] / 99, ms: +(m[4] || 0) }; });", '');
writeFileSync(new URL('../public/lib/grooves.mjs', import.meta.url), lines.join('\n'));
console.log(`${Object.keys(PICK).length} grooves, ${Object.values(FILLS).flat().length} fills`);
