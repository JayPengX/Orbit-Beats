// Orbit Beats (was Passion Beats): beat pieces in (one recording, a pack of
// sample files, a take from the microphone, or clips made on its own
// instruments), new songs out, made of the pieces and mixed (or exactly as
// recorded, the mixer off). Four tabs: 做歌 (the pieces, a mood, the songs),
// 樂器 (drums and notes to make clips with, lib/studio.mjs), 即興 (the
// pieces as pads, played live and kept as a song, lib/jamview.mjs) and 資料庫
// (the songs kept, on this phone). An Orbit app: the kit draws the loading
// screen, the bar and the tab bar, keeps the app current and opening
// offline; the Orbit Pass keeps the settings, each kit's tempo and roles
// and the styles you keep (your taste); the sound never leaves the phone.
import './testing.mjs';
import { pickHere, recordings, setKits, soundsOf } from './lib/sampleload.mjs';
import { withKit } from './lib/samples.mjs';
import { orbitSession, storedAccount, topActions, installGate, watchUpdates, keepOffline, tabBar, ask } from '#kit/orbit.mjs';
import * as kit from '#kit/orbit.mjs';
import { passSync } from '#kit/pass-sync.mjs';
import { h, sheet, menu, toast, toggle, empty } from './lib/ui.mjs';
import * as ui from './lib/ui.mjs';
import { sectionTimes, sectionIndex, labelFits } from './lib/sections.mjs';
import { SECTIONS, ROLES, keyOf, pieceChroma, parseWav, analyzeRecording, guessRole, batch, encodeWav, zipParts, demoRecording } from './engine.mjs';
import { atRate, splitAll, baseName, planAll, unplanned, beatTempo, cutWay } from './lib/sources.mjs';
import { fingerprint, decode, encode, merge, mergeGame, keptSettings, settingsOf, DEFAULTS, kitEntry, saveLast, loadLast, liked, saveSong, listSongs, deleteSong, getSong, swapSong, dropTemps, tempId, renameSong, forgetLast, saveNamed, deleteNamed, listNamed, renameNamed } from './lib/kits.mjs';
import { songsPlan, songEntry, syncable, soundless, listsChanged, listsPlan } from './lib/songsync.mjs';
import { clipsIn, dropPieces, snapOf, rolesBack, undoStack, namedKit, kitFrom, freeName } from './lib/kitops.mjs';
import { voice, renderClip, DRUM_NAMES, INSTRUMENT_ROLE, INSTRUMENT_NAMES, INSTRUMENTS } from './lib/synth.mjs';
import { coverColor } from './lib/cover.mjs';
import { MIX, mixOf } from './lib/mix.mjs';
import { STYLE_NAMES, STYLE_ORDER, SECTION_NAMES, ROLE_NAMES, BUS_NAMES, TRACK_NAMES, keyName, name } from './lib/names.mjs';
import { tapper } from './lib/tap.mjs';
import { download, shareFile, fileName } from './lib/download.mjs';
import { toFile, toText, fromText } from './lib/project.mjs';
import { maker } from './lib/maker.mjs';
import { libraryView, nameSheet, songKind } from './lib/library.mjs';
import { packSong, packWay, playsWhole, keptAudio, sameSong, slimTo, soundOf, formOf, kindOf, builtIn, mbText, PACKED } from './lib/pack.mjs';
import { mountStudio } from './lib/studio.mjs';
import { mountJam, readSet, setCover } from './lib/jamview.mjs';
import { specOf, setOf } from './lib/jamset.mjs';
import { W, en, lang } from './lib/lang.mjs';
import { shows, levelCss, makeSettings, makeWith, easyMood, EASY_MOODS } from './lib/easy.mjs';
import { titleOf } from './lib/titles.mjs';
import { ownOf, stylesFor } from './lib/own.mjs';
import { tempoOf } from './lib/writer.mjs';
import { MOODS, newSeed, radioId, radioPick, seedFrom, songOf, trackSpec, versionOf, isOld } from './lib/radio.mjs';
import { tasteFrom, grooveItem, LISTEN_DONE, LISTEN_SKIP, LISTENED_OLD, oldListening } from './lib/listen.mjs';
import { mountRadio } from './lib/radioview.mjs';
import { recordsOf } from './lib/game.mjs';
import { TERM_ORDER, TOUR, EXAMPLES, term, info } from './lib/help.mjs';
import { CREDITS } from './lib/credits.mjs';
import * as kitQ from '#kit/orbit.mjs';
import { icon, inner } from './lib/icons.mjs';
import { createPlayer, coverOfTrack } from './lib/player.mjs';
import { mountPlayerView, subOf, onLong, speedText } from './lib/playerview.mjs';
import { mountHome, songRowOf, songListOf, stationCover, isWide, onBoard, songTileOf, songGridOf } from './lib/homeview.mjs';
import { remix, surprise, remixId, remixTitle, kindOfRecipe, baseOf, radioBase, bandBase, retime, clipParts, clipSpan, partOf } from './lib/remix.mjs';
import { remixSheet, clipSheet, PART_NAMES } from './lib/remixview.mjs';
import * as Q from './lib/queue.mjs';
import { LENGTH_MIN, LENGTH_MAX, LENGTH_STEP, LENGTH_PRESETS, askedPlan, clampLength, clock, kitLength } from './lib/length.mjs';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MAX_SONGS = 30;
// Each song's title, from its seed (lib/titles.mjs).
const songTitle = seed => titleOf(seed)[en ? 1 : 0];
const ICON = { play: icon('play'), pause: icon('pause'), heart: icon('heart'), hearted: icon('heart-fill'), more: icon('more') };
document.documentElement.lang = en ? 'en' : 'zh-Hant';
// The page's own words in English (each element's data-en; labels and placeholders too).
if (en) {
  for (const n of document.querySelectorAll('[data-en]')) n.textContent = n.dataset.en;
  for (const n of document.querySelectorAll('[data-en-label]')) n.setAttribute('aria-label', n.dataset.enLabel);
  for (const n of document.querySelectorAll('[data-en-placeholder]')) n.placeholder = n.dataset.enPlaceholder;
}

const q = orbitSession('beats', { lang });
// 簡單 / 進階: one stylesheet rule per control only one of them shows (lib/easy.mjs).
document.head.append(h('style', { text: levelCss() }));

let sources = []; // { name, sr, L, R }: the kit's files (or take, or clips), at one rate
let sr = 48000;
let pieces = [];
let roles = []; // one per piece: as heard, then as set
let edited = new Set(); // pieces whose role was set by hand
let heard = null; // analyzeRecording's: tempo and each piece's analysis
let bpm = 120; // as heard, then as set
let print = ''; // the kit's fingerprint
let songs = []; // this batch: { id, name, info, data, url, bits, recipe }
let busy = false;
// No recording is read (nor a song made) until the Pass has answered: someone at the sign-in screen
// would otherwise download a few MB of instruments for the home tab's warm-ups.
let signedIn;
const inside = new Promise(r => (signedIn = r));
if (storedAccount()) signedIn(); // (signed in on this phone: no wait)
const read = (files, how) => inside.then(() => recordings(files, how));
const make = maker(new URL('./lib/maker.worker.mjs', import.meta.url), { read });
let kitSent = ''; // the kit the maker has: its print, tempo and roles

// ---- What's kept: this phone's copy of the Pass's payload, and the Pass's ----

const KEY = 'orbit-beats';
let kept = decode(
  (() => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  })()
);
let settings = settingsOf(kept.settings, DEFAULTS);
const simple = () => settings.level !== 'pro';
// What songs are made on: Advanced's settings, or Simple's own fixed ones (lib/easy.mjs), never mixed.
// (簡單's 情境 card, if one is picked: a mood of the grooves to make from. Kept on this phone only.)
const MOOD_KEY = 'orbit-beats-make-mood';
let easyPick = (() => {
  try {
    return easyMood(localStorage.getItem(MOOD_KEY));
  } catch {
    return 'all';
  }
})();
const cfg = () => makeWith(settings.level, settings, easyPick);
// The level on the page: body.lv-simple or body.lv-pro.
function applyLevel() {
  document.body.classList.toggle('lv-simple', simple());
  document.body.classList.toggle('lv-pro', !simple());
}
applyLevel();
function setLevel(v) {
  if (settings.level === v) return;
  settings.level = v;
  save();
  applyLevel();
  // (Simple splits on its own settings too: the kit split again only when the two differ.)
  if (sources.length && (makeSettings('simple', settings).silenceDb !== settings.silenceDb || makeSettings('simple', settings).minGap !== settings.minGap)) split();
  update();
  studio?.shown?.();
  jam?.level?.();
  toast(v === 'pro' ? W('進階：所有工具都在', 'Advanced: every tool shown') : W('簡單：只留做歌需要的', 'Simple: just what you need'), { ms: 1600 });
}

// The Pass's copy is read and merged in before anything is written over it (the kit's pass-sync:
// two phones each keeping songs never lose the other's), a change going up 1.5 s later.
// (decode: a copy that can't be read is null, so it's never written over.)
const passCopy = text => {
  try {
    const p = JSON.parse(text || 'null');
    return p === null || p?.v === 1 ? decode(text) : null;
  } catch {
    return null;
  }
};
const pass = passSync(q, { decode: passCopy, encode: () => encode(kept), apply: theirs => takePass(theirs) });
let shareTimer = 0;
function keep(share = true) {
  try {
    localStorage.setItem(KEY, encode(kept));
  } catch {}
  if (share) {
    pass.changed();
    clearTimeout(shareTimer);
    shareTimer = setTimeout(() => pass.sync(), 1500);
  }
}
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && pass.dirty && (clearTimeout(shareTimer), pass.sync()));
const save = () => {
  kept.settings = keptSettings(settings);
  keep();
};
// This kit's tempo and hand-set roles, when either was changed by hand.
function keepKit() {
  if (!print || !heard) return;
  if (!edited.size && bpm === heard.detected) {
    if (kept.kits[print]) delete kept.kits[print];
  } else kept.kits[print] = kitEntry(bpm, roles, edited);
  keep();
}

// ---- Tabs ----

const TABS = ['home', 'create', 'library'];
const TAB_NAMES = { home: ['首頁', 'Home'], create: ['創作', 'Create'], library: ['資料庫', 'Library'] };
const TAB_ICONS = { home: inner('home'), create: inner('create'), library: inner('library') };
// Every screen: the old hashes (#listen #make #studio #jam #library) still open theirs.
const SCREEN_TAB = { home: 'home', listen: 'home', create: 'create', make: 'create', studio: 'create', jam: 'create', library: 'library' };
const SUBS = ['make', 'studio', 'jam'];
const SUB_NAMES = { make: ['做歌', 'Songs'], studio: ['樂器', 'Studio'], jam: ['即興', 'Jam'] };
const tabs = tabBar({
  tabs: TABS.map(id => ({ id, label: name(TAB_NAMES, id), icon: TAB_ICONS[id] })),
  onSelect: (id, o) => showTab(id === 'create' && !o?.again && SUBS.includes(tabNow) ? tabNow : id),
  label: W('分頁', 'Tabs')
});
let tabNow = 'home';
let lengthPaint = () => {};
function showTab(id) {
  id = SCREEN_TAB[id] ? (id === 'listen' ? 'home' : id) : 'home';
  const tab = SCREEN_TAB[id];
  tabs.select(tab);
  tabNow = id;
  const sub = SUBS.includes(id) ? id : '';
  $('panel-create').hidden = tab !== 'create' || Boolean(sub);
  for (const s of SUBS) $(`panel-${s}`).hidden = s !== sub;
  $('subnav').hidden = !sub;
  if (sub) $('subnav-title').textContent = name(SUB_NAMES, sub);
  // (The mini player is out of the way only while 樂器 or 即興 is the one playing, on their own screens.)
  if (id !== 'studio' && id !== 'jam') document.body.classList.remove('own-sound');
  try {
    const hh = `#${sub || tab}`;
    if (location.hash !== hh) history.replaceState(null, '', hh);
  } catch {}
  if (id === 'library') lib.draw();
  if (id === 'create') (hubDraw(), jam?.warm());
  if (id === 'home') radio?.warm();
  if (id === 'studio') studio?.shown();
  else studio?.hidden();
  if (id === 'jam') jam?.shown();
  else jam?.hidden();
}
const firstTab = () => (SCREEN_TAB[location.hash.slice(1)] ? location.hash.slice(1) : 'home');
$('subnav-back').innerHTML = icon('back-chevron');
$('subnav-back').onclick = () => showTab('create');
// A swipe in from the left edge goes back to 創作 from 樂器, 做歌 or 即興, as the chevron does
// (the kit's edgeBack, read with a fallback for an older kit on the phone).
ui.edgeBack?.({ target: () => (SUBS.includes(tabNow) ? $(`panel-${tabNow}`) : null), back: () => showTab('create') });
// The ways to make your own (首頁's 自己做, 創作's tiles under 即興): the kit's tiles, each with a
// live line: the set on the pads, the pieces waiting in 做歌, the instruments, the songs played.
function wayItems() {
  const n = pieces.length;
  const played = gameRecords();
  return {
    jam: { data: { way: 'jam' }, icon: icon('grid'), color: '#e0457b', name: W('即興', 'Jam'), line: name(STYLE_NAMES, readSet().style), onTap: () => showTab('jam') },
    make: { data: { way: 'make' }, icon: icon('note'), color: '#9e4eab', name: W('做歌', 'Songs'), line: n ? W(`${n} 個片段`, `${n} pieces`) : W('內建樂團', 'Built-in band'), onTap: () => showTab('make') },
    studio: { data: { way: 'studio' }, icon: icon('create'), color: '#5856d6', name: W('樂器', 'Studio'), line: W(`${INSTRUMENTS.length} 種樂器`, `${INSTRUMENTS.length} instruments`), onTap: () => showTab('studio') },
    game: { data: { way: 'game' }, icon: icon('trophy'), color: '#ff9500', name: W('節奏遊戲', 'Rhythm game'), line: played ? W(`玩過 ${played} 首`, `${played} played`) : W('今日挑戰', 'Today’s challenge'), onTap: () => game?.open() }
  };
}
// The same ways as rows (創作's starters on a phone; an older kit, its first week without tileGrid).
const wayRows = items => ui.rowCard(items.filter(Boolean).map(x => ({ icon: x.icon, color: x.color, title: x.name, sub: x.line, onClick: x.onTap })));
const waysOf = items => ui.tileGrid?.(items, { cls: 'bt-ways-tiles' }) || wayRows(items);
// 創作 in Orbit's own look (DESIGN §1): its title and a line of facts, then 即興 as the hero in its
// set's colour (Orbit 2, Jay 12-22; the set ready on the pads, its cover small, ▶, the other sets as
// a row of taps), the page lit to match; then 樂器, 做歌 and 節奏遊戲 as tiles, then your songs as
// rows (or, before there are any, ways to begin). Wide: 即興 on the left, the rest beside it.
let hubDraw = () => {};
{
  const cover = h('img', { alt: '', class: 'cr-cover', draggable: 'false' });
  const style = h('span', { class: 'cr-title' });
  const about = h('small', { class: 'cr-sub' });
  // 即興's sets: six genres, each a song of its own taken apart (the same set every time).
  const JAM_SETS = ['kpop', 'hiphop', 'house', 'dnb', 'citypop', 'jazz'].map((style, i) => setOf({ seed: seedFrom(11 + i * 97), style }));
  const openJam = set => {
    showTab('jam');
    if (set) jam?.useSet?.(set);
    jam?.start();
  };
  // (Wide, each set shows its cover over its name: drawn only there.)
  const setChips = JAM_SETS.map(x => h('button', { class: 'q-chip cr-set', type: 'button', 'data-style': x.style, 'aria-pressed': 'false', onclick: () => openJam(x) }, [h('img', { class: 'cr-set-art', alt: '', draggable: 'false' }), h('span', { text: name(STYLE_NAMES, x.style) })]));
  const jamCard = h('section', { class: 'q-hero-card cr-jam' }, [
    h('div', { class: 'cr-jam-top' }, [
      h('button', { class: 'cr-jam-open', type: 'button', onclick: () => showTab('jam') }, [
        cover,
        h('span', { class: 'cr-words' }, [h('span', { class: 'cr-kick' }, [h('span', { class: 'cr-ico', html: icon('grid') }), h('span', { text: W('即興', 'Jam') })]), style, about])
      ]),
      h('button', { class: 'cr-play', type: 'button', 'aria-label': W('開始即興', 'Start jamming'), html: icon('play'), onclick: () => openJam() })
    ]),
    h('p', { class: 'cr-desc', text: W('16 個打擊墊，跟著節奏按', '16 pads over a groove') }),
    h('h3', { class: 'q-list-head cr-sets-head', text: W('換一組', 'Another set') }),
    h('div', { class: 'q-chips cr-sets' }, setChips)
  ]);
  const ways = h('div', { class: 'cr-ways' });
  const side = h('div', { class: 'cr-side' });
  // (The songs just made first, the newest kept ones after: what 做歌 or 即興 made shows up here at once.)
  const mineFirst = () => {
    const fresh = songs.filter(x => !lib.has(x.id));
    return [...fresh, ...[...lib.all()].sort((a, b) => (b.at || 0) - (a.at || 0))].slice(0, 12);
  };
  const open = {};
  // Before there are songs: three ways to begin, one tap each.
  const starters = wide => {
    const last = radio?.recent?.()[0];
    // (Each in the colour of where it goes: 樂器's indigo, a remix's teal, 做歌's purple.)
    const items = [
      { icon: icon('create'), color: '#5856d6', name: W('寫一段 Trap 鼓', 'Write a trap beat'), line: W('在樂器一格一格點出來', 'Tap it out in Studio'), onTap: () => showTab('studio') },
      last && { icon: icon('wave'), color: '#30b0c7', name: W('混音剛聽的歌', 'Remix what you heard'), line: last.title, onTap: () => remixOf(last) },
      { icon: icon('dice'), color: '#9e4eab', name: W('做 6 首歌', 'Make 6 songs'), line: W('用內建的樂團，一次做好', 'On the built-in band, at once'), onTap: () => (showTab('make'), $('go').click()) }
    ];
    return ui.section(W('從這裡開始', 'Start here'), wide ? waysOf(items) : wayRows(items), { cls: 'bt-sec cr-start' });
  };
  hubDraw = () => {
    const set = readSet();
    const spec = specOf(set);
    cover.src = setCover(set, spec.bpm);
    style.textContent = name(STYLE_NAMES, set.style);
    about.textContent = W(`${speedText(spec.bpm)}速 · ${spec.bpm} BPM`, `${speedText(spec.bpm)} · ${spec.bpm} BPM`);
    // (The card in the set's colour, its cover's.)
    const tint = coverColor({ seed: set.seed, style: set.style, bpm: spec.bpm });
    jamCard.setAttribute('style', ui.heroStyle?.(tint) || '');
    for (const c of setChips) c.setAttribute('aria-pressed', String(c.dataset.style === set.style));
    const n = pieces.length;
    // (Wide: 即興 across the top, its sets as covers beside it; the tools side by side under it; your songs as covers.)
    const wide = isWide();
    if (wide) for (const [k, c] of setChips.entries()) if (!c.firstChild.getAttribute('src')) c.firstChild.src = setCover(JAM_SETS[k], specOf(JAM_SETS[k]).bpm);
    const w = wayItems();
    ways.replaceChildren(waysOf([w.studio, w.make, w.game]));
    // (The line: what's yours here, else what there is to make with.)
    const kept = lib.all().length;
    title.setLine?.([kept ? W(`你的歌 ${kept} 首`, `${kept} songs`) : '', n ? W(`${n} 個片段`, `${n} pieces`) : ''].filter(Boolean).join(' · ') || W(`${INSTRUMENTS.length} 種樂器 · ${STYLE_ORDER.length} 種曲風`, `${INSTRUMENTS.length} instruments · ${STYLE_ORDER.length} genres`));
    const songApi = { P, trackMenu: (t, a) => trackMenuOf(t, a), openNow: () => openNowOf() };
    const mine = wide
      ? songGridOf('mine', W('你的歌', 'Your songs'), mineFirst().map(t => songTileOf(songApi, P.track(t))), { more: W('資料庫', 'Library'), onMore: () => showTab('library') })
      : songListOf(open, 'mine', W('你的歌', 'Your songs'), mineFirst().map(t => songRowOf(songApi, P.track(t))), { more: W('資料庫', 'Library'), onMore: () => showTab('library') });
    side.replaceChildren(mine || starters(wide));
    const want = onBoard() ? (mine ? 'board mine' : 'board') : wide ? 'wide' : 'phone';
    if (page.dataset.as !== want) {
      page.dataset.as = want;
      page.className = wide ? 'cr-page cr-wide' : 'q-cols cr-page';
      // (Your songs under 即興 as covers; none yet, the ways to begin under the tools.)
      if (onBoard()) return page.replaceChildren(ui.board({ phone: [jamCard, ways, side], cols3: mine ? [{ span: 2, parts: [jamCard, side] }, [ways]] : [{ span: 2, parts: [jamCard] }, [ways, side]], cols2: [{ span: 2, parts: [jamCard, ways, side] }] }));
      page.replaceChildren(...(wide ? [jamCard, ways, side] : [h('div', { class: 'cr-col' }, [jamCard]), h('div', { class: 'cr-col' }, [ways, side])]));
    }
  };
  const page = h('div', { class: 'q-cols cr-page' });
  const title = ui.navTitle(W('創作', 'Create'));
  $('panel-create').append(title, page);
}

