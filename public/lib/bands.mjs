// The bands: who plays each part of a song, through which tools, and on what
// kit (lib/band.mjs plays them, lib/writer.mjs hands them their parts). A
// genre has a few whole bands; a song has one of them, never a mixture.
//
//   parts[id]: an instrument and its strip, or several playing together
//     lv    how loud, dB RMS over the time it plays (measured, so a quiet instrument and a loud one sit alike)
//     db    how loud, for drums (every sound of a kit is first brought to one level)
//     duck  how far it steps aside for the kick, over `duckFor` beats
//     plate, room, echo   how much of it goes to each, dB

import * as V from './tones.mjs';

const hp = f => ['hp', f, 0, 0.7], lp = f => ['lp', f, 0, 0.7], pk = (f, d, q = 1) => ['peak', f, d, q], hi = (f, d) => ['high', f, d], lo = (f, d) => ['low', f, d];
const rec = (name, more = {}) => ({ rec: name, ...more }), made = (f, more = {}) => ({ made: f, ...more });

// ---- Kits ----

// What the sweeps and hits between sections are made of, whatever the kit.
const FX = {
  crash: { layers: [rec('punk.crash')], eq: [hp(420), hi(7000, -1.5)], db: -3 },
  suck: { layers: [made((sr, beat, bank) => V.backwards(bank.drums.punk.crash[0], (beat * 3) / sr, sr))], eq: [hp(500)], db: -5, ends: true },
  rise: { layers: [made((sr, beat) => V.rise((beat * 16) / sr, sr, { from: 350, to: 7500 }))], eq: [hp(300)], db: -7 },
  rise2: { layers: [made((sr, beat) => V.rise((beat * 8) / sr, sr, { from: 500, to: 7000 }))], eq: [hp(300)], db: -8 },
  boom: { layers: [made(sr => V.boom(sr))], db: -4 }
};
export const KITS = {
  // K-pop: a tight electronic kick, a clap over a real snare, small bright tops.
  pop: {
    ...FX,
    k: { layers: [made(sr => V.thump(sr, { top: 235, end: 51, fall: 0.021, hold: 0.05, len: 0.1, click: 0.45, drive: 1.5 })), rec('punk.kick', { db: -9, eq: [hp(1100)], len: 0.12 })], db: 0 },
    s: { layers: [made(sr => V.clap(sr, { hz: 1350, tail: 0.085 })), rec('punk.snare', { semi: 3, len: 0.2, db: -1, eq: [hp(190)] }), made(sr => V.crack(sr, { hz: 215, tone: 0.06, noise: 0.45, tail: 0.08 }), { db: -5 })], db: 0 },
    h: { layers: [made(sr => V.tick(sr, { d: 0.02, hz: 7600 })), rec('punk.hat', { db: -7, len: 0.07, eq: [hp(5000)] })], db: 0, pan: 0.12 },
    o: { layers: [made(sr => V.tick(sr, { d: 0.075, hz: 7000 })), rec('punk.open', { db: -4, len: 0.2, eq: [hp(4500)] })], db: 0, pan: -0.1, choke: ['h'] },
    z: { layers: [rec('perc.shaker1', { eq: [hp(3500)] })], db: 0, pan: -0.35 },
    p: { layers: [rec('tr808.rim', { eq: [hp(500)] })], db: 0, pan: 0.4 }
  },
  // The lighter one: a round kick, a snap, a rim.
  air: {
    ...FX,
    k: { layers: [made(sr => V.thump(sr, { top: 170, end: 47, fall: 0.028, hold: 0.06, len: 0.13, click: 0.25, drive: 0.9 })), rec('brk.kick', { db: -10, eq: [hp(900)], len: 0.1 })], db: 0 },
    s: { layers: [made(sr => V.snap(sr), { db: -2 }), rec('brk.snare', { semi: 1, len: 0.16, eq: [hp(200)] }), made(sr => V.clap(sr, { hz: 1700, tail: 0.06, seed: 8 }), { db: -6 })], db: 0 },
    h: { layers: [rec('brk.hat', { len: 0.06, eq: [hp(4500)] }), made(sr => V.tick(sr, { d: 0.016, hz: 8200, tone: 0.25 }), { db: -4 })], db: 0, pan: 0.15 },
    o: { layers: [rec('brk.open', { len: 0.16, eq: [hp(4500)] })], db: 0, pan: -0.12, choke: ['h'] },
    z: { layers: [rec('perc.shaker2', { eq: [hp(3500)] })], db: 0, pan: -0.35 },
    p: { layers: [rec('punk.side', { semi: 4, len: 0.09 })], db: 0, pan: 0.42 }
  },
  // Punk: a real kit, close, with a made kick, snare and hat under its own for the punch and the clean top.
  punk: {
    ...FX,
    k: { layers: [rec('punk.kick', { eq: [pk(70, 3), pk(380, -8, 0.8), pk(3500, 5, 0.9)], len: 0.3 }), made(sr => V.thump(sr, { top: 190, end: 58, fall: 0.02, hold: 0.04, len: 0.08, click: 0.3, drive: 1.2 }), { db: -2 })], db: 0 },
    s: { layers: [rec('punk.snare', { eq: [hp(120), pk(220, 3), pk(600, -5, 0.9), pk(5000, 3, 0.8)], len: 0.35 }), made(sr => V.crack(sr, { hz: 200, body: 0.8, tone: 0.08, noise: 0.7, tail: 0.11, bright: 0.6 }), { db: -3 }), made(sr => V.clap(sr, { hz: 1500, tail: 0.06, seed: 6 }), { db: -10 })], db: 0 }, x: { layers: [rec('punk.side')], db: -2 },
    h: { layers: [made(sr => V.tick(sr, { d: 0.022, hz: 7200 })), rec('punk.hat', { db: -5, len: 0.09, eq: [hp(4000)] })], db: 0, pan: -0.22 }, p: { layers: [made(sr => V.tick(sr, { d: 0.018, hz: 7600 })), rec('punk.pedal', { db: -5, len: 0.08, eq: [hp(4000)] })], db: -4, pan: -0.22 },
    o: { layers: [made(sr => V.tick(sr, { d: 0.085, hz: 6800 })), rec('punk.slosh', { db: -4, len: 0.4, eq: [hp(3500)] })], db: 0, pan: -0.22, choke: ['h', 'p', 'o'] },
    r: { layers: [rec('punk.ride', { eq: [hp(1200), pk(3000, -3, 0.9)], len: 0.6 })], db: -2, pan: 0.32 }, b: { layers: [rec('punk.bell', { eq: [hp(900)], len: 0.6 })], db: -2, pan: 0.32 }, c: { layers: [rec('punk.crash', { eq: [hp(700), pk(3000, -3, 0.8)] })], db: 0, pan: -0.2 }, d: { layers: [rec('punk.crash2', { eq: [hp(700), pk(3000, -3, 0.8)] })], db: 0, pan: 0.25 },
    t: { layers: [rec('punk.tomH', { eq: [pk(450, -5, 0.8)] })], db: 0, pan: -0.2 }, m: { layers: [rec('punk.tomM', { eq: [pk(420, -5, 0.8)] })], db: 0, pan: 0.08 }, f: { layers: [rec('punk.tomL', { eq: [pk(380, -5, 0.8)] })], db: 0, pan: 0.34 }
  },
  // D&B: a hard, short kick and snare made for the speed, and a drummer's kit pitched up over them.
  dnb: {
    ...FX,
    k: { layers: [made(sr => V.thump(sr, { top: 260, end: 56, fall: 0.017, hold: 0.035, len: 0.075, click: 0.6, drive: 1.8 })), rec('brk.kick', { db: -5, eq: [hp(140)], len: 0.16 })], db: 0 },
    s: { layers: [made(sr => V.crack(sr, { hz: 205, body: 0.9, tone: 0.075, noise: 0.7, tail: 0.1, bright: 0.8 })), rec('brk.snare', { eq: [hp(170)] }), made(sr => V.clap(sr, { hz: 1800, tail: 0.05 }), { db: -9 })], db: 0 },
    h: { layers: [made(sr => V.tick(sr, { d: 0.024, hz: 7800 })), rec('brk.hat', { db: -3, eq: [hp(4000)] })], db: 0, pan: 0.14 },
    bk: { layers: [rec('brk.kick')], db: 0 }, bs: { layers: [rec('brk.snare')], db: 0 }, bx: { layers: [rec('brk.side')], db: -2 }, bh: { layers: [made(sr => V.tick(sr, { d: 0.02, hz: 7000 })), rec('brk.hat', { db: -4, len: 0.08, eq: [hp(3500)] })], db: 0, pan: -0.2 }, bo: { layers: [made(sr => V.tick(sr, { d: 0.07, hz: 6800 })), rec('brk.open', { db: -4, len: 0.25, eq: [hp(3500)] })], db: 0, pan: -0.2, choke: ['bh', 'bp', 'bo'] }, bp: { layers: [rec('brk.pedal', { eq: [hp(3000)], len: 0.08 })], db: -4, pan: -0.2 },
    br: { layers: [made(sr => V.tick(sr, { d: 0.03, hz: 7600, tone: 0.3, seed: 15 })), rec('brk.ride', { db: -8, len: 0.18, eq: [hp(4000)] })], db: -3, pan: 0.25 }, bm: { layers: [rec('brk.tomM')], db: 0, pan: 0.1 }, bf: { layers: [rec('brk.tomL')], db: 0, pan: -0.1 }, c: { layers: [rec('brk.crash')], db: 0 }
  }
};

