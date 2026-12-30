// The one player over the two ways music plays here: the radio (lib/radioview.mjs,
// its own <audio>), which plays any song on the app's own band from its recipe, a
// station's or one of yours; and a song's own file (app.js's <audio>): one made of
// your pieces, a take, a kept song whose sound is here. It keeps the queue
// (lib/queue.mjs), says what is playing as one thing, and does what the buttons, the
// lock screen and a song's end ask: back, forward, loop, 插播, 稍後播放. The radio is
// told what follows (`follow`) and runs one song into the next by itself; the queue
// moves on with it ('moved').
import * as kitUI from '#kit/ui.mjs';
import * as Q from './queue.mjs';
import { coverSvg, coverUrl, coverColor } from './cover.mjs';
import { askOf, isOld } from './radio.mjs';
import { sleepClock, sleepGain, sleepLeft, sleepSet } from './listen.mjs';
import { STYLES } from '../engine.mjs';

const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const covers = new Map();
// What a track's cover is drawn from: its seed, groove, mood, key and tempo. (A song kept before 2026-12 keeps the
// cover it had in 資料庫, drawn from its id.)
export function coverSpec(t) {
  const was = !Number.isFinite(t.seed) || (t.own && t.kind === 'radio' && isOld(t.seed));
  return { seed: was ? hash(t.id) : t.seed, style: STYLES.includes(t.style) ? t.style : 'four', mood: (!was && t.mood) || 'all', key: t.key || null, bpm: t.bpm || 100 };
}
// A track's cover (the same every time).
export function coverOfTrack(t, { text = false } = {}) {
  if (!t) return '';
  const k = `${t.id}:${text}`;
  if (!covers.has(k)) {
    if (covers.size > 400) covers.clear();
    covers.set(k, coverUrl(coverSvg({ ...coverSpec(t), title: t.title || '', text })));
  }
  return covers.get(k);
}
// A track's colour, its cover's (coverColor): the player's card and the page's light.
export const colorOfTrack = t => (t ? coverColor(coverSpec(t)) : '');

