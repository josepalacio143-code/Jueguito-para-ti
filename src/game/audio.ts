/**
 * Procedural Web Audio synthesizer for joyful platformer sound effects
 * and an upbeat classic-platformer-style background music loop.
 * Zero external audio files required.
 */
export type MusicTrack = 'none' | 'title' | 'normal' | 'boss';

const NOTE_FREQ: Record<string, number> = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, Gs2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

interface TrackPattern {
  bpm: number;
  lead: (string | null)[];
  bass: (string | null)[];
  arp: (string | null)[];
  kick: number[];
  hat: number[];
  leadWave: OscillatorType;
  leadCut: number;
  leadVol: number;
  bassVol: number;
  arpVol: number;
}

// 64-step (4-bar, 16th-note) sunny bouncy platformer anthem!
const TRACK_NORMAL: TrackPattern = {
  bpm: 146,
  leadWave: 'square',
  leadCut: 2400,
  leadVol: 0.055,
  bassVol: 0.11,
  arpVol: 0.032,
  lead: [
    // Bar 1 (C major bounce)
    'E5', null, 'E5', null, null, 'E5', null, 'C5',
    'E5', null, null, null, 'G5', null, null, null,
    // Bar 2 (G -> C playful hop)
    'G4', null, null, null, 'C5', null, null, 'G4',
    null, null, 'E4', null, null, 'A4', null, 'B4',
    // Bar 3 (F -> Dm -> G climb)
    'Bb4', 'A4', null, 'G4', 'E5', null, 'G5', null,
    'A5', null, 'F5', 'G5', null, 'E5', null, 'C5',
    // Bar 4 (turnaround tag)
    'D5', null, 'B4', null, null, 'C5', 'D5', 'E5',
    'G5', null, 'F5', 'E5', 'D5', null, null, null,
  ],
  bass: [
    'C3', null, 'G3', null, 'C3', null, 'G3', null,
    'C3', null, 'G3', null, 'E3', null, 'G3', null,
    'G2', null, 'D3', null, 'C3', null, 'G3', null,
    'E2', null, 'B2', null, 'A2', null, 'E3', null,
    'F2', null, 'C3', null, 'G2', null, 'D3', null,
    'A2', null, 'E3', null, 'F2', null, 'C3', null,
    'G2', null, 'D3', null, 'C3', null, 'G3', null,
    'G2', null, 'B2', null, 'D3', null, 'G3', null,
  ],
  arp: [
    null, 'E4', null, 'G4', null, 'E4', null, 'G4',
    null, 'E4', null, 'G4', null, 'G4', null, 'B4',
    null, 'D4', null, 'F4', null, 'E4', null, 'G4',
    null, 'E4', null, 'G4', null, 'C4', null, 'E4',
    null, 'A4', null, 'C5', null, 'G4', null, 'B4',
    null, 'C5', null, 'E5', null, 'A4', null, 'C5',
    null, 'G4', null, 'B4', null, 'E4', null, 'G4',
    null, 'F4', null, 'B4', null, 'D4', null, 'G4',
  ],
  kick: [
    1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0,
    1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0,
    1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0,
    1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0,
  ],
  hat: [
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1,
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0,
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1,
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0,
  ],
};

// Fast driving royal boss loop (A minor heroic chiptune bounce!)
const TRACK_BOSS: TrackPattern = {
  bpm: 162,
  leadWave: 'square',
  leadCut: 2600,
  leadVol: 0.052,
  bassVol: 0.12,
  arpVol: 0.036,
  lead: [
    'A4', null, 'A4', 'C5', 'E5', null, 'D5', 'C5',
    'B4', null, 'G4', null, 'E4', null, null, null,
    'F4', null, 'A4', 'C5', 'F5', null, 'E5', 'D5',
    'E5', null, 'B4', 'Gs4', 'E4', null, null, null,
    'A4', 'B4', 'C5', 'E5', 'A5', null, 'G5', 'F5',
    'E5', null, 'C5', null, 'D5', null, 'B4', null,
    'C5', null, 'A4', 'B4', 'C5', 'D5', 'E5', 'F5',
    'E5', null, 'Gs4', 'B4', 'E5', null, null, null,
  ],
  bass: [
    'A2', 'A2', 'E3', 'A2', 'A2', 'A2', 'E3', 'A2',
    'G2', 'G2', 'D3', 'G2', 'E2', 'E2', 'B2', 'E2',
    'F2', 'F2', 'C3', 'F2', 'F2', 'F2', 'C3', 'F2',
    'E2', 'E2', 'B2', 'E2', 'E2', 'Gs2', 'B2', 'E3',
    'A2', 'A2', 'E3', 'A2', 'A2', 'A2', 'E3', 'A2',
    'C3', 'C3', 'G3', 'C3', 'D3', 'D3', 'G2', 'G2',
    'F2', 'F2', 'C3', 'F2', 'D2', 'D2', 'A2', 'D2',
    'E2', 'E2', 'B2', 'E2', 'E2', 'E2', 'Gs2', 'B2',
  ],
  arp: [
    null, 'E4', null, 'A4', null, 'E4', null, 'A4',
    null, 'D4', null, 'G4', null, 'B3', null, 'E4',
    null, 'C4', null, 'F4', null, 'C4', null, 'F4',
    null, 'B3', null, 'E4', null, 'Gs3', null, 'E4',
    null, 'E4', null, 'A4', null, 'E4', null, 'A4',
    null, 'E4', null, 'G4', null, 'F4', null, 'B4',
    null, 'C4', null, 'F4', null, 'D4', null, 'F4',
    null, 'B3', null, 'E4', null, 'B3', null, 'Gs4',
  ],
  kick: [
    1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0,
    1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0,
    1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0,
    1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0,
  ],
  hat: [
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0,
    1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1,
  ],
};

