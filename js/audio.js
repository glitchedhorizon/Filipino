// ===================== AUDIO: generated music & sound effects (Web Audio) =====================
const AUD = {
  ctx: null, master: null, music: null, sfx: null, verb: null, timer: null, step: 0, next: 0, playing: null,
  vol: { master: 0.9, music: 0.7, sfx: 0.8, amb: 0.7 },
};

AUD.init = function () {
  if (AUD.ctx) { if (AUD.ctx.state === "suspended") AUD.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const ctx = AUD.ctx = new C();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(ctx.destination);
  AUD.master = ctx.createGain(); AUD.master.gain.value = AUD.vol.master; AUD.master.connect(comp);
  AUD.music = ctx.createGain(); AUD.music.gain.value = 0; AUD.music.connect(AUD.master);
  AUD.sfx = ctx.createGain(); AUD.sfx.gain.value = AUD.vol.sfx; AUD.sfx.connect(AUD.master);
  AUD.amb = ctx.createGain(); AUD.amb.gain.value = AUD.vol.amb; AUD.amb.connect(AUD.master);
  // reverb from generated impulse
  const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  AUD.verb = ctx.createConvolver(); AUD.verb.buffer = ir;
  const vg = ctx.createGain(); vg.gain.value = 0.55; AUD.verb.connect(vg); vg.connect(AUD.music);
  // tempo-synced delay for the arpeggio
  AUD.delay = ctx.createDelay(1); AUD.delay.delayTime.value = 0.536; // dotted eighth at 84 bpm
  const fb = ctx.createGain(); fb.gain.value = 0.38; const dl = ctx.createBiquadFilter(); dl.type = "lowpass"; dl.frequency.value = 2400;
  AUD.delay.connect(dl); dl.connect(fb); fb.connect(AUD.delay); dl.connect(AUD.music); dl.connect(AUD.verb);
};
const midi = n => 440 * Math.pow(2, (n - 69) / 12);

// ---------- voices ----------
function padNote(n, t, dur, vel) {
  const ctx = AUD.ctx, g = ctx.createGain(), f = ctx.createBiquadFilter();
  f.type = "lowpass"; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1300, t + dur * 0.5); f.frequency.linearRampToValueAtTime(600, t + dur); f.Q.value = 0.6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 1.4); g.gain.setValueAtTime(vel, t + dur - 0.6); g.gain.linearRampToValueAtTime(0, t + dur + 1.8);
  for (const det of [-8, 7]) { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = midi(n); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 2); }
  f.connect(g); g.connect(AUD.music); g.connect(AUD.verb);
}
function pluck(n, t, vel) {
  const ctx = AUD.ctx, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = "triangle"; o.frequency.value = midi(n);
  f.type = "lowpass"; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.35);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
  o.connect(f); f.connect(g); g.connect(AUD.music); g.connect(AUD.delay); g.connect(AUD.verb);
  o.start(t); o.stop(t + 0.6);
}
function bass(n, t, dur, vel) {
  const ctx = AUD.ctx, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = "sine"; o.frequency.value = midi(n); o2.type = "sawtooth"; o2.frequency.value = midi(n);
  f.type = "lowpass"; f.frequency.value = 180;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.08); g.gain.setValueAtTime(vel, t + dur - 0.2); g.gain.linearRampToValueAtTime(0, t + dur);
  const g2 = ctx.createGain(); g2.gain.value = 0.25;
  o.connect(g); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(AUD.music);
  o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
}
function pulse(t, vel) { // soft low heartbeat
  const ctx = AUD.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  o.connect(g); g.connect(AUD.music); o.start(t); o.stop(t + 0.4);
}

function piano(n, t, vel, len) {
  const ctx = AUD.ctx, f = midi(n), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 1.5);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.008); g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0006, t + (len || 3.2));
  [[1, "triangle", 1], [2, "sine", 0.35], [3, "sine", 0.12], [1.003, "sine", 0.5]].forEach(([h, type, a]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f * h; og.gain.value = a; o.connect(og); og.connect(lp); o.start(t); o.stop(t + (len || 3.2) + 0.1); });
  lp.connect(g); g.connect(AUD.music); g.connect(AUD.verb);
}
// rain bed and thunder
AUD.rain = function (on) {
  const ctx = AUD.ctx; if (!ctx) return;
  if (on && !AUD.rainSrc) {
    const len = ctx.sampleRate * 2, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
    const g = ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 3);
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(AUD.amb); src.start();
    AUD.rainSrc = src; AUD.rainG = g;
  } else if (!on && AUD.rainSrc) { const g = AUD.rainG, s = AUD.rainSrc; g.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5); setTimeout(() => s.stop(), 1600); AUD.rainSrc = null; }
};
AUD.thunder = function (dist) {
  const ctx = AUD.ctx; if (!ctx) return; const t = ctx.currentTime + (dist || 1);
  const len = ctx.sampleRate * 5, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  const src = ctx.createBufferSource(); src.buffer = b;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(120, t + 3);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + 4.8);
  src.connect(lp); lp.connect(g); g.connect(AUD.amb); g.connect(AUD.verb); src.start(t);
};

