// ===================== AUDIO: generated music & sound effects (Web Audio) =====================
const AUD = {
  ctx: null, master: null, music: null, sfx: null, verb: null, timer: null, step: 0, next: 0, playing: null,
  vol: { music: 0.7, sfx: 0.8 },
};

AUD.init = function () {
  if (AUD.ctx) { if (AUD.ctx.state === "suspended") AUD.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const ctx = AUD.ctx = new C();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; comp.connect(ctx.destination);
  AUD.master = ctx.createGain(); AUD.master.gain.value = 0.9; AUD.master.connect(comp);
  AUD.music = ctx.createGain(); AUD.music.gain.value = 0; AUD.music.connect(AUD.master);
  AUD.sfx = ctx.createGain(); AUD.sfx.gain.value = AUD.vol.sfx; AUD.sfx.connect(AUD.master);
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

// ---------- title theme: "Sinagnet" (A minor, 84 bpm) ----------
const TITLE_SONG = {
  bpm: 84,
  chords: [ // [bass, pad notes, arp notes]
    [45, [57, 60, 64, 69], [69, 72, 76, 79, 81, 79, 76, 72]],   // Am
    [41, [57, 60, 65, 69], [69, 72, 77, 81, 84, 81, 77, 72]],   // F
    [48, [55, 60, 64, 67], [67, 72, 76, 79, 84, 79, 76, 72]],   // C
    [43, [55, 59, 62, 67], [67, 71, 74, 79, 83, 79, 74, 71]],   // G
    [45, [57, 60, 64, 69], [76, 72, 69, 72, 76, 81, 76, 72]],   // Am
    [41, [57, 60, 65, 69], [77, 72, 69, 72, 77, 81, 84, 81]],   // F
    [40, [56, 59, 64, 68], [68, 71, 76, 80, 83, 80, 76, 71]],   // E (tension)
    [40, [56, 59, 62, 64], [76, 74, 71, 68, 64, 68, 71, 74]],   // E7
  ],
};
function schedule() {
  const ctx = AUD.ctx, song = AUD.playing; if (!song) return;
  const eighth = 60 / song.bpm / 2, bar = eighth * 8;
  while (AUD.next < ctx.currentTime + 0.25) {
    // one step = a sixteenth note; each chord lasts two bars (32 steps)
    const s = AUD.step, ci = Math.floor(s / 32) % song.chords.length, within = s % 32, [b, pad, arp] = song.chords[ci], t = AUD.next;
    if (within === 0) { for (const n of pad) padNote(n, t, bar * 2, 0.045); bass(b, t, bar * 2, 0.22); }
    if (within % 8 === 0) pulse(t, 0.22);
    if (s >= 64 && within % 2 === 0) { // arpeggio enters after the first two chords
      const a = arp[(within / 2) % 8] + (within >= 16 ? 12 : 0) * (s >= 192 ? 1 : 0);
      pluck(a, t, within % 8 === 0 ? 0.1 : 0.06);
    } else if (s >= 128 && within % 2 === 1 && Math.random() < 0.18) pluck(arp[(within + 3) % 8] + 12, t, 0.035);
    AUD.step++; AUD.next += eighth / 2;
  }
}
AUD.playTitle = function () {
  if (!AUD.ctx || AUD.playing === TITLE_SONG) return;
  AUD.playing = TITLE_SONG; AUD.step = 0; AUD.next = AUD.ctx.currentTime + 0.1;
  const g = AUD.music.gain; g.cancelScheduledValues(AUD.ctx.currentTime); g.setValueAtTime(g.value, AUD.ctx.currentTime); g.linearRampToValueAtTime(AUD.vol.music, AUD.ctx.currentTime + 3);
  clearInterval(AUD.timer); AUD.timer = setInterval(schedule, 40); schedule();
};
AUD.stopMusic = function (fade) {
  if (!AUD.ctx) return; fade = fade == null ? 1.5 : fade;
  const g = AUD.music.gain, t = AUD.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
  setTimeout(() => { if (AUD.music.gain.value < 0.01) { AUD.playing = null; clearInterval(AUD.timer); } }, fade * 1000 + 50);
};
AUD.setVol = function (k, v) { AUD.vol[k] = v; if (!AUD.ctx) return; if (k === "music" && AUD.playing) AUD.music.gain.setTargetAtTime(v, AUD.ctx.currentTime, 0.1); if (k === "sfx") AUD.sfx.gain.setTargetAtTime(v, AUD.ctx.currentTime, 0.05); };

// ---------- sound effects ----------
function tone(type, f0, f1, t, dur, vel) {
  const ctx = AUD.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(AUD.sfx); o.start(t); o.stop(t + dur + 0.02);
}
AUD.sfxPlay = function (name) {
  if (!AUD.ctx) return; const t = AUD.ctx.currentTime;
  if (name === "move") tone("sine", 1400, 1800, t, 0.05, 0.08);
  if (name === "ok") { tone("square", 880, null, t, 0.07, 0.05); tone("square", 1320, null, t + 0.07, 0.12, 0.05); tone("sine", 1760, null, t + 0.07, 0.25, 0.06); }
  if (name === "back") { tone("square", 660, 440, t, 0.12, 0.05); }
  if (name === "start") { tone("sawtooth", 220, 880, t, 0.6, 0.05); tone("sine", 1320, null, t + 0.35, 0.9, 0.08); tone("sine", 1980, null, t + 0.45, 0.9, 0.05); }
};
