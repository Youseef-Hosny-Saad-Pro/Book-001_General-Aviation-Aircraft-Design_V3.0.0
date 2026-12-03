/**
 * Single source of truth for the whole book.
 *
 * Every chapter, equation and 3D overlay reads the same AircraftConfig /
 * FlightState and the same SolverOutput produced by analyze(). No component
 * is allowed to recompute a physical quantity that the solver already owns.
 *
 * The store is module-level and never re-created when chapters change, which is
 * what keeps the aircraft, hangar, camera and aerodynamic state persistent.
 */

import { create } from 'zustand';
import { analyze } from './analyze.ts';
import {
  C172S_BASELINE,
  C172S_BASELINE_CONFIG,
  C172S_BASELINE_FLIGHT,
  INPUT_BOUNDS,
  clampInput,
  type AircraftConfig,
  type FlightState,
  type FullAircraftInput,
  type NumericInputKey,
  type SolverOutput,
} from './types.ts';

export type ComponentFocus =
  | 'none'
  | 'wing'
  | 'fuselage'
  | 'hTail'
  | 'vTail'
  | 'gear'
  | 'prop';

export type CameraPreset =
  | 'perspective'
  | 'front'
  | 'side'
  | 'top'
  | 'rear'
  | 'wing'
  | 'tail';

export interface SceneOverlays {
  liftRibbon: boolean;
  cgNp: boolean;
  forceVectors: boolean;
  vlmPanels: boolean;
  axes: boolean;
}

export interface SceneSettings {
  overlays: SceneOverlays;
  focus: ComponentFocus;
  cameraPreset: CameraPreset;
  cameraNonce: number;
}

export type ParamKey = keyof FullAircraftInput;

interface SimulationStore {
  config: AircraftConfig;
  flight: FlightState;
  output: SolverOutput;
  chapterId: string;
  scene: SceneSettings;
  vlm: { span: number; chord: number };
  chapterPreset: FullAircraftInput;

  setConfigField: <K extends keyof AircraftConfig>(
    key: K,
    value: AircraftConfig[K],
  ) => void;
  setFlightField: <K extends keyof FlightState>(
    key: K,
    value: FlightState[K],
  ) => void;
  setParam: (key: ParamKey, value: number) => void;
  setScene: (patch: Partial<Omit<SceneSettings, 'overlays'>> & {
    overlays?: Partial<SceneOverlays>;
  }) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setVlmResolution: (span: number, chord: number) => void;
  loadPreset: (preset: FullAircraftInput, chapterId: string) => void;
  restoreDesign: (
    config: AircraftConfig,
    flight: FlightState,
    chapterId: string,
  ) => void;

  resetChapterPreset: () => void;
  setChapter: (chapterId: string) => void;
}

const FLIGHT_KEYS: ReadonlyArray<keyof FlightState> = [
  'altitude_m',
  'airspeed_ms',
  'alpha_deg',
];

function clampField<K extends keyof FullAircraftInput>(
  key: K,
  value: number,
): number {
  if (key in INPUT_BOUNDS) {
    return clampInput(key as NumericInputKey, value);
  }
  return value;
}

const DEFAULT_SCENE: SceneSettings = {
  overlays: {
    liftRibbon: true,
    cgNp: false,
    forceVectors: false,
    vlmPanels: false,
    axes: false,
  },
  focus: 'none',
  cameraPreset: 'perspective',
  cameraNonce: 0,
};

const initialOutput = analyze(C172S_BASELINE_CONFIG, C172S_BASELINE_FLIGHT);

export const useSimulation = create<SimulationStore>((set) => ({
  config: { ...C172S_BASELINE_CONFIG },
  flight: { ...C172S_BASELINE_FLIGHT },
  output: initialOutput,
  chapterId: 'chapter-01',
  scene: DEFAULT_SCENE,
  chapterPreset: { ...C172S_BASELINE },
  vlm: { span: 12, chord: 4 },

  setConfigField: (key, value) =>
    set((state) => {
      const next = { ...state.config, [key]: value };
      return { config: next, output: analyze(next, state.flight) };
    }),

  setFlightField: (key, value) =>
    set((state) => {
      const next = { ...state.flight, [key]: value };
      return { flight: next, output: analyze(state.config, next) };
    }),

  setParam: (key, value) =>
    set((state) => {
      const safe = clampField(key, Number.isFinite(value) ? value : 0);
      if ((FLIGHT_KEYS as readonly string[]).includes(key)) {
        const flight = { ...state.flight, [key]: safe } as FlightState;
        return { flight, output: analyze(state.config, flight) };
      }
      const config = { ...state.config, [key]: safe } as AircraftConfig;
      return { config, output: analyze(config, state.flight) };
    }),

  setScene: (patch) =>
    set((state) => ({
      scene: {
        ...state.scene,
        ...patch,
        overlays: { ...state.scene.overlays, ...(patch.overlays ?? {}) },
      },
    })),

  setCameraPreset: (preset) =>
    set((state) => ({
      scene: {
        ...state.scene,
        cameraPreset: preset,
        cameraNonce: state.scene.cameraNonce + 1,
      },
    })),

  setVlmResolution: (span, chord) =>
    set({ vlm: { span: Math.max(4, Math.round(span)), chord: Math.max(1, Math.round(chord)) } }),

  loadPreset: (preset, chapterId) =>
    set((state) => {
      const { altitude_m, airspeed_ms, alpha_deg, ...config } = preset;
      const flight = { altitude_m, airspeed_ms, alpha_deg };
      return {
        config,
        flight,
        output: analyze(config, flight),
        chapterId,
        chapterPreset: { ...preset },
        scene: {
          ...state.scene,
          overlays: { ...DEFAULT_SCENE.overlays },
          focus: 'none',
          cameraPreset: 'perspective',
          cameraNonce: state.scene.cameraNonce + 1,
        },
      };
    }),

  restoreDesign: (config, flight, chapterId) =>
    set({
      config,
      flight,
      output: analyze(config, flight),
      chapterId,
    }),

  resetChapterPreset: () =>
    set((state) => {
      const { altitude_m, airspeed_ms, alpha_deg, ...config } = state.chapterPreset;
      const flight = { altitude_m, airspeed_ms, alpha_deg };
      return { config, flight, output: analyze(config, flight) };
    }),

  setChapter: (chapterId) => set({ chapterId }),
}));

/** Read-only derived helpers shared by equations and panels. */
export function derivedValues(
  config: AircraftConfig,
  flight: FlightState,
  output: SolverOutput,
) {
  const q = 0.5 * output.atmosphere.rho * flight.airspeed_ms ** 2;
  const weight = output.weights.weight_n;
  const clRequired =
    q * config.area_m2 > 0 ? weight / (q * config.area_m2) : 0;
  const excessThrustN = output.p_avail_w / Math.max(flight.airspeed_ms, 1) - output.drag_n;
  const loadFactor = weight > 0 ? output.lift_n / weight : 0;
  const clMax3d =
    0.9 * config.cl_max_section * Math.cos(output.wing.sweep_rad);
  return {
    q,
    weight,
    clRequired,
    excessThrustN,
    loadFactor,
    clMax3d,
    aspectRatio: output.wing.ar,
    dynamicPressureKpa: q / 1000,
    liftToWeight: weight > 0 ? output.lift_n / weight : 0,
  };
}
