// ============================================================
//  audio.js - procedural cleanroom HEPA HVAC & ESD boot audio
// ============================================================
export class Sound {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.hum = null;
    this.machine = null;
    this.noise = null;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.65;
    this.master.connect(this.ctx.destination);

    // Pink-filtered noise buffer for realistic laminar HEPA airflow
    const len = this.ctx.sampleRate * 3;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    this._buildHum();
    this._buildMachine();
  }

  resume() {
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.65;
  }

  _buildHum() {
    const c = this.ctx;
    // Steady laminar HEPA air-diffuser whoosh
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;

    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 480;
    lp.Q.value = 0.6;

    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 210;
    bp.Q.value = 0.8;

    const gAir = c.createGain();
    gAir.gain.value = 0.14;

    src.connect(lp);
    lp.connect(bp);
    bp.connect(gAir);
    gAir.connect(this.master);
    src.start();

    // Subtle AHU fan motor harmonic (60 Hz / 120 Hz)
    const o1 = c.createOscillator();
    o1.type = "sine";
    o1.frequency.value = 60;
    const o2 = c.createOscillator();
    o2.type = "triangle";
    o2.frequency.value = 120;
    const og = c.createGain();
    og.gain.value = 0.012;
    o1.connect(og);
    o2.connect(og);
    og.connect(this.master);
    o1.start();
    o2.start();

    this.hum = { gain: gAir.gain, filter: lp, oscs: [o1, o2] };
  }

  _buildMachine() {
    const c = this.ctx;
    const o = c.createOscillator();
    o.type = "triangle";
    o.frequency.value = 146;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 620;
    const g = c.createGain();
    g.gain.value = 0;
    o.connect(f);
    f.connect(g);
    g.connect(this.master);
    o.start();
    this.machine = { gain: g.gain, osc: o };
  }

  setMachine(on, freq) {
    if (!this.ctx) return;
    this.machine.gain.setTargetAtTime(on ? 0.03 : 0, this.ctx.currentTime, 0.25);
    if (freq) this.machine.osc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.3);
  }

  setHum(level) {
    if (!this.ctx || !this.hum) return;
    // Higher air-change-rate whoosh in Grade A/B laminar zones
    this.hum.gain.setTargetAtTime(0.09 + level * 0.14, this.ctx.currentTime, 0.4);
    this.hum.filter.frequency.setTargetAtTime(360 + level * 320, this.ctx.currentTime, 0.4);
  }

  _burst(dur, freq, q, vol, type) {
    if (!this.ctx || this.muted) return null;
    const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    s.playbackRate.value = 0.85 + Math.random() * 0.3;
    const f = c.createBiquadFilter();
    f.type = type || "bandpass";
    f.frequency.value = freq;
    f.Q.value = q || 1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(this.master);
    s.start(t);
    s.stop(t + dur + 0.05);
    return { filter: f, gain: g, t: t };
  }

  _tone(freq, dur, vol, type, slideTo) {
    if (!this.ctx || this.muted) return;
    const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  doorOpen() {
    const b = this._burst(0.38, 2200, 1.3, 0.18, "bandpass");
    if (b) b.filter.frequency.exponentialRampToValueAtTime(650, b.t + 0.36);
    this._tone(880, 0.08, 0.04, "sine");
  }
  doorClose() {
    this._burst(0.14, 340, 2.0, 0.22);
    this._tone(110, 0.14, 0.08, "sine");
  }
  interlock() {
    this._tone(320, 0.1, 0.09, "square");
    this._tone(240, 0.16, 0.09, "square");
  }
  step(grade, run) {
    const cleanroom = grade === "A" || grade === "B" || grade === "C";
    // Soft low-end heel thud on poured epoxy floor
    this._tone(cleanroom ? 115 : 92, 0.065, run ? 0.085 : 0.055, "sine", 52);
    // Subtle ESD cleanroom boot sole contact + cleanroom bunny-suit rustle
    this._burst(0.055, cleanroom ? 1450 : 850, 2.4, run ? 0.09 : 0.055, "bandpass");
    if (cleanroom) {
      this._burst(0.08, 3200, 1.8, run ? 0.035 : 0.018, "highpass");
    }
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
    const b = this._burst(3.4, 1800, 0.8, 0.14, "bandpass");
    if (b) b.filter.frequency.exponentialRampToValueAtTime(520, b.t + 3.2);
    this._tone(90, 3.2, 0.03, "sawtooth");
  }
  spray() { this._burst(0.8, 3400, 0.6, 0.09); }
  pipette() { this._tone(1800, 0.05, 0.035, "sine"); }
  sample() { this._burst(0.35, 900, 1.4, 0.07); this._tone(660, 0.1, 0.035, "sine"); }
  servo() { this._tone(420, 0.5, 0.045, "triangle", 240); }
  page() { this._burst(0.22, 1200, 0.9, 0.06); }
}
