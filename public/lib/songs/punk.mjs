// Pop-punk: eighths, a tune you could shout, three chords and one that hurts.

import { loop, chordsOver, under } from './book.mjs';
import { page, pair, bandOf, bound, laid, marks, hits, HARD, deep, stepUnder, below, LETTERS, told } from './page.mjs';
import { FX, pickBass, hp, pk, hi, rec, made } from './rack.mjs';
import { GROOVES, FILLS, hitsOf } from '../grooves.mjs';

// ---- What it is made of ----

const pow = (name, root) => [name, root, []];
const P = { C: pow('C', 'C'), F: pow('F', 'F'), G: pow('Gmaj', 'G'), Am: pow('Am', 'A'), Dm: pow('Dm', 'D'), Em: pow('Em', 'E') };
export const BOOK = {
  loops: [
    loop('1564', 1, P.C, P.G, P.Am, P.F), loop('1465', 1, P.C, P.F, P.Am, P.G), loop('6415', 1, P.Am, P.F, P.C, P.G), loop('1645', 1, P.C, P.Am, P.F, P.G),
    loop('1345', 1, P.C, P.Em, P.F, P.G), loop('4156', 1, P.F, P.C, P.G, P.Am), loop('4561', 1, P.F, P.G, P.Am, P.C),
    loop('4165', 1, P.F, P.C, P.Am, P.G),
    loop('6545', 1, P.Am, P.G, P.F, P.G),
    loop('1545', 1, P.C, P.G, P.F, P.G)
  ],
  // Under the verse: often only two chords, so the hook's four feel wide.
  verses: [loop('1145', 1, P.C, P.C, P.F, P.G), loop('1414', 2, P.C, P.F), loop('6644', 2, P.Am, P.F), loop('1155', 1, P.C, P.C, P.G, P.F), loop('6451', 1, P.Am, P.F, P.G, P.C), loop('1664', 1, P.C, P.Am, P.Am, P.F)],
  pres: [loop('4545', 1, P.F, P.G, P.F, P.G), loop('2456', 1, P.Dm, P.F, P.G, P.G), loop('6545', 1, P.Am, P.G, P.F, P.G), loop('4655', 1, P.F, P.Am, P.G, P.G)],
  // (Where a phrase has two endings, the first that sits on the song's chords is the one it keeps.)
  hooks: [
    { id: 'sing', a: 'E5:2 E5:2 E5:2 D5:2 C5:4 D5:2 E5:2 | G5:6 E5:2 D5:4 -:4', turn: ['G5:6 E5:2 C5:4 -:4', 'B4:4 D5:4 G5:4 -:4'], b: ['E5:2 E5:2 E5:2 G5:2 A5:4 G5:4 | E5:4 D5:4 C5:4 -:4', 'E5:2 E5:2 E5:2 G5:2 A5:4 G5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'climb', a: ['G4:2 C5:2 E5:4 D5:2 C5:2 D5:4 | B4:2 D5:2 G5:4 D5:4 -:4', 'G4:2 C5:2 E5:4 D5:2 C5:2 D5:4 | A4:2 C5:2 G5:4 E5:4 -:4'], turn: ['A4:2 C5:2 A5:4 G5:4 -:4', 'B4:2 D5:2 A5:4 G5:4 -:4'], b: ['G4:2 C5:2 E5:4 G5:2 E5:2 D5:4 | A4:2 C5:2 D5:4 C5:4 -:4', 'G4:2 C5:2 E5:4 G5:2 E5:2 D5:4 | B4:2 D5:2 B5:4 G5:4 -:4'] },
    { id: 'push', a: 'C5:3 C5:3 C5:2 D5:2 E5:4 G5:2 | -:2 G5:2 E5:2 C5:2 D5:4 -:4', turn: ['-:2 G5:2 E5:2 D5:2 C5:4 -:4', '-:2 G5:2 E5:2 D5:2 G5:4 -:4'], b: 'C5:3 C5:3 C5:2 D5:2 E5:4 G5:2 | A5:6 G5:6 -:4' },
    { id: 'high', a: 'C6:4 B5:2 G5:2 A5:4 G5:2 E5:2 | D5:6 E5:2 G5:4 -:4', turn: ['A5:6 G5:2 E5:4 -:4', 'A5:6 G5:2 D5:4 -:4'], b: ['C6:4 B5:2 G5:2 A5:4 G5:4 | E5:2 D5:4 C5:6 -:4', 'C6:4 B5:2 G5:2 A5:4 G5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'again', a: ['E5:2 D5:2 E5:4 G5:2 E5:2 D5:4 | B4:4 D5:4 G5:4 -:4', 'E5:2 D5:2 E5:4 G5:2 E5:2 D5:4 | C5:4 D5:4 G5:4 -:4'], turn: ['C5:4 A4:4 C5:4 -:4', 'D5:4 B4:4 D5:4 -:4'], b: ['E5:2 D5:2 E5:4 G5:2 A5:2 G5:4 | A5:4 G5:4 E5:4 -:4', 'E5:2 D5:2 E5:4 G5:2 A5:2 G5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'lean', a: ['A5:4 A5:2 G5:2 E5:4 D5:2 E5:2 | C5:4 D5:4 C5:4 -:4', 'A5:4 A5:2 G5:2 E5:4 D5:2 E5:2 | D5:4 B4:4 D5:4 -:4'], turn: ['C5:4 D5:4 E5:4 -:4', 'D5:4 E5:4 G5:4 -:4'], b: ['A5:4 A5:2 G5:2 E5:4 G5:4 | A5:2 G5:2 E5:4 D5:4 -:4', 'A5:4 A5:2 G5:2 E5:4 G5:4 | A5:2 G5:2 E5:4 G5:4 -:4'] },
    { id: 'gallop', a: ['G5:2 G5:2 G5:2 E5:2 G5:4 E5:4 | D5:2 D5:2 D5:2 B4:2 D5:4 -:4', 'G5:2 G5:2 G5:2 E5:2 G5:4 E5:4 | C5:2 C5:2 C5:2 A4:2 C5:4 -:4'], turn: ['C5:2 C5:2 C5:2 A4:2 C5:4 -:4', 'D5:2 D5:2 D5:2 E5:2 D5:4 -:4'], b: ['G5:2 G5:2 G5:2 E5:2 G5:4 A5:4 | A5:4 G5:2 E5:2 C5:4 -:4', 'G5:2 G5:2 G5:2 E5:2 G5:4 A5:4 | B5:4 A5:2 G5:2 D5:4 -:4'] },
    { id: 'drop', a: ['G5:6 E5:2 C5:4 E5:4 | D5:6 B4:2 G4:4 -:4', 'G5:6 E5:2 C5:4 E5:4 | F5:6 E5:2 C5:4 -:4'], turn: ['E5:6 C5:2 A4:4 -:4', 'B4:6 D5:2 G5:4 -:4'], b: ['G5:6 E5:2 C5:4 E5:4 | F5:4 E5:4 C5:4 -:4', 'G5:6 E5:2 C5:4 E5:4 | D5:4 E5:4 G5:4 -:4'] },
    { id: 'skylight', a: 'G5:2 G5:2 A5:2 G5:4 E5:2 D5:4 | E5:4 G5:4 D5:4 -:4', turn: 'E5:4 D5:4 A4:4 -:4', b: 'G5:2 G5:2 A5:2 G5:4 A5:2 G5:4 | A5:4 G5:4 E5:4 -:4' },
    { id: 'parking', a: '-:2 E5:2 E5:2 G5:2 A5:4 G5:4 | -:2 E5:2 D5:2 E5:2 D5:4 -:4', turn: '-:2 E5:2 D5:2 A4:2 D5:4 -:4', b: '-:2 E5:2 E5:2 G5:2 A5:4 G5:4 | -:2 G5:2 A5:2 G5:2 E5:4 -:4' },
    { id: 'bleachers', a: 'D5:4 E5:4 G5:6 E5:2 | D5:4 A4:4 D5:4 -:4', turn: 'D5:4 A4:4 G4:4 -:4', b: 'D5:4 E5:4 G5:6 A5:2 | G5:4 E5:4 D5:4 -:4' },
    { id: 'scooter', a: 'A5:2 A5:2 A5:2 G5:2 A5:2 G5:2 E5:4 | G5:2 G5:2 G5:2 E5:2 D5:4 -:4', turn: 'G5:2 G5:2 E5:2 D5:2 E5:4 -:4', b: 'A5:2 A5:2 A5:2 G5:2 A5:2 G5:2 E5:2 G5:2 | A5:6 G5:6 -:4' },
    { id: 'curfew', a: 'E5:6 G5:2 D5:6 E5:2 | A4:4 D5:4 E5:4 -:4', turn: 'A4:4 E5:4 D5:4 -:4', b: 'E5:6 G5:2 D5:6 G5:2 | A5:4 G5:4 D5:4 -:4' },
    { id: 'sneakers', a: 'G4:2 D5:2 E5:2 G5:4 A5:2 G5:4 | G4:2 D5:2 E5:2 G5:2 D5:4 -:4', turn: 'G4:2 D5:2 E5:2 D5:2 A4:4 -:4', b: ['G4:2 D5:2 E5:2 G5:4 A5:2 B5:4 | A5:4 G5:4 D5:4 -:4', 'G4:2 D5:2 E5:2 G5:4 A5:2 D5:4 | G5:4 A5:4 G5:4 -:4'] },
    { id: 'rooftop', a: 'A5:6 G5:6 E5:4 | G5:4 D5:8 -:4', turn: 'E5:4 D5:8 -:4', b: ['A5:6 G5:6 A5:4 | C6:4 A5:4 G5:4 -:4', 'A5:6 G5:6 A5:4 | B5:4 A5:4 G5:4 -:4'] },
    { id: 'tape', a: 'G5:2 D5:2 -:2 G5:2 A5:2 G5:4 E5:2 | -:2 D5:2 E5:4 D5:4 -:4', turn: '-:2 D5:2 E5:4 A4:4 -:4', b: ['G5:2 D5:2 -:2 G5:2 A5:2 B5:4 A5:2 | -:2 G5:2 A5:4 G5:4 -:4', 'G5:2 D5:2 -:2 G5:2 A5:2 G5:4 A5:2 | -:2 G5:2 E5:4 G5:4 -:4'] },
    { id: 'fireworks', a: 'G5:8 A5:4 G5:4 | E5:8 D5:4 -:4', turn: 'D5:8 A4:4 -:4', b: 'G5:8 A5:4 G5:4 | E5:4 G5:4 A5:4 -:4' },
    { id: 'detention', a: 'D5:2 E5:2 D5:2 E5:2 G5:4 E5:4 | D5:2 E5:2 D5:2 A4:2 D5:4 -:4', turn: 'D5:2 E5:2 D5:2 A4:2 G4:4 -:4', b: 'D5:2 E5:2 D5:2 E5:2 G5:4 A5:4 | G5:2 A5:2 G5:2 E5:2 D5:4 -:4' },
    { id: 'lastbell', a: 'A5:4 G5:4 E5:4 G5:4 | D5:6 E5:6 -:4', turn: 'D5:6 A4:6 -:4', b: 'A5:4 G5:4 E5:4 A5:4 | B5:6 G5:6 -:4' },
    { id: 'freeway', a: 'E5:3 E5:3 G5:2 A5:3 G5:3 E5:2 | D5:3 D5:3 E5:2 D5:4 -:4', turn: 'D5:3 D5:3 E5:2 A4:4 -:4', b: 'E5:3 E5:3 G5:2 A5:3 G5:3 A5:2 | G5:3 E5:3 D5:2 E5:4 -:4' }
  ],
  // The rhythm guitars: X a chord left to ring, x one under the heel of the hand, - held.
  strums: {
    verse: ['x-x-x-x-x-x-x-x-', 'X-x-x-X-x-x-X-x-', 'x-x-x-x-x-x-X-x-', 'X-x-x-x-X-x-x-x-'],
    hook: ['X-X-X-X-X-X-X-X-', 'X-----X-X-X-X-X-', 'X-----X---X-X-X-', 'X---X-X---X-X-X-'],
    pre: ['X-------X-------', 'X---------------', 'X-----X---------'],
    wide: ['X---------------|--------X-------', 'X---------------']
  },
  // A picked figure under a verse: 0 the root, 1 its fifth, 2 the octave, 3 the third over it, 4 the fifth over that.
  riffs: ['2.3.4.3.2.3.4.3.', '0.2.1.2.3.2.1.2.', '4.3.2.1.4.3.2.1.', '2.2.4.2.3.2.1.2.', '3...2.3...4.3.2.', '2.2.3.2.4.2.3.2.', '0.1.2.1.3.1.2.1.'],
  bass: ['R-R-R-R-R-R-R-R-|R-R-R-R-R-R-R-n-', 'R-R-R-R-R-R-5-n-', 'R---R-R-R---R-n-', 'R-R-R-O-R-R-R-n-'],
  // Which of the drummer's bars play where.
  beats: [
    { bpm: [160, 176], verse: 'shut', more: 'toms', pre: 'toms', hook: 'open', last: 'ride' },
    { bpm: [166, 180], verse: 'shut', more: 'shut', pre: 'toms', hook: 'open2', last: 'open' },
    { bpm: [168, 184], verse: 'toms', more: 'shut', pre: 'ride', hook: 'open', last: 'skateOpen' },
    { bpm: [172, 185], verse: 'skate', more: 'skate', pre: 'toms', hook: 'open2', last: 'skateOpen' }
  ],
  // Half the speed under the bridge.
  slow: { k: 'X.........x.....|X.....x...X.....', s: '........X.......', r: 'x...x...x...x...' }
};

// ---- Its songs ----

const FORMS = [
  [['riff', 8], ['verse', 8], ['verse', 8, { more: true }], ['pre', 8], ['hook', 16], ['riff', 4], ['verse', 8, { more: true }], ['pre', 8], ['hook', 16], ['bridge', 16], ['hook', 16, { last: true }], ['end', 2]],
  [['cold', 8], ['riff', 4], ['verse', 16, { more: true }], ['pre', 4], ['hook', 16], ['verse', 8, { more: true }], ['pre', 4], ['hook', 16], ['bridge', 8], ['cold', 8], ['hook', 16, { last: true }], ['end', 2]],
  [['riff', 8], ['verse', 16], ['hook', 8], ['verse', 8, { more: true }], ['pre', 8], ['hook', 16], ['bridge', 16], ['pre', 4], ['hook', 16, { last: true }], ['riff', 4], ['end', 2]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, beat = pick(B.beats), pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick);
  const verse = pick(B.verses), pre = pick(B.pres), band = bandOf(BANDS, ask, pick), form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars;
  // (The guitars' lowest string is E: the key puts the hook's roots on the low strings and its tune where a guitar sings.)
  const top = Math.max(...lead.map(q => q.m)), keys = [-5, -4, -3, -2, 0, 2].filter(k => top + k <= 81 && top + k >= 74), key = pick(keys.length ? keys : [-3]) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), strumV = pick(B.strums.verse), strumH = pick(B.strums.hook), strumP = pick(B.strums.pre), wide = pick(B.strums.wide), riff = pick(B.riffs), low = [pick(B.bass), pick(B.bass)];
  const E = 40 - key;   // the low string, in the key it is written in
  const shape = pc => { const r = deep(pc, E); return [r, r + 7, r + 12]; };
  const drums = (at, name, n) => { for (let b = 0; b < n; b++) play(at + b, GROOVES[name][b % 4]); };
  const play = (bar, text, from = 0) => { for (const q of hitsOf(text)) { if (q.s < from) continue; const [id, s] = LETTERS[q.l]; P.hit(id, bar * 16 + q.s, s, q.l === 'k' ? (q.v > 0.22 ? 0.72 + 0.28 * q.v : 0.5) : q.l === 's' ? (q.v > 0.5 ? 0.8 + 0.2 * q.v : q.v * 0.8) : 0.35 + 0.6 * q.v, { ms: q.ms }); } };
  const fill = bar => { P.turn(bar); play(bar, pick(FILLS.punk)); };
  const guitars = (S, chords, pattern, from, n, v, ids = ['gtrL', 'gtrR']) => marks(pattern, n, (s, c, len) => { const q = under(chords, from * 16 + s), left = q.s + q.n - (from * 16 + s); for (const id of ids) P.strum(id, (S.at + from) * 16 + s, Math.min(len, left), c === 'x' ? shape(q.bass).slice(0, 2) : shape(q.bass), v * (s % 4 === 0 ? 1 : 0.9), { mute: c === 'x', up: c === 'X' && len <= 2 && s % 4 === 2 }); });
  const bass = (S, chords, pattern, from, n, v = 0.88) => marks(pattern, n, (s, c, len) => { const k = from * 16 + s, q = under(chords, k), next = under(chords, (k + 16 - (k % 16)) % (S.bars * 16)) || q, r = deep(q.bass, 28 - key); P.note('bass', S.at * 16 + k, len, c === 'O' ? r + 12 : c === '5' ? r + 7 : c === 'n' && next.bass !== q.bass ? stepUnder(deep(next.bass, 28 - key), 0) : r, v * (s % 4 === 0 ? 1 : 0.92), { gap: 0.03 }); });
  const picked = (S, chords, from, n, v, id = 'pick') => marks(riff, n, (s, c) => { const q = under(chords, from * 16 + s), r = shape(q.bass)[0], third = q.tone.has((q.bass + 4) % 12) ? 16 : 15; P.note(id, (S.at + from) * 16 + s, 2, [r, r + 7, r + 12, r + third, r + 19][+c], v * (s % 4 === 0 ? 1 : 0.88)); });
  const sing = (id, bar, notes, v, up = 0) => { for (const q of notes) P.note(id, bar * 16 + q.s, q.n, q.m + up, v * (q.s % 8 === 0 ? 1 : 0.94), { gap: 0.02, ...(q.n >= 4 && q.s % 32 === 0 ? { from: -2 } : {}) }); };
  const crash = (bar, v = 0.9) => P.hit('cymbal', bar * 16, 'c', v);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], c = chordsOver(S.kind === 'verse' && !ask.jam ? verse : S.kind === 'pre' ? pre : loop, S.bars);
    if (S.kind === 'riff') {
      // The hook's tune on guitar: alone with one guitar at first, then with everyone.
      const alone = S.at === 0 && S.bars === 8 ? 4 : 0;
      sing('lead', S.at, lead.filter(q => q.s < S.bars * 16), 0.85);
      if (alone) { guitars(S, c, 'x-x-x-x-x-x-x-x-', 0, 4, 0.75, ['gtrL']); fill(S.at + 3); }
      guitars(S, c, strumH, alone, S.bars - alone, 0.95); bass(S, c, low[0], alone, S.bars - alone);
      drums(S.at + alone, beat.hook, S.bars - alone - 1); fill(S.at + S.bars - 1); crash(S.at + alone);
    } else if (S.kind === 'cold') {
      guitars(S, c, 'X-------X-------', 0, 8, 0.8, ['gtrL']); sing('lead', S.at, lead, 0.8); fill(S.at + 7);
      if (S.at) picked(S, c, 0, 7, 0.6);
    } else if (S.kind === 'verse') {
      const half = S.bars === 16 ? 8 : S.bars;
      guitars(S, c, strumV, 0, S.bars, 0.8, S.more ? ['gtrL', 'gtrR'] : ['gtrL']); bass(S, c, low[0], 0, S.bars, 0.82);
      picked(S, c, S.more ? 0 : half === S.bars ? 0 : 8, S.more ? S.bars : S.bars - (half === S.bars ? 0 : 8), 0.62);
      for (let b = 0; b < S.bars; b += 8) { drums(S.at + b, S.more && b ? beat.more : beat.verse, 7); fill(S.at + b + 7); }
      crash(S.at, 0.7);
      // (An amp makes a muted string as loud as an open chord: the hand on the mixer is what lets the hook in.)
      P.ride(['gtrL', 'gtrR'], S, S.more ? -3 : -4); P.ride(['snare', 'toms'], S, -2.5); P.ride(['kick', 'bass', 'hats'], S, -1);
    } else if (S.kind === 'pre') {
      guitars(S, c, strumP, 0, S.bars, 0.88); bass(S, c, 'R-R-R-R-R-R-R-R-', 0, S.bars, 0.85); drums(S.at, beat.pre, S.bars - 1); fill(S.at + S.bars - 1); crash(S.at, 0.8);
      P.ride(['gtrL', 'gtrR', 'snare', 'toms'], S, -1);
    } else if (S.kind === 'hook') {
      guitars(S, c, strumH, 0, S.bars, 1); bass(S, c, low[1], 0, S.bars, 0.95);
      for (let b = 0; b < S.bars; b += 8) {
        drums(S.at + b, S.last && b ? beat.last : beat.hook, 7); fill(S.at + b + 7); crash(S.at + b, 1);
        sing('lead', S.at + b, lead, 0.95);
        // (The second time round, a second guitar under the tune.)
        if (b) sing('harm', S.at + b, lead.map(q => ({ ...q, m: below(q.m, under(c, q.s)) })), 0.8);
      }
    } else if (S.kind === 'bridge') {
      // Half the speed and room to breathe, then everything back.
      const n = S.bars, calm = n - 4;
      picked(S, c, 0, n, 0.7); for (const q of c) P.note('bass', S.at * 16 + q.s, q.n, deep(q.bass, 28 - key), 0.75, { gap: 0.03 });
      for (const [d, id, s] of [['k', 'kick', 'k'], ['s', 'snare', 's'], ['r', 'cymbal', 'r']]) marks(B.slow[d], calm - (n > 8 ? 0 : 0), hits((q, m) => P.hit(id, S.at * 16 + q, s, HARD[m] * (d === 'r' ? 0.6 : 0.95))));
      if (n > 8) guitars(S, c, wide, 8, n - 8, 0.8);
      for (let b = 0; b < 4; b++) P.turn(S.at + calm + b, 'build');
      for (let s = 0; s < 64; s += s < 32 ? 4 : 2) P.hit('toms', (S.at + calm) * 16 + s, 'f', 0.45 + 0.4 * (s / 64)), P.hit('snare', (S.at + calm) * 16 + s, 's', 0.3 + 0.5 * (s / 64));
      crash(S.at, 0.8);
    } else {
      guitars(S, c, 'X---------------|----------------', 0, 1, 1); P.strum('gtrL', S.at * 16, 24, shape(0), 1); P.strum('gtrR', S.at * 16, 24, shape(0), 1);
      P.note('bass', S.at * 16, 24, deep(0, 28 - key), 1); P.hit('kick', S.at * 16, 'k', 1); crash(S.at, 1); P.hit('cymbal', S.at * 16, 'd', 0.9);
    }
    // (One beat of nothing before a hook.)
    if (next?.kind === 'hook' && S.kind !== 'cold') for (const id of ['gtrL', 'gtrR', 'bass', 'pick']) for (const q of P.parts.get(id) || []) { const stop = next.at * 4 - 1; if (q.t < stop && q.t + q.d > stop) q.d = stop - q.t; else if (q.t >= stop && q.t < next.at * 4 - 0.01) q.v = 0; }
  });
  for (const [id, l] of P.parts) P.parts.set(id, l.filter(q => q.v > 0));
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, verse: verse.id, pre: pre.id, beat: beat.hook } });
}

