import { getShorelineZ } from './terrain.js';

/**
 * 100% Offline Procedural Spatial Environmental Audio Engine (Web Audio API):
 * - Dynamic multi-band breaking surf & rolling shoreline swash (modulated by real wave cycles & shore proximity)
 * - Spatial trade wind & rustling palm fronds (increases near palm grove & high wind)
 * - Synthesized 3D-panned seagull calls tied to soaring seabirds
 * - Interactive dry-sand crunch, wet-sand squelch, and shallow-water wading footsteps
 * - Interactive water ripple plinks & splashes
 * - Tropical rain patter & physically delayed rolling thunderclaps
 */
export class SpatialBeachAudio {
  constructor() {
    this.ctx = null;
    this.started = false;
    this.enabled = true;
    this.volume = 0.72;
    this.gullCallTimer = 3.2;
  }

  unlock() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? this.volume : 0.0;
    this.masterGain.connect(this.ctx.destination);

    // Pre-generate seamless 4-second stereo pink & brown noise buffers
    this.pinkBuffer = this._createNoiseBuffer(4.0, 'pink');
    this.brownBuffer = this._createNoiseBuffer(4.0, 'brown');
    this.whiteBuffer = this._createNoiseBuffer(2.5, 'white');

    // 1. Ocean deep swell rumble (low-passed brown noise)
    this.swellSource = this._loopNoise(this.brownBuffer);
    this.swellFilter = this.ctx.createBiquadFilter();
    this.swellFilter.type = 'lowpass';
    this.swellFilter.frequency.value = 180;
    this.swellGain = this.ctx.createGain();
    this.swellGain.gain.value = 0.25;
    this.swellSource.connect(this.swellFilter).connect(this.swellGain).connect(this.masterGain);

    // 2. Breaking surf & rolling shoreline foam swash (bandpass pink noise dynamically swept by wave phase!)
    this.surfSource = this._loopNoise(this.pinkBuffer);
    this.surfFilter = this.ctx.createBiquadFilter();
    this.surfFilter.type = 'bandpass';
    this.surfFilter.frequency.value = 620;
    this.surfFilter.Q.value = 0.55;
    this.surfPanner = this.ctx.createStereoPanner();
    this.surfGain = this.ctx.createGain();
    this.surfGain.gain.value = 0.18;
    this.surfSource.connect(this.surfFilter).connect(this.surfPanner).connect(this.surfGain).connect(this.masterGain);

    // 3. Trade wind & rustling palm canopy (high-bandpass stereo shimmer)
    this.windSource = this._loopNoise(this.pinkBuffer);
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 920;
    this.windFilter.Q.value = 1.4;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.05;
    this.windSource.connect(this.windFilter).connect(this.windGain).connect(this.masterGain);

    // 4. Tropical rain patter (filtered pink + high-shelf soft patter)
    this.rainSource = this._loopNoise(this.pinkBuffer);
    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';
    this.rainFilter.frequency.value = 2100;
    this.rainFilter.Q.value = 0.45;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    this.rainSource.connect(this.rainFilter).connect(this.rainGain).connect(this.masterGain);

