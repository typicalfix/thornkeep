// Soothing acoustic-inspired Web Audio SFX engine + 12 distinct procedural tracks
// with varied musical patterns (ambient, arpeggio, waltz, ostinato, stealth, march)
// and 5 switchable notification sound packs. 100% offline, 0 MB asset bloat.

import type { MusicPlayMode, MusicTrackId, NotificationSoundPack } from '../types/game';

export type MusicMood = 'explore' | 'combat' | 'boss';
export type MusicPattern = 'ambient' | 'arpeggio' | 'waltz' | 'ostinato' | 'stealth' | 'march';
export type SfxKind =
  | 'tick'
  | 'levelup'
  | 'loot'
  | 'pet'
  | 'hit'
  | 'hit_melee'
  | 'hit_ranged'
  | 'hit_magic'
  | 'guard_clang'
  | 'bloodlust_roar'
  | 'rare_drop'
  | 'crit'
  | 'death'
  | 'heal'
  | 'chest'
  | 'rebirth'
  | 'pinnacle'
  | 'boss_phase2';

export const SFX_COOLDOWN_MS: Record<SfxKind, number> = {
  tick: 400,
  hit: 650,
  hit_melee: 650,
  hit_ranged: 650,
  hit_magic: 650,
  guard_clang: 350,
  bloodlust_roar: 2000,
  rare_drop: 500,
  crit: 900,
  heal: 3000,
  loot: 4000,
  levelup: 4000,
  chest: 4500,
  pet: 600,
  pinnacle: 600,
  rebirth: 600,
  boss_phase2: 600,
  death: 600,
};

export interface MusicTrackDef {
  id: MusicTrackId;
  name: string;
  shortName: string;
  moodLabel: string;
  pattern: MusicPattern;
  scale: number[];
  chords: number[][];
  chordIntervalMs: number;
  melodyIntervalMs: number;
  padCutoffHz: number;
  leadType: OscillatorType;
  leadOvertone: number;
  drumFreqHz: number;
  drumPeak: number;
  bassPulse?: boolean;
  shimmer?: boolean;
}

