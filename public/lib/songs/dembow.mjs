// Dembow: a kick on every beat, the snare always leaning ahead of it, a guitar and a short tune in minor.

import { chain, tune, chordsOver } from './book.mjs';
import { page, pair, second, bandOf, bound, laid, hands, clear, told } from './page.mjs';
import * as V from '../tones.mjs';
import { FX, hp, pk, rec, made, pluck, air, rhodes, sub, body, sung, picked, machine, mix, grand, nylon, marimba, boom808, strings, silk } from './rack.mjs';

// ---- What it is made of ----

export const BOOK = {
  loops: [
    chain('6415', 'Am Fmaj7 C G'), chain('6545', 'Am G Fmaj7 E7'), chain('4566', 'Fmaj7 G Am Am'), chain('4156', 'Fmaj7 C G Am'), chain('2645', 'Dm7 Am Fmaj7 G'),
    chain('6345', 'Am Em7 Fmaj7 G'), chain('4536', 'Fmaj7 G Em7 Am'), chain('6464', 'Am:2 Fmaj7:2'), chain('6643', 'Am Am Fmaj7 E7'), chain('6145', 'Am C Fmaj7 G'), chain('4265', 'Fmaj7 Dm7 Am G')
  ],
  hooks: [
    { id: 'calor', a: 'A5:3 G5:3 E5:2 G5:3 E5:3 D5:2 | E5:6 -:10', turn: ['C5:3 D5:3 A4:4 -:6', 'B4:3 D5:3 E5:4 -:6'], b: ['A5:3 G5:3 E5:2 G5:3 A5:3 C6:2 | A5:6 -:10', 'A5:3 G5:3 E5:2 G5:3 A5:3 C6:2 | B5:6 -:10', 'A5:3 G5:3 E5:2 G5:3 E5:3 D5:2 | E5:6 -:10'] },
    { id: 'gente', a: ['E5:2 E5:1 E5:3 D5:2 E5:2 G5:2 E5:4 | -:2 D5:2 C5:2 D5:2 E5:4 -:4', 'E5:2 E5:1 E5:3 D5:2 E5:2 G5:2 E5:4 | -:2 D5:2 B4:2 D5:2 E5:4 -:4'], turn: ['-:2 D5:2 C5:2 D5:2 A4:4 -:4', '-:2 D5:2 B4:2 D5:2 E5:4 -:4'], b: 'E5:2 E5:1 E5:3 D5:2 E5:2 G5:2 A5:4 | -:2 G5:2 E5:2 D5:2 E5:4 -:4' },
    { id: 'luna', a: 'A5:6 G5:6 E5:4 | G5:6 E5:6 -:4', turn: 'D5:6 E5:6 -:4', b: ['A5:6 C6:6 A5:4 | G5:6 A5:6 -:4', 'A5:6 C6:6 A5:4 | B5:6 E5:6 -:4', 'A5:6 B5:6 A5:4 | G5:6 E5:6 -:4'] },
    { id: 'boca', a: ['C5:3 D5:3 E5:4 -:2 E5:2 D5:2 | C5:3 D5:3 A4:6 -:4', 'C5:3 D5:3 E5:4 -:2 E5:2 D5:2 | B4:3 D5:3 E5:6 -:4', 'E5:3 D5:3 E5:4 -:2 E5:2 D5:2 | B4:3 D5:3 E5:6 -:4'], turn: ['C5:3 D5:3 G5:6 -:4', 'B4:3 D5:3 G5:6 -:4', 'B4:3 D5:3 E5:6 -:4'], b: 'E5:3 G5:3 A5:4 -:2 A5:2 G5:2 | E5:3 D5:3 E5:6 -:4' },
    { id: 'noche', a: 'E5:3 A5:3 G5:2 -:2 E5:2 G5:4 | E5:3 D5:3 E5:2 -:8', turn: 'D5:3 E5:3 A4:2 -:8', b: ['E5:3 A5:3 G5:2 -:2 A5:2 C6:4 | B5:3 A5:3 E5:2 -:8', 'E5:3 A5:3 G5:2 -:2 A5:2 B5:4 | A5:3 G5:3 E5:2 -:8', 'E5:3 A5:3 G5:2 -:2 A5:2 C6:4 | A5:3 G5:3 E5:2 -:8'] },
    { id: 'fuego', a: 'A5:1 A5:2 A5:3 G5:2 A5:2 G5:2 E5:4 | -:4 D5:2 E5:4 D5:2 -:4', turn: '-:4 D5:2 E5:4 B4:2 -:4', b: ['A5:1 A5:2 A5:3 G5:2 A5:2 C6:2 A5:4 | -:4 G5:2 A5:4 E5:2 -:4', 'A5:1 A5:2 A5:3 G5:2 A5:2 C6:2 A5:4 | -:4 D5:2 E5:4 D5:2 -:4'] },
    { id: 'brisa', a: ['G5:3 E5:3 D5:2 E5:3 D5:3 C5:2 | D5:3 E5:3 A4:6 -:4', 'G5:3 E5:3 D5:2 E5:3 D5:3 B4:2 | D5:3 E5:3 G5:6 -:4'], turn: ['D5:3 E5:3 G5:6 -:4', 'D5:3 B4:3 E5:6 -:4'], b: ['G5:3 E5:3 D5:2 E5:3 G5:3 A5:2 | G5:3 A5:3 E5:6 -:4', 'G5:3 E5:3 D5:2 E5:3 G5:3 A5:2 | D5:3 B4:3 E5:6 -:4'] },
    { id: 'marea', a: ['A4:2 C5:2 E5:2 D5:4 C5:2 D5:4 | -:2 E5:2 G5:2 E5:4 D5:2 -:4', 'A4:2 B4:2 E5:2 D5:4 B4:2 D5:4 | -:2 E5:2 G5:2 E5:4 D5:2 -:4'], turn: '-:2 E5:2 D5:2 B4:4 D5:2 -:4', b: ['A4:2 C5:2 E5:2 G5:4 E5:2 A5:4 | -:2 G5:2 E5:2 D5:4 E5:2 -:4', 'A4:2 B4:2 E5:2 G5:4 E5:2 A5:4 | -:2 G5:2 E5:2 D5:4 E5:2 -:4'] },
    { id: 'cielo', a: 'E5:8 G5:4 A5:4 | E5:8 D5:4 -:4', turn: ['D5:8 A4:4 -:4', 'D5:8 E5:4 -:4'], b: ['E5:8 G5:4 C6:4 | B5:6 A5:2 E5:4 -:4', 'E5:8 G5:4 C6:4 | A5:6 G5:2 E5:4 -:4', 'E5:8 G5:4 B5:4 | A5:6 G5:2 E5:4 -:4'] },
    { id: 'ritmo', a: ['A4:2 A4:1 C5:3 A4:2 D5:2 A4:1 C5:3 A4:2 | E5:3 D5:3 C5:2 D5:4 -:4', 'A4:2 A4:1 C5:3 A4:2 D5:2 A4:1 C5:3 A4:2 | E5:3 D5:3 B4:2 D5:4 -:4'], turn: ['E5:3 D5:3 B4:2 A4:4 -:4', 'E5:3 D5:3 B4:2 E5:4 -:4'], b: ['A4:2 A4:1 C5:3 A4:2 D5:2 E5:1 G5:3 E5:2 | A5:3 G5:3 E5:2 D5:4 -:4', 'A4:2 A4:1 C5:3 A4:2 D5:2 E5:1 G5:3 E5:2 | B4:3 D5:3 E5:2 E5:4 -:4'] },
    { id: 'isla', a: '-:4 E5:3 G5:3 A5:4 G5:2 | -:4 E5:3 D5:3 E5:4 -:2', turn: ['-:4 D5:3 B4:3 D5:4 -:2', '-:4 D5:3 C5:3 A4:4 -:2'], b: ['-:4 E5:3 G5:3 A5:4 C6:2 | -:4 B5:3 A5:3 E5:4 -:2', '-:4 E5:3 G5:3 A5:4 C6:2 | -:4 A5:3 G5:3 E5:4 -:2'] },
    { id: 'sombra', a: ['E5:3 F5:2 E5:3 D5:3 E5:3 C5:2 | B4:6 A4:4 -:6', 'E5:3 F5:2 E5:3 D5:3 E5:3 C5:2 | D5:6 E5:4 -:6'], turn: 'B4:6 E5:4 -:6', b: 'E5:3 F5:2 E5:3 G5:3 A5:3 G5:2 | E5:6 D5:2 E5:2 -:6' },
    { id: 'cobre', a: 'A5:3 A5:3 G5:2 A5:3 G5:3 E5:2 | D5:3 E5:3 D5:2 -:8', turn: ['D5:3 E5:3 G5:2 -:8', 'D5:3 E5:3 B4:2 -:8'], b: ['A5:3 A5:3 C6:2 A5:3 G5:3 E5:2 | D5:3 B4:3 E5:4 -:6', 'A5:3 A5:3 C6:2 A5:3 G5:3 E5:2 | G5:3 A5:3 E5:4 -:6'] },
    { id: 'paso', a: 'E5:1 D5:1 E5:4 -:2 G5:2 E5:2 D5:2 E5:2 | D5:6 -:2 E5:2 D5:2 B4:2 -:2', turn: ['D5:6 -:2 C5:2 B4:2 A4:2 -:2', 'D5:6 -:2 E5:2 D5:2 B4:2 -:2'], b: ['E5:1 D5:1 E5:4 -:2 A5:2 G5:2 E5:2 G5:2 | A5:6 -:2 G5:2 E5:2 D5:2 -:2', 'E5:1 D5:1 E5:4 -:2 A5:2 G5:2 E5:2 G5:2 | E5:6 -:2 G5:2 E5:2 D5:2 -:2'] },
    { id: 'calle', a: 'A4:3 C5:3 D5:2 E5:4 D5:4 | D5:3 E5:3 A4:4 -:6', turn: 'D5:3 E5:3 G5:4 -:6', b: 'A4:3 C5:3 D5:2 E5:4 G5:4 | A5:3 G5:3 E5:4 -:6' },
    { id: 'faro', a: 'E5:6 D5:2 E5:3 G5:3 E5:2 | D5:6 E5:4 -:6', turn: 'D5:6 A4:4 -:6', b: 'E5:6 D5:2 E5:3 G5:3 A5:2 | G5:6 E5:4 -:6' },
    { id: 'costa', a: '-:2 A5:2 G5:2 E5:2 -:2 A5:2 G5:2 E5:2 | -:2 D5:2 E5:4 D5:2 -:6', turn: '-:2 D5:2 E5:4 A4:2 -:6', b: '-:2 A5:2 G5:2 E5:2 -:2 A5:2 C6:2 A5:2 | -:2 G5:2 A5:4 E5:2 -:6' },
    { id: 'palmera', a: 'D5:3 E5:3 G5:4 E5:2 D5:4 | E5:3 D5:3 A4:6 -:4', turn: 'E5:3 G5:3 D5:6 -:4', b: 'D5:3 E5:3 G5:4 A5:2 G5:4 | A5:3 G5:3 E5:6 -:4' },
    { id: 'verano', a: 'A5:3 A5:3 G5:2 E5:4 G5:4 | D5:3 D5:3 E5:4 -:6', turn: 'G5:3 E5:3 D5:4 -:6', b: ['A5:3 A5:3 G5:2 E5:4 G5:4 | B5:3 A5:3 G5:4 -:6', 'A5:3 A5:3 G5:2 E5:4 G5:4 | A5:3 G5:3 E5:4 -:6'] },
    { id: 'ola', a: '-:2 E5:1 G5:3 D5:2 E5:3 G5:3 A5:2 | G5:3 E5:3 D5:2 -:8', turn: 'D5:3 E5:3 A4:2 -:8', b: '-:2 E5:1 G5:3 D5:2 E5:3 A5:3 C6:2 | A5:3 G5:3 E5:2 -:8' }
  ],
  // A verse talks: low, few notes, and stops to breathe.
  verses: [
    { id: 'cuento', a: ['-:2 A4:1 A4:1 C5:2 A4:2 -:4 G4:2 A4:2 | -:10 A4:2 C5:2 D5:2', '-:2 A4:1 A4:1 B4:2 A4:2 -:4 G4:2 A4:2 | -:10 A4:2 B4:2 D5:2'], turn: '-:16', b: ['-:2 A4:1 A4:1 C5:2 D5:2 -:4 E5:2 D5:2 | -:16', '-:2 A4:1 A4:1 B4:2 D5:2 -:4 E5:2 D5:2 | -:16'] },
    { id: 'calle', a: 'E5:2 D5:1 E5:3 -:2 D5:2 E5:2 A4:2 -:2 | -:16', turn: ['-:8 A4:2 C5:2 D5:4', '-:8 A4:2 B4:2 D5:4'], b: ['E5:2 D5:1 E5:3 -:2 G5:2 E5:2 D5:2 -:2 | -:8 D5:2 C5:2 A4:4', 'E5:2 D5:1 E5:3 -:2 G5:2 E5:2 D5:2 -:2 | -:8 D5:2 B4:2 E5:4'] },
    { id: 'puerta', a: ['-:4 A4:2 A4:1 C5:3 A4:2 G4:2 -:2 | A4:4 -:12', '-:4 A4:2 A4:1 B4:3 A4:2 G4:2 -:2 | A4:4 -:12', '-:4 B4:2 B4:1 D5:3 B4:2 G4:2 -:2 | B4:4 -:12'], turn: '-:16', b: ['-:4 A4:2 C5:1 D5:3 E5:2 D5:2 -:2 | E5:4 -:12'] },
    { id: 'hilo', a: 'A4:6 -:2 A4:2 G4:2 A4:2 -:2 | -:4 E4:2 G4:2 A4:4 -:4', turn: ['-:4 E4:2 G4:2 D4:4 -:4', '-:4 E4:2 G4:2 B4:4 -:4'], b: ['A4:6 -:2 D5:2 C5:2 A4:2 -:2 | -:4 G4:2 A4:2 E4:4 -:4', 'B4:6 -:2 D5:2 B4:2 G4:2 -:2 | -:4 G4:2 A4:2 E4:4 -:4'] },
    { id: 'esquina', a: ['-:2 E4:1 G4:3 A4:2 -:4 A4:2 G4:2 | A4:3 C5:3 A4:2 -:8', '-:2 E4:1 G4:3 A4:2 -:4 A4:2 G4:2 | A4:3 B4:3 A4:2 -:8'], turn: '-:16', b: '-:2 E4:1 G4:3 A4:2 -:4 D5:2 E5:2 | D5:3 B4:3 G4:2 -:8' },
    { id: 'reja', a: 'E5:3 -:3 D5:2 E5:3 -:3 A4:2 | -:16', turn: ['-:8 C5:3 D5:3 A4:2', '-:8 B4:3 D5:3 A4:2'], b: ['E5:3 -:3 D5:2 E5:3 -:3 G5:2 | -:8 E5:3 D5:3 A4:2', 'E5:3 -:3 D5:2 E5:3 -:3 G5:2 | -:8 E5:3 D5:3 B4:2'] }
  ],
  // The climb into the hook, the snare gone.
  pres: [
    { id: 'sube', loop: chain('2345', 'Dm7 Em7 Fmaj7 G'), line: 'D5:6 E5:2 F5:4 D5:4 | E5:8 B4:4 -:4 | C5:6 D5:2 E5:4 A5:4 | G5:8 D5:4 -:4' },
    { id: 'gira', loop: chain('4265b', 'Fmaj7 Dm7 Am G'), line: '-:4 A4:2 C5:2 E5:4 C5:4 | D5:8 A4:4 -:4 | -:4 C5:2 E5:2 G5:4 E5:4 | D5:8 G5:4 -:4' },
    { id: 'filo', loop: chain('2433', 'Dm7 Fmaj7 E7 E7'), line: 'D5:3 D5:3 D5:2 F5:4 D5:4 | C5:3 C5:3 C5:2 E5:4 C5:4 | B4:3 B4:3 B4:2 E5:4 D5:4 | B4:6 D5:2 E5:4 -:4' },
    { id: 'marea', loop: chain('2453', 'Dm7 Fmaj7 G E7'), line: 'A4:3 A4:3 D5:2 F5:4 D5:4 | A4:3 A4:3 C5:2 E5:4 C5:4 | B4:3 B4:3 D5:2 G5:4 D5:4 | E5:12 -:4' }
  ],
  breaks: [
    { id: 'patio', loop: chain('4536b', 'Fmaj7 G Em7 Am'), line: 'C5:6 E5:6 -:4 | D5:6 B4:6 -:4 | B4:6 D5:6 -:4 | E5:12 -:4' },
    { id: 'orilla', loop: chain('6424', 'Am Fmaj7 Dm7 Fmaj7'), line: '-:4 E5:4 D5:4 C5:4 | A4:12 -:4 | -:4 D5:4 F5:4 E5:4 | C5:12 -:4' },
    { id: 'faro', loop: chain('4163', 'Fmaj7 C Am E7'), line: 'A4:4 C5:4 E5:8 | G5:4 E5:4 D5:4 -:4 | C5:4 E5:4 A5:8 | G#5:4 E5:4 B4:4 -:4' },
    { id: 'azotea', loop: chain('2465', 'Dm7 Fmaj7 Am G'), line: 'F5:6 E5:6 D5:4 | C5:8 A4:4 -:4 | C5:6 E5:6 A5:4 | G5:8 D5:4 -:4' }
  ],
  // The guitar's figure, leaning the way the snare does.
  riffs: ['0..1..2.3..2..1.', '0..2..3.2..3..4.', '4..3..2.1..2..3.', '0.2.3.2.4.2.3.2.', '..1..2..3..2..1.', '0..2..4.3..2..4.|0..2..4.5..4..3.', '3..2..1.3..2..4.'],
  comps: ['X--X--X-X--X--X-', '...X..X....X..X.', 'X-----X---X-----', '..X-..X-..X-..X-', 'X--X------X-X---', 'X-----..X--X--..'],
  bass: ['R--R--R-R--R--R-', 'R-----R-R---R-n-', 'R--R--O-R--R--n-', 'R-....R-R-..R-n-', 'R--R--5-R-----n-', 'R-----..R--R--O-'],
  beats: [
    {
      id: 'perreo', bpm: [92, 100],
      verse: { k: 'X...X...X...X...', s: '...X..x....X..x.', h: 'x.o.x.o.x.o.x.o.' },
      more: { k: 'X...X...X...X...', s: '...X..x....X..x.', h: 'x.o.x.o.x.o.x.o.', p: '........o.x.....|......o.....x.o.', z: 'o-x-o-x-o-x-o-x-' },
      hook: { k: 'X...X...X...X...', s: '...X..X....X..X.|...X..X....X.oX.', h: 'x-x-x-x-x-x-x-x-', o: '..x...x...x...x.', p: '........o.x.....|......o.....x.o.', q: 'x.......x.......' }
    },
    {
      id: 'suave', bpm: [90, 96],
      verse: { k: 'X.......X.......', x: '...x..x....x..x.', z: 'x-o-x-o-x-o-x-o-', q: 'o..o..x...o..x..' },
      more: { k: 'X...X...X...X...', x: '...x..x....x..x.', z: 'x-o-x-o-x-o-x-o-', q: 'o..o..x...o..x..', p: '.......o......oo' },
      hook: { k: 'X...X...X...X...', s: '...X..x....X..x.', x: '......x.......x.', z: 'x-o-x-o-x-o-x-o-', o: '..x...x...x...x.', q: 'o..o..x...o..x..', p: '.......o......oo' }
    },
    {
      id: 'calle', bpm: [94, 101],
      verse: { k: 'X...X...X...X...', s: '...X.......X....', x: '......x.......x.', h: 'x.xxx.xxx.xxx.xx' },
      more: { k: 'X...X...X...X...', s: '...X.......X....', x: '......x.......x.', h: 'x.xxx.xxx.xxx.xx', p: 'o..o..o.o..o..o.', q: '..............xx' },
      hook: { k: 'X...X...X...X.x.', s: '...X..X....X..X.', h: 'x-x-x-x-x-x-x-x-', o: '..x...x...x...x.', p: 'o..o..o.o..o..o.', z: 'o-x-o-x-o-x-o-x-' }
    }
  ],
  fills: [{ s: '...X..X...X.X.XX' }, { s: '...X..X.x.x.XXXX', k: 'X...X...........' }, { t: '........X..X..X.', s: '...X..X.........' }, { s: '...X..X....X....', q: '........x.xxx.x.' }]
};

