// Jazz swing: a walking double bass, a ride cymbal, a piano that comps, and a head everybody knows by the second time round.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandsOf, bound, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, rhodes, picked, drummer, mix, grand, vibes, flute, upright, organ, silk } from './rack.mjs';

// ---- What it is made of ----

const own = { rub: true, mid: 61 };   // (a pianist's hand may hold a half step)
export const BOOK = {
  loops: [
    chain('2516', 'Dm9 G13 Cmaj9 Am9', own), chain('train', 'Cmaj9:2 D13:2 Dm9 G13 Cmaj9 Dm9:.5 G13:.5', own), chain('leaves', 'Dm9 G13 Cmaj9 Fmaj9 Bm7b5 E7b9 Am9 Am9', own), chain('rhythm', 'Cmaj9:.5 Am9:.5 Dm9:.5 G13:.5 Em7:.5 Am9:.5 Dm9:.5 G13:.5', own),
    chain('honey', 'Cmaj9 Em7:.5 A7b9:.5 Dm9 G13', own), chain('6625', 'Am9 D13 Dm9 G13', own), chain('blue', 'Am9 Dm9 Am9 Am9 Dm9 G13 Cmaj9 E7b9', own), chain('four', 'Fmaj9 Fm6 Em7 Am9 Dm9 G13 Cmaj9 Cmaj9', own),
    chain('modal', 'Dm11:4 Em11:2 Dm11:2', own), chain('3625', 'Em7 Am9 Dm9 G13', own),
    chain('4321', 'Fmaj9 Em7 Dm9 Cmaj9', own),
    chain('slow25', 'Dm9:2 G13:2 Cmaj9:2 Am9:2', own)
  ],
  // (Eighths swing; a note a half step under its goal is an old friend here.)
  hooks: [
    { id: 'corner', a: '-:2 G4:2 A4:2 C5:2 D5:2 D#5:2 E5:4 | -:2 D5:2 -:4 A4:4 -:4', turn: '-:2 D5:2 -:4 G4:4 -:4', b: '-:2 G4:2 A4:2 C5:2 D5:2 D#5:2 E5:4 | -:2 G5:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'stroll', a: 'E5:4 -:2 E5:2 D5:4 A4:4 | -:4 D5:4 -:2 E5:6', turn: '-:4 D5:4 -:2 A4:6', b: 'E5:4 -:2 E5:2 G5:4 A5:4 | -:4 G5:4 -:2 E5:6' },
    { id: 'satchel', a: 'G5:2 E5:4 D5:2 E5:4 -:4 | G5:2 E5:4 D5:2 A4:4 -:4', turn: 'G5:2 E5:4 D5:2 G4:4 -:4', b: 'G5:2 E5:4 G5:2 A5:4 -:4 | G5:2 E5:4 D5:2 E5:4 -:4' },
    { id: 'ember', a: '-:4 E5:2 D#5:2 E5:4 A4:4 | D5:6 -:10', turn: ['A4:6 -:10', 'G4:6 -:10'], b: '-:4 E5:2 D#5:2 E5:4 G5:4 | A5:6 G5:2 E5:4 -:4' },
    { id: 'taproom', a: 'A4:2 D5:2 -:2 D5:2 E5:2 D5:2 -:4 | A4:2 D5:2 -:2 E5:2 G5:4 -:4', turn: 'A4:2 D5:2 -:2 D5:2 A4:4 -:4', b: 'A4:2 D5:2 -:2 D5:2 E5:2 G5:2 -:2 A5:2 | G5:2 E5:2 -:2 D5:2 E5:4 -:4' },
    { id: 'velvet', a: 'E5:8 D5:4 A4:4 | D5:10 -:6', turn: 'G4:10 -:6', b: 'E5:8 G5:4 E5:4 | A5:8 G5:4 -:4' },
    { id: 'hatrack', a: 'G5:2 F#5:2 G5:4 -:4 E5:2 D5:2 | A4:4 -:12', turn: 'G4:4 -:12', b: 'G5:2 F#5:2 G5:4 -:4 A5:2 G5:2 | E5:4 -:4 D5:4 -:4' },
    { id: 'brisk', a: 'E5:2 D5:2 A4:2 C5:2 D5:4 -:4 | E5:2 D5:2 A4:2 C5:2 A4:4 -:4', turn: 'E5:2 D5:2 A4:2 B4:2 G4:4 -:4', b: 'E5:2 D5:2 A4:2 C5:2 D5:4 E5:4 | G5:2 E5:2 G5:2 A5:2 G5:4 -:4' },
    { id: 'nightcap', a: '-:2 A4:2 D5:4 -:2 A4:2 E5:4 | -:2 A4:2 G5:4 E5:4 -:4', turn: '-:2 A4:2 D5:4 A4:4 -:4', b: '-:2 A4:2 D5:4 -:2 E5:2 A5:4 | -:2 G5:2 E5:4 D5:4 -:4' },
    { id: 'cab', a: 'D5:2 E5:2 G5:2 E5:4 D5:2 E5:4 | -:8 -:2 A4:2 D5:4', turn: '-:8 -:2 A4:2 G4:4', b: 'D5:2 E5:2 G5:2 E5:4 G5:2 A5:4 | -:4 G5:4 E5:4 -:4' },
    { id: 'marquee', a: 'A5:2 -:4 G5:2 E5:4 -:4 | A5:2 -:4 G5:2 D5:4 -:4', turn: 'G5:2 -:4 E5:2 D5:4 -:4', b: 'A5:2 -:4 G5:2 E5:4 G5:4 | A5:2 G5:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'three', a: 'E5:4t D5:4t A4:4t D5:8 | E5:4t D5:4t A4:4t G4:4 -:4', turn: 'E5:4t D5:4t A4:4t D5:4 -:4', b: 'E5:4t G5:4t A5:4t G5:8 | E5:4t D5:4t A4:4t E5:4 -:4' },
    { id: 'lantern', a: 'D5:6 E5:2 G5:4 E5:4 | D5:6 A4:2 -:8', turn: 'D5:6 G4:2 -:8', b: 'D5:6 E5:2 G5:4 A5:4 | G5:6 E5:2 -:8' },
    { id: 'snapbrim', a: '-:2 D5:2 E5:2 G5:4 D5:2 E5:4 | -:2 C5:2 D5:2 A4:4 -:6', turn: '-:2 C5:2 D5:2 G4:4 -:6', b: '-:2 D5:2 E5:2 G5:4 A5:2 G5:4 | -:2 E5:2 D5:2 E5:4 -:6' },
    { id: 'parlor', a: 'A5:4 G5:2 E5:4 D5:2 E5:4 | -:4 G4:2 A4:4 -:6', turn: ['-:4 A4:2 G4:4 -:6', '-:4 G4:2 D5:4 -:6'], b: 'A5:4 G5:2 E5:4 G5:2 A5:4 | -:4 G5:2 E5:4 -:6' },
    { id: 'sidecar', a: 'G4:2 D5:4 C5:2 D5:4 -:4 | G4:2 E5:4 D5:2 E5:4 -:4', turn: 'G4:2 D5:4 E5:2 A4:4 -:4', b: 'G4:2 D5:4 C5:2 D5:4 G5:4 | A5:2 G5:4 E5:2 D5:4 -:4' },
    { id: 'doorman', a: 'E5:2 -:2 E5:2 D5:2 E5:2 G5:4 -:2 | E5:2 -:2 E5:2 D5:2 A4:4 -:4', turn: 'D5:2 -:2 D5:2 E5:2 G4:4 -:4', b: 'E5:2 -:2 E5:2 D5:2 E5:2 A5:4 -:2 | G5:2 -:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'blueplate', a: 'D5:2 D#5:2 E5:4 -:2 G5:2 E5:4 | D5:2 D#5:2 E5:4 -:8', turn: 'D5:2 C5:2 A4:4 -:8', b: 'D5:2 D#5:2 E5:4 -:2 G5:2 A5:4 | G5:2 E5:2 D5:4 -:8' },
    { id: 'meter', a: 'A4:4 E5:4 D5:4 G5:4 | E5:4 -:12', turn: ['A4:4 -:12', 'G4:4 -:12'], b: 'A4:4 E5:4 D5:4 A5:4 | G5:4 E5:4 D5:4 -:4' }
  ],
  // The choruses in the middle: riffs a soloist would play, each a small tune of its own.
  solos: [
    { id: 'climb', a: 'G4:2 A4:2 D5:2 E5:2 G5:4 E5:4 | D5:2 E5:2 D5:2 A4:2 G4:4 -:4', turn: 'D5:2 E5:2 D5:2 C5:2 A4:4 -:4', b: 'G4:2 A4:2 D5:2 E5:2 G5:2 A5:2 G5:4 | E5:2 D5:2 E5:2 G5:2 E5:4 -:4' },
    { id: 'tumble', a: '-:2 E5:2 D5:2 B4:2 A4:2 G4:2 A4:4 | -:2 D5:2 E5:2 D5:2 A4:4 -:4', turn: '-:2 D5:2 E5:2 D5:2 G4:4 -:4', b: '-:2 E5:2 G5:2 A5:2 G5:2 E5:2 D5:4 | -:2 E5:2 D5:2 B4:2 A4:4 -:4' },
    { id: 'slide', a: 'A5:2 G5:2 E5:2 D#5:2 E5:4 -:4 | D5:2 C5:2 A4:2 G4:2 A4:4 -:4', turn: 'D5:2 C5:2 A4:2 G#4:2 A4:4 -:4', b: 'A5:2 G5:2 E5:2 D#5:2 E5:4 G5:4 | A5:2 G5:2 E5:2 D5:2 A4:4 -:4' },
    { id: 'upstairs', a: '-:4 A4:2 C5:2 D5:2 D#5:2 E5:2 G5:2 | A5:4 G5:4 -:8', turn: 'G5:4 E5:4 -:8', b: '-:4 A4:2 C5:2 D5:2 D#5:2 E5:2 G5:2 | A5:2 G5:2 E5:2 G5:2 D5:4 -:4' },
    { id: 'knock', a: 'E5:2 E5:2 -:2 E5:2 D5:2 E5:2 G5:4 | E5:2 E5:2 -:2 D5:2 A4:4 -:4', turn: 'E5:2 E5:2 -:2 D5:2 G4:4 -:4', b: 'E5:2 E5:2 -:2 E5:2 G5:2 G#5:2 A5:4 | G5:2 E5:2 -:2 D5:2 E5:4 -:4' },
    { id: 'lazybones', a: 'E5:6 D5:2 E5:2 G5:2 E5:4 | -:4 A4:2 D5:2 E5:2 D5:2 A4:4', turn: '-:4 A4:2 D5:2 E5:2 D5:2 G4:4', b: 'E5:6 D5:2 E5:2 G5:2 A5:4 | -:4 G5:2 E5:2 D5:4 -:4' },
    { id: 'sidedoor', a: 'D5:2 E5:2 G5:2 E5:2 D5:2 C5:2 A4:4 | -:2 G4:2 A4:2 C5:2 D5:4 -:4', turn: '-:2 G4:2 A4:2 C5:2 A4:4 -:4', b: 'D5:2 E5:2 G5:2 E5:2 G5:2 A5:2 G5:4 | -:2 E5:2 D5:2 C5:2 A4:4 -:4' },
    { id: 'matchbook', a: 'E5:4t G5:4t E5:4t D5:4 A4:4 | -:4 D5:2 E5:2 G5:4 -:4', turn: '-:4 D5:2 E5:2 A4:4 -:4', b: 'E5:4t G5:4t E5:4t D5:4 G5:4 | A5:2 G5:2 E5:2 D5:2 E5:4 -:4' }
  ],
  // The bridge: somewhere else, and the way back.
  breaks: [
    { id: 'dominants', loop: chain('dominants', 'E9:2 A13:2 D9:2 G13:2', own), line: 'B4:4 D5:4 E5:4 D5:4 | G#4:10 -:6 | A4:4 C#5:4 E5:4 C#5:4 | G5:6 E5:4 -:6 | A4:4 C5:4 E5:4 D5:4 | F#5:10 -:6 | D5:4 E5:4 F5:4 D5:4 | B4:6 A4:2 G4:4 -:4' },
    { id: 'tofour', loop: chain('tofour', 'Gm9 C13 Fmaj9 Fmaj9 Am9 D13 Dm9 G13', own), line: 'A4:4 Bb4:2 D5:2 F5:4 D5:4 | E5:6 D5:2 A4:4 -:4 | A4:4 C5:2 E5:2 G5:4 E5:4 | A5:8 -:8 | B4:4 C5:2 E5:2 G5:4 E5:4 | F#5:6 E5:2 B4:4 -:4 | A4:4 D5:4 F5:4 E5:4 | D5:4 B4:4 G4:4 -:4' },
    { id: 'minor', loop: chain('minor', 'Fmaj9 Fm6 Em7 A7b9 Dm9 Dm9 G13 G13', own), line: 'C5:4 E5:4 G5:8 | C5:4 D5:4 F5:4 -:4 | B4:4 D5:4 G5:8 | C#5:4 E5:4 G5:4 -:4 | A5:6 F5:2 E5:4 D5:4 | A4:8 -:8 | B4:4 D5:4 E5:4 F5:4 | G5:8 -:8' },
    { id: 'backroad', loop: chain('backroad', 'Am9 Am9 Dm9 Dm9 Bm7b5 E7b9 Am9 G13', own), line: 'E5:4 D5:4 C5:4 A4:4 | B4:6 C5:2 E5:4 -:4 | F5:4 E5:4 D5:4 A4:4 | C5:6 D5:2 E5:4 -:4 | D5:4 F5:4 A5:4 F5:4 | G#5:4 F5:4 D5:4 B4:4 | C5:4 E5:4 A5:4 -:4 | G5:6 E5:2 D5:4 -:4' }
  ],
  // Where a pianist puts the chords: never where you'd expect the next one.
  comps: ['X---..x-........|......X-........|X---..x-........|..x-......x-..>-', '....X-......x-..|..X-......x-....', '......X-......x-|..x-....X-......', 'X-....x-....X-..|......x-......>-', '..X-..........x-|....X-....x-....'],
  walks: ['R...3...5...c...|R...5...3...n...|R...7...5...u...|R...3...5...c...', 'R...n...5...c...|R...3...5...u...|R...5...7...c...|R...5...3...n...', 'R...5...O...c...|R...3...5...c...|R...R...5...u...|R...7...5...n...'],
  // (In a tune's first time round the bass plays two to the bar.)
  twos: ['R-------5-------|R-------5---c---', 'R-------5---5-R-|R-------5-------'],
  beats: [
    { id: 'ride', r: 'x...X.o.x...X.o.', h: '....X.......X...', k: 'o...-...o...-...', s: '......-.........|..........o...-.|......o.........|..-.......o.....' },
    { id: 'push', r: 'x...X.o.x...X.x.|x...X.o.x.o.X.o.', h: '....X.......X...', k: 'o...-...o.....x.|o...-...o...-...', s: '..........o.....|......o.......x.' },
    { id: 'shuffle', r: 'x...X.x.x...X.x.', h: '....X.......X...', k: 'x...-...x...-...', s: '..-.o.-...-.o.-.' }
  ],
  // The head's first time: hats and a stick across the drum.
  easy: { h: 'x...X.o.x...X.o.', x: '............x...|............x...|....x.......x...|............x...', k: 'o.......o.......' },
  fills: [{ s: '....x.o.X.o.x.X.', r: 'x...............' }, { s: '....x...........', t: '........X.o.....', m: '............X.o.' }, { s: '..x...x...x...X.', r: 'x...x...x.......' }, { r: 'x...X.o.x.......', s: '..........x.x.X.' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 8], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 4], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 8], ['hook', 8], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['break', 8], ['verse', 8, { more: true }], ['verse', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, { hook, loop, lead } = pair(B, ask, pick), { own, band } = bandsOf(BANDS, ask, pick), pace = R.int(...own.bpm), bpm = ask.bpm ?? pace, mid = pick(B.breaks), beat = pick(B.beats), walk = pick(B.walks), two = pick(B.twos);
  // (The faster it goes, the straighter the eighths.)
  const shuffle = Math.max(0.58, Math.min(0.67, 0.67 - ((bpm - 125) * 0.08) / 75)), solos = B.solos.map(h => second([h], loop, null, pick)).filter(Boolean), form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(74 - top, 80 - top) + (ask.shift || 0);
  const P = page(R, { bpm, shuffle }, ask), H = hands(P, { R, LO: 34 - key }), comps = [pick(B.comps), pick(B.comps)], from = R.int(0, 5);
  let turn = 0;
  const { id: _, ...ride } = beat;
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro') {
      // (The turnaround, the band coming in one at a time.)
      H.bass(S, c, walk, { v: 0.84 }); H.beat(S, B.easy, { from: S.bars > 4 ? 4 : 0, n: S.bars > 4 ? 3 : 3, skip: 'x', v: 0.9 }); H.chords(S, c, comps[0], { from: S.bars > 4 ? 4 : 2, v: 0.68, gap: 0.03 }); H.fill(S, B.fills, { v: 0.75 });
    } else if (S.kind === 'hook') {
      const first = !S.more && i < 3;
      if (first) H.beat(S, B.easy, { n: 7 }), H.bass(S, c, two, { v: 0.86 }); else H.beat(S, ride, { n: 7 }), H.bass(S, c, walk, { v: 0.88 });
      H.fill(S, B.fills, { v: 0.8 }); H.chords(S, c, comps[first ? 0 : 1], { v: 0.72, gap: 0.03 }); H.sing('lead', S.at, lead, 0.92);
      if (S.last) H.under('harm', S.at, lead, c, 0.7);
      if (S.more && S.i > 6) H.pad(S, c, { v: 0.4 });
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars);
      H.beat(S, ride, { n: 7, v: 0.94 }); H.fill(S, B.fills, { v: 0.85 }); H.bass(S, m, walk, { v: 0.86 }); H.chords(S, m, 'X-----x-........', { v: 0.7, gap: 0.03 }); H.sing(form[i - 1].kind === 'verse' ? 'solo' : 'lead', S.at, tune(mid.line), 0.88);
    } else if (S.kind === 'verse') {
      const one = solos.length ? solos[(from + Math.floor(turn++ / 2)) % solos.length] : null;
      H.beat(S, ride, { n: 7 }); H.fill(S, B.fills, { v: 0.8 }); H.bass(S, c, walk, { v: 0.88 }); H.chords(S, c, comps[S.more ? 1 : 0], { v: 0.66, gap: 0.03 });
      if (one) H.sing(turn > 2 ? 'talk' : 'solo', S.at, one[1], 0.88);
    } else {
      // (The last line said once more, and a chord held.)
      H.beat(S, ride, { n: S.bars - 1 }); H.bass(S, c, walk, { v: 0.84, n: S.bars - 1 }); H.chords(S, c, comps[0], { v: 0.68, n: S.bars - 1, gap: 0.03 }); H.sing('lead', S.at, lead.filter(q => q.s < (S.bars - 1) * 16), 0.8);
      H.close(S, c, ['chords'], { v: 0.7, bass: 14, kick: true }); P.hit('cymbal', end - 16, 'r', 0.8); P.hit('cymbal', end - 16, 'c', 0.35);
    }
  });
  clear(P, ['pad'], ['lead', 'harm', 'talk', 'solo']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, shuffle, info: { hook: hook.id, loop: loop.id, mid: mid.id, beat: beat.id } });
}

