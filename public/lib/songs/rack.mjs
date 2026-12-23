// What the bands are put together from: the recorded and made sounds of a kit,
// and the instruments more than one genre plays, each with its own tools
// (lib/band.mjs plays them).
//
//   a band's parts[id]: an instrument and its strip, or several playing together
//     lv    how loud, dB RMS over the time it plays (measured, so a quiet instrument and a loud one sit alike)
//     db    how loud, for drums (every sound of a kit is first brought to one level)
//     duck  how far it steps aside for the kick, over `duckFor` beats
//     plate, room, echo   how much of it goes to each, dB

export const hp = f => ['hp', f, 0, 0.7], lp = f => ['lp', f, 0, 0.7], pk = (f, d, q = 1) => ['peak', f, d, q], hi = (f, d) => ['high', f, d], lo = (f, d) => ['low', f, d];
// (A made one is given what makes it, lib/tones.mjs, by the band: the page, which only chooses songs, never loads that.
// It may start from a recorded one, `of`.)
export const rec = (name, more = {}) => ({ rec: name, ...more }), made = (f, more = {}) => ({ made: f, ...more });

// What the sweeps and hits between sections are made of, whatever the kit. (LEAD in page.mjs: how long the sweeps are.)
export const FX = {
  crash: { layers: [rec('punk.crash')], eq: [hp(420), hi(7000, -1.5)], db: -3 },
  suck: { layers: [made((V, sr, beat, crash) => V.backwards(crash, (beat * 3) / sr, sr), { of: 'punk.crash' })], eq: [hp(500)], db: -5 },
  rise: { layers: [made((V, sr, beat) => V.rise((beat * 16) / sr, sr, { from: 350, to: 7500 }))], eq: [hp(300)], db: -7 },
  rise2: { layers: [made((V, sr, beat) => V.rise((beat * 8) / sr, sr, { from: 500, to: 7000 }))], eq: [hp(300)], db: -8 },
  boom: { layers: [made((V, sr) => V.boom(sr))], db: -4 }
};

// ---- Instruments several bands share ----

export const saws = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'saw', uni: 7, det: 17, wide: 1 }, { w: 'saw', semi: 12, uni: 3, det: 11, wide: 1, g: 0.22 }], amp: [0.006, 0.4, 0.75, 0.08], lp: { f, env: 0.9, a: 0.004, d: 0.2, s: 0.4, q: 0.75, vel: 0.8 }, hp: 190 }, ...more });
export const pluck = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'saw', uni: 3, det: 8, wide: 0.7 }, { w: 'square', semi: -12, g: 0.3 }], amp: [0.002, 0.2, 0.06, 0.12], lp: { f, env: 2.8, a: 0.001, d: 0.1, s: 0.05, q: 1.05, poles: 4, vel: 1, key: 0.4 }, hp: 170 }, ...more });
export const air = (f, more = {}) => ({ play: 'synth', p: { osc: [{ w: 'soft', uni: 5, det: 13, wide: 1 }, { w: 'tri', semi: 12, uni: 3, det: 8, wide: 1, g: 0.35 }], amp: [0.18, 0.8, 0.85, 0.35], lp: { f, env: 0.4, a: 0.5, d: 1, s: 0.8, q: 0.7 }, hp: 230 }, ...more });
export const rhodes = (more = {}) => ({ play: 'tape', inst: 'rhodes', rel: 0.16, eq: [hp(140), pk(320, -2.5, 0.8), pk(2200, 2, 0.9), hi(6000, 1)], drive: 0.25, chorus: { mix: 0.3 }, sway: [0.9, 0.16], ...more });
export const sub = (more = {}) => ({ group: 'bass', play: 'low', p: { warm: 0.3 }, eq: [lp(1800)], ...more });
// (The octave over it, round: what a small speaker plays of a bass, and the warmth between the bass and the band.)
export const body = (more = {}) => ({ group: 'bass', play: 'low', up: 12, p: { warm: 0.6 }, eq: [hp(70), lp(700)], lv: -20, ...more });

