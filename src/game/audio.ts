class GameAudio {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureCtx(): AudioContext | null {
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

  public unlock() {
    this.ensureCtx();
  }

  public setSoundEnabled(v: boolean) {
    this.soundEnabled = v;
  }

  public setMusicEnabled(v: boolean) {
    this.musicEnabled = v;
    if (!v) {
      this.stopMusic();
    }
  }

  public isSoundEnabled() {
    return this.soundEnabled;
  }

  public isMusicEnabled() {
    return this.musicEnabled;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noise(duration: number, volume = 0.06, filterFreq = 900) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  public click() {
    this.tone(520, 660, 0.055, 'triangle', 0.07);
  }

  public jump() {
    this.tone(210, 440, 0.11, 'square', 0.05);
  }

  public bounce() {
    this.tone(240, 720, 0.2, 'triangle', 0.09);
  }

  public slash() {
    this.noise(0.08, 0.07, 2200);
    this.tone(360, 140, 0.07, 'sawtooth', 0.045);
  }

  public hitEnemy() {
    this.noise(0.05, 0.08, 1200);
    this.tone(190, 95, 0.08, 'square', 0.07);
  }

  public shieldBlock() {
    this.tone(680, 980, 0.07, 'triangle', 0.09);
    this.tone(1020, 520, 0.09, 'square', 0.04, 0.03);
  }

  public enemyDefeat() {
    this.tone(300, 120, 0.11, 'square', 0.07);
    this.tone(520, 180, 0.14, 'triangle', 0.05, 0.05);
    this.noise(0.14, 0.07, 800);
  }

  public fireCast() {
    this.noise(0.16, 0.09, 1100);
    this.tone(220, 90, 0.18, 'sawtooth', 0.06);
  }

  public iceCast() {
    this.tone(880, 1480, 0.12, 'triangle', 0.065);
    this.tone(1180, 660, 0.16, 'sine', 0.055, 0.04);
  }

  public freeze() {
    this.tone(1200, 1600, 0.08, 'sine', 0.06);
    this.tone(900, 1400, 0.1, 'triangle', 0.05, 0.04);
  }

  public heal() {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.04, 0.13, 'triangle', 0.07, i * 0.055);
    });
  }

  public teleport() {
    this.tone(520, 1180, 0.09, 'sine', 0.065);
    this.tone(1180, 260, 0.11, 'triangle', 0.055, 0.045);
  }

  public coin() {
    this.tone(880, 1175, 0.06, 'square', 0.045);
    this.tone(1175, 1320, 0.09, 'square', 0.04, 0.045);
  }

  public gem() {
    this.tone(660, 990, 0.07, 'triangle', 0.07);
    this.tone(990, 1320, 0.11, 'triangle', 0.06, 0.05);
  }

  public heart() {
    this.tone(523, 659, 0.08, 'triangle', 0.07);
    this.tone(659, 784, 0.12, 'triangle', 0.07, 0.06);
  }

  public mana() {
    this.tone(494, 740, 0.09, 'sine', 0.07);
    this.tone(740, 988, 0.12, 'triangle', 0.05, 0.06);
  }

  public key() {
    this.tone(784, 1046, 0.08, 'square', 0.06);
    this.tone(1046, 1318, 0.14, 'square', 0.06, 0.07);
  }

  public hurt() {
    this.noise(0.11, 0.1, 600);
    this.tone(190, 75, 0.18, 'sawtooth', 0.085);
  }

  public portalOpen() {
    const notes = [330, 440, 554, 659, 880];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.02, 0.16, 'triangle', 0.065, i * 0.07);
    });
  }

  public levelUp() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, n, 0.11, 'square', 0.045, i * 0.065);
    });
  }

  public stageClear() {
    const notes = [392, 523, 659, 784, 659, 1046];
    notes.forEach((n, i) => {
      this.tone(n, n, i === notes.length - 1 ? 0.35 : 0.11, 'triangle', 0.08, i * 0.09);
    });
  }

  public bossRoar() {
    this.tone(110, 48, 0.38, 'sawtooth', 0.1);
    this.noise(0.32, 0.09, 420);
  }

  public gameOver() {
    const notes = [330, 294, 262, 220];
    notes.forEach((n, i) => {
      this.tone(n, n * 0.94, 0.22, 'triangle', 0.075, i * 0.14);
    });
  }

  public noMana() {
    this.tone(180, 140, 0.08, 'square', 0.04);
  }

  public startMusic(isBoss = false) {
    this.stopMusic();
    if (!this.musicEnabled) return;

    const caveMelody = [
      220, 0, 261.6, 293.7, 329.6, 0, 293.7, 261.6,
      196, 0, 246.9, 261.6, 293.7, 0, 246.9, 196,
      174.6, 0, 220, 261.6, 329.6, 0, 261.6, 220,
      164.8, 0, 196, 246.9, 220, 0, 0, 0,
    ];
    const bossMelody = [
      146.8, 146.8, 174.6, 146.8, 220, 207.7, 174.6, 164.8,
      146.8, 146.8, 196, 174.6, 233.1, 220, 196, 174.6,
    ];
    const bassLine = isBoss
      ? [73.4, 73.4, 87.3, 87.3, 65.4, 65.4, 82.4, 82.4]
      : [110, 0, 110, 0, 98, 0, 98, 0, 87.3, 0, 87.3, 0, 82.4, 0, 82.4, 0];

    this.musicStep = 0;
    const tempoMs = isBoss ? 185 : 270;

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const mel = isBoss ? bossMelody : caveMelody;
      const note = mel[this.musicStep % mel.length];
      if (note > 0) {
        this.playMusicNote(note, isBoss ? 'sawtooth' : 'triangle', isBoss ? 0.022 : 0.025, tempoMs / 1000 * 0.85);
      }
      const bass = bassLine[this.musicStep % bassLine.length];
      if (bass > 0) {
        this.playMusicNote(bass, 'square', isBoss ? 0.02 : 0.015, tempoMs / 1000 * 1.1);
      }
      this.musicStep++;
    }, tempoMs);
  }

  private playMusicNote(freq: number, type: OscillatorType, volume: number, dur: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new GameAudio();