export const MUSIC_TRACKS: MusicTrackDef[] = [
  {
    id: 'hearth',
    name: 'Thornkeep Hearth',
    shortName: 'Hearth',
    moodLabel: 'D Dorian · Warm lute & pad',
    pattern: 'ambient',
    scale: [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25],
    chords: [
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [130.81, 196.0, 220.0, 261.63],  // C6
      [110.0, 164.81, 196.0, 261.63],  // Am7
    ],
    chordIntervalMs: 8400,
    melodyIntervalMs: 1850,
    padCutoffHz: 580,
    leadType: 'sine',
    leadOvertone: 0.12,
    drumFreqHz: 78,
    drumPeak: 0.09,
  },
  {
    id: 'woods',
    name: 'Whispering Woods',
    shortName: 'Woods',
    moodLabel: 'G Lydian · Rolling woodland harp',
    pattern: 'arpeggio',
    scale: [196.0, 220.0, 246.94, 277.18, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 554.37, 587.33],
    chords: [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 246.94, 293.66, 369.99], // Em9
      [130.81, 196.0, 246.94, 277.18], // Cmaj7#11
      [146.83, 220.0, 293.66, 329.63], // Dadd9
    ],
    chordIntervalMs: 7800,
    melodyIntervalMs: 1550,
    padCutoffHz: 760,
    leadType: 'triangle',
    leadOvertone: 0.08,
    drumFreqHz: 86,
    drumPeak: 0.06,
    shimmer: true,
  },
  {
    id: 'crypts',
    name: 'Sunken Crypts',
    shortName: 'Crypts',
    moodLabel: 'A Aeolian · Deep cello & hollow bells',
    pattern: 'ambient',
    scale: [110.0, 123.47, 130.81, 146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63],
    chords: [
      [110.0, 164.81, 196.0, 246.94],  // Am9
      [87.31, 130.81, 164.81, 196.0],  // Fmaj9
      [98.0, 146.83, 174.61, 220.0],   // G6sus
      [82.41, 123.47, 164.81, 196.0],  // Em7
    ],
    chordIntervalMs: 9800,
    melodyIntervalMs: 2450,
    padCutoffHz: 440,
    leadType: 'sine',
    leadOvertone: 0.22,
    drumFreqHz: 60,
    drumPeak: 0.11,
  },
  {
    id: 'forge',
    name: 'Ashen Forge',
    shortName: 'Forge',
    moodLabel: 'E Phrygian · Ember pulse & anvil chimes',
    pattern: 'ostinato',
    scale: [164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88],
    chords: [
      [82.41, 123.47, 164.81, 196.0],  // Em
      [87.31, 130.81, 174.61, 220.0],  // Fmaj7
      [98.0, 146.83, 174.61, 220.0],   // G7sus
      [82.41, 123.47, 164.81, 246.94], // E5
    ],
    chordIntervalMs: 7400,
    melodyIntervalMs: 1450,
    padCutoffHz: 520,
    leadType: 'triangle',
    leadOvertone: 0.16,
    drumFreqHz: 70,
    drumPeak: 0.12,
    bassPulse: true,
  },
  {
    id: 'frostpeak',
    name: 'Frostpeak Vigil',
    shortName: 'Frost',
    moodLabel: 'C Minor 9 · Glassy celesta shimmer',
    pattern: 'arpeggio',
    scale: [130.81, 146.83, 155.56, 174.61, 196.0, 207.65, 233.08, 261.63, 293.66, 311.13, 392.0, 466.16],
    chords: [
      [130.81, 196.0, 233.08, 293.66], // Cm9
      [103.83, 155.56, 196.0, 233.08], // Abmaj9
      [116.54, 174.61, 233.08, 293.66], // Bbadd9
      [98.0, 146.83, 196.0, 233.08],   // Gm7
    ],
    chordIntervalMs: 8800,
    melodyIntervalMs: 1750,
    padCutoffHz: 690,
    leadType: 'sine',
    leadOvertone: 0.24,
    drumFreqHz: 74,
    drumPeak: 0.065,
    shimmer: true,
  },
  {
    id: 'astral',
    name: 'Astral Sanctum',
    shortName: 'Astral',
    moodLabel: 'F# Lydian · Cosmic fifths & starlight',
    pattern: 'arpeggio',
    scale: [185.0, 207.65, 233.08, 261.63, 277.18, 311.13, 349.23, 369.99, 415.3, 466.16, 523.25, 554.37],
    chords: [
      [185.0, 277.18, 349.23, 415.3],  // F#maj9
      [155.56, 233.08, 277.18, 369.99], // D#m7
      [138.59, 207.65, 277.18, 311.13], // C#add9
      [123.47, 185.0, 233.08, 277.18],  // Bmaj7
    ],
    chordIntervalMs: 9200,
    melodyIntervalMs: 1700,
    padCutoffHz: 820,
    leadType: 'sine',
    leadOvertone: 0.20,
    drumFreqHz: 64,
    drumPeak: 0.08,
    shimmer: true,
  },
  {
    id: 'tavern',
    name: 'Tavern Revelry',
    shortName: 'Tavern',
    moodLabel: 'G Mixolydian · 3/4 cozy lute waltz',
    pattern: 'waltz',
    scale: [196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33],
    chords: [
      [196.0, 246.94, 293.66, 392.0], // G
      [174.61, 220.0, 261.63, 349.23], // F
      [130.81, 196.0, 261.63, 329.63], // C
      [146.83, 220.0, 293.66, 392.0], // Dsus
    ],
    chordIntervalMs: 6000,
    melodyIntervalMs: 1500,
    padCutoffHz: 720,
    leadType: 'triangle',
    leadOvertone: 0.18,
    drumFreqHz: 94,
    drumPeak: 0.075,
  },
  {
    id: 'harbor',
    name: 'Saltwind Harbor',
    shortName: 'Harbor',
    moodLabel: 'C Major 9 · Gentle coastal harp waltz',
    pattern: 'waltz',
    scale: [130.81, 146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25],
    chords: [
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [110.0, 164.81, 196.0, 261.63],  // Am7
      [87.31, 130.81, 164.81, 220.0],  // Fmaj7
      [98.0, 146.83, 196.0, 246.94],   // G6
    ],
    chordIntervalMs: 7200,
    melodyIntervalMs: 1800,
    padCutoffHz: 780,
    leadType: 'sine',
    leadOvertone: 0.14,
    drumFreqHz: 82,
    drumPeak: 0.05,
    shimmer: true,
  },
  {
    id: 'citadel',
    name: 'Dawn Citadel',
    shortName: 'Citadel',
    moodLabel: 'D Major · Heroic fifths & steady march',
    pattern: 'march',
    scale: [146.83, 164.81, 185.0, 196.0, 220.0, 246.94, 277.18, 293.66, 329.63, 369.99, 440.0, 493.88],
    chords: [
      [146.83, 220.0, 293.66, 369.99], // D
      [123.47, 185.0, 246.94, 293.66], // Bm
      [98.0, 146.83, 196.0, 246.94],   // G
      [110.0, 164.81, 220.0, 277.18],  // A
    ],
    chordIntervalMs: 6800,
    melodyIntervalMs: 1700,
    padCutoffHz: 660,
    leadType: 'triangle',
    leadOvertone: 0.22,
    drumFreqHz: 76,
    drumPeak: 0.10,
    bassPulse: true,
  },
  {
    id: 'shadow',
    name: 'Shadow Trials',
    shortName: 'Shadow',
    moodLabel: 'B Minor · Pizzicato pluck & stealth pulse',
    pattern: 'stealth',
    scale: [123.47, 138.59, 146.83, 164.81, 185.0, 196.0, 220.0, 246.94, 277.18, 293.66, 329.63, 369.99],
    chords: [
      [123.47, 185.0, 220.0, 293.66], // Bm7
      [98.0, 146.83, 185.0, 246.94],  // Gmaj7
      [110.0, 164.81, 196.0, 246.94], // A6
      [92.5, 138.59, 185.0, 220.0],   // F#m7
    ],
    chordIntervalMs: 7000,
    melodyIntervalMs: 1200,
    padCutoffHz: 490,
    leadType: 'triangle',
    leadOvertone: 0.1,
    drumFreqHz: 112,
    drumPeak: 0.085,
  },
  {
    id: 'void',
    name: 'Shattered Void',
    shortName: 'Void',
    moodLabel: 'Eb Minor · Sub-drone & distant bells',
    pattern: 'ambient',
    scale: [155.56, 174.61, 185.0, 207.65, 233.08, 246.94, 277.18, 311.13, 349.23, 369.99, 415.3, 466.16],
    chords: [
      [77.78, 155.56, 233.08, 277.18], // Ebm7
      [61.74, 123.47, 185.0, 233.08],  // Bmaj7
      [69.3, 138.59, 207.65, 246.94],  // Dbmaj
      [73.42, 146.83, 220.0, 261.63],  // Ddim-ish lift
    ],
    chordIntervalMs: 10200,
    melodyIntervalMs: 2600,
    padCutoffHz: 420,
    leadType: 'sine',
    leadOvertone: 0.28,
    drumFreqHz: 52,
    drumPeak: 0.12,
    shimmer: true,
  },
  {
    id: 'throne',
    name: 'Sundered Throne',
    shortName: 'Throne',
    moodLabel: 'D Harmonic Minor · Driving boss ostinato',
    pattern: 'ostinato',
    scale: [146.83, 164.81, 174.61, 196.0, 220.0, 233.08, 277.18, 293.66, 329.63, 349.23, 440.0, 466.16],
    chords: [
      [73.42, 146.83, 220.0, 261.63], // Dm
      [58.27, 116.54, 174.61, 220.0], // Bbmaj7
      [65.41, 130.81, 196.0, 233.08], // C7
      [55.0, 110.0, 164.81, 220.0],   // A7/5
    ],
    chordIntervalMs: 5600,
    melodyIntervalMs: 1120,
    padCutoffHz: 700,
    leadType: 'triangle',
    leadOvertone: 0.24,
    drumFreqHz: 62,
    drumPeak: 0.145,
    bassPulse: true,
  },
];