// ---- Its songs ----

const FORMS = [
  [['intro', 4], ['verse', 8], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['tease', 8], ['hook', 8], ['verse', 8], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8, { more: true }], ['break', 8], ['pre', 4], ['hook', 8, { more: true, last: true }], ['hook', 8, { more: true, last: true }], ['outro', 4]],
  [['intro', 8], ['verse', 8], ['pre', 8], ['hook', 8], ['hook', 8, { more: true }], ['verse', 8, { more: true }], ['pre', 4], ['hook', 8, { more: true }], ['break', 8], ['hook', 8, { more: true, last: true }], ['outro', 8]]
];
export function write(R, ask) {
  const pick = R.choice, B = BOOK, beat = pick(B.beats), pace = R.int(...beat.bpm), bpm = ask.bpm ?? pace, { hook, loop, lead } = pair(B, ask, pick), band = bandOf(BANDS, ask, pick), mid = pick(B.breaks), pre = pick(B.pres), talk = second(B.verses, loop, ask.verse, pick);
  const form = laid(pick(FORMS), bpm, ask), bars = form.at(-1).at + form.at(-1).bars, top = Math.max(...lead.map(q => q.m)), key = R.int(75 - top, 81 - top) + (ask.shift || 0);
  const P = page(R, { bpm }), H = hands(P, { R, LO: 33 - key }), riffs = [pick(B.riffs), pick(B.riffs)], low = [pick(B.bass), pick(B.bass)], comp = pick(B.comps);
  if (ask.facts) return told(bpm, key, form, band, hook, loop);

  form.forEach((S, i) => {
    const next = form[i + 1], end = (S.at + S.bars) * 16, c = chordsOver(loop, S.bars);
    if (S.kind === 'intro' || S.kind === 'tease') {
      H.riff(S, c, riffs[0], { v: 0.75 }); H.pad(S, c, { v: 0.5 });
      if (S.kind === 'tease') H.sing('soft', S.at, lead, 0.72);
      if (S.bars > 4) H.beat(S, beat.verse, { from: 4, n: 3, skip: 's', v: 0.8 }), H.roots(S, c, { from: 4, v: 0.7 });
      H.fx(S.at + S.bars, 'suck');
    } else if (S.kind === 'verse') {
      H.beat(S, S.more ? beat.more : beat.verse, { n: S.bars - 1 }); H.beat(S, S.more ? beat.more : beat.verse, { from: S.bars - 1, skip: 's' }); H.fill(S, B.fills);
      H.bass(S, c, low[0], { v: 0.8 }); H.riff(S, c, riffs[0], { v: 0.72 });
      if (S.more) H.pad(S, c, { v: 0.5 });
      if (talk && (S.more || form[i + 1].kind !== 'verse')) H.sing('talk', S.at, talk[1], 0.82), P.ride(['riff'], S, -2);
      if (form[i - 1]?.kind !== 'verse') H.fx(S.at, 'crash', 0.65);
    } else if (S.kind === 'pre') {
      const m = chordsOver(pre.loop, S.bars), line = tune(pre.line);
      H.pad(S, m, { v: 0.62 }); H.riff(S, m, riffs[0], { v: 0.65 }); H.roots(S, m, { v: 0.72 });
      for (let b = 0; b < S.bars; b += 4) H.sing('soft', S.at + b, line, b ? 0.88 : 0.76);
      H.beat(S, { k: 'X...X...X...X...' }, { n: S.bars - 1, v: 0.8 }); H.build(S, Math.min(4, S.bars), { v: 0.9 });
      H.fx(S.at + S.bars, S.bars > 4 ? 'rise' : 'rise2', 0.85);
      H.cut(['pad', 'riff', 'bass', 'soft', 'kick'], end - 4, end);
    } else if (S.kind === 'hook') {
      H.beat(S, beat.hook, { n: 7 }); H.beat(S, beat.hook, { from: 7, skip: 'so' }); H.fill(S, B.fills);
      H.bass(S, c, low[1], { v: 0.95 }); H.chords(S, c, comp, { v: 0.82 }); H.riff(S, c, riffs[1], { v: 0.65 }); H.sing('lead', S.at, lead, 0.95);
      if (S.more) H.pad(S, c, { v: 0.6 });
      if (S.last) H.under('harm', S.at, lead, c, 0.7); else if (S.more) H.under('harm', S.at, lead, c, 0.68, { after: 64 });
      P.ride(['riff'], S, -4); H.fx(S.at, 'crash'); H.fx(S.at, 'boom', 0.8);
    } else if (S.kind === 'break') {
      const m = chordsOver(mid.loop, S.bars), line = tune(mid.line);
      H.pad(S, m, { v: 0.6 }); H.riff(S, m, riffs[1], { v: 0.75 });
      for (let b = 0; b < S.bars; b += 4) H.sing('soft', S.at + b, line, b ? 0.86 : 0.78);
      H.roots(S, m, { from: 4, v: 0.65 }); H.beat(S, { x: '...x..x....x..x.', z: 'x-o-x-o-x-o-x-o-' }, { from: 4, n: S.bars - 5, v: 0.8 });
      H.fx(S.at, 'crash', 0.7);
      if (next.kind === 'hook') H.build(S, 1), H.fx(S.at + S.bars, 'rise2', 0.85), H.cut(['pad', 'riff', 'bass', 'soft'], end - 4, end);
    } else {
      H.beat(S, beat.verse, { n: S.bars - 2 }); H.riff(S, c, riffs[0], { v: 0.7, n: S.bars - 1 }); H.pad(S, c, { v: 0.5, n: S.bars - 1 }); H.bass(S, c, low[0], { v: 0.75, n: S.bars - 2 }); H.fx(S.at, 'crash', 0.7);
      for (const m of c[0].notes) P.note('riff', end - 16, 24, m, 0.75), P.note('pad', end - 16, 22, m, 0.5);
      P.note('bass', end - 16, 20, c[0].bass + 12 * Math.ceil((33 - key - c[0].bass) / 12), 0.75); P.hit('kick', end - 16, 'k', 0.9);
    }
  });
  clear(P, ['pad', 'chords'], ['lead', 'soft', 'harm', 'talk']);
  return bound(P, band, KITS, key, form, bars, { swing: 0, info: { hook: hook.id, loop: loop.id, beat: beat.id, pre: pre.id, mid: mid.id, verse: talk?.[0].id } });
}