// ---- Instruments several bands share ----

const saws = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'saw', uni: 7, det: 17, wide: 1 }, { w: 'saw', semi: 12, uni: 3, det: 11, wide: 1, g: 0.22 }], amp: [0.006, 0.4, 0.75, 0.08], lp: { f, env: 0.9, a: 0.004, d: 0.2, s: 0.4, q: 0.75, vel: 0.8 }, hp: 190 }, ...more });
const pluck = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'saw', uni: 3, det: 8, wide: 0.7 }, { w: 'square', semi: -12, g: 0.3 }], amp: [0.002, 0.2, 0.06, 0.12], lp: { f, env: 2.8, a: 0.001, d: 0.1, s: 0.05, q: 1.05, poles: 4, vel: 1, key: 0.4 }, hp: 170 }, ...more });
const air = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'soft', uni: 5, det: 13, wide: 1 }, { w: 'tri', semi: 12, uni: 3, det: 8, wide: 1, g: 0.35 }], amp: [0.18, 0.8, 0.85, 0.35], lp: { f, env: 0.4, a: 0.5, d: 1, s: 0.8, q: 0.7 }, hp: 230 }, ...more });
const rhodes = (more = {}) => ({ play: 'tape', inst: 'rhodes', rel: 0.16, eq: [hp(140), pk(320, -2.5, 0.8), pk(2200, 2, 0.9), hi(6000, 1)], drive: 0.25, chorus: { mix: 0.3 }, sway: [0.9, 0.16], ...more });
const sub = (more = {}) => ({ group: 'bass', play: 'low', p: { warm: 0.3 }, eq: [lp(1800)], ...more });
// (The octave over it, round: what a small speaker plays of a bass, and the warmth between the bass and the band.)
const body = (more = {}) => ({ group: 'bass', play: 'low', up: 12, p: { warm: 0.6 }, eq: [hp(70), lp(700)], lv: -20, ...more });