// ---- Its kits ----

const KITS = {
  // Punk: a real kit, close, with a made kick, snare and hat under its own for the punch and the clean top.
  punk: {
    ...FX,
    k: { layers: [rec('punk.kick', { eq: [pk(70, 3), pk(380, -8, 0.8), pk(3500, 5, 0.9)], len: 0.3 }), made((V, sr) => V.thump(sr, { top: 190, end: 58, fall: 0.02, hold: 0.04, len: 0.08, click: 0.3, drive: 1.2 }), { db: -2 })], db: 0 },
    s: { layers: [rec('punk.snare', { eq: [hp(120), pk(220, 3), pk(600, -5, 0.9), pk(5000, 3, 0.8)], len: 0.35 }), made((V, sr) => V.crack(sr, { hz: 200, body: 0.8, tone: 0.08, noise: 0.7, tail: 0.11, bright: 0.6 }), { db: -3 }), made((V, sr) => V.clap(sr, { hz: 1500, tail: 0.06, seed: 6 }), { db: -10 })], db: 0 }, x: { layers: [rec('punk.side')], db: -2 },
    h: { layers: [made((V, sr) => V.tick(sr, { d: 0.022, hz: 7200 })), rec('punk.hat', { db: -5, len: 0.09, eq: [hp(4000)] })], db: 0, pan: -0.22 }, p: { layers: [made((V, sr) => V.tick(sr, { d: 0.018, hz: 7600 })), rec('punk.pedal', { db: -5, len: 0.08, eq: [hp(4000)] })], db: -4, pan: -0.22 },
    o: { layers: [made((V, sr) => V.tick(sr, { d: 0.085, hz: 6800 })), rec('punk.slosh', { db: -4, len: 0.4, eq: [hp(3500)] })], db: 0, pan: -0.22, choke: ['h', 'p', 'o'] },
    r: { layers: [rec('punk.ride', { eq: [hp(1200), pk(3000, -3, 0.9)], len: 0.6 })], db: -2, pan: 0.32 }, b: { layers: [rec('punk.bell', { eq: [hp(900)], len: 0.6 })], db: -2, pan: 0.32 }, c: { layers: [rec('punk.crash', { eq: [hp(700), pk(3000, -3, 0.8)] })], db: 0, pan: -0.2 }, d: { layers: [rec('punk.crash2', { eq: [hp(700), pk(3000, -3, 0.8)] })], db: 0, pan: 0.25 },
    t: { layers: [rec('punk.tomH', { eq: [pk(450, -5, 0.8)] })], db: 0, pan: -0.2 }, m: { layers: [rec('punk.tomM', { eq: [pk(420, -5, 0.8)] })], db: 0, pan: 0.08 }, f: { layers: [rec('punk.tomL', { eq: [pk(380, -5, 0.8)] })], db: 0, pan: 0.34 }
  }
};

