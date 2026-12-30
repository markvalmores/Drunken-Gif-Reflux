class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'triangle', gainPeak = 0.08, endFreq?: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClink() {
    this.tone(1180 + Math.random() * 140, 0.12, 'sine', 0.07, 920);
    setTimeout(() => this.tone(1740, 0.09, 'sine', 0.04, 1520), 35);
  }

  public playShuffle() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => this.tone(240 + i * 55, 0.07, 'triangle', 0.05, 160), i * 65);
    }
  }

  public playCard() {
    this.tone(480, 0.08, 'triangle', 0.06, 720);
  }

  public playSip(heavy = false) {
    if (heavy) {
      this.tone(260, 0.24, 'sawtooth', 0.07, 95);
    } else {
      this.tone(320, 0.14, 'sine', 0.06, 480);
    }
  }

  public playSmash() {
    this.tone(920, 0.14, 'square', 0.08, 130);
    setTimeout(() => this.tone(1420, 0.1, 'triangle', 0.05, 220), 30);
  }

  public playBell() {
    this.tone(880, 0.45, 'sine', 0.09, 860);
    this.tone(1760, 0.35, 'sine', 0.04, 1740);
  }

  public playRule() {
    this.tone(185, 0.28, 'sawtooth', 0.06, 138);
    setTimeout(() => this.tone(220, 0.32, 'sawtooth', 0.06, 146), 140);
  }

  public playWin(overkill = false) {
    const notes = overkill ? [392, 493.88, 587.33, 783.99] : [349.23, 440, 523.25];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.28, 'triangle', 0.08), idx * 90);
    });
  }

  public playLoss() {
    const notes = [293.66, 261.63, 207.65, 164.81];
    notes.forEach((n, idx) => {
      setTimeout(() => this.tone(n, 0.3, 'sawtooth', 0.05), idx * 110);
    });
  }

  public playCoin() {
    this.tone(1046, 0.08, 'sine', 0.06);
    setTimeout(() => this.tone(1318, 0.14, 'sine', 0.06), 60);
  }
}

export const sound = new SoundEngine();