// ---- Its kits ----

const KITS = {
  // A tight club kick; a snare that is half drum, half stick.
  club: {
    ...FX,
    k: { layers: [made(sr => V.thump(sr, { top: 190, end: 50, fall: 0.022, hold: 0.05, len: 0.1, click: 0.45, drive: 1.4 })), rec('brk.kick', { db: -9, eq: [hp(900)], len: 0.1 })], db: 0 },
    s: { layers: [made(sr => V.crack(sr, { hz: 238, body: 0.9, tone: 0.055, noise: 0.5, tail: 0.065, bright: 0.6 })), rec('punk.side', { semi: 1, db: -4 }), rec('brk.snare', { semi: 4, len: 0.11, db: -7, eq: [hp(300)] })], db: 0 },
    x: { layers: [rec('punk.tomH', { semi: 9, len: 0.13, eq: [hp(260)] }), rec('tr808.rim', { db: -6 })], db: -1, pan: 0.12 },
    h: { layers: [made(sr => V.tick(sr, { d: 0.018, hz: 7600 }))], db: -1, pan: 0.15 }, o: { layers: [made(sr => V.tick(sr, { d: 0.075, hz: 6900 })), rec('brk.open', { db: -4, len: 0.2, eq: [hp(4500)] })], db: 0, pan: -0.1, choke: ['h'] },
    z: { layers: [rec('perc.shaker2', { eq: [hp(3500)] })], db: 0, pan: -0.35 }, p: { layers: [rec('perc.bongo1')], db: -1, pan: 0.36 }, q: { layers: [rec('perc.conga2')], db: 0, pan: -0.3 }, t: { layers: [rec('punk.tomH', { semi: 6, len: 0.3 })], db: 0, pan: 0.2 }
  },
  // Rounder, for the slower ones.
  casa: {
    ...FX,
    k: { layers: [made(sr => V.thump(sr, { top: 150, end: 46, fall: 0.028, hold: 0.06, len: 0.13, click: 0.25, drive: 1 })), rec('brk.kick', { db: -9, eq: [hp(700)], len: 0.12 })], db: 0 },
    s: { layers: [rec('brk.snare', { semi: 3, len: 0.15, eq: [hp(220)] }), rec('tr808.rim', { db: -5 }), made(sr => V.clap(sr, { hz: 1500, tail: 0.05 }), { db: -8 })], db: 0 },
    x: { layers: [rec('punk.side', { semi: 2 }), rec('tr808.rim', { db: -8 })], db: -1, pan: 0.1 },
    h: { layers: [rec('brk.hat', { len: 0.05, eq: [hp(4500)] })], db: -1, pan: 0.15 }, o: { layers: [rec('brk.open', { len: 0.2, eq: [hp(4200)] })], db: 0, pan: -0.1, choke: ['h'] },
    z: { layers: [rec('perc.shaker1', { eq: [hp(3500)] })], db: 0, pan: -0.35 }, p: { layers: [rec('perc.bongo2')], db: -1, pan: 0.36 }, q: { layers: [rec('perc.conga1')], db: 0, pan: -0.3 }, t: { layers: [rec('punk.tomH', { semi: 6, len: 0.3 })], db: 0, pan: 0.2 }
  }
};

