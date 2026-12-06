class MindPlaceSoundscape {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private ambientRunning = false;
  private enabled = false;

  public isAmbientEnabled(): boolean {
    return this.enabled;
  }

  public toggleAmbient(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureAmbient();
    } else if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    }
    return this.enabled;
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureAmbient() {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    if (!this.ambientRunning) {
      this.ambientRunning = true;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0, ctx.currentTime);
      master.connect(ctx.destination);
      this.ambientGain = master;

      // Subtle filtered rain against Pacific Northwest cabin window
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuffer;
      rain.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.setValueAtTime(360, ctx.currentTime);

      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.025, ctx.currentTime);

      rain.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(master);
      rain.start();

      // Warm sub-bass cabin drone
      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.setValueAtTime(55, ctx.currentTime);
      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.018, ctx.currentTime);
      drone.connect(droneGain);
      droneGain.connect(master);
      drone.start();
    }

    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(1.0, ctx.currentTime, 0.35);
    }
  }

  public playSfx(type: 'pin' | 'paper' | 'thread') {
    const ctx = this.ensureCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'pin') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.065);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.004, now + 0.065);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'thread') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.004, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.11);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.004, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }
}

export const soundscape = new MindPlaceSoundscape();