// ---- Its bands ----

const punkDrums = {
  kick: { group: 'drums', play: 'drums', db: 0, room: -20 }, snare: { group: 'drums', play: 'drums', db: -0.5, room: -12, plate: -22 }, hats: { group: 'drums', play: 'drums', db: -9.5, room: -20 },
  cymbal: { group: 'drums', play: 'drums', db: -8.5, room: -20, tail: 3 }, toms: { group: 'drums', play: 'drums', db: -2, room: -13 }
};
const punkMix = {
  groups: { drums: { comp: { thr: -12, ratio: 3, atk: 0.014, rel: 0.08, mix: 0.55 }, drive: 0.3 }, bass: { comp: { thr: -22, ratio: 4, atk: 0.01, rel: 0.1 } }, music: { eq: [hp(90)], comp: { thr: -14, ratio: 2, atk: 0.02, rel: 0.12 } }, lead: {} },
  rooms: { plate: { secs: 1.4, damp: 4600, pre: 0.018, gain: 0.8, lowCut: 300 }, room: { secs: 0.55, gain: 1 }, echo: { back: 0.28, gain: 0.7, dark: 2800 } },
  master: { eq: [pk(280, -1.2, 0.8), hi(8000, 1.5)] }
};
const gtr = (side, more = {}) => ({ play: 'guitar', side, amp: { drive: 11 }, pan: side === 'L' ? -0.82 : 0.82, lv: -17.5, room: -22, ...more });