// d: { radio, audio, songOf(track) -> song | null, hasSound(song) -> its own sound is here (else the radio plays it from
//      its recipe), playSong(song, at, part) -> Promise, nowSong() -> the song playing from its file | null,
//      loopSong(part | null), songLoop() -> the section of it on repeat | null, store? }
export function createPlayer(d) {
  const { radio, audio } = d;
  let q = Q.newQueue();
  try {
    q = Q.fromText(d.store?.getItem(Q.QUEUE_KEY) || '');
  } catch {}
  let active = null; // 'radio' | 'song' | null: which of the two the last play was
  // The song playing when the page last went (iOS closed it for memory in the background, Jay 11-29:
  // "coming back … it lost what I was listening to"): shown paused where it was, a tap plays on from
  // there. Never played by itself (11-11).
  let held = null; // { track, t } | null
  let handing = false;
  const subs = new Set();
  const emit = what => {
    for (const f of subs)
      try {
        f(what);
      } catch {}
  };
  let saveTimer = 0;
  const set = next => {
    q = next;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        d.store?.setItem(Q.QUEUE_KEY, Q.toText(q));
      } catch {}
    }, 400);
    emit('queue');
  };

  // A song of yours (made, kept or remixed) as the queue has it. (On the app's own band: with its recipe, so it plays from that wherever it is.)
  function songTrack(s) {
    if (!s) return null;
    const r = s.recipe?.print === 'radio' ? s.recipe.radio : null;
    const t = { id: s.id, kind: r ? 'radio' : 'song', own: true, title: s.name, style: s.info?.style || r?.style, bpm: s.info?.bpm, key: s.info?.key || null, seconds: s.info?.seconds, seed: r ? r.seed : Number.isFinite(s.recipe?.seed) ? s.recipe.seed : undefined, sub: s.info?.style ? '' : 'jam' };
    return r ? { ...t, mood: r.mood || 'all', ask: askOf(r) } : t;
  }
  // (Its name as it is now: it may have been renamed since it was lined up.)
  const named = t => { const n = t?.own && d.songOf(t)?.name; return n && n !== t.title ? { ...t, title: n } : t; };
  // Is this one the radio's to play: a song on the app's own band without a file of its own here, or one the radio has made already.
  const onRadio = t => t.kind === 'radio' && (radio.has(t.id) || !(s => s && d.hasSound(s))(d.songOf(t)));
  // What follows the song playing, for the radio: the queue's next ones it plays itself, in order, then what comes after
  // them: null (the station), 'stop' (nothing), 'wait' (a song from a file, handed to at its end, or more than these).
  function ahead(at = q) {
    const line = [];
    while (line.length < 3) {
      const r = Q.next(at, { auto: true });
      if (r.handoff) return { line, then: null };
      if (!r.item) return { line, then: 'stop' };
      if (!onRadio(r.item)) return { line, then: 'wait' };
      line.push(named(r.item));
      at = r.q;
    }
    return { line, then: 'wait' };
  }
  // (Told at every change of the queue. A song playing from its file: the next one made ahead, so it follows at once.)
  function lineUp() {
    const next = ahead();
    if (active === 'radio') radio.follow(next);
    else if (active === 'song' && next.line.length) radio.prep(next.line.slice(0, 1), true);
  }
  // What is playing, as one thing: { source, track, cover, playing, busy, t, seconds, canSeek } | null
  function state() {
    if (active === 'song' && d.nowSong()) {
      const s = d.nowSong();
      const track = named(q.now?.id === s.id ? q.now : songTrack(s));
      const seconds = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : s.info?.seconds || 0;
      return { source: 'song', track, cover: coverOfTrack(track), playing: !audio.paused, busy: false, t: audio.currentTime || 0, seconds, canSeek: true, upTo: Math.min(seconds, reach()), loop: d.songLoop?.() || null };
    }
    if (active === 'radio') {
      const r = radio.state();
      // (The one asked for, on its way, before the one still playing.)
      const track = named(q.now?.kind === 'radio' && q.now.id !== r.cur?.id ? q.now : r.cur && q.now?.id === r.cur.id ? { ...r.cur, title: q.now.title, own: q.now.own } : r.cur);
      const same = r.cur && track && r.cur.id === track.id;
      const secs = same ? r.seconds : track?.seconds || 0;
      return { source: track?.own ? 'song' : 'radio', track, cover: track?.own ? coverOfTrack(track) : same ? r.cover : track ? coverOfTrack(track) : radio.idle().cover, playing: r.playing, busy: r.busy || Boolean(track && !same), t: same || !r.cur ? Math.min(r.t, secs) : 0, seconds: secs, canSeek: Boolean(same && r.seconds && (r.upTo ?? r.seconds) > 1), upTo: same ? (r.upTo ?? r.seconds) : 0, station: r.station, want: r.want, loop: same ? r.loop : null };
    }
    if (held) return { source: held.track.kind === 'radio' && !held.track.own ? 'radio' : 'song', track: held.track, cover: coverOfTrack(held.track), playing: false, busy: false, t: held.t, seconds: held.track.seconds || 0, canSeek: false, upTo: 0, held: true };
    return null;
  }

  // Starts a track, `at` seconds in (or one of its sections on repeat, `part`: { from, to }): from its own file, or on the
  // radio from its recipe, the queue's next ones after it.
  async function start(track, at = 0, part = null) {
    held = null;
    awake();
    handing = false;
    if (onRadio(track)) {
      active = 'radio';
      d.quiet?.();
      radio.playSpec(named(track), { at, part, ...ahead() });
      emit('state');
      return true;
    }
    const song = d.songOf(track);
    if (!song) return d.toast?.(d.missing || 'Not found'), false;
    active = 'song';
    audio.loop = q.loop === 'one';
    await d.playSong(song, at, part);
    lineUp();
    return true;
  }

  // ---- What the buttons ask ----
  async function play(track, station, at = 0, part = null) {
    kitUI.usageCount?.('style', track?.style);
    // (A song played on its own, from 首頁 or 最近播放: the radio goes on after it.)
    if (station === undefined && q.station?.kind !== 'radio') station = { kind: 'radio', id: radio.station() };
    set(Q.playNow(q, track, station));
    if (!(await start(track, at, part))) forward();
  }
  // A song from a list (the batch, the library): the list goes on after it.
  const playFrom = (track, list) => play(track, Q.listStation(list, track.id));
  // (The queue changed under the song playing: what follows it is told anew.)
  const change = next => (set(next), lineUp());
  const playNext = track => (change(Q.playNext(q, track)), d.toast?.(d.words?.next));
  const playLater = track => (change(Q.playLater(q, track)), d.toast?.(d.words?.later));
  const remove = i => change(Q.remove(q, i));
  const move = (a, b) => change(Q.move(q, a, b));
  const clear = () => change(Q.clear(q));

  // A station (lib/stations.mjs): the radio, from its next song on. -> false: it's the one playing already
  function station(id) {
    awake();
    const next = Q.tuneIn(q, id);
    active = 'radio';
    handing = false;
    d.quiet?.();
    const went = radio.pick(id, ahead(next));
    // (The one it was on goes on: no other is coming.)
    set(went ? next : Q.setStation(q, next.station));
    emit('state');
    return went !== false;
  }
  // The radio, as it is (a hero's ▶ before anything played).
  function radioPlay() {
    active = 'radio';
    handing = false;
    d.quiet?.();
    if (q.station?.kind !== 'radio') set(Q.setStation(q, { kind: 'radio', id: radio.station() }));
    radio.follow(ahead());
    radio.start();
    emit('state');
  }

  function toggle() {
    if (held && !active) {
      const h = held;
      held = null;
      // (What followed it then follows it now: the rest of its list, or its station.)
      set({ ...q, now: h.track, station: q.station || { kind: 'radio', id: radio.station() } });
      return start(h.track, h.t).then(() => emit('state'));
    }
    const s = state();
    if (!s) return radioPlay();
    if (active === 'radio') {
      if (s.playing || s.want) radio.pause();
      else d.quiet?.(), radio.start();
      return emit('state');
    }
    if (audio.paused) audio.play().catch(() => d.revive?.());
    else audio.pause();
  }
  function restart() {
    const s = state();
    if (!s) return;
    if (active === 'song') {
      audio.currentTime = 0;
      if (audio.paused) audio.play().catch(() => {});
    } else if (q.now || s.track) start(q.now || s.track);
  }
  // Forward: the queue's next, else the station's (the radio's own next song). Tapped on a list's last song: the
  // radio's, another song being what was asked for (one that ends by itself there stops, unless 自動播放 is on).
  async function forward({ auto = false } = {}) {
    const r = Q.next(q, { auto });
    if (r.restart) return restart();
    if (r.handoff === 'radio' || (!r.item && !auto)) {
      const was = active;
      if (!auto) awake();
      active = 'radio';
      // (Back on the radio after a lined-up song: the next one lined up takes over too.
      // Left set, it never did: the radio played on past every song added after.)
      handing = false;
      // (Autoplay: the list ran out, so the radio is the station from here.)
      if (q.station?.kind !== 'radio') set(Q.setStation(q, { kind: 'radio', id: radio.station() }));
      radio.follow(ahead());
      // (After a song from its own file: on with the radio's next one, not back into the one it was stopped in.)
      if (was !== 'radio') d.quiet?.();
      radio.skip(was !== 'radio');
      return emit('state');
    }
    // (Nothing left: a song's end leaves it paused at its start; the radio sees to that itself.)
    if (!r.item) return void (active === 'song' && (audio.currentTime = 0));
    set(r.q);
    if (!(await start(r.item))) forward();
  }
  async function back() {
    const s = state();
    const r = Q.back(q, s?.t || 0);
    if (r.restart || !r.item) return restart();
    set(r.q);
    await start(r.item);
  }
  // How far the song can be moved to now: what the phone has of it (a kept song's
  // sound still being read: no further than that, not into silence).
  function reach() {
    const r = audio.seekable;
    let end = 0;
    try {
      for (let i = 0; i < (r?.length || 0); i++) end = Math.max(end, r.end(i));
    } catch {}
    return end;
  }
  function seek(t) {
    const s = state();
    if (s && active === 'radio') {
      if (s.canSeek) radio.seek(t);
      return emit('time');
    }
    if (active !== 'song' || !s) return;
    const max = Math.min(s.seconds || t, s.upTo) - 0.3;
    if (max <= 0) return;
    audio.currentTime = Math.max(0, Math.min(t, max));
  }
  // One section of the song playing on repeat ({ from, to } in seconds, from its start now), or no more (null).
  const loopPart = part => (active === 'radio' ? radio.loop(part) : active === 'song' ? d.loopSong?.(part) : undefined);
  const shuffle = on => (change(Q.setShuffle(q, on === undefined ? !q.shuffle : on)), q.shuffle);
  const autoplay = on => (change(Q.setAutoplay(q, on === undefined ? !q.autoplay : on)), q.autoplay);
  function cycleLoop() {
    // (The loop button leaves a section on repeat.)
    if (state()?.loop) loopPart(null);
    change(Q.cycleLoop(q));
    audio.loop = q.loop === 'one' && active === 'song';
    return q.loop;
  }

  // ---- 睡眠定時 ----
  // 15, 30 or 60 minutes, or this song's end, whatever plays: the last ten seconds fade out (the player's volume:
  // an iPhone keeps its own, so there it just stops on time), then it pauses.
  let timer = null; // { choice, until } | { choice, song, id: the song it was set on (null: the one playing next) }
  let ticking = 0;
  let last = 0; // the stop itself, set to the moment once it's near
  let sleeping = '';
  // (⏭, another song, a station: the timer is for the one playing after that.)
  const awake = () => timer?.song && (timer.id = null);
  const volume = v => (audio.volume !== v && (audio.volume = v), radio.volume(v));
  function sleep(choice) {
    clearInterval(ticking);
    clearTimeout(last);
    last = 0;
    timer = choice ? { ...sleepSet(choice), choice, id: null } : null;
    if (timer) ticking = setInterval(tick, 500);
    volume(1);
    tick();
  }
  function tick() {
    const s = timer ? state() : null;
    if (timer?.song && s?.track) {
      timer.id ??= s.track.id;
      if (s.track.id !== timer.id) return bed();
    }
    const left = sleepLeft(timer, Date.now(), s && !s.busy && s.seconds ? s.seconds - s.t : Infinity);
    if (left > 1500) clearTimeout(last), (last = 0);
    else if (!last) last = setTimeout(bed, Math.max(0, left - 60));
    if (timer && s?.playing) volume(sleepGain(left));
    const says = !timer ? '' : timer.song ? 'song' : sleepClock(left);
    if (says !== sleeping) (sleeping = says), emit('sleep');
  }
  function bed() {
    const s = state();
    if (active === 'song') audio.pause();
    else if (active === 'radio' && (s?.playing || s?.want)) radio.pause();
    sleep(null);
  }

  // ---- What the radio and the song player tell ----
  radio.on(what => {
    // (The queue's next song began, one running into the other: the queue moves on with it.)
    if (what === 'moved' && active === 'radio') {
      const r = Q.next(q, { auto: true });
      if (r.item && r.q !== q) set(r.q);
    }
    if (what === 'song') {
      handing = false;
      const r = radio.state();
      if (active === 'radio' && r.cur) {
        if (q.now?.id !== r.cur.id) {
          // (Autoplay: the list ran out, so the radio is the station from here.)
          if (q.station?.kind === 'list' && Q.next(q, { auto: true }).handoff) set(Q.setStation(q, { kind: 'radio', id: radio.station() }));
          set(Q.radioNow(q, r.cur));
        }
        lineUp();
      }
    }
    // (A song that plays from its own file is next: it takes over as this one ends.)
    if ((what === 'time' || what === 'ended') && active === 'radio' && !handing) {
      const r = radio.state();
      if (r.cur && r.cur.id === q.now?.id && (what === 'ended' || (r.playing && r.seconds && !r.loop && r.seconds - r.t < 0.7 && r.t > 5))) {
        const next = Q.next(q, { auto: true }).item;
        if (next && !onRadio(next)) (handing = true), forward({ auto: true });
        else if (what === 'ended') lineUp();
      }
    }
    emit(what);
    if (timer && what === 'time') tick();
  });
  // A song's end: on to the next (a repeat of one stays with the player's loop).
  const ended = () => forward({ auto: true });
  const attach = () => {
    for (const ev of ['timeupdate', 'play', 'pause', 'loadedmetadata', 'seeked', 'progress', 'durationchange']) audio.addEventListener(ev, () => (emit(ev === 'timeupdate' ? 'time' : 'state'), timer && ev === 'timeupdate' && tick()));
  };
  attach();
  // Closing the mini player.
  function close() {
    if (active === 'song') d.closeSong?.();
    else radio.pause();
    active = null;
    emit('state');
  }
  return {
    get q() {
      return q;
    },
    state,
    // The song the page was on when it went, held paused (`t` seconds in).
    hold: (track, t = 0) => {
      if (active || !track) return;
      held = { track, t };
      emit('state');
    },
    start,
    play,
    playFrom,
    playNext,
    playLater,
    remove,
    move,
    clear,
    station,
    radioPlay,
    refresh: () => emit('state'),
    toggle,
    forward,
    back,
    seek,
    loopPart,
    cycleLoop,
    shuffle,
    autoplay,
    ended,
    close,
    // 睡眠定時: a choice of lib/listen.mjs's SLEEP_CHOICES, or null (off); what's left of it ('', 'song' or a clock).
    sleep,
    sleeping: () => sleeping,
    sleepChoice: () => timer?.choice ?? null,
    // A song started outside (the player of a song row): it is what plays.
    songStarted: song => {
      active = 'song';
      if (song && q.now?.id !== song.id) set(Q.playNow(q, songTrack(song)));
      emit('state');
    },
    // The list playing grew (a batch still being made): what follows is the whole list.
    relist: list => {
      if (q.station?.kind !== 'list' || !list.some(x => x.id === q.now?.id)) return;
      if (!q.station.items.every(x => list.some(y => y.id === x.id))) return;
      const next = Q.setStation(q, Q.listStation(list, q.now.id));
      change(q.shuffle ? Q.setShuffle({ ...next, shuffle: false }, true) : next);
    },
    // The station the radio is on (or goes on with).
    tuned: () => radio.station(),
    upNextRadio: () => (q.station?.kind === 'radio' ? radio.upcoming() : []),
    stationNext: () => Q.stationNext(q),
    on: f => (subs.add(f), () => subs.delete(f)),
    track: songTrack
  };
}
