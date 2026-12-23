// Ballad: a piano that thinks out loud, a tune with long breaths, then the strings, then the drums, each when the song can't do without it.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandsOf, bound, deep, formOf, laid, hands, clear, told } from './page.mjs';
import { FX, hp, lp, pk, hi, lo, rec, air, rhodes, sung, picked, bassGuitar, drummer, mix, grand, vibes, nylon, felt, flute, strings, silk, cp80 } from './rack.mjs';
import { GROOVES, FILLS } from '../grooves.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('1564', 'Cadd9 G/B Am7 Fmaj7'), chain('4156', 'Fmaj7 Cadd9 G Am7'), chain('6415', 'Am7 Fmaj7 Cadd9 G'), chain('1645', 'Cadd9 Am7 Fmaj7 G'), chain('4536', 'Fmaj7 G Em7 Am7'), chain('1345', 'Cadd9 Em7 Fmaj7 G'),
    chain('canon', 'Cadd9 G/B Am7 Em7/G Fmaj7 C/E Dm7 G'), chain('4321', 'Fmaj7 Em7 Dm7 Cadd9'), chain('step', 'Cadd9 G/B Am7 G Fmaj7 C/E Dm7 G'), chain('6543', 'Am7 G Fmaj7 Em7'), chain('1425', 'Cadd9 Fmaj7 Dm7 G'),
    chain('4465', 'Fmaj7 Fm6 Cadd9 Am7')
  ],
  // (Slow: a bar here is as long as two of anyone else's, so a tune says more in one.)
  hooks: [
    { id: 'letter', a: 'E5:4 D5:2 E5:2 G5:6 E5:2 | D5:2 E5:2 D5:8 -:4', turn: 'D5:2 E5:2 A4:8 -:4', b: 'E5:4 D5:2 E5:2 A5:6 G5:2 | E5:2 D5:2 E5:8 -:4' },
    { id: 'porch', a: 'G5:3 A5:1 E5:4 D5:4 A4:4 | G4:2 A4:2 D5:8 -:4', turn: 'G4:2 A4:2 A4:8 -:4', b: 'G5:3 A5:1 E5:4 D5:4 G5:4 | A5:4 G5:2 E5:2 D5:4 -:4' },
    { id: 'halfway', a: '-:4 E5:2 E5:2 E5:2 D5:2 E5:4 | G5:6 E5:2 D5:4 -:4', turn: 'D5:6 E5:2 A4:4 -:4', b: '-:4 E5:2 E5:2 E5:2 G5:2 A5:4 | G5:6 E5:2 E5:4 -:4' },
    { id: 'rainlight', a: 'A4:2 D5:2 E5:6 D5:2 E5:4 | G5:4 E5:4 D5:4 -:4', turn: 'E5:4 D5:4 A4:4 -:4', b: 'A4:2 D5:2 E5:6 G5:2 A5:4 | G5:4 E5:2 D5:2 E5:4 -:4' },
    { id: 'coatpocket', a: 'E5:6 D5:1 E5:1 G5:4 A5:4 | G5:4 E5:8 -:4', turn: 'D5:4 E5:4 D5:4 -:4', b: ['E5:6 D5:1 E5:1 G5:4 C6:4 | A5:4 G5:8 -:4', 'E5:6 D5:1 E5:1 G5:4 B5:4 | A5:4 G5:8 -:4', 'E5:6 D5:1 E5:1 G5:4 A5:4 | G5:2 A5:2 G5:4 E5:4 -:4'] },
    { id: 'lastbus', a: 'G5:4 G5:2 A5:2 G5:4 E5:4 | D5:4 E5:2 D5:2 A4:4 -:4', turn: 'D5:4 E5:2 D5:2 G4:4 -:4', b: 'G5:4 G5:2 A5:2 G5:4 A5:4 | G5:4 E5:2 D5:2 E5:4 -:4' },
    { id: 'candle', a: 'E5:8 G5:4 E5:4 | D5:6 A4:2 D5:4 -:4', turn: 'E5:6 D5:2 A4:4 -:4', b: 'E5:8 G5:4 A5:4 | G5:6 E5:2 D5:4 -:4' },
    { id: 'window', a: '-:2 G4:2 A4:2 D5:2 E5:8 | -:2 D5:2 E5:2 G5:2 D5:4 -:4', turn: '-:2 D5:2 E5:2 D5:2 A4:4 -:4', b: '-:2 G4:2 A4:2 D5:2 E5:4 G5:4 | A5:6 G5:2 E5:4 -:4' },
    { id: 'suitcase', a: 'A5:4 G5:2 E5:2 G5:4 D5:4 | E5:2 D5:2 A4:4 -:8', turn: 'E5:2 D5:2 G4:4 -:8', b: 'A5:4 G5:2 E5:2 G5:4 A5:4 | G5:2 E5:2 D5:4 -:8' },
    { id: 'tidewater', a: 'E5:2 D5:2 E5:2 G5:2 E5:4 D5:4 | A4:2 D5:2 E5:4 D5:4 -:4', turn: 'A4:2 D5:2 E5:4 A4:4 -:4', b: 'E5:2 D5:2 E5:2 G5:2 A5:4 G5:4 | E5:2 G5:2 D5:4 E5:4 -:4' },
    { id: 'snowfall', a: 'G5:12 E5:4 | D5:4 G5:4 E5:4 -:4', turn: 'D5:4 E5:4 D5:4 -:4', b: 'G5:12 A5:4 | G5:4 E5:4 D5:4 -:4' },
    { id: 'thread', a: 'D5:2 E5:4 D5:2 E5:4 G5:4 | E5:2 D5:4 A4:2 D5:4 -:4', turn: 'E5:2 D5:4 A4:2 G4:4 -:4', b: 'D5:2 E5:4 D5:2 G5:4 A5:4 | G5:2 E5:4 D5:2 E5:4 -:4' },
    { id: 'orchard', a: 'E5:4 A4:4 D5:4 G5:4 | E5:4 D5:4 -:8', turn: 'E5:2 D5:2 A4:4 -:8', b: ['E5:4 A4:4 D5:4 G5:4 | A5:2 B5:2 G5:4 E5:4 -:4', 'E5:4 A4:4 D5:4 G5:4 | A5:2 G5:2 E5:4 D5:4 -:4'] },
    { id: 'umbrella', a: 'D5:2 E5:2 G5:4 D5:4 E5:4 | A4:6 D5:2 E5:4 -:4', turn: 'A4:6 D5:2 G4:4 -:4', b: 'D5:2 E5:2 G5:4 D5:4 A5:4 | G5:6 E5:2 D5:4 -:4' },
    { id: 'hallway', a: 'G4:4 E5:8 D5:4 | E5:4 G5:4 D5:4 -:4', turn: 'E5:4 D5:4 A4:4 -:4', b: 'G4:4 E5:8 G5:4 | A5:4 G5:4 E5:4 -:4' },
    { id: 'lantern', a: 'A5:6 G5:2 E5:4 D5:4 | G5:6 E5:2 D5:4 -:4', turn: 'E5:6 D5:2 A4:4 -:4', b: ['A5:6 G5:2 E5:4 G5:4 | A5:4 C6:4 G5:4 -:4', 'A5:6 G5:2 E5:4 G5:4 | A5:4 G5:4 E5:4 -:4'] },
    { id: 'ribbon', a: 'E5:3 D5:1 E5:4 G5:3 E5:1 D5:4 | A4:4 D5:4 E5:4 -:4', turn: 'A4:4 E5:4 D5:4 -:4', b: 'E5:3 D5:1 E5:4 G5:3 A5:1 G5:4 | A5:4 G5:4 D5:4 -:4' },
    { id: 'platform', a: '-:4 G5:4 A5:4 E5:4 | G5:4 D5:8 -:4', turn: 'E5:4 A4:8 -:4', b: ['-:4 G5:4 A5:4 C6:4 | B5:4 G5:8 -:4', '-:4 G5:4 A5:4 G5:4 | E5:4 D5:8 -:4'] },
    { id: 'quilt', a: 'D5:4 G5:4 E5:4 D5:2 C5:2 | A4:8 D5:4 -:4', turn: 'A4:8 G4:4 -:4', b: 'D5:4 G5:4 E5:4 G5:2 A5:2 | G5:8 E5:4 -:4' },
    { id: 'evening', a: 'G5:2 E5:2 A5:4 E5:4 G5:4 | D5:2 E5:2 G5:4 D5:4 -:4', turn: 'D5:2 E5:2 D5:4 A4:4 -:4', b: ['G5:2 E5:2 A5:4 E5:4 C6:4 | B5:2 A5:2 G5:4 E5:4 -:4', 'G5:2 E5:2 A5:4 E5:4 A5:4 | G5:2 E5:2 D5:4 E5:4 -:4'] }
  ],
  verses: [
    { id: 'kitchen', a: 'E4:2 G4:2 A4:4 G4:4 -:4 | E4:2 G4:2 A4:2 D5:2 A4:4 -:4', turn: 'E4:2 G4:2 A4:2 G4:2 D4:4 -:4', b: 'E4:2 G4:2 A4:4 D5:4 -:4 | E5:2 D5:2 A4:2 G4:2 A4:4 -:4' },
    { id: 'corridor', a: ['-:4 A4:2 G4:2 A4:4 D5:4 | A4:6 G4:2 E4:4 -:4', '-:4 A4:2 G4:2 A4:4 D5:4 | C5:6 D5:2 C5:4 -:4'], turn: 'A4:6 G4:2 D4:4 -:4', b: '-:4 A4:2 G4:2 A4:4 E5:4 | D5:6 A4:2 G4:4 -:4' },
    { id: 'slippers', a: 'G4:3 G4:1 A4:4 E4:4 -:4 | G4:3 G4:1 A4:4 D5:4 -:4', turn: 'G4:3 G4:1 E4:4 D4:4 -:4', b: 'G4:3 G4:1 A4:4 E5:4 -:4 | D5:3 A4:1 G4:4 A4:4 -:4' },
    { id: 'platform', a: 'A4:4 -:2 A4:2 G4:2 E4:2 G4:4 | A4:4 D5:4 -:8', turn: 'A4:4 E4:4 -:8', b: 'A4:4 -:2 A4:2 G4:2 A4:2 D5:4 | E5:4 D5:4 -:8' },
    { id: 'drawer', a: 'D5:3 A4:1 G4:4 A4:4 -:4 | G4:3 A4:1 E4:4 G4:4 -:4', turn: 'G4:3 A4:1 E4:4 D4:4 -:4', b: 'D5:3 A4:1 G4:4 D5:4 -:4 | E5:3 D5:1 A4:4 G4:4 -:4' },
    { id: 'teacup', a: '-:2 G4:2 A4:2 G4:2 D5:4 A4:4 | -:2 G4:2 A4:2 D5:2 E5:4 -:4', turn: '-:2 G4:2 A4:2 G4:2 D4:4 -:4', b: '-:2 G4:2 A4:2 G4:2 E5:4 D5:4 | -:2 A4:2 D5:2 A4:2 G4:4 -:4' }
  ],
  // The climb to the chorus.
  pres: [
    { id: 'stairs', loop: chain('stairs', 'Dm7 Em7 Fmaj7 Gsus4:.5 G:.5'), line: 'D5:3 E5:1 F5:4 E5:2 D5:2 A4:4 | E5:3 F5:1 G5:4 E5:2 D5:2 B4:4 | F5:3 G5:1 A5:4 G5:2 E5:2 C5:4 | D5:4 G5:8 -:4' },
    { id: 'lamp', loop: chain('lamp', 'Am7 Em7 Fmaj7 Gsus4:.5 G:.5'), line: 'C5:2 D5:2 E5:4 -:4 E5:4 | D5:2 E5:2 G5:4 -:4 B4:4 | C5:2 D5:2 E5:4 G5:4 A5:4 | G5:4 D5:8 -:4' },
    { id: 'breath', loop: chain('breath', 'Fmaj7 G Am7 Gsus4:.5 G:.5'), line: 'A4:4 C5:4 E5:6 D5:2 | B4:4 D5:4 G5:6 E5:2 | C5:4 E5:4 A5:6 G5:2 | G5:4 D5:8 -:4' },
    { id: 'postcard', loop: chain('postcard', 'Dm7 Am7 Fmaj7 Gsus4:.5 G:.5'), line: 'A4:3 D5:1 F5:4 E5:2 D5:2 F5:4 | E5:3 D5:1 C5:4 A4:4 -:4 | A4:3 C5:1 E5:4 G5:2 A5:2 E5:4 | D5:4 G5:8 -:4' }
  ],
  breaks: [
    { id: 'faraway', loop: chain('faraway', 'Am7 Em7 Fmaj7 Cadd9 Dm7 Am7 Fmaj7 Gsus4:.5 G:.5'), line: 'C5:4 E5:4 A5:6 G5:2 | G5:4 E5:2 D5:2 B4:4 -:4 | A4:4 C5:4 E5:6 G5:2 | E5:8 D5:4 -:4 | F5:4 E5:2 D5:2 A4:4 D5:4 | C5:4 E5:4 A5:4 -:4 | A5:4 G5:2 E5:2 C5:4 E5:4 | D5:4 G5:8 -:4' },
    { id: 'harbor', loop: chain('harbor', 'Fmaj7 G Em7 Am7 Fmaj7 Fm6 Cadd9 Gsus4:.5 G:.5'), line: 'A5:6 G5:2 E5:4 C5:4 | D5:6 E5:2 G5:4 -:4 | G5:6 E5:2 D5:4 B4:4 | C5:6 D5:2 E5:4 -:4 | A5:6 G5:2 E5:4 C5:4 | D5:4 C5:4 G#4:4 F4:4 | G4:4 C5:4 E5:4 D5:4 | G5:4 D5:8 -:4' },
    { id: 'snowline', loop: chain('snowline', 'Dm7 G Cadd9 Am7 Dm7 Em7 Fmaj7 Gsus4:.5 G:.5'), line: 'F5:4 A5:6 G5:2 F5:4 | D5:4 G5:8 -:4 | E5:4 G5:6 E5:2 D5:4 | C5:4 E5:8 -:4 | F5:4 A5:6 G5:2 F5:4 | G5:4 E5:4 B4:4 -:4 | A4:4 C5:4 E5:4 A5:4 | G5:4 D5:8 -:4' },
    { id: 'stillwater', loop: chain('stillwater', 'Fmaj7 Cadd9/E Dm7 Cadd9 Fmaj7 Cadd9/E Dm7 G'), line: 'C5:6 D5:2 E5:4 A5:4 | G5:8 E5:4 -:4 | F5:6 E5:2 D5:4 A4:4 | C5:4 D5:4 E5:4 -:4 | C5:6 D5:2 E5:4 A5:4 | G5:4 C6:4 G5:4 -:4 | F5:6 E5:2 D5:4 F5:4 | D5:4 G5:8 -:4' }
  ],
  // The left hand's and right hand's figure, broken chords in eighths and sixteenths.
  arps: ['0.1.2.3.2.1.2.1.', '0.2.1.2.3.2.1.2.', '0.1.2.1.3.1.2.1.', '0...2...1...2...', '0.123.2.0.123.2.', '0.2.3.2.1.2.3.2.'],
  comps: ['X-------X---x---', 'X-----x-X-------', 'X---x---X---x---', 'X-------------x-'],
  basses: ['R---------------', 'R-------5-----R-', 'R-----R-5-------', 'R-----5-O-----n-']
};

