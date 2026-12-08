import Phaser from 'phaser';
import { AUDIO_SETTINGS_KEY } from '@/config/game';

export type AudioCategory = 'music' | 'sfx';
export type AudioCue =
  | 'jump'
  | 'land'
  | 'dash'
  | 'coin'
  | 'spring'
  | 'enemy'
  | 'damage'
  | 'checkpoint'
  | 'fragment'
  | 'goal'
  | 'gameover'
  | 'ui';

export interface AudioSettings {
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
}

interface ActiveSound {
  scene: Phaser.Scene;
  sound: Phaser.Sound.BaseSound;
  category: AudioCategory;
}

interface SynthGraph {
  context: AudioContext;
  master: GainNode;
  music: GainNode;
  sfx: GainNode;
}

const DEFAULT_SETTINGS: AudioSettings = {
  master: 1,
  music: 0.48,
  sfx: 0.82,
  muted: false,
};

const CUES: Record<AudioCue, { notes: number[]; duration: number; wave?: OscillatorType; volume?: number }> = {
  jump: { notes: [440, 660], duration: 0.12, wave: 'square', volume: 0.055 },
  land: { notes: [150], duration: 0.09, wave: 'triangle', volume: 0.045 },
  dash: { notes: [240, 520], duration: 0.16, wave: 'sawtooth', volume: 0.05 },
  coin: { notes: [740, 990], duration: 0.16, wave: 'sine', volume: 0.07 },
  spring: { notes: [260, 390, 590], duration: 0.22, wave: 'triangle', volume: 0.06 },
  enemy: { notes: [520, 360], duration: 0.14, wave: 'square', volume: 0.05 },
  damage: { notes: [190, 110], duration: 0.2, wave: 'sawtooth', volume: 0.06 },
  checkpoint: { notes: [392, 523, 784], duration: 0.34, wave: 'sine', volume: 0.06 },
  fragment: { notes: [660, 880, 1175], duration: 0.3, wave: 'sine', volume: 0.07 },
  goal: { notes: [523, 659, 784, 1047], duration: 0.5, wave: 'triangle', volume: 0.07 },
  gameover: { notes: [392, 311, 233], duration: 0.48, wave: 'triangle', volume: 0.055 },
  ui: { notes: [560], duration: 0.055, wave: 'sine', volume: 0.025 },
};

