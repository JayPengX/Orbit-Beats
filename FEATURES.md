# Features kept

Every feature a person uses in this app, with the code that makes it.
`tests/features.test.mjs` fails if any mark below disappears, so a refactor cannot
drop a feature silently (2026-11-03, after the lost-features audit).
To remove a feature on purpose, delete its line here in the same commit and say why.
- The full mixer on by default — `public/lib/mix.mjs`: `mixOf`, `MIX = { on: true`
- Easy listening: every song's bite taken down, at one quiet loudness — `public/lib/band.mjs`: `sharp(`, `LOUDNESS`
- 16 genres, each with hooks, chords, drums and bands of its own; a hook comes back the same (12-21) — `public/engine.mjs`, `public/lib/writer.mjs`: `STYLE_ORDER`, `SONGS`
- Songs from before that stay exactly as they were, genres Beats no longer has included (12-21) — `public/lib/make.mjs`: `maker21`
- Whose recordings play, in the ? sheet (12-22) — `public/app.js`, `public/lib/credits.mjs`: `聲音來源`, `CREDITS`
- Radio: 隨機電台, 為你電台 — `public/lib/radioview.mjs`: `隨機電台`, `為你電台`
- Sleep timer, whatever plays: 15, 30 or 60 minutes, or this song's end — `public/lib/playerview.mjs`: `睡眠定時`, `這首結束`
- Music in the background: music's audio session from the first sound, lighter out of sight, on again when iOS lets go (2026-11-10) — `public/app.js`, `public/lib/radioview.mjs`, `public/lib/maker.mjs`: `soundAs('playback')`, `letGo`, `statechange`
- The game and 我的紀錄 — `public/lib/gameview.mjs`: `我的紀錄`
- 即興 pads and 歌單 playlists — `public/index.html`: `即興`, `歌單`
- Remix: 驚喜 and 取出片段 — `public/lib/remixview.mjs`: `驚喜`, `取出片段`
- A song saved and opened as a file, stems and MIDI — `public/lib/project.mjs`, `public/app.js`: `存成檔案`, `打開檔案`, `MIDI`
- 首頁 is the player: the song's parts as one line on their colours, a tap goes there (Orbit's own look, 2026-11-03) — `public/lib/homeview.mjs`, `public/beats.css`: `bt-parts`, `sectionTimes`, `P.seek(s.from`, `bt-now-seen`
- The player and 即興's card are heroes in their cover's colour; each tab's title has a line of facts (Orbit 2, 2026-12-23) — `public/lib/cover.mjs`, `public/lib/player.mjs`, `public/lib/homeview.mjs`, `public/app.js`: `coverColor`, `colorOfTrack`, `heroStyle`
- New songs' titles and covers from larger lists, old songs' kept as they were — `public/lib/titles.mjs`, `public/lib/cover.mjs`: `FRESH`, `FIRST_MORE`, `MORE`
- 節奏遊戲's song sheet: 試聽副歌, 收藏, 快速 (about a minute, to the first 副歌) or 整首 — `public/lib/gameview.mjs`, `public/lib/game.mjs`: `preview`, `quickCut`, `hookAt`, `gm-len`
- A pick played goes on through the rest of 今日精選 — `public/lib/homeview.mjs`: `playPick`, `tapTrack`
- 首頁: 接下來, 今日精選, 電台 and 類型 (全部類型), 最近播放, 你的歌, 自己做 with 節奏遊戲 — `public/lib/homeview.mjs`: `接下來`, `今日精選`, `全部類型`, `最近播放`, `你的歌`, `自己做`, `節奏遊戲`
- 創作: the 即興 card (the set, ▶, six other sets), 樂器 · 做歌 · 節奏遊戲 as tiles with a live line each (the same tiles are 首頁's 自己做), 你的歌 or 從這裡開始 — `public/app.js`: `cr-jam`, `cr-sets`, `wayItems`, `songListOf`, `從這裡開始`
- 資料庫 with nothing kept: a picture (`beats-library`, the kit's empty art; its icon until the art comes), 聽電台 and 去做歌 — `public/lib/library.mjs`: `beats-library`, `還沒有收藏的歌`
- Your own clips (12-08): ✕ takes one out, a clip stays whole, your 鼓組 is the songs' groove, a made song kept only when you ♡ it or 全部存 — `public/app.js`, `public/lib/sources.mjs`, `public/engine.mjs`: `piece .drop`, `isWhole`, `k.beat`, `offerKeep`, `全部存`
- 清單: a new one opens at once with 加入歌曲, every kept song in one sheet, a tap puts it in or takes it out (12-23) — `public/lib/library.mjs`: `addSongs`, `加入歌曲`
- 正在播放: the song's parts on its line, the one playing named, the page lit by the cover's colour; a tap anywhere on it plays from there at once, even before the song is whole (12-23) — `public/lib/playerview.mjs`, `public/lib/radio.mjs`: `drawParts`, `--np-glow`, `stretchOf`
- A song taken out of 資料庫 comes back with 復原, into its lists too (12-22) — `public/app.js`, `public/lib/lists.mjs`: `letSong`, `putBack`
- 進階: 下載分軌 (four) and 匯出 MIDI for any song on the app's band (12-22) — `public/app.js`, `public/lib/midi.mjs`: `下載分軌`, `匯出 MIDI`, `scoreTracks`
- With no connection, or a weak one, the radio picks songs whose sounds are already on the phone (12-22) — `public/lib/sampleload.mjs`: `pickHere`
- 做成歌 and 做歌 write real songs on what you made in 樂器: your tune the hook, your beat, bass and chords in the band's hands (12-23) — `public/lib/own.mjs`, `public/app.js`: `withOwn`, `ownOf`, `addSong`
- 編排, 變奏 and 換個鼓 for songs on the app's own band too; 進階 makes a batch with no pieces in (12-23) — `public/lib/arrange.mjs`, `public/app.js`: `arranged`, `varied`, `bandBatch`
- A phone on its side: 創作's cover and ▶ at the left, 換一組 at the right — `public/beats.css`: `q-side`
- An AI app connected to the Pass makes a song on Beats' own band from a genre or a mood, a tempo and a length, kept in 資料庫 as its recipe and played by the app note for note; it reads the genres, moods and 今日精選 (12-31) — `ask.mjs`: `make(`, `music(`, `songEntry`, `dailyPicks`
