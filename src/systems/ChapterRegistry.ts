/**
 * Lazy chapter loader. Vite's glob is resolved at build time, so new chapter
 * folders are discovered automatically; only their content chunk is fetched
 * when the reader actually opens them.
 */
import type { ChapterDefinition } from './chapterTypes.ts';
import { CHAPTERS } from './chapterManifest.ts';

const modules = import.meta.glob<{ chapter: ChapterDefinition }>(
  '../../chapters/*/content.ts',
);

function keyFor(id: string): string | undefined {
  return Object.keys(modules).find((k) => k.includes(`/chapters/${id}/content.ts`));
}

const cache = new Map<string, ChapterDefinition>();

export async function loadChapter(id: string): Promise<ChapterDefinition> {
  const cached = cache.get(id);
  if (cached) return cached;

  const key = keyFor(id);
  if (!key) {
    throw new Error(`Chapter content not found for "${id}"`);
  }
  const mod = await modules[key]();
  cache.set(id, mod.chapter);
  return mod.chapter;
}

export function prefetchChapter(id: string): void {
  const key = keyFor(id);
  if (key) void modules[key]();
}

export function chapterIds(): string[] {
  return CHAPTERS.map((c) => c.id);
}

export function pathForChapter(id: string): string {
  return `/chapters/${id}/`;
}