// A smooth lead: triangles and a soft saw close together, a little vibrato once it holds.
const sung = (more = {}, p = {}) => ({ group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 6, wide: 0.6 }, { w: 'soft', uni: 3, det: 9, wide: 0.8, g: 0.5 }], amp: [0.01, 0.5, 0.6, 0.12], lp: { f: 2200, env: 0.6, a: 0.002, d: 0.2, s: 0.5, q: 0.7, vel: 0.6 }, hp: 180, vib: { hz: 5.2, cents: 9, after: 0.25 }, ...p }, comp: { thr: -20, ratio: 2.5, atk: 0.01, rel: 0.1 }, lv: -16.5, plate: -14, echo: -14, duck: 0.12, ...more });
const picked = (inst, more = {}) => ({ play: 'tape', inst, rel: 0.12, eq: [hp(200), pk(450, -2, 0.9)], comp: { thr: -26, ratio: 3.5, atk: 0.004, rel: 0.1 }, chorus: { mix: 0.3 }, ...more });

// A bass guitar's middle and bite, its low end made: a real string's is never quite steady.
const bassGuitar = (more = {}, deep = {}) => [{ group: 'bass', play: 'tape', inst: 'bass', rel: 0.05, eq: [hp(180), pk(900, 2, 0.9), lp(4000)], comp: { thr: -24, ratio: 4, atk: 0.008, rel: 0.1 }, drive: 0.5, lv: -21, duck: 0.3, duckFor: 0.3, ...more }, sub({ p: { warm: 0.45 }, eq: [lp(1200)], lv: -17, duck: 0.3, duckFor: 0.3, ...deep }), body({ duck: 0.3, duckFor: 0.3 })];
const pickBass = (more = {}, deep = {}) => [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.5, sync: true }], amp: [0.002, 0.4, 0.55, 0.03], lp: { f: 300, env: 2.3, a: 0.001, d: 0.11, s: 0.25, q: 1, poles: 4, vel: 0.8, key: 0.5 }, drive: 0.5 }, eq: [hp(80), pk(900, 2)], lv: -19.5, duck: 0.2, duckFor: 0.25, ...more }, sub({ lv: -17, duck: 0.3, duckFor: 0.25, ...deep }), body({ duck: 0.25, duckFor: 0.25 })];

// Short chords on a clean guitar, high up, as a funk player's.
const chops = (more = {}) => ({ play: 'tape', inst: 'clean', rel: 0.05, rake: 0.009, up: 12, eq: [hp(240), pk(500, -3, 0.9), pk(2800, 3, 0.9)], comp: { thr: -26, ratio: 4, atk: 0.003, rel: 0.09 }, chorus: { mix: 0.35 }, lv: -21, pan: 0.3, plate: -17, duck: 0.15, ...more });