// ---- Settings (做歌) ----

$('styles').innerHTML = STYLE_ORDER.map(s => `<button class="chip" type="button" data-style="${s}" aria-pressed="true">${esc(name(STYLE_NAMES, s))}</button>`).join('');
$('moods').innerHTML = Object.entries(MOODS)
  .map(([id, m]) => `<button class="chip" type="button" data-mood="${id}" aria-pressed="false">${esc(en ? m.en : m.zh)}</button>`)
  .join('');
const smartSwitch = toggle({ checked: settings.smart, label: W('依你的口味', 'Lean to your taste'), onChange: on => ((settings.smart = on), save(), tasteHint()) });
smartSwitch.id = 'smart';
$('smart-slot').replaceWith(smartSwitch);

// 簡單's 情境: four cards (a mood of grooves to make from). A tap picks one, a tap again lets it go.
{
  const cards = EASY_MOODS.map(id =>
    h('button', { class: 'mood-card', type: 'button', 'data-mood': id, 'aria-pressed': String(easyPick === id), 'aria-label': en ? MOODS[id].en : MOODS[id].zh }, [h('span', { class: 'mc-cover' }, [h('img', { alt: '', src: stationCover(id), draggable: 'false' })])])
  );
  const row = h('div', { class: 'stack easy-moods', 'data-ctl': 'make-mood-cards' }, [h('div', { class: 'label' }, [h('span', { text: W('情境', 'Mood') })]), h('div', { class: 'mood-cards' }, cards)]);
  for (const c of cards)
    c.onclick = () => {
      easyPick = easyPick === c.dataset.mood ? 'all' : c.dataset.mood;
      try {
        localStorage.setItem(MOOD_KEY, easyPick);
      } catch {}
      for (const o of cards) o.setAttribute('aria-pressed', String(o.dataset.mood === easyPick));
    };
  $('moods').closest('.stack').after(row);
}
// Which mood the styles are, if any.
const moodFor = styles => Object.entries(MOODS).find(([, m]) => m.styles.length === styles.length && m.styles.every(s => styles.includes(s)))?.[0] || '';
const moodOf = () => moodFor(settings.styles);
function showSettings() {
  lengthPaint();
  $('count').value = settings.count;
  $('silence').value = settings.silenceDb;
  $('gap').value = settings.minGap;
  for (const b of $('styles').children) b.setAttribute('aria-pressed', settings.styles.includes(b.dataset.style));
  const mood = moodOf();
  for (const b of $('moods').children) b.setAttribute('aria-pressed', b.dataset.mood === mood);
  smartSwitch.setAttribute('aria-checked', String(Boolean(settings.smart)));
  tasteHint();
  update();
}
// The styles you keep most: what a batch leans to (依你的口味).
// ♡s (kept.taste, the Pass) and what's listened through or skipped on the
// radio (the family's one engine, the kit's feedback.mjs, kept on the Pass
// too) as one taste (lib/listen.mjs tasteFrom). (Loaded on the side.)
let feedback = null;
// A groove's weight as learnt, at its likely least (one heard by luck isn't one heard ten times).
const SURE = 0.5;
let grooves = null;
const grooveWeight = () => {
  if (!grooves || Date.now() - grooves.at > 60_000) {
    const sc = feedback?.scorer?.('beats', Date.now(), { sure: SURE });
    grooves = { at: Date.now(), of: sc ? style => sc(grooveItem(style)) : () => 0 };
  }
  return grooves.of;
};
import('#kit/feedback.mjs')
  .then(m => {
    feedback = m;
    feedback.keep?.(q, 'beats');
    fromOldListening();
    grooves = null;
    tasteHint();
  })
  .catch(() => {});
// This phone's listening from before the engine, once into it.
function fromOldListening() {
  try {
    const old = JSON.parse(localStorage.getItem(LISTENED_OLD) || 'null');
    if (!old) return;
    // (Its weights were 0.25 a song heard through and 0.2 one skipped: so many songs again.)
    for (const [s, v] of oldListening(old)) {
      const n = Math.min(8, Math.round(Math.abs(v) / (v > 0 ? 0.25 : 0.2)));
      for (let i = 0; i < n; i++) v > 0 ? feedback.picked('beats', grooveItem(s), Date.now(), { from: 'list' }) : feedback.passed?.('beats', grooveItem(s));
    }
    localStorage.removeItem(LISTENED_OLD);
  } catch {}
}
const taste = () => tasteFrom(kept.taste, grooveWeight(), STYLE_ORDER);
function heardSong(style, d) {
  if (!feedback || !/^[a-z]+$/.test(style || '')) return;
  if (d === LISTEN_DONE) feedback.picked('beats', grooveItem(style), Date.now(), { from: 'list' });
  else if (d === LISTEN_SKIP) feedback.passed?.('beats', grooveItem(style));
  grooves = null;
}
const tasteTop = () =>
  Object.entries(taste())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([s]) => name(STYLE_NAMES, s));
function tasteHint() {
  const top = tasteTop();
  $('taste-row').hidden = !top.length;
}
const weights = () => (cfg().smart && Object.keys(taste()).length ? taste() : null);

// 長度: presets and a slider, in minutes and seconds.
{
  const out = h('b', { class: 'len-val', 'data-ctl': 'make-length-slider' });
  const slider = h('input', { 'data-ctl': 'make-length-slider', type: 'range', min: LENGTH_MIN, max: LENGTH_MAX, step: LENGTH_STEP, 'aria-label': W('長度', 'Length') });
  const chips = h('div', { class: 'len-chips' }, LENGTH_PRESETS.map(v => h('button', { class: 'chip', type: 'button', 'data-len': String(v), text: clock(v), 'data-ctl': [60, 120, 180, 240].includes(v) ? null : 'make-length-slider', onclick: () => set(v) })));
  const set = v => {
    settings.length = clampLength(v);
    paint();
    save();
    update();
  };
  const paint = () => {
    out.textContent = clock(settings.length);
    slider.value = settings.length;
    for (const b of chips.children) b.setAttribute('aria-pressed', String(+b.dataset.len === settings.length));
  };
  slider.addEventListener('input', () => set(slider.value));
  paint();
  lengthPaint = paint;
  document.querySelector('[data-ctl="make-count"]').before(h('div', { class: 'stack len-row' }, [h('div', { class: 'sheet-line' }, [h('span', { class: 'label', text: W('長度', 'Length') }), out]), chips, slider]));
}
// What's wrong with the settings, if anything.
function problem() {
  const { count, styles, seed } = cfg();
  // (Simple with no tune in the pieces, or none: the app's own band plays.)
  if (simple()) return '';
  const written = !pieces.length || ownClips();
  if (!(count >= 1 && count <= MAX_SONGS)) return W(`首數要 1 到 ${MAX_SONGS}`, `Songs must be 1 to ${MAX_SONGS}`);
  if (!styles.length) return W('至少選一種鼓的風格', 'Pick at least one drum style');
  if (seed && !(/^\d+$/.test(seed) && +seed <= 4294967295)) return W('種子要是整數', 'Seed must be a whole number');
  if (!written && !roles.some(x => x === 'riff' || x === 'phrase')) return W('需要一段 Riff 或樂句：設一段，或到「樂器」做一段', 'Needs a riff or a phrase: set one, or make one in Studio');
  if (pieces.length && !(bpm >= 40 && bpm <= 250)) return W('速度要 40 到 250 BPM', 'Tempo must be 40 to 250 BPM');
  return '';
}
// The app's own band plays: with no pieces, on the instruments' clips, and in Simple when a recording has no tune in it.
const ownBand = () => !pieces.length || Boolean(ownClips()) || (simple() && !roles.some(x => x === 'riff' || x === 'phrase'));
function update() {
  const { count } = cfg();
  const bad = problem();
  $('count-down').disabled = busy || count <= 1;
  $('count-up').disabled = busy || count >= MAX_SONGS;
  $('error').textContent = bad;
  if (!busy) {
    $('go').removeAttribute('aria-busy');
    $('go').removeAttribute('aria-label');
  }
  if (!busy && simple()) {
    $('go').innerHTML = `${icon('dice')}<span>${W(`做 ${count} 首歌`, `Make ${count} songs`)}</span>`;
    $('go').disabled = false;
  } else if (!busy) {
    $('go').textContent = count >= 1 && count <= MAX_SONGS ? W(`做 ${count} 首`, `Make ${count} song${count === 1 ? '' : 's'}`) : W('做歌', 'Make songs');
    $('go').disabled = !!bad;
  }
}

$('count').addEventListener('input', () => {
  const v = $('count').value.trim();
  settings.count = v === '' ? NaN : Math.round(+v);
  save();
  update();
});
const step = d => {
  settings.count = Math.min(MAX_SONGS, Math.max(1, (settings.count || 0) + d));
  $('count').value = settings.count;
  save();
  update();
};
$('count-down').onclick = () => step(-1);
$('count-up').onclick = () => step(1);
$('styles').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  const s = b.dataset.style;
  const on = settings.styles.includes(s);
  settings.styles = on ? settings.styles.filter(x => x !== s) : STYLE_ORDER.filter(x => x === s || settings.styles.includes(x));
  settings.mood = moodOf();
  save();
  showSettings();
});
$('moods').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  const m = MOODS[b.dataset.mood];
  settings.styles = [...m.styles];
  settings.humanize = m.humanize;
  settings.mood = b.dataset.mood;
  save();
  showSettings();
});
for (const [id, key] of [
  ['silence', 'silenceDb'],
  ['gap', 'minGap']
])
  $(id).addEventListener('input', () => {
    const v = +$(id).value;
    if (Number.isFinite(v) && $(id).value.trim() !== '') settings[key] = v;
    save();
  });

// (Each row its name and control on a line, what it does under them: a sheet is narrower than the page.)
const sheetRow = (label, sub, ctl) => h('div', { class: 'stack sheet-row' }, [h('div', { class: 'sheet-line' }, [typeof label === 'string' ? h('span', { class: 'label', text: label }) : label, ctl]), sub]);
// A word's name with its ⓘ, as a row's label.
const termLabel = id => h('span', { class: 'label' }, [term(id).name, ' ', info(id)]);
// 簡單 / 進階, as a row (更多設定 and the help sheet).
const levelRow = () =>
  sheetRow(
    W('模式', 'Mode'),
    null,
    seg(
      [
        ['simple', W('簡單', 'Simple')],
        ['pro', W('進階', 'Advanced')]
      ],
      settings.level,
      setLevel
    )
  );
