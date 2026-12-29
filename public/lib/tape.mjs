// 聽's tape: the radio's songs as one endless stream for one <audio>
// (Media Source), so a song change is never a new file to open: nothing to
// wait for between songs, and the one element keeps the lock screen.
//
// The sound goes in as FLAC frames (stored as is, "verbatim": no packing,
// simple and exact) in fragmented MP4, which Media Source takes where the
// browser says so (isTypeSupported); where it doesn't, the radio plays its
// songs file by file as before. Nothing here leaves the phone.

export const FRAME = 4096; // samples a frame (FLAC's block size code 12)
const RATES = { 8000: 4, 16000: 5, 22050: 6, 24000: 7, 32000: 8, 44100: 9, 48000: 10, 96000: 11 };
export const TAPE_TYPE = 'audio/mp4; codecs="flac"';

// ---- FLAC ----
const CRC8 = new Uint8Array(256);
const CRC16 = new Uint16Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 0x80 ? ((c << 1) ^ 0x07) & 0xff : (c << 1) & 0xff;
  CRC8[i] = c;
  let d = i << 8;
  for (let k = 0; k < 8; k++) d = d & 0x8000 ? ((d << 1) ^ 0x8005) & 0xffff : (d << 1) & 0xffff;
  CRC16[i] = d;
}
const crc8 = (b, from, to) => {
  let c = 0;
  for (let i = from; i < to; i++) c = CRC8[c ^ b[i]];
  return c;
};
const crc16 = (b, from, to) => {
  let c = 0;
  for (let i = from; i < to; i++) c = ((c << 8) & 0xffff) ^ CRC16[(c >> 8) ^ b[i]];
  return c;
};
// FLAC's "UTF-8" frame number. -> [bytes]
function utf8(n) {
  if (n < 0x80) return [n];
  let k = 2;
  while (n >= 2 ** (5 * k + 1)) k++;
  const out = [((0xff << (8 - k)) & 0xff) | Math.floor(n / 2 ** (6 * (k - 1)))];
  for (let i = k - 2; i >= 0; i--) out.push(0x80 | (Math.floor(n / 2 ** (6 * i)) & 0x3f));
  return out;
}
// One stereo 16-bit frame of FRAME samples, verbatim. pcm: Int16Array, L R interleaved, from sample `at`. -> Uint8Array
export function flacFrame(pcm, at, number, sr) {
  const head = [0xff, 0xf8, (12 << 4) | RATES[sr], (1 << 4) | (4 << 1), ...utf8(number)];
  const out = new Uint8Array(head.length + 1 + 2 * (1 + FRAME * 2) + 2);
  out.set(head);
  let o = head.length;
  out[o] = crc8(out, 0, o);
  o++;
  for (let ch = 0; ch < 2; ch++) {
    out[o++] = 0x02; // a VERBATIM subframe, no wasted bits
    for (let j = 0; j < FRAME; j++) {
      const v = pcm[(at + j) * 2 + ch] & 0xffff;
      out[o++] = v >> 8;
      out[o++] = v & 0xff;
    }
  }
  const c = crc16(out, 0, o);
  out[o++] = c >> 8;
  out[o++] = c & 0xff;
  return out;
}

// ---- MP4 boxes (also 歌單's kept songs, lib/pack.mjs) ----
export const enc = s => [...s].map(c => c.charCodeAt(0));
export const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
export const u16 = n => [(n >> 8) & 255, n & 255];
const u64 = n => [...u32(Math.floor(n / 2 ** 32)), ...u32(n >>> 0)];
// (Bytes written once into one array: a song's sample table is thousands of entries, and spread
// from array to array at each level it was a tenth of a second and as much garbage, on the page.)
export function box(type, ...parts) {
  let n = 8;
  for (const p of parts) n += p.length;
  const out = new Uint8Array(n);
  out.set(u32(n));
  out.set(enc(type), 4);
  let o = 8;
  for (const p of parts) out.set(p, o), (o += p.length);
  return out;
}
// Bytes one after another, as one array.
export function join(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) out.set(p, o), (o += p.length);
  return out;
}
export const full = (type, version, flags, ...parts) => box(type, [version, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255], ...parts);
export const ZERO = n => new Array(n).fill(0);
export const MATRIX = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)];