// ---- Its songs ----

const FORMS = [
  [['intro', 4], ['verse', 8], ['pre', 4], ['hook', 8], ['verse', 8, { more: true }], ['pre', 4, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['tease', 4], ['verse', 8], ['hook', 8], ['verse', 8, { more: true }], ['pre', 4, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 4], ['verse', 8], ['pre', 4], ['hook', 8], ['verse', 8, { more: true }], ['hook', 8, { more: true }], ['break', 8], ['pre', 4, { more: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, { hook, loop, lead } = pair(B, ask, pick), { own, band } = bandsOf(BANDS, ask, pick), pace = R.int(...own.bpm), bpm = ask.bpm ?? pace, pre = pick(B.pres), mid = pick(B.breaks), talk = second(B.verses, loop, ask.verse, pick), beats = [GROOVES[pick(band.verse)], GROOVES[pick(band.hook)]];
  const form = laid(formOf(FORMS, pace, pick), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(74 - top, 80 - top) + (ask.shift || 0);
  const P = page(R, { bpm }, ask), H = hands(P, { R, LO: 36 - key }), arps = [pick(B.arps), pick(B.arps)], comp = pick(B.comps), low = [pick(B.basses.slice(0, 2)), pick(B.basses.slice(1))];
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars), into = () => { P.turn(S.at + S.bars - 1); H.bar(S.at + S.bars - 1, pick(FILLS.soft), { v: 0.9 }); };
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.riff(S, c, arps[0], { v: 0.7, least: 3 }); H.roots(S, c, { id: 'left', v: 0.66 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead.filter(q => q.s < 64), 0.74);
    } else if (S.kind === 'verse') {
      H.riff(S, c, arps[0], { v: 0.62, least: 3 });
      if (talk) H.sing('talk', S.at, talk[1], 0.84);
      if (!S.more) H.roots(S, c, { id: 'left', v: 0.62 }), H.pad(S, c, { from: 4, v: 0.42 });
      else { H.bass(S, c, low[0], { v: 0.8 }); H.live(S, beats[0], { n: S.bars - 1, v: 0.88 }); H.pad(S, c, { v: 0.48 }); if (next.kind === 'hook') into(); else H.bar(S.at + S.bars - 1, beats[0][3], { v: 0.88 }); }
    } else if (S.kind === 'pre') {
      const m = chordsOver(pre.loop, S.bars);
      H.riff(S, m, arps[0], { v: 0.66, least: 3 }); H.sing(S.more ? 'talk' : 'soft', S.at, tune(pre.line), 0.86); H.pad(S, m, { v: S.more ? 0.62 : 0.5 }); H.bass(S, m, 'R---------------', { v: 0.76 });
      if (S.more) H.live(S, beats[0], { n: S.bars - 1, v: 0.92 }), into(); else H.beat(S, { h: 'x...x...x...x...' }, { from: 2, n: 1, v: 0.7 }), into();
      H.fx(S.at + S.bars, 'suck', 0.45);
    } else if (S.kind === 'hook') {
      const first = !S.more;
      H.live(S, beats[first ? 0 : 1], { n: S.bars - 1, v: first ? 0.9 : 1 }); if (next.kind === 'hook' || next.kind === 'pre') into(); else H.bar(S.at + S.bars - 1, beats[0][3], { v: 0.9 });
      H.bass(S, c, low[1], { v: 0.9 }); H.chords(S, c, comp, { v: 0.78 }); H.riff(S, c, arps[1], { v: 0.55, least: 3 }); H.pad(S, c, { v: first ? 0.55 : 0.7 }); H.sing('lead', S.at, lead, 0.94);
      if (S.last) H.under('harm', S.at, lead, c, 0.72);
      H.fx(S.at, 'crash', first ? 0.4 : 0.6);
    } else if (S.kind === 'break') {
      // (Everything drops to the piano, then comes back in behind someone new.)
      const m = chordsOver(mid.loop, S.bars);
      H.riff(S, m, arps[0], { v: 0.62, least: 3 }); H.roots(S, m, { n: 4, id: 'left', v: 0.62 }); H.pad(S, m, { v: 0.6 }); H.sing('solo', S.at, tune(mid.line), 0.9); H.bass(S, m, low[1], { from: 4, v: 0.82 }); H.live(S, beats[0], { from: 4, n: 3, v: 0.92 }); into(); H.fx(S.at + S.bars, 'suck', 0.5);
    } else {
      H.riff(S, c, arps[0], { v: 0.6, n: S.bars - 1, least: 3 }); H.roots(S, c, { id: 'left', v: 0.6, n: S.bars - 1 }); H.pad(S, c, { v: 0.42, n: S.bars - 1 }); H.sing('soft', S.at, lead.filter(q => q.s < 48), 0.76);
      H.close(S, c, ['riff', 'pad'], { v: 0.6, long: 16, kick: false }); P.note('left', end - 16, 16, deep(c[0].bass, 36 - key), 0.62);
    }
  });
  clear(P, ['pad', 'chords', 'riff'], ['lead', 'soft', 'harm', 'talk', 'solo']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, pre: pre.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const KITS = {
  // A big room and an unhurried drummer.
  hall: {
    ...FX,
    k: { layers: [rec('punk.kick', { eq: [pk(70, 2, 1), pk(3600, -5, 0.8)] })], db: 0 }, s: { layers: [rec('punk.snare', { semi: -2, eq: [hp(120), pk(200, 2, 1), pk(4500, 1.5, 0.8)] })], db: 0 }, x: { layers: [rec('club.side')], db: -1 },
    h: { layers: [rec('punk.hat', { eq: [hi(9000, -1)] })], db: 0, pan: 0.22 }, o: { layers: [rec('punk.open', { len: 0.5 })], db: -2, pan: 0.22, choke: ['h', 'p', 'o'] }, p: { layers: [rec('punk.pedal')], db: -4, pan: 0.22 },
    r: { layers: [rec('club.ride', { len: 0.4 })], db: -4, pan: -0.25 }, b: { layers: [rec('club.ride', { len: 0.4 })], db: -4, pan: -0.25 }, c: { layers: [rec('punk.crash')], db: -2, pan: -0.2 }, d: { layers: [rec('punk.crash', { semi: 1 })], db: -2, pan: 0.2 },
    t: { layers: [rec('punk.tomH')], db: 0, pan: 0.28 }, m: { layers: [rec('punk.tomM')], db: 0, pan: 0 }, f: { layers: [rec('punk.tomL')], db: 0, pan: -0.28 }
  }
};

// ---- Its bands ----

const D0 = drummer({ kick: -2.5, snare: -4.5, hats: -17, cymbal: -14, toms: -5 }, -13), DRUMS = { ...D0, snare: { ...D0.snare, plate: -13 }, toms: { ...D0.toms, plate: -15 } };
const MIX = mix({ drums: { comp: { thr: -14, ratio: 2.2, atk: 0.018, rel: 0.12, mix: 0.6 }, drive: 0.1 }, plate: { secs: 2.6, damp: 5200, pre: 0.03 }, echo: { back: 0.3, dark: 3200 }, duck: 0.12, music: { eq: [hp(90), pk(350, -1.5, 0.8)] }, eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 2)] });
const left = f => f({ up: 12, lv: -23.5, plate: -16, eq: [hp(60), pk(250, -2, 0.8), lp(5000)] }), VIB = { hz: 5, cents: 10, after: 0.25 };
export const BANDS = [
  {
    id: 'grand', bpm: [66, 78], kit: 'hall', verse: ['soft', 'slow'], hook: ['wide', 'slow'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -22 }), left: left(grand), riff: grand({ lv: -23, plate: -14, room: -20 }), chords: grand({ lv: -23.5, plate: -14 }), pad: silk({ lv: -26, plate: -10 }),
      talk: grand({ group: 'lead', lv: -18.5, plate: -13 }), soft: grand({ group: 'lead', lv: -18.5, plate: -12 }), lead: [picked('clean', { group: 'lead', rel: 0.18, lv: -18.5, plate: -11, echo: -14, vib: VIB }), grand({ group: 'lead', lv: -21.5, plate: -13 })], harm: strings({ group: 'lead', lv: -23.5, plate: -10 }), solo: picked('clean', { group: 'lead', rel: 0.18, lv: -19, plate: -11, echo: -13, vib: VIB })
    }
  },
  {
    id: 'letters', bpm: [64, 76], kit: 'hall', verse: ['soft', 'wide'], hook: ['slow', 'wide'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -22 }), left: left(felt), riff: felt({ lv: -21, plate: -13 }), chords: grand({ lv: -23, plate: -14 }), pad: silk({ lv: -23.5, plate: -10 }),
      talk: felt({ group: 'lead', lv: -18, plate: -12 }), soft: felt({ group: 'lead', lv: -18, plate: -11 }), lead: [flute({ group: 'lead', lv: -19.5, plate: -11, echo: -16 }), felt({ group: 'lead', lv: -22, plate: -12 })], harm: strings({ group: 'lead', lv: -23, plate: -10 }), solo: strings({ group: 'lead', lv: -19, plate: -9, slur: 7, rel: 0.25, vib: { hz: 5.2, cents: 7, after: 0.3 } })
    }
  },
  {
    id: 'porch', bpm: [66, 78], kit: 'hall', verse: ['soft', 'slow'], hook: ['wide', 'slow'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -22 }), left: left(nylon), riff: nylon({ lv: -20.5, plate: -14, pan: -0.12 }), chords: nylon({ lv: -23.5, plate: -14, rake: 0.012, pan: 0.25 }), pad: air(1700, { lv: -25, plate: -9 }),
      talk: nylon({ group: 'lead', rel: 0.18, lv: -18.5, plate: -13 }), soft: nylon({ group: 'lead', rel: 0.18, lv: -18.5, plate: -12 }), lead: [grand({ group: 'lead', lv: -21, plate: -12, echo: -16 }), flute({ group: 'lead', lv: -25, plate: -10 })], harm: grand({ group: 'lead', lv: -22.5, plate: -12 }), solo: flute({ group: 'lead', lv: -19, plate: -11, echo: -14 })
    }
  },
  {
    id: 'lamplight', bpm: [68, 80], kit: 'hall', verse: ['soft', 'wide'], hook: ['slow', 'soft'], ...MIX, parts: {
      ...DRUMS, bass: bassGuitar({ lv: -21.5 }), left: left(rhodes), riff: rhodes({ lv: -22.5, plate: -13 }), chords: cp80({ lv: -24, plate: -14 }), pad: silk({ lv: -26.5, plate: -10 }),
      talk: rhodes({ group: 'lead', lv: -18.5, plate: -13, echo: -16, sway: null }), soft: rhodes({ group: 'lead', lv: -18.5, plate: -12, sway: null }), lead: [sung({ lv: -17.5, plate: -11, echo: -13 }), vibes({ group: 'lead', lv: -21.5, plate: -11 })], harm: vibes({ group: 'lead', lv: -23, plate: -12 }), solo: picked('clean', { group: 'lead', rel: 0.18, lv: -19, plate: -11, echo: -12, vib: VIB })
    }
  }
];