// A slider with its value beside it.
function slider({ min, max, step: by, value, text, label, onInput }) {
  const range = h('input', { type: 'range', min, max, step: by, 'aria-label': label });
  range.value = value;
  const val = h('span', { class: 'val', text: text(value) });
  range.addEventListener('input', () => {
    val.textContent = text(+range.value);
    onInput(+range.value);
  });
  return h('div', { class: 'ctl' }, [range, val]);
}
// A two-way choice as the page's segmented buttons.
function seg(items, value, onPick) {
  const el = h(
    'div',
    { class: 'seg' },
    items.map(([v, label]) =>
      h('button', {
        type: 'button',
        'aria-pressed': String(value === v),
        text: label,
        onclick: e => {
          for (const b of el.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
          onPick(v);
        }
      })
    )
  );
  return el;
}

// 更多設定: length, humanize, seed and format, in a sheet.
$('more-settings').onclick = () => {
  const seed = h('input', { class: 'num wide', type: 'text', inputmode: 'numeric', placeholder: W('隨機', 'Random'), autocomplete: 'off', 'aria-label': W('種子', 'Seed') });
  seed.value = settings.seed;
  seed.addEventListener('input', () => {
    settings.seed = seed.value.normalize('NFKC').trim();
    save();
    update();
  });
  const pro = (ctl, el) => (el.setAttribute('data-ctl', ctl), el);
  sheet({
    title: W('更多設定', 'More settings'),
    closeLabel: W('關閉', 'Close'),
    body: h('div', { class: 'card sheet-card' }, [
      levelRow(),
      pro('make-humanize', sheetRow(termLabel('humanize'), h('small', { text: term('humanize').hint }), slider({ min: 0, max: 200, step: 10, value: settings.humanize, text: v => `${v}%`, label: W('人味', 'Humanize'), onInput: v => ((settings.humanize = v), save(), update()) }))),
      pro('make-seed', sheetRow(termLabel('seed'), h('small', { text: term('seed').hint }), seed)),
      pro('make-format', sheetRow(
        W('格式', 'Format'),
        h('small', { text: W('下載和分享的 WAV', 'The WAVs you save and share') }),
        seg(
          [
            [32, W('32 位元浮點', '32-bit float')],
            [16, W('16 位元', '16-bit')]
          ],
          settings.bits,
          v => ((settings.bits = v), save())
        )
      ))
    ])
  });
};

// 混音: the mixer, on by default (lib/mix.mjs); off, the pieces exactly as recorded.
$('mix-settings').onclick = () => {
  const m = settings.mix;
  const set = (k, v) => {
    settings.mix = mixOf({ ...settings.mix, [k]: v });
    save();
    update();
    paint();
  };
  const dbText = v => `${v > 0 ? '+' : ''}${v} dB`;
  const pct = v => `${Math.round(v * 100)}%`;
  const rows = h('div');
  const onSwitch = toggle({ checked: m.on, label: W('混音', 'Mix'), onChange: on => set('on', on) });
  const paint = () => {
    rows.hidden = !settings.mix.on;
  };
  const level = bus => sheetRow(name(BUS_NAMES, bus), null, slider({ min: -24, max: 6, step: 1, value: m[bus], text: dbText, label: name(BUS_NAMES, bus), onInput: v => set(bus, v) }));
  const amount = (k, label, sub) => sheetRow(label, h('small', { text: sub }), slider({ min: 0, max: 1, step: 0.05, value: m[k], text: pct, label, onInput: v => set(k, v) }));
  const sw = (k, label, sub) => sheetRow(label, h('small', { text: sub }), toggle({ checked: m[k], label, onChange: on => set(k, on) }));
  rows.append(
    level('drums'),
    level('hats'),
    level('bass'),
    level('keys'),
    amount('reverb', W('殘響', 'Room'), W('旋律和小鼓的空間', 'Space round the riffs and snare')),
    amount('delay', W('回音', 'Echo'), W('旋律跟著拍子的回音', 'Riffs echoing in time')),
    amount('pump', W('側鏈', 'Pump'), W('貝斯和旋律讓大鼓', 'Bass and riffs duck under the kick')),
    amount('width', W('寬度', 'Width'), W('左右的開闊', 'How wide the stereo is')),
    sw('sweep', W('濾波', 'Sweeps'), W('前奏打開、導歌升起、間奏悶住', 'Intro opens, pre-hook lifts, break muffled')),
    sw('fade', W('淡出', 'Fade out'), W('尾奏慢慢收掉', 'The outro fades away')),
    h('div', { class: 'sheet-line' }, [h('button', { class: 'secondary', type: 'button', text: W('回到預設', 'Back to default'), onclick: () => ((settings.mix = mixOf(MIX)), save(), update(), s.close(), $('mix-settings').click()) })])
  );
  paint();
  const s = sheet({
    title: W('混音', 'Mix'),
    closeLabel: W('關閉', 'Close'),
    body: h('div', { class: 'card sheet-card' }, [sheetRow(termLabel('mix'), h('small', { text: W('關掉：每段跟錄的一模一樣，會爆音的地方照留', 'Off: every piece exactly as recorded, overs and all') }), onSwitch), rows])
  });
};

// ---- 片段 ----

function status(html, kind = '') {
  $('status').hidden = false;
  $('status').className = `status ${kind}`;
  $('status-text').innerHTML = html;
}

// One file: a WAV as it is; anything else the browser plays (m4a, mp3, …) at 48 kHz.
async function readFile(file) {
  const buf = await file.arrayBuffer();
  const wav = parseWav(buf);
  if (wav) return { name: file.name, ...wav };
  return { name: file.name, ...(await decodeAudio(buf)) };
}
async function decodeAudio(buf) {
  const ctx = new OfflineAudioContext(2, 1, 48000);
  const ab = await ctx.decodeAudioData(buf);
  const L = ab.getChannelData(0);
  return { sr: ab.sampleRate, L, R: ab.numberOfChannels > 1 ? ab.getChannelData(1) : L };
}

// New sources (`add`: beside the kit's, else in its place).
async function load(get, add = false) {
  stopPiece();
  status(`<b>${W('讀取中…', 'Reading…')}</b>`, 'busy');
  await new Promise(r => setTimeout(r, 30));
  let fresh;
  try {
    fresh = (await get()).filter(s => s?.L?.length);
  } catch {
    fresh = [];
  }
  if (!fresh.length) {
    if (!sources.length) clearPieces();
    return status(`<b>${W('讀不了這個檔', "Can't read that file")}</b> · ${W('試試 WAV', 'try a WAV')}`, 'bad');
  }
  sources = atRate(add ? [...sources, ...fresh] : fresh);
  sr = sources[0].sr;
  kitShown();
  await listen(sources);
  split();
  saveLast(sources);
}
// The beat of every long stretch with no silences (lib/rhythm.mjs), heard in a worker of its own
// (a few seconds of a song made elsewhere never wait on it, nor it on them), before the kit is cut.
let ears = null;
const splitOpts = () => ({ silenceDb: cfg().silenceDb, minGap: cfg().minGap });
async function listen(list) {
  if (!unplanned(list, splitOpts())) return;
  status(`<b>${W('聽節拍中…', 'Finding the beat…')}</b>`, 'busy');
  ears ||= maker(new URL('./lib/maker.worker.mjs', import.meta.url));
  await planAll(list, splitOpts(), (x, rate) => ears.cuts(x, rate));
}
// The ways in, as the kit stands: 再加檔案 once there is one, 示範 only before.
function kitShown() {
  if (!pieces.length && !$('pieces').children.length) ingredientCards($('pieces'));
  $('resplit').disabled = !sources.length;
  $('add').hidden = !sources.length;
  $('demo').hidden = sources.length > 0;
}
function clearPieces() {
  $('pieces').textContent = '';
  ingredientCards($('pieces'));
  $('clear-all').hidden = $('save-kit').hidden = true;
  pieces = [];
  roles = [];
  heard = null;
  $('tempo-row').hidden = true;
  kitChanged();
  update();
}

function split() {
  if (!sources.length) return;
  stopPiece();
  // (A long stretch whose beat isn't heard yet (the splitting settings changed, a kit put back): cut on
  // its silences for now, then again, by its beat, once it's heard.)
  if (unplanned(sources, splitOpts())) {
    const was = sources;
    listen(was).then(() => was === sources && (split(), keepKit()));
  }
  pieces = splitAll(sources, splitOpts());
  const beat = beatTempo(sources, splitOpts());
  heard = analyzeRecording(pieces, sr, beat ? { bpm: beat } : {});
  print = fingerprint(sources);
  bpm = heard.bpm;
  edited = new Set();
  // This kit's tempo and hand-set roles from the Pass (another phone's, or before).
  const mine = kept.kits[print];
  if (mine && mine.bpm >= 40 && mine.bpm <= 250) bpm = mine.bpm;
  roles = heard.analyses.map(a => guessRole(a, bpm));
  for (const [i, r] of Object.entries(mine?.roles || {}))
    if (+i < roles.length && ROLES.includes(r)) {
      roles[+i] = r;
      edited.add(+i);
    }
  $('bpm').value = bpm;
  $('tempo-row').hidden = !pieces.length;
  kitStatus();
  showPieces();
}
// What the kit is: its pieces, files, rate and length, and the key its riffs are in.
function kitStatus() {
  const len = sources.reduce((s, x) => s + x.L.length, 0) / sr;
  const time = clock(len);
  const nFiles = new Set(sources.map(x => x.name)).size;
  const files = nFiles > 1 ? W(` · ${nFiles} 個檔`, ` · ${nFiles} files`) : '';
  if (!pieces.length) {
    status(`<b>${W('沒有切出片段', 'No pieces')}</b> · ${W('看「切片」', 'see Splitting')}`, 'bad');
    $('split-more').open = true;
    return;
  }
  const key = kitKey();
  // (How it came apart, when it wasn't on silences: by its bars' patterns, or hit by hit.)
  const way = { bars: W(' · 依節拍', ' · by beat'), hits: W(' · 依擊點', ' · by hit'), silence: '' }[cutWay(pieces)];
  status(`<b>${W(`${pieces.length} 個片段`, `${pieces.length} piece${pieces.length === 1 ? '' : 's'}`)}</b>${files}${way} · ${key ? `${esc(keyName(key))} · ` : ''}${time}`);
}
// The kit's key: from the notes of its riffs and phrases (its bass when that's all).
function kitKey() {
  if (!heard) return null;
  const of = want => roles.map((r, i) => (want.includes(r) ? i : -1)).filter(i => i >= 0);
  const use = of(['riff', 'phrase']).length ? of(['riff', 'phrase']) : of(['bass']);
  return keyOf(use.map(i => pieceChroma(pieces[i], sr)));
}

// 簡單's row: ＋ first, then the pieces; with none, the built-in band as a dimmed card (what the songs are made of).
function ingredientCards(grid) {
  const add = h('button', { class: 'ing-add', type: 'button', 'data-ctl': 'make-ingredients', 'aria-label': W('加材料', 'Add'), html: `${icon('plus')}` });
  add.onclick = addSheet;
  const nodes = [add];
  // (Picked, as it is the default: the band's own cover, ringed in the accent.)
  if (!pieces.length) {
    const set = readSet();
    nodes.push(h('div', { class: 'ing-band', 'data-ctl': 'make-ingredients', role: 'img', 'aria-label': W('內建樂團', 'Built-in band') }, [h('img', { alt: '', src: setCover(set, specOf(set).bpm), draggable: 'false' }), h('span', { text: W('內建樂團', 'Built-in band') })]));
  }
  grid.prepend(...nodes);
}
// ＋: the ways in, as big rows.
function addSheet() {
  let s;
  const go = (iconName, label, fn, cls = '') => h('button', { class: `add-row ${cls}`, type: 'button', html: `${icon(iconName)}<span>${esc(label)}</span>`, onclick: () => (fn(), s.close()) });
  const rows = [go('mic', W('用麥克風錄', 'Record'), () => $('record').click()), go('upload', W('選檔案', 'Choose files'), () => (sources.length ? $('more') : $('file')).click()), go('create', W('用樂器寫', 'Write in Studio'), () => showTab('studio'))];
  if (!sources.length) rows.push(go('note', W('試試示範', 'Try the demo'), () => $('demo').click()));
  const body = h('div', { class: 'add-rows' }, rows);
  s = sheet({ title: W('加材料', 'Add'), closeLabel: W('關閉', 'Close'), body });
  // (我的套組 only once a kit is kept: a row that leads nowhere isn't shown.)
  listNamed().catch(() => []).then(all => all.length && body.append(go('library', W('我的套組', 'My kits'), () => setTimeout(() => $('my-kits').click(), 250))));
}

function showPieces() {
  const B = (60 / bpm) * sr;
  const grid = $('pieces');
  const many = sources.length > 1;
  grid.textContent = '';
  pieces.forEach((p, i) => {
    const tile = document.createElement('div');
    const beats = p.L.length / B;
    const from = many ? baseName(sources[p.src]?.name).replace(/^♪\s*/, '') : '';
    tile.className = 'piece';
    tile.dataset.i = i;
    tile.title = from;
    const mineClip = String(sources[p.src]?.name || '').startsWith('♪');
    const short = baseName(sources[p.src]?.name || '').replace(/^♪\s*/, '') || String(i + 1);
    tile.innerHTML = `<button type="button" aria-label="${esc(W(`試聽第 ${i + 1} 段，${beats.toFixed(1)} 拍`, `Play piece ${i + 1}, ${beats.toFixed(1)} beats`))}${from ? ` · ${esc(from)}` : ''}"><b data-ctl="make-piece">${i + 1}</b><span data-ctl="make-piece">${beats < 10 ? beats.toFixed(1) : Math.round(beats)} ${W('拍', 'beats')}</span><span class="ing" data-ctl="make-ingredients">${icon(mineClip ? 'note' : 'wave')}<b>${esc(short)}</b></span></button>
      <select data-ctl="make-roles" aria-label="${esc(W(`第 ${i + 1} 段的角色`, `Piece ${i + 1} role`))}">${ROLES.map(x => `<option value="${x}"${x === roles[i] ? ' selected' : ''}>${esc(name(ROLE_NAMES, x))}</option>`).join('')}</select>
      <button type="button" class="drop" aria-label="${esc(W(`拿掉第 ${i + 1} 段`, `Remove piece ${i + 1}`))}">${icon('close')}</button>`;
    tile.classList.toggle('off', roles[i] === 'off');
    // (A clip made on the instruments: marked ♪.)
    tile.classList.toggle('mine', String(sources[p.src]?.name || '').startsWith('♪'));
    grid.append(tile);
  });
  ingredientCards(grid);
  $('clear-all').hidden = $('save-kit').hidden = !pieces.length;
  kitChanged();
  update();
}
// The kit, its tempo or its roles changed: the jam's pads follow.
function kitChanged() {
  jam?.kit();
  hubDraw();
}

// A new tempo: roles heard again at it (but not ones set by hand), and loop lengths.
function setTempo(v) {
  bpm = Math.round(v * 10) / 10;
  $('bpm').value = bpm;
  if (!heard || !(bpm >= 40 && bpm <= 250)) return update();
  roles = heard.analyses.map((a, i) => (edited.has(i) ? roles[i] : guessRole(a, bpm)));
  showPieces();
  keepKit();
}
$('bpm').addEventListener('change', () => setTempo(+$('bpm').value));
$('bpm-half').onclick = () => setTempo(bpm / 2);
$('bpm-double').onclick = () => setTempo(bpm * 2);
// 點拍子: tap along, the tempo follows from the second tap.
const taps = tapper();
$('bpm-tap').onclick = () => {
  const t = taps.tap();
  if (t) setTempo(t);
};

const pick = (input, add) =>
  input.addEventListener('change', () => {
    const files = [...input.files];
    input.value = '';
    if (files.length) load(async () => (await Promise.all(files.map(f => readFile(f).catch(() => null)))).filter(Boolean), add);
  });
pick($('file'), false);
pick($('more'), true);
$('add').onclick = () => $('more').click();
$('demo').onclick = () => load(async () => [{ name: 'demo', ...demoRecording() }]);
$('to-studio').onclick = () => showTab('studio');
$('resplit').onclick = () => {
  split();
  keepKit();
};
const drop = $('drop');
drop.addEventListener('dragover', e => {
  e.preventDefault();
  drop.classList.add('over');
});
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', e => {
  e.preventDefault();
  drop.classList.remove('over');
  const files = [...e.dataTransfer.files];
  if (files.length) load(async () => (await Promise.all(files.map(f => readFile(f).catch(() => null)))).filter(Boolean));
});

// Recording with the microphone: the phone's own processing off (it would
// eat the gaps and pump the levels); a tap starts, a tap stops, the take is
// split like a file (beside the kit's pieces when there are some).
let recorder = null;
let recTimer = 0;
$('record').onclick = async () => {
  if (recorder) return recorder.stop();
  let stream;
  // (Recording: WebKit's own choice of session, play and record; the music's again once it stops.)
  const was = navigator.audioSession?.type;
  soundAs('auto');
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch {
    if (was) soundAs(was);
    return status(`<b>${W('沒有麥克風權限', 'No microphone')}</b> · ${W('在設定裡允許', 'allow it in Settings')}`, 'bad');
  }
  const chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    clearInterval(recTimer);
    recorder = null;
    if (was && was !== 'auto') soundAs(was);
    $('record').classList.remove('on');
    $('record-text').textContent = W('用麥克風錄', 'Record');
    const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/mp4' });
    const at = new Date();
    load(async () => [{ name: `${W('錄音', 'Take')} ${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`, ...(await decodeAudio(await blob.arrayBuffer())) }], sources.length > 0);
  };
  quiet();
  recorder.start();
  const t0 = Date.now();
  $('record').classList.add('on');
  const tick = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    $('record-text').textContent = `${W('停止', 'Stop')} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  tick();
  recTimer = setInterval(tick, 500);
};
if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') $('record').hidden = true;

// What the app's sound is to iOS (Safari 16.4+'s audio session): music ('playback'), from the first
// sound on, whatever plays it (聽's songs, a song, the pieces, the instruments, the pads). As music it
// plays on locked and in another app, the silent switch doesn't mute it, and WebKit keeps the phone's
// audio session for the page between songs (a song ending with the screen off and the next starting is
// never a new start the phone may refuse; WebKit's MediaSessionManager keeps a session the page named).
// Said at the first sound, never as the app opens: the Home Screen apps share one audio session, so an
// Orbit Beats that hasn't played leaves the others' sounds as they are. The microphone records with
// WebKit's own choice ('auto': play and record) and gives it back after.
function soundAs(type) {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type;
  } catch {}
}
// One sound for the whole app (the pieces, the instruments, the pads): made on the first tap.
// (One another sound takes, a call or Siri, stops what played on it: yieldSound, below. Started again only by a tap.)
let ctx = null;
const audioCtx = () => {
  if (!ctx) {
    if (!recorder) soundAs('playback');
    ctx = new AudioContext();
    ctx.addEventListener?.('statechange', () => ctx.state === 'interrupted' && yieldSound('instruments interrupted'));
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
};
// How far ahead 樂器 and 即興 lay their notes: a moment on the screen (a tap
// heard at once), two seconds off it (locked or in another app, where the
// phone runs the page's clock only now and then).
const ahead = secs => (document.visibilityState === 'hidden' ? 2 : secs);
// 樂器 and 即興 kept going off the screen: iOS lets a page's sound play on
// locked only while it plays something itself, so a near-silent loop plays
// beside them (and the lock screen gets their name and a ⏸ that stops them).
// Made on the first ▶ and taken down at ■, never before: a player made at
// load takes the lock screen's card from 聽 and the songs.
let hum = null;
let humUrl = '';
function humWav() {
  const sr = 8000;
  const n = sr * 12; // twelve seconds, looped (iOS gives its card to longer sound, not a blip)
  const b = new DataView(new ArrayBuffer(44 + n));
  const str = (o, s) => [...s].forEach((ch, i) => b.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF'), b.setUint32(4, 36 + n, true), str(8, 'WAVEfmt '), b.setUint32(16, 16, true), b.setUint16(20, 1, true), b.setUint16(22, 1, true);
  b.setUint32(24, sr, true), b.setUint32(28, sr, true), b.setUint16(32, 1, true), b.setUint16(34, 8, true), str(36, 'data'), b.setUint32(40, n, true);
  // (Not pure silence, which a phone may take for nothing playing: the quietest whisper, far under hearing.)
  for (let i = 0; i < n; i++) b.setUint8(44 + i, i % 2 ? 129 : 127);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
let liveStop = null;
function live(on, o = {}) {
  if (!on) {
    if (liveStop)
      try {
        if (navigator.mediaSession) navigator.mediaSession.playbackState = 'paused';
      } catch {}
    liveStop = null;
    if (hum) {
      hum.pause();
      hum.removeAttribute('src');
      hum.load();
      hum = null;
    }
    return;
  }
  liveStop = o.stop || null;
  if (!hum) {
    hum = new Audio();
    hum.loop = true;
    hum.setAttribute('playsinline', '');
    hum.src = humUrl ||= humWav();
  }
  const card = () => {
    if (!liveStop) return;
    claimSession({ title: o.title || 'Orbit Beats', artist: 'Orbit Beats', play: () => {}, pause: () => liveStop?.(), next: null });
    try {
      if (navigator.mediaSession) navigator.mediaSession.playbackState = 'playing';
      // (No place in a song: the bar a song left on the card is taken away.)
      navigator.mediaSession?.setPositionState?.();
    } catch {}
  };
  card();
  // (Set again once it plays: the card goes to what's playing.)
  hum.play().then(card, () => {});
}
document.addEventListener('pointerdown', () => ctx && ctx.state !== 'running' && ctx.resume().catch(() => {}), true);
// Everything that plays, stopped (before something else plays).
function quiet({ keep: but = '' } = {}) {
  // (Something is about to play: the app's sound is music from here on. Not while the microphone records.)
  if (!recorder) soundAs('playback');
  stopPiece();
  stopExample();
  if (but !== 'radio') radio?.stop();
  if (but !== 'song') stopSong();
  if (but !== 'studio') studio?.stop();
  if (but !== 'jam') jam?.stop();
  // 樂器 or 即興 playing: the mini player (a paused radio song) steps aside, so there's one ▶ on screen. Back with anything else.
  document.body.classList.toggle('own-sound', but === 'studio' || but === 'jam');
}
// Tap a piece to hear it; tap again to stop.
let playing = null;
function stopPiece() {
  if (!playing) return;
  try {
    playing.src.stop();
  } catch {}
  playing.btn.classList.remove('on');
  playing = null;
}
$('pieces').addEventListener('change', e => {
  const tile = e.target.closest('.piece');
  if (!tile) return;
  roles[+tile.dataset.i] = e.target.value;
  edited.add(+tile.dataset.i);
  tile.classList.toggle('off', e.target.value === 'off');
  kitStatus();
  kitChanged();
  update();
  keepKit();
});
$('pieces').addEventListener('click', e => {
  // (One tap takes a piece out, 復原 in the toast; Jay 12-08: "no way to easily remove the clips I added".)
  const drop = e.target.closest('.piece .drop');
  if (drop) return removePiece(+drop.parentNode.dataset.i);
  const btn = e.target.closest('.piece button');
  if (!btn) return;
  const again = playing && playing.btn === btn;
  stopPiece();
  if (again) return;
  quiet();
  const c = audioCtx();
  const p = pieces[+btn.parentNode.dataset.i];
  const ab = c.createBuffer(2, p.L.length, sr);
  ab.getChannelData(0).set(p.L);
  ab.getChannelData(1).set(p.R);
  const src = c.createBufferSource();
  src.buffer = ab;
  src.connect(c.destination);
  src.onended = () => {
    if (playing && playing.src === src) stopPiece();
  };
  src.start();
  btn.style.setProperty('--beat', `${60 / bpm}s`);
  btn.classList.add('on');
  playing = { src, btn };
});

// ---- Taking pieces out, clearing, and kits kept by name ----
//
// Every change to the kit keeps a copy to come back to: a toast with 復原
// for about 5 seconds. A piece is part of a split recording, so what is left
// is rebuilt as sources of its own (lib/kitops.mjs).
const undos = undoStack();
const undoToast = text => toast(text, { ms: 5000, action: { label: W('復原', 'Undo'), onTap: () => restoreKit(undos.pop()?.snap) } });
// Put a kit back (or open another): split again, then its tempo and hand-set roles.
function restoreKit(snap, set) {
  if (!snap) return;
  stopPiece();
  sources = snap.sources;
  if (!sources.length) {
    forgetLast();
    kitShown();
    return clearPieces();
  }
  sr = sources[0].sr;
  kitShown();
  split();
  bpm = snap.bpm;
  $('bpm').value = bpm;
  const back = set ? null : rolesBack(snap, pieces.length);
  if (back) ({ roles, edited } = back);
  else
    for (const [i, r] of Object.entries(set || {}))
      if (+i < roles.length && ROLES.includes(r)) {
        roles[+i] = r;
        edited.add(+i);
      }
  kitStatus();
  showPieces();
  keepKit();
  saveLast(sources);
}
const nowKit = () => snapOf({ sources, roles, edited, bpm });
function removePiece(i) {
  if (!pieces[i]) return;
  undos.push('piece', nowKit());
  const left = dropPieces({ pieces, sources, roles, edited }, new Set([i]));
  restoreKit({ ...left, bpm }, null);
  undoToast(W(`已拿掉第 ${i + 1} 段`, `Piece ${i + 1} removed`));
}
async function clearAll() {
  if (!pieces.length) return;
  const yes = await ask({ title: W('清除全部片段？', 'Clear all pieces?'), body: W('錄音和取樣都會從這裡拿掉。清除後 5 秒內可以復原。', 'Recordings and samples leave the kit. You can undo for 5 seconds.'), ok: W('全部清除', 'Clear all'), cancel: W('取消', 'Cancel'), danger: true, lang });
  if (!yes) return;
  undos.push('all', nowKit());
  restoreKit({ sources: [], roles: [], edited: [], bpm });
  undoToast(W('已清除全部片段', 'All pieces cleared'));
}
function saveKit() {
  if (!pieces.length) return;
  listNamed().catch(() => []).then(all =>
    nameSheet(W('存成套組', 'Save as a kit'), freeName(W('我的套組', 'My kit'), all.map(k => k.name)), async v => {
      try {
        await saveNamed(namedKit({ id: `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: v, sources, roles, edited, bpm, count: pieces.length }));
        toast(W(`已存成「${v}」`, `Saved as “${v}”`));
      } catch {
        toast(W('存不下來：手機空間不夠？', "Couldn't save: is the phone full?"), { tone: 'bad' });
      }
    }, { keep: true })
  );
}
async function kitsSheet() {
  const body = h('div', { class: 'card sheet-card' });
  const s = sheet({ title: W('我的套組', 'My kits'), closeLabel: W('關閉', 'Close'), body });
  const draw = async () => {
    const all = await listNamed().catch(() => []);
    body.replaceChildren(
      all.length
        ? h('ul', { class: 'mine-list' }, all.map(k => h('li', {}, [
            h('div', { class: 't' }, [h('span', { text: k.name }), h('small', { text: `${W(`${k.count} 個片段`, `${k.count} piece${k.count === 1 ? '' : 's'}`)} · ${new Date(k.at).toLocaleDateString(en ? 'en' : 'zh-TW')}` })]),
            h('button', { class: 'mini', type: 'button', text: W('打開', 'Open'), onclick: () => (s.close(), openKit(k)) }),
            h('button', { class: 'mini', type: 'button', html: icon('more'), 'aria-label': W('更多', 'More'), onclick: e => menu(e.currentTarget, [
              { label: W('重新命名', 'Rename'), icon: 'edit', onClick: () => nameSheet(W('重新命名', 'Rename'), k.name, async v => (await renameNamed(k.id, v), draw())) },
              { label: W('刪除', 'Delete'), icon: 'trash', danger: true, onClick: async () => { await deleteNamed(k.id); draw(); toast(W(`已刪除「${k.name}」`, `“${k.name}” deleted`), { ms: 5000, action: { label: W('復原', 'Undo'), onTap: async () => (await saveNamed(k), body.isConnected && draw(), toast(W('已復原', 'Restored'))) } }); } }
            ]) })
          ])))
        : empty({ icon: icon('note'), title: W('還沒有存過套組', 'No kits saved yet'), body: W('把目前的片段存成套組，之後隨時打開。', 'Save the pieces you have now as a kit, and open it any time.') }),
      pieces.length ? h('button', { class: 'primary', type: 'button', text: W('把目前的片段存成套組', 'Save these pieces as a kit'), onclick: () => (s.close(), saveKit()) }) : null
    );
  };
  draw();
}
function openKit(k) {
  // (復原 only with a kit to go back to: opened over no pieces, it took back an
  // older change instead, the kit from before 清除全部 put back over this one.)
  const back = pieces.length > 0;
  if (back) undos.push('open', nowKit());
  const kit = kitFrom(k);
  restoreKit({ sources: kit.sources, roles: [], edited: [], bpm: kit.bpm }, kit.set);
  if (!pieces.length) undos.clear();
  else if (back) undoToast(W(`已打開「${k.name}」`, `Opened “${k.name}”`));
  else toast(W(`已打開「${k.name}」`, `Opened “${k.name}”`), { ms: 2500 });
}
$('clear-all').onclick = clearAll;
$('save-kit').onclick = saveKit;
$('my-kits').onclick = kitsSheet;

