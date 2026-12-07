// audio.js — every sound is synthesized with WebAudio; no audio files, no network.
// Rain + wind ambience, clicks, chimes, a door creak, a match strike and a dawn arpeggio.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainGain = null;
    this.windGain = null;
    this.started = false;
  }

  // Browsers only allow audio after a user gesture; call from the first click/keypress.
  ensure() {
    if (this.started) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.started = true;
      this.startAmbience();
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.ctx && this.ctx.destination) {
      this.ctx.destination.gain.value = muted ? 0 : 1;
    }
  }

  noiseBuffer(seconds = 2) {
    const ctx = this.ctx;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  startAmbience() {
    const ctx = this.ctx;
    // Rain: looped noise through a low-pass filter, quiet.
    const rain = ctx.createBufferSource();
    rain.buffer = this.noiseBuffer(3);
    rain.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 1400;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0.05;
    rain.connect(rainFilter).connect(this.rainGain).connect(ctx.destination);
    rain.start();
    // Wind: looped noise through a slow-breathing band-pass.
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer(4);
    wind.loop = true;
    wind.playbackRate.value = 0.4;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 320;
    windFilter.Q.value = 0.6;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0.035;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(this.windGain.gain);
    wind.connect(windFilter).connect(this.windGain).connect(ctx.destination);
    wind.start();
    lfo.start();
  }

  tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, 0.07, 'triangle', 0.08); }
  hover() { this.tone(880, 0.04, 'sine', 0.03); }
  pickup() { this.tone(523, 0.12, 'sine', 0.1); this.tone(784, 0.18, 'sine', 0.1, 0.09); }
  pageTurn() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.3);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  }
  doorCreak() {
    this.tone(140, 0.7, 'sawtooth', 0.05, 0, 90);
    this.tone(210, 0.5, 'triangle', 0.04, 0.15, 160);
  }
  unlock() { this.tone(392, 0.1, 'square', 0.05); this.tone(587, 0.14, 'square', 0.05, 0.1); }
  matchStrike() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(0.25);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2600;
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  }
  lampLit() {
    this.tone(262, 0.4, 'sine', 0.1);
    this.tone(330, 0.4, 'sine', 0.1, 0.1);
    this.tone(392, 0.6, 'sine', 0.12, 0.2);
  }
  fail() { this.tone(196, 0.5, 'sine', 0.1, 0, 130); }
  dawn() {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((n, i) => this.tone(n, 0.5, 'sine', 0.09, i * 0.16));
  }
  catPurr() { this.tone(90, 0.5, 'sawtooth', 0.03, 0, 70); this.tone(95, 0.5, 'sawtooth', 0.03, 0.25, 75); }
}
