# Orbit Beats: the map

Music that never stops (聽: songs made from nothing on the app's own
instruments), and your own beat pieces arranged into new songs. Everything
runs on the phone; no sound is uploaded. Signs in with the Orbit Pass.
`passion_beats.py` is the same engine on the command line.
Live: https://orbit.jaypengx.com/beats/

## Rules

Jay's, dated (Taiwan day), newest wins; the family's are in Orbit-Core `docs/RULEBOOK.md`.

- 12-28 **More titles and covers** (Jay: "make more orbit beats music cover and music name"): a song made from 2026-12-29 is numbered from `FRESH` (4e9) up, under 2^32 (`lib/radio.mjs newSeed`, `freshFrom`; 今日精選 from that day, `lib/stations.mjs FRESH_DAY`); its title draws from larger lists (about 9 300 titles, `lib/titles.mjs FIRST_MORE`, `THEN_MORE`, `WHOLE_MORE`), its cover may take one of four new shapes (confetti, tunnel, diamonds, wave; `lib/cover.mjs MORE`). Every number under FRESH keeps its title, cover and day's picks (`tests/fresh.test.mjs` holds them as they were); `radioPick` looking from an older number draws older ones (`olderSeed`).
- 12-21 **Songs are written, not drawn** (it replaces V19 to V21: each song growing its own loops, tunes and rhythms). A seed picks among parts written by hand and never changes a note: a hook is 8 bars (A A′ A B), the same notes every time it comes back; verses leave room; the bass follows the chords and lands with the kick; only the genre's own drums play, and every part shares one swing. `node scripts/song-check.mjs 60` measures it and fails on a broken rule.
- 12-21 **16 genres** (`STYLE_ORDER` in `engine.mjs`); the other 33, 經典 and 世界 are gone for good. `STYLES` keeps all 49 only for songs already made from them.
- 12-21 Songs kept, queued or scored from before stay as they were, byte for byte: seeds under 1,000,000,000 are made by `lib/old/maker21.mjs`, the whole maker of that time in one file (never edited; `tests/old.test.mjs`). New songs use seeds from there up. The songbook is frozen the same way once released: a list in `lib/songs/` made longer, shorter or in another order gives every seed another song, so a change to one needs a new seed range and the old book kept.
- 12-22 Recordings under non-commercial licences may be used while Orbit isn't commercial, each credited in `lib/credits.mjs` and marked there (none is in use). If Orbit ever charges or runs ads, those go.
- 10-18 No music training (drummers' patterns are played back; nothing learns from them). The full mixer is on by default for songs of your own pieces. With it off, pieces play exactly as recorded (no volume, panning, fades or effects; clipping overlaps left, 32-bit float); the one exception: a piece cut by its beat (not at a silence) has its edges eased 2 ms.
- 10-23 Easy listening: the bite round 3 kHz taken down as far as a band is sharp, a shelf over 7 kHz (`finish`, `lib/band.mjs`) and the quieter master (-15 dBFS RMS); no choir beds, glassy doublings, ringing filters or a zither that never rests. 10-30 Nothing over C6 (`TOP`, `lib/songs/page.mjs`).
- 11-10 Musical, not just in key: no held or on-beat note grinds a half step against its chord (`fits`, `lib/songs/book.mjs`, takes or refuses a hook on a loop; it never bends one to fit).
- 11-10 Smooth while playing: nothing big runs on the page's thread while a song plays (songs as Blobs from the worker, packing in `lib/packer.worker.mjs`, `tickText`).
- 11-10 ⏭ or a tap fades the playing song out at once; it never waits for the next one to be made.
- 11-11 Beats yields: another sound (Law's live video, any app, a call) stops it, and it never starts again by itself (no retry, no resume on return or when the session frees); only a tap (`yieldTo`, `yieldSound`; `tests/background.test.mjs`). Same for any Orbit app's sound.
- 11-11 資料庫 on every phone: a kept song made on the app's own band goes up as its recipe alone (about 300 bytes, never the sound) and is made again on another phone when first played (`lib/songsync.mjs`, through the kit's `passSync`); a song of your own pieces never leaves its phone.
- 12-08 Your own clips: one tap (✕) takes a piece out, 復原 in the toast; a clip taken from a song (取出片段) or made in 樂器 (named ♪) stays one piece, never cut at its silences (`isWhole`, `lib/sources.mjs`); a drum loop of your own is 鼓組 (`beat`), the songs' groove as written wherever drums play (`engine.mjs` and `passion_beats.py`). A song you make waits in its list until ♡ or 全部存 (`offerKeep`); only 即興's takes are kept as they're made.
- 12-23 What you make in 樂器 goes into a written song, note for note (`lib/own.mjs`): your tune is the hook, on chords it sits on and in your key; your beat its drums, with the genre's own for what it hasn't got; your bass and chords theirs. 做成歌 puts its pieces in place of the ones it put there before; a recording is still cut up and arranged (`engine.mjs`). In another genre the song keeps your tune, not your beat.
- 11-29 Back after iOS closed the page in the background: the song it was on held paused where it was (`P.hold`), its list or station with it, a tap plays on; never by itself (11-11).
- No sound ever leaves the phone; the Pass keeps only settings, kits' tempos and roles, taste, recipes and lists.
- Nothing goes silent by accident: every second of a song sounds (no quarter second of a radio song under -45 dBFS; the tests listen); a stalled worker hands its work to the page after 90 s; instruments play as music (the silent switch doesn't mute them) and start again after a call.
- 聽 plays on one `<audio>` only: iOS keeps one playing with the screen locked; two stopped the music.
- Never a `.loading` class outside `#loading`; home cards static (nothing animates forever). The guided first song is retired (聽 is the way in). Everyone opens 簡單 (`lib/easy.mjs`).
- `engine.mjs` (songs of your own pieces) is the port of `passion_beats.py`: a change goes into both (`tests/mixparity.test.mjs`, `tests/genres.test.mjs`).

## How it works

- **Tabs:** 首頁 (the player as the hero, its cover's colour fading in from the corner (Jay 12-28: no slab of colour): cover, ▶ in that colour, the song's parts as one line, the one playing named with the time under it, no row of names; 接下來, 今日精選, 電台 and 類型, 最近播放, 你的歌, 自己做 as tiles; `lib/homeview.mjs`) · 創作 (即興's card as the hero in its set's colour, its sets; 樂器, 做歌, 節奏遊戲 as tiles (`wayItems`); 你的歌; `hubDraw` in `app.js`) · 資料庫 (kept songs in IndexedDB, 清單; a picture when nothing is kept). Each opens on its title and a line of facts; the page is lit by the hero's colour (`coverColor`). 簡單 / 進階 (`lib/easy.mjs`): 簡單 has fixed settings of its own; controls only one mode shows carry `data-ctl`. Wide screens draw their own layouts (`isWide()`, `.bt-wide`, `.cr-wide`, `.lib-split`).
- **A song** is a seed and a genre (and what a remix chose: `ASKS` in `lib/radio.mjs`), so it's the same on every phone. `lib/writer.mjs` writes it, as a score: which hook, chord loop, band and form of the genre's pages (`lib/songs/<genre>.mjs`, about 320 hooks and 62 bands in all; the shared hands, `lib/songs/page.mjs`; whether a hook sits on a loop, `lib/songs/book.mjs`; kits, `lib/songs/rack.mjs`; real drummers' bars, `lib/grooves.mjs`). `lib/band.mjs` plays the score: each part on a recording (`lib/tapes.mjs`) or a made sound (`lib/tones.mjs`), through its tools (`lib/strip.mjs`), into four groups (drums, bass, music, lead: the stems) and the master, at levels measured beforehand (`lib/levels.mjs`), so any stretch of a song is the same sound alone as in the whole. Titles from the seed (`lib/titles.mjs`), covers too (`lib/cover.mjs`).
- **Recordings:** 844 notes and 121 drum hits, 13.7 MB in `public/samples/v3/` (listed in `lib/recordings.mjs`; `scripts/recordings.mjs` made them, in tune and even); a song asks only for those it plays (30 KB to 2 MB the first time), the page fetches and decodes them (`lib/sampleload.mjs`) for the worker. One that can't be had is played from the nearest note in hand, else a made stand-in, never a hole. New ones go in a new folder: `sw.js` keeps a sample's address for ever.
- **聽** (`lib/radio.mjs`, `radioview.mjs`): songs made by the worker two ahead (`lib/maker.mjs`, `make.mjs`); a tapped or skipped-to song starts on its first eight bars, or eight from the place tapped (`radioStart`), while the rest is made. The next one is `radioPick`'s: not a genre, band, hook or title just heard (`MEMORY`), and on a weak connection or none, one whose recordings are mostly here (`pickHere`). One endless stream where Media Source can take it (`lib/tape.mjs`: FLAC, AAC or Opus in MP4, about 20 s laid ahead; a song goes round its last hook while nothing is ready to follow); a tapped song's opening is laid only to its own end while the song is made, its round again laid only once that end is 6 s off (`holdsAtOpening`, 12-28: taking the round off again when the song came in made an iPhone stutter some 7 s into nearly every song); the opening's worker is started afresh only once the song is in, else file by file; the way taken in `localStorage['orbit-beats-radio-path']` (shown by the 測試工具's 電台走哪條路). One player over the radio and your own files (`lib/player.mjs`, its queue `lib/queue.mjs`); 睡眠定時; lock-screen controls.
- **Out of sight:** the Orbit apps share one WebKit and likely one audio session; Beats names its sound music (`navigator.audioSession.type = 'playback'`, `soundAs`) from its first sound, keeps one song ahead out of sight, and the workers let go of their instruments (`letGo`). The 除錯紀錄 notes `beats-yielded` and `beats-gone`.
- **Pieces in** (`lib/sources.mjs`, `lib/rhythm.mjs`): split on silences, then any long stretch cut by its beat (librosa's methods ported: SuperFlux onsets, tempo by autocorrelation, Ellis's beats, the bar, patterns by self-similarity; `node scripts/beat-eval.mjs 24`). Tempo, roles and key heard by `analyze.mjs`. Songs of your own pieces are arranged by `engine.mjs` in the usual song form, on a genre's groove (names in `lib/names.mjs`).
- **Mix** (`lib/mix.mjs`, songs of your own pieces): buses, glue, width, room, sidechain, then one RMS, saturation and a -1 dBFS limiter; stems add up to the mix.
- **樂器** (`lib/studio.mjs`): 42 voices (`lib/voices.mjs`, `lib/synth.mjs`), 32 of them recorded (`lib/samples.mjs`: the bands' own recordings where they have the instrument, else the older ones in `public/samples/`); 🎲 and the chips write a beat or a tune out of the songbook (`lib/gridbook.mjs`).
- **即興** (`lib/jam.mjs`, `jamview.mjs`): 內建 is a real song's hook and verse taken apart into 16 pads (`lib/jamset.mjs`, `lib/jamband.mjs`), made as soon as 創作 is open and nothing plays; or your own pieces.
- **做歌** (`lib/sections.mjs`): a batch written on what you made in 樂器 (the clips go along as the kit's sources' `clip`; `clipsIn`, `lib/kitops.mjs`), or on the app's bands with nothing in; with a recording among the pieces, songs cut from its sound (`engine.mjs`). 變奏, 換個鼓 and 編排 (the sections moved whole, `lib/arrange.mjs`) for either kind. **節奏遊戲** (`lib/game.mjs`): charts from the song's own score, playable with two thumbs (`tests/playable.test.mjs`); its code is read once the app is open, a round starts on the song's opening. A song's sheet (12-28, Jay: a round "too long killing the mood", "listen to part of that song (like real games)", "easy way to add a song to favorite"): 試聽副歌 (15 s of its first 副歌, faded, on the page's AudioContext: `preview`, `hookAt`), 收藏 (`api.keep`), and 快速 / 整首: 快速, the default, ends the round with its first 副歌 about a minute in, the notes after it left out and the song faded (`quickCut`; its best kept with the level's). **用說的做節奏** (`lib/say.mjs`, code first; only unread words to `beats-say`).
- **Picks that learn:** the kit's `feedback.mjs` (`fb:beats`) from listening (`heardSong`, `lib/listen.mjs tasteFrom`); 今日精選 and 今日挑戰 the same on every device (Taiwan's date). A pick played (its row, its tile, the card's ▶ or its parts) goes on through the rest of 今日精選 as a list (`playPick`, `tapTrack(api, t, list)`; Jay 12-28: "continue to play through the pick instead of generating song play after that"); the radio follows only after the last, with 自動播放 on.
- **Saved:** on the phone the last kit's sound and kept songs (small .m4a, `lib/pack.mjs`); on the Pass (app `beats`, `{ v: 1, settings, kits, taste, songs, lists, game }`; `game` the rhythm game's records by each song's recipe, `seed:mood:style:level`, merged best for best, 11-29), kits keyed by a fingerprint of their sound, the newest 40. **Offline:** works fully.
- **Tools** (they read the recordings with ffmpeg): `node scripts/listen.mjs [genre …]` (songs to WAV, with their RMS and peak), `scripts/song-check.mjs` (what a listener would notice, measured), `scripts/levels.mjs` (run it again, ten minutes, when a band, an instrument or its tools change; `--check` compares), `scripts/recordings.mjs`, `scripts/grooves.mjs`, `scripts/beat-eval.mjs` (hearing a recording's beat). Before/after recordings of sound changes go to the project's shared folder (`apps/beats/`).

## Files (`public/`)

| File | What |
| --- | --- |
| `app.js`, `index.html` | The page, tabs, player, library |
| `testing.mjs` | The app's switches in the kit's hidden 測試工具 (never saved or sent): flags `makeFail`, `instruments` (slow/fail), `storageFull`, `gameAuto` (no record kept), `radioPath`; actions 別的聲音接手 / 聲音被打斷 (the `orbit-beats-test` event) and 電台走哪條路 |
| `engine.mjs` | Songs of your own pieces: planning and rendering (port of the script); `STYLE_ORDER`, the 16 genres |
| `lib/songs/`, `lib/writer.mjs` | The songbook, a file a genre; a seed and a genre to a score |
| `lib/own.mjs`, `lib/lanes.mjs`, `lib/arrange.mjs` | Your own beat, tune, bass and chords in a written song; the drum lanes and their stand-ins; a song's sections in your order |
| `lib/band.mjs`, `lib/strip.mjs`, `lib/tones.mjs`, `lib/levels.mjs` | A score to sound; its sound tools; the made instruments and drums; how loud each part comes out |
| `lib/tapes.mjs`, `lib/recordings.mjs`, `lib/grooves.mjs` | Which recording a note plays; the list of them; drummers' bars (the last two made by scripts) |
| `lib/old/maker21.mjs` | The maker of every song from before the writer, frozen (`scripts/old-maker.mjs` made it) |
| `analyze.mjs` | Hearing tempo and roles |
| `lib/sources.mjs`, `lib/rhythm.mjs` | Files to one rate, split on silence, then by the beat; the beat, bars and patterns heard |
| `lib/kits.mjs` | Fingerprint, the Pass payload, the phone's kit and songs |
| `lib/songsync.mjs` | 資料庫's songs (as recipes) and 清單 on the Pass, merged with every phone's |
| `lib/synth.mjs`, `lib/studio.mjs` | Instruments and 自動編; the 樂器 tab |
| `lib/mix.mjs` | The mixer: buses, glue, width, room, the master (loudness, saturation, limiter), stems |
| `lib/make.mjs`, `lib/maker.mjs`, `lib/maker.worker.mjs` | Whatever is made of a song (whole, its opening, stems, a clip, MIDI, charts, pads), in a worker. Nothing here may import `names.mjs` (it needs a page) |
| `lib/jam.mjs`, `lib/jamview.mjs` | 即興: timing, levels, choke; the pads |
| `lib/library.mjs`, `lib/lists.mjs` | 資料庫: search, order, zip; playlists |
| `lib/sections.mjs` | A song's parts on its clock, and the one playing |
| `lib/radio.mjs`, `lib/radioview.mjs`, `lib/titles.mjs` | 聽: stations, what a song is before it's made, which comes next, where one gives way to the next; its stream; titles |
| `lib/cover.mjs`, `lib/listen.mjs` | 聽's covers; its sleep timer, recently played and the taste from listening (`tasteFrom`) |
| `lib/tape.mjs` | 聽's one stream: FLAC frames, or AAC / Opus from AudioEncoder, in MP4 for Media Source; which way a phone plays; the songs in order (the hook again while waiting) |
| `lib/easy.mjs`, `lib/help.mjs` | 簡單 / 進階 and 簡單's fixed settings; the music words and their examples |
| `lib/pack.mjs`, `lib/packer.worker.mjs` | 資料庫's songs kept small: the .m4a (encoded in a worker of its own, else on the page between frames), packing, 資料庫瘦身's rule, telling a song made again from another |
| `lib/project.mjs` | 存成檔案 / 打開檔案: a song's settings (no sound) as a versioned `.orbitbeats.json` |
| `lib/midi.mjs`, `lib/tap.mjs`, `lib/download.mjs`, `lib/names.mjs` | MIDI files, tap tempo, saving, names |
| `lib/samples.mjs`, `lib/voices.mjs`, `lib/gridbook.mjs`, `lib/sampleload.mjs` | 樂器's recorded instruments and kits, its added voices, what it writes for you; every recording fetched and decoded |
| `lib/credits.mjs` | Whose recordings and performances play (the ? sheet's 聲音來源) |
| `lib/game.mjs`, `lib/gameview.mjs` | 節奏遊戲: a song's chart, the stage |
| `lib/homeview.mjs`, `lib/stations.mjs`, `lib/genres.mjs` | 首頁 (the player and its rows) and the covers and shelves 資料庫 shares; stations as filters on the radio; the genre picker |
| `lib/say.mjs` | 用說的做節奏 (the family's AI, Jay 11-10; code first): the bar over 電台 (`homeview.mjs` `sayBar`) reads your words into a station (`readVibe`: grooves by name, a scene, how fast; `vibeStation` → `say:<grooves>@<lo>-<hi>`, `stations.mjs` `sayOf`); only words code finds no groove in go to the AI door (`beats-say`: the words only, never a sound; it answers grooves and a tempo) |
| `lib/heard.mjs`, `lib/queue.mjs`, `lib/player.mjs`, `lib/playerview.mjs` | 最近播放's kept sound; the play queue; the one player; the mini bar and Now Playing |
| `lib/remix.mjs`, `lib/remixview.mjs`, `lib/kitops.mjs`, `lib/jamset.mjs`, `lib/jamband.mjs` | 重新混音 and 取出片段; kits taken apart and kept by name; 即興's built-in set and what its pads play |
| `lib/icons.mjs`, `lib/ui.mjs`, `lib/length.mjs`, `lib/lang.mjs` | Icons; the kit's UI with this app's changes; song length in words; language |

## Run and test

```bash
npm test
node ../Orbit-Core/tools/preview.mjs beats --width 375
python3 passion_beats.py all_beats.wav --count 20 --out songs/   # --help for its flags
```

The script's flags: `--bpm`, `--roles 3=riff,12=off`, `--styles`, `--humanize`,
`--seed`, `--min-bars` / `--max-bars`, `--silence-db -60`,
`--save-pieces`, `--raw` (no mix), `--levels`, `--reverb`, `--delay`,
`--pump`, `--width`, `--fade`, `--no-sweep`, `--stems`, `--plan`. A push to `main` tests and deploys to Cloudflare.

## Adaptive preview

Keep the cover in place during playback and favorite changes. Fade in new artwork unless reduced motion is enabled.
