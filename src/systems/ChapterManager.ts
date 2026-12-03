/**
 * Owns chapter activation: lazy content load, preset application, URL state,
 * persistence and reset. The React shell never rebuilds the WebGL scene here;
 * it only swaps the reading column.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { C172S_BASELINE } from '../core/types.ts';
import { useSimulation } from '../core/SimulationState.ts';
import { bookBus } from '../core/EventBus.ts';
import { CHAPTERS, chapterMeta } from './chapterManifest.ts';
import { loadChapter, pathForChapter } from './ChapterRegistry.ts';
import { clearDesign, loadDesign, saveDesign, saveLastChapter } from './StatePersistence.ts';
import type { ChapterDefinition } from './chapterTypes.ts';

export function resolveChapterId(pathname: string): string {
  const m = pathname.match(/chapters\/(chapter-\d+)/);
  if (m) return m[1];
  const body = document.body.dataset.chapter;
  if (body && CHAPTERS.some((c) => c.id === body)) return body;
  return 'chapter-01';
}

export function useChapterManager() {
  const [definition, setDefinition] = useState<ChapterDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const token = useRef(0);

  const activate = useCallback(async (id: string, push: boolean) => {
    const my = ++token.current;
    setLoading(true);
    setError(null);
    try {
      const def = await loadChapter(id);
      if (my !== token.current) return;

      const store = useSimulation.getState();
      const preset = { ...C172S_BASELINE, ...def.preset };
      const saved = loadDesign(id);
      if (saved) {
        store.restoreDesign(saved.config, saved.flight, id);
      } else {
        store.loadPreset(preset, id);
      }
      store.setScene({
        overlays: {
          forceVectors: false,
          liftRibbon: true,
          cgNp: false,
          vlmPanels: false,
          axes: false,
          ...(def.scene.overlays ?? {}),
        },
        focus: def.scene.focus ?? 'none',
      });
      store.setCameraPreset(def.scene.cameraPreset ?? 'perspective');
      store.setChapter(id);

      saveLastChapter(id);
      document.title = `${def.title} — هندسة الطيران · كتاب حي`;
      const meta = chapterMeta(id);
      document.documentElement.dataset.part = meta.part;

      if (push) {
        window.history.pushState({ chapter: id }, '', pathForChapter(id));
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      bookBus.emit('chapter:changed', { id });
      setDefinition(def);
    } catch (e) {
      if (my === token.current) {
        setError(e instanceof Error ? e.message : 'تعذّر تحميل الفصل.');
      }
    } finally {
      if (my === token.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const start = resolveChapterId(window.location.pathname);
    void activate(start, false);

    const onPop = () => {
      void activate(resolveChapterId(window.location.pathname), false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [activate]);

  /* Persist the reader's own design per chapter, debounced. */
  useEffect(() => {
    let t: number | undefined;
    const unsub = useSimulation.subscribe((state, prev) => {
      if (state.config === prev.config && state.flight === prev.flight) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        saveDesign(state.chapterId, state.config, state.flight);
      }, 450);
    });
    return () => {
      window.clearTimeout(t);
      unsub();
    };
  }, []);

  const navigate = useCallback(
    (id: string) => {
      if (id === useSimulation.getState().chapterId && definition) return;
      void activate(id, true);
    },
    [activate, definition],
  );

  const resetLab = useCallback(() => {
    const state = useSimulation.getState();
    clearDesign(state.chapterId);
    state.resetChapterPreset();
    if (definition) {
      state.setScene({
        overlays: {
          forceVectors: false,
          liftRibbon: true,
          cgNp: false,
          vlmPanels: false,
          axes: false,
          ...(definition.scene.overlays ?? {}),
        },
        focus: definition.scene.focus ?? 'none',
      });
      state.setCameraPreset(definition.scene.cameraPreset ?? 'perspective');
    }
    bookBus.emit('lab:reset', { chapterId: state.chapterId });
  }, [definition]);

  return { definition, loading, error, navigate, resetLab };
}