// ---- A clip from the instruments, into the kit ----
//
// Rendered at the kit's tempo (the studio's own when there's no kit yet), a
// source of its own; a drum clip brings its drums as one-shots too (大鼓,
// 小鼓, 閉鈸, 808) for the fills and build-ups. Its pieces' roles set by hand
// (a drum loop 鼓組: the songs' groove, as written; a bass line 貝斯, a melody Riff),
// the kit's other hand-set roles and tempo kept.
// (The clip itself goes with its sound: 做歌 writes real songs on it, lib/own.mjs. `auto`: 做成歌's own.)
function addClip(clip, { auto = false } = {}) {
  const had = pieces.length > 0;
  const tempo = had ? bpm : settings.studioBpm;
  const rate = sources[0]?.sr || 48000;
  const n = sources.filter(s => String(s.name).startsWith('♪')).length + 1;
  const made = [];
  if (clip.kind === 'drums') {
    made.push({ src: { name: `♪ ${W('鼓組', 'Drums')} ${n}`, ...renderClip(clip, rate, tempo), whole: true, clip, ...(auto && { auto }) }, role: 'beat' });
    const used = d => (clip.steps[d] || []).some(Boolean);
    const shot = (d, role, midi = 36) => {
      const x = withKit(clip.kit, () => voice(d, midi, rate));
      made.push({ src: { name: `♪ ${name(DRUM_NAMES, d)} ${n}`, sr: rate, L: x, R: x, part: true, ...(auto && { auto }) }, role });
    };
    if (used('kick')) shot('kick', 'kick');
    if (used('snare') || used('clap')) shot(used('snare') ? 'snare' : 'clap', 'snare');
    const tick = ['hat', 'rim', 'shaker', 'snap', 'perc'].find(used);
    if (tick) shot(tick, 'tick');
    if (used('sub')) shot('sub', 'sub', clip.pitch || 33);
  } else made.push({ src: { name: `♪ ${name(INSTRUMENT_NAMES, clip.inst)} ${n}`, ...renderClip(clip, rate, tempo), clip, ...(auto && { auto }) }, role: INSTRUMENT_ROLE[clip.inst] || 'riff' });
  return insertMade(made, tempo, had);
}
// 做成歌: these clips in the kit, in place of the ones it put there last time (what you saved as pieces yourself stays).
function addSong(clips) {
  const old = new Set(pieces.flatMap((p, i) => (sources[p.src]?.auto ? [i] : [])));
  if (old.size === pieces.length && old.size) settings.studioBpm = bpm, save();
  if (old.size) restoreKit({ ...dropPieces({ pieces, sources, roles, edited }, old), bpm });
  for (const c of clips) addClip(c, { auto: true });
}
// The clips the songs are written on, with nothing but the instruments' pieces here; null with a recording among them (those songs are cut from the sound).
const ownClips = () => clipsIn(sources, pieces, roles);
// Sources made on the phone (a clip) into the kit, each with the role its pieces are set to.
function insertMade(made, tempo, had) {
  const before = { roles: [...roles], edited: new Set(edited), bpm, count: pieces.length, at: sources.length };
  stopPiece();
  sources = atRate([...sources, ...made.map(m => m.src)]);
  sr = sources[0].sr;
  kitShown();
  split();
  // The kit's own as it was (its roles set by hand, its tempo), the clip's as made.
  if (had) {
    bpm = before.bpm;
    $('bpm').value = bpm;
    roles = heard.analyses.map((a, i) => (i < before.count && before.edited.has(i) ? before.roles[i] : guessRole(a, bpm)));
    for (const i of before.edited) if (i < before.count) edited.add(i);
  } else {
    bpm = tempo;
    $('bpm').value = bpm;
    roles = heard.analyses.map(a => guessRole(a, bpm));
  }
  pieces.forEach((p, i) => {
    if (p.src >= before.at) {
      roles[i] = made[p.src - before.at].role;
      edited.add(i);
    }
  });
  kitStatus();
  showPieces();
  keepKit();
  saveLast(sources);
  return pieces.length - before.count;
}

// ---- Songs ----

$('legend').innerHTML = SECTIONS.map(s => `<span><i style="background:var(--${s})"></i>${esc(name(SECTION_NAMES, s))}</span>`).join('');

// A song's id: its kit and how it was made (the same song made again is the same song).
// (A remix's speed, opened from its file, its own: else the song it came from, already listed, played instead.)
const recipeId = r => `${r.jam ? `${r.print}:jam:${r.at}` : `${r.print}:${r.seed}:${r.detail ?? ''}:${r.style ?? ''}:${r.plan ? r.plan.map(x => x.join('')).join('.') : ''}:${r.mix?.on === false ? 'raw' : 'mix'}`}${r.speed && r.speed !== 1 ? `:x${Math.round(r.speed * 1000) / 1000}` : ''}`;
const urls = new Map(); // a kept song's sound as a URL, made when first played
const lib = libraryView({
  panel: $('panel-library'),
  row: (song, list) => songRow(song, { lib: true, list }),
  play: song => playRow(song),
  goMake: () => showTab('make'),
  zip: list => zipOf(list, 'Orbit Beats · Library.zip'),
  cover: song => coverOfTrack(P.track(song)),
  songMenu: (song, anchor) => songMenu(song, anchor, true, null),
  recent: () => (radio?.recent() || []).map(t => ({ track: t, cover: radio.coverOf(t), sub: subOf(t) })),
  keepTrack: t => keepOf(t),
  playTrack: t => P.play(t),
  goListen: () => (showTab('home'), P.station('all')),
  // (清單 changed here: onto the Pass.)
  onLists: (was, now) => ((kept.lists = listsChanged(kept.lists, was, now)), keep()),
  // (Everything else kept on this phone, in 資料庫 too: 我的套組, the pieces in 做歌, 節奏遊戲's records.)
  others: async () => {
    const kits = await listNamed().catch(() => []);
    const played = gameRecords();
    return [
      kits.length && { icon: 'wave', title: W('我的套組', 'My kits'), value: kits.length, onClick: () => kitsSheet() },
      pieces.length && { icon: 'cut', title: W('做歌的片段', 'Pieces in Make'), value: pieces.length, onClick: () => showTab('make') },
      played && { icon: 'trophy', title: W('節奏遊戲紀錄', 'Rhythm game records'), value: played, onClick: () => game.open('records') }
    ].filter(Boolean);
  }
});
// How many songs the rhythm game has records of (lib/gameview.mjs keeps them).
function gameRecords() {
  try {
    return recordsOf(JSON.parse(localStorage.getItem('orbit-beats-game.v1') || 'null')).songs.length;
  } catch {
    return 0;
  }
}

// One row: the whole of it plays (a tap on its cover or name), ♡ and ⋯ beside it. On 做歌, the song playing shows its sections under it (tap one to go there).
function songRow(song, { lib: inLib = false, list = null } = {}) {
  const li = h('li', { class: 'song', 'data-id': song.id });
  const info = song.info;
  const what = [clock(info.seconds), info.style ? name(STYLE_NAMES, info.style) : W('即興', 'Jam'), info.bpm ? speedText(info.bpm) : '', simple() ? '' : keyName(info.key)].filter(Boolean);
  const plan = info.plan.map(([t]) => name(SECTION_NAMES, t)).join(', ');
  const play = h('span', { class: 'play' }, [h('img', { class: 'sc', alt: '', src: coverOfTrack(P.track(song)), width: 52, height: 52, loading: 'lazy' }), h('span', { class: 'si', html: ICON.play })]);
  const main = h('button', { class: 'main', type: 'button', 'aria-label': W(`播放 ${song.name}`, `Play ${song.name}`), onclick: () => toggleSong(song) }, [play, h('span', { class: 'what' }, [h('span', { class: 'name', text: song.name }), h('span', { class: 'info' }, what.map(w => h('span', { text: w })))])]);
  const heart = h('button', { class: `act heart${lib.has(song.id) ? ' kept' : ''}`, type: 'button', 'aria-label': lib.has(song.id) ? W('取消收藏', 'Remove from Library') : W('收藏', 'Keep'), 'aria-pressed': String(lib.has(song.id)), html: lib.has(song.id) ? ICON.hearted : ICON.heart, onclick: () => keepSong(song) });
  const more = h('button', { class: 'act', type: 'button', 'aria-label': W('更多', 'More'), html: ICON.more, onclick: e => songMenu(song, e.currentTarget, inLib, list) });
  li.append(h('div', { class: 'line' }, [main, heart, more]));
  // (The section strip is 做歌's: a library list is only songs.)
  if (!inLib) {
    const bar = h('div', { class: 'plan', role: 'group', 'aria-label': plan });
    const total = info.plan.reduce((a, [, n]) => a + n, 0);
    // (The strip's room: the songs' card (the page's column: 688 at most alone, half a wide page beside the settings), less the row and card padding and the play column; on the safe side so no label is cut.)
    const page = (document.querySelector('main')?.clientWidth || Math.min(innerWidth, 440)) - 32;
    const width = (kit.screenFit().wide ? (page - 16) / 2 : Math.min(page, 688)) - 62 - 40;
    sectionTimes(info.plan, info.bpm || bpm).forEach((s, k) => {
      const label = name(SECTION_NAMES, s.type);
      const em = en ? label.length * 0.66 : label.length;
      bar.append(h('button', { type: 'button', class: `sec t-${s.type}`, 'data-k': String(k), style: { flex: String(s.bars), background: `var(--${s.type})`, '--k': String(k) }, 'aria-label': label, text: labelFits(s.bars, total, width, em) ? label : '' }));
      holdable(bar.lastChild, () => toSection(song, s), () => loopSection(song, s));
    });
    li.append(bar);
  }
  onLong(li.querySelector('.line'), () => songMenu(song, more, inLib, list));
  litAt = '';
  if (P?.state()?.track?.id === song.id) markRow(li, true);
  return li;
}
const rowsOf = id => [...document.querySelectorAll(`.song[data-id="${CSS.escape(id)}"]`)];
function markRow(li, on) {
  li.classList.toggle('now', on);
  // (Drawn again only when it changes: this runs at every tick of the time.)
  const si = li.querySelector('.si');
  const s = on ? P.state() : null;
  const want = s?.playing || (s?.busy && s.want) ? 'pause' : 'play';
  if (si && si.dataset.is !== want) (si.dataset.is = want), (si.innerHTML = ICON[want]);
}
function refreshHearts(id) {
  radio?.refresh();
  P?.refresh();
  home?.refresh();
  for (const li of rowsOf(id)) {
    const b = li.querySelector('.heart');
    const k = lib.has(id);
    b.classList.toggle('kept', k);
    b.setAttribute('aria-pressed', String(k));
    b.innerHTML = k ? ICON.hearted : ICON.heart;
  }
}

// The maker has this kit (its pieces, tempo and roles) before it's asked for a song. (`recipe`: what for: one on the app's
// own band needs none of it.)
async function kitToMaker(recipe = null) {
  if (recipe && !['kit', 'jam'].includes(kindOfRecipe(recipe))) return;
  const now = `${print}|${bpm}|${roles.join(',')}`;
  if (kitSent === now) return;
  await make.setKit({ pieces: pieces.map(p => ({ L: p.L, R: p.R })), sr, heard, bpm, roles: [...roles] });
  kitSent = now;
}
// A recipe as this batch's settings make it (a song made from another keeps that one's).
const recipeOf = (over = {}) => {
  const c = cfg();
  const len = kitLength(settings.length, bpm);
  return { print, minBars: len.minBars, maxBars: len.maxBars, styles: [...c.styles], humanize: c.humanize, mix: { ...c.mix }, weights: weights(), detail: null, style: null, plan: len.plan ? askedPlan(over.seed, bpm, settings.length) : null, ...over };
};
// One song made from a recipe: { id, name, info, data, url, bits, recipe }.
async function makeOne(recipe, title) {
  await kitToMaker();
  const bits = cfg().bits;
  const { info, wav } = await make.song(recipe, bits);
  // (Kept with the groove it got instead of the taste it leaned on: made again, for its stems or
  // a variation, it's the same song whatever the taste is by then.)
  const rest = { ...recipe };
  delete rest.weights;
  const made = rest.jam ? rest : { ...rest, style: info.style };
  return { id: recipeId(made), name: title, info, data: wav, url: URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })), bits, recipe: made };
}
// The recipe of a song made from `from`, whatever the settings are now: its
// own length, styles, humanize, mixer and the groove it got.
// (One the band plays: its variation is the next song written on the same pieces, or in the same genre at the same tempo.)
const fromRecipe = (from, over) => ({ ...from.recipe, ...over });
const varied = song => {
  const r = song.recipe.radio;
  if (!r) return fromRecipe(song, { detail: Math.floor(Math.random() * 1e9) });
  const { hook: _, band: __, plan: ___, ...rest } = r;
  return { print: 'radio', radio: { ...rest, seed: newSeed() } };
};

$('go').onclick = () => makeBatch();
// The button while a batch is made: a spinner, nothing else (the list below fills as each song lands).
function goBusy() {
  $('go').innerHTML = icon('spinner', { cls: 'spin' });
  $('go').setAttribute('aria-busy', 'true');
  $('go').setAttribute('aria-label', W('做歌中', 'Making songs'));
}
// A song's place in a batch, before it is made: its cover and name as bars that shimmer.
const skeletonRow = () =>
  h('li', { class: 'song skeleton', 'aria-hidden': 'true' }, [h('div', { class: 'line' }, [h('span', { class: 'main' }, [h('span', { class: 'play' }), h('span', { class: 'what' }, [h('span', { class: 'name' }), h('span', { class: 'info' })])])])]);
