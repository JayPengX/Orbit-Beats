// 樂器: make your own clips on the app's instruments (lib/synth.mjs). ▶, 🎲
// and the grooves (or instruments) as chips on top; a grid of 16th notes,
// one, two or four bars (a bar at a time), a lane each: the drums in use
// (the kit, or the percussion beside it; the rest behind 更多鼓), or the
// key's notes for an instrument; played
// live as it loops (a tap on the grid is heard at once), written for you in
// a groove or key (自動編), and added to the kit as pieces (加進片段) for the
// songs. A drum tapped again is accented, a third time off; a long press sets
// any hit's level (力度: soft, normal, accent); notes go in as single notes or
// as chords (和弦: the triad in the key). Up to four patterns (段落 A–D) and a
// chain of them (串接, A A B A) that plays, goes into the kit and out as MIDI
// in order. Swing, undo, the
// first bar copied over the rest, a tempo tapped in, the clip as MIDI, and a
// shelf of clips kept (收藏). A beat is one of the genre's own (lib/gridbook.mjs),
// at its tempo and on its own kit (its clip's `kit`: lib/make.mjs gridKit); the
// instruments are recorded ones once they're here (lib/sampleload.mjs). What's
// on the grid and the shelf are kept on this phone (localStorage), so they're
// there the next time.
import { h, segmented, toast, menu } from './ui.mjs';
import * as kitUI from '#kit/ui.mjs';
import { NOTE_NAMES } from '../engine.mjs';
import { DRUM_SETS, ALL_DRUMS, DRUM_NAMES, INSTRUMENTS, INSTRUMENT_NAMES, OCTAVE, NOTE_LEN, STEPS, BAR_CHOICES, LEVELS, emptyDrums, emptyNotes, scaleRows, voice, clipEmpty, clipOf, stepHits, swingOf, copyFirstBar, resizeClip, chainClips } from './synth.mjs';
import { GROOVE_STYLES, beatOf, kitFor, paceOf, tuneOf } from './gridbook.mjs';
import { soundsOf } from './sampleload.mjs';
import { withKit } from './samples.mjs';
import { midiFile, clipTracks } from './midi.mjs';
import { tapper } from './tap.mjs';
import { download, fileName } from './download.mjs';
import { STYLE_NAMES, name } from './names.mjs';
import { chipsOf, readRecent, noteRecent, genreSheet } from './genres.mjs';
import { W } from './lang.mjs';
import { icon } from './icons.mjs';
import { info, hintOf } from './help.mjs';

// (v2: each of drums and notes a set of patterns and a chain; the first key held one clip each.)
const KEY = 'orbit-beats.studio.v2';
const OLD_KEY = 'orbit-beats.studio';
const SHELF = 'orbit-beats.shelf';
const MOST_SHELF = 24;
const UNDO = 40;
// A melody lane's name: the key's notes as Do Re Mi (high to low), the ends marked 高 and 低; the pitch too at 進階.
const SOL = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do'];
export function solName(i, n) {
  const d = SOL[Math.max(0, Math.min(SOL.length - 1, n - 1 - i))];
  return i === 0 ? `${d} ${W('高', 'high')}` : i === n - 1 ? `${d} ${W('低', 'low')}` : d;
}
// A note's name spelt as its key writes it: the sharp keys' (G, D, A, E, B, F♯, C♯ major and their
// minors) all sharps, the flat keys' (F, B♭, E♭, A♭) all flats; C major / A minor as NOTE_NAMES. (One
// spelling for every key had B major read B, B♭, A♭, F♯, E, E♭: right pitches, a musician's wrong names.)
const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
export function spelling(key) {
  const major = key ? (key.minor ? key.tonic + 3 : key.tonic) % 12 : 0;
  return major === 0 ? NOTE_NAMES : [5, 10, 3, 8].includes(major) ? FLAT_NAMES : SHARP_NAMES;
}
export const noteName = (m, key = null) => `${spelling(key)[m % 12]}${Math.floor(m / 12) - 1}`;

// The notes a play has scheduled and not yet over, let go at ■ (quickly faded,
// and those not begun never begin): they were left to play out, up to two
// seconds of them when stopped from the lock screen (scheduled further ahead
// while the phone is away).
export function liveNotes() {
  const set = new Set();
  return {
    add(src, g) {
      const x = { src, g };
      set.add(x);
      src.onended = () => set.delete(x);
    },
    stop(now) {
      for (const { src, g } of set)
        try {
          g.gain.setTargetAtTime(0, now, 0.012);
          src.stop(now + 0.06);
        } catch {
          // (Already stopped.)
        }
      set.clear();
    },
    get size() {
      return set.size;
    }
  };
}
export const MOST_PATS = 4;
export const MOST_CHAIN = 8;
export const PAT_NAMES = ['A', 'B', 'C', 'D'];
// The grid's lanes: the set's drums the patterns use and the kit's core (kick,
// snare, hat), in the set's order; every one with 更多鼓, or when nothing
// of the set is in use; then any other drum that plays, so what is heard is
// always there to see.
export const CORE_DRUMS = ['kick', 'snare', 'hat'];
export function shownLanes(lanes, clips, all = false) {
  const plays = d => clips.some(c => c?.steps?.[d]?.some(Boolean)), used = lanes.filter(d => CORE_DRUMS.includes(d) || plays(d));
  return [...(all || !used.length ? lanes : used), ...ALL_DRUMS.filter(d => !lanes.includes(d) && plays(d))];
}
// 🎲's groove: any but the one now (r in [0, 1)).
export function otherGroove(now, r = Math.random()) {
  const rest = GROOVE_STYLES.filter(s => s !== now);
  return rest[Math.min(rest.length - 1, Math.floor(r * rest.length))];
}
// Each lane's colour (the kit's, var(--q-…)): a drum its own; the notes, high to low.
export const LANE_COLOR = { kick: 'orange', snare: 'red', clap: 'pink', hat: 'yellow', open: 'mint', rim: 'purple', tom: 'indigo', sub: 'blue', crash: 'yellow', ride: 'teal', shaker: 'green', cowbell: 'orange', conga: 'red', bongo: 'pink', snap: 'purple', perc: 'indigo',
  timbale: 'orange', cajon: 'red', tabla: 'pink', clave: 'yellow', tamb: 'mint', guiro: 'green', agogo: 'teal', dhol: 'blue',
  brush: 'teal', rkick: 'orange', rsnare: 'red', hardkick: 'pink', chipk: 'yellow', chipn: 'green', chiph: 'mint', gong: 'indigo' };
