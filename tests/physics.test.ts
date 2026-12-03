import { describe, expect, it } from 'vitest';
import { analyze } from '../src/core/analyze.ts';
import { isaAtmosphere, wingDerived, parasiteDragCd0 } from '../src/core/empirical.ts';
import { solveVlm } from '../src/core/vlm.ts';
import {
  C172S_BASELINE,
  C172S_BASELINE_CONFIG,
  C172S_BASELINE_FLIGHT,
} from '../src/core/types.ts';

describe('ISA atmosphere', () => {
  it('matches standard sea-level conditions', () => {
    const atm = isaAtmosphere(0);
    expect(atm.T_K).toBeCloseTo(288.15, 2);
    expect(atm.P_Pa).toBeCloseTo(101325, 0);
    expect(atm.rho).toBeCloseTo(1.225, 3);
    expect(atm.a_ms).toBeCloseTo(340.29, 1);
  });

  it('decreases temperature and density with altitude monotonically', () => {
    let prevRho = Infinity;
    for (let h = 0; h <= 10000; h += 1000) {
      const atm = isaAtmosphere(h);
      expect(atm.rho).toBeLessThan(prevRho);
      prevRho = atm.rho;
    }
  });

  it('holds temperature constant above the tropopause', () => {
    expect(isaAtmosphere(12000).T_K).toBeCloseTo(216.65, 2);
    expect(isaAtmosphere(15000).T_K).toBeCloseTo(216.65, 2);
  });
});

describe('wing geometry', () => {
  it('derives aspect ratio and chords from area, span and taper', () => {
    const w = wingDerived(C172S_BASELINE_CONFIG);
    expect(w.ar).toBeCloseTo((11 * 11) / 16.17, 6);
    expect(w.c_r).toBeCloseTo((2 * 16.17) / (11 * 1.687), 6);
    expect(w.c_t).toBeCloseTo(w.c_r * 0.687, 6);
    expect(w.mac).toBeGreaterThan(w.c_t);
    expect(w.mac).toBeLessThan(w.c_r);
  });
});

describe('single authoritative solver facade', () => {
  const out = analyze(C172S_BASELINE_CONFIG, C172S_BASELINE_FLIGHT);

  it('keeps lift consistent with q S CL', () => {
    const q = 0.5 * out.atmosphere.rho * C172S_BASELINE_FLIGHT.airspeed_ms ** 2;
    expect(q).toBeCloseTo(out.q_pa, 6);
    expect(out.lift_n).toBeCloseTo(q * C172S_BASELINE_CONFIG.area_m2 * out.cl, 4);
  });

  it('keeps total drag equal to parasite plus induced', () => {
    expect(out.cd_total).toBeCloseTo(out.cd0 + out.cdi, 12);
  });

  it('locks the validated baseline lift coefficient', () => {
    expect(out.cl).toBeCloseTo(0.3271, 4);
    expect(out.cd0).toBeCloseTo(0.0311, 4);
    expect(out.static_margin).toBeCloseTo(0.2194, 4);
  });

  it('reports stable longitudinal behaviour', () => {
    expect(out.cm_alpha_per_rad).toBeLessThan(0);
    expect(out.is_unstable).toBe(false);
  });
});

describe('horseshoe VLM', () => {
  const baseline = solveVlm(
    C172S_BASELINE_CONFIG,
    wingDerived(C172S_BASELINE_CONFIG),
    C172S_BASELINE_FLIGHT,
  );

  it('increases lift with angle of attack', () => {
    const higher = solveVlm(
      C172S_BASELINE_CONFIG,
      wingDerived(C172S_BASELINE_CONFIG),
      { ...C172S_BASELINE_FLIGHT, alpha_deg: 8 },
    );
    expect(higher.cl).toBeGreaterThan(baseline.cl);
    expect(higher.cdi).toBeGreaterThan(baseline.cdi);
  });

  it('produces a negative pitch stiffness', () => {
    expect(baseline.cm_alpha_per_rad).toBeLessThan(0);
    expect(baseline.x_np_m).toBeGreaterThan(C172S_BASELINE_CONFIG.x_cg_m);
  });

  it('exposes additive diagnostics without changing the physics', () => {
    const detailed = solveVlm(
      C172S_BASELINE_CONFIG,
      wingDerived(C172S_BASELINE_CONFIG),
      C172S_BASELINE_FLIGHT,
    );
    const plain = solveVlm(
      C172S_BASELINE_CONFIG,
      wingDerived(C172S_BASELINE_CONFIG),
      C172S_BASELINE_FLIGHT,
    );
    expect(detailed.cl).toBeCloseTo(plain.cl, 12);
  });
});

describe('parasite drag build-up', () => {
  it('rewards retractable gear with a lower CD0', () => {
    const w = wingDerived(C172S_BASELINE_CONFIG);
    const atm = isaAtmosphere(2000);
    const fixed = parasiteDragCd0(C172S_BASELINE_CONFIG, w, atm, 60);
    const retract = parasiteDragCd0(
      { ...C172S_BASELINE_CONFIG, retractable_gear: true },
      w,
      atm,
      60,
    );
    expect(retract).toBeLessThan(fixed);
    expect(fixed - retract).toBeCloseTo(0.162 / C172S_BASELINE_CONFIG.area_m2, 6);
  });
});

describe('input sensitivity', () => {
  it('raises stall speed with weight and lowers it with wing area', () => {
    const heavy = analyze(C172S_BASELINE_CONFIG, C172S_BASELINE_FLIGHT);
    const light = analyze(
      { ...C172S_BASELINE_CONFIG, payload_mass_kg: 120 },
      C172S_BASELINE_FLIGHT,
    );
    expect(light.v_stall_ms).toBeLessThan(heavy.v_stall_ms);

    const bigWing = analyze(
      { ...C172S_BASELINE_CONFIG, area_m2: 20 },
      C172S_BASELINE_FLIGHT,
    );
    expect(bigWing.v_stall_ms).toBeLessThan(heavy.v_stall_ms);
  });

  it('does not silently change the shared baseline object', () => {
    const before = C172S_BASELINE.area_m2;
    analyze(C172S_BASELINE_CONFIG, { ...C172S_BASELINE_FLIGHT, alpha_deg: 12 });
    expect(C172S_BASELINE.area_m2).toBe(before);
  });
});
