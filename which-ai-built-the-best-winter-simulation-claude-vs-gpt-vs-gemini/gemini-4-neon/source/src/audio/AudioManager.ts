import * as THREE from 'three';
import { clamp } from '../utils/noise';

export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private calmGain: GainNode | null = null;
  private blizzardGain: GainNode | null = null;
  private hearthGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;

  private readonly buffers = new Map<string, AudioBuffer>();
  private initialized = false;
  private unlocked = false;
  private muted = false;
  private volume = 0.72;

  constructor() {
    const unlock = () => {
      this.ensureUnlocked();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }

  public async preload(): Promise<void> {
    // Load decoded audio once AudioContext is available, or cache raw ArrayBuffers immediately
    const files = [
      'wind_calm',
      'wind_blizzard',
      'cabin_hearth',
      'step_1',
      'step_2',
      'step_3',
      'wind_gust',
      'lake_ice_creak',
    ];
    await Promise.all(
      files.map(async (name) => {
        try {
          const res = await fetch(`./assets/audio/${name}.mp3`);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          this.rawBuffers.set(name, arr);
        } catch {
          // graceful fallback if audio asset is unavailable
        }
      })
    );
  }

  private readonly rawBuffers = new Map<string, ArrayBuffer>();

  public async ensureUnlocked(): Promise<void> {
    if (this.unlocked && this.ctx?.state === 'running') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'lowpass';
      this.windFilter.frequency.value = 1800;
      this.windFilter.connect(this.masterGain);

      this.calmGain = this.ctx.createGain();
      this.calmGain.gain.value = 0.25;
      this.calmGain.connect(this.windFilter);

      this.blizzardGain = this.ctx.createGain();
      this.blizzardGain.gain.value = 0.0;
      this.blizzardGain.connect(this.windFilter);

      this.hearthGain = this.ctx.createGain();
      this.hearthGain.gain.value = 0.0;
      this.hearthGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }

    if (!this.initialized) {
      this.initialized = true;
      for (const [name, raw] of this.rawBuffers.entries()) {
        try {
          const decoded = await this.ctx.decodeAudioData(raw.slice(0));
          this.buffers.set(name, decoded);
        } catch {
          // skip corrupt audio
        }
      }
      this.startLoop('wind_calm', this.calmGain!);
      this.startLoop('wind_blizzard', this.blizzardGain!);
      this.startLoop('cabin_hearth', this.hearthGain!);
    }
    this.unlocked = true;
  }

  private startLoop(name: string, target: GainNode): void {
    if (!this.ctx) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(target);
    src.start(0);
  }

  public setMasterVolume(volume: number, muted: boolean): void {
    this.volume = clamp(volume, 0, 1);
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.06);
    }
  }

  public updateAmbience(
    effectiveWindSpeed: number,
    gustSurge: number,
    listenerPos: THREE.Vector3,
    hearthPositions: THREE.Vector3[]
  ): void {
    if (!this.ctx || !this.calmGain || !this.blizzardGain || !this.hearthGain || !this.windFilter) return;
    const now = this.ctx.currentTime;

    const stormT = clamp((effectiveWindSpeed - 4.0) / 21.0, 0, 1);
    const calmTarget = clamp(0.18 + (1.0 - stormT) * 0.24, 0.06, 0.45);
    const blizTarget = clamp(stormT * stormT * 0.72 + gustSurge * 0.18, 0, 0.92);

    this.calmGain.gain.setTargetAtTime(calmTarget, now, 0.25);
    this.blizzardGain.gain.setTargetAtTime(blizTarget, now, 0.22);

    // Dynamic lowpass filter opens up dramatically as howling storm gusts surge
    const cutoff = 650 + stormT * 4200 + gustSurge * 2800;
    this.windFilter.frequency.setTargetAtTime(cutoff, now, 0.18);

    // Spatial distance attenuation for warm crackling cabin hearths
    let minHearthDist = 999;
    for (const h of hearthPositions) {
      const d = listenerPos.distanceTo(h);
      if (d < minHearthDist) minHearthDist = d;
    }
    const hearthVol = clamp(1.0 - minHearthDist / 24.0, 0, 1);
    this.hearthGain.gain.setTargetAtTime(hearthVol * hearthVol * 0.52, now, 0.2);
  }

  public playFootstep(intensity = 0.8, onBareIce = false): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const choices = ['step_1', 'step_2', 'step_3'];
    const name = choices[Math.floor(Math.random() * choices.length)];
    const buf = this.buffers.get(name);
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    // Higher crisp pitch when stepping on hard ice vs deeper granular crunch in fluffy powder
    src.playbackRate.value = (onBareIce ? 1.28 : 0.92) + Math.random() * 0.18;

    const g = this.ctx.createGain();
    g.gain.value = clamp(intensity * 0.52, 0.04, 0.75);
    src.connect(g);
    g.connect(this.masterGain);
    src.start(0);
  }

  public playWindGust(strength = 0.8): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const buf = this.buffers.get('wind_gust');
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 0.88 + Math.random() * 0.25;

    const g = this.ctx.createGain();
    g.gain.value = clamp(strength * 0.65, 0.1, 0.85);
    src.connect(g);
    g.connect(this.masterGain);
    src.start(0);
  }

  public playIceCreak(volume = 0.5): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const buf = this.buffers.get('lake_ice_creak');
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 0.9 + Math.random() * 0.22;

    const g = this.ctx.createGain();
    g.gain.value = clamp(volume * 0.55, 0.05, 0.65);
    src.connect(g);
    g.connect(this.masterGain);
    src.start(0);
  }
}