function readSettings(): AudioSettings {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_SETTINGS };
    const raw = localStorage.getItem(AUDIO_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const value = JSON.parse(raw) as Partial<AudioSettings>;
    const volume = (candidate: unknown, fallback: number): number =>
      typeof candidate === 'number' && Number.isFinite(candidate)
        ? Phaser.Math.Clamp(candidate, 0, 1)
        : fallback;
    return {
      master: volume(value.master, DEFAULT_SETTINGS.master),
      music: volume(value.music, DEFAULT_SETTINGS.music),
      sfx: volume(value.sfx, DEFAULT_SETTINGS.sfx),
      muted: typeof value.muted === 'boolean' ? value.muted : DEFAULT_SETTINGS.muted,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/** Optional asset playback plus lightweight synthesized audio; no audio files are required. */
export class AudioManager {
  private settingsValue = readSettings();
  private activeSounds = new Set<ActiveSound>();
  private pendingKeys = new Set<string>();
  private failedKeys = new Set<string>();
  private synth?: SynthGraph;
  private musicScene?: Phaser.Scene;
  private musicEvent?: Phaser.Time.TimerEvent;
  private musicVoices: OscillatorNode[] = [];
  private musicStep = 0;

  get settings(): Readonly<AudioSettings> {
    return { ...this.settingsValue };
  }

  loadOptional(scene: Phaser.Scene, key: string, url: string): boolean {
    if (scene.cache.audio.exists(key) || this.pendingKeys.has(key) || this.failedKeys.has(key)) {
      return false;
    }

    const loader = scene.load;
    this.pendingKeys.add(key);
    const completeEvent = `filecomplete-audio-${key}`;
    const finish = (): void => {
      loader.off('loaderror', onError);
      this.pendingKeys.delete(key);
    };
    const onComplete = (): void => finish();
    const onError = (file: { key: string }): void => {
      if (file.key !== key) return;
      this.failedKeys.add(key);
      finish();
    };

    loader.once(completeEvent, onComplete);
    loader.on('loaderror', onError);
    try {
      loader.audio(key, url);
      return true;
    } catch {
      this.failedKeys.add(key);
      finish();
      return false;
    }
  }

  play(
    scene: Phaser.Scene,
    key: string,
    category: AudioCategory = 'sfx',
    config: Phaser.Types.Sound.SoundConfig = {},
  ): boolean {
    if (this.failedKeys.has(key) || !scene.cache.audio.exists(key)) return false;

    this.apply(scene);
    let cleanup: (() => void) | undefined;
    try {
      const sound = scene.sound.add(key, {
        ...config,
        volume: this.settingsValue[category],
      });
      const active: ActiveSound = { scene, sound, category };
      this.activeSounds.add(active);
      const remove = (): void => {
        this.activeSounds.delete(active);
        scene.events.off(Phaser.Scenes.Events.SHUTDOWN, remove);
        sound.off('complete', remove);
        sound.destroy();
      };
      cleanup = remove;
      sound.once('complete', remove);
      scene.events.once(Phaser.Scenes.Events.SHUTDOWN, remove);
      if (!sound.play()) {
        remove();
        return false;
      }
      return true;
    } catch {
      cleanup?.();
      return false;
    }
  }

  /** Play a short synthesized cue. Audio starts/resumes only after a user gesture. */
  playCue(_scene: Phaser.Scene, cue: AudioCue): boolean {
    if (this.settingsValue.muted || this.settingsValue.sfx <= 0) return false;
    const graph = this.ensureSynth();
    if (!graph) return false;
    void graph.context.resume().catch(() => undefined);

    const spec = CUES[cue];
    const now = graph.context.currentTime;
    const step = spec.duration / spec.notes.length;
    spec.notes.forEach((frequency, index) => {
      const start = now + index * step;
      const end = start + step * 0.94;
      const oscillator = graph.context.createOscillator();
      const envelope = graph.context.createGain();
      oscillator.type = spec.wave ?? 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * 0.82), end);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(spec.volume ?? 0.05, start + Math.min(0.018, step * 0.25));
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(envelope);
      envelope.connect(graph.sfx);
      oscillator.start(start);
      oscillator.stop(end + 0.01);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
    });
    return true;
  }

  /** A gentle, procedural archive synth score; no third-party audio assets needed. */
  startMusic(scene: Phaser.Scene, theme: string): void {
    if (this.musicScene === scene && this.musicEvent) return;
    this.stopMusic();
    const graph = this.ensureSynth();
    if (!graph) return;
    this.musicScene = scene;
    void graph.context.resume().catch(() => undefined);

    const root = theme === 'core' ? 110 : theme === 'voltage' ? 146.83 : theme === 'victory' ? 196 : 130.81;
    const padA = graph.context.createOscillator();
    const padB = graph.context.createOscillator();
    const padGain = graph.context.createGain();
    padA.type = 'sine';
    padB.type = 'triangle';
    padA.frequency.value = root;
    padB.frequency.value = root * 1.5;
    padGain.gain.value = 0.025;
    padA.connect(padGain);
    padB.connect(padGain);
    padGain.connect(graph.music);
    padA.start();
    padB.start();
    this.musicVoices.push(padA, padB);

    const scale = theme === 'core'
      ? [1, 1.1892, 1.3348, 1.4983, 1.3348, 1.1892]
      : theme === 'voltage'
        ? [1, 1.1225, 1.3348, 1.4983, 1.6818, 1.4983]
        : theme === 'victory'
          ? [1, 1.2599, 1.4983, 1.6818, 1.4983, 1.2599]
          : [1, 1.2599, 1.4983, 1.2599, 1.1225, 1.2599];
    this.musicStep = 0;
    this.musicEvent = scene.time.addEvent({
      delay: 520,
      loop: true,
      callback: () => {
        if (this.settingsValue.muted || this.settingsValue.music <= 0) return;
        const note = root * 2 * scale[this.musicStep % scale.length];
        this.musicStep += 1;
        this.playMusicNote(note, graph);
      },
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.musicScene === scene) this.stopMusic();
    });
    this.syncSynth();
  }

  stopMusic(): void {
    this.musicEvent?.remove(false);
    this.musicEvent = undefined;
    this.musicScene = undefined;
    for (const voice of this.musicVoices) {
      try { voice.stop(); } catch { /* already stopped */ }
      voice.disconnect();
    }
    this.musicVoices = [];
  }

  setVolume(category: 'master' | AudioCategory, volume: number, scene?: Phaser.Scene): void {
    this.settingsValue[category] = Phaser.Math.Clamp(volume, 0, 1);
    this.persist();
    if (scene) this.apply(scene);
    this.syncSynth();
  }

  setMuted(muted: boolean, scene?: Phaser.Scene): void {
    this.settingsValue.muted = muted;
    this.persist();
    if (scene) this.apply(scene);
    this.syncSynth();
  }

  apply(scene: Phaser.Scene): void {
    scene.sound.setVolume(this.settingsValue.master);
    scene.sound.setMute(this.settingsValue.muted);
    for (const active of this.activeSounds) {
      active.sound.setVolume(this.settingsValue[active.category]);
    }
    this.syncSynth();
  }

  private ensureSynth(): SynthGraph | undefined {
    if (this.synth) return this.synth;
    if (typeof window === 'undefined' || !window.AudioContext) return undefined;
    try {
      const context = new window.AudioContext();
      const master = context.createGain();
      const music = context.createGain();
      const sfx = context.createGain();
      music.connect(master);
      sfx.connect(master);
      master.connect(context.destination);
      this.synth = { context, master, music, sfx };
      this.syncSynth();
      return this.synth;
    } catch {
      return undefined;
    }
  }

  private syncSynth(): void {
    if (!this.synth) return;
    const { master, music, sfx } = this.synth;
    const muted = this.settingsValue.muted ? 0 : 1;
    master.gain.setTargetAtTime(this.settingsValue.master * muted, this.synth.context.currentTime, 0.025);
    music.gain.setTargetAtTime(this.settingsValue.music, this.synth.context.currentTime, 0.025);
    sfx.gain.setTargetAtTime(this.settingsValue.sfx, this.synth.context.currentTime, 0.01);
  }

  private playMusicNote(frequency: number, graph: SynthGraph): void {
    const now = graph.context.currentTime;
    const oscillator = graph.context.createOscillator();
    const envelope = graph.context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, now);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.055, now + 0.035);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    oscillator.connect(envelope);
    envelope.connect(graph.music);
    oscillator.start(now);
    oscillator.stop(now + 0.44);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
  }

  private persist(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(this.settingsValue));
      }
    } catch {
      // Storage can be unavailable in private browsing contexts.
    }
  }
}

export const audio = new AudioManager();