// ---- The bands ----

const kpopDrums = {
  kick: { group: 'drums', play: 'drums', db: 0 }, snare: { group: 'drums', play: 'drums', db: -2, room: -15, plate: -24 }, hats: { group: 'drums', play: 'drums', db: -13.5, tail: 0.6 },
  shake: { group: 'drums', play: 'drums', db: -21, tail: 0.6 }, perc: { group: 'drums', play: 'drums', db: -15, room: -14, echo: -20, tail: 1 }, fx: { group: 'music', play: 'sound', db: -7, plate: -16, tail: 8 }
};
const kpopMix = {
  groups: { drums: { comp: { thr: -10, ratio: 2.2, atk: 0.018, rel: 0.09, mix: 0.6 }, drive: 0.15 }, bass: { comp: { thr: -20, ratio: 3, atk: 0.012, rel: 0.12 } }, music: { eq: [hp(130), pk(400, -1.5, 0.8)] }, lead: {} },
  rooms: { plate: { secs: 1.7, damp: 5600, pre: 0.022, gain: 0.9, lowCut: 300 }, room: { secs: 0.35, gain: 0.8 }, echo: { back: 0.32, gain: 0.8, dark: 3600 }, duck: 0.35 },
  master: { eq: [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 2)] }
};
const punkDrums = {
  kick: { group: 'drums', play: 'drums', db: 0, room: -20 }, snare: { group: 'drums', play: 'drums', db: -0.5, room: -12, plate: -22 }, hats: { group: 'drums', play: 'drums', db: -9.5, room: -20 },
  cymbal: { group: 'drums', play: 'drums', db: -8.5, room: -20, tail: 3 }, toms: { group: 'drums', play: 'drums', db: -2, room: -13 }
};
const punkMix = {
  groups: { drums: { comp: { thr: -12, ratio: 3, atk: 0.014, rel: 0.08, mix: 0.55 }, drive: 0.3 }, bass: { comp: { thr: -22, ratio: 4, atk: 0.01, rel: 0.1 } }, music: { eq: [hp(90)], comp: { thr: -14, ratio: 2, atk: 0.02, rel: 0.12 } }, lead: {} },
  rooms: { plate: { secs: 1.4, damp: 4600, pre: 0.018, gain: 0.8, lowCut: 300 }, room: { secs: 0.55, gain: 1 }, echo: { back: 0.28, gain: 0.7, dark: 2800 } },
  master: { eq: [pk(280, -1.2, 0.8), hi(8000, 1.5)] }
};
const gtr = (side, more = {}) => ({ play: 'guitar', side, amp: { drive: 11 }, pan: side === 'L' ? -0.82 : 0.82, lv: -17.5, room: -22, ...more });
const dnbDrums = {
  kick: { group: 'drums', play: 'drums', db: 0 }, snare: { group: 'drums', play: 'drums', db: -0.5, room: -14, plate: -22 }, hats: { group: 'drums', play: 'drums', db: -14, tail: 0.6 },
  break: { group: 'drums', play: 'drums', db: -7, eq: [hp(190)], comp: { thr: -20, ratio: 4, atk: 0.004, rel: 0.06, gain: 4 }, drive: 0.7, after: [hi(6000, 1.5)], room: -18, tail: 1 }, cymbal: { group: 'drums', play: 'drums', db: -8, plate: -20, tail: 3 }, fx: { group: 'music', play: 'sound', db: -7, plate: -14, tail: 8 }
};
const dnbMix = {
  groups: { drums: { comp: { thr: -10, ratio: 2.5, atk: 0.012, rel: 0.07, mix: 0.6 }, drive: 0.25 }, bass: { comp: { thr: -18, ratio: 2.5, atk: 0.015, rel: 0.1 } }, music: { eq: [hp(150), pk(350, -1.5, 0.8)] }, lead: {} },
  rooms: { plate: { secs: 2.6, damp: 5200, pre: 0.03, gain: 1, lowCut: 320 }, room: { secs: 0.4, gain: 0.8 }, echo: { back: 0.45, gain: 1, dark: 3400 }, duck: 0.3 },
  master: { eq: [pk(300, -1, 0.8), hi(8000, 2.5)] }
};

