import type { Theme, ThemeName } from '@/types';

/** Distinct palettes for the three archive sectors. */
export const THEMES: Record<ThemeName, Theme> = {
  meadow: {
    sky: 0x7dc4e8,
    hillFar: 0x9fd39a,
    hillNear: 0x6fb56a,
    cloud: 0xf6fbff,
    accent: 0x3f8f4a,
  },
  voltage: {
    sky: 0x17152d,
    hillFar: 0x39345e,
    hillNear: 0x51416f,
    cloud: 0xc5a6ff,
    accent: 0xf0a45d,
    tileTint: 0xa58bd8,
    onewayTint: 0xf0a45d,
  },
  core: {
    sky: 0x10131b,
    hillFar: 0x252a35,
    hillNear: 0x343b49,
    cloud: 0x929aa8,
    accent: 0xff5964,
    tileTint: 0x9aa3b2,
    onewayTint: 0xff5964,
  },
};

export function resolveTheme(name?: string): Theme {
  if (name && name in THEMES) return THEMES[name as ThemeName];
  return THEMES.meadow;
}
