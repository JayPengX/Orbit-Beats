// The player's screens: the mini bar over the tab bar, Now Playing (a full
// screen sheet), the queue sheet and a song's ⋯ menu. They draw lib/player.mjs's
// state; the sound is not here.
import { h, menu, sheet, tickText } from './ui.mjs';
import { icon } from './icons.mjs';
import { SECTION_NAMES, STYLE_NAMES, name } from './names.mjs';
import { W } from './lang.mjs';
import { colorOfTrack, coverOfTrack } from './player.mjs';
import { songOf, trackSpec } from './radio.mjs';
import { joined, sectionIndex, sectionTimes } from './sections.mjs';
import { speedKey } from './length.mjs';
import { TEMPOS, stationName } from './stations.mjs';
import { SLEEP_CHOICES } from './listen.mjs';

const STYLES_FOR_HOLES = ['lofi', 'house', 'jazz', 'citypop', 'hiphop'];

const clock = s => {
  s = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
// 慢 / 中 / 快 (or Slow / Medium / Fast) for a tempo.
export const speedText = bpm => W(TEMPOS[speedKey(bpm)].zh, TEMPOS[speedKey(bpm)].en);
// A track's second line: its groove and tempo.
export const subOf = t => (t ? [t.style ? name(STYLE_NAMES, t.style) : W('即興', 'Jam'), t.bpm ? speedText(t.bpm) : ''].filter(Boolean).join(' · ') : '');

// A song's parts: a kept song's own (`kept`: the song itself of a track, or null); a radio song's from its seed (one from before 2026-12: once it's made).
export const planOf = (t, kept) => (t && (kept(t)?.info?.plan || t.plan || (t.kind === 'radio' && songOf(trackSpec(t))?.plan))) || null;

// A long press (0.5 s) on el runs fn; the click that follows it is dropped.
export function onLong(el, fn) {
  let timer = 0;
  let held = false;
  let x = 0;
  let y = 0;
  const stop = () => clearTimeout(timer);
  el.addEventListener('pointerdown', e => {
    held = false;
    [x, y] = [e.clientX, e.clientY];
    timer = setTimeout(() => {
      held = true;
      navigator.vibrate?.(12);
      fn();
    }, 500);
  });
  el.addEventListener('pointermove', e => Math.hypot(e.clientX - x, e.clientY - y) > 10 && stop());
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, stop);
  el.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (!held) (held = true), fn();
  });
  el.addEventListener('click', e => held && (e.stopImmediatePropagation(), e.preventDefault(), (held = false)), true);
}

// (A song not made yet: a moment.)
export const waiting = s => (s.source === 'song' ? W('準備中…', 'Getting it ready…') : W('調頻中…', 'Tuning in…'));

