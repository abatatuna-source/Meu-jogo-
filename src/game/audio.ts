export type MusicTheme = 'title' | 'cave' | 'crystal' | 'boss';

/**
 * Pure, zero-noise Web Audio API engine.
 * - No white-noise buffers, no ConvolverNode IR, no sawtooth buzz, no harsh compressor pumping.
 * - Spacious fantasy cavern atmosphere is created cleanly with a lightweight stereo DelayNode echo.
 */
class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private echoSend: GainNode | null = null;

  private soundEnabled = true;
  private musicEnabled = true;
  private musicVolume = 0.72;
  private sfxVolume = 0.8;
  private musicTimer: number | null = null;
  private currentTheme: MusicTheme | null = null;
  private musicStep = 0;

  private ensureCtx(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Pure transparent master gain with comfortable headroom (zero clipping, zero pumping!)
      const master = ctx.createGain();
      master.gain.value = 0.82;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Dedicated SFX volume bus with smooth high-frequency roll-off
      const sFilter = ctx.createBiquadFilter();
      sFilter.type = 'lowpass';
      sFilter.frequency.value = 4200;
      const sBus = ctx.createGain();
      sBus.gain.value = this.sfxVolume;
      sBus.connect(sFilter);
      sFilter.connect(master);
      this.sfxGain = sBus;

      // Silky music bus (pure warm tone, zero digital aliasing)
      const mFilter = ctx.createBiquadFilter();
      mFilter.type = 'lowpass';
      mFilter.frequency.value = 3200;
      mFilter.Q.value = 0.45;
      const mBus = ctx.createGain();
      mBus.gain.value = this.musicVolume;
      mBus.connect(mFilter);
      mFilter.connect(master);
      this.musicBus = mBus;

      // Crystal-clean Stereo Echo (replaces noisy CPU-heavy ConvolverNode!)
      const eSend = ctx.createGain();
      eSend.gain.value = 0.3;

      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.24;
      const delayR = ctx.createDelay(1.0);
      delayR.delayTime.value = 0.36;

      const fbL = ctx.createGain();
      fbL.gain.value = 0.26;
      const fbR = ctx.createGain();
      fbR.gain.value = 0.22;

      const echoTone = ctx.createBiquadFilter();
      echoTone.type = 'lowpass';
      echoTone.frequency.value = 1800;

      eSend.connect(echoTone);
      echoTone.connect(delayL);
      echoTone.connect(delayR);

      delayL.connect(fbL);
      fbL.connect(delayR);
      delayR.connect(fbR);
      fbR.connect(delayL);

      const echoOut = ctx.createGain();
      echoOut.gain.value = 0.45;
      delayL.connect(echoOut);
      delayR.connect(echoOut);
      echoOut.connect(mBus);

      this.echoSend = eSend;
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
    } else if (this.currentTheme) {
      this.startMusic(this.currentTheme);
    }
  }

  public setMusicVolume(pct: number) {
    const v = Math.max(0, Math.min(1, pct / 100));
    this.musicVolume = v;
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(v, this.ctx.currentTime, 0.04);
    }
  }

  public setSfxVolume(pct: number) {
    const v = Math.max(0, Math.min(1, pct / 100));
    this.sfxVolume = v;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
    }
  }

  public playTestChime() {
    this.unlock();
    this.tone(523.3, 659.3, 0.14, 'sine', 0.085);
    this.tone(659.3, 1046.5, 0.22, 'triangle', 0.07, 0.08);
  }

  public isSoundEnabled() {
    return this.soundEnabled;
  }

  public isMusicEnabled() {
    return this.musicEnabled;
  }

  // ── Pure, Click-Free Sound Effects (zero white noise!) ──────────────────────
  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.07,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;

    const safeFreq = Math.max(30, freq);
    const safeEnd = Math.max(30, endFreq);
    const now = ctx.currentTime + delay + 0.004; // tiny lookahead prevents mobile start clicks

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(safeFreq, now);
    if (safeEnd !== safeFreq) {
      osc.frequency.exponentialRampToValueAtTime(safeEnd, now + duration);
    }

    const atk = Math.min(0.014, duration * 0.25);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.025);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  public click() {
    this.tone(580, 740, 0.055, 'sine', 0.06);
  }

  /** Clean, clearly audible RPG voice blip for Story Mode dialogue typewriter text */
  public dialogueBlip(speaker: 'hero' | 'spirit' | 'minotaur' | 'necromancer' | 'golem' | 'boss') {
    if (!this.soundEnabled) return;
    const baseFreqs = {
      hero: 440,
      spirit: 690,
      minotaur: 205,
      necromancer: 295,
      golem: 170,
      boss: 145,
    };
    const base = baseFreqs[speaker] || 420;
    const jitter = 0.94 + Math.random() * 0.14;
    const type: OscillatorType = speaker === 'hero' || speaker === 'spirit' ? 'sine' : 'triangle';
    this.tone(base * jitter, base * jitter * 1.05, 0.055, type, 0.11);
  }

  public doorLocked() {
    this.tone(190, 140, 0.075, 'triangle', 0.07);
    this.tone(150, 115, 0.09, 'triangle', 0.06, 0.065);
  }

  public jump() {
    this.tone(220, 460, 0.11, 'sine', 0.06);
  }

  public bounce() {
    this.tone(240, 760, 0.22, 'sine', 0.08);
  }

  public slash() {
    this.tone(520, 165, 0.085, 'triangle', 0.055);
    this.tone(280, 110, 0.09, 'sine', 0.05, 0.015);
  }

  public hitEnemy() {
    this.tone(210, 82, 0.09, 'triangle', 0.075);
    this.tone(130, 58, 0.08, 'sine', 0.06, 0.01);
  }

  public shieldBlock() {
    this.tone(720, 1020, 0.09, 'sine', 0.08);
    this.tone(1080, 560, 0.12, 'triangle', 0.042, 0.025);
  }

  public enemyDefeat() {
    this.tone(290, 115, 0.14, 'triangle', 0.065);
    this.tone(520, 220, 0.16, 'sine', 0.05, 0.04);
  }

  public fireCast() {
    this.tone(320, 110, 0.16, 'triangle', 0.065);
    this.tone(195, 78, 0.22, 'sine', 0.06, 0.02);
  }

  public iceCast() {
    this.tone(920, 1480, 0.14, 'sine', 0.055);
    this.tone(1260, 780, 0.16, 'triangle', 0.04, 0.035);
  }

  public freeze() {
    this.tone(1280, 1760, 0.1, 'sine', 0.05);
    this.tone(960, 1440, 0.12, 'sine', 0.042, 0.04);
  }

  public heal() {
    [440, 554.4, 659.3, 880].forEach((n, i) => {
      this.tone(n, n * 1.01, 0.22, 'sine', 0.06, i * 0.06);
    });
  }

  public teleport() {
    this.tone(480, 1180, 0.12, 'sine', 0.055);
    this.tone(1180, 280, 0.14, 'sine', 0.045, 0.045);
  }

  public coin() {
    this.tone(987.8, 1318.5, 0.07, 'sine', 0.055);
    this.tone(1318.5, 1568, 0.12, 'sine', 0.05, 0.045);
  }

  public gem() {
    this.tone(659.3, 987.8, 0.09, 'sine', 0.06);
    this.tone(987.8, 1318.5, 0.16, 'sine', 0.055, 0.05);
  }

  public heart() {
    this.tone(523.3, 659.3, 0.1, 'sine', 0.06);
    this.tone(659.3, 784, 0.15, 'sine', 0.06, 0.06);
  }

  public mana() {
    this.tone(493.9, 740, 0.11, 'sine', 0.06);
    this.tone(740, 987.8, 0.16, 'sine', 0.048, 0.06);
  }

  public key() {
    this.tone(784, 1046.5, 0.1, 'triangle', 0.06);
    this.tone(1046.5, 1318.5, 0.18, 'sine', 0.06, 0.07);
  }

  public hurt() {
    this.tone(195, 72, 0.19, 'triangle', 0.075);
    this.tone(125, 58, 0.15, 'sine', 0.06, 0.02);
  }

  public portalOpen() {
    [329.6, 440, 554.4, 659.3, 880, 1108.7].forEach((n, i) => {
      this.tone(n, n, 0.34, 'sine', 0.055, i * 0.07);
    });
  }

  public levelUp() {
    [523.3, 659.3, 784, 1046.5].forEach((n, i) => {
      this.tone(n, n, 0.24, 'triangle', 0.06, i * 0.075);
    });
  }

  public stageClear() {
    [392, 523.3, 659.3, 784, 1046.5].forEach((n, i) => {
      this.tone(n, n, i === 4 ? 0.52 : 0.18, 'triangle', 0.068, i * 0.1);
    });
  }

  public bossRoar() {
    this.tone(125, 52, 0.42, 'triangle', 0.085);
    this.tone(86, 42, 0.46, 'sine', 0.09, 0.03);
  }

  public gameOver() {
    [329.6, 293.7, 261.6, 220].forEach((n, i) => {
      this.tone(n, n * 0.98, 0.32, 'sine', 0.068, i * 0.18);
    });
  }

  public noMana() {
    this.tone(180, 145, 0.09, 'sine', 0.04);
  }

  // ── Pure, Studio-Clean Acoustic / Orchestral Fantasy Instruments ────────────

  /** Warm Felt Grand Piano / Celesta key */
  private playPiano(freq: number, dur = 1.4, vol = 0.075, bright = false) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || freq <= 0) return;
    const now = ctx.currentTime + 0.01;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.016);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, now + 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain();
    g2.gain.value = bright ? 0.22 : 0.12;

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(this.musicBus);
    if (this.echoSend) g.connect(this.echoSend);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.04);
    osc2.stop(now + dur + 0.04);
    osc1.onended = () => {
      osc1.disconnect();
      osc2.disconnect();
      g2.disconnect();
      g.disconnect();
    };
  }

  /** Silky Orchestral String Pad Chord (pure sine + gentle triangle, zero buzz or crackle) */
  private playStringChord(freqs: number[], dur = 3.0, vol = 0.032) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime + 0.01;

    const g = ctx.createGain();
    const safeVol = vol * 0.45;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(safeVol, now + Math.min(0.65, dur * 0.3));
    g.gain.setValueAtTime(safeVol * 0.85, now + dur * 0.68);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.28);

    g.connect(this.musicBus);
    if (this.echoSend) g.connect(this.echoSend);

    const oscs: OscillatorNode[] = [];
    for (const f of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(g);
      osc.start(now);
      osc.stop(now + dur + 0.32);
      oscs.push(osc);
    }

    const lastOsc = oscs[oscs.length - 1];
    if (lastOsc) {
      lastOsc.onended = () => {
        for (const o of oscs) o.disconnect();
        g.disconnect();
      };
    }
  }

  /** Smooth Pure Solo Flute with gentle vibrato */
  private playFlute(freq: number, dur = 0.9, vol = 0.062) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus || freq <= 0) return;
    const now = ctx.currentTime + 0.01;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.0;
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(2.6, now + Math.min(0.24, dur * 0.4));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.085);
    g.gain.setValueAtTime(vol * 0.85, now + Math.max(0.12, dur * 0.65));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.1);

    osc.connect(g);
    g.connect(this.musicBus);
    if (this.echoSend) g.connect(this.echoSend);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.14);
    lfo.stop(now + dur + 0.14);
    osc.onended = () => {
      osc.disconnect();
      lfo.disconnect();
      lfoGain.disconnect();
      g.disconnect();
    };
  }

  /** Deep Warm Acoustic Cello / Double-Bass note (pure triangle + sine, zero sawtooth!) */
  private playCelloBass(freq: number, dur = 0.85, vol = 0.085) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime + 0.01;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    sub.connect(g);
    g.connect(this.musicBus);

    osc.start(now);
    sub.start(now);
    osc.stop(now + dur + 0.05);
    sub.stop(now + dur + 0.05);
    osc.onended = () => {
      osc.disconnect();
      sub.disconnect();
      g.disconnect();
    };
  }

  /** Clean Warm Timpani Drum Hit */
  private playTimpani(freq = 72, vol = 0.11) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime + 0.01;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.55, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, freq), now + 0.16);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(g);
    g.connect(this.musicBus);

    osc.start(now);
    osc.stop(now + 0.48);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }

  /** Soft Muted Wood-Block Beat */
  private playBrush(vol = 0.022) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.075);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }

  public startMusic(theme: MusicTheme | boolean = 'cave') {
    const resolved: MusicTheme =
      typeof theme === 'boolean' ? (theme ? 'boss' : 'cave') : theme;

    if (this.currentTheme === resolved && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTheme = resolved;
    if (!this.musicEnabled) return;

    this.musicStep = 0;

    const n = {
      _: 0,
      A2: 110.0, Bb2: 116.54, B2: 123.47, C3: 130.81, D3: 146.83, Eb3: 155.56,
      E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, A3: 220.0, Bb3: 233.08,
      B3: 246.94, C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23,
      Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
      C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99,
      G5: 783.99, A5: 880.0,
    };

    const stepMs =
      resolved === 'boss' ? 215 : resolved === 'crystal' ? 290 : resolved === 'title' ? 300 : 285;

    const tracks = {
      title: {
        chords: [
          [n.G3, n.B3, n.D4, n.Fs4],
          [n.E3, n.G3, n.B3, n.D4],
          [n.C3, n.E3, n.G3, n.B3],
          [n.D3, n.Fs3, n.A3, n.C4],
        ],
        bass: [98.0, n.E3 / 2, n.C3 / 2, n.D3 / 2],
        melody: [
          n.B4, n._, n.D5, n.G5, n.Fs5, n._, n.D5, n._,
          n.E5, n._, n.D5, n.B4, n.A4, n._, n._, n._,
          n.G4, n._, n.A4, n.B4, n.E5, n._, n.D5, n._,
          n.C5, n._, n.B4, n.A4, n.A4, n._, n._, n._,
        ],
        arps: [
          [n.G3, n.D4, n.G4, n.B4],
          [n.E3, n.B3, n.E4, n.G4],
          [n.C3, n.G3, n.C4, n.E4],
          [n.D3, n.A3, n.D4, n.Fs4],
        ],
        brightPiano: false,
      },
      cave: {
        chords: [
          [n.D3, n.F3, n.A3, n.E4],
          [n.Bb2, n.D3, n.F3, n.A3],
          [n.C3, n.E3, n.G3, n.D4],
          [n.A2, n.E3, n.A3, n.C4],
        ],
        bass: [n.D3 / 2, n.Bb2 / 2, n.C3 / 2, n.A2 / 2],
        melody: [
          n.A4, n._, n.F4, n._, n.D4, n._, n.E4, n.F4,
          n.G4, n._, n._, n._, n.F4, n._, n._, n._,
          n.A4, n._, n.C5, n._, n.Bb4, n._, n.A4, n.G4,
          n.A4, n._, n.E4, n._, n._, n._, n._, n._,
          n.D5, n._, n.C5, n.Bb4, n.A4, n._, n.F4, n._,
          n.G4, n._, n.F4, n.E4, n.D4, n._, n._, n._,
        ],
        arps: [
          [n.D3, n.A3, n.D4, n.F4],
          [n.Bb2, n.F3, n.Bb3, n.D4],
          [n.C3, n.G3, n.C4, n.E4],
          [n.A2, n.E3, n.A3, n.C4],
        ],
        brightPiano: false,
      },
      crystal: {
        chords: [
          [n.E3, n.G3, n.B3, n.Fs4],
          [n.C3, n.E3, n.G3, n.B3],
          [n.G3, n.B3, n.D4, n.A4],
          [n.B2, n.Fs3, n.A3, n.D4],
        ],
        bass: [n.E3 / 2, n.C3 / 2, n.G3 / 2, n.B2 / 2],
        melody: [
          n.B4, n._, n.E5, n._, n.Fs5, n._, n.G5, n._,
          n.E5, n._, n.D5, n._, n.B4, n._, n._, n._,
          n.A4, n._, n.B4, n.C5, n.D5, n._, n.B4, n._,
          n.A4, n._, n.Fs4, n._, n.E4, n._, n._, n._,
        ],
        arps: [
          [n.E4, n.G4, n.B4, n.E5],
          [n.C4, n.E4, n.G4, n.C5],
          [n.G4, n.B4, n.D5, n.G5],
          [n.B3, n.Fs4, n.A4, n.D5],
        ],
        brightPiano: true,
      },
      boss: {
        chords: [
          [n.D3, n.F3, n.A3, n.D4],
          [n.Bb2, n.D3, n.F3, n.Bb3],
          [n.G3, n.Bb3, n.D4, n.F4],
          [n.A2, n.E3, n.A3, n.C4],
        ],
        bass: [n.D3 / 2, n.Bb2 / 2, n.G3 / 2, n.A2 / 2],
        melody: [
          n.D5, n._, n.F5, n.E5, n.D5, n._, n.A4, n._,
          n.Bb4, n._, n.D5, n.C5, n.Bb4, n._, n._, n._,
          n.G4, n._, n.Bb4, n.D5, n.F5, n._, n.E5, n.D5,
          n.E5, n._, n.A4, n._, n.A5, n._, n._, n._,
        ],
        arps: [
          [n.D3, n.A3, n.D4, n.F4],
          [n.Bb2, n.F3, n.Bb3, n.D4],
          [n.G3, n.D4, n.G4, n.Bb4],
          [n.A2, n.E3, n.A3, n.E4],
        ],
        brightPiano: true,
      },
    } as const;

    const tr = tracks[resolved];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;

      const s = this.musicStep;
      const bar = Math.floor(s / 8) % 4;
      const beat = s % 8;

      if (beat === 0) {
        this.playStringChord(
          [...tr.chords[bar]],
          (stepMs / 1000) * 8.0,
          resolved === 'boss' ? 0.044 : 0.032
        );
      }

      const arpSeq = tr.arps[bar];
      const arpFreq = arpSeq[beat % 4];
      if (resolved === 'boss') {
        this.playPiano(arpFreq, 0.72, 0.042, true);
      } else if (beat % 2 === 0 || resolved === 'crystal') {
        this.playPiano(arpFreq, 1.5, resolved === 'crystal' ? 0.038 : 0.042, tr.brightPiano);
      }

      const mel = tr.melody[s % tr.melody.length];
      if (mel > 0) {
        if (resolved === 'boss') {
          this.playPiano(mel, 0.85, 0.068, true);
          this.playFlute(mel, 0.62, 0.042);
        } else if (resolved === 'crystal') {
          this.playPiano(mel, 1.5, 0.062, true);
        } else {
          this.playFlute(mel, 0.9, 0.058);
        }
      }

      const bassF = tr.bass[bar];
      if (resolved === 'boss') {
        if (beat % 2 === 0) this.playCelloBass(bassF, 0.34, 0.09);
        if (beat === 0 || beat === 3 || beat === 6) this.playTimpani(bassF, 0.11);
        if (beat === 2 || beat === 6) this.playBrush(0.024);
      } else if (resolved === 'cave') {
        if (beat === 0) {
          this.playCelloBass(bassF, 1.5, 0.072);
          this.playTimpani(bassF, 0.075);
        }
        if (beat === 4) this.playBrush(0.016);
      } else if (resolved === 'title') {
        if (beat === 0) this.playCelloBass(bassF, 1.6, 0.068);
        if (beat === 4) this.playBrush(0.014);
      }

      this.musicStep++;
    }, stepMs);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new GameAudio();