// The batch's rows: one place each at once; a song takes its place as it lands, and what's left is cleared at the end.
const placeholders = n => {
  const rows = Array.from({ length: n }, skeletonRow);
  $('songs').append(...rows);
  return { fill: (k, row) => (rows[k]?.isConnected ? rows[k].replaceWith(row) : $('songs').append(row)), clear: () => rows.forEach(r => r.remove()) };
};
// A batch of `count` songs, in place of the last.
async function makeBatch(count = cfg().count) {
  if (ownBand()) return bandBatch(count);
  if (busy || problem() || !pieces.length) return;
  busy = true;
  quiet();
  for (const s of songs) URL.revokeObjectURL(s.url);
  songs = [];
  const { bits, mix } = cfg();
  const seed = cfg().seed ? +cfg().seed : Math.floor(Math.random() * 1e9);
  $('out').hidden = false;
  $('songs').textContent = '';
  $('zip').disabled = true;
  const lean = weights() ? W(` · 依你的口味`, ` · your taste`) : '';
  $('out-meta').textContent = `${bpm} BPM · ${W('種子', 'seed')} ${seed} · ${bits === 32 ? W('32 位元', '32-bit') : W('16 位元', '16-bit')} · ${mix.on ? W('混音', 'mixed') : W('原音', 'raw')}${lean}`;
  $('go').disabled = true;
  update();
  goBusy();
  const list = batch(count, seed);
  const kit = print;
  const rows = placeholders(list.length);
  $('out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  try {
    for (let k = 0; k < list.length; k++) {
      await new Promise(r => setTimeout(r, 0));
      if (print !== kit) break;   // (the kit changed under the batch: what's made stays)
      const song = await makeOne(recipeOf({ seed: list[k].seed }), songTitle(list[k].seed));
      songs.push(song);
      rows.fill(k, songRow(song));
      offerKeep(song);
      // (The first one plays as soon as it's made, unless something else already is; the rest follow it.)
      if (k === 0 && !P.state()?.playing) playRow(song);
      else P.relist(songs.map(x => P.track(x)));
    }
  } catch (e) {
    toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
  }
  rows.clear();
  $('zip').disabled = !songs.length;
  busy = false;
  update();
}

// Songs on the app's own band, each a groove of its own, or with your clips from the instruments in them, at your tempo:
// each another band, tune or form round the same pieces. Known from their recipes, so all are here at once; each is made
// as it's played (or kept, shared, downloaded).
function bandBatch(count) {
  if (busy || problem()) return;
  const { mood, styles, seed: asked } = cfg(), clips = ownClips(), on = clips && stylesFor(clips, styles, bpm, tempoOf), first = Math.floor(Math.random() * on?.length || 0), only = !simple() && styles.length < STYLE_ORDER.length;
  quiet();
  for (const s of songs) URL.revokeObjectURL(s.url);
  songs = [];
  const recent = [];
  for (let k = 0; k < count; k++) {
    const seed = !simple() && asked ? seedFrom(+asked + k) : newSeed();
    let spec;
    if (clips) spec = { seed, mood: 'all', style: on[k % on.length], bpm: Math.round(bpm), own: ownOf(clips, k) };
    else if (only || (!simple() && asked)) spec = { seed, mood: 'all', style: styles[(k + (asked ? +asked : first)) % styles.length] };
    else spec = pickHere(() => radioPick(mood, recent));
    recent.push(spec);
    songs.push(bandSong({ ...spec, seconds: settings.length }));
  }
  $('out').hidden = false;
  $('songs').replaceChildren(...songs.map(x => songRow(x)));
  $('out-meta').textContent = [clips && `${Math.round(bpm)} BPM`, asked && !simple() && `${W('種子', 'seed')} ${asked}`].filter(Boolean).join(' · ');
  $('zip').disabled = false;
  $('out').scrollIntoView({ behavior: 'smooth', block: 'start' });
  offered = [];   // (the batch before is off the list)
  offerKeep(...songs);
  playRow(songs[0]);
  update();
}
// ---- A song on the app's own band (a station's, 做歌's, a remix of one) ----
// Its recipe says all there is to know of it: its sound is made where it's wanted, playing on the radio (lib/player.mjs),
// packed for 資料庫 or handed over. -> { id, name, info, recipe, from } (null: from before 2026-12, known only once
// lib/old has looked: songFor)
function bandSong(spec, { id = radioId(spec), name: title = songTitle(spec.seed), from = 'made', info = songOf(spec) } = {}) {
  return info && { id, name: title, info: { ...info }, recipe: { print: 'radio', radio: { ...spec, v: versionOf(spec.seed) } }, from };
}
// The song of a row or a track (a radio song, a queued one): as it's here, else from its recipe.
async function songFor(x) {
  if (!x.kind) return x;
  const here = songOfTrack(x);
  if (here || x.kind !== 'radio') return here;
  const spec = trackSpec(x);
  const as = { id: x.id, name: x.title, from: x.own ? 'made' : 'radio' };
  return bandSong(spec, as) || make.facts(spec).then(f => bandSong(spec, { ...as, info: { ...f, bpm: x.bpm || f.bpm, seconds: x.seconds || f.seconds } })).catch(() => null);
}

// A song made from another (a variation, another groove, an arrangement), in the batch right under it.
async function another(from, recipe, title) {
  const band = recipe.print === 'radio';
  if (!band && (!heard || from.recipe.print !== print)) return toast(W('要用做這首歌的片段才能變化', 'Needs the pieces this song was made from'), { tone: 'bad' });
  let song;
  try {
    song = band ? bandSong(recipe.radio, { name: title }) : await makeOne(recipe, title);
  } catch (e) {
    return toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
  }
  const at = songs.findIndex(s => s.id === from.id);
  if (at >= 0) songs.splice(at + 1, 0, song);
  else songs.unshift(song);
  offerKeep(song);
  $('out').hidden = false;
  const row = songRow(song);
  const anchor = $('songs').querySelector(`.song[data-id="${CSS.escape(from.id)}"]`);
  if (anchor) anchor.after(row);
  else $('songs').prepend(row);
  $('zip').disabled = false;
  if (tabNow === 'make') row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  else toast(W(`已做好：${song.name}（在「做歌」）`, `Made: ${song.name} (in Make)`));
  playRow(song);
}
const baseTitle = song => song.name.split(' · ')[0];
const nth = base => songs.filter(s => s.name.startsWith(`${base} · `)).length + 1;
// Every song's ⋯, wherever it's opened (a row, a cover, the radio, Now Playing):
// the same actions in the same order, only those that can't apply left out.
//   play · play next · play later | keep · add to playlist · (remove from this playlist) · share
//   | rhythm game · remix · take a clip · (a variation · another groove · arrange: songs of your pieces)
//   | download · (save as file · stems · MIDI) · (rename: kept)
// x: a song (a row) or a track (a radio song, a queued one). np: opened from Now Playing (no 播放).
function songSheet(x, anchor, { np = false, list = null, after = () => {} } = {}) {
  const t = x.kind ? x : P.track(x);
  const song = x.kind ? songOfTrack(x) : x;
  const isKept = lib.has(t.id);
  // (On the app's own band: a level of the game, its parts and its notes to take away. A song of your pieces with those loaded: those too.)
  const band = t.kind === 'radio';
  const can = Boolean(song && ((heard && song.recipe?.print === print && !song.recipe?.jam) || (song.recipe?.radio && !isOld(song.recipe.radio.seed))));
  const pro = settings.level === 'pro';
  const keepIt = async () => (await keepOf(x), after());
  const groups = [
    [
      ...(np ? [] : [{ label: W('播放', 'Play'), icon: 'play', onClick: () => (song && !x.kind ? playRow(song) : P.play(t)) }]),
      { label: W('插播', 'Play next'), icon: 'play_next', onClick: () => P.playNext(t) },
      { label: W('稍後播放', 'Play later'), icon: 'play_later', onClick: () => P.playLater(t) }
    ],
    [
      { label: isKept ? W('從資料庫移除', 'Remove from Library') : W('收藏到資料庫', 'Keep in Library'), icon: isKept ? 'heart-fill' : 'heart', onClick: keepIt },
      {
        label: W('加到清單…', 'Add to playlist…'),
        icon: 'plus',
        onClick: async () => {
          if (!lib.has(t.id)) await keepIt();
          const k = lib.get(t.id);
          if (k) lib.pickList(k);
        }
      },
      ...(list && isKept ? [{ label: W('從這個清單移除', 'Remove from this playlist'), icon: 'close', onClick: () => lib.unlist(list, t.id) }] : []),
      { label: W('分享', 'Share'), icon: 'share', onClick: () => songFor(x).then(s => s && shareSong(s)) }
    ],
    [
      ...(band ? [{ label: W('玩節奏遊戲', 'Play the rhythm game'), icon: 'grid', onClick: () => game.open(t) }] : []),
      { label: W('重新混音', 'Remix'), icon: 'shuffle', onClick: () => remixOf(x) },
      { label: W('取出片段', 'Take a clip'), icon: 'cut', onClick: () => clipOf(x) },
      ...(can
        ? [
            { label: W('變奏一首', 'A variation'), icon: 'refresh', onClick: () => another(song, varied(song), `${baseTitle(song)} · ${W('變奏', 'Var.')} ${nth(baseTitle(song))}`) },
            { label: W('換個鼓…', 'Another groove…'), icon: 'note', onClick: () => pickGroove(song) },
            ...(shows(settings.level, 'make-arrange') ? [{ label: W('編排…', 'Arrange…'), icon: 'grid', onClick: () => arrange(song) }] : [])
          ]
        : [])
    ],
    [
      { label: W('下載', 'Download'), icon: 'download', onClick: () => songFor(x).then(s => s && downloadSong(s)) },
      ...(pro && song && !(song.recipe?.radio || song.recipe?.band) ? [{ label: W('存成檔案', 'Save as file'), icon: 'download', onClick: () => saveProject(song) }] : []),
      ...((can || band) && shows(settings.level, 'make-stems') ? [{ label: W('下載分軌', 'Download stems'), icon: 'grid', onClick: () => songFor(x).then(s => s && stemsOf(s)) }] : []),
      ...((can || (band && !isOld(t.seed))) && shows(settings.level, 'make-midi') ? [{ label: W('匯出 MIDI', 'Export MIDI'), icon: 'note', onClick: () => songFor(x).then(s => s && midiOf(s)) }] : []),
      ...(isKept ? [{ label: W('重新命名', 'Rename'), icon: 'edit', onClick: () => renameKept(lib.get(t.id)) }] : [])
    ]
  ];
  const items = groups.filter(g => g.length).flatMap((g, i) => (i ? ['divider', ...g] : g));
  const secs = song?.info?.seconds || t.seconds;
  const st = song?.info?.style || t.style;
  const sub = [secs ? clock(secs) : '', st ? name(STYLE_NAMES, st) : W('即興', 'Jam')].filter(Boolean).join(' · ');
  menu(anchor, items, { header: { cover: coverOfTrack(t), title: t.title, sub }, scrim: true });
}
const songMenu = (song, anchor, inLib, list = null) => songSheet(song, anchor, { list });
// ---- 重新混音 and 取出片段 (lib/remix.mjs, lib/remixview.mjs) ----

// What a remix starts from: a song (a row) or a track (a radio song, or a queued one). -> { base, kind, note } | null
function remixBase(x) {
  const song = x.kind ? songOfTrack(x) : x;
  if (!song) return x.kind === 'radio' ? { base: radioBase(x), kind: 'radio', note: '' } : null;
  const r = song.recipe;
  const kind = r ? kindOfRecipe(r) : 'kit';
  if (kind === 'radio' || kind === 'band' || (heard && r?.print === print)) return { base: baseOf(r, song.info), kind, note: '' };
  // (Its pieces aren't loaded: the same groove and length, on the app's own band.)
  return { base: bandBase(r || {}, song.info, newSeed()), kind: 'radio', note: W('沒有原本的片段，改用內建樂團', "The original pieces aren't here: using the built-in band") };
}
function remixOf(x) {
  const r = remixBase(x);
  if (!r) return toast(W('找不到這首歌', "Can't find that song"), { tone: 'bad' });
  remixSheet({
    base: r.base,
    note: r.note,
    pick: c => makeRemix(r.base, c, x.kind ? x.title : x.name, x.id)
  });
}
// The song a recipe makes, under a title: { id, name, info, data, url, bits, recipe }.
async function madeFrom(recipe, title, fromId) {
  const kind = kindOfRecipe(recipe);
  let s;
  if (kind === 'radio') {
    const { info, wav } = await make.radioWav(recipe.radio);
    s = { info, data: wav, bits: 16, recipe: { print: 'radio', radio: info.radio } };
  } else if (kind === 'band') {
    const { info, wav } = await make.song(recipe, 16);
    s = { info, data: wav, bits: 16, recipe };
  } else {
    s = await makeOne(recipe, title);
  }
  return { ...s, id: remixId(fromId, recipe), name: title, from: 'remix', url: s.url || URL.createObjectURL(new Blob([s.data], { type: 'audio/wav' })) };
}
async function makeRemix(base, choice, title, fromId) {
  const { recipe, changed } = remix(base, choice === 'surprise' ? surprise(base) : choice);
  if (!changed.length) return toast(W('已經是這樣了', 'Already like that'), { ms: 1400 });
  // (On the app's own band: known at once, made as it plays.)
  let song = kindOfRecipe(recipe) === 'radio' ? bandSong(recipe.radio, { id: remixId(fromId, recipe), name: remixTitle(title), from: 'remix' }) : null;
  if (!song) {
    toast(W('混音中…', 'Remixing…'), { ms: 2500 });
    try {
      song = await madeFrom(recipe, remixTitle(title), fromId);
    } catch (e) {
      return toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
    }
  }
  const old = remixes.findIndex(s => s.id === song.id);
  if (old >= 0) remixes.splice(old, 1);
  remixes.unshift(song);
  offerKeep(song);
  while (remixes.length > 12) {
    const o = remixes.pop();
    if (nowPlaying?.id !== o.id) URL.revokeObjectURL(o.url);
  }
  playRow(song);
}

// A clip from a song: pick a section (and a part), hear it, add it to the clips.
async function clipOf(x) {
  const song = await songFor(x);
  if (!song?.info?.plan?.length) return toast(W('找不到這首歌', "Can't find that song"), { tone: 'bad' });
  const r = song.recipe;
  const kind = r ? kindOfRecipe(r) : 'kit';
  const remake = (kind === 'radio' && r.radio.v === versionOf(r.radio.seed)) || Boolean(heard && r?.print === print && kind !== 'radio' && kind !== 'band');
  let decoded = null;
  if (remake) {
    await kitToMaker(r);
  } else {
    // (Not made again: cut from the sound itself, all of it.)
    try {
      decoded = song.data ? parseWav(song.data) : await keptAudio(await soundFor(lib.get(song.id) || song));
    } catch {}
    if (!decoded) return toast(W('讀不了這首歌', "Can't read that song"), { tone: 'bad' });
  }
  const info = song.info;
  const got = new Map();
  const made = [];
  clipSheet({
    plan: info.plan,
    parts: remake ? clipParts(r) : null,
    stop: () => P.state()?.playing && P.toggle(),
    closed: () => made.forEach(u => URL.revokeObjectURL(u)),
    render: async (k, part) => {
      let out;
      if (remake) out = await make.clip(r, k, part);
      else {
        const sp = clipSpan(info.plan, info.bpm, k, decoded.sr);
        const a = partOf(decoded, 'all', sp.from, sp.to);
        out = { wav: encodeWav(a, 16), seconds: sp.seconds, bars: sp.bars, bpm: info.bpm, peak: a.peak };
      }
      got.set(`${k}:${part}`, out);
      const url = URL.createObjectURL(new Blob([out.wav], { type: 'audio/wav' }));
      made.push(url);
      return { url, seconds: out.seconds, silent: out.peak < 0.003 };
    },
    add: (k, part) => {
      const out = got.get(`${k}:${part}`);
      if (!out) return false;
      addAudioClip({ title: song.name, section: name(SECTION_NAMES, info.plan[k][0]), part, audio: parseWav(out.wav), bpm: out.bpm });
      toast(W('已加到「做歌」的片段，也能在「即興」彈', 'Added to Make songs’ clips, and to Jam’s pads'));
      return true;
    }
  });
}
// A stretch of a song into the kit as one piece to loop (at the kit's tempo, the song's when there is no kit).
function addAudioClip({ title, section, part, audio, bpm: clipBpm }) {
  const had = pieces.length > 0;
  let { sr: csr, L, R } = audio;
  const f = bpm / clipBpm;
  if (had && f > 0.5 && f < 2 && Math.abs(f - 1) > 0.01) ({ L, R } = retime({ L, R, sr: csr }, f));
  const label = [title, section, part === 'all' ? '' : name(PART_NAMES, part)].filter(Boolean).join(' · ');
  const role = { drums: 'beat', bass: 'bass', lead: 'phrase' }[part] || 'riff';
  return insertMade([{ src: { name: `♪ ${label}`, sr: csr, L, R, whole: true }, role }], had ? bpm : Math.round(clipBpm), had);
}
function pickGroove(song) {
  const s = sheet({
    title: W('換個鼓', 'Another groove'),
    closeLabel: W('關閉', 'Close'),
    body: h('div', { class: 'card sheet-card' }, [
      h('p', { class: 'hint', style: { marginTop: '0' }, text: song.recipe.radio ? W('同一段旋律，換成這種風格', 'The same tune, in this genre') : W('同樣的段落和 Riff，換成這種節奏', 'The same sections and riffs, on this groove') }),
      h(
        'div',
        { class: 'chips three' },
        STYLE_ORDER.map(st =>
          h('button', {
            class: 'chip',
            type: 'button',
            'aria-pressed': String(st === song.info.style),
            text: name(STYLE_NAMES, st),
            onclick: () => {
              s.close();
              if (st !== song.info.style) another(song, song.recipe.radio ? remix(baseOf(song.recipe, song.info), { style: st }).recipe : fromRecipe(song, { style: st }), `${baseTitle(song)} · ${name(STYLE_NAMES, st)}`);
            }
          })
        )
      )
    ])
  });
}
// 編排: the song's sections, put in order by their grips (the kit's reorder), repeated, lengthened or taken out; made again with every other choice as it was.
function arrange(song) {
  let plan = song.info.plan.map(([t, n]) => [t, n]);
  const tempo = song.info.bpm || bpm;
  const list = h('ol', { class: 'arr' });
  const total = h('small');
  const draw = () => {
    const bars = plan.reduce((s, [, n]) => s + n, 0);
    total.textContent = W(`${plan.length} 段 · 約 ${clock((bars * 4 * 60) / tempo)}`, `${plan.length} section${plan.length === 1 ? '' : 's'} · about ${clock((bars * 4 * 60) / tempo)}`);
    list.replaceChildren(
      ...plan.map(([t, n], k) => {
        const typeSel = h('select', { class: 'num wide', 'aria-label': W('段落', 'Section') }, SECTIONS.map(x => h('option', { value: x, text: name(SECTION_NAMES, x) })));
        typeSel.value = t;
        typeSel.onchange = () => ((plan[k][0] = typeSel.value), draw());
        const lenSel = h('select', { class: 'num short', 'aria-label': W('小節', 'Bars') }, [...new Set([1, 2, 3, 4, 6, 8, 12, 16, n])].sort((a, b) => a - b).map(x => h('option', { value: String(x), text: String(x) })));
        lenSel.value = String(n);
        lenSel.onchange = () => ((plan[k][1] = +lenSel.value), draw());
        const btn = (txt, label, fn, off = false) => h('button', { class: 'mini', type: 'button', html: icon(txt), 'aria-label': label, disabled: off, onclick: () => (fn(), draw()) });
        return h('li', { 'data-q-key': String(k) }, [
          h('i', { style: { background: `var(--${t})` } }),
          typeSel,
          lenSel,
          h('div', { class: 'ctl' }, [
            btn('copy', W('重複', 'Repeat'), () => plan.splice(k + 1, 0, [...plan[k]]), plan.length >= 24),
            btn('close', W('拿掉', 'Remove'), () => plan.splice(k, 1), plan.length <= 1)
          ]),
          plan.length > 1 ? ui.grip(W(`拖曳排序：${name(SECTION_NAMES, t)}`, `Reorder ${name(SECTION_NAMES, t)}`)) : null
        ]);
      })
    );
  };
  ui.reorder(list, { onChange: keys => ((plan = keys.map(k => plan[Number(k)])), draw()) });
  draw();
  const s = sheet({
    title: W('編排', 'Arrange'),
    closeLabel: W('關閉', 'Close'),
    body: h('div', { class: 'card sheet-card' }, [
      h('p', { class: 'hint', style: { marginTop: '0' }, text: song.recipe.radio ? W('同一首歌，照這個順序', 'The same song, in this order') : W('同樣的 Riff、鼓和人味，照這個順序', 'The same riffs, drums and feel, in this order') }),
      list,
      total,
      h('button', {
        class: 'primary',
        type: 'button',
        text: W('照這樣做一首', 'Make it like this'),
        onclick: () => {
          s.close();
          const order = plan.map(([t, n]) => [t, n]);
          another(song, song.recipe.radio ? { print: 'radio', radio: { ...song.recipe.radio, plan: order } } : fromRecipe(song, { plan: order }), `${baseTitle(song)} · ${W('編排', 'Arr.')} ${nth(baseTitle(song))}`);
        }
      })
    ])
  });
}

