// Cozy Web Audio API synthesizer for MochiPocket sound effects & gentle music-box BGM.
// Strictly respects autoplay rules: audio only starts after explicit user interaction.

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmEnabled = false;
  private sfxEnabled = true;
  private bgmVolume = 0.25;
  private sfxVolume = 0.5;
  private bgmTimer: number | null = null;
  private stepIndex = 0;

  // Soft Cmaj7 / Fmaj7 lullaby pentatonic notes in Hz
  private readonly melody = [
    523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 659.25,
    440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 493.88, 392.0,
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0, 392.0, 523.25,
    587.33, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public syncPreferences(prefs: {
    bgmEnabled: boolean;
    sfxEnabled: boolean;
    bgmVolume: number;
    sfxVolume: number;
  }, userInitiated = false): void {
    this.bgmEnabled = prefs.bgmEnabled;
    this.sfxEnabled = prefs.sfxEnabled;
    this.bgmVolume = Math.max(0, Math.min(1, prefs.bgmVolume));
    this.sfxVolume = Math.max(0, Math.min(1, prefs.sfxVolume));

    if (this.bgmEnabled && userInitiated) {
      this.startBgm();
    } else if (!this.bgmEnabled) {
      this.stopBgm();
    }
  }

  public startBgm(): void {
    if (!this.bgmEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.bgmTimer !== null) return;

    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = this.melody[this.stepIndex % this.melody.length];
      this.stepIndex += 1;
      if (freq > 0) {
        this.playTone(freq, 0.55, 'sine', this.bgmVolume * 0.18, 0.02);
      }
    }, 520);
  }

  public stopBgm(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public unlockAndStartBgmIfEnabled(): void {
    if (!this.bgmEnabled) return;
    this.startBgm();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    attack = 0.01,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || gainPeak <= 0.001) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    if (!this.sfxEnabled) return;
    this.playTone(680, 0.06, 'sine', this.sfxVolume * 0.14, 0.005);
  }

  public playPet(): void {
    if (!this.sfxEnabled) return;
    const v = this.sfxVolume * 0.18;
    this.playTone(523.25, 0.14, 'sine', v, 0.01, 0);
    this.playTone(659.25, 0.18, 'sine', v, 0.01, 0.08);
  }

  public playFeed(): void {
    if (!this.sfxEnabled) return;
    const v = this.sfxVolume * 0.18;
    this.playTone(440, 0.1, 'triangle', v, 0.008, 0);
    this.playTone(587.33, 0.12, 'triangle', v, 0.008, 0.09);
    this.playTone(783.99, 0.18, 'sine', v, 0.01, 0.18);
  }

  public playPlay(): void {
    if (!this.sfxEnabled) return;
    const v = this.sfxVolume * 0.18;
    this.playTone(587.33, 0.1, 'sine', v, 0.005, 0);
    this.playTone(783.99, 0.1, 'sine', v, 0.005, 0.08);
    this.playTone(1046.5, 0.2, 'sine', v, 0.01, 0.16);
  }

  public playCoin(): void {
    if (!this.sfxEnabled) return;
    const v = this.sfxVolume * 0.2;
    this.playTone(987.77, 0.1, 'sine', v, 0.005, 0);
    this.playTone(1318.51, 0.25, 'sine', v, 0.005, 0.07);
  }

  public playPurchase(): void {
    if (!this.sfxEnabled) return;
    const v = this.sfxVolume * 0.2;
    this.playTone(523.25, 0.11, 'triangle', v, 0.008, 0);
    this.playTone(659.25, 0.11, 'triangle', v, 0.008, 0.08);
    this.playTone(1046.5, 0.26, 'sine', v, 0.01, 0.16);
  }

  public playCelebration(): void {
    if (!this.sfxEnabled) return;
    const v = this.sfxVolume * 0.22;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'sine', v, 0.01, idx * 0.08);
    });
  }
}

export const audioEngine = new CozyAudioEngine();