// ---------- title theme: "Ulan sa Maynila" (Rain over Manila), D minor, 62 bpm ----------
const TITLE_SONG = {
  bpm: 62,
  // each chord = 2 bars: [bass, pad notes, piano melody (8 eighths per bar x 2 bars; 0 = rest)]
  chords: [
    [38, [50, 53, 57, 62], [74, 0, 0, 72, 0, 0, 69, 0,   0, 0, 0, 0, 0, 0, 0, 0]],      // Dm
    [34, [50, 53, 58, 62], [70, 0, 0, 69, 0, 0, 65, 0,   67, 0, 0, 0, 65, 0, 0, 0]],   // Bb
    [43, [50, 55, 58, 62], [67, 0, 0, 70, 0, 0, 74, 0,   72, 0, 0, 70, 0, 0, 0, 0]],   // Gm
    [45, [49, 52, 57, 61], [69, 0, 0, 0, 0, 0, 0, 0,     73, 0, 0, 0, 76, 0, 0, 0]],    // A
    [38, [50, 53, 57, 62], [77, 0, 0, 76, 0, 0, 74, 0,   0, 0, 72, 0, 74, 0, 0, 0]],   // Dm
    [34, [50, 53, 58, 62], [74, 0, 0, 72, 0, 0, 70, 0,   69, 0, 0, 0, 0, 0, 0, 0]],    // Bb
    [36, [48, 52, 55, 60], [67, 0, 0, 69, 0, 0, 72, 0,   70, 0, 0, 69, 0, 0, 67, 0]],  // C
    [45, [49, 52, 57, 61], [69, 0, 0, 0, 0, 0, 0, 0,     0, 0, 0, 0, 0, 0, 0, 0]],      // A (breath)
  ],
};
function schedule() {
  const ctx = AUD.ctx, song = AUD.playing; if (!song) return;
  const eighth = 60 / song.bpm / 2, bar = eighth * 8;
  while (AUD.next < ctx.currentTime + 0.3) {
    const s = AUD.step, ci = Math.floor(s / 16) % song.chords.length, within = s % 16, [b, pad, mel] = song.chords[ci], t = AUD.next;
    if (within === 0) { for (const n of pad) padNote(n - 12, t, bar * 2, 0.022); bass(b, t, bar * 2, 0.16); piano(b + 12, t, 0.05, 4); }
    if (within === 4 || within === 12) piano(pad[1], t, 0.025, 2.2);
    if (s >= 32 && mel[within]) piano(mel[within], t + (Math.random() - 0.5) * 0.02, 0.085, 3.4);
    AUD.step++; AUD.next += eighth;
  }
}
AUD.playTitle = function () {
  if (!AUD.ctx || AUD.playing === TITLE_SONG) return;
  AUD.playing = TITLE_SONG; AUD.step = 0; AUD.next = AUD.ctx.currentTime + 0.1;
  const g = AUD.music.gain; g.cancelScheduledValues(AUD.ctx.currentTime); g.setValueAtTime(g.value, AUD.ctx.currentTime); g.linearRampToValueAtTime(AUD.vol.music, AUD.ctx.currentTime + 3);
  clearInterval(AUD.timer); AUD.timer = setInterval(schedule, 40); schedule();
  AUD.rain(true);
};
AUD.stopMusic = function (fade) {
  if (!AUD.ctx) return; fade = fade == null ? 1.5 : fade;
  const g = AUD.music.gain, t = AUD.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
  setTimeout(() => { if (AUD.music.gain.value < 0.01) { AUD.playing = null; clearInterval(AUD.timer); } }, fade * 1000 + 50);
};
AUD.setVol = function (k, v) {
  AUD.vol[k] = v; if (!AUD.ctx) return; const t = AUD.ctx.currentTime;
  if (k === "master") AUD.master.gain.setTargetAtTime(v, t, 0.05);
  if (k === "music" && AUD.playing) AUD.music.gain.setTargetAtTime(v, t, 0.1);
  if (k === "sfx") AUD.sfx.gain.setTargetAtTime(v, t, 0.05);
  if (k === "amb") AUD.amb.gain.setTargetAtTime(v, t, 0.1);
};

// ---------- sound effects ----------
function tone(type, f0, f1, t, dur, vel) {
  const ctx = AUD.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(AUD.sfx); o.start(t); o.stop(t + dur + 0.02);
}
function noiseSweep(t, dur, f0, f1, vel) {
  const ctx = AUD.ctx, len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = b;
  const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6); bp.frequency.exponentialRampToValueAtTime(f0 * 1.5, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + dur * 0.5); g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(bp); bp.connect(g); g.connect(AUD.sfx); g.connect(AUD.verb); src.start(t);
}
AUD.sfxPlay = function (name) {
  if (!AUD.ctx) return; const t = AUD.ctx.currentTime;
  if (name === "move") tone("sine", 1050, 1180, t, 0.06, 0.05);
  if (name === "ok") { tone("sine", 587.3, null, t, 0.4, 0.07); tone("sine", 880, null, t + 0.06, 0.5, 0.05); }
  if (name === "back") { tone("sine", 660, 440, t, 0.18, 0.05); }
  if (name === "tick") tone("triangle", 1800, null, t, 0.03, 0.04);
  if (name === "whoosh") noiseSweep(t, 1.8, 300, 2400, 0.18);
  if (name === "dive") { noiseSweep(t, 2.6, 200, 6000, 0.22); tone("sine", 220, 55, t, 2.4, 0.12); tone("sine", 1760, 3520, t + 1.6, 0.9, 0.03); }
  if (name === "start") { tone("sine", 146.8, null, t, 2.2, 0.12); tone("sine", 293.7, null, t + 0.02, 2.0, 0.06); tone("triangle", 587.3, null, t + 0.25, 1.8, 0.05); tone("sine", 880, null, t + 0.5, 2.2, 0.035); }
};