    this.started = true;
  }

  _createNoiseBuffer(seconds, type) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      let lastBrown = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'white') {
          data[i] = white * 0.5;
        } else if (type === 'pink') {
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.07;
          b6 = white * 0.115926;
        } else {
          lastBrown = (lastBrown + 0.024 * white) / 1.024;
          data[i] = lastBrown * 2.4;
        }
      }
      // Smooth crossfade loop seam over last 2048 samples
      const fade = 2048;
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[len - fade + i] = data[len - fade + i] * (1 - t) + data[i] * t;
      }
    }
    return buf;
  }

  _loopNoise(buffer) {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.start();
    return src;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(enabled ? this.volume : 0.0, this.ctx.currentTime, 0.08);
    }
  }

  setVolume(vol) {
    this.volume = vol;
    if (this.masterGain && this.ctx && this.enabled) {
      this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.06);
    }
  }

  /**
   * Play realistic sand or shallow-water footstep foley
   */
  playFootstep(wetness, inWater) {
    if (!this.started || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.whiteBuffer;
    src.playbackRate.value = inWater ? (0.85 + Math.random() * 0.3) : (1.1 + Math.random() * 0.25);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    if (inWater) {
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.16);
      filter.Q.value = 1.2;
    } else if (wetness > 0.45) {
      filter.frequency.setValueAtTime(780, now);
      filter.Q.value = 1.8;
    } else {
      // Crisp dry silica sand crunch
      filter.frequency.setValueAtTime(2800 + Math.random() * 500, now);
      filter.Q.value = 0.85;
    }

    const gain = this.ctx.createGain();
    const peak = inWater ? 0.14 : (wetness > 0.45 ? 0.075 : 0.09);
    const dur = inWater ? 0.19 : 0.11;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter).connect(gain).connect(this.masterGain);
    src.start(now, Math.random() * 1.2, dur + 0.02);
  }

  /**
   * Play soft tactile water splash/droplet when user creates ocean ripples
   */
  playWaterRipple(strength = 1.0) {
    if (!this.started || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Resonant bubble pitch chirp
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const baseF = 320 + Math.random() * 220;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseF, now);
    osc.frequency.exponentialRampToValueAtTime(baseF * 2.1, now + 0.09);
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.055 * strength, now + 0.012);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(oscGain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.13);

    // Subtle splash hiss
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = this.pinkBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.045 * strength, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    nSrc.connect(f).connect(ng).connect(this.masterGain);
    nSrc.start(now, Math.random() * 2.0, 0.18);
  }

  /**
   * Play physically modeled rolling distant/near thunderclap
   */
  playThunder(intensity = 0.85) {
    if (!this.started || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.brownBuffer;
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340 * intensity + 120, now);
    lp.frequency.exponentialRampToValueAtTime(58, now + 3.6);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.62 * intensity, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.28 * intensity, now + 0.55);
    g.gain.linearRampToValueAtTime(0.36 * intensity, now + 0.95);
    g.gain.exponentialRampToValueAtTime(0.001, now + 4.2);

    const pan = this.ctx.createStereoPanner();
    pan.pan.value = (Math.random() - 0.5) * 0.9;

    src.connect(lp).connect(pan).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 4.3);
  }

  /**
   * Synthesized spatial coastal seagull cry
   */
  _playSeagullCall(panValue = 0.0, distanceGain = 0.5) {
    if (!this.started || !this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const calls = Math.random() < 0.55 ? 2 : 1;

    for (let c = 0; c < calls; c++) {
      const t0 = now + c * 0.42;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      const pan = this.ctx.createStereoPanner();

      const pitch = 1350 + Math.random() * 280;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(pitch * 0.88, t0);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.18, t0 + 0.08);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, t0 + 0.34);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(pitch * 1.76, t0);
      osc2.frequency.exponentialRampToValueAtTime(pitch * 1.42, t0 + 0.34);

      filt.type = 'bandpass';
      filt.frequency.value = pitch * 1.15;
      filt.Q.value = 4.2;

      const peak = 0.024 * distanceGain;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);

      pan.pan.value = Math.max(-0.9, Math.min(0.9, panValue));

      osc.connect(filt);
      osc2.connect(filt);
      filt.connect(pan).connect(g).connect(this.masterGain);

      osc.start(t0);
      osc2.start(t0);
      osc.stop(t0 + 0.36);
      osc2.stop(t0 + 0.36);
    }
  }

  /**
   * Continuous per-frame spatial modulation of ocean surf, palm wind, rain & seagull calls
   */
  update(dt, time, env, cameraPos, cameraForward, seagulls) {
    if (!this.started || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const shoreZ = getShorelineZ(cameraPos.x);
    const distToShore = Math.abs(cameraPos.z - shoreZ);
    const altitudeAtten = Math.max(0.28, 1.0 - Math.max(0, cameraPos.y - 3.0) / 48.0);
    const shoreProx = Math.exp(-distToShore * 0.022) * altitudeAtten;

    // Spatial stereo panning of ocean shoreline relative to camera orientation
    // Ocean lies toward +Z from camera when standing on the beach
    const toOceanX = 0;
    const toOceanZ = shoreZ + 8 - cameraPos.z;
    const toOceanLen = Math.hypot(toOceanX, toOceanZ) || 1;
    const camRightX = -cameraForward.z;
    const camRightZ = cameraForward.x;
    const rLen = Math.hypot(camRightX, camRightZ) || 1;
    const panDot = ((toOceanX / toOceanLen) * (camRightX / rLen) + (toOceanZ / toOceanLen) * (camRightZ / rLen));
    this.surfPanner.pan.setTargetAtTime(Math.max(-0.75, Math.min(0.75, panDot * 0.72)), now, 0.15);

    // Real-time wave break & swash modulation!
    const waveCycle = 0.5 + 0.5 * Math.sin(time * 0.72 * env.waveFrequency);
    const surfSurge = Math.pow(waveCycle, 1.7);
    const waveEnergy = 0.45 + env.waveHeight * 0.65;

    const swellLevel = Math.min(0.55, (0.14 + waveEnergy * 0.16) * (0.45 + 0.55 * shoreProx));
    const surfLevel = Math.min(0.52, (0.08 + surfSurge * 0.24 * waveEnergy) * shoreProx);
    const surfFreq = 340 + surfSurge * 920 + env.waveHeight * 180;

    this.swellGain.gain.setTargetAtTime(swellLevel, now, 0.12);
    this.surfGain.gain.setTargetAtTime(surfLevel, now, 0.10);
    this.surfFilter.frequency.setTargetAtTime(surfFreq, now, 0.12);

    // Trade wind & palm grove canopy rustling (louder inland near palms & at high wind speed)
    const inlandDist = Math.max(0, shoreZ - cameraPos.z);
    const palmProx = 0.45 + 0.55 * Math.min(1.0, inlandDist / 22.0);
    const windGust = 0.72 + 0.28 * Math.sin(time * 0.65) * Math.cos(time * 0.29);
    const windLevel = Math.min(0.38, (env.windSpeed / 22.0) * 0.28 * palmProx * windGust);
    const windFreq = 460 + env.windSpeed * 55 + windGust * 260;

    this.windGain.gain.setTargetAtTime(windLevel, now, 0.15);
    this.windFilter.frequency.setTargetAtTime(windFreq, now, 0.15);

    // Tropical rain soundscape
    const rainLevel = env.rainIntensity * 0.34;
    this.rainGain.gain.setTargetAtTime(rainLevel, now, 0.20);
    this.rainFilter.frequency.setTargetAtTime(1600 + env.rainIntensity * 1100, now, 0.20);

    // Occasional spatialized seagull calls in fair/overcast weather
    if (env.stormIntensity < 0.55 && seagulls && seagulls.length > 0) {
      this.gullCallTimer -= dt;
      if (this.gullCallTimer <= 0) {
        const g = seagulls[Math.floor(Math.random() * seagulls.length)];
        const gp = g.group.position;
        const dx = gp.x - cameraPos.x;
        const dz = gp.z - cameraPos.z;
        const dist = Math.hypot(dx, dz) || 1;
        const gullPan = ((dx / dist) * (camRightX / rLen) + (dz / dist) * (camRightZ / rLen));
        const atten = Math.max(0.18, Math.min(1.0, 38.0 / (dist + 18.0)));
        this._playSeagullCall(gullPan, atten);
        this.gullCallTimer = 5.5 + Math.random() * 9.0;
      }
    }
  }
}