const NOTE_COLOR = ['pink', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'indigo'];
// A set of patterns: { pats: [clip…] (1–4, one kind, one length, one sound:
// instrument, key, swing and 808 the first's), at: the one shown, chain:
// [pattern…] (1–8) }. An older page kept a single clip: it's pattern A.
export function bankOf(b, kind, bars) {
  if (!b || typeof b !== 'object') return null;
  const raw = b.kind ? { pats: [b] } : b;
  const pats = (Array.isArray(raw.pats) ? raw.pats : [])
    .map(clipOf)
    .filter(c => c?.kind === kind)
    .slice(0, MOST_PATS)
    .map(c => (c.bars === bars ? c : resizeClip(c, bars)));
  if (!pats.length) return null;
  const [first] = pats;
  for (const c of pats) Object.assign(c, kind === 'drums' ? { swing: first.swing, shuffle: first.shuffle, pitch: first.pitch, ...(first.kit ? { kit: first.kit } : {}) } : { swing: first.swing, shuffle: first.shuffle, inst: first.inst, key: first.key });
  const at = Number.isInteger(raw.at) && raw.at >= 0 && raw.at < pats.length ? raw.at : 0;
  const chain = (Array.isArray(raw.chain) ? raw.chain : []).filter(i => Number.isInteger(i) && i >= 0 && i < pats.length).slice(0, MOST_CHAIN);
  return { pats, at, chain: pats.length > 1 && chain.length ? chain : [0] };
}
// The chain as one clip (what's added to the kit and written as MIDI).
export const chainOf = bank => chainClips(bank.chain.map(i => bank.pats[i]));
// A pattern taken out: the chain without it (A alone if nothing's left).
export function dropPattern(bank, k) {
  if (bank.pats.length < 2) return bank;
  const pats = bank.pats.filter((_, j) => j !== k);
  const chain = bank.chain.filter(i => i !== k).map(i => (i > k ? i - 1 : i));
  return { pats, at: Math.min(bank.at > k ? bank.at - 1 : bank.at, pats.length - 1), chain: pats.length > 1 && chain.length ? chain : [0] };
}

// What's kept from before, made whole (a clip from an older page had fewer
// lanes and bars; one from before the patterns, a single clip each).
export function stateOf(s) {
  if (!s || typeof s !== 'object') return null;
  const bars = BAR_CHOICES.includes(s.bars) ? s.bars : 1;
  const drums = bankOf(s.drums, 'drums', bars);
  const notes = bankOf(s.notes, 'notes', bars);
  if (!drums || !notes) return null;
  return {
    mode: s.mode === 'notes' ? 'notes' : 'drums',
    set: DRUM_SETS[s.set] ? s.set : 'kit',
    bars,
    groove: GROOVE_STYLES.includes(s.groove) ? s.groove : 'kpop',
    inst: INSTRUMENTS.includes(s.inst) ? s.inst : 'keys',
    key: s.key && Number.isInteger(s.key.tonic) ? { tonic: s.key.tonic % 12, minor: Boolean(s.key.minor) } : null,
    chord: Boolean(s.chord),
    loop: s.loop === 'chain' ? 'chain' : 'pat',
    own: Boolean(s.own),
    drums,
    notes
  };
}
const read = k => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null');
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
// A drum's step tapped: off, on, accented, off (a soft one, off).
export const nextHit = v => (v === 0 || !v ? 1 : v === 1 ? 2 : 0);
// 簡單: a tap is on or off (the accent is a long press's); 進階 cycles.
export const tapHit = (v, easy) => (easy ? (v ? 0 : 1) : nextHit(v));
// The part not being edited, to play under the one that is: its shown pattern, or none when empty.
export const otherPart = st => {
  const b = st.mode === 'drums' ? st.notes : st.drums;
  const c = b.pats[b.at];
  return c && !clipEmpty(c) ? c : null;
};
// A hit's level (力度) as the grid and the long press name it.
export const LEVEL_NAMES = { 3: ['輕', 'Soft'], 1: ['中', 'Normal'], 2: ['重', 'Accent'] };

