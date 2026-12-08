import { describe, expect, it } from 'vitest';
import { AudioManager } from '@/systems/AudioManager';

describe('AudioManager graceful fallback', () => {
  it('does not throw or require a browser audio context in a non-browser environment', () => {
    const manager = new AudioManager();
    expect(() => manager.playCue({} as never, 'coin')).not.toThrow();
    expect(manager.playCue({} as never, 'coin')).toBe(false);
    expect(() => manager.startMusic({} as never, 'meadow')).not.toThrow();
  });
});
