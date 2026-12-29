import { clamp } from '../math/noise';

/**
 * Pure procedural Web Audio API sound engine modeling chassis-conducted lunar acoustics:
 * electric hub motors, regolith crunch rumble, suspension thuds, radar sonar,
 * spectrometer laser hum, outpost pressurization, and survival alerts.
 */
export class LunarAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private motorOsc1: OscillatorNode | null = null;
  private motorOsc2: OscillatorNode | null = null;
  private motorGain: GainNode | null = null;
  private rumbleGain: GainNode | null = null;
  private rumbleFilter: BiquadFilterNode | null = null;
  private laserOsc: OscillatorNode | null = null;
  private laserGain: GainNode | null = null;

  private initialized = false;
  private volume = 0.45;
  private muted = false;
  private lastWarnTime = 0;

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : this.volume;
      master.connect(ctx.destination);
      this.masterGain = master;

      // 1. Electric Hub-Motor Dual-Harmonic Whine
      const mGain = ctx.createGain();
      mGain.gain.value = 0;
      const mFilter = ctx.createBiquadFilter();
      mFilter.type = 'lowpass';
      mFilter.frequency.value = 900;
      mGain.connect(mFilter);
      mFilter.connect(master);

      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.value = 85;
      osc1.connect(mGain);
      osc1.start();

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 170;
      const osc2Sub = ctx.createGain();
      osc2Sub.gain.value = 0.35;
      osc2.connect(osc2Sub);
      osc2Sub.connect(mGain);
      osc2.start();

      this.motorOsc1 = osc1;
      this.motorOsc2 = osc2;
      this.motorGain = mGain;

      // 2. Chassis-Conducted Regolith Crunch / Tire Vibration (Filtered Noise)
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      noiseSrc.loop = true;

      const rFilter = ctx.createBiquadFilter();
      rFilter.type = 'bandpass';
      rFilter.frequency.value = 140;
      rFilter.Q.value = 1.2;

      const rGain = ctx.createGain();
      rGain.gain.value = 0;
      noiseSrc.connect(rFilter);
      rFilter.connect(rGain);
      rGain.connect(master);
      noiseSrc.start();

      this.rumbleFilter = rFilter;
      this.rumbleGain = rGain;

      // 3. Laser Spectrometer Sampling Hum
      const lOsc = ctx.createOscillator();
      lOsc.type = 'sawtooth';
      lOsc.frequency.value = 320;
      const lFilter = ctx.createBiquadFilter();
      lFilter.type = 'bandpass';
      lFilter.frequency.value = 640;
      lFilter.Q.value = 4.0;
      const lGain = ctx.createGain();
      lGain.gain.value = 0;
      lOsc.connect(lFilter);
      lFilter.connect(lGain);
      lGain.connect(master);
      lOsc.start();

      this.laserOsc = lOsc;
      this.laserGain = lGain;
      this.initialized = true;
    } catch {
      // Ignore audio init issues in restricted environments
    }
  }

  public setVolume(volume: number, muted: boolean): void {
    this.volume = clamp(volume, 0, 1);
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public updateContinuous(params: {
    speedMs: number;
    motorLoad: number;
    slipRatio: number;
    groundedWheels: number;
    extracting: boolean;
    lowVitalAlert: boolean;
  }): void {
    if (!this.initialized || !this.ctx || !this.motorGain || !this.motorOsc1 || !this.motorOsc2) return;
    const now = this.ctx.currentTime;

    const spdNorm = clamp(params.speedMs / 22, 0, 1.15);
    const freq = 68 + spdNorm * 240 + params.motorLoad * 65;
    this.motorOsc1.frequency.setTargetAtTime(freq, now, 0.06);
    this.motorOsc2.frequency.setTargetAtTime(freq * 2.02, now, 0.06);
    const targetMotorVol = clamp(params.motorLoad * 0.14 + spdNorm * 0.06, 0, 0.18);
    this.motorGain.gain.setTargetAtTime(targetMotorVol, now, 0.08);

    if (this.rumbleGain && this.rumbleFilter) {
      const groundFactor = params.groundedWheels / 6;
      const targetRumble = clamp((spdNorm * 0.16 + params.slipRatio * 0.22) * groundFactor, 0, 0.26);
      this.rumbleGain.gain.setTargetAtTime(targetRumble, now, 0.06);
      this.rumbleFilter.frequency.setTargetAtTime(110 + spdNorm * 280 + params.slipRatio * 220, now, 0.06);
    }

    if (this.laserGain && this.laserOsc) {
      this.laserGain.gain.setTargetAtTime(params.extracting ? 0.08 : 0, now, 0.05);
      if (params.extracting) {
        this.laserOsc.frequency.setTargetAtTime(340 + Math.sin(now * 26) * 45, now, 0.02);
      }
    }

    if (params.lowVitalAlert && now - this.lastWarnTime > 2.4) {
      this.lastWarnTime = now;
      this.playBeep(760, 0.11, 0.09, 'sine');
    }
  }

  public playImpact(severity: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115 + severity * 60, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.22);

    gain.gain.setValueAtTime(clamp(0.14 + severity * 0.45, 0.1, 0.52), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playRadarPing(): void {
    this.playBeep(1180, 0.28, 0.12, 'sine');
    setTimeout(() => this.playBeep(1560, 0.22, 0.07, 'sine'), 130);
  }

  public playSampleCollected(isRare = false): void {
    const notes = isRare ? [523, 659, 784, 1046, 1318] : [523, 659, 880];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playBeep(f, 0.22, 0.12, 'triangle'), idx * 85);
    });
  }

  public playUpgradeChime(): void {
    [440, 554, 659, 880].forEach((f, idx) => {
      setTimeout(() => this.playBeep(f, 0.18, 0.1, 'sine'), idx * 65);
    });
  }

  public playDockChime(): void {
    [392, 523, 659].forEach((f, idx) => {
      setTimeout(() => this.playBeep(f, 0.24, 0.1, 'sine'), idx * 95);
    });
  }

  private playBeep(freq: number, dur: number, vol: number, type: OscillatorType): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
}