// The start of the stream: what it is. codec 'flac' (stereo 16-bit at
// `sr`), 'aac' or 'opus' (as the phone's AudioEncoder packs it: its
// decoderConfig description). -> Uint8Array
export function tapeInit(sr, { codec = 'flac', description = null } = {}) {
  const ts = timescaleOf(codec, sr);
  const entry = sampleEntry(codec, sr, description);
  const stbl = box('stbl', full('stsd', 0, 0, u32(1), entry), full('stts', 0, 0, u32(0)), full('stsc', 0, 0, u32(0)), full('stsz', 0, 0, u32(0), u32(0)), full('stco', 0, 0, u32(0)));
  const minf = box('minf', full('smhd', 0, 0, u16(0), u16(0)), box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl);
  const mdia = box('mdia', full('mdhd', 0, 0, u32(0), u32(0), u32(ts), u32(0), u16(0x55c4), u16(0)), full('hdlr', 0, 0, u32(0), enc('soun'), ZERO(12), enc('Sound'), [0]), minf);
  const trak = box('trak', full('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(0), ZERO(8), u16(0), u16(1), u16(0x0100), u16(0), MATRIX, u32(0), u32(0)), mdia);
  const mvex = box('mvex', full('trex', 0, 0, u32(1), u32(1), u32(0), u32(0), u32(0)));
  const moov = box('moov', full('mvhd', 0, 0, u32(0), u32(0), u32(ts), u32(0), u32(0x10000), u16(0x0100), ZERO(10), MATRIX, ZERO(24), u32(2)), trak, mvex);
  return join(box('ftyp', enc('iso5'), u32(512), enc('iso5'), enc('iso6'), enc('mp41')), moov);
}
// The stream's clock: Opus counts at 48 kHz whatever it was made at.
export const timescaleOf = (codec, sr) => (codec === 'opus' ? 48000 : sr);
// The sound's description in the MP4 (stsd's one entry): FLAC's STREAMINFO,
// AAC's config in its descriptors, Opus's dOps. -> [bytes]
export function sampleEntry(codec, sr, description = null, bitrate = 192000) {
  const audioEntry = (type, rate, ...inner) => box(type, ZERO(6), u16(1), ZERO(8), u16(2), u16(16), u16(0), u16(0), u32((rate * 65536) >>> 0), ...inner);
  if (codec === 'flac') {
    // STREAMINFO: the last metadata block (type 0, 34 bytes); sizes and length unknown (0).
    // (20 bits rate, 3 bits channels-1, 5 bits bits-1, 36 bits total samples (0), MD5 (0).)
    const info = [0x80, 0, 0, 34, ...u16(FRAME), ...u16(FRAME), 0, 0, 0, 0, 0, 0, (sr >> 12) & 255, (sr >> 4) & 255, ((sr & 15) << 4) | (1 << 1), 15 << 4, 0, 0, 0, 0, ...ZERO(16)];
    return audioEntry('fLaC', sr, full('dfLa', 0, 0, info));
  }
  if (codec === 'aac') return audioEntry('mp4a', sr, esds(aacConfig(description, sr), bitrate));
  if (codec === 'opus') {
    // (dOps from the encoder's OpusHead: its pre-skip; else libopus's usual 312.)
    const head = bytesOf(description);
    const isHead = head && head.length >= 19 && String.fromCharCode(...head.subarray(0, 8)) === 'OpusHead';
    const preskip = isHead ? head[10] | (head[11] << 8) : 312;
    return audioEntry('Opus', 48000, box('dOps', [0, 2], u16(preskip), u32(sr), u16(0), [0]));
  }
  throw new Error(`no tape codec ${codec}`);
}
// Bytes of a decoderConfig description (ArrayBuffer, a typed array or a DataView). -> Uint8Array | null
export const bytesOf = d => (!d ? null : d instanceof ArrayBuffer ? new Uint8Array(d) : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : null);
// AAC's AudioSpecificConfig: the encoder's (as it is, or out of the MPEG-4
// descriptors some encoders give instead: an esds box, or its ES_Descriptor),
// else AAC-LC at `sr`, stereo. -> [bytes]
export function aacConfig(description, sr) {
  let b = bytesOf(description);
  if (b && b.length >= 8 && String.fromCharCode(...b.subarray(4, 8)) === 'esds') b = b.subarray(12);   // (a whole esds box)
  else if (b && b.length >= 5 && b[0] === 0 && b[4] === 0x03) b = b.subarray(4);   // (its body: version and flags first)
  if (b && b[0] === 0x03) {
    // ES_Descriptor > DecoderConfigDescriptor > DecoderSpecificInfo: the config.
    let o = 0;
    const len = () => {
      let n = 0;
      for (let k = 0; k < 4; k++) {
        const x = b[o++];
        n = (n << 7) | (x & 0x7f);
        if (!(x & 0x80)) break;
      }
      return n;
    };
    let found = null;
    while (o < b.length && !found) {
      const tag = b[o++];
      const n = len();
      if (tag === 0x03) o += 3 + (b[o + 2] & 0x80 ? 2 : 0);   // (into it: ES_ID, flags)
      else if (tag === 0x04) o += 13;   // (into it: object type, stream type, buffer size, bitrates)
      else if (tag === 0x05) found = [...b.subarray(o, o + n)];
      else o += n;
    }
    b = found ? Uint8Array.from(found) : null;
  }
  if (b && b.length >= 2 && b.length <= 8) return [...b];
  const i = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000].indexOf(sr);
  return [(2 << 3) | (i >> 1), ((i & 1) << 7) | (2 << 3)];
}
// The MPEG-4 descriptors round an AudioSpecificConfig (lengths in four bytes, as Apple's and ffmpeg's files have them).
function esds(asc, bitrate = 192000) {
  const desc = (tag, body) => [tag, 0x80, 0x80, 0x80, body.length, ...body];
  const dsi = desc(5, asc);
  const dcd = desc(4, [0x40, 0x15, 0, 0, 0, ...u32(bitrate), ...u32(bitrate), ...dsi]);
  return full('esds', 0, 0, desc(3, [...u16(1), 0, ...dcd, ...desc(6, [2])]));
}

// A piece of the stream: these frames ({ data, dur } in the stream's clock),
// from `time` on it. -> Uint8Array
export function tapeFragment(frames, { time, seq }) {
  const size = frames.reduce((a, f) => a + f.data.length, 0);
  const trunOf = offset => full('trun', 0, 0x000301, u32(frames.length), u32(offset), frames.flatMap(f => [...u32(f.dur), ...u32(f.data.length)]));
  const moofOf = offset => box('moof', full('mfhd', 0, 0, u32(seq)), box('traf', full('tfhd', 0, 0x020000, u32(1)), full('tfdt', 1, 0, u64(time)), trunOf(offset)));
  const moof = moofOf(moofOf(0).length + 8);
  const out = new Uint8Array(moof.length + 8 + size);
  out.set(moof);
  out.set([...u32(8 + size), ...enc('mdat')], moof.length);
  let o = moof.length + 8;
  for (const f of frames) out.set(f.data, o), (o += f.data.length);
  return out;
}
// `frames` FLAC frames from sample `at` of `pcm`, at sample `time` of the stream, numbered from `number`. -> Uint8Array
export function tapeSegment(pcm, at, frames, { sr, time, number, seq }) {
  const data = [];
  for (let k = 0; k < frames; k++) data.push({ data: flacFrame(pcm, at + k * FRAME, number + k, sr), dur: FRAME });
  return tapeFragment(data, { time, seq });
}

// Samples (Int16, L R interleaved) as WebCodecs AudioData, from `time` (samples).
export function audioData(pcm, sr, time) {
  const n = pcm.length / 2;
  const d = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) (d[i] = pcm[2 * i] / 32768), (d[n + i] = pcm[2 * i + 1] / 32768);
  return new globalThis.AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((time / sr) * 1e6), data: d });
}

