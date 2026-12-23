// The one player over the radio and a song's own file (lib/player.mjs): what follows the song playing is told to the
// radio, which runs one into the next; a song from a file takes over at the end, every time (after one had and the
// radio went on, those lined up later were passed by, 2026-11-17); a list stops at its end and ⏭ always brings another
// song; the sleep timer stops whatever plays; the song iOS closed the page on is held where it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPlayer } from '../public/lib/player.mjs';
import { NEW } from '../public/lib/radio.mjs';

const tick = (ms = 0) => new Promise(res => setTimeout(res, ms));
const own = (id, seed) => ({ id, name: id.toUpperCase(), info: { style: 'lofi', bpm: 80, seconds: 180 }, recipe: { print: 'radio', radio: { seed: NEW + seed, mood: 'all', style: 'lofi' } } });
const file = id => ({ id, name: id.toUpperCase(), info: { seconds: 60 }, recipe: { seed: 5 } });

// A stand-in radio that keeps what it was asked, and an <audio>.
function rig({ songs = [], store = null } = {}) {
  const subs = [], asked = [], held = new Set();
  const r = { cur: null, playing: false, t: 0, seconds: 180, busy: false, want: false, loop: null };
  let mood = 'all';
  const say = (what, ...a) => asked.push([what, ...a]);
  const radio = {
    state: () => r, on: f => subs.push(f), tell: w => subs.forEach(f => f(w)),
    playSpec: (t, o) => (say('play', t.id, o), Object.assign(r, { cur: t, playing: true, t: o.at || 0 })),
    pick: (id, next) => (say('pick', id, next), id === mood && r.cur ? null : ((mood = id), true)),
    start: () => (say('start'), (r.playing = true)), pause: () => (say('pause'), (r.playing = false)),
    skip: left => say('skip', left), follow: n => say('follow', n), prep: l => say('prep', l.map(t => t.id)), loop: p => (r.loop = p), seek: t => (r.t = t),
    has: id => held.has(id), station: () => mood, idle: () => ({}), upcoming: () => [{ id: 'next' }], volume: v => (radio.level = v), level: 1
  };
  const audio = Object.assign(new EventTarget(), { paused: true, currentTime: 0, duration: 60, volume: 1, loop: false, seekable: { length: 1, end: () => 60 }, play: async () => (audio.paused = false), pause: () => (audio.paused = true) });
  const all = new Map(songs.map(s => [s.id, s]));
  let now = null;
  const P = createPlayer({ radio, audio, store, songOf: t => all.get(t.id) || null, hasSound: s => s.recipe.print !== 'radio', playSong: async (s, at) => ((now = s), (audio.currentTime = at), (audio.paused = false)), nowSong: () => now, closeSong: () => (now = null), quiet: () => audio.pause() });
  const last = what => asked.filter(a => a[0] === what).at(-1);
  // (The radio's next song came in on the stream: the queue moves on, then hears which it is.)
  const moved = t => ((r.cur = t), (r.t = 0), radio.tell('moved'), radio.tell('song'));
  return { P, r, radio, audio, asked, last, moved, held };
}
const spec = (n, style = 'house') => ({ id: `radio:${NEW + n}:all:${style}`, kind: 'radio', title: `R${n}`, seed: NEW + n, mood: 'all', style });
const line = l => l.map(t => t.id);

test("a list on the app's own band: the radio is told what follows, moves the queue on, and stops at the list's end", async () => {
  const songs = [own('a', 1), own('b', 2), own('c', 3)], { P, last, moved, r } = rig({ songs });
  await P.playFrom(P.track(songs[0]), songs.map(P.track));
  assert.deepEqual([last('play')[1], line(last('play')[2].line), last('play')[2].then], ['a', ['b', 'c'], 'stop']);
  assert.equal(P.state().source, 'song', 'one of yours, whichever way it plays');
  moved(P.track(songs[1]));
  assert.equal(P.q.now.id, 'b');
  assert.deepEqual([line(last('follow')[1].line), last('follow')[1].then], [['c'], 'stop']);
  // One put in next: it goes before the rest.
  P.playNext(spec(9));
  assert.deepEqual(line(last('follow')[1].line), [spec(9).id, 'c']);
  P.remove(0);
  moved(P.track(songs[2]));
  assert.deepEqual([P.q.now.id, last('follow')[1]], ['c', { line: [], then: 'stop' }]);
  // On repeat: round again, from the first.
  P.cycleLoop();
  assert.deepEqual(line(last('follow')[1].line), ['a', 'b', 'c']);
  P.cycleLoop(), P.cycleLoop();
  assert.equal(P.q.loop, 'off');
  // 自動播放: the station after it.
  P.autoplay(true);
  assert.deepEqual(last('follow')[1], { line: [], then: null });
  P.autoplay(false);
  // Its end by itself: nothing more. ⏭ asks for another song: the radio's.
  const n = () => last('skip');
  await P.ended();
  assert.equal(n(), undefined);
  assert.equal(P.q.station.kind, 'list');
  await P.forward();
  assert.deepEqual(n(), ['skip', false]);
  assert.deepEqual(P.q.station, { kind: 'radio', id: 'all' });
  assert.equal(r.playing, true);
});

