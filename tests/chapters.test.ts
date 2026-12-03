import { describe, expect, it } from 'vitest';
import { CHAPTERS, PARTS, chapterIndex, chapterMeta } from '../src/systems/chapterManifest.ts';
import { loadChapter } from '../src/systems/ChapterRegistry.ts';
import { INPUT_BOUNDS, type NumericInputKey } from '../src/core/types.ts';

describe('chapter manifest', () => {
  it('defines seventeen chapters across five parts', () => {
    expect(CHAPTERS).toHaveLength(17);
    expect(PARTS).toHaveLength(5);
    const ids = CHAPTERS.map((c) => c.id);
    expect(new Set(ids).size).toBe(17);
    expect(ids).toEqual(
      Array.from({ length: 17 }, (_, i) => `chapter-${String(i + 1).padStart(2, '0')}`),
    );
  });

  it('orders chapters sequentially and resolves metadata', () => {
    CHAPTERS.forEach((c, i) => {
      expect(chapterIndex(c.id)).toBe(i);
      expect(chapterMeta(c.id).title).toBe(c.title);
    });
  });

  it('places every chapter in a declared part', () => {
    const partIds = new Set<string>(PARTS);
    CHAPTERS.forEach((c) => expect(partIds.has(c.part)).toBe(true));
  });
});

describe('chapter modules', () => {
  it('loads every chapter definition lazily', async () => {
    for (const meta of CHAPTERS) {
      const def = await loadChapter(meta.id);
      expect(def.id).toBe(meta.id);
      expect(def.number).toBe(meta.number);
      expect(def.title).toBe(meta.title);
      expect(def.objectives.length).toBeGreaterThanOrEqual(3);
      expect(def.blocks.length).toBeGreaterThanOrEqual(10);
      expect(def.blocks.some((b) => b.type === 'equation')).toBe(true);
      expect(def.blocks.some((b) => b.type === 'quiz')).toBe(true);
    }
  });

  it('keeps every preset inside the solver input bounds', async () => {
    for (const meta of CHAPTERS) {
      const def = await loadChapter(meta.id);
      for (const [key, value] of Object.entries(def.preset)) {
        if (typeof value !== 'number') continue;
        const bound = INPUT_BOUNDS[key as NumericInputKey];
        if (!bound) continue;
        expect(value, `${meta.id}:${key}`).toBeGreaterThanOrEqual(bound.min);
        expect(value, `${meta.id}:${key}`).toBeLessThanOrEqual(bound.max);
      }
    }
  });

  it('never imports the scene or the solver from chapter content', async () => {
    const sources = import.meta.glob('../chapters/*/content.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    expect(Object.keys(sources)).toHaveLength(17);
    for (const [path, source] of Object.entries(sources)) {
      expect(source, path).not.toMatch(/from ['"].*scene\//);
      expect(source, path).not.toMatch(/from ['"].*core\/(vlm|analyze|empirical)/);
    }
  });
});
