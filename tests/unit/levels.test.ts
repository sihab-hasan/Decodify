import { describe, expect, it } from 'vitest';
import { allLevels } from '@/levels/worlds';
import { validateLevel } from '@/utils/validateLevel';

describe('shipped archive content', () => {
  it('registers eight uniquely identified levels across three worlds', () => {
    const levels = allLevels();
    expect(levels).toHaveLength(8);
    expect(new Set(levels.map((level) => level.id)).size).toBe(8);
    expect(new Set(levels.map((level) => level.world))).toEqual(new Set([1, 2, 3]));
  });

  it('keeps every level structurally valid with one goal and three memory fragments', () => {
    for (const level of allLevels()) {
      const result = validateLevel(level, level.id);
      expect(result.errors, `${level.id}: ${result.errors.join('; ')}`).toEqual([]);
      expect(level.objects?.filter((object) => object.type === 'goal')).toHaveLength(1);
      expect(level.objects?.filter((object) => object.type === 'memory.fragment')).toHaveLength(3);
    }
  });

  it('uses a distinct theme for each world', () => {
    const levels = allLevels();
    expect(levels.filter((level) => level.world === 1).every((level) => level.theme === 'meadow')).toBe(true);
    expect(levels.filter((level) => level.world === 2).every((level) => level.theme === 'voltage')).toBe(true);
    expect(levels.filter((level) => level.world === 3).every((level) => level.theme === 'core')).toBe(true);
  });
});