// ---- The player: a song at a time (the radio has its own), under lib/player.mjs's queue ----

const audio = new Audio();
audio.preload = 'auto';
let nowPlaying = null; // the song playing from its own file (the radio plays the rest)
let loopAt = null; // { from, to } in seconds: its section held on repeat
let P = null; // lib/player.mjs, made in boot
let home = null;
let trackMenuOf = () => {};
let openNowOf = () => {}; // (Now Playing, once the player's screens are up)
async function urlOf(song) {
  if (song.url) return song.url;
  if (soundless(lib.get(song.id) || song)) await soundNow(lib.get(song.id) || song);
  // (The kept record as it is now: 資料庫瘦身 may have packed it since its row was drawn.)
  if (!urls.has(song.id)) urls.set(song.id, URL.createObjectURL(soundOf(lib.get(song.id) || song)));
  return urls.get(song.id);
}
// A song to its sound, now (the queue's start() comes here): `at` seconds in, or `part` of it on repeat.
async function playSong(song, at = 0, part = null) {
  quiet({ keep: 'song' });
  const turn = ++songTurn;
  if (part || nowPlaying?.id !== song.id) loopAt = part;
  nowPlaying = song;
  audio.loop = P.q.loop === 'one' && !loopAt;
  const url = await urlOf(song);
  if (turn !== songTurn) return;
  audio.src = url;
  audio.currentTime = at;
  // (Safari can keep the last song's time across a new src: set again once it's loaded.)
  audio.addEventListener('loadedmetadata', () => Math.abs(audio.currentTime - at) > 0.5 && (audio.currentTime = at), { once: true });
  // (A play refused, iOS between songs with the screen locked: once more a moment later.)
  await audio.play().catch(() => new Promise(r => setTimeout(r, 300)).then(() => audio.play()).catch(() => {}));
  claimSession({ title: song.name, artist: song.info.style ? name(STYLE_NAMES, song.info.style) : W('即興', 'Jam'), album: 'Orbit Beats', play: () => audio.play(), pause: () => audio.pause() });
  P.songStarted(song);
}
// One of its sections on repeat from now, from its start, or no more (null).
function loopSong(part) {
  loopAt = part;
  audio.loop = !part && P.q.loop === 'one';
  if (part) audio.currentTime = part.from;
}
// A song from a row: it plays, and the list it is in goes on after it (the batch, or what 資料庫 shows).
const remixes = []; // the remixes made this visit (newest first), so the queue can play them
const songOfTrack = t => lib.get(t.id) || songs.find(s => s.id === t.id) || remixes.find(s => s.id === t.id) || null;
function playRow(song, at = 0, part = null) {
  const list = (tabNow === 'library' ? lib.shown() : songs).map(x => P.track(x));
  const track = P.track(song);
  return P.play(track, list.some(x => x.id === track.id) ? Q.listStation(list, track.id) : null, at, part);
}
const toggleSong = song => (P.state()?.track?.id === song.id ? P.toggle() : playRow(song));
// A tap on one of a song's sections (`sec`: { from, to } in seconds): there, playing. While one is held on repeat, the
// one tapped is instead. (Held: that one on repeat, `hold`.)
function toSection(song, { from, to }, hold = false) {
  const s = P.state();
  const on = s?.track?.id === song.id;
  const part = hold || (on && s.loop) ? { from, to } : null;
  if (!on || !s.canSeek) return playRow(song, from, part);
  if (part) P.loopPart(part);
  else P.seek(from);
  if (!s.playing && !s.busy) P.toggle();
}
// (Bumped by every stop: a song still loading when something else starts doesn't start after it.)
let songTurn = 0;
function stopSong() {
  songTurn++;
  if (!audio.paused) audio.pause();
}
function closePlayer() {
  audio.pause();
  nowPlaying = null;
  loopAt = null;
}
// A tap runs tap(); holding for 0.45 s runs hold() (and the tap that follows is dropped).
function holdable(el, tap, hold) {
  let timer = 0, held = false;
  const stop = () => clearTimeout(timer);
  el.addEventListener('pointerdown', () => { held = false; timer = setTimeout(() => { held = true; hold(); }, 450); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, stop);
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', () => { if (!held) tap(); held = false; });
}
// Loop one section: play it from its start and repeat it.
function loopSection(song, sec) {
  toSection(song, sec, true);
  navigator.vibrate?.(15);
  toast(W('重複這一段', 'Repeating this section'), { ms: 1400 });
}
// The rows of the song playing (做歌, 資料庫): ▶ or ❚❚, how far it is, the section it's in and the one on repeat.
let rowOn = null; // the song they're lit for
let litAt = '';
function paintRows() {
  const s = P?.state();
  const id = s?.track?.id || null;
  if (id !== rowOn) {
    for (const li of document.querySelectorAll('.song.now')) markRow(li, false), li.querySelectorAll('.sec.lit, .sec.loop').forEach(x => x.classList.remove('lit', 'loop'));
    (rowOn = id), (litAt = '');
  }
  const rows = id ? rowsOf(id) : [];
  if (!rows.length) return;
  const info = songOfTrack(s.track)?.info;
  const times = info?.plan ? sectionTimes(info.plan, info.bpm || bpm) : [];
  const k = sectionIndex(times, s.t + 0.03);
  const held = s.loop ? sectionIndex(times, s.loop.from + 0.01) : -1;
  const pct = `${s.seconds ? Math.min(100, (s.t / s.seconds) * 100).toFixed(2) : 0}%`;
  const key = `${k}:${held}`;
  for (const li of rows) {
    markRow(li, true);
    li.querySelector('.plan')?.style.setProperty('--at', pct);
    if (key !== litAt) for (const el of li.querySelectorAll('.sec')) el.classList.toggle('lit', el.dataset.k === String(k)), el.classList.toggle('loop', el.dataset.k === String(held));
  }
  litAt = key;
}
// (A section looped is held by the frame, not timeupdate's quarter second.)
// It runs only while a section loop plays, so an idle page never ticks.
let watching = 0;
function watchLoop() {
  watching = 0;
  if (!loopAt || audio.paused) return;
  if (audio.currentTime >= loopAt.to) audio.currentTime = loopAt.from;
  watching = requestAnimationFrame(watchLoop);
}
const watchSoon = () => { if (!watching) watching = requestAnimationFrame(watchLoop); };
for (const ev of ['timeupdate', 'play', 'pause', 'loadedmetadata', 'seeked']) audio.addEventListener(ev, watchSoon);
audio.addEventListener('ended', () => {
  if (loopAt) return void ((audio.currentTime = loopAt.from), audio.play().catch(() => {}));
  P.ended();
});
// Another sound took the phone (a video in Orbit Law, another app, a call, Siri): Orbit Beats yields and
// stays stopped. A song stays paused where it was, 樂器 and 即興 stop; nothing starts itself again, on the
// screen or off it, only a tap in Orbit Beats does (Jay 2026-11-11: "fighting my audio… unacceptable").
// (Every pause the app makes is its own; any other is the phone's.)
let ownPause = false;
{
  const pauseOf = audio.pause.bind(audio);
  audio.pause = () => ((ownPause = true), pauseOf());
}
audio.addEventListener('pause', () => {
  const theirs = !ownPause && !audio.ended && nowPlaying;
  ownPause = false;
  if (!theirs) return;
  kit.rec('beats-yielded', { why: 'song paused by the phone', away: document.visibilityState === 'hidden', session: navigator.audioSession?.state || null });
  try {
    if (navigator.mediaSession) navigator.mediaSession.playbackState = 'paused';
  } catch {}
});
function yieldSound(why) {
  if (!(studio?.playing() || jam?.playing() || playing || example)) return;
  kit.rec('beats-yielded', { why, away: document.visibilityState === 'hidden', session: navigator.audioSession?.state || null });
  stopPiece();
  stopExample();
  studio?.stop();
  jam?.stop();
  live(false);
}
{
  const sound = navigator.audioSession;
  sound?.addEventListener?.('statechange', () => sound.state === 'interrupted' && yieldSound('interrupted'));
}
// (The 測試工具's 別的聲音接手 / 聲音被打斷, testing.mjs: the phone's own pause, past ours, and the session's interruption.)
addEventListener('orbit-beats-test', e => {
  if (nowPlaying && !audio.paused) HTMLMediaElement.prototype.pause.call(audio);
  if (e.detail === 'interrupt') yieldSound('test: interrupted');
});
// A song the phone left stuck (the share sheet, a call: time standing still, or a play it
// won't take): its file loaded again where it was, and on.
async function revive() {
  if (!nowPlaying) return;
  const at = audio.currentTime;
  audio.src = await urlOf(lib.get(nowPlaying.id) || nowPlaying);
  audio.addEventListener('loadedmetadata', () => ((audio.currentTime = at), audio.play().catch(() => {})), { once: true });
  audio.load();
}
let stuckAt = -1;
let stuck = 0;
setInterval(() => {
  if (!nowPlaying || audio.paused || audio.ended || document.visibilityState === 'hidden') return void (stuck = 0);
  stuck = audio.currentTime === stuckAt ? stuck + 1 : 0;
  stuckAt = audio.currentTime;
  if (stuck >= 3) (stuck = 0), revive();
}, 1000);
// The lock screen's controls and its title (iOS's Now Playing): whatever played last (a song, or the radio) has them.
// artwork: the song's own cover when there's one (the radio's, a 512 px JPEG), else the app's icon, the small one: the phone
// asks for the picture each time this is set, and the big one took half of a slow connection from the song's own sounds.
function sessionMeta({ title, artist, album = '', artwork = null }) {
  const ms = navigator.mediaSession;
  if (!ms || !globalThis.MediaMetadata) return;
  try {
    ms.metadata = new MediaMetadata({ title, artist, album, artwork: [artwork ? { src: artwork, sizes: '512x512', type: 'image/jpeg' } : { src: new URL('./icons/icon-192.png', location.href).href, sizes: '192x192', type: 'image/png' }] });
  } catch {}
}
// (The lock screen's back and forward are the queue's, whichever is playing.)
function claimSession(o) {
  const ms = navigator.mediaSession;
  if (!ms) return;
  sessionMeta(o);
  const { play, pause } = o;
  for (const [action, fn] of [['play', play], ['pause', pause], ['previoustrack', () => P.back()], ['nexttrack', () => P.forward()], ['seekto', e => Number.isFinite(e?.seekTime) && P.seek(e.seekTime)]])
    try {
      ms.setActionHandler(action, fn);
    } catch {}
}

// ---- Keep, share, download ----

// ♡: into 資料庫 (this phone) and your taste (the Pass); again, out of both (復原 puts it back as it was).
const keeping = new Set(); // (being packed: a second tap waits for the first)
async function keepSong(song, { quiet = false } = {}) {
  if (lib.has(song.id)) return letSong(song.id, quiet);
  if (keeping.has(song.id)) return;
  keeping.add(song.id);
  // (On the app's own band, its recipe is the song: kept at once, its sound packed after, soundSoon.)
  const bare = song.recipe?.print === 'radio' && !song.data;
  const slow = setTimeout(() => toast(W('存到資料庫中…', 'Keeping it…'), { ms: 4000 }), 400);
  let rec;
  try {
    // (Kept small: packed by the phone, about a tenth of the WAV; made again whole to export, lib/pack.mjs.)
    const small = soundOf(song) ? { sound: soundOf(song), form: formOf(song), sr: song.sr, seconds: song.seconds } : bare ? { sound: null } : await packSong(song.data, { built: builtIn(song.recipe) });
    // (`from`: where it came from, for 資料庫's sections, lib/library.mjs songKind.)
    rec = { id: song.id, name: song.name, at: Date.now(), info: song.info, recipe: song.recipe, ...small, from: song.from || songKind(song) };
    await saveSong(rec);
  } catch {
    return toast(W('存不下：手機空間不夠？', "Couldn't keep it: phone storage full?"), { tone: 'bad' });
  } finally {
    clearTimeout(slow);
    keeping.delete(song.id);
  }
  navigator.storage?.persist?.().catch(() => {});
  lib.add(rec);
  keptNow(rec);
  if (soundless(rec)) soundSoon(rec.id);
  // The songs kept, toward the 十首歌 milestone.
  listSongs().then(all => kit.milestone(q, 'beats', all.length), () => {});
  quiet || toast(W('已存到資料庫', 'Kept in Library'));
}
// A song just put into 資料庫 (or back in it): onto the Pass, a little toward your taste, its ♡ lit.
function keptNow(rec) {
  // (Made on the app's own band: its recipe onto the Pass, a few hundred bytes; lib/songsync.mjs.)
  if (syncable(rec)) kept.songs[rec.id] = songEntry(rec);
  if (rec.info.style) kept.taste = liked(kept.taste, rec.info.style, 1);
  keep();
  refreshHearts(rec.id);
  tasteHint();
}
// Out of 資料庫, on every phone with this Pass.
async function letSong(id, quiet = false) {
  const rec = lib.get(id);
  const lists = lib.lists();
  await deleteSong(id).catch(() => {});
  lib.remove(id);
  if (kept.songs[id]) kept.songs[id] = { g: Date.now() };
  if (rec.info.style) kept.taste = liked(kept.taste, rec.info.style, -1);
  keep();
  refreshHearts(id);
  tasteHint();
  if (quiet) return;
  const back = async () => {
    if (!(await saveSong(rec).then(() => true, () => false))) return toast(W('存不下：手機空間不夠？', "Couldn't keep it: phone storage full?"), { tone: 'bad' });
    lib.restore(rec, lists);
    keptNow(rec);
  };
  toast(W('已從資料庫移除', 'Removed from Library'), { ms: 5000, action: { label: W('復原', 'Undo'), onTap: back } });
}
// ♡ on any song: a row's, or a track's (a radio song, a queued one).
const keepOf = async x => (lib.has(x.id) ? letSong(x.id) : songFor(x).then(song => song && keepSong(song)));
// ---- 資料庫 on every phone: the Pass's songs and 清單 (lib/songsync.mjs) ----
// A song made on the app's own band comes as its recipe; its sound is made
// here when it's first wanted (played, exported), or behind everything else
// one at a time, packed small and kept as if it had been kept here.

// The Pass's copy read (at sign-in, on coming back): merged in, the settings
// and 資料庫 brought in step. (Written up by pass-sync when this phone had anything it lacked.)
async function takePass(theirs) {
  const before = JSON.stringify(kept.settings) + JSON.stringify(kept.kits);
  kept = merge(kept, theirs);
  // (The rhythm game's records from the other phones.)
  if (kept.game) game.take(kept.game);
  if (JSON.stringify(kept.settings) + JSON.stringify(kept.kits) !== before) {
    settings = settingsOf(kept.settings, settings);
    applyLevel();
    showSettings();
    if (sources.length && kept.kits[print] && !edited.size) split();
  }
  await syncSongs();
}
// The kept songs changed under 首頁 and 創作 (read at the start, or come from the Pass): both drawn again.
const songsShown = () => (home?.refresh(), tabNow === 'create' && hubDraw());
async function syncSongs() {
  // (The kept songs unread: nothing to bring in step with, tried again the next time. Read as none,
  // every song on the Pass was saved again over its kept copy, without its sound.)
  if (!(await lib.read())) return;
  const plan = songsPlan(kept.songs, lib.all());
  kept.songs = plan.map;
  let changed = plan.add.length + plan.drop.length + plan.rename.length;
  for (const id of plan.drop) {
    await deleteSong(id).catch(() => {});
    lib.remove(id);
    refreshHearts(id);
  }
  for (const [id, n] of plan.rename) {
    await renameSong(id, n).catch(() => {});
    lib.rename(id, n);
  }
  const added = [];
  for (const rec of plan.add) if (await saveSong(rec).then(() => true, () => false)) added.push(rec);
  lib.addAll(added);
  for (const rec of added) refreshHearts(rec.id);
  const here = lib.lists();
  if (here) {
    const lp = listsPlan(kept.lists, here);
    kept.lists = lp.map;
    lib.setLists(lp.lists);
  }
  keep(false);
  if (changed) songsShown();
  if (added.length) setTimeout(() => fillSounds().catch(() => {}), 6000);
}
// A song from the Pass with its sound made and kept (once, however often it's asked for). -> the record
const making = new Map();
function soundFor(rec) {
  if (!soundless(rec)) return Promise.resolve(rec);
  if (!making.has(rec.id))
    making.set(
      rec.id,
      (async () => {
        const r = rec.recipe;
        // (The radio's own copy, when it's playing there: nothing made twice.)
        const had = r.print === 'radio' ? radio?.wavOf(rec.id) : null;
        const { info, wav } = had ? { info: {}, wav: had } : r.print === 'radio' ? await make.radioWav(r.radio) : await make.song(r, 16);
        const small = await packSong(wav, { built: true });
        const now = lib.get(rec.id);
        const done = { ...(now || rec), info: { ...rec.info, ...info }, sound: small.sound, form: small.form, sr: small.sr, seconds: small.seconds };
        if (now) {
          await saveSong(done);
          lib.replace(done);
        }
        return done;
      })().finally(() => making.delete(rec.id))
    );
  return making.get(rec.id);
}
// The same, said when it takes a moment (a tap on one not made yet).
async function soundNow(rec) {
  const slow = setTimeout(() => toast(W('正在做這首歌…', 'Making this song…'), { ms: 10000 }), 400);
  try {
    return await soundFor(rec);
  } finally {
    clearTimeout(slow);
    document.querySelector('.q-toast')?.remove();
  }
}
// A song just kept on the app's own band: packed as soon as the radio has it whole (most often it's the one playing),
// else with the rest, when nothing else goes on.
function soundSoon(id, times = 8) {
  setTimeout(() => {
    const rec = lib.get(id);
    if (!soundless(rec)) return;
    if (radio?.wavOf(id)) return void soundFor(rec).catch(() => {});
    if (times && P.state()?.track?.id === id) soundSoon(id, times - 1);
    else fillSounds().catch(() => {});
  }, 3000);
}
// Every song from the Pass not made yet, one at a time behind everything else
// (never while a batch is made, 樂器 or 即興 play, or a song plays, or out of sight).
let filling = false;
async function fillSounds() {
  if (filling) return;
  filling = true;
  try {
    for (;;) {
      while (busy || studio?.playing() || jam?.playing() || (nowPlaying && !audio.paused) || radio?.playing?.() || document.visibilityState === 'hidden') await sleep(5000);
      const next = lib.all().find(r => soundless(r) && !making.has(r.id));
      if (!next) return;
      await soundFor(next).catch(() => sleep(30000));
    }
  } finally {
    filling = false;
  }
}

// What's kept (Jay 12-08: "don't default add all created songs to my library"): a song you make
// (做歌, 重新混音, a variation) waits in its list until you ♡ it, or 全部存 on the toast that counts
// what was just made (`offerKeep`); a radio song when you ♡ it. Only a take recorded in 即興 is kept
// as it's made (its row lists 資料庫's takes), and its toast's 復原 takes it out again.
let offered = [];
let offerTimer = 0;
function offerKeep(...made) {
  offered = [...offered.filter(s => !made.some(m => m.id === s.id)), ...made];
  clearTimeout(offerTimer);
  // (A batch counts as one: the count runs till 6 s after its last song is made.)
  const reset = () => (offerTimer = busy ? setTimeout(reset, 6000) : (offered = [], 0));
  offerTimer = setTimeout(reset, 6000);
  const these = [...offered];
  const many = these.length > 1;
  const keepAll = async () => {
    offered = [];
    for (const s of these) if (!lib.has(s.id)) await keepSong({ ...s, from: s.from || 'made' }, { quiet: true });
    toast(W('已存到資料庫', 'Kept in Library'));
  };
  toast(many ? W(`做好 ${these.length} 首：喜歡的按 ♡ 存到資料庫`, `${these.length} made: ♡ the ones to keep`) : W('做好了：喜歡就按 ♡ 存到資料庫', 'Made: ♡ it to keep it'), { ms: 6000, action: { label: many ? W('全部存', 'Keep all') : W('存', 'Keep'), onTap: keepAll } });
}
let autoKept = [];
let autoTimer = 0;
let autoKeeping = 0;
async function autoKeep(song) {
  if (lib.has(song.id)) return;
  autoKeeping++;
  try {
    await keepSong({ ...song, from: song.from || 'made' }, { quiet: true });
  } finally {
    autoKeeping--;
  }
  if (!lib.has(song.id)) return;
  autoKept.push(song.id);
  clearTimeout(autoTimer);
  // (A batch counts as one: the count runs till 6 s after its last song is kept, however long each takes.)
  const reset = () => (autoTimer = busy || autoKeeping ? setTimeout(reset, 6000) : (autoKept = [], 0));
  autoTimer = setTimeout(reset, 6000);
  const these = [...autoKept];
  const undo = async () => {
    autoKept = [];
    for (const id of these) if (lib.has(id)) await letSong(id, true);
    toast(W('已復原', 'Undone'));
  };
  toast(these.length > 1 ? W(`已存 ${these.length} 首到資料庫`, `${these.length} kept in Library`) : W('已存到資料庫', 'Kept in Library'), { ms: 5000, action: { label: W('復原', 'Undo'), onTap: undo } });
}
// A song's WAV to hand over, at full quality: a batch's own; a kept one made
// again from its recipe (聽's band, 即興's set, or the kit it was made on
// when that's in) if it still sounds like what was kept; else the kept copy
// (a WAV as it is; packed, decoded, and `note` says so). -> { blob, note }
async function wavOf(song) {
  if (song.data) return { blob: new Blob([song.data], { type: 'audio/wav' }), note: '' };
  const rec = lib.get(song.id) || song;
  if (formOf(rec) === 'wav') return { blob: soundOf(rec), note: '' };
  const kind = kindOf(rec.recipe);
  // (Playing on the radio, or waiting there: just as it was made.)
  const had = kind === 'radio' ? radio?.wavOf(song.id) : null;
  if (had) return { blob: new Blob([had], { type: 'audio/wav' }), note: '' };
  const mine = kind === 'kit' && Boolean(heard) && rec.recipe?.print === print;
  let kept = null;
  if (kind !== 'kit' || mine) {
    try {
      let wav;
      if (kind === 'radio') ({ wav } = await make.radioWav(rec.recipe.radio));
      else {
        if (mine) await kitToMaker();
        ({ wav } = await make.song(rec.recipe, cfg().bits));
      }
      // (From the Pass, its sound not made here yet: made now, whole.)
      if (soundless(rec)) return { blob: new Blob([wav], { type: 'audio/wav' }), note: '' };
      kept = await keptAudio(rec);
      if (sameSong(parseWav(wav), kept)) return { blob: new Blob([wav], { type: 'audio/wav' }), note: '' };
    } catch {}
  }
  kept ||= await keptAudio(rec);
  const note = kind === 'kit' && !mine ? W('從資料庫的壓縮檔轉成 WAV。放進做這首的片段，就能匯出原音質。', 'Made from the Library copy. Add the pieces it was made from for full quality.') : W('從資料庫的壓縮檔轉成 WAV。', 'Made from the Library copy.');
  return { blob: new Blob([encodeWav(kept, 16)], { type: 'audio/wav' }), note };
}
// wavOf with word of it: a moment's making shows, a failure says so. -> { blob, note } | null
async function exportWav(song) {
  const slow = setTimeout(() => toast(W('正在做 WAV…', 'Making the WAV…'), { ms: 8000 }), 300);
  try {
    return await wavOf(song);
  } catch (e) {
    toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
    return null;
  } finally {
    clearTimeout(slow);
    document.querySelector('.q-toast')?.remove();
  }
}
// (Ready at once: a batch's song, one kept as a WAV, or the radio's.)
const wavReady = song => Boolean(song.data || radio?.wavOf(song.id)) || formOf(lib.get(song.id) || song) === 'wav';
async function downloadSong(song) {
  const got = await exportWav(song);
  if (!got) return;
  download(got.blob, `${fileName(song.name)}.wav`);
  if (got.note) toast(got.note, { ms: 4000 });
}
// 分享: the WAV itself through the phone's share sheet (AirDrop, Messages, …); a browser that can't share files downloads it.
async function shareSong(song) {
  const ready = wavReady(song);
  const got = await exportWav(song);
  if (!got) return;
  // (A WAV that took a moment to make: one more tap, as Safari shares only right after one.)
  if (!ready && !(await ask({ title: W('WAV 做好了', 'The WAV is ready'), body: got.note, ok: W('分享', 'Share'), cancel: W('取消', 'Cancel'), lang }))) return;
  const playing = nowPlaying && !audio.paused;
  const how = await shareFile(got.blob, `${fileName(song.name)}.wav`, { title: song.name, text: W(`${song.name} · 用 Orbit Beats 做的`, `${song.name} · made with Orbit Beats`) });
  // (The share sheet can leave the song stuck: on again where it was.)
  if (playing) setTimeout(() => (audio.paused ? audio.play().catch(() => revive()) : undefined), 300);
  if (how === 'downloaded') toast(W('這個瀏覽器不能分享檔案：已下載', "This browser can't share files: downloaded"));
}
// 存成檔案: the song's settings (never its sound) as a small .json through the share sheet, or saved.
async function saveProject(song) {
  const mine = song.recipe?.print === print;
  const file = toFile(song, { roles: mine ? roles : null, mood: moodFor(song.recipe?.styles || []) });
  const how = await shareFile(new Blob([toText(file)], { type: 'application/json' }), `${fileName(song.name)}.orbitbeats.json`, { title: song.name, text: W(`${song.name} · Orbit Beats 的歌曲檔`, `${song.name} · an Orbit Beats song file`) });
  if (how === 'downloaded') toast(W('已存成檔案', 'Saved as a file'));
}
// 打開檔案: a saved song made again on the pieces in hand (the same song when they're the kit it was made on).
async function openProject(f) {
  const fail = body => ask({ alertOnly: true, title: W('打不開這個檔案', "Can't open this file"), body, ok: W('好', 'OK'), lang });
  let text;
  try {
    text = await f.text();
  } catch {
    return fail(W('檔案讀不到，請再選一次', "The file couldn't be read: pick it again"));
  }
  const r = fromText(text);
  if (!r.ok) return fail(W(r.zh, r.en));
  if (!heard || !pieces.length) return fail(W('先放進片段（或「試試示範」），再打開歌曲檔：檔案裡只有設定，沒有聲音', 'Add pieces first (or try the demo), then open the song file: it holds settings, not sound'));
  const p = r.project;
  const same = Boolean(p.kit) && p.kit === print;
  if (p.recipe.jam && p.recipe.jam.some(e => e.i >= pieces.length)) return fail(W(`這首即興用到第 ${Math.max(...p.recipe.jam.map(e => e.i)) + 1} 個片段，但現在只有 ${pieces.length} 個`, `This jam uses piece ${Math.max(...p.recipe.jam.map(e => e.i)) + 1}, but there are only ${pieces.length} now`));
  // The same kit: its tempo and roles as the song was made.
  if (same && p.bpm && Math.abs(p.bpm - bpm) > 0.05) setTempo(p.bpm);
  if (same && p.roles?.length === roles.length) {
    let changed = false;
    p.roles.forEach((x, i) => {
      if (roles[i] !== x) ((roles[i] = x), edited.add(i), (changed = true));
    });
    if (changed) (showPieces(), keepKit());
  }
  const recipe = { print, ...p.recipe };
  const id = recipeId(recipe);
  const there = songs.find(s => s.id === id);
  if (there) return (toast(W('這首已經在清單裡', 'This song is already in the list')), playRow(there));
  let song;
  try {
    song = await makeOne(recipe, p.name || (recipe.jam ? W('即興', 'Jam') : songTitle(recipe.seed)));
  } catch (e) {
    return fail(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`));
  }
  songs.unshift(song);
  $('out').hidden = false;
  $('songs').prepend(songRow(song));
  $('zip').disabled = false;
  toast(same ? W(`已打開：${song.name}`, `Opened: ${song.name}`) : W(`已打開：${song.name}（片段不同，聽起來會不一樣）`, `Opened: ${song.name} (different pieces, so it sounds different)`), { ms: 3200 });
  playRow(song);
}
$('open-song').onclick = () => $('song-file').click();
$('song-file').addEventListener('change', () => {
  const f = $('song-file').files[0];
  $('song-file').value = '';
  if (f) openProject(f);
});
const namesIn = map => Object.fromEntries(Object.keys(map).map(k => [k, name(map, k)]));
// 分軌: each part a WAV (the app's band: drums, bass, backing, lead; your pieces: a bus each, echo and room apart), in a zip,
// made again from the recipe.
async function stemsOf(song) {
  toast(W('正在做分軌…', 'Making the stems…'), { ms: 1600 });
  try {
    await kitToMaker(song.recipe);
    const zip = await make.stems(song.recipe, cfg().bits, { title: fileName(song.name), names: namesIn(BUS_NAMES) });
    download(new Blob([zip], { type: 'application/zip' }), `${fileName(song.name)} · ${W('分軌', 'Stems')}.zip`);
  } catch (e) {
    toast(W(`做不出來：${e.message}`, `Couldn't make them: ${e.message}`), { tone: 'bad' });
  }
}
// MIDI: the song's notes, a track a part; your pieces' hits, each piece a note (C2 up), a track a bus.
async function midiOf(song) {
  try {
    await kitToMaker(song.recipe);
    const bytes = await make.midi(song.recipe, { names: namesIn(kindOfRecipe(song.recipe) === 'radio' ? TRACK_NAMES : BUS_NAMES) });
    download(new Blob([bytes], { type: 'audio/midi' }), `${fileName(song.name)}.mid`);
  } catch (e) {
    toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
  }
}
function renameKept(song) {
  const input = h('input', { class: 'num', type: 'text', style: { width: '100%', textAlign: 'left', padding: '0 12px' }, maxlength: 40, 'aria-label': W('歌名', 'Name') });
  input.value = song.name;
  const done = async () => {
    const v = input.value.trim().slice(0, 40);
    s.close();
    if (!v || v === song.name) return;
    await renameSong(song.id, v).catch(() => {});
    lib.rename(song.id, v);
    if (kept.songs[song.id] && !kept.songs[song.id].g) (kept.songs[song.id] = { ...kept.songs[song.id], n: v, u: Date.now() }), keep();
    for (const x of songs) if (x.id === song.id) x.name = v;
    for (const li of rowsOf(song.id)) li.querySelector('.name').textContent = v;
    P?.refresh();
  };
  input.addEventListener('keydown', e => e.key === 'Enter' && done());
  const s = sheet({
    title: W('重新命名', 'Rename'),
    closeLabel: W('關閉', 'Close'),
    body: h('div', { class: 'card sheet-card' }, [input, h('button', { class: 'primary', type: 'button', text: W('好', 'Done'), onclick: done })])
  });
  input.focus();
}
// Songs in a zip (stored: WAVs barely shrink), each its own name once, each at full quality (wavOf).
async function zipOf(list, filename) {
  const seen = new Map();
  const files = [];
  let noted = 0;
  try {
    for (const [k, s] of list.entries()) {
      const base = fileName(s.name);
      const n = (seen.get(base) || 0) + 1;
      seen.set(base, n);
      if (!wavReady(s)) toast(W(`正在做第 ${k + 1} / ${list.length} 首…`, `Making ${k + 1} of ${list.length}…`), { ms: 60000 });
      const got = await wavOf(s);
      if (got.note) noted++;
      files.push({ name: `${base}${n > 1 ? ` (${n})` : ''}.wav`, data: s.data || new Uint8Array(await got.blob.arrayBuffer()) });
    }
  } catch (e) {
    return toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
  }
  document.querySelector('.q-toast')?.remove();
  download(new Blob(zipParts(files), { type: 'application/zip' }), filename);
  if (noted) toast(W(`${noted} 首從資料庫的壓縮檔轉成 WAV`, `${noted} made from the Library copy`), { ms: 4000 });
}

// ---- 資料庫瘦身: songs kept as WAVs before, packed small ----
// One at a time behind everything else (never while 樂器 or 即興 play, or
// the song itself does). A song's WAV goes only once its packed copy plays
// back whole and is written and read back as made; a tab closed halfway
// leaves the song as it was (its temp copy cleared next time). What's freed
// is said once, when it's done.
const SLIM_FREED = 'orbit-beats-slim-freed';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sameBytes = async (a, b) => {
  if (a.size !== b.size) return false;
  const [x, y] = await Promise.all([a.arrayBuffer(), b.arrayBuffer()]).then(([p, q]) => [new Uint8Array(p), new Uint8Array(q)]);
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
};
// (A WAV's rate, from its header: lib/engine's WAVs have it at byte 24.)
const wavRate = async blob => new DataView(await blob.slice(0, 28).arrayBuffer()).getUint32(24, true);
async function slimOne(rec) {
  const sound = soundOf(rec);
  const way = await packWay(rec.sr || (await wavRate(sound)));
  const to = slimTo(rec, way?.codec || null);
  if (!to) return 0;
  while (busy || studio?.playing() || jam?.playing() || nowPlaying?.id === rec.id) await sleep(3000);
  const small = await packSong(new Uint8Array(await sound.arrayBuffer()), { built: builtIn(rec.recipe) });
  if (small.form !== to) return 0;
  if (PACKED.includes(small.form) && !(await playsWhole(small.sound, small.sr, small.seconds))) return 0;
  const temp = tempId(rec.id);
  const rest = { ...rec };
  delete rest.wav;
  delete rest.bits;
  await saveSong({ ...rest, id: temp, sound: small.sound, form: small.form, sr: small.sr, seconds: small.seconds });
  const back = await getSong(temp);
  if (!back?.sound || !(await sameBytes(back.sound, small.sound))) {
    await deleteSong(temp).catch(() => {});
    return 0;
  }
  const done = await swapSong(rec.id, { sound: back.sound, form: small.form, sr: small.sr, seconds: small.seconds });
  if (!done) return 0;
  lib.replace(done);
  if (urls.has(rec.id)) (URL.revokeObjectURL(urls.get(rec.id)), urls.delete(rec.id));
  return sound.size - small.sound.size;
}
async function slimLibrary() {
  await dropTemps().catch(() => {});
  let freed = 0;
  try {
    freed = +localStorage.getItem(SLIM_FREED) || 0;
  } catch {}
  for (const rec of [...lib.all()]) {
    if (!slimTo(rec, PACKED[0])) continue; // (packed already)
    const got = await slimOne(rec).catch(() => 0);
    if (got > 0) {
      freed += got;
      try {
        localStorage.setItem(SLIM_FREED, String(freed));
      } catch {}
    }
    await sleep(200);
  }
  if (freed <= 0) return;
  try {
    localStorage.removeItem(SLIM_FREED);
  } catch {}
  toast(W(`資料庫瘦身：省下 ${mbText(freed)}`, `Library slimmed: ${mbText(freed)} freed`), { ms: 3500 });
  if (tabNow === 'library' && !document.activeElement?.matches?.('input')) lib.draw();
}
$('zip').onclick = () => zipOf(songs, 'Orbit Beats.zip');

// ---- 樂器, 即興 ----

let studio = null;
let jam = null;
let jamMake = null;
const bandMaker = () => (jamMake ||= maker(new URL('./lib/maker.worker.mjs', import.meta.url), { read }));
setKits(id => bandMaker().gridKit(id));
let radio = null;
// Out of sight: the workers nobody is using let go of the recorded instruments they hold, and the notes
// made from them (50 to 100 MB each after a while; each is handed what it needs again at its next call).
// iOS closes the heaviest pages it can when the app in front wants memory, the other Orbit apps among
// them; lighter, Orbit Beats is kept, and the music playing in it. (聽's own worker: lib/radioview.mjs.)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden') return;
  if (!make.busy()) make.letGo();
  if (jamMake && !jam?.playing() && !jamMake.busy()) jamMake.letGo();
});
// Music playing when the page went away (iOS closed it for memory, or it was swiped off): said in the
// 除錯紀錄 at the next opening, how long before, whether it was out of sight, what played and how.
// (And the song it was on, where: held paused in the player at this opening, P.hold below.)
let wentOn = null;
{
  const ALIVE = 'orbit-beats-alive';
  try {
    const was = JSON.parse(localStorage.getItem(ALIVE) || 'null');
    localStorage.removeItem(ALIVE);
    if (was?.t && Date.now() - was.t < 60 * 60e3) kit.rec('beats-gone', { ago: Math.round((Date.now() - was.t) / 1000), away: was.away, what: was.what, path: was.path });
    if (was?.track && Date.now() - was.t < 12 * 60 * 60e3) wentOn = { track: was.track, at: was.at || 0 };
  } catch {}
  setInterval(() => {
    const s = P?.state();
    const what = s?.playing ? s.source : studio?.playing() ? 'studio' : jam?.playing() ? 'jam' : '';
    try {
      if (what) localStorage.setItem(ALIVE, JSON.stringify({ t: Date.now(), away: document.visibilityState === 'hidden', what, path: (localStorage.getItem('orbit-beats-radio-path') || '').split(':')[0], ...(s?.track ? { track: s.track, at: Math.floor(s.t || 0) } : {}) }));
      else localStorage.removeItem(ALIVE);
    } catch {}
  }, 15000);
  addEventListener('pagehide', () => {
    try {
      localStorage.removeItem(ALIVE);
    } catch {}
  });
}
// A song from the jam's take. Kept: straight into 資料庫 (made from its seed and groove on the built-in set), nothing played,
// 復原 takes it out again. Otherwise into the batch, played.
// (Always kept to 資料庫: 即興's own takes row lists it; nothing goes to 做歌's list.)
async function jamSong(hits, beats, band) {
  try {
    if (!band) await kitToMaker();
    const recipe = { print: band ? 'band' : print, ...(band ? { band } : {}), jam: hits, plan: null, mix: { ...cfg().mix }, at: Date.now() };
    const { info, wav } = await make.song(recipe, cfg().bits);
    const at = new Date();
    const when = `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`;
    const label = `${W('即興', 'Jam')}${band ? ` · ${name(STYLE_NAMES, band.style)}` : ''} ${when}`;
    const song = { id: recipeId(recipe), name: label, info, data: wav, url: URL.createObjectURL(new Blob([wav], { type: 'audio/wav' })), bits: cfg().bits, recipe, from: 'jam' };
    await autoKeep(song);
  } catch (e) {
    toast(W(`做不出來：${e.message}`, `Couldn't make it: ${e.message}`), { tone: 'bad' });
  }
}


