/**
 * Per-chapter design persistence in localStorage. A reader who tunes the wing
 * and jumps to the next chapter gets their own design back when they return.
 * The chapter's own preset remains available through "إعادة ضبط الفصل".
 */
import type { AircraftConfig, FlightState } from '../core/types.ts';

const PREFIX = 'aeb:design:v1:';
const LAST = 'aeb:last-chapter:v1';

interface SavedDesign {
  config: AircraftConfig;
  flight: FlightState;
  savedAt: number;
}

export function saveDesign(
  chapterId: string,
  config: AircraftConfig,
  flight: FlightState,
): void {
  try {
    localStorage.setItem(
      PREFIX + chapterId,
      JSON.stringify({ config, flight, savedAt: Date.now() } satisfies SavedDesign),
    );
  } catch {
    /* private mode or quota: persistence is optional */
  }
}

export function loadDesign(
  chapterId: string,
): { config: AircraftConfig; flight: FlightState } | null {
  try {
    const raw = localStorage.getItem(PREFIX + chapterId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDesign;
    if (!parsed?.config || !parsed?.flight) return null;
    return { config: parsed.config, flight: parsed.flight };
  } catch {
    return null;
  }
}

export function clearDesign(chapterId: string): void {
  try {
    localStorage.removeItem(PREFIX + chapterId);
  } catch {
    /* noop */
  }
}

export function saveLastChapter(chapterId: string): void {
  try {
    localStorage.setItem(LAST, chapterId);
  } catch {
    /* noop */
  }
}

export function readLastChapter(): string | null {
  try {
    return localStorage.getItem(LAST);
  } catch {
    return null;
  }
}
