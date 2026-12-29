import test from 'node:test';
import assert from 'node:assert/strict';
import { NEW, radioPick, seedFrom, songOf, stationStyles, MOODS } from '../public/lib/radio.mjs';
import { STYLE_ORDER } from '../public/engine.mjs';
import { stationFilter, stationId, homeRows, tasteList, TEMPOS, POPULAR, dailyPicks, nowStation, dayKey } from '../public/lib/stations.mjs';

test('a station filter narrows the grooves, never to none', () => {
  assert.deepEqual(stationStyles({ mood: 'chill', styles: ['lofi', 'trap', 'jazz'] }).sort(), ['lofi']);
  assert.deepEqual(stationStyles({ styles: ['trap', 'dnb'] }).sort(), ['dnb', 'trap']);
  // (One Beats no longer has leaves the others.)
  assert.deepEqual(stationStyles({ styles: ['trap', 'drill'] }), ['trap']);
  // (none of the asked in the mood: the asked ones)
  assert.deepEqual(stationStyles({ mood: 'chill', styles: ['trap'] }), ['trap']);
  assert.deepEqual(stationStyles({ styles: ['nope'] }), STYLE_ORDER);
  assert.deepEqual(stationStyles({}), STYLE_ORDER);
  const slow = stationStyles({ bpm: [60, 95] });
  assert.ok(slow.includes('lofi') && !slow.includes('dnb') && !slow.includes('trap'));
  assert.deepEqual(stationStyles({ mood: 'hype', bpm: [0, 5] }), MOODS.hype.styles);
});

test('radioPick keeps to the station: styles, tempo, and still varies', () => {
  const styles = ['lofi', 'jazz', 'bossa', 'ballad'];
  let recent = [];
  const seen = [];
  for (let i = 0; i < 12; i++) {
    const p = radioPick('all', recent, seedFrom(1000 + i * 7919), { styles });
    assert.ok(styles.includes(p.style), p.style);
    seen.push(p.style);
    recent = [...recent, p];
  }
  assert.ok(new Set(seen).size >= 3, `varied: ${seen}`);
  assert.notEqual(seen[0], seen[1]);
  assert.notEqual(seen[1], seen[2]);
});

test('a tempo station makes songs in its range', () => {
  for (const t of Object.values(TEMPOS)) {
    let recent = [];
    for (let i = 0; i < 8; i++) {
      const p = radioPick('all', recent, seedFrom(31 + i * 104729), { bpm: t.bpm });
      const { bpm } = songOf(p);
      assert.ok(bpm >= t.bpm[0] && bpm <= t.bpm[1], `${p.style} ${bpm} in ${t.bpm}`);
      recent = [...recent, p];
    }
  }
});

test('a mood plus a tempo; no filter is the mood itself', () => {
  const p = radioPick('chill', [], 5, { bpm: [60, 95] });
  assert.ok(MOODS.chill.styles.includes(p.style));
  assert.equal(p.mood, 'chill');
  assert.deepEqual(radioPick('chill', [], 77), radioPick('chill', [], 77, null));
  assert.equal(radioPick('style:jazz', [], 9).style, 'jazz');
});

test('station ids become filters', () => {
  assert.deepEqual(stationFilter('chill'), { mood: 'chill' });
  assert.deepEqual(stationFilter('style:trap'), { mood: 'style:trap' });
  assert.deepEqual(stationFilter('tempo:fast'), { mood: 'all', bpm: TEMPOS.fast.bpm });
  assert.deepEqual(stationFilter('taste', { jazz: 5, lofi: 9, rock: 1 }), { mood: 'all', styles: ['lofi', 'jazz'] });
  assert.deepEqual(stationFilter('taste', {}), { mood: 'all', styles: POPULAR });
  assert.deepEqual(stationFilter('???'), { mood: 'all' });
  assert.equal(stationId('tempo:mid'), 'tempo:mid');
  assert.equal(stationId('tempo:zzz'), 'all');
  assert.equal(stationId('style:lofi'), 'style:lofi');
  // (A station kept from before for a genre or a mood that's gone: 隨機, never silence.)
  for (const gone of ['style:techno', 'classic', 'world']) assert.equal(stationId(gone), 'all', gone);
  assert.equal(stationId(undefined), 'all');
});

