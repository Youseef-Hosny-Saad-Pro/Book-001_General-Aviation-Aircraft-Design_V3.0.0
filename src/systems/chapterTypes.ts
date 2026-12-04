/**
 * Chapter content contract.
 *
 * A chapter is pure data plus small pure functions. It never imports the 3D
 * engine, never owns a solver and never renders its own aircraft. It declares
 * a preset and scene instructions; the shared shell does the rest.
 */

import type { AircraftConfig, FlightState, FullAircraftInput, SolverOutput } from '../core/types.ts';
import type { CameraPreset, ComponentFocus, ParamKey, SceneOverlays } from '../core/SimulationState.ts';

export interface LiveContext {
  config: AircraftConfig;
  flight: FlightState;
  output: SolverOutput;
  derived: {
    q: number;
    weight: number;
    clRequired: number;
    excessThrustN: number;
    loadFactor: number;
    clMax3d: number;
    aspectRatio: number;
    dynamicPressureKpa: number;
    liftToWeight: number;
  };
}

export type Tone = 'chief' | 'junior' | 'aero' | 'cafe' | 'narrator';

export interface DialogueLine {
  who: string;
  role?: string;
  text: string;
  tone: Tone;
}

export interface EquationVariable {
  sym: string;
  name: string;
  unit?: string;
}

export interface LiveRow {
  label: string;
  sym?: string;
  value: string;
  unit?: string;
  accent?: 'lift' | 'weight' | 'thrust' | 'drag' | 'accent' | 'warn' | 'danger';
}

export interface EquationBlock {
  id: string;
  title: string;
  tex: string;
  vars: EquationVariable[];
  note?: string;
  live?: (ctx: LiveContext) => {
    substitution?: string;
    rows: LiveRow[];
  };
}

export interface ParamSpec {
  key: ParamKey;
  label: string;
  symbol: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  hint?: string;
  decimals?: number;
}

export interface MetricSpec {
  label: string;
  symbol?: string;
  unit?: string;
  digits?: number;
  accent?: 'lift' | 'weight' | 'thrust' | 'drag' | 'accent' | 'warn' | 'danger';
  value: (ctx: LiveContext) => number | string;
}

export type ChartKind =
  | 'forces'
  | 'dragPolar'
  | 'liftDistribution'
  | 'atmosphere'
  | 'power'
  | 'stability'
  | 'wingPlanform'
  | 'panelMesh'
  | 'ch01-design-flow'
  | 'ch01-torenbeek'
  | 'ch01-ga-process'
  | 'ch01-timeline'
  | 'ch01-algorithm'
  | 'ch01-gantt'
  | 'ch01-pert'
  | 'ch01-fishbone'
  | 'ch01-hoq'
  | 'ch01-three-view'
  | 'ch02-gama-world'
  | 'ch02-gama-us'
  | 'ch02-cashflow'
  | 'ch02-eastlake-flow'
  | 'ch02-qdf'
  | 'ch02-unit-price'
  | 'ch02-breakeven'
  | 'ch02-accuracy'
  | 'ch02-doc-breakdown';

export type Block =
  | { type: 'prose'; html: string }
  | { type: 'heading'; text: string; sub?: string }
  | { type: 'dialogue'; scene?: string; lines: DialogueLine[] }
  | { type: 'callout'; tone: 'info' | 'warn' | 'success' | 'danger'; title: string; html: string }
  | { type: 'equation'; block: EquationBlock }
  | { type: 'lab'; title: string; intro?: string; params: ParamSpec[]; note?: string }
  | { type: 'results'; title?: string; metrics: MetricSpec[] }
  | { type: 'chart'; chart: ChartKind; title: string; caption?: string }
  | { type: 'table'; caption?: string; headers: string[]; rows: string[][] }
  | { type: 'steps'; title?: string; items: string[] }
  | { type: 'quiz'; question: string; options: string[]; answer: number; explain: string }
  | { type: 'summary'; points: string[] };

export interface ChapterDefinition {
  id: string;
  number: number;
  part: string;
  partLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  readingMinutes: number;
  objectives: string[];
  preset: Partial<FullAircraftInput>;
  scene: {
    overlays?: Partial<SceneOverlays>;
    focus?: ComponentFocus;
    cameraPreset?: CameraPreset;
  };
  blocks: Block[];
}

export const fmt = (value: number, digits = 2): string =>
  Number.isFinite(value)
    ? value.toLocaleString('en-US', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
    : '—';

export const fmtInt = (value: number): string =>
  Number.isFinite(value) ? Math.round(value).toLocaleString('en-US') : '—';
