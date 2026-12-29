// 聽: the radio's screen and its player. One big play button, the moods
// (and every groove on its own), and what's playing: its name, mood, groove,
// tempo and key, ♡ to keep it, ⏭ for the next. Songs are made in the worker
// (lib/make.mjs radio) two ahead of the one playing, each starting under the
// last one's ring. One <audio> plays them all (only one: iOS keeps one going
// with the screen locked, on the lock screen's card): as one endless stream
// where the phone takes it (lib/tape.mjs, Media Source), so one song runs
// into the next with nothing between; else file by file, swapped at the cut
// just before a song's last hit. When the next isn't made yet, the last hook
// plays again from its bar line until it is. A stream that fails or stalls,
// goes over to files from where it was ('orbit-beats-radio' = 'files' on this
// phone keeps it that way). Stopped by the phone, not you (another app's sound,
// a call, Siri), it comes back by itself, and ▶ (here or on the lock screen)
// always brings it back: a stream that can't go on is opened again.
// Around the music, nothing in its way: each song's own cover (lib/cover.mjs),
// crossfaded in, its bars and a breath of the cover on the song's beat (CSS
// set to the tempo, lined up with the player's time, no listening to the
// sound), the card tinted with its colour, the lock screen showing the same
// cover; 最近播放, and 睡眠定時 (lib/listen.mjs).
// Any song on the app's own band plays here, not only the station's: one made,
// kept or remixed is asked for by its recipe (playSpec) and starts in a moment
// on its first bars, and what the queue has next follows it with no gap (follow).

import { toast } from './ui.mjs';
import { stationFilter, stationId, stationName } from './stations.mjs';
import { MOODS, RADIO_SR, askOf, isOld, radioId, radioPick, radioQueue, songOf, specKey, stationStyles, stretchOf, trackSpec, versionOf } from './radio.mjs';
import { heardKey, heardHas, heardHasNow, heardHead, heardItem, keepHeard } from './heard.mjs';
import { pickHere } from './sampleload.mjs';
import { FRAME, CODECS, bytesOf, endAt, frameAt, tapeInit, tapeSegment, tapeFragment, tapeFeed, wavPcm, pickStream, timescaleOf, audioData, holdsAtOpening } from './tape.mjs';
import { STYLE_NAMES, name } from './names.mjs';
import { W } from './lang.mjs';
import { coverSvg, coverUrl, coverPalette } from './cover.mjs';
import { coverSpec } from './player.mjs';
import { RECENT_KEY, recentAdd, recentEntry, recentParse, LISTEN_DONE, LISTEN_SKIP, SKIP_WITHIN } from './listen.mjs';

const moodOf = m => (MOODS[m] ? stationName(m) : '');
// 16-bit samples (`ch` sides, interleaved) as a WAV file.
function wavFile(pcm, sr, ch = 2) {
  const b = new Uint8Array(44);
  const v = new DataView(b.buffer);
  const n = pcm.byteLength;
  const str = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n, true);
  return new Blob([b, pcm], { type: 'audio/wav' });
}
// A half second of silence: played on the first tap, it lets the page start the music once it's made (iOS's rule).
const hush = () => URL.createObjectURL(wavFile(new Int16Array(8000), 16000, 1));