// core: { menu(track, anchor, o) (the ⋯ sheet), kept(track), toggleKeep(track), songOf(track) -> the song itself or null, clip(track)? }
export function mountPlayerView(P, core, { mini, npHost = document.body }) {
  const q = sel => mini.querySelector(sel);

  // ---- ⋯ ----
  // np: opened from Now Playing, where the song is already playing and ♡ and ✂ sit beside the ⋯.
  // (The sheet is app.js's songSheet, core.menu.)
  const trackMenu = (track, anchor, { np = false } = {}) => core.menu(track, anchor, { np, after: () => paint() });

  // ---- The mini bar ----
  const main = q('.mp-main');
  const mpPlay = q('.mp-play');
  const mpNext = q('.mp-next');
  let shown = '';
  function paintMini() {
    const s = P.state();
    mini.hidden = !s || (!s.track && !s.busy);
    document.body.classList.toggle('playing', !mini.hidden);
    if (mini.hidden) return;
    const title = s.track ? s.track.title : W('電台', 'Radio');
    const sub = s.busy ? waiting(s) : subOf(s.track);
    const key = `${s.track?.id}|${title}|${sub}|${s.playing}|${s.busy}`;
    if (key !== shown) {
      shown = key;
      q('.mp-cover').src = s.cover || '';
      q('.mp-title').textContent = title;
      q('.mp-sub').textContent = sub;
      mpPlay.innerHTML = icon(s.playing || s.busy ? 'pause' : 'play');
      mpPlay.setAttribute('aria-label', s.playing || s.busy ? W('暫停', 'Pause') : W('播放', 'Play'));
    }
    q('.mp-at').style.width = s.seconds ? `${Math.min(100, (s.t / s.seconds) * 100)}%` : '0';
  }
  mpPlay.innerHTML = icon('play');
  mpNext.innerHTML = icon('next');
  mpNext.setAttribute('aria-label', W('下一首', 'Next'));
  mpPlay.onclick = () => P.toggle();
  mpNext.onclick = () => P.forward();
  main.onclick = () => openNow();

  // ---- Now Playing ----
  let np = null;
  let els = null;
  let drag = false;
  const LOOP_LABEL = { off: W('循環：關', 'Loop: off'), all: W('循環：全部', 'Loop: all'), one: W('循環：單曲', 'Loop: one') };
  function buildNow() {
    const btn = (cls, label, onclick) => h('button', { class: cls, type: 'button', 'aria-label': label, onclick });
    const art = h('img', { class: 'np-cover', alt: '', draggable: 'false' });
    const title = h('h2', { class: 'np-title' });
    const sub = h('p', { class: 'np-sub' });
    const heart = btn('np-ico', W('收藏', 'Keep'), () => P.state()?.track && core.toggleKeep(P.state().track).then(() => paint()));
    const more = btn('np-ico', W('更多', 'More'), e => P.state()?.track && trackMenu(P.state().track, e.currentTarget, { np: true }));
    const fill = h('i');
    // (How far it can be moved to: the part of the song the phone has.)
    const reach = h('b', { class: 'np-reach' });
    // (The line is cut where the song's parts meet; the one playing is named between the times.)
    const line = h('span', { class: 'np-line' }, [reach, fill]);
    const bar = h('div', { class: 'np-bar', role: 'slider', 'aria-label': W('播放位置', 'Position'), tabindex: '0' }, [line, h('span', { class: 'np-thumb' })]);
    const part = h('span', { class: 'np-part' });
    const t0 = h('span', { text: '0:00' });
    const t1 = h('span', { text: '0:00' });
    const back = btn('np-skip', W('上一首', 'Back'), () => P.back());
    const play = btn('np-play', W('播放', 'Play'), () => P.toggle());
    const fwd = btn('np-skip', W('下一首', 'Forward'), () => P.forward());
    const loop = btn('np-ico', LOOP_LABEL.off, () => (P.cycleLoop(), paint()));
    const sleep = btn('np-ico np-sleep', W('睡眠定時', 'Sleep timer'), e => sleepMenu(e.currentTarget));
    const queue = btn('np-ico', W('播放佇列', 'Queue'), () => queueSheet());
    const cut = btn('np-ico', W('取出片段', 'Take a clip'), () => P.state()?.track && core.clip?.(P.state().track));
    cut.innerHTML = icon('cut');
    const down = btn('np-down', W('收起', 'Close'), () => closeNow());
    down.innerHTML = icon('down');
    back.innerHTML = icon('prev');
    fwd.innerHTML = icon('next');
    heart.innerHTML = icon('heart');
    more.innerHTML = icon('more');
    queue.innerHTML = icon('queue');
    sleep.innerHTML = icon('moon');
    const bg = h('img', { class: 'np-bg', alt: '', draggable: 'false', 'aria-hidden': 'true' });
    np = h('div', { class: 'np', role: 'dialog', 'aria-modal': 'true', 'aria-label': W('正在播放', 'Now playing'), hidden: true }, [
      bg,
      h('i', { class: 'np-shade', 'aria-hidden': 'true' }),
      h('div', { class: 'np-top' }, [down, h('i', { class: 'np-grab', 'aria-hidden': 'true' }), h('span', { class: 'np-top-gap' })]),
      h('div', { class: 'np-art' }, [art]),
      h('div', { class: 'np-what' }, [h('div', { class: 'np-text' }, [title, sub]), heart, more]),
      bar,
      h('div', { class: 'np-times' }, [t0, part, t1]),
      h('div', { class: 'np-main' }, [back, play, fwd]),
      h('div', { class: 'np-extra' }, [loop, sleep, ...(core.clip ? [cut] : []), queue])
    ]);
    npHost.append(np);
    // The position: a tap or drag along the bar (a song, or the radio's song: it's made whole before it plays).
    const at = ev => {
      const r = bar.getBoundingClientRect();
      const s = P.state();
      const top = s?.seconds ? Math.min(1, (s.upTo ?? s.seconds) / s.seconds) : 1;
      return Math.max(0, Math.min(top, (ev.clientX - r.left) / r.width));
    };
    bar.addEventListener('pointerdown', ev => {
      const s = P.state();
      if (!s?.canSeek) return;
      drag = true;
      bar.setPointerCapture?.(ev.pointerId);
      const move = e2 => (bar.style.setProperty('--at', `${at(e2) * 100}%`), (t0.textContent = clock(at(e2) * s.seconds)), namePart(at(e2) * s.seconds));
      move(ev);
      const up = e2 => {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
        drag = false;
        P.seek(at(e2) * s.seconds);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });
    bar.addEventListener('keydown', ev => {
      const s = P.state();
      if (s?.canSeek && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) P.seek(s.t + (ev.key === 'ArrowRight' ? 5 : -5));
    });
    // Swiping down closes it.
    let y0 = null;
    np.addEventListener('touchstart', e => (y0 = np.scrollTop <= 0 && !e.target.closest('.np-bar') ? e.touches[0].clientY : null), { passive: true });
    // (The drag is the view's own: the page behind it never scrolls with it.)
    np.addEventListener('touchmove', e => {
      if (y0 == null) return;
      const dy = e.touches[0].clientY - y0;
      if (dy > 0) {
        if (e.cancelable) e.preventDefault();
        np.style.transition = 'none';
        np.style.transform = `translateY(${dy}px)`;
      }
    }, { passive: false });
    np.addEventListener('touchend', e => {
      if (y0 == null) return;
      const dy = (e.changedTouches[0]?.clientY ?? y0) - y0;
      y0 = null;
      np.style.transition = '';
      np.style.transform = '';
      if (dy > 110) closeNow();
    });
    document.addEventListener('keydown', e => e.key === 'Escape' && np && !np.hidden && !document.querySelector('dialog[open]') && closeNow());
    els = { bg, art, title, sub, heart, reach, line, part, t0, t1, play, loop, sleep, bar };
  }
  let hideTimer = 0;
  function openNow() {
    if (!P.state()) return;
    if (!np) buildNow();
    clearTimeout(hideTimer);
    np.hidden = false;
    document.body.classList.add('np-open');
    requestAnimationFrame(() => np.classList.add('in'));
    paint();
    els.play.focus({ preventScroll: true });
  }
  function closeNow() {
    if (!np || np.hidden) return;
    np.classList.remove('in');
    document.body.classList.remove('np-open');
    // (Opened again before it was gone: it stays.)
    hideTimer = setTimeout(() => !np.classList.contains('in') && (np.hidden = true), 280);
    mini.querySelector('.mp-main')?.focus?.({ preventScroll: true });
  }
  let npKey = '';
  let times = [];
  const namePart = t => {
    const k = sectionIndex(times, t);
    tickText(els.part, k < 0 ? '' : name(SECTION_NAMES, times[k].type));
  };
  // The song's parts on the line: where each starts, a gap; and the page's light, its cover's colour.
  function drawParts(t, seconds) {
    const plan = planOf(t, core.songOf);
    times = plan ? sectionTimes(joined(plan), t.bpm || 100) : [];
    const cuts = seconds ? times.slice(1).map(x => `${((100 * x.from) / seconds).toFixed(2)}%`) : [];
    els.line.style.setProperty('--cuts', cuts.length ? `linear-gradient(90deg, #000 ${cuts.map(c => `calc(${c} - 1px), transparent 0 calc(${c} + 1px), #000 0`).join(' ')})` : 'none');
    np.style.setProperty('--np-glow', colorOfTrack(t) || 'var(--accent)');
  }
  function paintNow(time = false) {
    if (!np || np.hidden) return;
    const s = P.state();
    if (!s) return closeNow();
    const t = s.track;
    const playing = s.playing || s.busy;
    if (!time) {
      const key = `${t?.id}|${s.cover?.length}|${s.seconds}|${t?.plan?.length}|${playing}|${P.q.loop}|${core.kept(t)}|${P.sleeping()}|${s.source}|${s.busy}`;
      if (key !== npKey) {
        npKey = key;
        // Transport and library changes must not restart the artwork transition.
        if (els.art.getAttribute('src') !== (s.cover || '')) {
          els.art.src = s.cover || '';
          els.bg.src = s.cover || '';
          if (s.cover && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            els.art.animate?.([{opacity:0.35},{opacity:1}], {duration:210, easing:'ease-out'});
          }
        }
        els.title.textContent = t ? t.title : W('電台', 'Radio');
        els.sub.textContent = s.busy ? waiting(s) : subOf(t);
        np.classList.toggle('paused', !playing);
        els.play.innerHTML = icon(playing ? 'pause' : 'play');
        els.play.setAttribute('aria-label', playing ? W('暫停', 'Pause') : W('播放', 'Play'));
        const k = core.kept(t);
        els.heart.innerHTML = icon(k ? 'heart-fill' : 'heart');
        els.heart.classList.toggle('on', k);
        els.heart.setAttribute('aria-label', k ? W('取消收藏', 'Remove from Library') : W('收藏', 'Keep'));
        els.heart.setAttribute('aria-pressed', String(k));
        const loop = P.q.loop;
        els.loop.innerHTML = icon(loop === 'one' ? 'loop-one' : 'loop');
        els.loop.classList.toggle('on', loop !== 'off');
        els.loop.setAttribute('aria-label', LOOP_LABEL[loop]);
        els.loop.setAttribute('aria-pressed', String(loop !== 'off'));
        els.sleep.classList.toggle('on', Boolean(P.sleeping()));
        els.sleep.dataset.left = P.sleeping() === 'song' ? W('這首', 'Song') : P.sleeping();
        els.bar.classList.toggle('still', !s.canSeek);
        drawParts(t, s.seconds);
      }
    }
    if (drag) return;
    els.bar.style.setProperty('--at', s.seconds ? `${Math.min(100, (s.t / s.seconds) * 100)}%` : '0%');
    namePart(s.t);
    els.reach.style.width = s.canSeek && s.seconds ? `${Math.min(100, ((s.upTo ?? s.seconds) / s.seconds) * 100)}%` : '0';
    tickText(els.t0, clock(s.t));
    tickText(els.t1, s.seconds ? `-${clock(s.seconds - s.t)}` : '');
    els.bar.setAttribute('aria-valuenow', String(Math.round(s.t)));
  }

  // 睡眠定時: when the music stops by itself, on the ☾.
  function sleepMenu(anchor) {
    const on = P.sleepChoice();
    const left = P.sleeping();
    const label = c => (c === 'song' ? W('這首結束', 'End of song') : W(`${c} 分鐘`, `${c} min`));
    menu(
      anchor,
      [...SLEEP_CHOICES.map(c => ({ label: label(c), check: c === on, onClick: () => P.sleep(c) })), ...(on ? ['divider', { label: W('關閉', 'Off'), icon: 'close', onClick: () => P.sleep(null) }] : [])],
      { header: { title: W('睡眠定時', 'Sleep timer'), sub: !on ? '' : left === 'song' ? W('這首結束後停止', 'Stops after this song') : W(`剩 ${left}`, `${left} left`) }, scrim: true }
    ).el.classList.add('radio-menu');
  }

  // ---- The queue ----
  let qs = null;
  function row(track, { grip = false, onRemove = null, index = -1 } = {}) {
    const li = h('li', { class: 'qrow', 'data-i': String(index) }, [
      grip ? h('span', { class: 'qgrip', html: icon('grip'), 'aria-hidden': 'true' }) : null,
      h('img', { class: 'qcover', alt: '', src: coverOfTrack(track), width: 44, height: 44 }),
      h('div', { class: 'qtext' }, [h('b', { text: track.title }), h('small', { text: subOf(track) })]),
      onRemove ? h('button', { class: 'qx', type: 'button', 'aria-label': W(`移除 ${track.title}`, `Remove ${track.title}`), html: icon('close'), onclick: onRemove }) : null
    ]);
    return li;
  }
  function queueSheet() {
    const body = h('div', { class: 'qsheet' });
    const draw = () => {
      const s = P.state();
      const up = P.q.upNext;
      const after = P.q.station?.kind === 'radio' ? P.upNextRadio() : P.stationNext();
      const list = h('ul', { class: 'qlist' }, up.map((t, i) => row(t, { grip: true, index: i, onRemove: () => P.remove(i) })));
      grips(list);
      const radioQ = P.q.station?.kind === 'radio';
      // (The radio makes two ahead; the rest of the five are the station's, not made yet. 自動播放: they come after the list's last.)
      const holes = radioQ || (P.q.autoplay && P.q.loop === 'off') ? Math.max(0, 5 - up.length - after.length) : 0;
      const hole = i => {
        const t = { id: `ph:${i}`, kind: 'radio', seed: 7000 + i * 977, mood: /:/.test(P.tuned()) ? 'all' : P.tuned(), style: STYLES_FOR_HOLES[i % STYLES_FOR_HOLES.length] };
        return h('li', { class: 'qrow ph', 'aria-hidden': 'true' }, [h('span', { class: 'qcover', style: `background-image:url("${coverOfTrack(t)}")` }), h('div', { class: 'qtext' }, [h('b', { text: W(`電台 · ${stationName(P.tuned())}`, `Radio · ${stationName(P.tuned())}`) }), h('i', { class: 'qbar' })])]);
      };
      const pill = (cls, ico, label, on, fn) => h('button', { class: `qpill${on ? ' on' : ''}`, type: 'button', 'aria-pressed': String(on), onclick: fn, html: `${icon(ico)}<span>${label}</span>` });
      const loop = P.q.loop;
      const pills = [
        P.q.station?.kind === 'list' || up.length > 1 || P.q.shuffle ? pill('', 'shuffle', W('隨機播放', 'Shuffle'), P.q.shuffle, () => P.shuffle()) : null,
        pill('', loop === 'one' ? 'loop-one' : 'loop', loop === 'one' ? W('循環 · 單曲', 'Repeat one') : W('循環', 'Repeat'), loop !== 'off', () => P.cycleLoop()),
        radioQ ? null : pill('', 'radio', W('自動播放', 'Autoplay'), P.q.autoplay, () => P.autoplay())
      ].filter(Boolean);
      const now = s?.track
        ? h('div', { class: 'qnow' }, [h('img', { class: 'qcover', alt: '', src: s.cover || coverOfTrack(s.track), width: 56, height: 56 }), h('div', { class: 'qtext' }, [h('b', { text: s.track.title }), h('small', { text: subOf(s.track) })]), h('span', { class: `qeq${s.playing ? ' on' : ''}`, 'aria-hidden': 'true', html: icon('wave') })])
        : h('p', { class: 'qnone', text: W('沒有在播放', 'Nothing playing') });
      const any = up.length || after.length || holes;
      body.replaceChildren(...[
        now,
        h('div', { class: 'qpills' }, pills),
        any ? h('div', { class: 'qhead-row' }, [h('h3', { class: 'qhead', text: W('接下來', 'Up next') }), up.length ? h('button', { class: 'qclear', type: 'button', text: W('清除', 'Clear'), onclick: () => P.clear() }) : null]) : null,
        up.length ? list : null,
        after.length || holes ? h('ul', { class: 'qlist dim' }, [...after.map(t => row(t)), ...Array.from({ length: holes }, (_, i) => hole(i))]) : null
      ].filter(Boolean));
    };
    // Drag a row by its grip to a new place.
    function grips(list) {
      for (const li of list.children) {
        const grip = li.querySelector('.qgrip');
        grip.addEventListener('pointerdown', ev => {
          ev.preventDefault();
          grip.setPointerCapture(ev.pointerId);
          const from = +li.dataset.i;
          const rows = [...list.children];
          const hgt = li.offsetHeight;
          const y0 = ev.clientY;
          let to = from;
          li.classList.add('drag');
          const move = e => {
            const dy = e.clientY - y0;
            to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / hgt)));
            li.style.transform = `translateY(${dy}px)`;
            rows.forEach((r, i) => r !== li && (r.style.transform = from < to && i > from && i <= to ? `translateY(${-hgt}px)` : from > to && i < from && i >= to ? `translateY(${hgt}px)` : ''));
          };
          const up = () => {
            grip.removeEventListener('pointermove', move);
            grip.removeEventListener('pointerup', up);
            grip.removeEventListener('pointercancel', up);
            if (to !== from) P.move(from, to);
            else draw();
          };
          grip.addEventListener('pointermove', move);
          grip.addEventListener('pointerup', up);
          grip.addEventListener('pointercancel', up);
        });
      }
    }
    draw();
    const off = P.on(w => (w === 'queue' || w === 'song') && draw());
    qs = sheet({ title: '', cls: 'q-queue', closeLabel: W('關閉', 'Close'), body, onClose: () => (off(), (qs = null)) });
    qs.el.setAttribute('aria-label', W('播放佇列', 'Queue'));
  }

  function paint() {
    paintMini();
    paintNow();
  }
  P.on(w => (w === 'time' ? (paintMini(), paintNow(true)) : paint()));
  paint();
  return { openNow, closeNow, queueSheet, trackMenu, paint };
}
