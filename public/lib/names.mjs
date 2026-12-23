// The words for the engine's ids, both languages ([zh, en]), for every
// screen (做歌, 樂器, 即興, 歌單) from one place.
import { en } from './lang.mjs';
import { NOTE_NAMES } from '../engine.mjs';

export const STYLE_NAMES = {
  four: ['四拍', '4-on-floor'], hiphop: ['嘻哈', 'Hip-hop'], trap: ['Trap', 'Trap'], half: ['半速', 'Half-time'], broken: ['碎拍', 'Breakbeat'], house: ['House', 'House'],
  dembow: ['Dembow', 'Dembow'], afro: ['Afro', 'Afro'], drill: ['Drill', 'Drill'], boombap: ['Boom Bap', 'Boom Bap'], jersey: ['Jersey', 'Jersey'], amapiano: ['Amapiano', 'Amapiano'],
  lofi: ['Lo-fi', 'Lo-fi'], funk: ['放克', 'Funk'], garage: ['UK 車庫', 'Garage'], dnb: ['D&B', 'D&B'], reggae: ['雷鬼', 'Reggae'], phonk: ['Phonk', 'Phonk'], baile: ['Baile', 'Baile'], techno: ['Techno', 'Techno'],
  jazz: ['爵士搖擺', 'Jazz swing'], bossa: ['巴薩諾瓦', 'Bossa nova'], samba: ['森巴', 'Samba'], salsa: ['騷莎', 'Salsa'], rock: ['搖滾', 'Rock'], punk: ['流行龐克', 'Pop-punk'],
  metal: ['金屬', 'Metal'], citypop: ['City Pop', 'City pop'], kpop: ['K-pop', 'K-pop'], synthwave: ['合成器浪潮', 'Synthwave'], disco: ['迪斯可', 'Disco'], gospel: ['福音', 'Gospel'],
  neosoul: ['新靈魂', 'Neo-soul'], ballad: ['抒情', 'Ballad'], ambient: ['氛圍', 'Ambient'], cinematic: ['電影配樂', 'Cinematic'], chiptune: ['8-bit', 'Chiptune'], kizomba: ['Kizomba', 'Kizomba'],
  highlife: ['Highlife', 'Highlife'], cumbia: ['昆比亞', 'Cumbia'], bhangra: ['班格拉', 'Bhangra'], dubstep: ['Dubstep', 'Dubstep'], footwork: ['Footwork', 'Footwork'], jungle: ['叢林', 'Jungle'],
  trance: ['Trance', 'Trance'], hardstyle: ['Hardstyle', 'Hardstyle'], chinese: ['中國風', 'Chinese'], blues: ['藍調', 'Blues'], country: ['鄉村', 'Country']
};
// The genres offered, as the chips list them, the most played first (in engine.mjs, where the worker reads it too).
// (The other names stay for the songs kept from when there were more, before 2026-12.)
export { STYLE_ORDER } from '../engine.mjs';
export const SECTION_NAMES = { intro: ['前奏', 'Intro'], verse: ['主歌', 'Verse'], pre: ['導歌', 'Pre-hook'], hook: ['副歌', 'Hook'], break: ['間奏', 'Break'], bridge: ['橋段', 'Bridge'], outro: ['尾奏', 'Outro'] };
export const ROLE_NAMES = { riff: ['Riff', 'Riff'], phrase: ['樂句', 'Phrase'], bass: ['貝斯', 'Bass'], beat: ['鼓組', 'Beat'], hat: ['閉鈸', 'Hats'], fill: ['過門', 'Fill'], kick: ['大鼓', 'Kick'], sub: ['808', '808'], snare: ['小鼓', 'Snare'], tick: ['滴答', 'Tick'], roll: ['滾奏', 'Roll'], off: ['不用', 'Not used'] };
export const BUS_NAMES = { drums: ['鼓', 'Drums'], hats: ['閉鈸', 'Hats'], bass: ['貝斯', 'Bass'], keys: ['旋律', 'Melody'], music: ['伴奏', 'Backing'], lead: ['主旋律', 'Lead'], fx: ['殘響', 'Echo & room'] };
// A song's parts (lib/songs/), as a MIDI file's tracks.
export const TRACK_NAMES = {
  drums: ['鼓', 'Drums'], lead: ['主旋律', 'Lead'], bell: ['鐘聲主旋律', 'Bell lead'], high: ['高八度', 'High lead'], soft: ['輕聲主旋律', 'Soft lead'], solo: ['獨奏', 'Solo'], talk: ['對答', 'Answers'], harm: ['和聲', 'Harmony'],
  chords: ['和弦', 'Chords'], keys: ['鍵盤', 'Keys'], riff: ['樂句', 'Riff'], pad: ['鋪底', 'Pad'], soft2: ['點綴', 'Colour'], chops: ['切分', 'Chops'], hits: ['齊奏', 'Stabs'], left: ['左手', 'Left hand'], run: ['滑奏', 'Run'], pick: ['分解和弦', 'Picking'],
  gtrL: ['左吉他', 'Guitar left'], gtrR: ['右吉他', 'Guitar right'], glint: ['亮點', 'Glints'], bass: ['貝斯', 'Bass'], sub: ['超低音', 'Sub bass'], reese: ['Reese 貝斯', 'Reese bass']
};
// A genre's bands (lib/songs/*.mjs BANDS), by what you hear first in them.
export const BAND_NAMES = {
  kpop: { bright: ['亮合成器', 'Bright synth'], air: ['口哨', 'Whistle'], gloss: ['電吉他', 'Guitar'], neon: ['霓虹', 'Neon'] },
  punk: { loud: ['大音量', 'Loud'], tight: ['俐落', 'Tight'], sunny: ['陽光', 'Sunny'] },
  dnb: { liquid: ['鐘聲', 'Bells'], deep: ['深沉', 'Deep'], dawn: ['吉他', 'Guitar'] },
  dembow: { guitarra: ['吉他', 'Guitar'], marimba: ['馬林巴', 'Marimba'], noche: ['深夜', 'Late night'], piano: ['鋼琴', 'Piano'] },
  house: { piano: ['鋼琴', 'Piano'], deep: ['深沉', 'Deep'], organ: ['風琴', 'Organ'], glass: ['玻璃', 'Glass'] },
  hiphop: { rhodes: ['電鋼琴', 'Electric piano'], piano: ['鋼琴', 'Piano'], wurli: ['復古電鋼', 'Wurlitzer'], coast: ['西岸', 'West coast'] },
  trap: { bells: ['鐘聲', 'Bells'], keys: ['鋼琴', 'Piano'], strings: ['吉他', 'Guitar'], zither: ['古箏', 'Guzheng'] },
  lofi: { rhodes: ['電鋼琴', 'Electric piano'], felt: ['柔鋼琴', 'Soft piano'], wurli: ['復古電鋼', 'Wurlitzer'], nylon: ['古典吉他', 'Nylon guitar'] },
  citypop: { night: ['夜色', 'Night'], glass: ['玻璃', 'Glass'], grand: ['長笛', 'Flute'], coastline: ['海岸', 'Coast'] },
  synthwave: { drive: ['夜駛', 'Night drive'], glow: ['吉他', 'Guitar'], strings: ['弦樂', 'Strings'], dream: ['夢境', 'Dream'] },
  chiptune: { hero: ['勇者', 'Hero'], town: ['小鎮', 'Town'], castle: ['城堡', 'Castle'], space: ['太空', 'Space'] },
  jazz: { vibes: ['顫音琴', 'Vibraphone'], guitar: ['吉他', 'Guitar'], trio: ['鋼琴三重奏', 'Piano trio'], flute: ['長笛', 'Flute'] },
  bossa: { flute: ['長笛', 'Flute'], cafe: ['鋼琴', 'Piano'], vibes: ['顫音琴', 'Vibraphone'], guitars: ['雙吉他', 'Two guitars'] },
  ballad: { grand: ['鋼琴', 'Piano'], letters: ['長笛', 'Flute'], porch: ['古典吉他', 'Nylon guitar'], lamplight: ['電鋼琴', 'Electric piano'] },
  ambient: { feltroom: ['柔鋼琴', 'Soft piano'], aurora: ['極光', 'Aurora'], lakeside: ['長笛', 'Flute'], satellite: ['顫音琴', 'Vibraphone'] },
  chinese: { lantern: ['二胡', 'Erhu'], inkwash: ['笛子', 'Flute'], courtyard: ['古箏', 'Guzheng'], moongate: ['鋼琴', 'Piano'] }
};

// An id in the reader's language (the id itself when it has no words).
export const name = (table, k) => (table[k] ? table[k][en ? 1 : 0] : k);
// A key in words: { tonic (0 to 11), minor } -> "A 小調" / "A minor".
export const keyName = k => (k ? `${NOTE_NAMES[k.tonic]} ${k.minor ? (en ? 'minor' : '小調') : en ? 'major' : '大調'}` : '');