// ---- What plays when ----
// The samples of a 16-bit stereo WAV (lib/engine encodeWav), L R interleaved. -> Int16Array
export function wavPcm(wav) {
  const b = wav instanceof Uint8Array ? wav : new Uint8Array(wav);
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let o = 12;
  while (o + 8 <= b.length) {
    const id = String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
    const n = v.getUint32(o + 4, true);
    if (id === 'data') {
      const start = b.byteOffset + o + 8;
      if (start % 2 === 0) return new Int16Array(b.buffer, start, Math.floor(Math.min(n, b.length - o - 8) / 2));
      return new Int16Array(b.slice(o + 8, o + 8 + n).buffer);
    }
    o += 8 + n + (n % 2);
  }
  throw new Error('no data in the WAV');
}

// Where a stream can be cut, at `when` or as soon after as there's a whole frame's start: its frames run on from each
// place it was cut before (`bases`, one after another). Never past what's laid down (`end`). All in the stream's clock.
// (Counted from the last cut alone, a ⏭ just before one laid ahead, a song coming in where its opening ends, waited for
// it: up to 16 s of the song skipped, 2026-12-22.)
export function frameAt(bases, when, fr, end) {
  const i = Math.max(0, bases.findLastIndex(b => b <= when));
  return Math.min(bases[i] + Math.max(0, Math.ceil((when - bases[i]) / fr)) * fr, bases[i + 1] ?? end, end);
}
// Something else to come in at mark `i` than what's laid down from there: the stretch before it is laid again from its
// last whole frame, so what comes next now comes in on the very sample. (`t`: { marks, bases, ts, fr, time }.)
// -> { at (s, on the stream), item, from (s, in it) } | null: nothing before it, or it's about to begin.
export function endAt(t, i, now) {
  const was = t.marks[i - 1], m = t.marks[i];
  if (!was?.item.pcm || m.t < now + 0.6) return null;
  const at = frameAt(t.bases, Math.max(0, m.t * t.ts - t.fr + 1), t.fr, t.time) / t.ts;
  return at < was.t ? null : { at, item: was.item, from: was.from + (at - was.t) };
}

