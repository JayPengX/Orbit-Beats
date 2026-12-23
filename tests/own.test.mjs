// Your own pieces in a written song (lib/own.mjs, lib/lanes.mjs), and a song's sections in your order (lib/arrange.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { STYLE_ORDER } from '../public/engine.mjs';
import { planOf } from '../public/lib/arrange.mjs';
import { beatOf } from '../public/lib/gridbook.mjs';
import { clipsIn, dropPieces, kitFrom, namedKit } from '../public/lib/kitops.mjs';
import { noBeat, ownFrom, ownOf, partOfClip, stylesFor } from '../public/lib/own.mjs';
import { radioId, songOf } from '../public/lib/radio.mjs';
import { baseOf, remix } from '../public/lib/remix.mjs';
import { soundsOf } from '../public/lib/game.mjs';
import { emptyDrums } from '../public/lib/synth.mjs';
import { tempoOf, writeSong } from '../public/lib/writer.mjs';

const Am = { tonic: 9, minor: true }, NEW = 1e9;
const notes = (inst, bars, list, key = Am) => ({ kind: 'notes', inst, bars, swing: 0, key, notes: list.map(([step, midi, len, chord]) => ({ step, midi, len, ...(chord && { chord: true }) })) });
const drums = lines => { const c = emptyDrums(1); for (const [lane, line] of Object.entries(lines)) c.steps[lane] = [...line].map(x => (x === 'x' ? 1 : 0)); return c; };
const TUNE = notes('piano', 2, [[0, 69, 3], [3, 72, 3], [6, 76, 2], [8, 74, 4], [12, 72, 4], [16, 69, 3], [19, 72, 3], [22, 74, 2], [24, 72, 4]]);
const BEAT = drums({ kick: 'x...x...x...x...', clap: '....x.......x...', cowbell: 'x..x..x...x..x..' });
const BASS = notes('bass', 1, [[0, 33, 4], [4, 33, 4], [8, 33, 4], [12, 36, 4]]);
const CHORDS = notes('pad', 2, [[0, 57, 16, true], [16, 53, 16, true]]);

test('pieces pack small, and come back the same; what cannot be read is left out', () => {
  assert.deepEqual([TUNE, BEAT, BASS, CHORDS].map(partOfClip), ['tune', 'beat', 'bass', 'chords']);
  const own = ownOf([TUNE, BEAT, BASS, CHORDS]), text = JSON.stringify(own);
  assert.ok(text.length < 600, `${text.length} characters`);
  assert.deepEqual(writeSong({ seed: NEW + 1, style: 'house', own: JSON.parse(text) }).parts, writeSong({ seed: NEW + 1, style: 'house', own }).parts);
  for (const bad of [null, 'x', {}, { tune: 5 }, { tune: { u: ['zz'], o: '0' } }, { beat: { u: ['0ffffffff'], o: '9' } }, { bass: { u: [], o: '' } }]) assert.equal(ownFrom(bad), null);
  assert.deepEqual(Object.keys(ownFrom({ ...own, tune: { u: ['?'], o: '0' } })).sort(), ['bass', 'beat', 'chords']);
  assert.equal(ownOf([emptyDrums(1)]), null);
});

test('in every genre your tune is the hook, note for note, on chords it sits on, in your key', () => {
  const own = ownOf([TUNE]), want = TUNE.notes.map(n => n.midi % 12).join(' ');
  for (const style of STYLE_ORDER) {
    const s = writeSong({ seed: NEW + 7, style, own }), lead = s.parts.find(p => /^own-(lead|bell)/.test(p.key));
    assert.ok(lead, style);
    const from = Math.min(...lead.notes.map(q => q.t)), first = lead.notes.filter(q => q.t < from + 7.9).sort((a, b) => a.t - b.t).map(q => ((q.m % 12) + 12) % 12).join(' ');
    assert.ok(first.startsWith(want), `${style}: ${first}`);
    assert.deepEqual(songOf({ seed: NEW + 7, style, own }).key, Am, style);
    for (const p of s.parts) for (const q of p.notes) assert.ok(Number.isFinite(q.t) && (q.s ? s.kit[q.s] : q.ms || (q.m > 14 && (q.m <= 84 || p.shine))), `${style} ${p.key}`);
  }
});

