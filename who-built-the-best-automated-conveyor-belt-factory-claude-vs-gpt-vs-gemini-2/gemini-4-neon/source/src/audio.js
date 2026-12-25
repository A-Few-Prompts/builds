/**
 * Zero-asset procedural Web Audio destruction foley synthesizer.
 * Synthesizes concrete crushes, metallic steel clangs/groans, wood snaps,
 * crystalline glass shatters, and explosive blast thumps completely locally.
 */
export class ProceduralAudio {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.lastEventTime = {
      concrete: 0,
      steel: 0,
      wood: 0,
      glass: 0,
      impact: 0,
    };
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this._createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(flag) {
    this.muted = !!flag;
  }

  _createNoiseBuffer() {
    const len = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  _canPlay(key, minGapMs = 45) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return false;
    const now = performance.now();
    if (now - (this.lastEventTime[key] || 0) < minGapMs) return false;
    this.lastEventTime[key] = now;
    return true;
  }

  playFracture(material, intensity = 0.7) {
    const gainScale = Math.max(0.15, Math.min(1.0, intensity));
    if (material === 'glass') {
      if (!this._canPlay('glass', 55)) return;
      this._playGlassShatter(gainScale);
    } else if (material === 'steel') {
      if (!this._canPlay('steel', 70)) return;
      this._playSteelSnap(gainScale);
    } else if (material === 'wood') {
      if (!this._canPlay('wood', 55)) return;
      this._playWoodCrack(gainScale);
    } else {
      if (!this._canPlay('concrete', 65)) return;
      this._playConcreteCrush(gainScale);
    }
  }

  playImpact(material, speed = 5.0) {
    if (!this._canPlay('impact', 55)) return;
    const norm = Math.max(0.12, Math.min(1.0, (speed - 1.5) / 14.0));
    if (material === 'steel') this._playSteelSnap(norm * 0.65);
    else if (material === 'glass') this._playGlassShatter(norm * 0.7);
    else this._playConcreteCrush(norm * 0.75);
  }

  playExplosion() {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;

    // Sub-bass punch
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.exponentialRampToValueAtTime(24, t + 0.55);
    oscGain.gain.setValueAtTime(0.45, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    osc.connect(oscGain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.68);

    // Filtered blast roar
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(850, t);
    filter.frequency.exponentialRampToValueAtTime(110, t + 0.8);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.38, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    src.connect(filter).connect(nGain).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.88);
  }

  playPlace() {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.06);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  _playConcreteCrush(intensity) {
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'lowpass';
    bp.frequency.setValueAtTime(280 + intensity * 420, t);
    bp.frequency.exponentialRampToValueAtTime(65, t + 0.42);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.26 * intensity, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.5);
  }

  _playSteelSnap(intensity) {
    const t = this.ctx.currentTime;
    const freqs = [290, 610, 1180];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * (0.92 + Math.random() * 0.16), t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.34);
      g.gain.setValueAtTime((0.09 / (idx + 1)) * intensity, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  _playWoodCrack(intensity) {
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150 + Math.random() * 450, t);
    bp.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28 * intensity, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(bp).connect(g).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.18);
  }

  _playGlassShatter(intensity) {
    const t = this.ctx.currentTime;
    // High-frequency crisp crystalline bursts
    for (let i = 0; i < 4; i++) {
      const delay = i * 0.028 + Math.random() * 0.015;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + Math.random() * 3800, t + delay);
      g.gain.setValueAtTime(0.065 * intensity, t + delay);
      g.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.12);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t + delay);
      osc.stop(t + delay + 0.14);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3200, t);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.14 * intensity, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    src.connect(hp).connect(ng).connect(this.ctx.destination);
    src.start(t);
    src.stop(t + 0.24);
  }
}