// ---- Its kits ----

const KITS = {
  // A small kit in a small club: the ride keeps time, everything else a comment. (The ride dry and low: stroke over ringing stroke turns into one long metal hum.)
  club: {
    ...FX,
    k: { layers: [rec('club.kick')], db: 0 }, s: { layers: [rec('club.snare')], db: 0 }, x: { layers: [rec('club.side')], db: 0 }, h: { layers: [rec('club.pedal')], db: 0, pan: 0.25 }, o: { layers: [rec('club.open', { len: 0.4 })], db: -2, pan: 0.25, choke: ['h'] },
    r: { layers: [rec('club.ride', { len: 0.2 })], db: 0, pan: -0.22 }, c: { layers: [rec('club.crash')], db: -2, pan: 0.2 },
    t: { layers: [rec('club.tomH')], db: 0, pan: 0.25 }, m: { layers: [rec('club.tomH', { semi: -4 })], db: 0, pan: 0 }, f: { layers: [rec('club.tomL')], db: 0, pan: -0.25 }
  }
};

// ---- Its bands ----

const DRUMS = drummer({ kick: -7, snare: -5, hats: -14, cymbal: -14, toms: -5 }, -13), MIX = mix({
  drums: { comp: { thr: -14, ratio: 1.8, atk: 0.02, rel: 0.12, mix: 0.5 }, drive: 0 }, bass: { comp: { thr: -20, ratio: 2.5, atk: 0.014, rel: 0.14 } }, music: { eq: [hp(120), pk(380, -1.5, 0.8)] },
  plate: { secs: 1.5, damp: 5200, pre: 0.016 }, room: { secs: 0.5, gain: 0.9 }, echo: { back: 0.2, dark: 3000 }, duck: 0, eq: [lo(90, 0.8), pk(300, -1, 0.8), hi(8000, 1.5)]
});
const bass = upright({ lv: -15.5 }, { lv: -20 });
const warm = more => picked('clean', { group: 'lead', rel: 0.12, eq: [hp(150), pk(450, 1, 0.8), lp(4200)], chorus: null, room: -16, ...more });
export const BANDS = [
  {
    id: 'vibes', bpm: [128, 172], kit: 'club', ...MIX, parts: {
      ...DRUMS, bass, chords: grand({ lv: -21, plate: -18, room: -17, pan: -0.18 }), pad: silk({ lv: -29, plate: -12 }), lead: vibes({ group: 'lead', lv: -20.5, plate: -14, room: -18, pan: 0.1 }), harm: warm({ lv: -24, plate: -15, pan: -0.15 }), solo: vibes({ group: 'lead', lv: -20.5, plate: -14, room: -18, pan: 0.1 }), talk: grand({ group: 'lead', lv: -20, plate: -16, room: -17, pan: -0.1 })
    }
  },
  {
    id: 'guitar', bpm: [122, 164], kit: 'club', ...MIX, parts: {
      ...DRUMS, bass, chords: organ([[-12, 0.6], [0, 1], [7, 0.4], [12, 0.45], [24, 0.12]], { lv: -22.5, chorus: { mix: 0.45, ms: 1.6, hz: 1.1 }, sway: [1, 0.14], plate: -18, room: -17, pan: -0.15, eq: [hp(170), pk(700, -1.5, 0.8), lp(4500)] }), pad: silk({ lv: -30, plate: -12 }),
      lead: warm({ lv: -20, plate: -15 }), harm: vibes({ group: 'lead', lv: -25, plate: -13 }), solo: warm({ lv: -20, plate: -15 }), talk: grand({ group: 'lead', lv: -20, plate: -16, room: -17, pan: 0.1 })
    }
  },
  {
    id: 'trio', bpm: [126, 184], kit: 'club', ...MIX, parts: {
      ...DRUMS, bass, chords: grand({ lv: -22, plate: -18, room: -17, pan: -0.12, eq: [hp(140), pk(380, -2, 0.8), lp(5000)] }), pad: silk({ lv: -30, plate: -12 }), lead: grand({ group: 'lead', lv: -19.5, plate: -16, room: -16, pan: 0.08 }), harm: grand({ group: 'lead', lv: -23.5, plate: -16, room: -16, pan: 0.08 }), solo: grand({ group: 'lead', lv: -19.5, plate: -16, room: -16, pan: 0.08 }), talk: warm({ lv: -20.5, plate: -15 })
    }
  },
  {
    id: 'flute', bpm: [124, 160], kit: 'club', ...MIX, parts: {
      ...DRUMS, bass, chords: rhodes({ lv: -20, plate: -17, room: -18, pan: -0.15, eq: [hp(140), pk(320, -3, 0.8), pk(2000, 2.5, 0.8)] }), pad: silk({ lv: -29.5, plate: -12 }), lead: flute({ group: 'lead', lv: -20.5, plate: -13, room: -18 }), harm: vibes({ group: 'lead', lv: -25, plate: -13 }), solo: flute({ group: 'lead', lv: -20.5, plate: -13, room: -18 }), talk: grand({ group: 'lead', lv: -20, plate: -16, room: -17, pan: 0.1 })
    }
  }
];