export const BANDS = [
  {
    id: 'loud', kit: 'punk', ...punkMix, sounds: { s: { layers: [rec('punk.snare', { semi: 1, len: 0.45 })], db: 0 } }, parts: {
      ...punkDrums, gtrL: gtr('L'), gtrR: gtr('R', { amp: { drive: 10, bite: 1 } }),
      bass: pickBass({ p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.4, sync: true }], amp: [0.002, 0.45, 0.6, 0.03], lp: { f: 360, env: 2.4, a: 0.001, d: 0.12, s: 0.3, q: 1, poles: 4, vel: 0.8, key: 0.5 }, drive: 1 } }),
      pick: { play: 'guitar', side: 'R', amp: { drive: 4, bite: 1 }, pan: 0.3, lv: -22, room: -16, echo: -20 },
      // (High lines are the right guitar's, gently driven: the left one up there, or either with more, sounds like a car's horn.)
      lead: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 16, mid: 3, bite: 1 }, vib: { hz: 5.6, cents: 14, after: 0.2 }, pan: 0, lv: -18, plate: -15, echo: -16 },
      harm: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 14, mid: 2 }, vib: { hz: 5.2, cents: 12, after: 0.25 }, pan: 0.35, lv: -21, plate: -14, echo: -18 }
    }
  },
  {
    id: 'tight', kit: 'punk', ...punkMix, sounds: { s: { layers: [rec('punk.snare', { semi: 2, len: 0.4 })], db: 0 } }, parts: {
      ...punkDrums, gtrL: gtr('L', { amp: { drive: 9, bite: 1.5 } }), gtrR: gtr('R', { amp: { drive: 10, mid: 1 } }),
      bass: pickBass(),
      pick: { play: 'guitar', side: 'R', amp: { drive: 3, bite: 1.5 }, pan: -0.3, lv: -22, room: -16, echo: -18 },
      lead: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 28, sing: 9, mid: 3, dark: 0.1 }, vib: { hz: 5.5, cents: 15, after: 0.18 }, pan: 0, lv: -18, plate: -14, echo: -14 },
      harm: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 14, mid: 2 }, vib: { hz: 5.2, cents: 12, after: 0.25 }, pan: -0.35, lv: -21, plate: -14, echo: -18 }
    }
  },
  {
    id: 'sunny', kit: 'punk', ...punkMix, sounds: { s: { layers: [rec('punk.snare', { semi: 3, len: 0.35 })], db: 0 } }, parts: {
      ...punkDrums, gtrL: gtr('L', { amp: { drive: 6, bite: 1, low: -1 } }), gtrR: gtr('R', { amp: { drive: 8 } }),
      bass: pickBass({ p: { osc: [{ w: 'saw', sync: true }, { w: 'square', g: 0.4, sync: true }], amp: [0.002, 0.5, 0.5, 0.03], lp: { f: 480, env: 1.8, a: 0.001, d: 0.1, s: 0.3, q: 0.9, poles: 4, vel: 0.8, key: 0.4 }, drive: 0.3 } }),
      pick: { play: 'guitar', side: 'R', amp: { drive: 2, bite: 2 }, chorus: { mix: 0.3 }, pan: 0.25, lv: -21.5, room: -14, echo: -17 },
      // (Two strings an octave apart, the way these bands play a tune.)
      lead: { group: 'lead', play: 'guitar', side: 'R', add: [-12], amp: { drive: 12, mid: 2 }, vib: { hz: 5.6, cents: 12, after: 0.2 }, pan: 0, lv: -18, plate: -15, echo: -16 },
      harm: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 14, mid: 2 }, vib: { hz: 5.2, cents: 12, after: 0.25 }, pan: 0.35, lv: -21, plate: -14, echo: -18 }
    }
  }
];