// A smooth lead: triangles and a soft saw close together, a little vibrato once it holds.
export const sung = (more = {}, p = {}) => ({ group: 'lead', play: 'synth', p: { osc: [{ w: 'tri', uni: 3, det: 6, wide: 0.6 }, { w: 'soft', uni: 3, det: 9, wide: 0.8, g: 0.5 }], amp: [0.01, 0.5, 0.6, 0.12], lp: { f: 2200, env: 0.6, a: 0.002, d: 0.2, s: 0.5, q: 0.7, vel: 0.6 }, hp: 180, vib: { hz: 5.2, cents: 9, after: 0.25 }, ...p }, comp: { thr: -20, ratio: 2.5, atk: 0.01, rel: 0.1 }, lv: -16.5, plate: -14, echo: -14, duck: 0.12, ...more });
export const picked = (inst, more = {}) => ({ play: 'tape', inst, rel: 0.12, eq: [hp(200), pk(450, -2, 0.9)], comp: { thr: -26, ratio: 3.5, atk: 0.004, rel: 0.1 }, chorus: { mix: 0.3 }, ...more });

// A bass guitar's middle and bite, its low end made: a real string's is never quite steady.
export const bassGuitar = (more = {}, deep = {}) => [{ group: 'bass', play: 'tape', inst: 'bass', rel: 0.05, eq: [hp(180), pk(900, 2, 0.9), lp(4000)], comp: { thr: -24, ratio: 4, atk: 0.008, rel: 0.1 }, drive: 0.5, lv: -21, duck: 0.3, duckFor: 0.3, ...more }, sub({ p: { warm: 0.45 }, eq: [lp(1200)], lv: -17, duck: 0.3, duckFor: 0.3, ...deep }), body({ duck: 0.3, duckFor: 0.3 })];
export const pickBass = (more = {}, deep = {}) => [{ group: 'bass', play: 'synth', p: { osc: [{ w: 'saw', sync: true }, { w: 'square', semi: -12, g: 0.5, sync: true }], amp: [0.002, 0.4, 0.55, 0.03], lp: { f: 300, env: 2.3, a: 0.001, d: 0.11, s: 0.25, q: 1, poles: 4, vel: 0.8, key: 0.5 }, drive: 0.5 }, eq: [hp(80), pk(900, 2)], lv: -19.5, duck: 0.2, duckFor: 0.25, ...more }, sub({ lv: -17, duck: 0.3, duckFor: 0.25, ...deep }), body({ duck: 0.25, duckFor: 0.25 })];

// Short chords on a clean guitar, high up, as a funk player's.
export const chops = (more = {}) => ({ play: 'tape', inst: 'clean', rel: 0.05, rake: 0.009, up: 12, eq: [hp(240), pk(500, -3, 0.9), pk(2800, 3, 0.9)], comp: { thr: -26, ratio: 4, atk: 0.003, rel: 0.09 }, chorus: { mix: 0.35 }, lv: -21, pan: 0.3, plate: -17, duck: 0.15, ...more });

// ---- Channels and rooms most bands start from ----

// What the four groups go through, the shared rooms and the last touch: a genre says only what it wants otherwise.
export const mix = ({ drums = {}, bass = {}, music = {}, lead = {}, plate = {}, room = {}, echo = {}, duck = 0.35, eq = [lo(90, 0.5), pk(300, -1, 0.8), hi(8000, 2)], comp } = {}) => ({
  groups: { drums: { comp: { thr: -10, ratio: 2.2, atk: 0.018, rel: 0.09, mix: 0.6 }, drive: 0.15, ...drums }, bass: { comp: { thr: -20, ratio: 3, atk: 0.012, rel: 0.12 }, ...bass }, music: { eq: [hp(130), pk(400, -1.5, 0.8)], ...music }, lead },
  rooms: { plate: { secs: 1.9, damp: 5400, pre: 0.022, gain: 0.95, lowCut: 300, ...plate }, room: { secs: 0.35, gain: 0.8, ...room }, echo: { back: 0.38, gain: 0.9, dark: 3600, ...echo }, duck },
  master: { eq, ...(comp ? { comp } : {}) }
});