export function mountStudio(panel, api) {
  const st = stateOf(read(KEY)) || stateOf(read(OLD_KEY)) || { mode: 'drums', set: 'kit', bars: 2, groove: 'kpop', inst: 'keys', key: null, chord: false, loop: 'pat', own: false, drums: { pats: [emptyDrums(2)], at: 0, chain: [0] }, notes: { pats: [emptyNotes('keys', 2)], at: 0, chain: [0] } };
  let shelf = (Array.isArray(read(SHELF)) ? read(SHELF) : []).map(x => x && { name: String(x.name || ''), at: x.at || 0, clip: clipOf(x.clip) }).filter(x => x?.clip);
  let seed = Math.floor(Math.random() * 1e6);
  const undo = [];
  let chained = null;
  let open = false; // (its sounds brought in once 樂器 has been on the screen)
  const keep = () => ((chained = null), write(KEY, st), open && bring());
  // Before a change: the patterns as they were, for 復原.
  const mark = () => {
    undo.push(JSON.stringify(bank()));
    if (undo.length > UNDO) undo.shift();
    undoBtn.disabled = false;
  };
  // The key the notes are in: yours, else the kit's (heard from its riffs), else A minor.
  const keyNow = () => st.key || api.key() || { tonic: 9, minor: true };
  const lanes = () => DRUM_SETS[st.set] || DRUM_SETS.kit;
  // (A drum's row stays the same one whichever are shown: the set's, then every other.)
  const rows = () => (st.mode === 'drums' ? [...lanes(), ...ALL_DRUMS.filter(d => !lanes().includes(d))] : scaleRows(keyNow().tonic, keyNow().minor, OCTAVE[st.inst] ?? 60, 8).reverse());
  const bank = () => (st.mode === 'drums' ? st.drums : st.notes);
  const clip = () => bank().pats[bank().at];
  const setClip = c => (bank().pats[bank().at] = c);
  const many = () => bank().pats.length > 1;
  // What 播放 loops: the pattern shown, or the chain (made once a change).
  const heard = () => (st.loop === 'chain' && many() ? (chained ||= chainOf(bank())) : clip());
  const eachClip = fn => [st.drums, st.notes].forEach(b => (b.pats = b.pats.map(fn)));

  // ---- Drawing ----
  // Top: ▶, 🎲 and the grooves (or the instruments) as chips; the grid, one
  // lane a drum (or a note), 16 steps across; under it 復原, 清除, ♡ and
  // 存成片段. 進階's settings below.
  const modeSeg = segmented(
    [
      { id: 'drums', label: W('鼓組', 'Drums') },
      { id: 'notes', label: W('旋律', 'Melody') }
    ],
    { value: st.mode, label: W('樂器', 'Instrument'), onChange: id => ((st.mode = id), (undo.length = 0), (page = 0), keep(), fresh(), showChip(false)) }
  );
  const setSeg = h('div', { class: 'seg' });
  // 簡單: the two parts as tabs, each with a thumbnail of its pattern (both play together).
  const tabEls = {};
  const partTabs = h(
    'div',
    { class: 'st-parts', role: 'tablist', 'data-ctl': 'studio-parts' },
    [
      ['drums', W('鼓', 'Drums'), 'orange'],
      ['notes', W('旋律', 'Melody'), 'pink']
    ].map(([id, label, c]) => {
      const dots = Array.from({ length: STEPS }, () => h('i'));
      const b = h('button', { class: 'st-part', type: 'button', role: 'tab', style: `--c: var(--q-${c})`, onclick: () => pickPart(id) }, [h('span', { class: 'pn' }, [h('i', { class: 'pd' }), h('b', { text: label })]), h('span', { class: 'th' }, dots)]);
      tabEls[id] = { b, dots };
      return b;
    })
  );
  function pickPart(id) {
    if (st.mode === id) return;
    st.mode = id;
    modeSeg.set(id);
    undo.length = 0;
    page = 0;
    keep();
    fresh();
    showChip(false);
  }
  function paintParts() {
    for (const [id, { b, dots }] of Object.entries(tabEls)) {
      b.setAttribute('aria-selected', String(st.mode === id));
      const c = st[id].pats[st[id].at];
      dots.forEach((d, k) => d.classList.toggle('on', id === 'drums' ? Object.values(c.steps).some(l => l?.[k]) : c.notes.some(x => x.step === k)));
    }
  }
  const barsSeg = h('div', { class: 'seg' });
  const tonicSel = h('select', { class: 'num short', 'aria-label': W('調', 'Key') }, NOTE_NAMES.map((n, i) => h('option', { value: String(i), text: n })));
  const modeSel = h('div', { class: 'seg' });
  const tempoIn = h('input', { class: 'num tempo-num', type: 'number', min: 60, max: 200, step: 1, inputmode: 'numeric', 'aria-label': W('速度', 'Tempo') });
  const tapBtn = h('button', { class: 'mini', type: 'button', text: W('點拍', 'Tap'), 'aria-label': W('跟著點拍子', 'Tap the tempo') });
  const tempoSub = h('small');
  const swingIn = h('input', { type: 'range', min: 0, max: 0.6, step: 0.05, 'aria-label': W('搖擺', 'Swing') });
  const swingVal = h('span', { class: 'val' });
  const playBtn = h('button', { class: 'st-play', type: 'button' });
  const dice = h('button', { class: 'jam-dice st-dice', type: 'button', html: icon('dice') });
  const chips = h('div', { class: 'jam-chips st-chips', role: 'group' });
  // (Scrolled along: the left edge fades too, so a chip cut there reads as more to the left.)
  chips.addEventListener('scroll', () => chips.classList.toggle('st-along', chips.scrollLeft > 4), { passive: true });
  const pager = h('div', { class: 'st-pages' });
  const grid = h('div', { class: 'st-grid', role: 'grid' });
  // (The kit's more bar, grey, the grid's width: never accent-coloured words, Jay 11-03.)
  const moreBtn = kitUI.moreToggle({ cls: 'st-more', onToggle: open => ((more = open), drawGrid()) });
  const stIcon = (svg, label, cls = '') => h('button', { class: `st-icon ${cls}`, type: 'button', 'aria-label': label, title: label, html: `<svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>` });
  const undoBtn = stIcon('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', W('復原', 'Undo'));
  const clearBtn = stIcon('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>', W('清除格子', 'Clear the grid'));
  const saveBtn = stIcon('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', W('收藏這段', 'Keep this part'));
  const addBtn = h('button', { class: 'st-add', type: 'button', text: W('做成歌', 'Make songs') });
  const moreAct = stIcon('<circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/>', W('更多', 'More'));
  const copyBtn = h('button', { class: 'mini', type: 'button', 'data-ctl': 'studio-copy', html: `${icon('copy')}<span>${W('複製', 'Copy')}</span>`, 'aria-label': W('第一小節複製到每一小節', 'Bar 1 over every bar') });
  const chordBtn = h('button', { class: 'mini', type: 'button', 'data-ctl': 'studio-chord', text: W('和弦', 'Chords'), 'aria-pressed': String(st.chord) });
  const midiBtn = h('button', { class: 'mini', type: 'button', 'data-ctl': 'studio-midi', text: 'MIDI' });
  const patSeg = h('div', { class: 'seg pats' });
  const chainSub = h('small');
  const loopSeg = h('div', { class: 'seg' });
  const chainSlots = h('div', { class: 'chain' });
  const shelfList = h('ul', { class: 'mine-list' });
  const shelfCard = h('section', { class: 'card' }, [h('div', { class: 'head' }, [h('h2', { text: W('收藏架', 'Shelf') })]), shelfList]);
  let page = 0; // the bar shown, when the loop is longer than one
  let more = false; // every drum of the set, not only the ones in use

  // A row: its name (and the word's ⓘ), a line under it, its control; ctl: which of 簡單 / 進階 shows it (lib/easy.mjs).
  const row = (label, sub, ctl, { only = null, term = null } = {}) => h('div', { class: sub ? 'row note' : 'row', 'data-ctl': only }, [h('div', { class: 'label' }, [h('span', {}, [label, ...(term ? [' ', info(term)] : [])]), sub]), ctl]);
  const setRow = row(W('鼓', 'Drums'), h('small', { text: W('一次八種', 'Eight at a time') }), setSeg, { only: 'studio-set' });
  const keyRow = row(W('調', 'Key'), h('small', { text: hintOf('key') }), h('div', { class: 'ctl' }, [tonicSel, modeSel]), { only: 'studio-key', term: 'key' });
  const tempoRow = row(W('速度', 'Tempo'), tempoSub, h('div', { class: 'ctl' }, [tempoIn, h('span', { class: 'unit', text: 'BPM' }), tapBtn]), { only: 'studio-tempo', term: 'bpm' });
  const lenRow = row(W('長度', 'Length'), h('small', { text: W('一個循環幾小節', 'Bars in one loop') }), barsSeg, { only: 'studio-length', term: 'bar' });
  const swingRow = row(W('搖擺', 'Swing'), h('small', { text: hintOf('swing') }), h('div', { class: 'ctl' }, [swingIn, swingVal]), { only: 'studio-swing', term: 'swing' });
  const patRow = row(W('段落', 'Pattern'), h('small', { text: W('最多四段，再點一下更多', 'Up to four; tap again for more') }), patSeg, { only: 'studio-pattern', term: 'pattern' });
  const chainRow = h('div', { class: 'stack', 'data-ctl': 'studio-chain' }, [h('div', { class: 'chain-head' }, [h('div', { class: 'label' }, [h('span', {}, [W('串接', 'Chain'), ' ', info('chain')]), chainSub]), loopSeg]), chainSlots]);

  panel.replaceChildren(
    h('section', { class: 'card studio' }, [
      h('div', { class: 'head', 'data-ctl': 'studio-head' }, [h('h2', { text: W('樂器', 'Studio') }), modeSeg, info('step')]),
      partTabs,
      h('div', { class: 'st-top' }, [playBtn, dice, chips]),
      pager,
      grid,
      moreBtn,
      h('div', { class: 'st-actions' }, [undoBtn, moreAct, addBtn]),
      h('div', { class: 'st-pro' }, [setRow, keyRow, lenRow, tempoRow, swingRow, patRow, chainRow, h('div', { class: 'studio-tools', 'data-ctl': 'studio-tools' }, [copyBtn, chordBtn, midiBtn])])
    ]),
    shelfCard
  );

  function drawControls() {
    const drums = st.mode === 'drums';
    setRow.hidden = !drums;
    keyRow.hidden = drums;
    chordBtn.hidden = drums;
    chordBtn.setAttribute('aria-pressed', String(st.chord));
    // The chips: the grooves (a tap writes a beat in it and plays), or the instruments.
    chips.setAttribute('aria-label', drums ? W('節奏', 'Groove') : W('樂器', 'Instrument'));
    chips.classList.toggle('st-few', drums);
    const chip = (id, label, pressed, go) => h('button', { class: 'chip', type: 'button', 'data-id': id, 'aria-pressed': String(pressed), text: label, onclick: go });
    if (drums) {
      // The few last used, then 更多 (the sheet of every groove by mood).
      chips.replaceChildren(
        ...chipsOf(st.groove, readRecent(), GROOVE_STYLES, 5).map(id => chip(id, name(STYLE_NAMES, id), id === st.groove, () => setGroove(id))),
        h('button', { class: 'chip st-morechip', type: 'button', html: `<span>${W('更多', 'More')}</span>${icon('chevron')}`, onclick: () => genreSheet({ selected: st.groove, styles: GROOVE_STYLES, onPick: id => (noteRecent(id), setGroove(id), drawControls(), showChip()) }) })
      );
    } else chips.replaceChildren(...INSTRUMENTS.map(id => chip(id, name(INSTRUMENT_NAMES, id), id === st.inst, () => setInst(id))));
    fitFew();
    dice.setAttribute('aria-label', drums ? W('隨機換一個鼓', 'A random new beat') : W('隨機編一段旋律', 'A random new melody'));
    setSeg.replaceChildren(
      ...[
        ['kit', W('鼓組', 'Kit')],
        ['perc', W('打擊', 'Perc')],
        ['world', W('世界', 'World')],
        ['kits', W('特色', 'More kits')]
      ].map(([id, label]) => h('button', { type: 'button', 'aria-pressed': String(st.set === id), text: label, onclick: () => ((st.set = id), keep(), draw()) }))
    );
    const k = keyNow();
    tonicSel.value = String(k.tonic);
    modeSel.replaceChildren(
      ...[
        [true, W('小調', 'Minor')],
        [false, W('大調', 'Major')]
      ].map(([minor, label]) => h('button', { type: 'button', 'aria-pressed': String(k.minor === minor), text: label, onclick: () => setKey({ tonic: k.tonic, minor }) }))
    );
    barsSeg.replaceChildren(...BAR_CHOICES.map(n => h('button', { type: 'button', 'aria-pressed': String(st.bars === n), text: W(`${n} 小節`, `${n} bar${n > 1 ? 's' : ''}`), onclick: () => setBars(n) })));
    tempoIn.value = api.tempo();
    tempoIn.disabled = api.hasKit();
    tapBtn.disabled = api.hasKit();
    tempoSub.textContent = api.hasKit() ? W('跟著片段的速度', 'The pieces’ tempo') : W('還沒有片段：用這個速度', 'No pieces yet, so this tempo');
    swingIn.value = String(clip().swing || 0);
    swingVal.textContent = `${Math.round((clip().swing || 0) * 100)}%`;
    copyBtn.disabled = st.bars < 2;
    drawPatterns();
    undoBtn.disabled = !undo.length;
    paintPlay();
    drawShelf();
  }
  // The chip lit scrolled into sight (after 🎲 picked one off to the side).
  // 鼓's grooves on one line: the last used that fit, the lit one kept, then 更多 (never two rows, even at 320).
  function fitFew() {
    const kids = [...chips.children];
    kids.forEach(k => (k.hidden = false));
    if (!chips.classList.contains('st-few') || !chips.clientWidth || kids.length < 2) return;
    const top = kids[0].offsetTop, last = kids.at(-1);
    for (let i = kids.length - 2; i >= 0 && last.offsetTop > top + 4; i--) if (kids[i].getAttribute('aria-pressed') !== 'true') kids[i].hidden = true;
  }
  let fitW = 0;
  globalThis.ResizeObserver && new ResizeObserver(() => chips.clientWidth !== fitW && ((fitW = chips.clientWidth), fitFew())).observe(chips);
  function showChip(smooth = true) {
    const b = chips.querySelector('[aria-pressed="true"]');
    if (!b || !chips.clientWidth) return;
    const x = b.getBoundingClientRect().left - chips.getBoundingClientRect().left;
    if (x < 0 || x + b.offsetWidth > chips.clientWidth - 24) chips.scrollTo?.({ left: Math.max(0, chips.scrollLeft + x - 36), behavior: smooth ? 'smooth' : 'auto' });
  }
  // The grid: a lane a drum (only the ones in use and the kit's core, the
  // rest behind 更多鼓) or a note of the key (high to low), its name over it,
  // and the bar shown as 16 steps across, four to a beat.
  function lanesNow() {
    return st.mode === 'notes' ? rows() : shownLanes(lanes(), bank().pats, more);
  }
  const laneName = (i, n, m) => (easy() ? solName(i, n) : `${solName(i, n)} · ${noteName(m, keyNow())}`);
  function drawGrid() {
    page = Math.min(page, st.bars - 1);
    pager.hidden = st.bars < 2;
    pager.replaceChildren(...Array.from({ length: st.bars }, (_, b) => h('button', { type: 'button', 'data-bar': String(b), 'aria-pressed': String(b === page), text: W(`第 ${b + 1} 小節`, `Bar ${b + 1}`), onclick: () => ((page = b), drawGrid()) })));
    const drums = st.mode === 'drums';
    const all = rows();
    const shown = lanesNow();
    const k = keyNow();
    const at = page * STEPS;
    const head = h('div', { class: 'st-head', 'aria-hidden': 'true' }, Array.from({ length: STEPS }, (_, c) => h('span', { 'data-s': String(at + c), class: c % 4 ? '' : 'beat', text: c % 4 ? '' : String(c / 4 + 1) })));
    const lanesEls = shown.map((r, i) => {
      const ri = all.indexOf(r);
      const label = drums ? (easy() && r === 'sub' ? W('重低音', 'Sub') : name(DRUM_NAMES, r)) : laneName(i, shown.length, r);
      const root = !drums && r % 12 === k.tonic;
      return h('div', { class: `st-lane${root ? ' root' : ''}`, role: 'row', style: `--c: var(--q-${drums ? LANE_COLOR[r] : NOTE_COLOR[i % NOTE_COLOR.length]})` }, [
        h('div', { class: 'st-name' }, [h('i'), h('span', { text: label })]),
        h(
          'div',
          { class: 'st-cells' },
          Array.from({ length: STEPS }, (_, c) => h('button', { class: `cell g${c % 4}${Math.floor(c / 4) % 2 ? ' alt' : ''}`, type: 'button', role: 'gridcell', 'data-r': String(ri), 'data-s': String(at + c), 'aria-label': `${label} ${at + c + 1}` }))
        )
      ]);
    });
    grid.replaceChildren(head, ...lanesEls);
    const hidden = drums ? lanes().filter(d => !shown.includes(d)).length : 0;
    moreBtn.hidden = !drums || (!more && !hidden);
    moreBtn.set(more, W(`更多鼓 ${hidden}`, `More drums ${hidden}`), W('收起', 'Fewer drums'));
    paintCells();
  }
  function paintCells() {
    const rs = rows();
    const c = clip();
    for (const b of grid.querySelectorAll('.cell')) {
      const r = rs[+b.dataset.r];
      const s = +b.dataset.s;
      let on = false;
      let held = false;
      let lv = 0;
      let chord = false;
      if (st.mode === 'drums') {
        lv = c.steps[r]?.[s] || 0;
        on = Boolean(lv);
      } else
        for (const x of c.notes)
          if (x.midi === r) {
            if (x.step === s) (on = true), (chord = Boolean(x.chord)), (lv = x.lv || 1);
            else if (s > x.step && s < x.step + (x.len || 1)) held = true;
          }
      b.classList.toggle('on', on);
      b.classList.toggle('accent', lv === 2);
      b.classList.toggle('soft', lv === 3);
      b.classList.toggle('chord', chord);
      b.classList.toggle('held', held && !on);
      b.setAttribute('aria-pressed', String(on));
    }
    const none = bank().chain.every(i => clipEmpty(bank().pats[i]));
    addBtn.disabled = [st.drums, st.notes].every(b => b.chain.every(i => clipEmpty(b.pats[i])));
    midiBtn.disabled = none;
    paintParts();
    undoBtn.disabled = !undo.length;
  }
  function draw() {
    drawControls();
    drawGrid();
  }
  function drawShelf() {
    shelfCard.hidden = !shelf.length;
    shelfList.replaceChildren(
      ...shelf.map((x, k) =>
        h('li', {}, [
          h('div', { class: 't' }, [h('span', { text: x.name }), h('small', { text: `${x.clip.kind === 'drums' ? W('鼓組', 'Drums') : name(INSTRUMENT_NAMES, x.clip.inst)} · ${W(`${x.clip.bars} 小節`, `${x.clip.bars} bar${x.clip.bars > 1 ? 's' : ''}`)}` })]),
          h('button', { class: 'mini', type: 'button', text: W('打開', 'Open'), onclick: () => openKept(k) }),
          h('button', { class: 'mini', type: 'button', text: '⋯', 'aria-label': W('更多', 'More'), onclick: e => shelfMenu(k, e.currentTarget) })
        ])
      )
    );
  }

  // ---- Changes ----
  function setInst(i) {
    // The notes kept by their place in the scale, in the new instrument's octave.
    const before = rows();
    st.inst = i;
    const after = rows();
    st.notes.pats = st.notes.pats.map(c => ({ ...c, inst: i, notes: c.notes.map(x => ({ ...x, midi: after[before.indexOf(x.midi)] })).filter(x => x.midi != null) }));
    keep();
    // (An empty grid gets a melody written for the instrument, playing.)
    if (clipEmpty(clip())) return autoWrite();
    draw();
    audition(after[after.length - 1] ?? 60);
  }
  function setKey(k) {
    mark();
    const before = rows();
    st.key = k;
    const after = rows();
    for (const c of st.notes.pats) {
      c.key = k;
      c.notes = c.notes.map(x => ({ ...x, midi: after[before.indexOf(x.midi)] })).filter(x => x.midi != null);
    }
    keep();
    draw();
  }
  function setBars(n) {
    if (n === st.bars) return;
    mark();
    eachClip(c => resizeClip(c, n));
    st.bars = n;
    keep();
    draw();
  }
  // A groove's chip: one of the genre's beats, playing (its own chip again: another one).
  function setGroove(g) {
    st.groove = g;
    atPace();
    autoWrite();
  }
  // How fast its songs go, unless the pieces say, or 進階 has set a tempo by hand.
  function atPace() {
    if (api.hasKit() || (st.own && !easy())) return;
    st.own = false;
    api.setTempo(paceOf(st.groove));
  }
  // 🎲: drums, a beat in another groove; notes, another melody in the key.
  dice.onclick = () => {
    if (st.mode === 'drums') return setGroove(otherGroove(st.groove)), showChip();
    autoWrite();
  };
  tonicSel.addEventListener('change', () => setKey({ tonic: +tonicSel.value, minor: keyNow().minor }));
  const setTempo = v => {
    if (v >= 60 && v <= 200) api.setTempo(Math.round(v)), (st.own = true), keep();
    tempoIn.value = api.tempo();
  };
  tempoIn.addEventListener('change', () => setTempo(Math.round(+tempoIn.value)));
  const taps = tapper();
  tapBtn.onclick = () => {
    const t = taps.tap();
    if (t) setTempo(Math.min(200, Math.max(60, t)));
  };
  // (Swing, the 808's pitch and the kit are the patterns' together.)
  const sameSound = () => {
    const c = clip();
    for (const x of bank().pats) Object.assign(x, c.kind === 'drums' ? { swing: c.swing, shuffle: c.shuffle, pitch: c.pitch, kit: c.kit } : { swing: c.swing, shuffle: c.shuffle });
  };
  swingIn.addEventListener('input', () => {
    clip().swing = +swingIn.value;
    sameSound();
    swingVal.textContent = `${Math.round(clip().swing * 100)}%`;
    keep();
  });
  // A hit's level, on the grid: 0 none, else 1 normal, 2 accent, 3 soft.
  const levelAt = (r, s) => (st.mode === 'drums' ? clip().steps[r][s] || 0 : (n => (n ? n.lv || 1 : 0))(clip().notes.find(x => x.midi === r && x.step === s)));
  function setLevel(r, s, lv, noMark = false) {
    if (!noMark) mark();
    const c = clip();
    if (st.mode === 'drums') c.steps[r][s] = lv;
    else {
      const at = c.notes.findIndex(x => x.midi === r && x.step === s);
      if (!lv) at >= 0 && c.notes.splice(at, 1);
      else {
        const n = at >= 0 ? c.notes[at] : (c.notes.push({ step: s, midi: r, len: NOTE_LEN[st.inst] || 2, ...(st.chord ? { chord: true } : {}) }), c.notes[c.notes.length - 1]);
        if (lv === 1) delete n.lv;
        else n.lv = lv;
        c.key = keyNow();
      }
    }
    keep();
    paintCells();
    if (lv) audition(r, lv, noMark);
  }
  const easy = () => Boolean(api.simple?.());
  const flip = (r, s) => {
    const was = levelAt(r, s);
    return st.mode === 'drums' ? tapHit(was, easy()) : was ? 0 : 1;
  };
  // (A tap is handled on the lift, below; a click with no pointer is the keyboard's.)
  grid.addEventListener('click', e => {
    const b = e.target.closest('.cell');
    if (!b || e.detail) return;
    const r = rows()[+b.dataset.r];
    const s = +b.dataset.s;
    setLevel(r, s, flip(r, s));
  });
  // A long press (or a right click): the hit's level, from a menu.
  let press = 0;
  let held = false;
  let from = null;
  function levelMenu(b) {
    const r = rows()[+b.dataset.r];
    const s = +b.dataset.s;
    const was = levelAt(r, s);
    menu(b, [
      ...LEVELS.map(lv => ({ label: W(...LEVEL_NAMES[lv]), icon: was === lv ? 'check' : '', onClick: () => setLevel(r, s, lv) })),
      ...(was ? ['divider', { label: W('拿掉', 'Remove'), icon: 'close', danger: true, onClick: () => setLevel(r, s, 0) }] : [])
    ]);
  }
  // A press: a tap flips the cell on lift; slid along its lane, it paints (every cell passed takes the first's new state,
  // one undo step for the stroke); held, the level menu.
  let stroke = null;
  const cellAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('.cell');
  grid.addEventListener('pointerdown', e => {
    const b = e.target.closest('.cell');
    if (!b || e.button || stroke) return;
    held = false;
    from = [e.clientX, e.clientY];
    const r = rows()[+b.dataset.r];
    stroke = { id: e.pointerId, b, r, lane: b.dataset.r, to: flip(r, +b.dataset.s), painting: false, gone: false };
    clearTimeout(press);
    press = setTimeout(() => ((held = true), (stroke = null), levelMenu(b)), 450);
  });
  grid.addEventListener('pointermove', e => {
    if (!stroke || e.pointerId !== stroke.id || !from) return;
    if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) <= 10) return;
    clearTimeout(press);
    const c = cellAt(e.clientX, e.clientY);
    if (!stroke.painting) {
      // (Off its lane: a scroll, not a stroke.)
      if (!c || c.dataset.r !== stroke.lane) return void (stroke.gone = true);
      stroke.painting = true;
      mark();
      setLevel(stroke.r, +stroke.b.dataset.s, stroke.to, true);
    }
    if (c && c.dataset.r === stroke.lane && levelAt(stroke.r, +c.dataset.s) !== stroke.to) setLevel(stroke.r, +c.dataset.s, stroke.to, true);
  });
  grid.addEventListener('pointerup', e => {
    clearTimeout(press);
    const s0 = stroke;
    if (!s0 || e.pointerId !== s0.id) return;
    stroke = null;
    if (!s0.painting && !s0.gone && !held) setLevel(s0.r, +s0.b.dataset.s, s0.to);
  });
  for (const t of ['pointercancel', 'pointerleave']) grid.addEventListener(t, () => (clearTimeout(press), (stroke = null)));
  grid.addEventListener('contextmenu', e => {
    const b = e.target.closest('.cell');
    if (!b) return;
    e.preventDefault();
    if (!held) levelMenu(b);
  });
  // 自動編: a clip from the songbook, in the groove (or the key), played (`play`) as it loops.
  const written = mode => (mode === 'drums' ? beatOf(st.groove, ++seed, st.bars) : tuneOf(keyNow(), st.inst, ++seed, st.bars, st.groove));
  function autoWrite(play = true) {
    mark();
    setClip(written(st.mode));
    sameSound();
    keep();
    draw();
    if (play && !playing) start();
  }
  clearBtn.onclick = () => {
    mark();
    const was = clip();
    setClip(st.mode === 'drums' ? { ...emptyDrums(st.bars), swing: was.swing, pitch: was.pitch, kit: was.kit } : { ...emptyNotes(st.inst, st.bars, keyNow()), swing: was.swing });
    keep();
    drawControls();
    paintCells();
    undoToast(W('已清除這一段', 'Grid cleared'), () => undoBtn.onclick());
  };
  undoBtn.onclick = () => {
    const was = undo.pop();
    if (!was) return;
    const raw = JSON.parse(was);
    const bars = raw.pats?.[0]?.bars;
    const b = bankOf(raw, st.mode, bars);
    if (!b) return;
    st[st.mode] = b;
    // (The other patterns follow the length back.)
    st.bars = bars;
    eachClip(c => (c.bars === bars ? c : resizeClip(c, bars)));
    keep();
    draw();
  };
  copyBtn.onclick = () => {
    mark();
    setClip(copyFirstBar(clip()));
    keep();
    paintCells();
  };
  chordBtn.onclick = () => {
    st.chord = !st.chord;
    keep();
    drawControls();
  };
  const clipName = c => (c.kind === 'drums' ? `${W('鼓組', 'Drums')} ${name(STYLE_NAMES, st.groove)}` : `${name(INSTRUMENT_NAMES, c.inst)} ${NOTE_NAMES[keyNow().tonic]}${keyNow().minor ? 'm' : ''}`);
  saveBtn.onclick = () => {
    const c = JSON.parse(JSON.stringify(clip()));
    const n = shelf.filter(x => x.name.startsWith(clipName(c))).length + 1;
    shelf = [{ name: `${clipName(c)}${n > 1 ? ` ${n}` : ''}`, at: Date.now(), clip: c }, ...shelf].slice(0, MOST_SHELF);
    write(SHELF, shelf);
    drawShelf();
    toast(W('已收藏到下方的收藏架', 'Saved to the shelf below'));
  };
  midiBtn.onclick = () => {
    const c = chainOf(bank());
    const bytes = midiFile({ bpm: api.tempo(), tracks: clipTracks(c, clipName(c)) });
    download(new Blob([bytes], { type: 'audio/midi' }), `${fileName(clipName(c))}.mid`);
  };
  function openKept(k) {
    const x = shelf[k];
    if (!x) return;
    mark();
    st.mode = x.clip.kind === 'drums' ? 'drums' : 'notes';
    const c = clipOf(x.clip);
    setClip(c);
    st.bars = c.bars;
    eachClip(p => (p.bars === c.bars ? p : resizeClip(p, c.bars)));
    if (st.mode === 'notes') {
      st.inst = c.inst;
      if (c.key) st.key = c.key;
      for (const p of st.notes.pats) Object.assign(p, { inst: c.inst, key: c.key });
    }
    sameSound();
    modeSeg.set(st.mode);
    keep();
    draw();
    panel.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }
  function shelfMenu(k, anchor) {
    menu(anchor, [
      { label: W('存成片段', 'Save as piece'), icon: 'plus', onClick: () => addClip(clipOf(shelf[k].clip)) },
      { label: W('刪除', 'Delete'), icon: 'trash', danger: true, onClick: () => dropKept(k) }
    ]);
  }
  function dropKept(k) {
    const gone = shelf[k];
    if (!gone) return;
    shelf = shelf.filter((_, j) => j !== k);
    write(SHELF, shelf);
    drawShelf();
    undoToast(W(`已刪除「${gone.name}」`, `“${gone.name}” deleted`), () => {
      shelf = [...shelf.slice(0, k), gone, ...shelf.slice(k)];
      write(SHELF, shelf);
      drawShelf();
    });
  }
  // A toast with 復原 for about 5 seconds.
  const undoToast = (text, back) => toast(text, { ms: 5000, action: { label: W('復原', 'Undo'), onTap: back } });
  // (With the kit it is heard on, once that and its instrument are here.)
  const withKit = c => JSON.parse(JSON.stringify(c.kind === 'drums' ? { ...c, kit: kitOf(c) } : c));
  async function addClip(c) {
    stop();
    const one = withKit(c);
    await soundsOf([one]);
    const n = api.add(one);
    toast(W(`已加進 ${n} 個片段（在「做歌」）`, `Added ${n} piece${n === 1 ? '' : 's'} (in Make)`));
    drawControls();
  }
  // 做成歌: every part with something in it goes in as a piece (in place of what the last 做成歌 put there), then 做歌 makes the batch.
  addBtn.onclick = async () => {
    stop();
    addBtn.disabled = true;
    const all = [st.drums, st.notes].filter(b => !b.chain.every(i => clipEmpty(b.pats[i]))).map(b => withKit(chainOf(b)));
    await soundsOf(all);
    api.addSong(all);
    addBtn.disabled = false;
    api.goMake({ run: true });
  };
  moreAct.onclick = () =>
    menu(moreAct, [
      { label: W('存成片段', 'Save as piece'), icon: 'plus', onClick: () => addClip(chainOf(bank())) },
      { label: W('收藏這段', 'Keep this part'), icon: 'heart', onClick: () => !clipEmpty(clip()) && saveBtn.onclick() },
      'divider',
      { label: W('清除', 'Clear'), icon: 'trash', danger: true, onClick: () => !clipEmpty(clip()) && clearBtn.onclick() }
    ]);

  // ---- Patterns and the chain ----
  function drawPatterns() {
    const b = bank();
    patSeg.replaceChildren(
      ...b.pats.map((_, k) => h('button', { type: 'button', 'aria-pressed': String(b.at === k), 'aria-label': W(`段落 ${PAT_NAMES[k]}`, `Pattern ${PAT_NAMES[k]}`), text: PAT_NAMES[k], onclick: e => (b.at === k ? patMenu(k, e.currentTarget) : showPattern(k)) })),
      ...(b.pats.length < MOST_PATS ? [h('button', { type: 'button', text: '+', 'aria-label': W('新增一段', 'New pattern'), onclick: () => newPattern() })] : [])
    );
    chainRow.hidden = !many();
    chainSub.textContent = W(`${b.chain.length} 段 · ${b.chain.length * st.bars} 小節`, `${b.chain.length} × ${st.bars} = ${b.chain.length * st.bars} bar${b.chain.length * st.bars > 1 ? 's' : ''}`);
    loopSeg.replaceChildren(
      ...[
        ['pat', W('播這段', 'Play one')],
        ['chain', W('播串接', 'Play chain')]
      ].map(([id, label]) => h('button', { type: 'button', 'aria-pressed': String(st.loop === id), text: label, onclick: () => ((st.loop = id), keep(), drawPatterns(), playing && restart()) }))
    );
    chainSlots.replaceChildren(
      ...b.chain.map((i, k) => h('button', { class: 'slot', type: 'button', 'data-k': String(k), text: PAT_NAMES[i], 'aria-label': W(`第 ${k + 1} 段：${PAT_NAMES[i]}，點一下換`, `Slot ${k + 1}: ${PAT_NAMES[i]}, tap to change`), onclick: () => chainEdit(c => (c[k] = (c[k] + 1) % b.pats.length)) })),
      h('button', { class: 'slot edit', type: 'button', text: '−', 'aria-label': W('拿掉最後一段', 'Remove the last'), disabled: b.chain.length < 2, onclick: () => chainEdit(c => c.pop()) }),
      h('button', { class: 'slot edit', type: 'button', text: '+', 'aria-label': W('再接一段', 'Add one'), disabled: b.chain.length >= MOST_CHAIN, onclick: () => chainEdit(c => c.push(b.at)) })
    );
  }
  function chainEdit(fn) {
    mark();
    fn(bank().chain);
    keep();
    drawPatterns();
    paintCells();
  }
  function showPattern(k) {
    bank().at = k;
    keep();
    drawControls();
    paintCells();
  }
  // A new pattern starts as a copy of the one shown, and joins the chain's end.
  function newPattern() {
    const b = bank();
    if (b.pats.length >= MOST_PATS) return;
    mark();
    b.pats.push(JSON.parse(JSON.stringify(clip())));
    b.at = b.pats.length - 1;
    if (b.pats.length === 2 && b.chain.length === 1) b.chain = [0, 1];
    else if (b.chain.length < MOST_CHAIN) b.chain.push(b.at);
    keep();
    drawControls();
    paintCells();
  }
  function patMenu(k, anchor) {
    menu(anchor, [
      ...(bank().pats.length < MOST_PATS ? [{ label: W('複製成新的一段', 'Copy as a new one'), icon: 'copy', onClick: () => newPattern() }] : []),
      { label: W('刪除這段', 'Delete this one'), icon: 'trash', danger: true, onClick: () => (bank().pats.length > 1 ? (mark(), (st[st.mode] = dropPattern(bank(), k)), keep(), drawControls(), paintCells()) : toast(W('至少要留一段', 'Keep at least one'))) }
    ]);
  }

  // ---- Sound: each hit or note made once (at the phone's rate), then scheduled ----
  // What the two parts play, brought in as they change; till it is here, and offline, sounds made on the spot. (A beat from
  // before the kits, or one started from nothing, is on the groove's own.)
  const kitOf = c => c.kit || kitFor(st.groove);
  const buffers = new Map();
  let got = '';
  function bring() {
    const drums = st.drums.pats[st.drums.at], notes = st.notes.pats[st.notes.at], want = `${kitOf(drums)} ${notes.inst}`;
    if (got === want) return;
    got = want;
    soundsOf([{ kind: 'drums', kit: kitOf(drums) }, notes], 60000).then(() => got === want && buffers.clear());
  }
  function buffer({ inst, midi, len, vel }, kit) {
    const c = api.audio(), drum = ALL_DRUMS.includes(inst), hold = drum ? 0.25 : ((len || 1) / 4) * (60 / api.tempo()), key = `${drum ? kit : ''}|${inst}|${midi}|${hold}|${vel}`;
    if (!buffers.has(key)) {
      if (buffers.size > 300) buffers.clear();
      const x = withKit(drum ? kit : null, () => voice(inst, midi, c.sampleRate, hold, vel)), b = c.createBuffer(1, x.length, c.sampleRate);
      b.getChannelData(0).set(x);
      buffers.set(key, b);
    }
    return buffers.get(key);
  }
  // Everything out through one curve, straight as far as 0.75 of full and then rounding off, so a full beat under a tune never crackles.
  let out = null;
  function bus(c) {
    if (out?.context === c) return out;
    const half = c.createGain(), shape = c.createWaveShaper(), N = 2049;
    half.gain.value = 0.4;
    shape.curve = Float32Array.from({ length: N }, (_, i) => { const x = ((2 * i) / (N - 1) - 1) * 2.5 * 0.8, y = Math.abs(x); return Math.sign(x) * (y <= 0.75 ? y : 0.75 + 0.23 * Math.tanh((y - 0.75) / 0.23)); });
    half.connect(shape).connect(c.destination);
    return (out = half);
  }
  const live = liveNotes(); // the play's notes, let go at ■
  function fire(hit, kit, when, level = 1, played = false) {
    const c = api.audio();
    const src = c.createBufferSource();
    src.buffer = buffer(hit, kit);
    const g = c.createGain();
    g.gain.value = hit.gain * level;
    src.connect(g).connect(bus(c));
    src.start(when);
    if (played) live.add(src, g);
  }
  // A tap heard at once.
  function audition(r, lv = 1, force = false) {
    if (playing && !force) return;
    const c = clip();
    const one = st.mode === 'drums' ? { ...emptyDrums(1), pitch: c.pitch, steps: { [r]: [lv] } } : { ...c, notes: [{ step: 0, midi: r, len: NOTE_LEN[st.inst] || 2, chord: st.chord, lv }] };
    for (const x of stepHits(one, 0)) fire(x, kitOf(c), 0);
  }
  let playing = false;
  let timer = 0;
  let nextStep = 0;
  let nextTime = 0;
  let raf = 0;
  const queue = [];
  function start() {
    api.quiet();
    const c = api.audio();
    playing = true;
    nextStep = 0;
    nextTime = c.currentTime + 0.06;
    queue.length = 0;
    timer = setInterval(schedule, 25);
    schedule();
    raf = requestAnimationFrame(paintNow);
    paintPlay();
    api.live?.(true, { title: W('樂器', 'Instruments'), stop });
  }
  function stop() {
    if (!playing) return;
    playing = false;
    clearInterval(timer);
    live.stop(api.audio().currentTime);
    cancelAnimationFrame(raf);
    api.live?.(false);
    for (const b of panel.querySelectorAll('.now')) b.classList.remove('now');
    shownStep = -1;
    paintPlay();
  }
  // The same hits renderClip makes (stepHits, swingOf), ahead of the clock.
  function schedule() {
    const c = api.audio();
    const per = 60 / api.tempo() / 4;
    const cl = heard();
    const n = STEPS * cl.bars;
    // (Back from a stretch the phone held the clock up, locked or in another
    // app: the steps it missed are let go, not played all at once.)
    if (nextTime < c.currentTime - 0.05) {
      const k = Math.ceil((c.currentTime - nextTime) / per);
      nextTime += k * per;
      nextStep += k;
    }
    while (nextTime < c.currentTime + api.ahead(0.12)) {
      const s = nextStep % n;
      const at = nextTime + swingOf(cl, s) * per;
      for (const x of stepHits(cl, s)) fire(x, kitOf(cl), at, 1, true);
      // (The other part plays under it, a little softer, so the beat and the tune are always heard together.)
      const oc = otherPart(st);
      if (oc) {
        const o = s % (STEPS * oc.bars);
        const at2 = nextTime + swingOf(oc, o) * per;
        for (const x of stepHits(oc, o)) fire(x, kitOf(oc), at2, 0.6, true);
      }
      queue.push([nextTime, s]);
      nextTime += per;
      nextStep += 1;
    }
  }
  let shownStep = -1;
  function paintNow() {
    if (!playing) return;
    const t = api.audio().currentTime;
    while (queue.length > 1 && queue[1][0] <= t) queue.shift();
    const s = queue[0]?.[0] <= t ? queue[0][1] : -1;
    if (s !== shownStep) {
      for (const b of panel.querySelectorAll('.now')) b.classList.remove('now');
      // (Playing the chain: the step lit when it's the pattern shown, and the chain's place.)
      const per = STEPS * st.bars;
      const k = st.loop === 'chain' && many() ? Math.floor(s / per) : -1;
      if (s >= 0 && (k < 0 || bank().chain[k] === bank().at)) for (const b of grid.querySelectorAll(`[data-s="${s % per}"]`)) b.classList.add('now');
      if (s >= 0 && st.bars > 1) pager.querySelector(`[data-bar="${Math.floor((s % per) / STEPS)}"]`)?.classList.add('now');
      if (k >= 0) chainSlots.querySelector(`.slot[data-k="${k}"]`)?.classList.add('now');
      shownStep = s;
    }
    raf = requestAnimationFrame(paintNow);
  }
  function restart() {
    stop();
    start();
  }
  function paintPlay() {
    playBtn.classList.toggle('on', playing);
    playBtn.setAttribute('aria-label', playing ? W('停止', 'Stop') : W('播放', 'Play'));
    playBtn.innerHTML = playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>';
  }
  playBtn.onclick = () => (playing ? stop() : start());

  // (簡單 starts from 自動編: an empty grid, drums or melody, gets one written, waiting for ▶.)
  function fresh() {
    if (api.simple?.()) {
      // (Both parts written, so the first ▶ is a beat with a tune.)
      for (const [mode, b] of [['drums', st.drums], ['notes', st.notes]]) {
        if (!b.chain.every(i => clipEmpty(b.pats[i]))) continue;
        if (mode === 'drums') atPace();
        b.pats[b.at] = written(mode);
      }
      sameSound();
      keep();
    }
    draw();
  }
  draw();
  return {
    shown: () => {
      open = true;
      fresh();
      bring();
      showChip(false);
    },
    hidden: () => stop(),
    stop,
    playing: () => playing
  };
}