export const BANDS = {
  kpop: [
    {
      id: 'bright', kit: 'pop', ...kpopMix, parts: {
        ...kpopDrums,
        bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.5, sync: true }], amp: [0.003, 0.3, 0.6, 0.04], lp: { f: 240, env: 2.3, a: 0.001, d: 0.11, s: 0.25, q: 1.1, poles: 4, vel: 0.8, key: 0.5 }, drive: 0.5 }, eq: [hp(90), pk(900, 2, 1)], lv: -19.5, duck: 0.5, duckFor: 0.4 }, sub({ lv: -17, duck: 0.75, duckFor: 0.45 }), body({ duck: 0.6, duckFor: 0.45 })],
        chords: [saws(4600, { lv: -21.5, duck: 0.72, duckFor: 0.8, plate: -17, eq: [pk(380, -2, 0.8), hi(7000, 1.5)] }), chops({ lv: -21.5 })],
        pad: air(2400, { lv: -28, duck: 0.6, duckFor: 0.9, plate: -11 }),
        riff: picked('clean', { rel: 0.09, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.4 }, lv: -22, plate: -16, echo: -16, duck: 0.2 }),
        soft: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 6, wide: 0.6 }, { w: 'saw', uni: 3, det: 9, wide: 0.8, g: 0.35 }], amp: [0.004, 0.5, 0.35, 0.14], lp: { f: 1500, env: 1.2, a: 0.002, d: 0.2, s: 0.3, q: 0.8 }, hp: 200 }, lv: -21.5, plate: -12, echo: -13 },
        soft2: rhodes({ lv: -22, plate: -14, duck: 0.2 }),
        lead: [sung({ lv: -21 }), picked('clean', { group: 'lead', lv: -21.5, plate: -14, echo: -14, vib: { hz: 5, cents: 7, after: 0.25 } }), { group: 'lead', play: 'chime', up: 12, p: { tail: 0.4, pairs: [{ c: 1, m: 2, i: 0.35, d: 0.12, g: 1, a: 0.28 }] }, eq: [hp(500)], lv: -31, plate: -12, echo: -14 }],
        harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 5, det: 14, wide: 1 }], amp: [0.006, 0.5, 0.6, 0.1], lp: { f: 1500, env: 1.4, a: 0.002, d: 0.2, s: 0.4, q: 0.8 }, hp: 280 }, lv: -23, plate: -13, echo: -18, duck: 0.2 }
      }
    },
    {
      id: 'air', kit: 'air', ...kpopMix, parts: {
        ...kpopDrums,
        bass: [sub({ p: { warm: 0.55 }, lv: -16, duck: 0.55, duckFor: 0.35 }), body({ lv: -19, duck: 0.5, duckFor: 0.35 }), { group: 'bass', play: 'synth', p: { osc: [{ w: 'tri', sync: true }, { w: 'saw', g: 0.3, sync: true }], amp: [0.003, 0.25, 0.35, 0.04], lp: { f: 420, env: 1.8, a: 0.001, d: 0.09, s: 0.2, q: 0.9, poles: 4 } }, eq: [hp(110)], lv: -23, duck: 0.3 }],
        chords: [chops({ lv: -20.5, pan: -0.25 }), rhodes({ lv: -25, duck: 0.3, duckFor: 0.5, plate: -16, echo: -20 })],
        pad: air(3000, { lv: -27, duck: 0.5, duckFor: 0.8, plate: -10 }),
        riff: { play: 'tape', inst: 'piano', rel: 0.12, eq: [hp(220), pk(450, -2, 0.9)], comp: { thr: -26, ratio: 3, atk: 0.01, rel: 0.12 }, lv: -22, plate: -13, echo: -15, duck: 0.2 },
        soft: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 7, wide: 0.7 }, { w: 'square', g: 0.18 }], amp: [0.012, 0.6, 0.5, 0.16], lp: { f: 1900, env: 0.8, a: 0.004, d: 0.25, s: 0.4, q: 0.8 }, hp: 200, vib: { hz: 5, cents: 7, after: 0.3 } }, lv: -21, plate: -11, echo: -13 },
        soft2: pluck(800, { lv: -23.5, echo: -14, plate: -15, spread: 0.3 }),
        lead: sung({ lv: -19, plate: -12, echo: -13 }, { osc: [{ w: 'sine' }, { w: 'tri', g: 0.35, uni: 3, det: 8, wide: 0.8 }], amp: [0.014, 0.6, 0.7, 0.13], lp: { f: 3000, env: 0.3, a: 0.01, d: 0.3, s: 0.6, q: 0.7 } }),
        harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 9, wide: 1 }, { w: 'saw', uni: 3, det: 12, wide: 1, g: 0.3 }], amp: [0.01, 0.5, 0.5, 0.12], lp: { f: 1600, env: 1, a: 0.003, d: 0.2, s: 0.4, q: 0.8 }, hp: 260 }, lv: -23, plate: -11, echo: -17, duck: 0.15 }
      }
    },
    {
      id: 'gloss', kit: 'pop', ...kpopMix, sounds: { s: { layers: [rec('punk.snare', { semi: 1, len: 0.3 }), made(sr => V.clap(sr, { hz: 1500, tail: 0.07 }), { db: -4 })], db: 0 }, p: { layers: [rec('perc.conga2')], db: 0, pan: 0.4 } }, parts: {
        ...kpopDrums,
        bass: bassGuitar(),
        chords: [chops({ lv: -21, pan: 0.35 }), rhodes({ lv: -22.5, duck: 0.3, plate: -18, pan: -0.25 })],
        pad: air(2600, { lv: -28, duck: 0.4, duckFor: 0.8, plate: -11 }),
        riff: { play: 'tape', inst: 'clean', rel: 0.09, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], comp: { thr: -26, ratio: 3.5, atk: 0.004, rel: 0.1 }, chorus: { mix: 0.4 }, lv: -22, plate: -16, echo: -17, pan: 0.25 },
        soft: rhodes({ group: 'lead', up: 0, lv: -20, plate: -12, echo: -14, sway: null }),
        soft2: rhodes({ lv: -22, plate: -14 }),
        lead: [picked('clean', { group: 'lead', lv: -20, plate: -14, echo: -14, vib: { hz: 5, cents: 7, after: 0.25 } }), sung({ lv: -23 })],
        harm: { group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 3, det: 9, wide: 0.9 }], amp: [0.02, 0.6, 0.7, 0.1], lp: { f: 1300, env: 1.3, a: 0.02, d: 0.25, s: 0.5, q: 0.9 }, hp: 260 }, lv: -23, plate: -13, echo: -18 }
      }
    },
    {
      id: 'neon', kit: 'pop', ...kpopMix, sounds: { p: { layers: [rec('perc.claves1', { semi: -3 })], db: 0, pan: 0.4 } }, parts: {
        ...kpopDrums,
        bass: [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', uni: 2, det: 9, wide: 0.3 }, { w: 'square', g: 0.5 }], amp: [0.003, 0.4, 0.7, 0.04], lp: { f: 320, env: 1.9, a: 0.002, d: 0.16, s: 0.35, q: 1.2, poles: 4, vel: 0.8 }, drive: 1.1 }, eq: [hp(110), pk(1100, 2, 1)], lv: -19, duck: 0.55, duckFor: 0.45 }, sub({ p: { warm: 0.4 }, lv: -17, duck: 0.75, duckFor: 0.5 }), body({ duck: 0.6, duckFor: 0.5 })],
        chords: [saws(2600, { lv: -22, duck: 0.8, duckFor: 0.95, plate: -15, echo: -22, eq: [pk(320, -2, 0.8)] }), chops({ lv: -22, echo: -16 })],
        pad: air(1700, { lv: -28, duck: 0.6, duckFor: 0.9, plate: -10 }),
        riff: pluck(620, { lv: -22, duck: 0.3, echo: -13, plate: -17, spread: 0.3 }),
        soft: pluck(1100, { group: 'lead', lv: -21, plate: -12, echo: -12 }),
        soft2: air(2200, { lv: -23, plate: -11, echo: -16 }),
        lead: sung({ lv: -18.5, echo: -12.5 }, { osc: [{ w: 'tri', uni: 3, det: 7, wide: 0.6 }, { w: 'square', semi: -12, g: 0.22 }, { w: 'soft', uni: 3, det: 11, wide: 0.9, g: 0.5 }], amp: [0.005, 0.4, 0.5, 0.11] }),
        harm: pluck(1400, { group: 'lead', lv: -22.5, plate: -13, echo: -15, spread: 0.4 })
      }
    }
  ],
  punk: [
    {
      id: 'loud', kit: 'punk', ...punkMix, sounds: { s: { layers: [rec('punk.snare', { semi: 1, len: 0.45 })], db: 0 } }, parts: {
        ...punkDrums, gtrL: gtr('L'), gtrR: gtr('R', { amp: { drive: 10, bite: 1 } }),
        bass: bassGuitar({ drive: 1.1, lv: -20 }, { duck: 0.2, duckFor: 0.2 }),
        pick: { play: 'guitar', side: 'R', amp: { drive: 4, bite: 1 }, pan: 0.3, lv: -22, room: -16, echo: -20 },
        lead: { group: 'lead', play: 'guitar', side: 'L', add: [-12], amp: { drive: 27, sing: 9, mid: 2.5, dark: 0.15 }, vib: { hz: 5.6, cents: 14, after: 0.2 }, pan: 0, lv: -18, plate: -15, echo: -16 },
        harm: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 25, sing: 8, mid: 2, dark: 0.2 }, vib: { hz: 5.2, cents: 12, after: 0.25 }, pan: 0.35, lv: -21, plate: -14, echo: -18 }
      }
    },
    {
      id: 'tight', kit: 'punk', ...punkMix, sounds: { s: { layers: [rec('punk.snare', { semi: 2, len: 0.4 })], db: 0 } }, parts: {
        ...punkDrums, gtrL: gtr('L', { amp: { drive: 9, bite: 1.5 } }), gtrR: gtr('R', { amp: { drive: 10, mid: 1 } }),
        bass: pickBass(),
        pick: { play: 'guitar', side: 'L', amp: { drive: 3, bite: 1.5 }, pan: -0.3, lv: -22, room: -16, echo: -18 },
        lead: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 28, sing: 9, mid: 3, dark: 0.1 }, vib: { hz: 5.5, cents: 15, after: 0.18 }, pan: 0, lv: -18, plate: -14, echo: -14 },
        harm: { group: 'lead', play: 'guitar', side: 'L', amp: { drive: 25, sing: 8, mid: 2, dark: 0.2 }, vib: { hz: 5.2, cents: 12, after: 0.25 }, pan: -0.35, lv: -21, plate: -14, echo: -18 }
      }
    },
    {
      id: 'sunny', kit: 'punk', ...punkMix, sounds: { s: { layers: [rec('punk.snare', { semi: 3, len: 0.35 })], db: 0 } }, parts: {
        ...punkDrums, gtrL: gtr('L', { amp: { drive: 6, bite: 1, low: -1 } }), gtrR: gtr('R', { amp: { drive: 8 } }),
        bass: pickBass({ p: { osc: [{ w: 'saw', sync: true }, { w: 'square', g: 0.4, sync: true }], amp: [0.002, 0.5, 0.5, 0.03], lp: { f: 480, env: 1.8, a: 0.001, d: 0.1, s: 0.3, q: 0.9, poles: 4, vel: 0.8, key: 0.4 }, drive: 0.3 } }),
        pick: { play: 'guitar', side: 'R', amp: { drive: 2, bite: 2 }, chorus: { mix: 0.3 }, pan: 0.25, lv: -21.5, room: -14, echo: -17 },
        // (A synthesizer sings it: the old punk bands' organ-like one.)
        lead: [{ group: 'lead', play: 'synth', p: { osc: [{ w: 'saw', uni: 2, det: 7, wide: 0.4 }, { w: 'square', semi: -12, g: 0.6 }], amp: [0.006, 0.6, 0.75, 0.06], lp: { f: 1700, env: 1.3, a: 0.004, d: 0.2, s: 0.55, q: 1.2, key: 0.3 }, hp: 200, vib: { hz: 5.6, cents: 13, after: 0.2 }, drive: 0.6 }, eq: [pk(1500, 2, 0.9)], lv: -19.5, plate: -15, echo: -16 }, { group: 'lead', play: 'guitar', side: 'L', amp: { drive: 25, sing: 8, mid: 2, dark: 0.2 }, vib: { hz: 5.6, cents: 12, after: 0.2 }, pan: -0.15, lv: -21.5, plate: -16 }],
        harm: { group: 'lead', play: 'guitar', side: 'R', amp: { drive: 25, sing: 8, mid: 2, dark: 0.2 }, vib: { hz: 5.2, cents: 12, after: 0.25 }, pan: 0.35, lv: -21, plate: -14, echo: -18 }
      }
    }
  ],
  dnb: [
    {
      id: 'liquid', kit: 'dnb', ...dnbMix, parts: {
        ...dnbDrums, sub: [sub({ p: { warm: 0.35 }, lv: -15, duck: 0.55, duckFor: 0.22 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.22 })],
        reese: { group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', cents: -9, pan: -0.5 }, { w: 'saw', cents: 9, pan: 0.5 }, { w: 'saw', semi: 12, cents: 4, g: 0.35 }], amp: [0.012, 1, 0.9, 0.05], lp: { f: 420, env: 0.9, a: 0.12, d: 0.5, s: 0.4, q: 0.9, poles: 4 }, drive: 0.7 }, eq: [hp(130)], lv: -26, duck: 0.5, duckFor: 0.25 },
        keys: rhodes({ lv: -18.5, plate: -13, echo: -14, duck: 0.25, duckFor: 0.3 }), pad: air(2200, { lv: -27, plate: -9, duck: 0.4, duckFor: 0.5 }),
        riff: picked('clean', { rel: 0.09, eq: [hp(200), pk(450, -3, 0.9), pk(2600, 2.5, 0.9)], chorus: { mix: 0.4 }, lv: -22, plate: -13, echo: -14 }),
        bell: { group: 'lead', play: 'chime', p: { tail: 1.1, pairs: [{ c: 1, m: 1, i: 0.5, d: 0.9, g: 1, a: 1.1 }, { c: 1, m: 3, i: 0.9, d: 0.12, g: 0.45, a: 0.5 }, { c: 2, m: 5, i: 0.5, d: 0.06, g: 0.12, a: 0.3 }] }, eq: [hp(250), pk(900, 1.5, 0.8)], lv: -19, plate: -11, echo: -10, duck: 0.12 },
        high: air(3800, { group: 'lead', up: 0, lv: -24, plate: -9, echo: -14 }),
        soft: rhodes({ group: 'lead', lv: -18.5, plate: -10, echo: -10, sway: null })
      }
    },
    {
      id: 'deep', kit: 'dnb', ...dnbMix, parts: {
        ...dnbDrums, sub: [sub({ p: { warm: 0.45 }, lv: -14.5, duck: 0.6, duckFor: 0.22 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.22 })],
        reese: { group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', cents: -14, pan: -0.7 }, { w: 'saw', cents: 13, pan: 0.7 }, { w: 'square', g: 0.4 }], amp: [0.01, 1, 0.9, 0.05], lp: { f: 560, env: 1.2, a: 0.2, d: 0.6, s: 0.4, q: 1.1, poles: 4 }, drive: 1.4 }, eq: [hp(140), pk(700, 2, 1)], lv: -19.5, duck: 0.55, duckFor: 0.25 },
        keys: { play: 'synth', p: { osc: [{ w: 'saw', uni: 5, det: 14, wide: 1 }], amp: [0.004, 0.3, 0.2, 0.2], lp: { f: 900, env: 2, a: 0.002, d: 0.16, s: 0.1, q: 0.9, poles: 4 }, hp: 200 }, lv: -20, plate: -11, echo: -12, duck: 0.3, duckFor: 0.35 }, pad: air(1700, { lv: -26, plate: -9, duck: 0.45, duckFor: 0.5 }),
        riff: picked('clean', { rel: 0.03, eq: [hp(260), pk(500, -3, 0.9), pk(2200, 2, 0.9)], chorus: { mix: 0.25 }, lv: -22.5, plate: -12, echo: -12 }),
        bell: pluck(1300, { group: 'lead', lv: -19, plate: -11, echo: -9.5, duck: 0.12, spread: 0.3 }),
        high: { group: 'lead', play: 'chime', p: { tail: 0.9, pairs: [{ c: 1, m: 1, i: 0.4, d: 0.6, g: 1, a: 0.8 }] }, eq: [hp(300)], lv: -24, plate: -9, echo: -12 },
        soft: air(2600, { group: 'lead', lv: -19.5, plate: -10, echo: -11 })
      }
    },
    {
      id: 'dawn', kit: 'dnb', ...dnbMix, parts: {
        ...dnbDrums, sub: [sub({ p: { warm: 0.4 }, lv: -15, duck: 0.55, duckFor: 0.22 }), body({ lv: -18.5, duck: 0.5, duckFor: 0.22 })],
        reese: { group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', cents: -8, pan: -0.4 }, { w: 'saw', cents: 8, pan: 0.4 }], amp: [0.01, 1, 0.9, 0.05], lp: { f: 380, env: 0.8, a: 0.1, d: 0.5, s: 0.4, q: 0.8, poles: 4 }, drive: 0.5 }, eq: [hp(130)], lv: -23, duck: 0.5, duckFor: 0.25 },
        keys: { play: 'tape', inst: 'clean', rel: 0.25, rake: 0.012, eq: [hp(180), pk(420, -3, 0.9), pk(2500, 2, 0.9)], comp: { thr: -26, ratio: 3, atk: 0.01, rel: 0.12 }, chorus: { mix: 0.45 }, lv: -19, plate: -11, echo: -12, duck: 0.2, duckFor: 0.3 }, pad: air(3000, { lv: -25.5, plate: -9, duck: 0.4, duckFor: 0.5 }),
        riff: { play: 'tape', inst: 'piano', rel: 0.14, eq: [hp(220), pk(450, -2, 0.9)], comp: { thr: -26, ratio: 3, atk: 0.01, rel: 0.12 }, lv: -22, plate: -11, echo: -13 },
        bell: { group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 6, wide: 0.7 }, { w: 'saw', uni: 3, det: 11, wide: 0.9, g: 0.35 }], amp: [0.004, 0.5, 0.3, 0.3], lp: { f: 1700, env: 1.4, a: 0.002, d: 0.2, s: 0.25, q: 0.8, key: 0.3 }, hp: 240 }, lv: -18.5, plate: -11, echo: -10, duck: 0.12 },
        high: air(3600, { group: 'lead', lv: -24, plate: -9, echo: -14 }),
        soft: rhodes({ group: 'lead', lv: -18.5, plate: -10, echo: -10, sway: null })
      }
    }
  ]
};