// The order the songs go onto the tape, sample by sample: each song from its
// start to its end; at the outro, with nothing made to follow, back to the
// last hook (its bar line) until something is. A frame can hold the end of
// one song and the start of the next: no gap at all.
//   take(n, ready, next) -> { pcm: Int16Array (n samples, stereo), marks: [{ at, item, from }] }
//   (next(): the song to follow, or null if none is made yet; marks: where
//   on the stretch a song starts or jumps, `from` the song's sample there.)
// (A song that comes in after its own opening, already played: from `start` seconds. One with a section held on
// repeat, `loop: { from, to }` in seconds: round that, whatever waits; `last`: once more to its end, then what waits.)
export function tapeFeed(sr) {
  const startOf = it => (it?.start ? Math.round(it.start * sr) : 0);
  // (Where a song gives way to the next: a song with its ring after it (`ring`, seconds) ends at its `seconds`, the
  // last hit's ring then played under the next one's start; any other at its last sample.)
  // (A stretch of a song made alone, `quick`: at its `length`.)
  const endOf = it => (it.quick && it.length ? Math.min(it.pcm.length / 2, Math.round(it.length * sr)) : it.ring > 0 && it.seconds > 0 ? Math.min(it.pcm.length / 2, Math.round(it.seconds * sr)) : it.pcm.length / 2);
  let item = null; // { pcm, hold: { from, to } (seconds), seconds, ring, ... }
  let pos = 0;
  let fresh = false;
  // (V21, Jay 2026-11-10: a tapped song came in with a loud crash. The last hit's ring was mixed into the start of
  // whichever song was made next, so a song tapped or skipped to began on the old one's crash. Now the ring is mixed
  // here, only where a song really runs into the next; a tap or ⏭ crossfades the two over 0.15 s.)
  let under = null; // { pcm, pos, end, fade (samples: a crossfade, 0: the ring as it is), done (of the fade) }
  const mix = (out, from) => {
    const u = under;
    if (!u) return;
    for (let j = from, k = 0; j < out.length / 2 && u.pos < u.end; j++, k++, u.pos++) {
      const g = u.fade ? Math.max(0, 1 - (u.done + k) / u.fade) : 1;
      const h = u.fade ? 1 - g : 1;
      for (let c = 0; c < 2; c++) {
        const v = (out[j * 2 + c] * h + u.pcm[u.pos * 2 + c] * g) / 32768;
        const a = Math.abs(v);
        out[j * 2 + c] = Math.round((a <= 0.9 ? v : Math.sign(v) * (0.9 + 0.1 * Math.tanh((a - 0.9) / 0.1))) * 32767);
      }
      if (u.fade && u.done + k >= u.fade) {
        u.pos = u.end;
        break;
      }
    }
    if (u.fade) u.done += out.length / 2 - from;
    if (u.pos >= u.end) under = null;
  };
  // The master limiter, last on everything laid down: nothing past -1 dBFS, ever. A song alone already peaks
  // under it (radio.mjs eased); a ring under the next song's start or a crossfade may not. At once down to where
  // it must be, back up over 0.1 s.
  const CEIL = 0.891 * 32767, back = 1 / (0.1 * sr);
  let g = 1;
  const limit = out => {
    for (let j = 0; j < out.length; j += 2) {
      const p = Math.max(Math.abs(out[j]), Math.abs(out[j + 1]));
      g = Math.min(g + back, 1);
      if (p * g > CEIL) g = CEIL / p;
      if (g < 1) (out[j] = Math.round(out[j] * g)), (out[j + 1] = Math.round(out[j + 1] * g));
    }
  };
  return {
    get item() {
      return item;
    },
    // Start this song now (⏭, a mood changed), from its sample `from` (0, or where a drag on the bar put it): the next take begins with it.
    // `away`: { item, at (its sample) } the song it takes over from, crossfaded out under it.
    cut(to, from = 0, away = null) {
      item = to;
      pos = from;
      fresh = true;
      under = away?.item?.pcm ? { pcm: away.item.pcm, pos: away.at, end: away.item.pcm.length / 2, fade: Math.round(0.15 * sr), done: 0 } : null;
    },
    // n samples on; ready(): is a song made to follow; next(): that song, taken.
    take(n, ready, next) {
      const pcm = new Int16Array(n * 2);
      const marks = [];
      let o = 0;
      let ringAt = under ? 0 : -1;
      // (What sounds on under what comes next: mixed in at the end, or before another takes its place.)
      const lay = u => (ringAt >= 0 && mix(pcm.subarray(0, o * 2), ringAt), (under = u), (ringAt = o));
      if (item && fresh) marks.push({ at: 0, item, from: pos });
      fresh = false;
      while (o < n) {
        if (!item) {
          item = next();
          pos = startOf(item);
          if (!item) break;
          marks.push({ at: o, item, from: pos });
        }
        const len = endOf(item);
        const at = s => Math.min(len, Math.round(s * sr));
        // (Where it goes round, if it does: its section on repeat; at the outro with nothing to follow, the last hook.)
        const loop = item.loop && pos < at(item.loop.to) ? item.loop : null;
        const round = loop?.last && ready() ? null : loop || (item.hold && pos < at(item.hold.to) && !ready() ? item.hold : null);
        const end = round ? at(round.to) : loop ? at(loop.to) : len;
        const m = Math.max(0, Math.min(n - o, end - pos));
        pcm.set(item.pcm.subarray(pos * 2, (pos + m) * 2), o * 2);
        o += m;
        pos += m;
        if (pos < end) continue;
        const after = round ? null : next();
        const past = { pcm: item.pcm, pos: end, end: item.pcm.length / 2, done: 0 };
        if (after) {
          // (Its ring under the next one's start; a stretch, faded across into its own song.)
          if (past.pos < past.end) lay({ ...past, fade: item.quick && !item.ends ? Math.round(0.1 * sr) : 0 });
          (item = after), (pos = startOf(after));
        } else {
          // (Round again: what would have come next eased out under it, no click.)
          if (past.pos < past.end) lay({ ...past, fade: Math.round(0.02 * sr) });
          pos = round ? at(round.from) : item.hold ? at(item.hold.from) : 0;
        }
        marks.push({ at: o, item, from: pos });
      }
      if (ringAt >= 0) mix(pcm, ringAt);
      limit(pcm);
      return { pcm, marks, filled: o };
    }
  };
}