test("a song from its own file, lined up on the radio, takes over at the end of the one playing, the second time too", async () => {
  const songs = [file('s1'), file('s2')], { P, r, radio, moved, last, audio } = rig({ songs });
  P.radioPlay();
  moved(spec(1));
  P.playNext(P.track(songs[0]));
  assert.deepEqual(last('follow')[1], { line: [], then: 'wait' }, "the radio waits: the next one isn't its own");
  r.t = 170;
  radio.tell('time');
  await tick();
  assert.equal(P.state().source, 'radio', 'not before its end');
  r.t = 179.6;
  radio.tell('time');
  await tick();
  assert.deepEqual([P.state().source, P.state().track.id, audio.paused], ['song', 's1', false]);
  // It ends: the radio goes on, with a new song.
  await P.ended();
  assert.equal(P.state().source, 'radio');
  assert.deepEqual(last('skip'), ['skip', true]);
  moved(spec(2));
  P.playNext(P.track(songs[1]));
  r.t = 179.6;
  radio.tell('time');
  await tick();
  assert.equal(P.state().track.id, 's2', 'the second lined-up song never played');
});

test('a station: what played goes to history, its first song is on its way; the one it is on goes on', () => {
  const { P, last, moved } = rig();
  P.radioPlay();
  moved(spec(1));
  assert.equal(P.station('chill'), true);
  assert.deepEqual([P.q.now, P.q.station, P.q.history.map(t => t.id)], [null, { kind: 'radio', id: 'chill' }, [spec(1).id]]);
  assert.deepEqual(last('pick').slice(1), ['chill', { line: [], then: null }]);
  moved(spec(2, 'lofi'));
  P.station('chill');
  assert.equal(P.q.now.id, spec(2, 'lofi').id, 'still the one playing');
  assert.deepEqual(P.upNextRadio(), [{ id: 'next' }]);
});

test("a song renamed since it was lined up plays under its name now; a place tapped starts there", async () => {
  const songs = [own('a', 1), own('b', 2)], { P, last } = rig({ songs });
  P.playLater(P.track(songs[1]));
  songs[1].name = 'New name';
  await P.play(P.track(songs[0]), undefined, 42);
  assert.equal(last('play')[2].at, 42);
  assert.deepEqual(last('play')[2].line.map(t => t.title), ['New name']);
  assert.equal(last('play')[2].then, null, 'then the radio goes on');
});

test("the sleep timer: the song's end stops whatever plays, its last seconds fading; ⏭ puts it on the next one", async () => {
  const songs = [file('s1')], { P, r, radio, moved, audio } = rig({ songs });
  P.radioPlay();
  moved(spec(1));
  P.sleep('song');
  assert.deepEqual([P.sleepChoice(), P.sleeping()], ['song', 'song']);
  r.t = 175;
  radio.tell('time');
  assert.ok(radio.level < 0.5, `fading: ${radio.level}`);
  await P.forward();
  moved(spec(2));
  assert.equal(P.sleepChoice(), 'song', 'on for the one after');
  radio.tell('time');
  assert.equal(radio.level, 1);
  r.t = 179.95;
  radio.tell('time');
  await tick(30);
  assert.deepEqual([r.playing, P.sleepChoice()], [false, null]);
  // On a song from its own file: the same.
  await P.play(P.track(songs[0]));
  P.sleep('song');
  audio.currentTime = 59.95;
  audio.dispatchEvent(new Event('timeupdate'));
  await tick(30);
  assert.deepEqual([audio.paused, P.sleepChoice()], [true, null]);
  P.sleep(null);
});

// Jay 11-29: back in Beats after iOS closed it, what was playing was gone. Held paused, a tap plays on.
test('the song the page went on is held paused where it was, with what followed it; a tap plays it from there', async () => {
  const songs = [own('a', 1), own('b', 2), own('c', 3)], mem = new Map(), store = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const one = rig({ songs, store });
  await one.P.playFrom(one.P.track(songs[0]), songs.map(one.P.track));
  one.moved(one.P.track(songs[1]));
  await tick(450);
  // The page again.
  const { P, last } = rig({ songs, store });
  P.hold(P.track(songs[1]), 42);
  const s = P.state();
  assert.deepEqual([s.source, s.track.id, s.playing, s.t, s.held], ['song', 'b', false, 42, true]);
  await P.toggle();
  assert.deepEqual([last('play')[1], last('play')[2].at, line(last('play')[2].line)], ['b', 42, ['c']]);
  assert.equal(P.state().held, undefined);
  // One from its own file: from its place in it.
  const f = rig({ songs: [file('s2')] });
  f.P.hold({ id: 's2', kind: 'song', title: 'S2', seconds: 60 }, 42);
  await f.P.toggle();
  assert.deepEqual([f.P.state().track.id, f.audio.currentTime], ['s2', 42]);
});
