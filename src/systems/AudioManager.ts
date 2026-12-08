import Phaser from 'phaser';
import { AUDIO_SETTINGS_KEY } from '@/config/game';

export type AudioCategory = 'music' | 'sfx';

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

const DEFAULT_SETTINGS: AudioSettings = {
  master: 1,
  music: 0.7,
  sfx: 1,
  muted: false,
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

/** Audio remains optional until a scene queues an audio asset. */
export class AudioManager {
  private settingsValue = readSettings();
  private activeSounds = new Set<ActiveSound>();
  private pendingKeys = new Set<string>();
  private failedKeys = new Set<string>();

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

  setVolume(category: 'master' | AudioCategory, volume: number, scene?: Phaser.Scene): void {
    this.settingsValue[category] = Phaser.Math.Clamp(volume, 0, 1);
    this.persist();
    if (scene) this.apply(scene);
  }

  setMuted(muted: boolean, scene?: Phaser.Scene): void {
    this.settingsValue.muted = muted;
    this.persist();
    if (scene) this.apply(scene);
  }

  apply(scene: Phaser.Scene): void {
    scene.sound.setVolume(this.settingsValue.master);
    scene.sound.setMute(this.settingsValue.muted);
    for (const active of this.activeSounds) {
      active.sound.setVolume(this.settingsValue[active.category]);
    }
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