// ---- Its bands ----

const MIX = mix({ plate: { secs: 1.8 }, duck: 0.35 }), DRUMS = machine({ snare: -1.5, hats: -14.5, perc: -13, shake: -21 });
const lowEnd = (more = {}) => [sub({ p: { warm: 0.4 }, lv: -15.5, duck: 0.55, duckFor: 0.3, ...more }), body({ lv: -18.5, duck: 0.5, duckFor: 0.3 })];
export const BANDS = [
  {
    id: 'guitarra', kit: 'casa', ...MIX, parts: {
      ...DRUMS, bass: lowEnd(), chords: picked('clean', { rel: 0.06, rake: 0.008, eq: [hp(220), pk(480, -3, 0.9), pk(2600, 2.5, 0.9)], lv: -21.5, pan: 0.3, plate: -17, duck: 0.15 }), riff: nylon({ lv: -19, pan: -0.15, plate: -15, echo: -20, duck: 0.12 }),
      pad: air(2000, { lv: -27.5, plate: -10, duck: 0.45, duckFor: 0.7 }), talk: nylon({ group: 'lead', lv: -18.5, plate: -14, echo: -17 }), soft: nylon({ group: 'lead', lv: -18, plate: -12, echo: -14 }),
      lead: [sung({ lv: -21 }), nylon({ group: 'lead', lv: -21, plate: -13, echo: -15 })], harm: air(2600, { group: 'lead', lv: -24, plate: -10, echo: -16 })
    }
  },
  {
    id: 'marimba', kit: 'club', ...MIX, parts: {
      ...DRUMS, bass: boom808({ p: { warm: 0.5, drop: [5, 0.02], decay: 0.9, rel: 0.08 }, duck: 0.5, duckFor: 0.25 }), chords: pluck(900, { lv: -21.5, plate: -15, echo: -18, duck: 0.4, duckFor: 0.5 }), riff: marimba({ lv: -20, plate: -14, echo: -15, duck: 0.12, pan: 0.15 }),
      pad: air(2400, { lv: -27, plate: -10, duck: 0.5, duckFor: 0.8 }), talk: sung({ lv: -20.5, plate: -13, echo: -13 }, { osc: [{ w: 'sine' }, { w: 'tri', g: 0.4, uni: 3, det: 8, wide: 0.8 }], lp: { f: 2600, env: 0.3, a: 0.01, d: 0.3, s: 0.6, q: 0.7 } }), soft: marimba({ group: 'lead', lv: -18.5, plate: -12, echo: -12 }),
      lead: [pluck(1700, { group: 'lead', lv: -21.5, plate: -14, echo: -13, spread: 0.25 }), sung({ lv: -24 })], harm: air(2800, { group: 'lead', lv: -24, plate: -10, echo: -15 })
    }
  },
  {
    id: 'noche', kit: 'club', ...mix({ plate: { secs: 2.6, damp: 4600 }, duck: 0.4 }), parts: {
      ...DRUMS, bass: boom808({ duck: 0.5, duckFor: 0.25 }), chords: rhodes({ lv: -20, plate: -13, echo: -16, duck: 0.35, duckFor: 0.5 }), riff: picked('clean', { rel: 0.12, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.45 }, lv: -20.5, plate: -12, echo: -12, pan: -0.2, duck: 0.15 }),
      pad: air(1600, { lv: -26, plate: -8, duck: 0.5, duckFor: 0.8 }), talk: rhodes({ group: 'lead', lv: -19, plate: -12, echo: -12, sway: null }), soft: air(2600, { group: 'lead', lv: -20.5, plate: -10, echo: -12 }),
      lead: [sung({ lv: -21, plate: -11, echo: -11 }, { osc: [{ w: 'soft', uni: 3, det: 9, wide: 0.8 }, { w: 'sine', g: 0.6 }] }), { group: 'lead', play: 'chime', p: { tail: 0.7, pairs: [{ c: 1, m: 2, i: 0.5, d: 0.2, g: 1, a: 0.6 }, { c: 2, m: 3, i: 0.4, d: 0.08, g: 0.2, a: 0.3 }] }, eq: [hp(400)], lv: -23, plate: -11, echo: -12 }], harm: air(3000, { group: 'lead', lv: -24, plate: -9, echo: -14 })
    }
  },
  {
    id: 'piano', kit: 'casa', ...MIX, parts: {
      ...DRUMS, bass: lowEnd(), chords: grand({ rel: 0.08, eq: [hp(200), pk(380, -3, 0.8), pk(2600, 2.5, 0.9)], lv: -21, plate: -17, duck: 0.2 }), riff: nylon({ lv: -21, pan: 0.25, plate: -15, echo: -18, duck: 0.12 }),
      pad: silk({ lv: -25, plate: -11, duck: 0.3, duckFor: 0.6 }), talk: grand({ group: 'lead', lv: -19, plate: -13, echo: -16 }), soft: grand({ group: 'lead', lv: -18.5, plate: -11, echo: -13 }),
      lead: [sung({ lv: -18 }), grand({ group: 'lead', lv: -22, plate: -12, echo: -14 })], harm: strings({ group: 'lead', lv: -24, plate: -11 })
    }
  }
];
