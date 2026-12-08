// ============================================================
//  audio.js - fully procedural Web Audio engine (no audio files)
// ============================================================
export class Sound {
  constructor() {
    this.ctx = null; this.master = null; this.muted = false;
    this.hum = null; this.machine = null; this.noise = null;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.65;
    this.master.connect(this.ctx.destination);

    // shared noise buffer
    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this._buildHum();
    this._buildMachine();
  }

  resume() { if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.65;
  }

  _buildHum() {
    const c = this.ctx;
    const src = c.createBufferSource();
    src.buffer = this.noise; src.loop = true;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 320; lp.Q.value = 0.7;
    const g = c.createGain(); g.gain.value = 0.05;
    src.connect(lp); lp.connect(g); g.connect(this.master);
    src.start();
    const o1 = c.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = 58;
    const o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.value = 117.5;
    const og = c.createGain(); og.gain.value = 0.018;
    o1.connect(og); o2.connect(og); og.connect(this.master);
    o1.start(); o2.start();
    this.hum = { gain: g.gain, oscs: [o1, o2] };
  }

  _buildMachine() {
    const c = this.ctx;
    const o = c.createOscillator(); o.type = "square"; o.frequency.value = 146;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
    const g = c.createGain(); g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(this.master);
    o.start();
    this.machine = { gain: g.gain, osc: o };
  }

  setMachine(on, freq) {
    if (!this.ctx) return;
    this.machine.gain.setTargetAtTime(on ? 0.035 : 0, this.ctx.currentTime, 0.25);
    if (freq) this.machine.osc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.3);
  }

  setHum(level) {
    if (!this.ctx || !this.hum) return;
    this.hum.gain.setTargetAtTime(0.018 + level * 0.05, this.ctx.currentTime, 0.4);
  }

  _burst(dur, freq, q, vol, type) {
    if (!this.ctx || this.muted) return null;
    const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noise;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter(); f.type = type || "bandpass"; f.frequency.value = freq; f.Q.value = q || 1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t); s.stop(t + dur + 0.05);
    return { filter: f, gain: g, t: t };
  }

  _tone(freq, dur, vol, type, slideTo) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  doorOpen() {
    const b = this._burst(0.42, 2600, 1.2, 0.16, "bandpass");
    if (b) b.filter.frequency.exponentialRampToValueAtTime(700, b.t + 0.4);
    this._tone(880, 0.09, 0.05, "square");
  }
  doorClose() {
    this._burst(0.12, 420, 2.2, 0.2);
    this._tone(120, 0.14, 0.09, "sine");
  }
  interlock() { this._tone(320, 0.1, 0.1, "square"); this._tone(240, 0.16, 0.1, "square"); }
  step(grade, run) {
    const squeak = grade === "A" || grade === "B";
    this._burst(squeak ? 0.16 : 0.09, squeak ? 2100 : 700, squeak ? 6 : 1.4, squeak ? 0.055 : 0.045);
    if (squeak) this._tone(1400 + Math.random() * 500, 0.1, 0.02, "sine");
    if (run) this._burst(0.06, 500, 1, 0.02);
  }
  click() { this._tone(1500, 0.035, 0.04, "square"); }
  beep() { this._tone(1040, 0.07, 0.05, "square"); }
  alarm() {
    this._tone(760, 0.18, 0.07, "square");
    setTimeout(function () { this._tone(560, 0.22, 0.07, "square"); }.bind(this), 190);
  }
  success() {
    this._tone(523, 0.12, 0.06, "sine");
    setTimeout(function () { this._tone(784, 0.22, 0.06, "sine"); }.bind(this), 110);
  }
  fail() {
    this._tone(220, 0.18, 0.08, "sawtooth");
    setTimeout(function () { this._tone(165, 0.26, 0.08, "sawtooth"); }.bind(this), 150);
  }
  vhp() {
    const b = this._burst(3.4, 1800, 0.8, 0.1, "bandpass");
    if (b) b.filter.frequency.exponentialRampToValueAtTime(520, b.t + 3.2);
    this._tone(90, 3.2, 0.03, "sawtooth");
  }
  spray() { this._burst(0.8, 3400, 0.6, 0.07); }
  pipette() { this._tone(1800, 0.05, 0.035, "sine"); }
  sample() { this._burst(0.35, 900, 1.4, 0.06); this._tone(660, 0.1, 0.035, "sine"); }
  servo() { this._tone(420, 0.5, 0.045, "triangle", 240); }
  page() { this._burst(0.22, 1200, 0.9, 0.05); }
}
