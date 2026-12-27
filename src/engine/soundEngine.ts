// Soothing acoustic-inspired Web Audio SFX engine + lush D Dorian ambient soundtrack.
// Designed for zero harshness: every voice passes through a warm low-pass bus,
// soft envelope attacks prevent clicks, and subtle stereo-like echo adds cozy depth.

export type MusicMood = 'explore' | 'combat' | 'boss';

const D_DORIAN_SCALE = [
  146.83, // D3
  164.81, // E3
  174.61, // F3
  196.0,  // G3
  220.0,  // A3
  246.94, // B3
  261.63, // C4
  293.66, // D4
  329.63, // E4
  349.23, // F4
  392.0,  // G4
  440.0,  // A4
  493.88, // B4
  523.25, // C5
];

// Gentle, dreamy progression: Dm9 -> Bbmaj7 -> C6 -> Am7
const CHORD_PROGRESSION: number[][] = [
  [146.83, 220.0, 261.63, 329.63],
  [116.54, 174.61, 220.0, 293.66],
  [130.81, 196.0, 220.0, 261.63],
  [110.0, 164.81, 196.0, 261.63],
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private echoInput: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private soundEnabled = true;
  private soundVolume = 0.35;
  private musicEnabled = true;
  private musicVolume = 0.28;
  private muteWhenMinimized = false;
  private windowHidden = false;
  private mood: MusicMood = 'explore';

  private chordTimer: ReturnType<typeof setInterval> | null = null;
  private harpTimer: ReturnType<typeof setInterval> | null = null;
  private drumTimer: ReturnType<typeof setInterval> | null = null;
  private chordIndex = 0;
  private unlocked = false;

  private applyGains(): void {
    const mutedByHide = this.muteWhenMinimized && this.windowHidden;
    if (this.ctx && this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(this.soundEnabled && !mutedByHide ? this.soundVolume : 0, this.ctx.currentTime, 0.06);
    }
    if (this.ctx && this.musicBus) {
      const target = this.musicEnabled && !mutedByHide ? this.musicVolume * 0.62 : 0;
      this.musicBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.28);
    }
  }

  setMuteWhenMinimized(enabled: boolean): void {
    this.muteWhenMinimized = enabled;
    this.applyGains();
  }

  setWindowHidden(hidden: boolean): void {
    this.windowHidden = hidden;
    this.applyGains();
  }

  setConfig(
    soundEnabled: boolean,
    soundVolume: number,
    musicEnabled?: boolean,
    musicVolume?: number,
    muteWhenMinimized?: boolean,
  ): void {
    this.soundEnabled = soundEnabled;
    this.soundVolume = Math.max(0, Math.min(1, soundVolume));
    if (musicEnabled !== undefined) this.musicEnabled = musicEnabled;
    if (musicVolume !== undefined) this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    if (muteWhenMinimized !== undefined) this.muteWhenMinimized = muteWhenMinimized;

    this.applyGains();

    if (this.musicEnabled && this.unlocked) {
      this.startMusicLoops();
    } else if (!this.musicEnabled) {
      this.stopMusic();
    }
  }

  setMusicMood(mood: MusicMood): void {
    this.mood = mood;
  }

  unlockAudio(): void {
    this.unlocked = true;
    const ctx = this.ensureGraph();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (this.musicEnabled) {
      this.startMusicLoops();
    }
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      const ctx = new AudioCtor();
      this.ctx = ctx;

      // Silky master warmth low-pass filter (removes harsh digital upper harmonics)
      const masterWarm = ctx.createBiquadFilter();
      masterWarm.type = 'lowpass';
      masterWarm.frequency.value = 2650;
      masterWarm.Q.value = 0.45;
      masterWarm.connect(ctx.destination);

      // Soft ambient room tail (subtle so repeated sounds never get clangy)
      const echoIn = ctx.createGain();
      echoIn.gain.value = 0.22;
      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.29;
      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1550;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.16;
      echoIn.connect(delayL);
      delayL.connect(echoFilter);
      echoFilter.connect(feedback);
      feedback.connect(delayL);
      echoFilter.connect(masterWarm);
      this.echoInput = echoIn;

      const sfxBus = ctx.createGain();
      sfxBus.gain.value = this.soundEnabled ? this.soundVolume : 0;
      sfxBus.connect(masterWarm);
      sfxBus.connect(echoIn);
      this.sfxBus = sfxBus;

      const musicBus = ctx.createGain();
      musicBus.gain.value = this.musicEnabled ? this.musicVolume * 0.62 : 0;
      musicBus.connect(masterWarm);
      musicBus.connect(echoIn);
      this.musicBus = musicBus;

      // Smooth damped brown-ish noise for soft wooden / leather textures
      const sampleRate = ctx.sampleRate;
      const buf = ctx.createBuffer(1, Math.floor(sampleRate * 0.22), sampleRate);
      const data = buf.getChannelData(0);
      let prev = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        prev = (prev + 0.08 * white) / 1.08;
        data[i] = prev * 2.8 * Math.exp(-i / (sampleRate * 0.032));
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  private startMusicLoops(): void {
    if (!this.ctx || !this.musicBus || this.chordTimer) return;

    this.playPadChord(CHORD_PROGRESSION[this.chordIndex]);
    this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;

    // Slow lush pad progression every 8.4 seconds
    this.chordTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this.playPadChord(CHORD_PROGRESSION[this.chordIndex]);
      this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;
    }, 8400);

    // Delicate warm lute / harp melody with ample breathing room
    this.harpTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() < 0.28) return;
      const pool = CHORD_PROGRESSION[(this.chordIndex + CHORD_PROGRESSION.length - 1) % CHORD_PROGRESSION.length];
      const base = Math.random() < 0.68 ? pool[Math.floor(Math.random() * pool.length)] : D_DORIAN_SCALE[4 + Math.floor(Math.random() * 8)];
      const octave = Math.random() < 0.35 ? 2 : 1;
      this.playHarpPluck(base * octave, this.mood === 'boss' ? 0.11 : 0.085, 2.6);
      if (Math.random() < 0.3) {
        const nextFreq = D_DORIAN_SCALE[5 + Math.floor(Math.random() * 7)];
        setTimeout(() => this.playHarpPluck(nextFreq, 0.065, 2.2), 460);
      }
    }, 1850);

    // Soft distant bodhran pulse only in combat / boss moods
    this.drumTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      if (this.mood === 'explore') return;
      this.playSoftFrameDrum(this.mood === 'boss' ? 0.15 : 0.09);
      if (this.mood === 'boss') {
        setTimeout(() => this.playSoftFrameDrum(0.08), 460);
      }
    }, 2000);
  }

  stopMusic(): void {
    if (this.chordTimer) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.harpTimer) {
      clearInterval(this.harpTimer);
      this.harpTimer = null;
    }
    if (this.drumTimer) {
      clearInterval(this.drumTimer);
      this.drumTimer = null;
    }
  }

  private playPadChord(freqs: number[]): void {
    const ctx = this.ctx;
    const out = this.musicBus;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.mood === 'boss' ? 760 : 580, now);
    filter.Q.value = 0.4;
    filter.connect(out);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.003), now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 2.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 8.6);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 8.8);
    }

    const bass = ctx.createOscillator();
    const bGain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(freqs[0] * 0.5, now);
    bGain.gain.setValueAtTime(0.0001, now);
    bGain.gain.linearRampToValueAtTime(this.mood === 'boss' ? 0.11 : 0.075, now + 2.4);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 8.6);
    bass.connect(bGain);
    bGain.connect(out);
    bass.start(now);
    bass.stop(now + 8.8);
  }

  private playHarpPluck(freq: number, peak: number, dur: number): void {
    const ctx = this.ctx;
    const out = this.musicBus;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + dur);
    filter.connect(out);

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const oGain = ctx.createGain();
    oGain.gain.value = 0.12;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    overtone.connect(oGain);
    oGain.connect(gain);
    gain.connect(filter);
    osc.start(now);
    overtone.start(now);
    osc.stop(now + dur + 0.05);
    overtone.stop(now + dur + 0.05);
  }

  private playSoftFrameDrum(peak: number): void {
    const ctx = this.ctx;
    const out = this.musicBus;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(78, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  play(kind: 'tick' | 'levelup' | 'loot' | 'pet' | 'hit' | 'crit' | 'death' | 'heal' | 'chest' | 'rebirth' | 'pinnacle'): void {
    if (!this.soundEnabled || (this.muteWhenMinimized && this.windowHidden)) return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxBus) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    switch (kind) {
      case 'hit':
        // Cushioned leather/wood thump + gentle soft air brush
        this.softTone(ctx, now, 118, 56, 0.12, 'sine', 0.19);
        this.softNoise(ctx, now, 680, 0.055, 0.09);
        break;
      case 'crit':
        // Silky warm D-major-9th plucked chord (lower, soothing register)
        this.softTone(ctx, now, 146.83, 68, 0.16, 'sine', 0.18);
        this.kalimba(ctx, now + 0.01, 293.66, 0.14, 0.42); // D4
        this.kalimba(ctx, now + 0.045, 440.0, 0.13, 0.48); // A4
        this.kalimba(ctx, now + 0.08, 659.25, 0.09, 0.56); // E5
        break;
      case 'heal':
        // Gentle warm breathy harp bloom (Fmaj7 voicing)
        [349.23, 440.0, 523.25, 659.25].forEach((f, i) => {
          this.kalimba(ctx, now + i * 0.07, f, 0.11, 0.52);
        });
        break;
      case 'loot':
        // Soft mellow kalimba two-note chime
        this.kalimba(ctx, now, 440.0, 0.13, 0.34); // A4
        this.kalimba(ctx, now + 0.08, 587.33, 0.11, 0.42); // D5
        break;
      case 'chest':
        // Lush warm treasure harp glissando
        [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
          this.kalimba(ctx, now + i * 0.075, f, 0.13, 0.65);
        });
        break;
      case 'levelup':
        // Cozy resonant medieval D-major-9th swell
        this.softTone(ctx, now, 146.83, 146.83, 1.1, 'sine', 0.12);
        [293.66, 369.99, 440.0, 587.33, 659.25].forEach((f, i) => {
          this.kalimba(ctx, now + i * 0.09, f, 0.15, 0.85);
        });
        break;
      case 'pet':
        // Gentle enchanting music-box motif
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
          this.kalimba(ctx, now + i * 0.085, f, 0.11, 0.65);
        });
        break;
      case 'death':
        // Soft solemn low cello fifth fade (never jarring)
        this.softTone(ctx, now, 146.83, 146.83, 0.9, 'sine', 0.15);
        this.softTone(ctx, now + 0.08, 220.0, 196.0, 0.95, 'sine', 0.1);
        break;
      case 'rebirth':
        // Sweeping warm ethereal harmonic bloom
        this.softTone(ctx, now, 146.83, 146.83, 1.9, 'sine', 0.15);
        [220.0, 293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
          this.kalimba(ctx, now + i * 0.11, f, 0.14, 1.2);
        });
        break;
      case 'pinnacle':
        // Shimmering celestial ultra-unique fanfare (D4 -> F#4 -> A4 -> C#5 -> E5 -> A5)
        this.softTone(ctx, now, 146.83, 146.83, 2.2, 'sine', 0.16);
        this.softTone(ctx, now + 0.08, 220.0, 220.0, 1.9, 'triangle', 0.08);
        [293.66, 369.99, 440.0, 554.37, 659.25, 880.0].forEach((f, i) => {
          this.kalimba(ctx, now + i * 0.09, f, 0.15, 1.35);
        });
        break;
      default:
        // Whisper-soft muted wooden tap (no chirpy pitch bend)
        this.softTone(ctx, now, 255, 225, 0.048, 'sine', 0.065);
        this.softNoise(ctx, now, 520, 0.025, 0.055);
    }
  }

  private kalimba(ctx: AudioContext, start: number, freq: number, peak: number, dur: number): void {
    if (!this.sfxBus) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2000, freq * 3.2), start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.1), start + dur);

    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const gain = ctx.createGain();
    const oGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    // Subtle warm harmonic tint (soft second harmonic, never metallic)
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * 2, start);
    oGain.gain.value = 0.14;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(gain);
    over.connect(oGain);
    oGain.connect(gain);
    gain.connect(filter);
    filter.connect(this.sfxBus);
    osc.start(start);
    over.start(start);
    osc.stop(start + dur + 0.04);
    over.stop(start + dur + 0.04);
  }

  private softTone(
    ctx: AudioContext,
    start: number,
    fromHz: number,
    toHz: number,
    dur: number,
    type: OscillatorType,
    peak: number,
  ): void {
    if (!this.sfxBus) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 950;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fromHz, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, toHz), start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.026);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(filter);
    filter.connect(this.sfxBus);
    osc.start(start);
    osc.stop(start + dur + 0.04);
  }

  private softNoise(ctx: AudioContext, start: number, cutoff: number, dur: number, peak: number): void {
    if (!this.sfxBus || !this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(start);
    src.stop(start + dur + 0.03);
  }
}

export const soundEngine = new SoundEngine();