test('the home rows: your taste, moods, eight grooves to browse', () => {
  const rows = homeRows({ jazz: 3, lofi: 1 });
  assert.deepEqual(rows.map(r => r.key), ['for-you', 'moods', 'genres']);
  assert.deepEqual(rows[0].ids, ['taste', 'style:jazz', 'style:lofi'], 'the taste stations, most kept first');
  assert.deepEqual(homeRows({})[0].ids, [], 'nothing kept: no row, 今日精選 speaks for it');
  assert.deepEqual(rows[2].ids, POPULAR.map(s => `style:${s}`));
  assert.equal(rows[2].ids.length, 8);
  assert.deepEqual(tasteList({ jazz: 0, bogus: 4, rock: 9, punk: 2 }), [['punk', 2]], 'a genre that is gone is no taste');
});

test('今日精選: a day gives the same songs, each differing from the one before; another day, others', () => {
  const a = dailyPicks('2026-10-19');
  assert.equal(a.length, 8);
  assert.deepEqual(a, dailyPicks('2026-10-19'));
  // (The first three now, the rest a moment later (lib/homeview.mjs): the same eight.)
  assert.deepEqual(a, dailyPicks('2026-10-19', 8, dailyPicks('2026-10-19', 3)));
  assert.notDeepEqual(a.map(x => x.seed), dailyPicks('2026-10-20').map(x => x.seed));
  for (const [i, x] of a.entries()) {
    assert.ok(x.seed >= NEW && Number.isInteger(x.seed) && STYLE_ORDER.includes(x.style) && x.mood === 'all' && x.bpm > 40 && x.key && x.seconds > 0);
    if (i) assert.notEqual(x.style, a[i - 1].style, 'no groove twice in a row');
  }
  assert.ok(new Set(a.map(x => x.style)).size >= 6, 'many grooves in one day');
});

test('今日精選 and 今日挑戰: one day everywhere, Taiwan’s date', () => {
  // (23:30 UTC on the 18th is 07:30 on the 19th in Taiwan, whatever zone the device is set to.)
  assert.equal(dayKey(new Date(Date.UTC(2026, 9, 18, 23, 30))), '2026-10-19');
  assert.equal(dayKey(new Date(Date.UTC(2026, 9, 19, 15, 59))), '2026-10-19');
  assert.equal(dayKey(new Date(Date.UTC(2026, 9, 19, 16, 0))), '2026-10-20');
});

test('適合現在: a station for the hour', () => {
  const at = h => nowStation(h).id;
  assert.equal(at(7), 'chill');
  assert.equal(at(14), 'pop');
  assert.equal(at(19), 'groove');
  assert.equal(at(2), 'style:ambient');
  for (let h = 0; h < 24; h++) assert.ok(stationId(at(h)) === at(h), `${h}: a real station`);
  assert.equal(dayKey(new Date(Date.UTC(2026, 9, 5, 4))), '2026-10-05');
});

test('今日精選 says each song’s length as it’s made (3:39 shown for a song of 2:40)', () => {
  for (const day of ['2026-11-15', '2026-11-17']) for (const e of dailyPicks(day, 8)) {
    const song = songOf(e), bars = song.plan.reduce((n, [, b]) => n + b, 0);
    assert.equal(bars, song.bars);
    assert.ok(Math.abs(e.seconds - (bars * 240) / song.bpm) <= 0.5, `${day} ${e.style}`);
  }
});

test('every station has a name, 我的口味 and 隨機 too (12-29: they called a function that was gone, and 首頁 stopped there)', async () => {
  const { stationName } = await import('../public/lib/stations.mjs');
  for (const id of ['taste', 'all', 'chill', 'tempo:slow', 'style:ambient', 'gone']) assert.ok(stationName(id), id);
});