// 最近播放 as this phone has it, newest first.
function recentKept() {
  try {
    return recentParse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

// api: { make, quick (lib/maker.mjs), quiet(), title(seed), keep(item), kept(id), session(owner), mood, setMood(m), rec(kind, data)? (the 除錯紀錄) }
export function mountRadio(panel, api) {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');
  const q = radioQueue();
  let mood = stationId(api.mood); // the station: 'all', a mood, 'style:<id>', 'tempo:<t>' or 'taste' (lib/stations.mjs)
  const exact = []; // exact songs to make first, as the queue or 最近播放 has them: { seed, mood, style, ask?, id?, title? }
  // What follows the song playing, told at every change of the queue (lib/player.mjs): its next songs, in order, and
  // after them null (the station's own songs), 'stop' (nothing), or 'wait' (still to be told, or a song with a file of its own).
  let line = [];
  let then = null;
  const aim = ({ line: l = [], then: t = null } = {}) => ((line = l), (then = t));
  const idOf = e => e.id || radioId(trackSpec(e));
  let cur = null; // the stretch playing: { id, spec, info, url, seconds, hold, title }
  let want = false; // the music asked for (play tapped, not paused)
  let silent = null;
  let fails = 0;
  // The songs played lately ({ seed, mood, style }, oldest first), the ones from before the app was opened too: the next differs.
  let last = recentKept().reverse();
  const away = () => document.visibilityState === 'hidden'; // out of sight: locked, or another app in front

  // ---- Telling the screens (lib/homeview.mjs, lib/playerview.mjs draw them) ----
  const subs = new Set();
  const emit = what => {
    for (const f of subs)
      try {
        f(what);
      } catch {}
  };

  // ---- Making ahead ----
  const own = () => pickOf(stationFilter(mood, api.taste?.()));
  // The songs laid on the tape after the one playing, in order.
  function laid() {
    if (!tape) return [];
    const marks = tape.marks.filter(m => !m.gone && (tape.cut == null || m.t < tape.cut));
    const i = marks.findLastIndex(cur ? m => m.item === cur : m => m.t <= audio.currentTime + 0.01);
    return [...new Set(marks.slice(i + 1).map(m => m.item))].filter(it => it !== cur && !it.hush);
  }
  // A song here has a part (`role`): 'asked' for by name (or its opening rushed), the queue's in its 'turn', or the station's 'own'.
  const lined = () => [...laid(), ...q.ready].filter(it => it.role === 'turn');
  // The song to make next: the queue's next one not here yet; with none left, the station's own. (null: nothing more is wanted.)
  function nextUp() {
    const e = line[lined().length];
    return e ? { e, role: 'turn' } : then ? null : { e: own(), role: 'own' };
  }
  // In its place among those waiting: one asked for first (after its own opening), the others behind.
  const put = it => (it.role === 'asked' ? q.ready.splice(q.ready[0]?.quick && q.ready[0].id === it.id ? 1 : 0, 0, it) : q.ready.push(it));
  // What the maker (or the phone's own store) gave for an entry, as it's played: under the entry's name and id when it has them.
  function itemOf(v, e, more = {}) {
    const item = { ...v, id: e.id || v.id, spec: trackSpec(e), title: e.title || api.title(e.seed), own: e.own, url: v.url || null, ...more };
    // (Files: the next one's file made now, long before it's needed; the stream: its samples.)
    if (item.wav && taped) item.pcm = wavPcm(item.wav);
    else if (item.wav) (item.blob = new Blob([item.wav], { type: 'audio/wav' })), delete item.wav;
    if (!taped) urlOf(item);
    loopIn(item);
    return dress(item);
  }
  // One section of a song held on repeat (loop): { id, from, to } in seconds of the song.
  let held = null;
  // (As a stretch of the song has it: an opening is made from a bar of its own, and may not reach the section's end.)
  function loopIn(it) {
    const from = it.from || 0;
    it.loop = held?.id === it.id && (!it.quick || held.to <= from + it.length + 0.01) ? { from: Math.max(0, held.from - from), to: held.to - from } : null;
  }
  // A song already here, for another turn (one on repeat, a short list going round): the same sound, nothing made again.
  function twinOf(e) {
    const it = [cur, ...laid(), ...q.ready].find(x => (x?.pcm || x?.blob) && !x.quick && x.id === idOf(e));
    return it ? dress({ ...it, role: 'turn', begun: false, start: 0, loop: null, url: null, art: null, artShown: false, kept: true }) : null;
  }
  // (Not one waiting on the phone either: it may well play next.)
  const pickOf = f => pickHere(() => radioPick(f.mood, [...Object.values(nexts), ...last], undefined, f.styles || f.bpm ? f : null));
  // Two ahead of the one playing (on the tape, one already laid down counts); one more as soon as one is used.
  // (Out of sight, one: a song is about 20 MB waiting, and the phone closes the heaviest page it can when the
  // app in front wants memory. The next is still made a couple of minutes before it's due.)
  // (A tap's song starting: the next one's instruments, read and handed to the maker, wait a moment,
  // so they don't hold up the first notes. Over once the music plays, or after 1.5 s at most.)
  let starting = 0;
  const tapped = () => ((starting = Date.now()), setTimeout(fill, 1600));
  const started = () => new Promise(done => (function wait() { starting && Date.now() - starting < 1500 ? setTimeout(wait, 50) : done(); })());
  function fill() {
    if (starting && Date.now() - starting < 1500) return;
    starting = 0;
    if (looking || fails >= 3) return;
    // (Before play: one, so the first tap plays at once; playing: two. A song asked for, whatever waits.)
    if (!exact.length && q.ready.length + (upcoming() ? 1 : 0) >= (want && !away() ? 2 : 1)) return;
    // (Before play, 今日精選's songs come first: they're what a tap on 首頁 most often wants.)
    if (!want && (preparing || (prepWant.length && prepared.size < 3) || keptFor(mood))) return;
    // (The same song again, here already: nothing to make.)
    const twin = !exact.length && line[lined().length] && twinOf(line[lined().length]);
    if (twin) return q.ready.push(twin), arrived();
    if (q.busy) return;
    const next = exact.length ? { e: exact.shift(), role: 'asked' } : nextUp();
    if (!next) return;
    const { e } = next;
    const gen = q.gen;
    last = [...last, trackSpec(e)].slice(-24);
    q.busy = true;
    q.making = e;
    q.role = next.role;
    // (The queue's next, heard lately: as the phone kept it. The rest are made.)
    const spec = trackSpec(e);
    const key = heardKey(spec);
    const make = () => api.make.radio(spec, null, asFiles() ? 'blob' : 'wav');
    (next.role === 'turn' && heardHasNow(key) ? heardItem(key, versionOf(spec.seed)).then(v => (v ? { ...v, kept: true } : make())) : make())
      .then(v => {
        const role = q.role;
        const id = e.id || v.id;
        q.busy = false;
        fails = 0;
        // (Out of sight: the worker lets go of the instruments it made it with, till the next.)
        if (away()) api.make.letGo?.();
        // (A song skipped during its opening: not played after all.)
        if (skipped && id === skipped) return (skipped = null), arrived();
        // (The queue or the station may have changed while it was made: only what's still due goes in line.)
        // (Nor one whose very end is what was asked for, and is playing.)
        const due = role === 'turn' ? Boolean(line[lined().length]) && idOf(line[lined().length]) === id : gen === q.gen && (role === 'asked' ? !(opening?.id === id && opening.ends) : !line.length && !then);
        if (due) {
          const item = itemOf(v, e, { role });
          // (Its opening already playing, made first: the song comes in after it, where the opening ends.)
          if (role === 'asked') (item.start = opening?.id === id ? opening.end : goal?.id === id ? goal.at : 0), (opening = null);
          put(item);
        }
        arrived();
      })
      .catch(e => {
        // (Dropped for a song tapped: not a failure; what's made next is already asked for.)
        if (e?.message === 'cancelled') return;
        q.busy = false;
        fails++;
        paintNext();
        if (fails < 3) setTimeout(fill, 400);
        else if (want && !cur) toast(W('音樂做不出來，再按一次播放試試', "Couldn't make the music: tap play again"), { tone: 'bad' });
      });
  }
  // A song ready (made, or kept from 最近播放): on the stream, or played now when it's wanted.
  function arrived() {
    // (The song whose opening is playing, here while the opening is laid down going round again: in where
    // the opening first ends or comes round, not after the whole round already on the stream.)
    const full = tape && cur?.quick && q.ready.find(it => it.id === cur.id && !it.quick);
    const round = full ? tape.marks.findIndex(m => m.item === cur && m.t > audio.currentTime + 0.6) : -1;
    if (full && round > 0) {
      // (One of its sections held on repeat: from that section's start, where the opening comes round to.)
      if (cur.loop && full.loop) (full.start = full.loop.from), (cur.loop = { ...cur.loop, last: true });
      q.ready = [full, ...q.ready.filter(it => it !== full)];
      if (cutAt(round)) return pump(), paintNext(), fill(), prepNext();
    }
    // (Laid down going round its last hook again, for want of a song to follow: there is one now, so on to its end instead.)
    const again = tape && !q.skip && due() ? tape.marks.findIndex((m, i) => i && m.t > audio.currentTime + 0.6 && m.item === tape.marks[i - 1].item && !m.item.quick && !m.item.loop && m.item.hold && Math.abs(m.from - m.item.hold.from) < 0.01) : -1;
    if (again > 0) cutAt(again);
    if (want && tape && !cur && !q.skip) pump();
    else if (q.skip ? due() && (want || going()) : want && !cur) advance();
    else if (tape) pump();
    paintNext();
    fill();
    prepNext();
  }
  let looking = null; // a song tapped being looked for among those kept from 最近播放 (nothing else made meanwhile)
  // A song wanted now and not made yet: its opening (eight bars, made in a fraction of the time) plays first,
  // round again if need be, while the song is made; the song comes in after it (fill, item.start).
  let opening = null; // { id, end (s, in the song), ends } of the opening made for the song being made
  let goal = null; // { id, at (s) } where the song asked for starts
  // (`made`: the song is already being made; only its opening is wanted. `at`: from there in it, not from its start.)
  let rushing = 0;
  function rush(e, { made = false, at = 0 } = {}) {
    const g = q.gen;
    const mine = ++rushing;
    const done = () => rushing === mine && (rushing = 0);
    opening = null;
    goal = { id: idOf(e), at };
    // (Its last bars: they are the song's end, and nothing of it is wanted after them.)
    const song = songOf(trackSpec(e));
    if (made) idOf(q.making) === idOf(e) && (q.role = 'asked');
    else if (!song || !stretchOf(song, at).ends) exact.unshift(e);
    // (A song from before the writer has an opening only as it was made, from its first bar: a remix of it, or a place in it, waits for the whole song.)
    if (!song && (at || askOf(trackSpec(e)))) return void done();
    const m = api.quick || api.make;
    if (api.quick?.busy()) api.quick.restart();
    m.radioStart?.(trackSpec(e), asFiles() ? 'blob' : 'wav', at)
      .finally(done)
      .then(v => {
        // (Its worker let go of the opening's instruments a while after: a fresh one waits for the next tap.)
        // (Not while the song itself is still being made: a worker starting then, its code read, took the phone's time
        // from the making, a few seconds into the song, Jay 12-28. Once it's in, or 30 s on at most.)
        if (api.quick) {
          const by = Date.now() + 30_000;
          const later = () => (opening && Date.now() < by ? setTimeout(later, 2000) : api.quick.reset?.());
          setTimeout(later, 5000);
        }
        if (g !== q.gen) return;
        const id = e.id || v.id;
        // (The song itself made first after all: no opening before it.)
        if ((cur?.id === id && !cur.quick) || q.ready.some(it => it.id === id && !it.quick)) return;
        opening = { id, end: (v.from || 0) + v.length, ends: v.ends };
        q.ready.unshift(itemOf(v, e, { role: 'asked' }));
        arrived();
      })
      .catch(() => {});
  }
  // Songs made before they're asked for (今日精選's first ones): a tap on one plays at once.
  // Made only while nothing else is being made and the radio isn't playing; a few at most.
  const prepared = new Map(); // specKey -> item
  const prepKey = e => specKey(trackSpec(e));
  let preparing = false;
  const prepWant = [];
  function prep(list, first = false) {
    for (const e of list) if (!prepared.has(prepKey(e)) && !prepWant.some(x => prepKey(x) === prepKey(e))) prepWant[first ? 'unshift' : 'push'](e);
    prepWant.splice(3);
    prepNext();
  }
  function prepNext() {
    if (preparing || q.busy) return;
    if (want || !prepWant.length || prepared.size >= 3) return nextAhead();
    const e = prepWant.shift();
    const mine = (preparing = {});
    // (Kept on the phone from an earlier opening: played from there, nothing made.)
    heardHas(heardKey(trackSpec(e)))
      .then(has => (has || preparing !== mine ? null : api.make.radio(trackSpec(e), null)))
      .then(v => {
        if (!v) return;
        const pcm = wavPcm(v.wav);
        const item = itemOf(v, e);
        prepared.set(prepKey(e), item);
        // (Once kept on the phone, let go here: a tap plays it from there just as soon, the memory freed.)
        keepHeard(heardKey(item.spec), item, pcm, RADIO_SR, versionOf(e.seed), 'ready').then(ok => ok && prepared.get(prepKey(e)) === item && (prepared.delete(prepKey(e)), drop(item)));
      })
      .catch(() => {})
      .finally(() => preparing === mine && ((preparing = false), setTimeout(() => (prepWant.length ? prepNext() : fill()), 300)));
  }
  // The next song of 隨機電台 and 為你電台, made when nothing else is (nothing playing, or the songs
  // ahead all made) and kept on the phone (lib/heard.mjs): a tap on either, even the app's first, plays
  // from there at once. Once heard, another is made.
  // localStorage 'orbit-beats-next': { station: { seed, mood, style } }.
  const HOME = ['all', 'taste'];
  let nexts = {};
  try {
    nexts = JSON.parse(localStorage.getItem('orbit-beats-next')) || {};
  } catch {}
  // (One made before 2026-12's songs: never what a station starts with now.)
  for (const [id, e] of Object.entries(nexts)) if (isOld(e?.seed)) delete nexts[id];
  const saveNexts = () => {
    try {
      localStorage.setItem('orbit-beats-next', JSON.stringify(nexts));
    } catch {}
  };
  // (An opening kept under 'o:…', from before 11-03 when 首頁 had every row's openings made ahead, still plays at once.)
  const okey = e => `o:${heardKey(e)}`;
  const keptFor = id => (nexts[id] && (heardHasNow(heardKey(nexts[id])) || heardHasNow(okey(nexts[id]))) ? nexts[id] : null);
  heardHas('').then(prepNext);
  function nextAhead() {
    // (Not till what's kept is known.)
    if (heardHasNow('') === null) return;
    const id = HOME.find(i => !keptFor(i));
    if (!id) return;
    if (preparing || q.busy || looking || starting || document.visibilityState === 'hidden') return;
    if (want && q.ready.length + (upcoming() ? 1 : 0) < 2) return;
    const f = stationFilter(id, api.taste?.());
    const s = pickOf(f);
    const mine = (preparing = {});
    api.make
      .radio(s, null)
      .then(v => {
        const e = { seed: s.seed, mood: s.mood || 'all', style: v.info.style };
        return keepHeard(heardKey(e), v, wavPcm(v.wav), RADIO_SR, versionOf(e.seed), 'ready').then(() => heardHasNow(heardKey(e)) && ((nexts[id] = e), saveNexts()));
      })
      .catch(() => {})
      .finally(() => preparing === mine && ((preparing = false), setTimeout(prepNext, 300)));
  }
  const urlOf = it => (it.url ||= URL.createObjectURL(it.blob || (it.wav ? new Blob([it.wav], { type: 'audio/wav' }) : wavFile(it.pcm, SR))));
  const drop = it => it && !it.hush && it !== cur && !tape?.marks.some(m => m.item === it) && !q.ready.includes(it) && (it.url && URL.revokeObjectURL(it.url), (it.url = null), (it.blob = null), (it.pcm = null), (it.wav = null));
  // The next song, now (or as soon as it's made).
  function advance() {
    const item = q.ready.shift();
    if (!item) {
      q.skip = true;
      return paintNext();
    }
    q.skip = false;
    if (tape) {
      cutTo(item, Math.round((item.start || 0) * SR));
      return fill();
    }
    // (Files: main's swap, step for step: nothing more between one song and the next.)
    const was = cur;
    cur = item;
    audio.loop = false;
    audio.src = item.url || urlOf(item);
    // (A song after its own opening: from where the opening ended.)
    if (item.start) audio.addEventListener('loadedmetadata', () => (audio.currentTime = item.start), { once: true });
    if (want) audio.play().catch(() => retry());
    if (was) setTimeout(() => drop(was), 4000);
    paint();
    api.session(session());
    fill();
  }
  // A play() refused (iOS between songs, a stretch the phone couldn't read): the next one, once.
  let retried = 0;
  function retry() {
    if (!want || retried++ > 2) return paint();
    setTimeout(() => (q.ready.length && !tape ? advance() : audio.play().catch(() => paint())), 300);
  }

  // ---- The tape: every song on one stream, no gap between them (lib/tape.mjs) ----
  // { ms, sb, time (samples laid down), number, seq, marks: [{ t (s), item, from (s) }], cut (s, a ⏭ to make) }
  let tape = null;
  const AHEAD = 20; // seconds laid down ahead of the one playing (V21: 12 was enough on a computer; a phone's page can pause longer)
  const AHEAD_OFF = 90; // off the screen, where the phone runs the page only now and then: more
  const CHUNK = 20; // FLAC frames an append (2.6 s); as many samples a time to the encoder
  const SR = RADIO_SR;
  // The stream: FLAC as it is, or AAC / Opus packed on the phone (WebCodecs).
  // Times on it: `time`, `bases` (where it was cut, its frames running on from each) in its clock (ts a second), `inTime` in samples.
  function openTape(choice, warm = false) {
    const MS = globalThis.ManagedMediaSource || globalThis.MediaSource;
    const ms = new MS();
    const c = choice.codec;
    const t = { ms, sb: null, codec: c, type: CODECS.find(x => x.codec === c).type, ts: timescaleOf(c, SR), fr: c === 'flac' ? FRAME : c === 'aac' ? 1024 : 960, bases: [0], time: 0, inTime: 0, number: 0, seq: 1, marks: [], cut: null, feed: tapeFeed(SR), stuck: 0, last: -1, inited: false, enc: null, pending: [], desc: null, config: choice.config };
    if (c !== 'flac') {
      t.enc = new AudioEncoder({
        output: (chunk, meta) => {
          if (tape !== t) return;
          if (meta?.decoderConfig?.description && !t.desc) t.desc = meta.decoderConfig.description;
          if (t.warming) return;
          let data = new Uint8Array(chunk.byteLength);
          chunk.copyTo(data);
          // (AAC in ADTS after all: its header off, the frame as MP4 holds it.)
          if (c === 'aac' && data[0] === 0xff && (data[1] & 0xf6) === 0xf0) data = data.subarray(data[1] & 1 ? 7 : 9);
          const dur = chunk.duration ? Math.round((chunk.duration * t.ts) / 1e6) : t.fr;
          t.fr = dur || t.fr;
          t.pending.push({ data, dur: t.fr });
          pump();
        },
        error: e => tape === t && toFiles(`encoder: ${e?.message || e}`)
      });
      t.enc.configure(t.config);
      // (Opened ahead of the first tap: a moment of silence through the encoder for what the stream is,
      // so the music's first notes go straight on; the silence itself let go.)
      if (warm) {
        t.warming = true;
        t.enc.encode(audioData(new Int16Array(2 * 2048), SR, 0));
        t.enc.flush().then(
          () => {
            if (tape !== t || !t.warming) return;
            t.warming = false;
            t.enc.reset();
            t.enc.configure(t.config);
            pump();
          },
          () => tape === t && t.warming && ((t.warming = false), pump())
        );
      }
    }
    // (iOS's Managed Media Source plays only with AirPlay off for it.)
    audio.disableRemotePlayback = true;
    ms.addEventListener('sourceopen', () => {
      try {
        t.sb = ms.addSourceBuffer(t.type);
        t.sb.mode = 'segments';
        t.sb.addEventListener('updateend', pump);
        // (Why, for 'orbit-beats-radio-path': which append, the encoder's description, the player's error.)
        t.sb.addEventListener('error', () => {
          const d = bytesOf(t.desc);
          toFiles(`append (${t.stage}${d ? `, description ${[...d.subarray(0, 12)].map(x => x.toString(16).padStart(2, '0')).join('')} ${d.length} B` : ''}${audio.error ? `, error ${audio.error.code} ${audio.error.message || ''}` : ''})`);
        });
        pump();
      } catch (e) {
        toFiles(`open: ${e?.name || e}`);
      }
    }, { once: true });
    ms.addEventListener?.('startstreaming', pump);
    audio.loop = false;
    audio.src = URL.createObjectURL(ms);
    return t;
  }
  const ahead = () => {
    const b = tape?.sb?.buffered;
    return b && b.length ? b.end(b.length - 1) - audio.currentTime : 0;
  };
  // More of the stream, a little at a time, when it runs under AHEAD seconds; what's played, let go.
  function pump() {
    const t = tape;
    if (!t?.sb || t.sb.updating || t.ms.readyState !== 'open') return;
    try {
      if (t.cut != null) {
        // (⏭: what was laid down past here goes; the next song from here, the encoder started afresh.)
        const at = t.cut;
        t.cut = null;
        t.time = Math.round(at * t.ts);
        t.bases = [...t.bases.filter(b => b < t.time), t.time];
        t.inTime = Math.round(at * SR);
        t.marks = t.marks.filter(m => m.t < at);
        if (t.enc) t.enc.reset(), t.enc.configure(t.config), (t.pending = []), (t.warming = false);
        return t.sb.remove(at, Infinity);
      }
      // (What the stream is, first: for AAC and Opus, once the encoder has said.)
      if (!t.inited) {
        if (t.enc && !t.desc && !t.pending.length) return feedEncoder(t);
        t.inited = true;
        t.stage = 'init';
        return t.sb.appendBuffer(tapeInit(SR, { codec: t.codec, description: t.desc }));
      }
      const b = t.sb.buffered;
      // (The phone let go of music laid down ahead, which can't be laid down again: the songs file by file.)
      if (t.time > 0 && b.length && b.end(b.length - 1) < t.time / t.ts - 1) return toFiles('evicted');
      if (b.length && audio.currentTime - b.start(0) > 30) return t.sb.remove(0, audio.currentTime - 10);
      if (t.enc && t.pending.length) {
        const frames = t.pending;
        t.pending = [];
        t.stage = `fragment ${t.seq}`;
        t.sb.appendBuffer(tapeFragment(frames, { time: t.time, seq: t.seq++ }));
        t.time += frames.reduce((a, f) => a + f.dur, 0);
        return;
      }
      // (Managed Media Source says when it's a good time; under 5 s left, it's always one.)
      if (ahead() > (document.visibilityState === 'hidden' ? AHEAD_OFF : AHEAD) || (t.ms.streaming === false && ahead() > 5)) return;
      if (heldAtOpening(t)) return;
      if (t.enc) return feedEncoder(t);
      const n = CHUNK * FRAME;
      const marks = take(t, n);
      if (!marks) return;
      t.stage = `fragment ${t.seq}`;
      t.sb.appendBuffer(tapeSegment(marks.pcm, 0, CHUNK, { sr: SR, time: t.time, number: t.number, seq: t.seq++ }));
      t.time += n;
      t.number += CHUNK;
    } catch (e) {
      // (Full: what's played goes first; anything else, the songs one file at a time.)
      if (e?.name === 'QuotaExceededError' && audio.currentTime > 4) t.sb.remove(0, audio.currentTime - 2);
      else toFiles(e?.name || 'append');
    }
  }
  // The next n samples off the songs, their marks kept. -> { pcm } | null
  function take(t, n) {
    if (!t.feed.item && !q.ready.length) return null;
    // (The stream opened ahead of the first tap: nothing on it until the music's asked for.)
    if (!want && !t.marks.length) return null;
    const { pcm, marks } = t.feed.take(n, () => Boolean(due()) || over(), () => (due() ? q.ready.shift() : over() ? SILENT : null));
    for (const m of marks) t.marks.push({ t: (t.inTime + m.at) / SR, item: m.item, from: m.from / SR });
    t.inTime += n;
    // (The next song made a while after the join, not at it: its making and its arrival (the file
    // read into samples, its covers) at the very moment the stream crossed over left a gap there,
    // one heard once and never again on going back, Jay 11-29.)
    if (marks.length) setTimeout(fill, 10_000);
    return { pcm };
  }
  // (A tapped song's opening playing while the song itself is made: nothing laid past the opening's end until it's
  // OPENING_HOLD s off, so the song mostly comes in right there with nothing laid to take off again. Taking music laid ahead
  // off the stream (SourceBuffer.remove) made an iPhone stutter, a few seconds into nearly every song: the song came
  // in some 6 s after the tap, and the opening's round again, already laid 20 s ahead, went then. Jay 12-28: "okay to
  // the 7th second and it will lag a bit".)
  function heldAtOpening(t) {
    const op = opener();
    if (!op || !op.length || opening?.id !== op.id || q.ready.some(it => it.id === op.id && !it.quick) || document.visibilityState === 'hidden') return false;
    const m = t.marks.find(x => x.item === op);
    if (!m) return false;
    const end = m.t + Math.max(0, op.length - m.from);
    return holdsAtOpening({ end, laidTo: t.inTime / SR, step: (CHUNK * FRAME) / SR, now: audio.currentTime });
  }
  // The song waiting that may play next. (An opening goes only into its own song, never on to the one after while that's made.)
  const opener = () => { const on = tape ? tape.feed.item : cur; return on?.quick && !on.ends ? on : null; };
  // (Nor does anything else come in before a song asked for and on its way.)
  const awaited = () => q.skip && Boolean(exact.length || looking || rushing || (q.busy && q.role === 'asked'));
  function due() {
    const it = q.ready[0];
    return it && (it.role === 'asked' || !awaited()) && (opener()?.id ?? it.id) === it.id ? it : null;
  }
  // The queue has played out, or its next song plays from a file of its own: nothing follows this one here.
  const over = () => Boolean(then) && !opener() && !q.skip && !exact.length && !(q.busy && q.role === 'asked') && !q.ready.length && lined().length >= line.length;
  // AAC / Opus: the next samples to the encoder (its frames come back to pump), never more than a few seconds ahead of what's out.
  function feedEncoder(t) {
    if (t.warming || t.enc.state !== 'configured' || t.enc.encodeQueueSize > 1 || t.inTime / SR - t.time / t.ts > 6) return;
    const at = t.inTime;
    // (The first stretch a fifth as long: out of the encoder and playing that much sooner.)
    const got = take(t, (t.time === t.bases.at(-1) && t.inTime / SR - t.time / t.ts < 1 ? CHUNK / 4 : CHUNK) * FRAME);
    if (got) t.enc.encode(audioData(got.pcm, SR, at));
  }
  // The stretch playing: which song and where in it. -> { item, at (s) } | null
  function onTape() {
    const now = audio.currentTime;
    let m = null;
    for (const x of tape.marks) if (x.t <= now + 0.01) m = x;
    return m && { item: m.item, at: m.from + (now - m.t), gone: m.gone };
  }
  // The song laid down after the one playing, not yet heard.
  const upcoming = () => laid()[0] || null;
  function cutTo(item, from = 0) {
    const t = tape;
    // (At the first whole frame a quarter second on, or where the stream ends if sooner.)
    const at = (t.cut = frameAt(t.bases, (audio.currentTime + 0.25) * t.ts, t.fr, t.time) / t.ts);
    // (What plays there, crossfaded out under the song cut to: never a click, never two at full.)
    let m = null;
    for (const x of t.marks) if (x.t <= at + 1e-6) m = x;
    const away = m?.item?.pcm ? { item: m.item, at: Math.round((m.from + (at - m.t)) * SR) } : null;
    // (Another song begun on the stream just before this cut, or about to: the queue's next as you tap, the first of two quick
    // taps. It is never the song playing.)
    for (const x of t.marks) if (x.t < at && x.item !== cur) x.gone = true;
    t.feed.cut(item, from, !audio.paused && away && away.at < m.item.pcm.length / 2 ? away : null);
    // (Paused: ▶ goes on from here, not after a last moment of what was.)
    if (audio.paused && t.marks.length) audio.currentTime = at;
    pump();
    return at;
  }
  // The song playing laid again from a moment on, to the sample: what was laid down after that no longer holds.
  function relay() {
    const t = tape;
    if (!t || !cur?.pcm) return;
    const at = frameAt(t.bases, (audio.currentTime + 0.25) * t.ts, t.fr, t.time) / t.ts;
    const m = t.marks.findLast(x => x.t <= at + 1e-6);
    if (m?.item !== cur) return;
    t.cut = at;
    t.feed.cut(cur, Math.round((m.from + (at - m.t)) * SR));
    pump();
  }
  // What's laid down from mark `i` on taken off again: there, to the sample, comes what's next now. -> done? (Not at one about to begin.)
  function cutAt(i) {
    const e = i > 0 && endAt(tape, i, audio.currentTime);
    if (!e) return false;
    tape.cut = e.at;
    tape.feed.cut(e.item, Math.round(e.from * SR));
    return true;
  }
  // A song laid down that's no longer due (its place in the queue changed).
  const takeOff = it => cutAt(tape.marks.findIndex(m => m.item === it && m.t > audio.currentTime));
  // The songs laid down after `it` (null: after the one playing) and not heard yet, back in line: what's cut to comes before them.
  function requeue(it = null) {
    const l = laid();
    q.ready.unshift(...l.slice(l.indexOf(it) + 1).filter(x => !q.ready.includes(x)));
  }
  // The song playing, from `sec` on (a drag on the bar, a tap on one of its sections, the lock screen's slider). On the
  // tape, what was laid down after here goes and the song is laid down again from there.
  let jump = null; // { at (s in the song), t (on the tape, when it lands; Infinity: once that place is made) }: shown until it lands
  function seek(sec) {
    if (!cur) return;
    // (Out of the section on repeat: that's over.)
    if (held && (sec < held.from - 0.01 || sec >= held.to)) loopOff();
    // (Only its opening is here: the whole song if it has been made since, else anywhere in it, from a few bars made at once.)
    const whole = cur.quick && [...laid(), ...q.ready].find(it => it.id === cur.id && !it.quick);
    const from = cur.from || 0;
    const end = cur.quick ? cur.length : cur.seconds;
    if (whole) {
      whole.start = Math.max(0, Math.min(sec, whole.seconds - 0.5));
      requeue(whole);
      q.ready = q.ready.filter(it => it !== whole);
      if (tape) (q.skip = false), (jump = { at: whole.start, t: cutTo(whole, Math.round(whole.start * SR)) });
      else q.ready.unshift(whole), advance();
      fill();
      return void (paintTime(), claim());
    }
    if (cur.quick && !isOld(cur.spec.seed) && (sec < from || sec > from + end - 0.5)) return hop(sec);
    const s = Math.max(0, Math.min(sec - from, end - 0.5));
    if (!tape) {
      // (Its file still opening: from there once it has, advance.)
      cur.start = s;
      audio.currentTime = s;
      return void (paintTime(), claim());
    }
    if (!cur.pcm) return;
    requeue();
    jump = { at: from + s, t: cutTo(cur, Math.round(s * SR)) };
    paintTime();
    claim();
  }
  // To a place in the song playing that isn't here yet: eight bars from there, made at once, and the whole song after them.
  function hop(sec) {
    const e = { ...track(cur), own: cur.own };
    const making = (q.busy && idOf(q.making) === cur.id) || exact.some(x => idOf(x) === cur.id);
    requeue();
    q.skip = true;
    hushNow();
    rush(e, { made: making, at: Math.max(0, sec) });
    jump = { at: Math.max(0, sec), t: Infinity };
    fill();
    paintNext();
  }
  // One section of the song playing on repeat ({ from, to } in seconds, from its start now), or no more (null).
  function loop(part) {
    if (!cur) return;
    if (!part) return loopOff(true);
    held = { id: cur.id, from: part.from, to: part.to };
    for (const it of [cur, ...laid(), ...q.ready]) loopIn(it);
    seek(part.from + 0.001);
    emit('state');
  }
  function loopOff(on = false) {
    if (!held) return;
    held = null;
    for (const it of [cur, ...laid(), ...q.ready]) if (it) it.loop = null;
    // (`on`: it plays on from where it is; the rounds laid down ahead go.)
    if (on) relay();
    emit('state');
  }
  // The tape stopped working (a phone that won't take it, a stall): on with the songs file by file, from where it was.
  function toFiles(why) {
    if (!tape) return;
    const t = tape;
    const here = cur ? onTape() : null;
    // (What was laid down and not heard yet goes back in line.)
    const later = laid();
    q.ready.unshift(...later.filter(it => !q.ready.includes(it)));
    if (t.feed.item && t.feed.item !== cur && !t.feed.item.hush && !q.ready.includes(t.feed.item)) q.ready.unshift(t.feed.item);
    tape = null;
    taped = false;
    audio.disableRemotePlayback = false;
    try {
      t.enc?.close();
    } catch {}
    // (The next ones' files made now, before they're needed.)
    q.ready.forEach(urlOf);
    console.warn('聽: the songs one file at a time:', why);
    note('files', `the stream stopped: ${why}`);
    audio.removeAttribute('src');
    if (!cur) return want && q.ready.length ? advance() : undefined;
    audio.src = urlOf(cur);
    const at = here?.item === cur ? here.at : 0;
    if (at > 0) audio.addEventListener('loadedmetadata', () => (audio.currentTime = Math.min(at, cur.seconds - 0.5)), { once: true });
    if (want) audio.play().catch(() => retry());
  }
  // The stream can't go on (closed, or the player broke while the phone held it): opened
  // again where it was, the songs not heard yet back in line.
  function freshTape(why) {
    const t = tape;
    const was = cur;
    if (t) {
      const later = laid();
      q.ready.unshift(...later.filter(it => !q.ready.includes(it)));
      if (t.feed.item && t.feed.item !== cur && !t.feed.item.hush && !q.ready.includes(t.feed.item)) q.ready.unshift(t.feed.item);
      // (The song it was on, from where it was.)
      const here = was?.pcm && !q.skip ? onTape() : null;
      if (here?.item === was) (was.start = Math.min(Math.max(0, here.at), was.pcm.length / 2 / SR - 0.5)), q.ready.unshift(was);
      try {
        t.enc?.close();
      } catch {}
    }
    tape = null;
    cur = null;
    if (was) setTimeout(() => drop(was), 4000);
    note('stream', `opened again: ${why}`);
    if (!taped || !openOr()) {
      q.ready.forEach(urlOf);
      if (q.ready.length) advance();
    } else {
      audio.play().catch(() => {});
      pump();
    }
    fill();
    paint();
    claim();
  }
  const broken = () => Boolean(audio.error) || (tape && tape.ms.readyState === 'closed');
  // Which way this phone plays (decided once, as the screen opens), kept for a look:
  // localStorage 'orbit-beats-radio-path' ('stream: …' or 'files: …'), shown by the 測試工具's 電台走哪條路 (testing.mjs).
  let taped = false;
  let choice = null;
  // (Decided on files: songs come as a Blob made in the worker. Until it's decided, as samples, which can go either way.)
  let decided = false;
  const asFiles = () => decided && !taped;
  function note(path, reason) {
    decided = true;
    try {
      localStorage.setItem('orbit-beats-radio-path', `${path}: ${reason}`);
    } catch {}
  }
  // ('orbit-beats-radio' on this phone: 'files', or one codec to try alone: 'flac', 'aac', 'opus'.)
  let forced = null;
  try {
    forced = globalThis.ORBIT_TEST?.flags?.radioPath || localStorage.getItem('orbit-beats-radio');
  } catch {}
  if (forced === 'files') note('files', "set to files on this phone ('orbit-beats-radio')");
  else
    pickStream(RADIO_SR, { codecs: CODECS.some(c => c.codec === forced) ? CODECS.filter(c => c.codec === forced) : CODECS })
      .then(p => {
        taped = p.path === 'stream';
        choice = p;
        note(p.path, p.reason);
        // (The stream opened now, silent, so the first tap has only the music to wait for.)
        if (taped && !tape) openOr(true);
      })
      .catch(e => note('files', `couldn't tell: ${e?.message || e}`));

  // (The stream opened, or files if it can't be: the songs made so far get their files.)
  function openOr(warm = false) {
    try {
      tape = openTape(choice, warm);
      return true;
    } catch (e) {
      taped = false;
      note('files', `couldn't open the stream: ${e?.message || e}`);
      return false;
    }
  }

  // ---- Play, pause, next, the mood ----
  function start() {
    // (Nothing made yet and the station's next song kept on the phone: that, at once.)
    const kept = !cur && !q.ready.length && !looking && !exact.length ? keptFor(mood) : null;
    if (kept) return playSpec(kept, { line, then, station: true });
    if (!cur) tapped();
    api.quiet();
    want = true;
    retried = 0;
    fails = 0;
    if (jump?.t === Infinity && !q.skip) {
      hop(jump.at);
      audio.play().catch(() => retry());
    } else if (cur && broken()) {
      if (tape) return freshTape('▶ on a broken stream');
      audio.play().catch(() => retry());
    } else if (cur) {
      audio.play().catch(e => (e?.name === 'NotAllowedError' ? paint() : tape ? freshTape(`▶: ${e?.name || e}`) : retry()));
      if (tape) pump();
    } else if (taped && (tape || openOr())) {
      // (The tap opens the stream and plays it: the music starts as soon as the first song is on it.)
      audio.play().catch(() => {});
      pump();
      openNow();
    } else {
      // (The tap starts the element on a breath of silence, looped, so the music can follow it.)
      silent ||= hush();
      audio.loop = true;
      audio.src = silent;
      audio.play().catch(() => {});
      if (q.ready.length) advance();
      else openNow();
    }
    fill();
    paint();
    claim();
  }
  // (Nothing made yet, nor being looked for: the opening of the song being made (or of a new one), at once.)
  function openNow() {
    if (cur || q.ready.length || looking || rushing || upcoming() || tape?.feed.item) return;
    if (q.busy && q.making) rush(q.making, { made: true });
    else rush(exact.shift() || own());
  }
  function pause() {
    want = false;
    audio.pause();
    paint();
    claim();
    setTimeout(prepNext, 3000);
  }
  // ⏭ on a song's opening (or a kept song's first bars) skips the song, not just its opening: the song
  // itself, made or on its way, is let go, and the next one's opening plays at once.
  // (V21, Jay 2026-11-10: "click next song, it keeps playing the current song then jumps to it". A tap on ⏭, a
  // station or a song not made yet: the song playing fades out at once (0.15 s), the screen shows the next one on
  // its way, and it comes in as soon as it's made. On the tape a moment of silence held round; file by file, the hush.)
  const SILENT = { hush: true, id: 'hush', pcm: new Int16Array(RADIO_SR), hold: { from: 0, to: 0.5 }, seconds: 0 };
  function hushNow() {
    if (!want) return;
    if (tape) return void (tape.feed.item && !tape.feed.item.hush && cutTo(SILENT));
    if (!cur) return;
    const was = cur;
    cur = null;
    audio.loop = true;
    audio.src = silent ||= hush();
    audio.play().catch(() => {});
    setTimeout(() => drop(was), 4000);
    paint();
  }
  // What the queue has next changed: the songs waiting or laid down for it that are no longer due go, the rest stay.
  // (The k-th off the line is the queue's k-th; with songs lined up, or nothing to follow, none of the station's own.)
  function fitting(list) {
    let k = 0;
    return list.filter(it => it.role === 'asked' || (it.role === 'turn' ? line[k] && idOf(line[k]) === it.id && (k++, true) : !line.length && !then));
  }
  function follow(next) {
    aim(next);
    const down = laid();
    const ok = fitting([...down, ...q.ready]);
    const i = down.findIndex(it => !ok.includes(it));
    const off = i >= 0 && takeOff(down[i]);
    // (Too near its start to take off: it plays, and what's due comes after it.)
    if (i >= 0 && !off) for (const it of down.slice(i)) it.role = 'own';
    const stays = off ? down.slice(0, i) : down;
    for (const it of [...down, ...q.ready]) if (!ok.includes(it) && !stays.includes(it)) setTimeout(() => (drop(it), unart(it)), 1000);
    q.ready = ok.filter(it => !stays.includes(it));
    if (off) pump();
    // (As one song runs into the next, nothing is made for a while: making one held up the join, Jay 11-29.)
    if (Date.now() - joined < 1000) setTimeout(fill, 10_000);
    else fill();
    paintNext();
  }
  let joined = 0; // when the last song came in on the stream
  let skipped = null; // the id of a song skipped while it was still being made
  let heardOut = null; // the id of the last song whose outcome (heard through, or skipped) was told
  // (`left`: the song was left for one from a file of its own, not skipped.)
  function skip(left = false) {
    if (want || !cur) return want ? onward(left) : start();
    // (Paused: on with the next one, playing.)
    api.quiet();
    want = true;
    retried = 0;
    fails = 0;
    if (broken()) return start();
    onward(left);
    if (audio.paused) audio.play().catch(() => retry());
    paint();
    claim();
  }
  function onward(left = false) {
    // (Skipped early: a little against its groove, once a song; api.heard, lib/listen.mjs.)
    if (!left && cur?.info?.style && heardOut !== cur.id && songTime() < SKIP_WITHIN) (heardOut = cur.id), api.heard?.(cur.info.style, LISTEN_SKIP);
    const id = cur?.id;
    const other = it => it && it.id !== id;
    // (Out of the queue first: drop() keeps what's still in it, so the skipped song's
    // whole made copy, waiting there, was never let go, its sound held for good.)
    const gone = q.ready.filter(it => !other(it));
    q.ready = q.ready.filter(other);
    for (const it of gone) drop(it), unart(it);
    // (Being made still: let go when it comes. Still to be made: not made.)
    if (q.busy && idOf(q.making) === id) skipped = id;
    exact.splice(0, exact.length, ...exact.filter(e => idOf(e) !== id));
    looking = null;
    const n = laid().find(other);
    // (The one laid down next: from now.)
    if (n) return requeue(n), cutTo(n);
    if (q.ready.length) return advance();
    q.skip = true;
    hushNow();
    // (Nothing made to go to: the next song's opening, made in a moment, plays while the song is made.
    // What's being made is that song, unless it's this one: then it's dropped and another one is made.)
    if (cur?.quick && q.busy && idOf(q.making) === cur.id && api.make.restart?.()) q.busy = false;
    // (The queue's, no longer due: let go too.)
    if (q.busy && q.role === 'turn' && api.make.restart?.()) q.busy = false;
    exact.length = 0;
    opening = null;
    if (q.busy && q.making && q.role !== 'turn') rush(q.making, { made: true });
    else rush(own());
    paintNext();
    fill();
  }
  // A station (lib/stations.mjs): its songs from the next one on (starts the music if it isn't playing).
  function pick(id, next) {
    id = stationId(id);
    // (Already on the station: nothing to do, or its song goes on (null). A song picked from 首頁 playing, paused or on
    // its way: the station's own songs from now, as if it were another station.)
    if (id === mood && picked == null && (cur || want)) {
      if (want) return false;
      follow(next);
      start();
      return null;
    }
    aim(next);
    loopOff();
    skipped = null;
    picked = null;
    mood = id;
    // (Said at once: its first song is a moment away.)
    if (want) toast(stationName(id), { ms: 1400 });
    api.setMood(id);
    emit('station');
    tapped();
    // (Its next song kept on the phone: played from there, at once.)
    const kept = keptFor(id);
    if (kept) return playSpec(kept, { ...next, station: true }), true;
    // What was made for the old mood goes; the next one is this mood's, and plays as soon as it's made.
    const old = q.ready;
    q.ready = [];
    for (const it of old) drop(it), unart(it);
    q.gen++;
    exact.length = 0;
    looking = null;
    q.skip = going();
    // (This station's first song: what was being made for the old one dropped, and its opening first.)
    if ((q.busy || preparing) && api.make.restart?.()) (q.busy = false), (preparing = false);
    rush(own());
    comeIn();
    paintNext();
    return true;
  }
  // Something is on the stream already (playing, paused or the hush): what's asked for cuts in, not after it.
  const going = () => Boolean(cur || tape?.feed.item);
  // Over to the song asked for: at once if it's here (`ready`), else as soon as its first bars are.
  function comeIn(ready = null) {
    const paused = !want;
    if (going()) {
      want = true;
      if (ready) advance();
      else hushNow();
    }
    if (paused) start();
    else if (ready && q.ready.includes(ready)) advance();
    else fill();
  }
  // One exact song ({ seed, mood, style, ask?, id?, title? }), from `at` seconds in it: as it is here already, else as it
  // was kept (最近播放), else its first bars at once while the whole is made. `line`, `then`: what follows it (follow).
  // `part`: { from, to } (s) one of its sections, held on repeat from its start. `station`: it's the station's own first
  // song, not one asked for by name.
  let picked = null; // the seed of the song last asked for by name (a tap on 首頁, 最近播放, one of your own)
  function playSpec(e, { at = 0, part = null, line: l = [], then: t = null, station = false } = {}) {
    tapped();
    skipped = null;
    picked = station ? null : e.seed;
    aim({ line: l, then: t });
    const id = idOf(e);
    if (held && held.id !== id) loopOff();
    if (part) (held = { id, from: part.from, to: part.to }), (at = part.from);
    exact.length = 0;
    // (It's the one playing: on from there.)
    if (cur?.id === id && !q.skip && (cur.pcm || !tape)) {
      looking = null;
      follow({ line: l, then: t });
      if (part) loop(part);
      else seek(at);
      if (!want) start();
      return;
    }
    goal = { id, at };
    // (Made ahead, or already laid down: from there; what's still to come after it stays.)
    const waiting = [...laid(), ...q.ready];
    const ready = waiting.find(it => it.id === id && !it.quick) || prepared.get(prepKey(e)) || null;
    prepared.delete(prepKey(e));
    if (ready) Object.assign(ready, { role: 'asked', start: at, id, title: e.title || ready.title, own: e.own }), loopIn(ready);
    for (const it of waiting) if (it !== ready && it.role !== 'turn') setTimeout(() => (drop(it), unart(it)), 1000);
    q.ready = fitting([...(ready ? [ready] : []), ...waiting.filter(it => it !== ready && it.role === 'turn')]);
    // (Heard lately: its kept sound, back in a moment, rather than made again; else made, first.
    // Known not to be kept: its opening made at once, nothing looked for.)
    const spec = trackSpec(e);
    const key = heardKey(spec);
    const full = heardHasNow(key);
    const open = !ready && !at && full === false && heardHasNow(okey(spec));
    const miss = !ready && full === false && !open;
    const mine = (looking = ready || miss ? null : {});
    // (Its opening kept: that at once, the song made while it plays, in at its fifth bar.)
    if (mine && open)
      heardItem(okey(spec), versionOf(spec.seed)).then(o => {
        if (looking !== mine) return o && URL.revokeObjectURL(o.url);
        looking = null;
        if (!o) return rush(e), fill();
        const item = itemOf(o, e, { kept: true, role: 'asked' });
        if (!taped) item.pcm = null;
        opening = { id, end: o.length };
        exact.length = 0;
        exact.push(e);
        q.ready.unshift(item);
        arrived();
      });
    else if (mine) {
      let head = null;
      heardHas(key)
        // (On the stream: its first bars at once, then the rest once unpacked, at its fifth bar.)
        .then(has => (has && taped && !at ? heardHead(key, versionOf(spec.seed), RADIO_SR).then(h => ((head = h), has)) : has))
        .then(has => {
          if (looking !== mine) return null;
          if (head) {
            opening = { id, end: head.length };
            q.ready.unshift(itemOf(head, e, { kept: true, role: 'asked' }));
            arrived();
          }
          // (Unpacked once its first bars play, not in their way.)
          return has ? (head ? started() : Promise.resolve()).then(() => heardItem(key, versionOf(spec.seed))) : null;
        })
        .then(hit => {
          if (looking !== mine) return hit && URL.revokeObjectURL(hit.url);
          looking = null;
          if (!hit) return head ? ((exact.length = 0), exact.push(e), fill()) : (rush(e, { at }), fill());
          const item = itemOf(hit, e, { kept: true, role: 'asked' });
          if (!taped) item.pcm = null;
          item.start = opening?.id === id ? opening.end : at;
          opening = null;
          put(item);
          arrived();
        });
    }
    // (Not made yet: whatever is being made ahead is dropped, so this one is made now, not after it.)
    if (!ready && (q.busy || preparing) && api.make.restart?.()) (q.busy = false), (preparing = false);
    q.gen++;
    q.skip = going();
    if (miss) rush(e, { at });
    comeIn(ready);
    paintNext();
  }

  // ---- What the screens are told ----
  function paint() {
    // (Into 最近播放 as it starts, so a song heard is there even if the app is closed during it.)
    if (cur !== heard) {
      unart(heard);
      heard = cur;
      if (jump?.t === Infinity) jump = null;
      if (cur) remember(cur), (goal = null);
      // (A station's kept next song, heard now: another made for next time.)
      if (cur && !cur.quick) for (const id of Object.keys(nexts)) if (nexts[id] && heardKey(nexts[id]) === heardKey(cur.spec)) delete nexts[id], saveNexts();
      // (Kept small for 最近播放, while the screen is on: a tap on it later plays at once.)
      if (cur?.pcm && !cur.kept && !cur.quick && document.visibilityState === 'visible') keepHeard(heardKey(cur.spec), cur, cur.pcm, RADIO_SR, versionOf(cur.spec.seed));
      if (cur?.role === 'own') picked = null;
      // (The queue's next song, in its turn: the queue moves on with it.)
      if (cur?.role === 'turn' && !cur.begun) (cur.begun = true), emit('moved');
      emit('song');
    }
    emit('state');
  }
  const paintNext = () => emit('next');
  // The queue has played out and its last hit rings away: at that song's end, not back at its start.
  const rung = here => Boolean(here?.item.hush && cur && !q.skip && tape.cut == null && tape.feed.item === SILENT && over());
  const songTime = () => {
    if (jump && (jump.t === Infinity || (tape && (audio.currentTime < jump.t - 0.005 || !tape.marks.some(m => m.t >= jump.t - 0.02))))) return jump.at;
    jump = null;
    const here = tape && onTape();
    if (rung(here)) return cur.seconds;
    return (cur?.from || 0) + (tape ? here?.at ?? 0 : audio.currentTime || 0);
  };
  function paintTime() {
    if (!cur) return;
    emit('time');
  }
  const session = () => ({
    title: cur ? cur.title : W('Orbit 電台', 'Orbit Radio'),
    artist: cur ? [cur.own ? '' : moodOf(cur.spec.mood), name(STYLE_NAMES, cur.info.style)].filter(Boolean).join(' · ') : 'Orbit Beats',
    album: cur?.own ? 'Orbit Beats' : W('Orbit 電台', 'Orbit Radio'),
    artwork: cur?.art || null,
    play: () => start(),
    pause: () => pause()
  });
  // The lock screen's card (Now Playing): its words and buttons, playing or
  // paused, where in the song. Set when the song changes or you tap, never
  // from the player's own events: a song change fires pause and play, and
  // answering those held up the next song's start.
  let placed = 0;
  function claim() {
    api.session(session());
    const ms = navigator.mediaSession;
    if (!ms) return;
    try {
      ms.playbackState = want ? 'playing' : 'paused';
    } catch {}
    // (Where in the song: a second on, once it plays.)
    clearTimeout(placed);
    placed = setTimeout(() => {
      try {
        if (cur && ms.setPositionState) ms.setPositionState({ duration: cur.seconds, position: Math.max(0, Math.min(cur.seconds, songTime())), playbackRate: 1 });
      } catch {}
    }, 1000);
  }

  // ---- Keeping it going ----
  audio.addEventListener('timeupdate', () => {
    if (tape) {
      // (On the tape: which song it is now, from where it was laid down.)
      const here = onTape();
      if (here?.gone) return pump();
      // (The hush after a tap, while the song asked for is made: nothing playing, said so. The one after the queue's
      // last song: its last hit rings away, and it waits there to be played again.)
      if (here?.item.hush) {
        if (rung(here)) {
          const after = tape.marks.slice(tape.marks.findLastIndex(m => m.item === cur) + 1).find(m => m.item.hush);
          if (then === 'wait') emit('ended');
          else if (after && audio.currentTime - after.t >= Math.min(4, cur.ring || 0)) rest();
        } else if (cur && tape.feed.item?.hush) {
          const was = cur;
          cur = null;
          paint();
          claim();
          setTimeout(() => drop(was), 4000);
        }
      } else if (here && here.item !== cur) {
        const was = cur;
        cur = here.item;
        q.skip = false;
        joined = Date.now();
        paint();
        claim();
        if (was) setTimeout(() => drop(was), 4000);
        // (The marks before this song's own, let go.)
        const i = tape.marks.findLastIndex(m => m.t <= audio.currentTime + 0.01);
        if (i > 0) tape.marks = tape.marks.slice(i);
      }
      pump();
    }
    paintTime();
    // (Heard nearly to its end: a little for its groove, once a song.)
    if (cur && !cur.quick && cur.info?.style && cur.seconds > 0 && heardOut !== cur.id && songTime() > cur.seconds * 0.85) (heardOut = cur.id), api.heard?.(cur.info.style, LISTEN_DONE);
    if (!tape && cur && !turning) {
      const left = (round()?.to ?? Infinity) - audio.currentTime;
      // (Past it already, a tap into the outro: that plays out.)
      if (left < 0.4 && left > -0.3) turning = setTimeout(turn, Math.max(0, left * 1000), cur);
    }
  });
  // File by file: a section on repeat goes round at its own end, and nothing made yet at the outro, the last hook again,
  // from its bar line. (Set to the moment: timeupdate comes four times a second.)
  let turning = 0;
  const round = () => cur?.loop || (cur?.hold && !due() && !over() ? cur.hold : null);
  function turn(was) {
    turning = 0;
    const r = !tape && cur === was && !audio.paused && round();
    if (r && audio.currentTime > r.to - 0.1) audio.currentTime = r.from;
  }
  // The queue has played out: stopped, its last song at its start again for ▶. (Only its last bars here: its start made then.)
  function rest() {
    pause();
    if (cur.quick) jump = { at: 0, t: Infinity };
    else if (tape) jump = { at: 0, t: cutTo(cur) };
    else audio.currentTime = 0;
    emit('time');
  }
  audio.addEventListener('ended', () => {
    if (!cur || audio.loop || tape) return;
    if (due()) return advance();
    if (over()) return then === 'wait' ? emit('ended') : rest();
    audio.currentTime = cur.hold ? cur.hold.from : 0;
    audio.play().catch(() => retry());
  });
  // (A stretch the phone couldn't play: on to the next; the tape: the songs file by file.)
  audio.addEventListener('error', () => {
    if (tape) return toFiles('error');
    if (cur && want && audio.src === cur.url) q.ready.length ? advance() : retry();
  });
  for (const ev of ['play', 'pause']) audio.addEventListener(ev, paint);
  // Another sound took the phone (a video in Orbit Law, another app, a call, Siri): the radio yields and
  // stays paused, as if ⏸ were tapped. It never starts itself again, on the screen or off it: only ▶ does
  // (Jay 2026-11-11: "Orbit Beats is fighting my audio… unacceptable"). A song change's own pause (a new
  // src) and a stretch the phone couldn't play (an error, handled above) are not a yield.
  let hiddenAt = 0;
  const yieldTo = why => {
    if (!want || !audio.paused) return;
    api.rec?.('beats-yielded', { why, away: hiddenAt ? Math.round((Date.now() - hiddenAt) / 1000) : null, path: taped ? 'stream' : 'files', session: navigator.audioSession?.state || null, t: Math.round(audio.currentTime) });
    pause();
  };
  audio.addEventListener('pause', () => {
    if (!want || audio.ended || audio.error) return;
    const src = audio.src;
    setTimeout(() => !starting && audio.src === src && !broken() && yieldTo('paused by the phone'), 700);
  });
  const sound = navigator.audioSession;
  sound?.addEventListener?.('statechange', () => sound.state === 'interrupted' && setTimeout(() => yieldTo('interrupted'), 0));
  // (The 測試工具's 別的聲音接手 / 聲音被打斷, testing.mjs: the phone's own pause, past ours, and the session's interruption.)
  addEventListener('orbit-beats-test', e => {
    if (!want) return;
    HTMLMediaElement.prototype.pause.call(audio);
    if (e.detail === 'interrupt') setTimeout(() => yieldTo('test: interrupted'), 0);
  });
  audio.addEventListener('playing', () => ((retried = 0), starting && ((starting = 0), fill())));
  // (Every few seconds: the stream topped up, and a stall, time not moving with music ahead, caught.)
  setInterval(() => {
    if (!tape || !want) return;
    pump();
    if (audio.paused) return (tape.stuck = 0);
    // (Music laid down but time not moving, or a song on the way that never gets onto the stream.)
    tape.stuck = (ahead() > 1 || tape.feed.item) && audio.currentTime === tape.last ? tape.stuck + 1 : 0;
    tape.last = audio.currentTime;
    if (tape.stuck >= 5) toFiles(ahead() > 1 ? 'stalled' : 'nothing came out');
  }, 1000);
  // (Off the screen: the songs made for 今日精選's taps let go, a few dozen MB, so the phone keeps the
  // page (and the music) rather than closing it to free memory; they're made again once it's back.)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') return (hiddenAt = 0), setTimeout(() => (prepNext(), fill()), 1500);
    hiddenAt = Date.now();
    for (const [k, it] of prepared) drop(it), prepWant.some(x => prepKey(x) === k) || prepWant.unshift(it.spec);
    prepWant.splice(3);
    prepared.clear();
    // (And the workers' instruments, a hundred MB and more after a while: the radio's once it's between
    // songs, the openings' at once. Handed back as the next song needs them.)
    if (!q.busy) api.make.letGo?.();
    if (!api.quick?.busy?.()) api.quick?.reset?.();
  });

  // ---- The cover, the beat, the tint ----
  // A song's covers, made as it's made (never at the swap): the card's, a thumbnail, the lock screen's PNG.
  function dress(item) {
    const o = coverSpec({ ...track(item), own: item.own });
    item.pal = coverPalette(o);
    item.cover = coverUrl(coverSvg({ ...o, text: false }));
    // (The lock screen's: a small JPEG, made long before the song plays. The
    // card's words are never held up for it: a song that starts before it's
    // ready has its card set without it, then its picture added once, the
    // words only, nothing else of the card touched.)
    toJpeg(item.cover).then(u => {
      if (!u) return;
      item.art = u;
      if (item === cur && !item.artShown) (item.artShown = true), api.meta?.(session());
    });
    return item;
  }
  async function toJpeg(src) {
    try {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      c.getContext('2d').drawImage(img, 0, 0, 512, 512);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
      return blob ? URL.createObjectURL(blob) : null;
    } catch {
      return null;
    }
  }
  // (A song's lock-screen picture let go a while after it's no longer playing.)
  const unart = it => it?.art && setTimeout(() => it !== cur && (URL.revokeObjectURL(it.art), (it.art = null)), 15000);
  // Before the music: the station's own cover, of the mood picked.
  function idleCover() {
    const seed = [...String(mood)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const styles = stationStyles(stationFilter(mood, api.taste?.()));
    const o = { seed, style: styles[seed % styles.length], mood: MOODS[mood] ? mood : 'all', key: null, bpm: 110 };
    return { id: `idle:${mood}`, pal: coverPalette(o), cover: coverUrl(coverSvg({ ...o, text: false })) };
  }
  // ---- 最近播放 ----
  // On this phone only (a convenience): the songs that played, newest first; ♡ keeps one in 歌單.
  let recent = recentKept();
  let heard = null;
  function remember(item) {
    recent = recentAdd(recent, recentEntry(item));
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    } catch {}
    paintRecent();
  }
  const thumbs = new Map();
  const thumbOf = e => {
    const k = idOf(e);
    if (!thumbs.has(k)) thumbs.set(k, coverUrl(coverSvg({ ...coverSpec({ ...e, id: k, kind: 'radio' }), text: false })));
    return thumbs.get(k);
  };
  const paintRecent = () => emit('recent');

  // A song as the queue keeps it (lib/queue.mjs): its spec, a few words, never sound.
  const keyOut = k => (k ? { tonic: k.tonic, minor: Boolean(k.minor) } : null);
  function track(it) {
    return it && { id: it.id, kind: 'radio', title: it.title, seed: it.spec.seed, mood: it.spec.mood, style: it.info.style, ask: askOf(it.spec), bpm: it.info.bpm, key: keyOut(it.info.key), seconds: it.seconds, plan: it.info.plan };
  }
  const trackOf = e => ({ id: idOf(e), kind: 'radio', title: e.title || api.title(e.seed), seed: e.seed, mood: e.mood, style: e.style, ask: e.ask || null, bpm: e.bpm, key: e.key || null, seconds: e.seconds, ...(e.own && { own: true }) });
  // (The station's own only: the queue shows its songs itself.)
  const upList = () => [...laid(), ...q.ready].filter((x, i, a) => x.role === 'own' && a.indexOf(x) === i);
  return {
    // The first song made while the screen opens, so the first tap plays at once.
    // (A moment later, so 今日精選 asks for its songs first.)
    warm: () => setTimeout(fill, 1500),
    // Songs to have ready before they're tapped ([{ seed, mood, style }]).
    prep,
    stop: () => want && pause(),
    playing: () => want && !audio.paused,
    refresh: () => emit('state'),
    start,
    pause,
    // ▶ / ❚❚ on the radio as it is.
    toggle: () => (want && !audio.paused ? pause() : start()),
    skip,
    seek,
    pick,
    playSpec,
    follow,
    loop,
    // A song's sound just as it was made (a WAV's bytes), if it's here whole: nothing made again to keep it or hand it over.
    wavOf: id => [cur, ...laid(), ...q.ready, ...prepared.values()].find(it => it?.id === id && !it.quick && it.wav)?.wav || null,
    // Is a song here whole: playing, laid down or waiting.
    has: id => [cur, ...laid(), ...q.ready].some(it => it?.id === id && !it.quick),
    station: () => mood,
    // Now: the song playing (or null), and whether the radio is asked for.
    state: () => ({ cur: track(cur), cover: cur ? cur.cover : null, want, playing: want && !audio.paused && Boolean(cur), busy: want && !cur, t: cur ? songTime() : goal?.at || 0, seconds: cur ? cur.seconds : 0, upTo: cur ? (cur.quick && isOld(cur.spec.seed) ? cur.length : cur.seconds) : 0, station: mood, picked: picked != null, opening: Boolean(cur?.quick), loop: held && held.id === cur?.id ? held : null }),
    upcoming: () => upList().map(it => ({ ...track(it), cover: it.cover })),
    // The station's own cover before any song (a hero with nothing playing).
    idle: () => idleCover(),
    recent: () => recent.map(trackOf),
    coverOf: e => thumbOf(e),
    track,
    trackOf,
    // (The sleep timer's fade: the player's own volume, which an iPhone keeps to itself.)
    volume: v => audio.volume !== v && (audio.volume = v),
    on: f => (subs.add(f), () => subs.delete(f))
  };
}
