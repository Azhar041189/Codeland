import { getWorldById } from '../data/worlds';
import { LanguageCode, WorldId } from '../types/game';

class CodelandAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private currentWorld: WorldId = 'color_forest';
  private stepIdx = 0;

  public soundEnabled = true;
  public musicEnabled = true;
  public voiceEnabled = true;
  public volume = 0.65;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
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
    this.ensureContext();
  }

  public updateSettings(opts: {
    soundEnabled: boolean;
    musicEnabled: boolean;
    voiceEnabled: boolean;
    volume: number;
  }) {
    this.soundEnabled = opts.soundEnabled;
    this.musicEnabled = opts.musicEnabled;
    this.voiceEnabled = opts.voiceEnabled;
    this.volume = opts.volume;
    if (!this.musicEnabled) {
      this.stopMusic();
    } else if (!this.musicTimer) {
      this.startMusic(this.currentWorld);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.16,
    delay = 0,
    slideTo?: number
  ) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    const peak = Math.max(0.001, gainLevel * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playBlockPop() {
    this.playTone(520, 0.1, 'triangle', 0.2, 0, 740);
  }

  public playBlockRemove() {
    this.playTone(420, 0.1, 'sine', 0.15, 0, 260);
  }

  public playButtonClick() {
    this.playTone(620, 0.07, 'sine', 0.16, 0, 720);
  }

  public playStep() {
    this.playTone(300, 0.09, 'triangle', 0.16, 0, 380);
  }

  public playTurn() {
    this.playTone(440, 0.1, 'sine', 0.14, 0, 560);
  }

  public playJump() {
    this.playTone(320, 0.22, 'sine', 0.22, 0, 760);
    this.playTone(480, 0.16, 'triangle', 0.12, 0.06, 880);
  }

  public playCollect() {
    this.playTone(587.33, 0.13, 'triangle', 0.2, 0);
    this.playTone(783.99, 0.15, 'triangle', 0.22, 0.08);
    this.playTone(1046.5, 0.24, 'sine', 0.24, 0.16);
  }

  public playScan(passed: boolean) {
    if (passed) {
      this.playTone(660, 0.11, 'sine', 0.18, 0);
      this.playTone(880, 0.14, 'sine', 0.2, 0.09);
    } else {
      this.playTone(520, 0.11, 'triangle', 0.15, 0);
      this.playTone(420, 0.14, 'triangle', 0.15, 0.09);
    }
  }

  public playBump() {
    // Gentle friendly comedic boop (never harsh!)
    this.playTone(230, 0.12, 'triangle', 0.18, 0, 175);
    this.playTone(195, 0.14, 'sine', 0.14, 0.1, 150);
  }

  public playMusicBlock() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'triangle', 0.22, idx * 0.09);
    });
  }

  public playDance() {
    const groove = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 1046.5];
    groove.forEach((n, idx) => {
      this.playTone(n, 0.14, idx % 2 === 0 ? 'triangle' : 'sine', 0.2, idx * 0.085);
    });
  }

  public playVictory() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((n, idx) => {
      this.playTone(n, 0.34, 'triangle', 0.24, idx * 0.1);
    });
  }

  public startMusic(worldId: WorldId) {
    this.currentWorld = worldId;
    if (!this.musicEnabled) return;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }

    const world = getWorldById(worldId);
    const scale = world.musicScale;
    const pattern = [0, 2, 4, 2, 3, 5, 4, 1, 0, 4, 2, 3, 5, 4, 2, 0];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const noteFreq = scale[pattern[this.stepIdx % pattern.length] % scale.length];
      this.stepIdx = (this.stepIdx + 1) % pattern.length;

      // Soft wooden marimba-like note
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);
      const level = Math.max(0.001, 0.042 * this.volume);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.6);
    }, 620);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public speak(text: string, lang: LanguageCode) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'hi' ? 'hi-IN' : 'en-US';
      utter.rate = lang === 'hi' ? 0.92 : 0.96;
      utter.pitch = 1.12; // Warm, friendly storybook tone
      utter.volume = Math.min(1, Math.max(0.2, this.volume));

      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = lang === 'hi' ? 'hi' : 'en';
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix) && /google|natural|samantha|female|heera|lekha/i.test(v.name)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
      if (preferred) {
        utter.voice = preferred;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore browser TTS restrictions
    }
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const audioEngine = new CodelandAudioEngine();
