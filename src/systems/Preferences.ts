const PREFERENCES_KEY = 'decodify.preferences.v1';

interface Preferences {
  reducedEffects: boolean;
}

const DEFAULTS: Preferences = { reducedEffects: false };

function read(): Preferences {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULTS };
    const raw = localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return { reducedEffects: typeof parsed.reducedEffects === 'boolean' ? parsed.reducedEffects : false };
  } catch {
    return { ...DEFAULTS };
  }
}

let preferences = read();

export function isReducedEffects(): boolean {
  return preferences.reducedEffects;
}

export function setReducedEffects(enabled: boolean): void {
  preferences.reducedEffects = enabled;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    }
  } catch {
    // Accessibility preferences still work for the current session.
  }
}