const drums = (db, more = {}) => ({ group: 'drums', play: 'drums', db, ...more });
// A drum machine's channels: how loud each is, and a little room round it. (`db`: a channel's own level.)
export const machine = (db = {}) => ({
  kick: drums(db.kick ?? 0), snare: drums(db.snare ?? -2, { room: -15, plate: -24 }), hats: drums(db.hats ?? -13.5, { tail: 0.6 }), shake: drums(db.shake ?? -21, { tail: 0.6 }), perc: drums(db.perc ?? -15, { room: -14, echo: -20, tail: 1 }),
  cymbal: drums(db.cymbal ?? -11, { room: -18, plate: -22, tail: 3 }), toms: drums(db.toms ?? -4, { room: -13, plate: -20 }), fx: { group: 'music', play: 'sound', db: db.fx ?? -7, plate: -16, tail: 8 }
});
// A drummer's: the same kit in one room.
export const drummer = (db = {}, room = -14) => ({
  kick: drums(db.kick ?? 0, { room: room - 7 }), snare: drums(db.snare ?? -1.5, { room, plate: -24 }), hats: drums(db.hats ?? -11, { room: room - 5 }), cymbal: drums(db.cymbal ?? -10, { room: room - 5, tail: 3 }), toms: drums(db.toms ?? -3, { room }),
  perc: drums(db.perc ?? -15, { room, tail: 1 }), shake: drums(db.shake ?? -20, { room: room - 4, tail: 0.6 }), fx: { group: 'music', play: 'sound', db: db.fx ?? -7, plate: -16, tail: 8 }
});
// A record going round: its dust as a sound of the kit, and the channel it's on.
export const dusty = (p = {}) => ({ layers: [made((V, sr, beat) => V.dust((beat * 16) / sr, sr, p))], db: 0 }), needle = (more = {}) => ({ group: 'music', play: 'sound', db: -33, tail: 0.1, ...more });
// Drawbars: an organ is a few sines, let go of at once.
export const organ = (bars, more = {}, p = {}) => ({ play: 'synth', p: { osc: bars.map(([semi, g]) => ({ w: 'sine', semi, g })), amp: [0.004, 1.2, 0.9, 0.05], drive: 0.35, ...p }, eq: [hp(150)], ...more });
export const grand = (more = {}) => ({ play: 'tape', inst: 'piano', rel: 0.12, eq: [hp(150), pk(380, -2, 0.8), pk(2600, 1.5, 0.9)], comp: { thr: -24, ratio: 2.5, atk: 0.012, rel: 0.14 }, ...more });
export const vibes = (more = {}) => ({ play: 'tape', inst: 'vibes2', rel: 0.5, eq: [hp(170), pk(3000, -2, 0.8)], sway: [4.6, 0.14], ...more });
// A mallet on wood: over in a third of a second.
export const marimba = (more = {}) => ({ play: 'chime', p: { tail: 0.25, pairs: [{ c: 1, m: 1, i: 0.15, d: 0.1, g: 1, a: 0.3 }, { c: 3.93, m: 1, i: 0.2, d: 0.03, g: 0.28, a: 0.06 }, { c: 9.2, m: 1, i: 0.3, d: 0.02, g: 0.08, a: 0.025 }] }, eq: [hp(180)], ...more });
export const nylon = (more = {}) => ({ play: 'tape', inst: 'nylon2', rel: 0.14, eq: [hp(110), pk(260, -2.5, 0.8), pk(2800, 2, 0.9)], comp: { thr: -24, ratio: 3, atk: 0.006, rel: 0.12 }, ...more });
export const wurli = (more = {}) => ({ play: 'tape', inst: 'wurli', rel: 0.12, eq: [hp(150), pk(350, -2, 0.8), pk(1900, 1.5, 0.9)], drive: 0.35, sway: [5.4, 0.22], ...more });
// An electric grand, and the glassy electric piano of 1983.
export const cp80 = (more = {}) => ({ play: 'tape', inst: 'cp80', rel: 0.12, eq: [hp(150), pk(350, -2, 0.8), pk(2600, 2, 0.9)], comp: { thr: -24, ratio: 3, atk: 0.008, rel: 0.12 }, chorus: { mix: 0.3 }, ...more });
export const fm = (more = {}) => ({ play: 'tape', inst: 'fm', rel: 0.25, eq: [hp(150), pk(400, -1.5, 0.8), hi(7000, 1)], comp: { thr: -26, ratio: 2.5, atk: 0.008, rel: 0.14 }, chorus: { mix: 0.45 }, ...more });
export const felt = (more = {}) => ({ play: 'tape', inst: 'felt', rel: 0.22, eq: [hp(120), pk(300, -2, 0.8), hi(4500, 2)], comp: { thr: -26, ratio: 2.5, atk: 0.012, rel: 0.16 }, ...more });
// (A Vietnamese zither, the guzheng's cousin.)
export const zither = (more = {}) => ({ play: 'tape', inst: 'tranh', rel: 0.25, eq: [hp(180), pk(420, -1.5, 0.9), hi(7000, -1)], comp: { thr: -24, ratio: 2.5, atk: 0.006, rel: 0.12 }, ...more });
export const flute = (more = {}) => ({ play: 'tape', inst: 'flute2', rel: 0.12, soft: 0.02, slur: 7, skip: 0.12, eq: [hp(240), pk(900, -1, 0.8), hi(6000, -1.5)], vib: { hz: 5, cents: 8, after: 0.3 }, comp: { thr: -22, ratio: 2.5, atk: 0.01, rel: 0.12 }, ...more });
// Two strings and a bow: it slides from note to note, and is kinder a little darker than it was recorded.
export const erhu = (more = {}) => ({ group: 'lead', play: 'tape', inst: 'erhu2', rel: 0.16, soft: 0.03, slur: 7, skip: 0.08, eq: [hp(230), pk(1100, -2, 0.8), pk(3200, -3, 0.8), hi(6500, -3)], comp: { thr: -22, ratio: 2.5, atk: 0.01, rel: 0.12 }, plate: -10, echo: -14, ...more });
// A double bass: its own low end, a sine under it so a small speaker and a big one agree on the note.
export const upright = (more = {}, deep = {}) => [{ group: 'bass', play: 'tape', inst: 'upright', rel: 0.07, eq: [hp(60), pk(180, -1.5, 0.9), pk(900, 2.5, 0.9), lp(4200)], comp: { thr: -24, ratio: 3.5, atk: 0.01, rel: 0.12 }, lv: -17.5, room: -22, ...more }, sub({ p: { warm: 0.25, decay: 0.7 }, eq: [lp(500)], lv: -20.5, ...deep })];
// An 808: the kick's own long note, bent enough to be heard on a phone.
export const boom808 = (more = {}, high = {}) => [{ group: 'bass', play: 'low', p: { warm: 0.55, drop: [7, 0.02], decay: 1.5, rel: 0.09, over: 0.12 }, eq: [lp(2600)], drive: 0.4, lv: -14.5, duck: 0.35, duckFor: 0.12, ...more }, body({ p: { warm: 0.7, decay: 1.2, rel: 0.08, over: 0.12 }, lv: -20, ...high })];
// A string orchestra: a line of them, or (`silk`) a bed of chords, dark and soft with a synth's breath round it.
export const strings = (more = {}) => ({ play: 'tape', inst: 'ens', rel: 0.4, soft: 0.06, slur: 7, skip: 0.25, eq: [hp(180), pk(420, -1.5, 0.8), lp(4200)], spread: 0.35, ...more });
export const silk = ({ lv = -26, ...more } = {}) => [air(1500, { lv: lv - 2, ...more }), strings({ soft: 0.15, slur: 0, eq: [hp(180), pk(420, -1.5, 0.8), lp(3000)], lv: lv - 3, ...more })];