export const MUSIC_TRACKS_BY_ID: Record<MusicTrackId, MusicTrackDef> = Object.fromEntries(
  MUSIC_TRACKS.map((t) => [t.id, t]),
) as Record<MusicTrackId, MusicTrackDef>;

export interface NotificationSoundPackDef {
  id: NotificationSoundPack;
  name: string;
  description: string;
}

export const NOTIFICATION_SOUND_PACKS: NotificationSoundPackDef[] = [
  { id: 'kalimba', name: 'Warm Kalimba', description: 'Cozy acoustic wood & harp chimes (default)' },
  { id: 'crystal', name: 'Crystal Chimes', description: 'Bright glassy celesta bells' },
  { id: 'tavern', name: 'Tavern Bells', description: 'Warm medieval lute & brass motifs' },
  { id: 'woodblock', name: 'Soft Woodblock', description: 'Ultra-quiet minimal taps for relaxed AFK' },
  { id: 'arcane', name: 'Arcane Synth', description: 'Ethereal dark-fantasy harmonic fifths' },
];

const AUTO_CYCLE_INTERVAL_MS = 180_000; // Rotate track every 3 minutes in Auto-Cycle mode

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
  private trackId: MusicTrackId = 'hearth';
  private playMode: MusicPlayMode = 'auto_cycle';
  private soundPack: NotificationSoundPack = 'kalimba';

  private chordTimer: ReturnType<typeof setInterval> | null = null;
  private harpTimer: ReturnType<typeof setInterval> | null = null;
  private drumTimer: ReturnType<typeof setInterval> | null = null;
  private cycleTimer: ReturnType<typeof setInterval> | null = null;
  private pendingTimeouts: Set<ReturnType<typeof setTimeout>> = new Set();
  private activePadVoices: Array<{ osc: OscillatorNode; gain: GainNode }> = [];
  private onTrackChange?: (trackId: MusicTrackId) => void;
  private chordIndex = 0;
  private unlocked = false;
  private lastPlayedAt: Partial<Record<SfxKind, number>> = {};

  resetSfxCooldowns(): void {
    this.lastPlayedAt = {};
  }

  setTrackChangeListener(cb: ((trackId: MusicTrackId) => void) | undefined): void {
    this.onTrackChange = cb;
  }

  private notifyTrackChange(trackId: MusicTrackId): void {
    this.onTrackChange?.(trackId);
  }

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

  getTrackId(): MusicTrackId {
    return this.trackId;
  }

  getPlayMode(): MusicPlayMode {
    return this.playMode;
  }

  getSoundPack(): NotificationSoundPack {
    return this.soundPack;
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
    musicTrackId?: MusicTrackId,
    musicPlayMode?: MusicPlayMode,
    notificationSoundPack?: NotificationSoundPack,
  ): void {
    this.soundEnabled = soundEnabled;
    this.soundVolume = Math.max(0, Math.min(1, soundVolume));
    if (musicEnabled !== undefined) this.musicEnabled = musicEnabled;
    if (musicVolume !== undefined) this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    if (muteWhenMinimized !== undefined) this.muteWhenMinimized = muteWhenMinimized;
    if (notificationSoundPack) this.soundPack = notificationSoundPack;
    const prevTrack = this.trackId;
    const prevMode = this.playMode;
    if (musicTrackId && MUSIC_TRACKS_BY_ID[musicTrackId]) this.trackId = musicTrackId;
    if (musicPlayMode) this.playMode = musicPlayMode;

    this.applyGains();

    if (this.musicEnabled && this.unlocked) {
      if (prevTrack !== this.trackId || prevMode !== this.playMode) {
        this.restartMusicLoops();
      } else {
        this.startMusicLoops();
      }
    } else if (!this.musicEnabled) {
      this.stopMusic();
    }
  }

  setMusicMood(mood: MusicMood): void {
    this.mood = mood;
  }

  setMusicTrack(trackId: MusicTrackId): void {
    if (!MUSIC_TRACKS_BY_ID[trackId] || this.trackId === trackId) return;
    this.trackId = trackId;
    this.chordIndex = 0;
    if (this.musicEnabled && this.unlocked) {
      this.restartMusicLoops();
    }
  }

  setMusicPlayMode(mode: MusicPlayMode): void {
    if (this.playMode === mode) return;
    this.playMode = mode;
    if (this.musicEnabled && this.unlocked) {
      this.restartMusicLoops();
    }
  }

  nextMusicTrack(): MusicTrackId {
    if (this.playMode === 'shuffle' && MUSIC_TRACKS.length > 1) {
      const candidates = MUSIC_TRACKS.filter((t) => t.id !== this.trackId);
      const next = candidates[Math.floor(Math.random() * candidates.length)].id;
      this.trackId = next;
      this.chordIndex = 0;
      if (this.musicEnabled && this.unlocked) {
        this.restartMusicLoops();
      }
      return next;
    }
    const idx = MUSIC_TRACKS.findIndex((t) => t.id === this.trackId);
    const next = MUSIC_TRACKS[(idx + 1) % MUSIC_TRACKS.length].id;
    this.trackId = next;
    this.chordIndex = 0;
    if (this.musicEnabled && this.unlocked) {
      this.restartMusicLoops();
    }
    return next;
  }

  setNotificationSoundPack(pack: NotificationSoundPack): void {
    this.soundPack = pack;
  }

  previewNotificationSound(kind: 'levelup' | 'loot' | 'chest' = 'levelup'): void {
    this.unlockAudio();
    this.play(kind, { force: true });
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

      const masterWarm = ctx.createBiquadFilter();
      masterWarm.type = 'lowpass';
      masterWarm.frequency.value = 2850;
      masterWarm.Q.value = 0.45;
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 12;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.12;
      masterWarm.connect(limiter);
      limiter.connect(ctx.destination);

      const echoIn = ctx.createGain();
      echoIn.gain.value = 0.22;
      const delayL = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.29;
      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1650;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.16;
      echoIn.connect(delayL);
      delayL.connect(echoFilter);
      echoFilter.connect(feedback);
      feedback.connect(delayL);
      echoFilter.connect(masterWarm);
      this.echoInput = echoIn;

      const mutedByHide = this.muteWhenMinimized && this.windowHidden;
      const sfxBus = ctx.createGain();
      sfxBus.gain.value = this.soundEnabled && !mutedByHide ? this.soundVolume : 0;
      sfxBus.connect(masterWarm);
      sfxBus.connect(echoIn);
      this.sfxBus = sfxBus;

      const musicBus = ctx.createGain();
      musicBus.gain.value = this.musicEnabled && !mutedByHide ? this.musicVolume * 0.62 : 0;
      musicBus.connect(masterWarm);
      musicBus.connect(echoIn);
      this.musicBus = musicBus;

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

  private restartMusicLoops(): void {
    this.stopMusic();
    if (this.musicEnabled && this.unlocked) {
      this.startMusicLoops();
    }
  }

  private startMusicLoops(): void {
    if (!this.ctx || !this.musicBus || this.chordTimer) return;
    const track = MUSIC_TRACKS_BY_ID[this.trackId] ?? MUSIC_TRACKS[0];

    this.playPadChord(track.chords[this.chordIndex % track.chords.length], track);
    this.chordIndex = (this.chordIndex + 1) % track.chords.length;

    this.chordTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const tr = MUSIC_TRACKS_BY_ID[this.trackId] ?? MUSIC_TRACKS[0];
      this.playPadChord(tr.chords[this.chordIndex % tr.chords.length], tr);
      this.chordIndex = (this.chordIndex + 1) % tr.chords.length;
    }, track.chordIntervalMs);

    this.harpTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const tr = MUSIC_TRACKS_BY_ID[this.trackId] ?? MUSIC_TRACKS[0];
      const pool = tr.chords[(this.chordIndex + tr.chords.length - 1) % tr.chords.length];
      const schedule = (fn: () => void, ms: number) => {
        const tid = setTimeout(() => {
          this.pendingTimeouts.delete(tid);
          if (this.musicEnabled && this.ctx && this.ctx.state === 'running') fn();
        }, ms);
        this.pendingTimeouts.add(tid);
      };

      if (tr.pattern === 'waltz') {
        // 3/4 strum: root bass -> middle -> high harmonic
        const beat = Math.floor(tr.melodyIntervalMs / 3);
        this.playLeadNote(pool[0], 0.085, 1.4, tr);
        schedule(() => this.playLeadNote(pool[1] * 2, 0.06, 1.0, tr), beat);
        schedule(() => this.playLeadNote(pool[2 % pool.length] * 2, 0.065, 1.1, tr), beat * 2);
      } else if (tr.pattern === 'arpeggio') {
        // Flowing 4-note ascending harp cascade
        const step = Math.floor(tr.melodyIntervalMs / 4.2);
        const dir = Math.random() < 0.72 ? pool : [...pool].reverse();
        dir.forEach((f, i) => {
          schedule(() => this.playLeadNote(f * (i === 3 && tr.shimmer ? 2 : 1.5), 0.062, 1.9, tr), i * step);
        });
      } else if (tr.pattern === 'ostinato') {
        // Driving rhythmic bass/lead pulse
        const step = Math.floor(tr.melodyIntervalMs / 4);
        const root = pool[0] * 2;
        const fifth = (pool[1] ?? root * 1.5);
        this.playLeadNote(root, 0.095, 0.72, tr);
        schedule(() => this.playLeadNote(fifth, 0.07, 0.65, tr), step);
        schedule(() => this.playLeadNote(root * 1.189, 0.08, 0.7, tr), step * 2);
        schedule(() => this.playLeadNote(tr.scale[3 + Math.floor(Math.random() * Math.max(1, tr.scale.length - 4))], 0.075, 0.9, tr), step * 3);
      } else if (tr.pattern === 'stealth') {
        // Crisp short-decay pizzicato plucks
        if (Math.random() < 0.2) return;
        const f1 = pool[Math.floor(Math.random() * pool.length)] * 2;
        const f2 = tr.scale[2 + Math.floor(Math.random() * Math.max(1, tr.scale.length - 4))];
        this.playLeadNote(f1, 0.078, 0.42, tr);
        schedule(() => this.playLeadNote(f2 * 1.5, 0.055, 0.36, tr), Math.floor(tr.melodyIntervalMs * 0.45));
      } else if (tr.pattern === 'march') {
        // Regal fifths brass-like swell
        this.playLeadNote(pool[0], 0.09, 1.7, tr);
        schedule(() => this.playLeadNote(pool[1] ?? pool[0] * 1.5, 0.075, 1.5, tr), Math.floor(tr.melodyIntervalMs * 0.5));
      } else {
        // Ambient lyrical phrases
        if (Math.random() < 0.26) return;
        const base = Math.random() < 0.68
          ? pool[Math.floor(Math.random() * pool.length)]
          : tr.scale[3 + Math.floor(Math.random() * Math.max(1, tr.scale.length - 4))];
        const octave = Math.random() < 0.35 ? 2 : 1;
        this.playLeadNote(base * octave, this.mood === 'boss' ? 0.11 : 0.085, 2.5, tr);
        if (Math.random() < 0.3) {
          const nextFreq = tr.scale[4 + Math.floor(Math.random() * Math.max(1, tr.scale.length - 5))];
          schedule(() => this.playLeadNote(nextFreq, 0.065, 2.1, tr), 460);
        }
      }
    }, track.melodyIntervalMs);

    this.drumTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const tr = MUSIC_TRACKS_BY_ID[this.trackId] ?? MUSIC_TRACKS[0];
      const alwaysPerc = tr.pattern === 'ostinato' || tr.pattern === 'march' || tr.pattern === 'stealth' || tr.id === 'forge' || tr.id === 'throne';
      if (this.mood === 'explore' && !alwaysPerc) return;
      const peak = this.mood === 'boss' ? tr.drumPeak * 1.45 : tr.drumPeak;
      this.playSoftFrameDrum(peak, tr.drumFreqHz);
      if (this.mood === 'boss' || tr.pattern === 'ostinato') {
        const tid = setTimeout(() => {
          this.pendingTimeouts.delete(tid);
          if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
          this.playSoftFrameDrum(peak * 0.55, tr.drumFreqHz * 1.08);
        }, tr.pattern === 'ostinato' ? 360 : 460);
        this.pendingTimeouts.add(tid);
      }
    }, track.pattern === 'ostinato' ? 1450 : 2000);

    if (this.playMode === 'auto_cycle' || this.playMode === 'shuffle') {
      this.cycleTimer = setInterval(() => {
        if (!this.musicEnabled || (this.playMode !== 'auto_cycle' && this.playMode !== 'shuffle')) return;
        const nextId = this.nextMusicTrack();
        this.notifyTrackChange(nextId);
      }, AUTO_CYCLE_INTERVAL_MS);
    }
  }

  stopMusic(): void {
    if (this.chordTimer) { clearInterval(this.chordTimer); this.chordTimer = null; }
    if (this.harpTimer) { clearInterval(this.harpTimer); this.harpTimer = null; }
    if (this.drumTimer) { clearInterval(this.drumTimer); this.drumTimer = null; }
    if (this.cycleTimer) { clearInterval(this.cycleTimer); this.cycleTimer = null; }
    for (const tid of this.pendingTimeouts) clearTimeout(tid);
    this.pendingTimeouts.clear();
    if (this.ctx && this.activePadVoices.length > 0) {
      const now = this.ctx.currentTime;
      for (const v of this.activePadVoices) {
        try {
          v.gain.gain.cancelScheduledValues(now);
          v.gain.gain.setValueAtTime(Math.max(0.0001, v.gain.gain.value), now);
          v.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          v.osc.stop(now + 0.16);
        } catch {
          // voice already stopped
        }
      }
    }
    this.activePadVoices = [];
  }

  dispose(): void {
    this.stopMusic();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.sfxBus = null;
      this.musicBus = null;
      this.echoInput = null;
    }
  }

  private playPadChord(freqs: number[], track: MusicTrackDef): void {
    const ctx = this.ctx;
    const out = this.musicBus;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const durSec = track.chordIntervalMs / 1000 + 0.4;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.mood === 'boss' ? Math.max(track.padCutoffHz, 760) : track.padCutoffHz, now);
    filter.Q.value = 0.4;
    filter.connect(out);

    for (const f of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.003), now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.058, now + 2.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + durSec + 0.2);
      this.activePadVoices.push({ osc, gain });
      osc.onended = () => {
        this.activePadVoices = this.activePadVoices.filter((v) => v.osc !== osc);
      };
    }

    const bass = ctx.createOscillator();
    const bGain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(freqs[0] * 0.5, now);
    bGain.gain.setValueAtTime(0.0001, now);
    bGain.gain.linearRampToValueAtTime(this.mood === 'boss' ? 0.11 : 0.072, now + 2.1);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    bass.connect(bGain);
    bGain.connect(out);
    bass.start(now);
    bass.stop(now + durSec + 0.2);
    this.activePadVoices.push({ osc: bass, gain: bGain });
    bass.onended = () => {
      this.activePadVoices = this.activePadVoices.filter((v) => v.osc !== bass);
    };
  }

  private playLeadNote(freq: number, peak: number, dur: number, track: MusicTrackDef): void {
    const ctx = this.ctx;
    const out = this.musicBus;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(1200, track.padCutoffHz * 2.6), now);
    filter.frequency.exponentialRampToValueAtTime(480, now + dur);
    filter.connect(out);

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = track.leadType;
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const oGain = ctx.createGain();
    oGain.gain.value = track.leadOvertone;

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

  private playSoftFrameDrum(peak: number, baseHz: number): void {
    const ctx = this.ctx;
    const out = this.musicBus;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(32, baseHz * 0.54), now + 0.28);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  private playPackNote(ctx: AudioContext, start: number, freq: number, peak: number, dur: number): void {
    if (!this.sfxBus) return;
    switch (this.soundPack) {
      case 'crystal': {
        this.voice(ctx, start, freq * 1.5, peak * 0.8, dur * 1.15, 'sine', 0.28, 3200, 3);
        break;
      }
      case 'tavern': {
        this.voice(ctx, start, freq, peak * 0.9, dur * 0.95, 'triangle', 0.16, 1750, 1.5);
        break;
      }
      case 'woodblock': {
        this.voice(ctx, start, Math.min(520, freq * 0.72), peak * 0.55, Math.min(0.16, dur * 0.4), 'sine', 0.04, 880, 1.0);
        break;
      }
      case 'arcane': {
        this.voice(ctx, start, freq * 0.75, peak * 0.85, dur * 1.35, 'triangle', 0.22, 1650, 1.5);
        break;
      }
      default: {
        // Warm Kalimba
        this.voice(ctx, start, freq, peak, dur, 'sine', 0.14, 2000, 2);
        break;
      }
    }
  }

  play(kind: SfxKind, opts?: { force?: boolean; nowMs?: number }): boolean {
    if (!this.soundEnabled || (this.muteWhenMinimized && this.windowHidden)) return false;
    const nowMs = opts?.nowMs ?? Date.now();
    if (!opts?.force) {
      const cd = SFX_COOLDOWN_MS[kind] ?? 0;
      const last = this.lastPlayedAt[kind];
      if (last !== undefined && nowMs - last < cd) return false;
    }
    this.lastPlayedAt[kind] = nowMs;
    const ctx = this.ensureGraph();
    if (!ctx || !this.sfxBus) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    switch (kind) {
      case 'hit':
        this.softTone(ctx, now, 118, 56, 0.12, 'sine', 0.19);
        this.softNoise(ctx, now, 680, 0.055, 0.09);
        break;
      case 'hit_melee':
        this.softTone(ctx, now, 138, 54, 0.11, 'triangle', 0.18);
        this.softNoise(ctx, now, 1450, 0.055, 0.11);
        this.softTone(ctx, now, 880, 420, 0.06, 'sine', 0.06);
        break;
      case 'hit_ranged':
        this.softTone(ctx, now, 310, 175, 0.09, 'triangle', 0.14);
        this.softNoise(ctx, now + 0.01, 2200, 0.045, 0.10);
        break;
      case 'hit_magic':
        this.voice(ctx, now, 523.25, 0.10, 0.22, 'sine', 0.22, 2400, 1.5);
        this.softTone(ctx, now + 0.02, 784, 587.33, 0.18, 'triangle', 0.07);
        break;
      case 'guard_clang':
        this.voice(ctx, now, 622.25, 0.15, 0.34, 'triangle', 0.28, 2800, 2.38);
        this.softTone(ctx, now, 180, 92, 0.12, 'sine', 0.16);
        break;
      case 'bloodlust_roar':
        this.softTone(ctx, now, 98.0, 146.83, 0.48, 'triangle', 0.22);
        this.voice(ctx, now + 0.04, 220.0, 0.13, 0.55, 'triangle', 0.22, 1650, 1.5);
        this.softNoise(ctx, now, 720, 0.32, 0.11);
        break;
      case 'rare_drop':
        this.softTone(ctx, now, 196.0, 196.0, 1.15, 'sine', 0.13);
        [392.0, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.068, f, 0.14, 0.72);
        });
        break;
      case 'crit':
        this.softTone(ctx, now, 146.83, 68, 0.16, 'sine', 0.18);
        this.playPackNote(ctx, now + 0.01, 293.66, 0.14, 0.42);
        this.playPackNote(ctx, now + 0.045, 440.0, 0.13, 0.48);
        this.playPackNote(ctx, now + 0.08, 659.25, 0.09, 0.56);
        break;
      case 'heal':
        [349.23, 440.0, 523.25, 659.25].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.07, f, 0.11, 0.52);
        });
        break;
      case 'loot':
        this.playPackNote(ctx, now, 440.0, 0.13, 0.34);
        this.playPackNote(ctx, now + 0.08, 587.33, 0.11, 0.42);
        break;
      case 'chest':
        [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.075, f, 0.13, 0.65);
        });
        break;
      case 'levelup':
        if (this.soundPack !== 'woodblock') {
          this.softTone(ctx, now, 146.83, 146.83, 1.1, 'sine', 0.12);
        }
        [293.66, 369.99, 440.0, 587.33, 659.25].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.09, f, 0.15, 0.85);
        });
        break;
      case 'pet':
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.085, f, 0.11, 0.65);
        });
        break;
      case 'death':
        this.softTone(ctx, now, 146.83, 146.83, 0.9, 'sine', 0.15);
        this.softTone(ctx, now + 0.08, 220.0, 196.0, 0.95, 'sine', 0.1);
        break;
      case 'rebirth':
        this.softTone(ctx, now, 146.83, 146.83, 1.9, 'sine', 0.15);
        [220.0, 293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.11, f, 0.14, 1.2);
        });
        break;
      case 'pinnacle':
        this.softTone(ctx, now, 146.83, 146.83, 2.2, 'sine', 0.16);
        this.softTone(ctx, now + 0.08, 220.0, 220.0, 1.9, 'triangle', 0.08);
        [293.66, 369.99, 440.0, 554.37, 659.25, 880.0].forEach((f, i) => {
          this.playPackNote(ctx, now + i * 0.09, f, 0.15, 1.35);
        });
        break;
      case 'boss_phase2':
        this.softTone(ctx, now, 146.8, 65.4, 0.55, 'triangle', 0.24);
        this.softNoise(ctx, now, 340, 0.36, 0.14);
        this.voice(ctx, now + 0.02, 146.8, 0.11, 0.62, 'triangle', 0.22, 1150, 1.5);
        this.voice(ctx, now + 0.08, 220.0, 0.1, 0.62, 'triangle', 0.2, 1150, 1.5);
        this.voice(ctx, now + 0.14, 311.1, 0.1, 0.62, 'triangle', 0.2, 1150, 1.5);
        break;
      default:
        this.softTone(ctx, now, 255, 225, 0.048, 'sine', 0.065);
        this.softNoise(ctx, now, 520, 0.025, 0.055);
    }
    return true;
  }

  private voice(
    ctx: AudioContext,
    start: number,
    freq: number,
    peak: number,
    dur: number,
    type: OscillatorType,
    overtoneGain: number,
    filterMaxHz: number,
    overtoneMult: number,
  ): void {
    if (!this.sfxBus) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(filterMaxHz, freq * 3.2), start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.1), start + dur);

    const osc = ctx.createOscillator();
    const over = ctx.createOscillator();
    const gain = ctx.createGain();
    const oGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    over.type = 'sine';
    over.frequency.setValueAtTime(freq * overtoneMult, start);
    oGain.gain.value = overtoneGain;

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

const hotMeta = (import.meta as ImportMeta & { hot?: { dispose: (cb: () => void) => void } }).hot;
if (hotMeta) {
  hotMeta.dispose(() => soundEngine.dispose());
}