// ---- Words and help ----

// ⓘ anywhere (the page, 樂器, 即興, a sheet): the word in everyday words, and
// where there's one, the same bar without it and with it.
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('.info-btn');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    explain(b.dataset.term);
  },
  true
);
let example = null; // { src, btn }: a "hear it" playing
function stopExample() {
  if (!example) return;
  try {
    example.src.stop();
  } catch {}
  example.btn.classList.remove('on');
  example = null;
}
// An example's few bars on the instruments: its clips summed, played twice.
function exampleBuffer({ clips, bpm: tempo }) {
  const c = audioCtx();
  const parts = clips.map(x => renderClip(x, c.sampleRate, tempo).L);
  const n = Math.max(...parts.map(L => L.length));
  const ab = c.createBuffer(1, n * 2, c.sampleRate);
  const out = ab.getChannelData(0);
  for (const L of parts) for (let i = 0; i < L.length; i++) out[i] = out[i + n] = out[i] + L[i] / parts.length ** 0.5;
  return ab;
}
function explain(id) {
  const t = term(id);
  if (!t) return;
  const ex = EXAMPLES[id];
  // (Its instruments are brought in while the words are read.)
  if (ex) soundsOf([false, true].flatMap(on => ex.play(on).clips));
  const listen = ex
    ? h(
        'div',
        { class: 'listen' },
        [false, true].map(on =>
          h('button', {
            class: 'q-btn tinted',
            type: 'button',
            html: `${icon('play')}<span>${esc(W(...(on ? ex.on : ex.off)))}</span>`,
            onclick: async e => {
              const btn = e.currentTarget;
              const again = example?.btn === btn;
              stopExample();
              if (again) return;
              quiet();
              const c = audioCtx();
              const src = c.createBufferSource();
              const mine = (example = { src, btn });
              btn.classList.add('on');
              const what = ex.play(on);
              await soundsOf(what.clips, 1500);
              if (example !== mine) return;
              src.buffer = exampleBuffer(what);
              src.connect(c.destination);
              src.onended = () => example === mine && stopExample();
              src.start();
            }
          })
        )
      )
    : null;
  sheet({
    title: t.name,
    closeLabel: W('關閉', 'Close'),
    onClose: stopExample,
    body: h('div', { class: 'card sheet-card' }, [h('p', { class: 'term-text', text: t.text }), listen])
  });
}
// The ? at the top: the four screens as cards (tap one to go, ▶ to try it), the words, and the full guide (the kit's, in the Orbit Pass sheet).
// ▶ starts what the screen does: 聽's radio, 即興's pads, 樂器's beat, 做歌's batch.
function tourPlay(id) {
  if (id === 'home') return (showTab('home'), P?.radioPlay());
  showTab(id);
  if (id === 'jam') jam?.start();
  else if (id === 'studio') $('panel-studio').querySelector('.st-play:not(.on)')?.click();
  else $('go').click();
}
function wordsSheet() {
  sheet({
    title: W('名詞小辭典', 'Music words'),
    closeLabel: W('關閉', 'Close'),
    body: h('div', { class: 'card sheet-card' }, [
      h('ul', { class: 'terms' }, TERM_ORDER.map(id => h('li', {}, [h('button', { type: 'button', onclick: () => explain(id) }, [h('div', {}, [h('b', { text: term(id).name }), h('small', { text: term(id).hint })]), h('span', { class: 'chev', 'aria-hidden': 'true', html: icon('chevron') })])])))
    ])
  });
}
// Whose recordings Beats plays (lib/credits.mjs), each a link to its maker's page.
function creditsSheet() {
  sheet({
    title: W('聲音來源', 'Sound credits'),
    closeLabel: W('關閉', 'Close'),
    body: [
      h('div', { class: 'card sheet-card' }, [
        h('ul', { class: 'terms credits' }, CREDITS.map(([what, whose, licence, href]) => h('li', {}, [h('a', { href, target: '_blank', rel: 'noopener' }, [h('div', {}, [h('b', { text: W(...what) }), h('small', {}, [h('span', { lang: 'en', text: `${whose} · ${licence.replaceAll(' ', '\u00a0')}` })])]), h('span', { class: 'chev', 'aria-hidden': 'true', html: icon('chevron') })])])))
      ]),
      h('p', { class: 'sheet-credit', text: W('錄音都經過剪裁、調音和壓縮。', 'Every recording was cut, tuned and made smaller for the app.') })
    ]
  });
}
function helpSheet() {
  const row = (label, onclick) => h('button', { class: 'more-row row', type: 'button', onclick }, [h('span', { class: 'label', text: label }), h('span', { class: 'chev', 'aria-hidden': 'true', html: icon('chevron') })]);
  const cards = TOUR.map(x => {
    const [title, line] = en ? x.en : x.zh;
    const go = () => (s.close(), showTab(x.id));
    return h('div', { class: 'tour' }, [
      h('button', { class: 'tour-go', type: 'button', onclick: go }, [h('span', { class: 'tour-ico', html: icon(x.icon) }), h('span', { class: 'tour-text' }, [h('b', { text: title }), h('small', { text: line })])]),
      h('button', { class: 'tour-play', type: 'button', 'aria-label': W(`試試${title}`, `Try ${title}`), html: icon('play'), onclick: () => (s.close(), tourPlay(x.id)) })
    ]);
  });
  const s = sheet({
    title: W('說明', 'Help'),
    closeLabel: W('關閉', 'Close'),
    body: [
      h('div', { class: 'card sheet-card tours' }, cards),
      h('div', { class: 'card sheet-card' }, [row(W('名詞小辭典', 'Music words'), () => wordsSheet()), row(W('完整說明', 'The full guide'), () => (s.close(), kitQ.openHelp(q))), row(W('聲音來源', 'Sound credits'), () => creditsSheet())])
    ]
  });
}
// 簡單 / 進階 is a setting of the app: in the account sheet, with the Pass's own.
const appSettings = () => h('div', {}, [h('h3', { class: 'q-sheet-h', text: W('模式', 'Mode') }), h('div', { class: 'q-rows' }, [h('div', { class: 'q-cell' }, [h('span', { class: 'level-label', text: W('使用方式', 'Tools') }), seg([['simple', W('簡單', 'Simple')], ['pro', W('進階', 'Advanced')]], settings.level, setLevel)])])]);