// ---- Which way 聽 plays on this phone ----
// The stream where Media Source takes one of the tape's codecs (and, for a
// packed one, the phone can pack it); else the songs file by file.
// -> { path: 'stream' | 'files', codec, reason }
export const CODECS = [
  { codec: 'flac', type: TAPE_TYPE, encoder: null },
  { codec: 'aac', type: 'audio/mp4; codecs="mp4a.40.2"', encoder: 'mp4a.40.2' },
  { codec: 'opus', type: 'audio/mp4; codecs="opus"', encoder: 'opus' }
];
export async function pickStream(sr, { codecs = CODECS, env = globalThis } = {}) {
  const MS = env.ManagedMediaSource || env.MediaSource;
  if (!MS?.isTypeSupported) return { path: 'files', codec: null, reason: 'no Media Source' };
  const why = [];
  for (const c of codecs) {
    if (!MS.isTypeSupported(c.type)) {
      why.push(`${c.codec}: Media Source no`);
      continue;
    }
    if (!c.encoder) return { path: 'stream', codec: c.codec, reason: `${env.ManagedMediaSource ? 'Managed' : ''}MediaSource takes ${c.codec}` };
    if (!env.AudioEncoder?.isConfigSupported) {
      why.push(`${c.codec}: no AudioEncoder`);
      continue;
    }
    const cfg = { codec: c.encoder, sampleRate: sr, numberOfChannels: 2, bitrate: 192000, ...(c.codec === 'aac' && { aac: { format: 'aac' } }) };
    const ok = await env.AudioEncoder.isConfigSupported(cfg).then(r => r.supported, () => false);
    if (ok) return { path: 'stream', codec: c.codec, config: cfg, reason: `${env.ManagedMediaSource ? 'Managed' : ''}MediaSource takes ${c.codec}, AudioEncoder packs it` };
    why.push(`${c.codec}: AudioEncoder no at ${sr} Hz`);
  }
  return { path: 'files', codec: null, reason: why.join('; ') };
}

// Whether to hold the stream at a tapped song's opening while the song itself is made: the next stretch (`step` s)
// would run past the opening's `end` (s, on the stream), laying its round again, and the end is still over `hold` s off
// (`now`, where it plays). The song then comes in right at the end, nothing laid there to take off: taking music laid
// ahead off the stream made an iPhone stutter a few seconds into nearly every song (Jay 12-28).
export const OPENING_HOLD = 6;
export const holdsAtOpening = ({ end, laidTo, step, now, hold = OPENING_HOLD }) => laidTo + step > end && end - now > hold;