test('your beat is the hook’s drums, with the genre’s own hats where it has none; your bass is the bass', () => {
  for (const style of ['kpop', 'house', 'punk', 'lofi']) {
    const s = writeSong({ seed: NEW + 3, style, own: ownOf([BEAT, BASS]) }), H = s.sections.find(S => S.kind === 'hook'), at = H.at * 4, drum = s.parts.filter(p => p.play === 'drums').flatMap(p => p.notes).filter(q => q.t > at - 0.1 && q.t < at + 3.9);
    assert.deepEqual(drum.filter(q => q.s === '=kick').map(q => Math.round(q.t - at)), [0, 1, 2, 3], style);
    assert.equal(drum.filter(q => q.s === '=cowbell').length, 5, style);
    assert.ok(!drum.some(q => q.s === 'k' || q.s === 's'), style);
    const low = s.parts.find(p => p.group === 'bass' && !p.up).notes.filter(q => q.t > at - 0.1 && q.t < at + 3.9);
    assert.deepEqual(low.map(q => q.m % 12), [9, 9, 9, 0], style);
    assert.ok(soundsOf(s, 1000).some(x => x.kind === 'kick' && Math.abs(x.t - (at * 60) / s.bpm) < 0.02), 'the game taps it');
  }
});

test('a batch gets round all your pieces, in genres that go with them', () => {
  const two = [TUNE, notes('flute', 1, [[0, 76, 8], [8, 74, 8]])];
  assert.notDeepEqual(ownOf(two, 0).tune, ownOf(two, 1).tune);
  assert.deepEqual(ownOf(two, 0).tune2, ownOf(two, 1).tune);
  assert.deepEqual(stylesFor([beatOf('trap', 1, 1)], STYLE_ORDER, 140, tempoOf), ['trap']);
  assert.ok(!stylesFor([{ ...beatOf('trap', 1, 1), kit: undefined }], ['ambient', 'lofi'], 70, tempoOf).includes('ambient'));
  assert.ok(stylesFor([TUNE], STYLE_ORDER, 174, tempoOf).includes('dnb'));
});

test('in another genre a song keeps your tune, not your beat', () => {
  const radio = { seed: NEW + 5, mood: 'all', style: 'trap', bpm: 140, own: ownOf([TUNE, BEAT]) }, base = baseOf({ print: 'radio', radio }, songOf(radio)), r = remix(base, { style: 'house' }).recipe.radio;
  assert.deepEqual(r.own, noBeat(radio.own));
  assert.equal(r.hook, undefined);
  const only = { ...radio, own: ownOf([BEAT]) }, q = remix(baseOf({ print: 'radio', radio: only }, songOf(only)), { style: 'house' }).recipe.radio;
  assert.equal(q.own, undefined);
  assert.match(q.hook, /^trap\//);
});

test('編排: the sections in your order, each note one the song had; as it was, the same song', () => {
  for (const style of STYLE_ORDER) {
    const s = writeSong({ seed: NEW + 9, style }), plan = planOf(s.sections), sum = x => x.parts.reduce((a, p) => a + p.notes.length, 0);
    assert.equal(sum(writeSong({ seed: NEW + 9, style, plan })), sum(s), style);
    const mine = [['hook', 4], ['verse', 8], ['bridge', 12], ['hook', 8], ['outro', 2]], a = writeSong({ seed: NEW + 9, style, plan: mine }), f = songOf({ seed: NEW + 9, style, plan: mine });
    assert.equal(a.beats, 34 * 4);
    assert.equal(f.bars, 34);
    assert.ok(a.parts.every(p => p.notes.every(q => q.t >= 0 && q.t < a.beats)), style);
  }
  assert.equal(songOf({ seed: NEW, style: 'kpop', plan: [['nothing', 4]] }).bars, songOf({ seed: NEW, style: 'kpop' }).bars);
  assert.notEqual(radioId({ seed: NEW, style: 'kpop' }), radioId({ seed: NEW, style: 'kpop', plan: [['hook', 8]] }));
});

test('a kit keeps what its pieces were made of, kept by name and with a piece taken out', () => {
  const x = new Float32Array(8), src = (name, more) => ({ name, sr: 48000, L: x, R: x, whole: true, ...more }), sources = [src('♪ 1', { clip: BEAT }), src('♪ 2', { part: true }), src('♪ 3', { clip: TUNE, auto: true })], pieces = sources.map((_, i) => ({ src: i, L: x, R: x })), roles = ['beat', 'kick', 'riff'];
  assert.deepEqual(clipsIn(sources, pieces, roles), [BEAT, TUNE]);
  assert.deepEqual(clipsIn(sources, pieces, ['off', 'kick', 'riff']), [TUNE]);
  assert.equal(clipsIn([...sources, src('take')], pieces, roles), null);
  const kit = kitFrom(namedKit({ id: 'a', name: 'k', sources, roles, edited: new Set(), bpm: 120 }));
  assert.deepEqual(clipsIn(kit.sources, pieces, roles), [BEAT, TUNE]);
  const left = dropPieces({ pieces, sources, roles, edited: new Set() }, new Set([0, 1]));
  assert.deepEqual(left.sources.map(s => [s.clip, s.auto]), [[TUNE, true]]);
});