// ---- 節奏遊戲 ----

// Its code (lib/gameview.mjs, the largest screen here) is read once the app is open, or on its first tap: the first screen
// never waits for it. What it's asked meanwhile is done as it comes.
let gameHere = null;
function theGame() {
  gameHere ||= import('./lib/gameview.mjs').then(
    ({ mountGame }) => {
      const g = mountGame(document.body, {
        make,
        audio: audioCtx,
        quiet: () => quiet(),
        title: songTitle,
        keep: t => keepOf(t),
        kept: id => lib.has(id),
        // (Its records with Beats' copy on the Pass: every phone's records one, Jay 11-29.)
        records: r => {
          kept.game = mergeGame(kept.game || null, r);
          keep();
        }
      });
      // (What the Pass brought, and what this phone had before its records went up.)
      if (kept.game) g.take(kept.game);
      const mine = g.records();
      if (mine && Object.keys(mine.bests).length && JSON.stringify(mergeGame(kept.game || null, mine)) !== JSON.stringify(kept.game)) {
        kept.game = mergeGame(kept.game || null, mine);
        keep();
      }
      return g;
    },
    // (Not to be had, no connection yet: asked for again by the next tap.)
    error => ((gameHere = null), Promise.reject(error))
  );
  return gameHere;
}
const game = {
  open: what => theGame().then(g => g.open(what), () => toast(W('節奏遊戲打不開，等一下再試', "The rhythm game didn't open. Try again in a moment"))),
  take: records => gameHere?.then(g => g.take(records), () => {})
};

// ---- Opening ----

const BUILD = document.querySelector('meta[name="build-version"]')?.content || 'dev';
window.__fxStarted = true;
const gated = installGate('beats', lang);
watchUpdates({ current: BUILD, key: 'orbitBeats', cachePrefix: 'beats-' });
topActions(q, { help: helpSheet, extra: appSettings });

// Everything drawn before the loading screen lifts: the settings, the last
// kit (this phone's) split and heard, the studio's clip; the Pass's settings,
// kits and taste merged in once it answers.
async function boot() {
  showSettings();
  radio = mountRadio(null, {
    // (The radio's own worker: a song tapped can drop what it's making ahead, never a batch being made in 做歌.)
    make: maker(new URL('./lib/maker.worker.mjs', import.meta.url), { read }),
    // (And one for a song's opening alone, started now and idle till a tap: never a worker to start, nor one busy, then.)
    quick: maker(new URL('./lib/maker.worker.mjs', import.meta.url), { read }),
    quiet: () => quiet({ keep: 'radio' }),
    title: seed => songTitle(seed),
    session: o => claimSession(o),
    meta: o => sessionMeta(o),
    taste,
    heard: heardSong,
    rec: (kind, data) => kit.rec(kind, data),
    mood: settings.radioMood,
    setMood: m => ((settings.radioMood = m), save())
  });
  P = createPlayer({
    radio,
    audio,
    songOf: songOfTrack,
    // (Kept with its sound, or made of your pieces: from its file. The rest the radio plays from their recipes.)
    hasSound: song => Boolean(song.data || song.url) || !soundless(song),
    playSong,
    loopSong,
    songLoop: () => loopAt,
    nowSong: () => nowPlaying,
    quiet: () => quiet({ keep: 'radio' }),
    closeSong: closePlayer,
    revive,
    toast: text => text && toast(text, { ms: 1400 }),
    words: { next: W('下一首播這個', 'Playing next'), later: W('已加到佇列', 'Added to the queue') },
    missing: W('找不到這首歌', "Can't find that song"),
    store: (() => {
      try {
        return localStorage;
      } catch {
        return null;
      }
    })()
  });
  P.on(what => (what === 'time' || what === 'state' || what === 'song') && paintRows());
  // (A kept song from the Pass, playing from its recipe: its sound kept too, now that it's made.)
  P.on(what => what === 'song' && soundless(lib.get(P.state()?.track?.id)) && soundSoon(P.state().track.id));
  // (The page closed while it played, iOS's doing: that song back, paused where it was.)
  if (wentOn) P.hold(wentOn.track, wentOn.at);
  const core = {
    kept: t => Boolean(t && lib.has(t.id)),
    toggleKeep: t => keepOf(t),
    songOf: songOfTrack,
    share: t => songFor(t).then(song => song && shareSong(song)),
    remix: t => remixOf(t),
    clip: t => clipOf(t),
    inLibrary: t => Boolean(t && lib.has(t.id)),
    remove: t => lib.has(t.id) && letSong(t.id),
    // (Every song's ⋯ is the one sheet, songSheet.)
    menu: (t, anchor, o) => songSheet(t, anchor, o)
  };
  const view = mountPlayerView(P, core, { mini: $('player') });
  trackMenuOf = view.trackMenu;
  openNowOf = view.openNow;
  home = mountHome($('panel-home'), {
    game: () => game.open(),
    ways: () => {
      const w = wayItems();
      return waysOf([w.jam, w.make, w.studio, w.game]);
    },
    P,
    radio,
    taste,
    trackMenu: view.trackMenu,
    openNow: view.openNow,
    songs: () => lib.all(),
    songOf: songOfTrack,
    go: (id, run) => {
      showTab(id);
      if (!run) return;
      if (id === 'jam') jam?.start();
      else $('go').click();
    }
  });
  // (A new kind of screen: 首頁's rows again, 適合現在 one banner or two.)
  kit.onScreen(() => (home?.refresh?.(), tabNow === 'create' && hubDraw(), tabNow === 'library' && lib.draw()));
  studio = mountStudio($('panel-studio'), {
    tempo: () => (pieces.length ? bpm : settings.studioBpm),
    setTempo: v => ((settings.studioBpm = v), save()),
    hasKit: () => pieces.length > 0,
    simple,
    key: () => kitKey(),
    add: clip => addClip(clip),
    addSong: clips => addSong(clips),
    audio: audioCtx,
    ahead,
    live,
    quiet: () => quiet({ keep: 'studio' }),
    goMake: opts => {
      showTab('make');
      if (opts?.run) makeBatch();
      $('out').scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
  });
  jam = mountJam($('panel-jam'), {
    kit: () => ({ pieces, roles, bpm, sr, heard, print, names: pieces.map(p => sources[p.src]?.name || '') }),
    audio: audioCtx,
    ahead,
    live,
    quiet: () => quiet({ keep: 'jam' }),
    styles: () => cfg().styles,
    // (The built-in set made in a worker of its own: not queued behind 聽's songs.)
    band: set => bandMaker().jamBand(set),
    simple,
    take: (hits, beats, band) => jamSong(hits, beats, band),
    takes: () =>
      lib
        .all()
        .filter(s => s.recipe?.jam)
        .sort((a, b) => (b.recipe.at || 0) - (a.recipe.at || 0))
        .slice(0, 8)
        .map(s => ({ name: s.name, secs: s.info.seconds, cover: coverOfTrack(P.track(s)), play: () => playRow(s) }))
  });
  const last = await loadLast();
  if (last) {
    sources = atRate(last);
    sr = sources[0].sr;
    await listen(sources).catch(() => {});
    split();
  }
  kitShown();
  // (#game read before the first tab writes its own hash over it.)
  const wantsGame = location.hash === '#game';
  showTab(firstTab());
  if (wantsGame) await game.open();
  await lib.read();
  // (創作's 你的歌 too: drawn before 資料庫 was read, it showed 從這裡開始 over kept songs.)
  songsShown();
  // (A newer deploy is loaded behind the loading screen, never over the app once it shows: the kit's
  // boot check says false while it reloads to one. Still here after 8 s: the app opens as it is.)
  if (!(await kit.updateChecked())) await new Promise(r => setTimeout(r, 8000));
  $('loading').hidden = true;
  setTimeout(() => theGame().catch(() => {}), 1500);
  setTimeout(() => slimLibrary().catch(() => {}), 4000);
  const first = await q.start().catch(() => null);
  signedIn();
  // (The Pass's copy merged in; this phone's own goes up if the Pass lacks any of it, songs and lists too.)
  await pass.first(first, { local: true });
  if (!first || first.offline || typeof first.payload !== 'string') await syncSongs();
  pass.watch();
}
if (!gated) boot();

// Opens without a connection: the kit registers the worker and has it keep every file loaded.
keepOffline();
