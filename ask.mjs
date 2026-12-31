// What an AI app is told about Beats' own music (Orbit-Core's door asks these by name: mcp/beats.js;
// run beside it as `orbit-ask-beats`, deploy/ask-worker.mjs). A song is a number and a genre, so one
// written here is the very song the app plays: the same notes on every phone. Whose library it goes
// into is the door's own part; nothing of an account is sent here.
import { say, tidy } from '#kit/ask.mjs';
import { STYLE_NAMES, STYLE_ORDER, SECTION_NAMES, BAND_NAMES } from './public/lib/names.mjs';
import { NOTE_NAMES } from './public/engine.mjs';
import { MOODS, moodStyles, newSeed, radioId, radioPick, songOf, versionOf } from './public/lib/radio.mjs';
import { songEntry } from './public/lib/songsync.mjs';
import { dailyPicks, dayKey, nowStation, stationName } from './public/lib/stations.mjs';
import { titleOf } from './public/lib/titles.mjs';
import { tempoOf } from './public/lib/writer.mjs';

const same = (a, b) => String(a).normalize('NFKC').toLowerCase().replace(/[\s-]/g, '') === String(b).normalize('NFKC').toLowerCase().replace(/[\s-]/g, '');
const styleOf = q => STYLE_ORDER.find(s => [s, ...STYLE_NAMES[s]].some(x => same(x, q)));
const moodOf = q => Object.keys(MOODS).find(m => [m, MOODS[m].zh, MOODS[m].en].some(x => same(x, q)));
const span = s => [Math.round(tempoOf(s)[0]), Math.round(tempoOf(s)[1])];
const keyOf = k => `${NOTE_NAMES[k.tonic]} ${k.minor ? 'minor' : 'major'}`;
const facts = (spec, f = songOf(spec)) => ({
  title: titleOf(spec.seed)[0],
  titleEn: titleOf(spec.seed)[1],
  style: spec.style,
  styleName: STYLE_NAMES[spec.style][0],
  bpm: Math.round(f.bpm * 10) / 10,
  key: keyOf(f.key),
  seconds: Math.round(f.seconds),
  band: BAND_NAMES[spec.style]?.[f.band]?.[0],
  sections: f.plan.map(([s, bars]) => `${SECTION_NAMES[s]?.[0] || s} ${bars}`)
});

// The genres (with the tempos each is played at), the moods and today's picks.
async function music({ day = '' } = {}) {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : dayKey();
  const now = nowStation((new Date().getUTCHours() + 8) % 24);
  return {
    styles: STYLE_ORDER.map(s => ({ style: s, name: STYLE_NAMES[s][0], nameEn: STYLE_NAMES[s][1], bpm: span(s) })),
    moods: Object.entries(MOODS).filter(([m]) => m !== 'all').map(([m, x]) => ({ mood: m, name: x.zh, styles: moodStyles(m) })),
    day: d,
    picks: dailyPicks(d).map(p => tidy({ ...facts(p), sections: null })),
    goodNow: stationName(now.id)
  };
}

// A new song of a genre or a mood, near a tempo, as 資料庫 keeps it: { id, entry, song }.
async function make({ style = '', mood = '', bpm = 0, minutes = 0, seed = 0 } = {}) {
  const one = style ? styleOf(style) || moodOf(style) : '';
  if (style && !one) throw say(`No genre "${style}". Beats plays: ${STYLE_ORDER.map(s => `${STYLE_NAMES[s][0]} (${s})`).join('、')}.`);
  const from = mood ? moodOf(mood) : MOODS[one] ? one : 'all';
  if (mood && !from) throw say(`No mood "${mood}". There are: ${Object.entries(MOODS).map(([m, x]) => `${x.zh} (${m})`).join('、')}.`);
  const genre = STYLE_ORDER.includes(one) ? one : '';
  const want = Number(bpm) || 0;
  const long = Number(minutes) || 0;
  if (want && !(want >= 40 && want <= 220)) throw say('bpm is 40 to 220.');
  if (long && !(long >= 0.5 && long <= 8)) throw say('minutes is 0.5 to 8.');
  const pool = genre ? [genre] : moodStyles(from);
  const fits = s => !want || (span(s)[0] - 8 <= want && want <= span(s)[1] + 8);
  if (!pool.some(fits)) throw say(genre ? `${STYLE_NAMES[genre][0]} is played at ${span(genre).join('–')} BPM.` : `Nothing in that mood is played at ${want} BPM.`);
  const first = Number.isInteger(seed) && seed > 0 ? seed : newSeed();
  const pick = genre ? { seed: first, mood: `style:${genre}`, style: genre } : radioPick(from, [], first, { styles: pool.filter(fits), ...(want ? { bpm: [want - 8, want + 8] } : {}) });
  // (The tempo and the length asked for are the song's own, as 混音 sets them.)
  const spec = { ...pick, ...(want ? { bpm: want } : {}), ...(long ? { seconds: Math.round(long * 60) } : {}) };
  const f = songOf(spec);
  const [zh] = titleOf(spec.seed);
  const at = Date.now();
  const recipe = { print: 'radio', radio: { ...spec, v: versionOf(spec.seed) } };
  return { id: radioId(spec), entry: songEntry({ name: zh, at, recipe, info: { style: f.style, bpm: f.bpm, seconds: f.seconds, key: f.key, plan: f.plan } }, at), song: facts(spec, f) };
}

export default { music, make };
