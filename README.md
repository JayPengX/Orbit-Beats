<p align="center">
  <img src="public/icons/icon-192.png" width="96" height="96" alt="">
</p>

<h1 align="center">Orbit Beats</h1>

<p align="center">
  <b>Make your own beats.</b><br>
  <a href="https://orbit.jaypengx.com/app/"><b>Use it in Orbit</b></a> · on its own at <a href="https://orbit.jaypengx.com/beats/">orbit.jaypengx.com/beats</a>
</p>

<p align="center">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES_modules-F7DF1E?logo=javascript&logoColor=000"> <img alt="PWA" src="https://img.shields.io/badge/PWA-works_offline-5A0FC8?logo=pwa&logoColor=fff"> <img alt="Cloudflare" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=fff"> <img alt="Tests" src="https://img.shields.io/badge/Tests-node_--test-339933?logo=nodedotjs&logoColor=fff"> <img alt="Python" src="https://img.shields.io/badge/Python-CLI-3776AB?logo=python&logoColor=fff">
</p>

Music that never stops, and your own beat pieces arranged into new songs. Everything runs on the phone; no sound is uploaded. Part of **Orbit**, a family of apps for life in Taiwan that share one sign-in, the Orbit Pass.

> **Best in Orbit.** Add [Orbit](https://orbit.jaypengx.com/app/) to your home screen: every Orbit app in one, signed in once, switching between them without reloading. Orbit Beats also works on its own at [orbit.jaypengx.com/beats](https://orbit.jaypengx.com/beats/) if it's the only one you want.

<p align="center">
  <img src="docs/screenshots/beats-1.webp" width="30%" alt="Endless music, made on your phone">
  <img src="docs/screenshots/beats-2.webp" width="30%" alt="16 genres: say what you want to hear">
  <img src="docs/screenshots/beats-3.webp" width="30%" alt="Make your own beats in the studio">
</p>

<p align="center">
  <img src="docs/screenshots/beats-4.webp" width="30%" alt="16 pads to jam on">
  <img src="docs/screenshots/beats-5.webp" width="30%" alt="Keep favorites, each with its own cover">
  <img src="docs/screenshots/beats-6.webp" width="30%" alt="A rhythm game for any song">
</p>

<details>
<summary>中文畫面</summary>

<p align="center">
  <img src="docs/screenshots/beats-1.zh.webp" width="30%" alt="手機現做的音樂，首首不重複">
  <img src="docs/screenshots/beats-2.zh.webp" width="30%" alt="16 種曲風，說想聽什麼就換">
  <img src="docs/screenshots/beats-3.zh.webp" width="30%" alt="在樂器室，做你自己的節拍">
</p>

<p align="center">
  <img src="docs/screenshots/beats-4.zh.webp" width="30%" alt="16 個打擊墊，隨手即興">
  <img src="docs/screenshots/beats-5.zh.webp" width="30%" alt="喜歡就收藏，首首都有封面">
  <img src="docs/screenshots/beats-6.zh.webp" width="30%" alt="每首歌都能玩節奏遊戲">
</p>

</details>

## Features

- **用說的做節奏:** say what you'd like to hear over 電台 (讀書用的 lo-fi); code reads it into grooves, a scene and a tempo, and only words code can't place go to AI, which never touches sound.
- **Plays nicely:** another app's sound stops Beats, and nothing restarts it but your tap. Songs made on the app's own band sync to every phone through the Pass, as recipes.
- **聽 Listen:** one play button and a mood (relaxed, energetic, groovy, pop, jazz) or one of 16 genres. Each song is put together on the phone from hooks, chords, bass lines and beats written by hand for its genre, and played by that genre's own band on real recordings: verses, a hook that comes back the same, a bridge, an ending, about three minutes. It plays on with the screen locked, one song running into the next with no gap, and with no connection at all.
- **今日精選 and 今日挑戰** are the same on every phone, made from Taiwan's date alone; 為你推薦, 為你電台 and 做歌 learn from what you listen to the end and what you skip.
- **即興 Jam:** a song taken apart into 16 coloured pads that always fit together, or your own pieces as pads; record a take and it becomes a song.
- **樂器 Instruments:** a step grid of drums or notes on 42 instruments and 32 drum lanes, with accents, chords, swing, tap tempo, up to four sections chained, and MIDI out. One tap makes whole songs of it: your tune is the hook, your beat the drums, and a band plays round them.
- **做歌 Make songs:** your recordings, a sample pack or the microphone, split on silences, and a long take with none cut on its beat (its bars, or hit by hit); the tempo, the role of each piece (riff, bass, hats, kick, 808…) and the key heard automatically; then full songs arranged in a real song form, each piece exactly as recorded.
- **節奏遊戲 Rhythm game:** every song is a level, its chart taken from the song's own notes, four lanes, four difficulties, playable with two thumbs.
- **資料庫 Library:** keep songs small (AAC), playlists, search, and export as WAV, stems, MIDI or a zip.
- **簡單 / 進階:** Simple mode for everyone, Advanced for every control, and 23 music words explained in everyday language.
- **Private:** everything runs on the phone; no sound is ever uploaded.
- **Every screen, either way up:** on a tablet, a computer or a phone on its side 首頁's shelves widen, 創作's 即興 sits beside the rhythm game and 樂器·做歌, and 資料庫's rows beside its covers.

## Tech stack

| Layer | What |
| --- | --- |
| App | Plain JavaScript (ES modules), HTML and CSS; no framework, no build step, no dependencies |
| Audio | Synthesis and mixing in Web Workers, Web Audio, Media Source with WebCodecs' AudioEncoder (FLAC, AAC or Opus in MP4) for gapless play, one `<audio>` for the lock screen |
| Sounds | Recorded instruments (pianos, a Rhodes, electric and double bass, guitars, strings, a flute, a zither, an erhu: 844 notes at several strengths) and drums (121 hits), 13.7 MB in all, of which a song fetches only what it plays; synths, 808s and drum machines made on the phone. Whose they are: [Credits](#credits) |
| Storage | IndexedDB for kept songs and kits on the phone; only settings go to the Orbit Pass |
| Shared | Look and Orbit Pass from the kit in [Orbit-Core](https://github.com/JayPengX/Orbit-Core) |
| Command line | `passion_beats.py` (Python 3, NumPy, SciPy): songs of your own pieces, kept in step with `engine.mjs` |
| Tests | `node --test` on the songbook, the band, the mix, loudness, the player and the game's playability |

## How it works

```
聽:   a seed and a genre ─► writer.mjs: a hook, chords, a band and a form ─► band.mjs: played on the recordings,
                            from the songbook (songs/), as a score            mixed and mastered ──────────────┐
                                                                                                              │
做歌: your pieces ─► split on silence, then the beat ─► tempo · roles · key ─► engine.mjs: song form,          │
      (files, pack, mic)       (rhythm.mjs)               (analyze.mjs)        phrases, fills ─► mix.mjs ─────┤
                                                                                                              ▼
                       (all of it in a worker, off the page)                        player · library · WAV / stems / MIDI
```

- **Written, not drawn:** the seed picks among parts written by hand (about 320 hooks and 62 bands in 16 genres) and never changes a note, so a hook comes back as you heard it; `node scripts/song-check.mjs` measures it.
- **Tempo:** every tempo from 70 to 190 BPM is scored by how well the hits sit on 16ths; on 100 made-up packs, 97% of tempos and 97.5% of roles come out right.
- **Variety by rule:** the next song is another genre, tempo and key, and no hook, band or title comes round while others are waiting.
- **Never silent by accident:** no quarter second of a radio song falls under -45 dBFS; the tests listen.

The engine, the sounds and the decisions still in force: **[MAP.md](MAP.md)**.

## Project structure

```
public/
├── index.html, app.js       the page, tabs, player, library
├── engine.mjs               songs of your own pieces (port of passion_beats.py)
├── analyze.mjs              hearing tempo and roles
├── lib/                     the songwriter, its band, the radio, player, jam, studio,
│                            game, library, playlists, covers, help
│   └── songs/               the songbook: a file for each genre
├── samples/                 recorded instruments and drums
└── sw.js
passion_beats.py             the same on the command line
scripts/                     listen, song-check, levels, recordings
tests/                       node --test
MAP.md                       how it works
```

## Getting started

The app loads the shared kit from a sibling folder, so clone this repo next to [Orbit-Core](https://github.com/JayPengX/Orbit-Core):

```bash
git clone https://github.com/JayPengX/Orbit-Core.git
git clone https://github.com/JayPengX/Orbit-Beats.git
cd Orbit-Beats
```

Requirements: Node.js 22 or newer. There is nothing to install: no framework, no `node_modules`.

```bash
npm test   # links ../Orbit-Core/kit as .kit, then runs node --test
```

See it on a phone-sized screen, signed in with a made-up wallet and real data (needs Playwright):

```bash
# a screenshot, saved in /tmp/orbit-preview
node ../Orbit-Core/tools/preview.mjs beats --live --width 375
# serve it, then open http://localhost:8123/Orbit-Beats/
node ../Orbit-Core/tools/preview.mjs beats --live --serve --port 8123
```

`--dark`, `--lang en`, `--webkit` (Safari's engine) and the other flags are listed in [Orbit-Core/tools/README.md](https://github.com/JayPengX/Orbit-Core/blob/main/tools/README.md).

Songs of your own pieces on the command line:

```bash
pip install numpy scipy
python3 passion_beats.py all_beats.wav --count 20 --out songs/
```

`node scripts/listen.mjs kpop` writes a K-pop song to WAV and prints its loudness (needs ffmpeg).

## Deploying

Push to `main`. GitHub Actions runs the tests, stamps every file with its content hash (so a phone downloads only what changed) and publishes `public/` to Cloudflare at its orbit.jaypengx.com address (Orbit-Core `deploy/cf-site.mjs`). There are no pull requests or release branches.

## Credits

The songs' bands play recordings by people who share them:

- Electric bass and guitars: Growlybass, Black And Green Guitars and Emilyguitar, [Karoryfer Samples](https://github.com/sfzinstruments/karoryfer.growlybass) (CC0)
- Rhodes: [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d), Jeff Learman (CC BY 4.0)
- Piano: [Salamander Grand Piano](https://github.com/sfzinstruments/SalamanderGrandPiano), Alexander Holm (CC BY 3.0)
- Wurlitzer and CP80: [E-Pianos](https://github.com/sfzinstruments/GregSullivan.E-Pianos), Greg Sullivan (CC BY 3.0)
- Strings: [Sonatina Symphonic Orchestra](https://github.com/peastman/sso), Mattias Westlund (CC Sampling Plus 1.0)
- Drums: [Naked Drums](https://github.com/sfzinstruments/WilkinsonAudio.NakedDrums), Wilkinson Audio (CC BY 4.0); the TR-808 by Michael Fischer and Sonic Pi's electronic kit (CC0); hand drums from Virtuosity Drums, Versilian Studios and Karoryfer Samples (CC0)
- The drummers' beats: the [Groove MIDI Dataset](https://magenta.tensorflow.org/datasets/groove), Google LLC (CC BY 4.0)
- Double bass: [© 2013 D. Smolken](https://github.com/sfzinstruments/dsmolken.double-bass) (royalty-free)
- Classical guitar: [FreePats](https://github.com/freepats/spanish-classical-guitar) (CC0)
- Zither, vibraphone, upright piano, FM piano: [VCSL](https://github.com/sgossner/VCSL), Versilian Studios (CC0); flute: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (CC0)
- Erhu: [aliexpress-erhu](https://github.com/sfzinstruments/aliexpress-erhu), sfzinstruments (CC0)
- The Studio's and older songs' instruments: the MusyngKite soundfont (CC BY-SA 3.0)

All were cut to length, tuned, evened and made smaller. The same list is in the app's ? sheet.

## Part of Orbit

Every app below is in **[Orbit](https://orbit.jaypengx.com/app/)**, one home-screen app for them all; each also works on its own.

| App | What it is |
| --- | --- |
| [Orbit Sports](https://github.com/JayPengX/Orbit-Sports) | Every game you can watch in Taiwan, live |
| [Orbit Transit](https://github.com/JayPengX/Orbit-Transit) | Bus, train, metro and YouBike, planned and navigated |
| [Orbit Weather](https://github.com/JayPengX/Orbit-Weather) | One clear forecast, to the township |
| [Orbit Words](https://github.com/JayPengX/Orbit-Words) | English vocabulary that stays |
| [Orbit Securities](https://github.com/JayPengX/Orbit-Securities) | A Taiwan broker on play money |
| [Orbit Class](https://github.com/JayPengX/Orbit-Class) | Today's classes at a glance |
| [Orbit Beats](https://github.com/JayPengX/Orbit-Beats) | Endless music and your own beats |
| [Orbit Law](https://github.com/JayPengX/Orbit-Law) | Laws, rulings and bills, linked |
| [Orbit Money](https://github.com/JayPengX/Orbit-Money) | Your own books |
| [Orbit-Core](https://github.com/JayPengX/Orbit-Core) | The kit, the Orbit Pass and the Workers behind them all |

How it was all built, in pictures and numbers: [jaypengx.com/showcase](https://jaypengx.com/showcase/).