// Light breezy upbeat theme for the title screen!
const TRACK_TITLE: TrackPattern = {
  bpm: 126,
  leadWave: 'triangle',
  leadCut: 2200,
  leadVol: 0.08,
  bassVol: 0.095,
  arpVol: 0.03,
  lead: [
    'C5', null, 'E5', null, 'G5', null, null, 'E5',
    'F5', null, 'A5', null, 'G5', null, null, null,
    'E5', null, 'C5', null, 'D5', null, 'B4', null,
    'C5', null, null, null, null, null, null, null,
  ],
  bass: [
    'C3', null, 'G3', null, 'C3', null, 'G3', null,
    'F2', null, 'C3', null, 'G2', null, 'D3', null,
    'C3', null, 'G3', null, 'G2', null, 'D3', null,
    'C3', null, 'E3', null, 'G3', null, 'C3', null,
  ],
  arp: [
    null, 'E4', null, 'G4', null, 'C5', null, 'G4',
    null, 'A4', null, 'C5', null, 'G4', null, 'B4',
    null, 'E4', null, 'G4', null, 'F4', null, 'B4',
    null, 'E4', null, 'G4', null, 'C5', null, null,
  ],
  kick: [
    1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0,
  ],
  hat: [
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0,
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0,
  ],
};

export class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicMuted = false;
  private musicGain: GainNode | null = null;
  private musicTrack: MusicTrack = 'none';
  private musicPaused = false;
  private musicStep = 0;
  private musicNextTime = 0;
  private musicTimer: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  constructor(initialMuted = false, initialMusicMuted = false) {
    this.muted = initialMuted;
    this.musicMuted = initialMusicMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    this.syncMusicGain();
    if (!muted && this.musicTrack !== 'none' && !this.musicPaused) {
      this.startMusicScheduler();
    }
  }

  public setMusicTrack(track: MusicTrack): void {
    if (this.musicTrack === track) return;
    this.musicTrack = track;
    this.musicStep = 0;
    if (this.ctx) {
      this.musicNextTime = this.ctx.currentTime + 0.05;
    }
    this.syncMusicGain();
    if (track === 'none') {
      this.stopMusicScheduler();
    } else if (!this.musicMuted && !this.musicPaused) {
      this.startMusicScheduler();
    }
  }

  public setMusicPaused(paused: boolean): void {
    this.musicPaused = paused;
    this.syncMusicGain();
    if (paused) {
      this.stopMusicScheduler();
    } else if (this.musicTrack !== 'none' && !this.musicMuted) {
      if (this.ctx) {
        this.musicNextTime = this.ctx.currentTime + 0.06;
      }
      this.startMusicScheduler();
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0;
        this.musicGain.connect(this.ctx.destination);
        this.buildNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.syncMusicGain();
    if (this.musicTrack !== 'none' && !this.musicMuted && !this.musicPaused) {
      this.startMusicScheduler();
    }
  }

  public dispose(): void {
    this.stopMusicScheduler();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.musicGain = null;
      this.noiseBuffer = null;
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.08);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  private syncMusicGain(): void {
    if (!this.ctx || !this.musicGain) return;
    const active = !this.musicMuted && !this.musicPaused && this.musicTrack !== 'none';
    const target = active ? (this.musicTrack === 'title' ? 0.55 : 0.72) : 0;
    const now = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(target, now, active ? 0.05 : 0.04);
  }

  private startMusicScheduler(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    if (this.ctx) {
      this.musicNextTime = Math.max(this.musicNextTime, this.ctx.currentTime + 0.05);
    }
    this.musicTimer = window.setInterval(() => {
      this.scheduleMusicLookahead();
    }, 35);
  }

  private stopMusicScheduler(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private getPattern(): TrackPattern | null {
    if (this.musicTrack === 'normal') return TRACK_NORMAL;
    if (this.musicTrack === 'boss') return TRACK_BOSS;
    if (this.musicTrack === 'title') return TRACK_TITLE;
    return null;
  }

  private scheduleMusicLookahead(): void {
    if (this.musicMuted || this.musicPaused || this.musicTrack === 'none') return;
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus || ctx.state !== 'running') return;
    const pat = this.getPattern();
    if (!pat) return;

    const stepDur = 60 / pat.bpm / 4; // 16th note duration
    const lookahead = 0.14;
    if (this.musicNextTime < ctx.currentTime - 0.15) {
      this.musicNextTime = ctx.currentTime + 0.04;
    }

    while (this.musicNextTime < ctx.currentTime + lookahead) {
      this.playMusicStep(ctx, bus, pat, this.musicStep, this.musicNextTime, stepDur);
      this.musicStep = (this.musicStep + 1) % pat.lead.length;
      this.musicNextTime += stepDur;
    }
  }

  private playMusicStep(
    ctx: AudioContext,
    bus: GainNode,
    pat: TrackPattern,
    step: number,
    time: number,
    stepDur: number
  ): void {
    const leadNote = pat.lead[step];
    if (leadNote && NOTE_FREQ[leadNote]) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = pat.leadWave;
      osc.frequency.setValueAtTime(NOTE_FREQ[leadNote], time);
      filter.type = 'lowpass';
      filter.frequency.value = pat.leadCut;
      const dur = stepDur * 1.65;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(pat.leadVol, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    const bassNote = pat.bass[step];
    if (bassNote && NOTE_FREQ[bassNote]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(NOTE_FREQ[bassNote], time);
      const dur = stepDur * 1.45;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(pat.bassVol, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    const arpNote = pat.arp[step];
    if (arpNote && NOTE_FREQ[arpNote]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(NOTE_FREQ[arpNote], time);
      const dur = stepDur * 0.95;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(pat.arpVol, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }

    if (pat.kick[step]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, time);
      osc.frequency.exponentialRampToValueAtTime(48, time + 0.09);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.11, time + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(time);
      osc.stop(time + 0.12);
    }

    if (pat.hat[step] && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 6200;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.028, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(time);
      src.stop(time + 0.045);
    }
  }

  private getReadyContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  public playJump(isDouble = false): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isDouble ? 'triangle' : 'sine';
    const startFreq = isDouble ? 360 : 220;
    const endFreq = isDouble ? 780 : 520;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playDash(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.12);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.12);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playCoin(combo = 1): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const step = Math.min(combo - 1, 8);
    const base = 740 * Math.pow(1.06, step);

    [base, base * 1.335].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playHeart(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playSpring(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.26);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.17, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playStomp(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    // Happy pop right after
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(480, now + 0.04);
    pop.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    popGain.gain.setValueAtTime(0.001, now + 0.04);
    popGain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    pop.connect(popGain);
    popGain.connect(ctx.destination);
    pop.start(now + 0.04);
    pop.stop(now + 0.17);
  }

  public playHurt(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.24);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playCheckpoint(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [587.33, 739.99, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playSwap(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  public playVictory(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.1, 0.2, 0.32, 0.46, 0.56];
    const durs = [0.2, 0.2, 0.22, 0.26, 0.18, 0.65];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      const t = now + times[idx];
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + durs[idx]);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + durs[idx] + 0.04);
    });
  }

  public playWolfAlert(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(112, now + 0.14);
    osc.frequency.linearRampToValueAtTime(165, now + 0.24);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.29);
  }

  public playCluck(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Playful gentle two-syllable "boc-boc!"
    [0, 0.085].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + offset;
      const base = idx === 0 ? 520 : 620;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.035);
      osc.frequency.exponentialRampToValueAtTime(base * 0.85, t + 0.07);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.078);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  public playBossSlam(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.34);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playBossRoar(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.42);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.42);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playFlagAppear(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public playPowerUp(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.05;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playShieldBreak(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [980, 740, 520].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.04;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.16);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playTripleJump(): void {
    const ctx = this.getReadyContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }
}
