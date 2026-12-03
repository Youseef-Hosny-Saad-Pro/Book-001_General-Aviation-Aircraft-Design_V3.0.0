/**
 * Public computation facade for the book UI.
 * The actual physics lives in analyze.ts / vlm.ts / empirical.ts and is reused
 * verbatim (MIT, Trishir Saxena). Nothing here overrides the solver.
 */
import { analyze, sweepDragPolar, sweepPowerCurve } from './analyze.ts';
import { isaAtmosphere, G0 } from './empirical.ts';
import { solveVlm, type VlmDiagnostics } from './vlm.ts';
import type {
  AircraftConfig,
  DragPolarPoint,
  FlightState,
  PowerCurvePoint,
  SolverOutput,
} from './types.ts';

export { analyze, sweepDragPolar, sweepPowerCurve, isaAtmosphere, G0 };
export type { DragPolarPoint, PowerCurvePoint, VlmDiagnostics };

/** Full solver output plus the additive VLM diagnostics used by Chapter 8. */
export function solveDetailed(
  config: AircraftConfig,
  flight: FlightState,
  spanwiseResolution = 12,
  chordwiseResolution = 4,
): { output: SolverOutput; diagnostics: VlmDiagnostics } {
  const output = analyze(config, flight);
  const vlm = solveVlm(
    config,
    output.wing,
    flight,
    spanwiseResolution,
    chordwiseResolution,
  );
  return {
    output,
    diagnostics:
      vlm.diagnostics ?? {
        panels: [],
        spanwiseResolution,
        chordwiseResolution,
        wingPanelCount: 0,
        totalPanelCount: 0,
        aicSize: 0,
        circulation: [],
      },
  };
}

/** ISA profile sampled from 0 to 12 km for the atmosphere chart. */
export function atmosphereProfile(stepM = 500): Array<{
  h: number;
  T: number;
  p: number;
  rho: number;
}> {
  const out: Array<{ h: number; T: number; p: number; rho: number }> = [];
  for (let h = 0; h <= 12000; h += stepM) {
    const a = isaAtmosphere(h);
    out.push({ h, T: a.T_K, p: a.P_Pa, rho: a.rho });
  }
  return out;
}
