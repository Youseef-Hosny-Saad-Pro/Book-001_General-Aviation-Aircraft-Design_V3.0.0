import { useMemo } from 'react';
import {
  atmosphereProfile,
  solveDetailed,
  sweepDragPolar,
  sweepPowerCurve,
} from '../core/AerodynamicsEngine.ts';
import { useSimulation } from '../core/SimulationState.ts';
import { fmt, fmtInt, type ChartKind, type LiveContext } from '../systems/chapterTypes.ts';
import { chartRegistry } from './charts/index.ts';

const W = 560;
const H = 260;
const PAD = { l: 46, r: 16, t: 24, b: 38 };

function sx(v: number, d0: number, d1: number) {
  return PAD.l + ((v - d0) / (d1 - d0 || 1)) * (W - PAD.l - PAD.r);
}
function sy(v: number, d0: number, d1: number) {
  return H - PAD.b - ((v - d0) / (d1 - d0 || 1)) * (H - PAD.t - PAD.b);
}

function Grid({
  x0,
  x1,
  y0,
  y1,
  xTicks = 5,
  yTicks = 5,
  xLabel,
  yLabel,
  xFmt = (v: number) => String(Math.round(v * 100) / 100),
  yFmt = (v: number) => String(Math.round(v * 100) / 100),
}: {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  xTicks?: number;
  yTicks?: number;
  xLabel: string;
  yLabel: string;
  xFmt?: (v: number) => string;
  yFmt?: (v: number) => string;
}) {
  const xs = Array.from({ length: xTicks + 1 }, (_, i) => x0 + ((x1 - x0) * i) / xTicks);
  const ys = Array.from({ length: yTicks + 1 }, (_, i) => y0 + ((y1 - y0) * i) / yTicks);
  return (
    <g>
      {xs.map((v) => (
        <g key={`x${v}`}>
          <line x1={sx(v, x0, x1)} y1={sy(y0, y0, y1)} x2={sx(v, x0, x1)} y2={sy(y1, y0, y1)} className="grid-line" />
          <text x={sx(v, x0, x1)} y={H - 18} className="axis-text" textAnchor="middle">{xFmt(v)}</text>
        </g>
      ))}
      {ys.map((v) => (
        <g key={`y${v}`}>
          <line x1={sx(x0, x0, x1)} y1={sy(v, y0, y1)} x2={sx(x1, x0, x1)} y2={sy(v, y0, y1)} className="grid-line" />
          <text x={PAD.l - 8} y={sy(v, y0, y1) + 4} className="axis-text" textAnchor="end">{yFmt(v)}</text>
        </g>
      ))}
      <line x1={sx(x0, x0, x1)} y1={sy(y0, y0, y1)} x2={sx(x1, x0, x1)} y2={sy(y0, y0, y1)} className="axis-line" />
      <line x1={sx(x0, x0, x1)} y1={sy(y0, y0, y1)} x2={sx(x0, x0, x1)} y2={sy(y1, y0, y1)} className="axis-line" />
      <text x={W / 2} y={H - 3} className="axis-title" textAnchor="middle">{xLabel}</text>
      <text x={12} y={H / 2} className="axis-title" textAnchor="middle" transform={`rotate(-90 12 ${H / 2})`}>{yLabel}</text>
    </g>
  );
}

function path(points: Array<[number, number]>, x0: number, x1: number, y0: number, y1: number) {
  return points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${sx(x, x0, x1).toFixed(2)},${sy(y, y0, y1).toFixed(2)}`)
    .join(' ');
}

export function ChartFrame({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="chart-card">
      <figcaption>
        <span className="chart-kicker">مخطط هندسي</span>
        <h3>{title}</h3>
      </figcaption>
      <div className="chart-canvas" dir="ltr">{children}</div>
      {caption && <p className="chart-caption">{caption}</p>}
    </figure>
  );
}

export function AutoChart({
  kind,
  title,
  caption,
  ctx,
}: {
  kind: ChartKind;
  title: string;
  caption?: string;
  ctx: LiveContext;
}) {
  const CustomChart = chartRegistry[kind];
  if (CustomChart) {
    return (
      <figure className="chart-card">
        <figcaption>
          <span className="chart-kicker">مخطط تفاعلي</span>
          <h3>{title}</h3>
        </figcaption>
        <div dir="rtl">
          <CustomChart />
        </div>
        {caption && <p className="chart-caption">{caption}</p>}
      </figure>
    );
  }

  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const vlm = useSimulation((s) => s.vlm);

  const body = useMemo(() => {
    switch (kind) {
      case 'forces':
        return <ForcesChart ctx={ctx} />;
      case 'dragPolar':
        return <DragPolarChart />;
      case 'liftDistribution':
        return <LiftDistributionChart />;
      case 'atmosphere':
        return <AtmosphereChart />;
      case 'power':
        return <PowerChart />;
      case 'stability':
        return <StabilityChart />;
      case 'wingPlanform':
        return <WingPlanformChart />;
      case 'panelMesh':
        return <PanelMeshChart />;
      default:
        return null;
    }
  }, [kind, ctx, config, flight, vlm.span, vlm.chord]);

  return (
    <ChartFrame title={title} caption={caption}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>{body}</svg>
    </ChartFrame>
  );
}

function ForcesChart({ ctx }: { ctx: LiveContext }) {
  const out = ctx.output;
  const thrust = out.p_avail_w / Math.max(ctx.flight.airspeed_ms, 1);
  const rows = [
    { label: 'الرفع (Lift)', sym: 'L', v: out.lift_n, c: '#5b8cf5' },
    { label: 'الوزن (Weight)', sym: 'W', v: out.weights.weight_n, c: '#e05a92' },
    { label: 'الدفع (Thrust)', sym: 'T', v: thrust, c: '#3fc98b' },
    { label: 'الكبح (Drag)', sym: 'D', v: out.drag_n, c: '#f0a83f' },
  ];
  const max = Math.max(...rows.map((r) => r.v), 1);
  return (
    <g>
      {rows.map((r, i) => {
        const y = 42 + i * 53;
        const w = (r.v / max) * 430;
        return (
          <g key={r.sym}>
            <text x={32} y={y + 5} className="axis-text" textAnchor="start">{r.label}</text>
            <rect x={86} y={y - 13} width={430} height={26} rx={6} className="bar-track" />
            <rect x={86} y={y - 13} width={Math.max(2, w)} height={26} rx={6} fill={r.c} opacity={0.85} />
            <text x={86 + Math.min(w + 10, 420)} y={y + 5} className="bar-value" textAnchor="start">
              {fmtInt(r.v)} N
            </text>
          </g>
        );
      })}
      <text x={32} y={250} className="axis-title" textAnchor="start">مقارنة مباشرة · نفس مقياس القوة</text>
    </g>
  );
}

function DragPolarChart() {
  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const out = useSimulation((s) => s.output);
  const data = useMemo(() => sweepDragPolar(config, flight, -4, 16, 17), [config, flight]);
  const cdMax = Math.max(...data.map((d) => d.cd_total), 0.02) * 1.05;
  const clMax = Math.max(...data.map((d) => d.cl), 0.5) * 1.05;
  return (
    <g>
      <Grid x0={0} x1={cdMax} y0={-0.4} y1={clMax} xLabel="C_D" yLabel="C_L" xFmt={(v) => v.toFixed(2)} yFmt={(v) => v.toFixed(1)} />
      <path d={path(data.map((d) => [d.cd_total, d.cl]), 0, cdMax, -0.4, clMax)} className="series-line" stroke="#6fd3c3" />
      {data.filter((d) => d.is_stalled).map((d) => (
        <circle key={d.alpha_deg} cx={sx(d.cd_total, 0, cdMax)} cy={sy(d.cl, -0.4, clMax)} r={4} fill="#ef6a6a" />
      ))}
      <circle cx={sx(out.cd_total, 0, cdMax)} cy={sy(out.cl, -0.4, clMax)} r={6} fill="#f0a83f" stroke="#0a0f14" strokeWidth={2} />
      <text x={sx(out.cd_total, 0, cdMax) + 10} y={sy(out.cl, -0.4, clMax) - 10} className="point-label">أنت هنا</text>
    </g>
  );
}

function LiftDistributionChart() {
  const config = useSimulation((s) => s.config);
  const out = useSimulation((s) => s.output);
  const ys = out.spanwise_y_m;
  const cls = out.spanwise_cl;
  const half = config.span_m / 2;
  const clMax = Math.max(...cls, config.cl_max_section) * 1.05;
  const area = [
    `M${sx(-half, -half, half)},${sy(0, 0, clMax)}`,
    ...ys.map((y, i) => `L${sx(y, -half, half)},${sy(cls[i], 0, clMax)}`),
    `L${sx(half, -half, half)},${sy(0, 0, clMax)}Z`,
  ].join(' ');
  return (
    <g>
      <Grid x0={-half} x1={half} y0={0} y1={clMax} xLabel="y [m] · نصف الباع (Semi-span)" yLabel="c_l(y)" xFmt={(v) => v.toFixed(1)} yFmt={(v) => v.toFixed(2)} />
      <path d={area} fill="rgba(91,140,245,.18)" />
      <path d={path(ys.map((y, i) => [y, cls[i]]), -half, half, 0, clMax)} className="series-line" stroke="#5b8cf5" />
      <line x1={sx(-half, -half, half)} y1={sy(config.cl_max_section, 0, clMax)} x2={sx(half, -half, half)} y2={sy(config.cl_max_section, 0, clMax)} className="limit-line" />
      <text x={sx(half, -half, half) - 4} y={sy(config.cl_max_section, 0, clMax) - 6} className="point-label" textAnchor="end">c_l,max للمقطع (Section)</text>
    </g>
  );
}

function AtmosphereChart() {
  const flight = useSimulation((s) => s.flight);
  const out = useSimulation((s) => s.output);
  const data = useMemo(() => atmosphereProfile(250), []);
  const rhoMax = 1.3;
  return (
    <g>
      <Grid x0={0} x1={rhoMax} y0={0} y1={12000} xLabel="ρ [kg/m³]" yLabel="h [m]" xFmt={(v) => v.toFixed(1)} yFmt={(v) => (v / 1000).toFixed(0) + 'k'} />
      <path d={path(data.map((d) => [d.rho, d.h]), 0, rhoMax, 0, 12000)} className="series-line" stroke="#6fd3c3" />
      <line x1={sx(0, 0, rhoMax)} y1={sy(flight.altitude_m, 0, 12000)} x2={sx(rhoMax, 0, rhoMax)} y2={sy(flight.altitude_m, 0, 12000)} className="limit-line" />
      <circle cx={sx(out.atmosphere.rho, 0, rhoMax)} cy={sy(flight.altitude_m, 0, 12000)} r={6} fill="#f0a83f" stroke="#0a0f14" strokeWidth={2} />
      <text x={sx(out.atmosphere.rho, 0, rhoMax) + 10} y={sy(flight.altitude_m, 0, 12000) - 9} className="point-label">
        {fmt(flight.altitude_m, 0)} m · ρ={fmt(out.atmosphere.rho, 3)}
      </text>
    </g>
  );
}

function PowerChart() {
  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const data = useMemo(() => sweepPowerCurve(config, flight, undefined, 90, 25), [config, flight]);
  const pMax = Math.max(...data.flatMap((d) => [d.p_avail_w, d.p_req_w]), 1000) * 1.05 / 1000;
  const v0 = data[0].airspeed_ms;
  const v1 = data[data.length - 1].airspeed_ms;
  return (
    <g>
      <Grid x0={v0} x1={v1} y0={0} y1={pMax} xLabel="V [m/s]" yLabel="P [kW]" xFmt={(v) => v.toFixed(0)} yFmt={(v) => v.toFixed(0)} />
      <path d={path(data.map((d) => [d.airspeed_ms, d.p_req_w / 1000]), v0, v1, 0, pMax)} className="series-line" stroke="#f0a83f" />
      <path d={path(data.map((d) => [d.airspeed_ms, d.p_avail_w / 1000]), v0, v1, 0, pMax)} className="series-line dashed" stroke="#3fc98b" />
      <g transform={`translate(${PAD.l + 8},${PAD.t + 4})`}>
        <rect width="170" height="42" rx="6" className="legend-box" />
        <line x1="10" y1="14" x2="30" y2="14" stroke="#f0a83f" strokeWidth="2" />
        <text x="36" y="18" className="axis-text">P مطلوبة (Required)</text>
        <line x1="10" y1="31" x2="30" y2="31" stroke="#3fc98b" strokeWidth="2" strokeDasharray="5 4" />
        <text x="36" y="35" className="axis-text">P متاحة (Available)</text>
      </g>
    </g>
  );
}

function StabilityChart() {
  const config = useSimulation((s) => s.config);
  const out = useSimulation((s) => s.output);
  const L = config.fuselage_length_m * 1.04;
  const y = 140;
  const xCg = sx(config.x_cg_m, 0, L);
  const xNp = sx(out.x_np_m, 0, L);
  const macPx = Math.abs(sx(out.wing.mac, 0, L) - sx(0, 0, L));
  return (
    <g>
      <text x={32} y={36} className="axis-title" textAnchor="start">طول الجسم (Fuselage) {fmt(config.fuselage_length_m, 1)} m · الوتر المتوسط (MAC) {fmt(out.wing.mac, 2)} m</text>
      <rect x={sx(0, 0, L)} y={y - 13} width={sx(L, 0, L) - sx(0, 0, L)} height={26} rx={13} className="bar-track" />
      <rect x={xCg} y={y - 34} width={8} height={68} rx={4} fill="#22c55e" />
      <text x={xCg} y={y - 44} className="point-label" textAnchor="middle">CG</text>
      <rect x={xNp} y={y - 34} width={8} height={68} rx={4} fill="#ef4444" />
      <text x={xNp} y={y - 44} className="point-label" textAnchor="middle">NP</text>
      <rect x={xCg} y={y + 48} width={Math.max(1, macPx)} height={5} rx={2} fill="#6fd3c3" opacity={0.7} />
      <text x={Math.max(32, xCg - 6)} y={y + 72} className="axis-text" textAnchor="start">الهامش الساكن (Static Margin) {(out.static_margin * 100).toFixed(1)}% MAC</text>
      <text x={32} y={232} className="axis-text" textAnchor="start">
        {out.is_unstable ? '⚠ الهامش سالب: غير مستقرة طوليًا (Longitudinally Unstable)' : '✓ الهامش موجب: استقرار طولي ساكن (Longitudinally Stable)'}
      </text>
    </g>
  );
}

function WingPlanformChart() {
  const config = useSimulation((s) => s.config);
  const out = useSimulation((s) => s.output);
  const b = config.span_m;
  const half = b / 2;
  const cr = out.wing.c_r;
  const ct = out.wing.c_t;
  const xr = config.x_le_root_m;
  const xt = out.wing.x_le_tip;
  const xMax = Math.max(xr + cr, xt + ct) * 1.05;
  const xMin = Math.min(xr, xt) * 0.9;

  const yPix = (v: number) => sx(v, -half, half);
  const xPix = (v: number) => sy(v, xMin, xMax);

  const poly = [
    `${yPix(0)},${xPix(xr)}`,
    `${yPix(half)},${xPix(xt)}`,
    `${yPix(half)},${xPix(xt + ct)}`,
    `${yPix(0)},${xPix(xr + cr)}`,
    `${yPix(-half)},${xPix(xt + ct)}`,
    `${yPix(-half)},${xPix(xt)}`,
  ].join(' ');

  return (
    <g>
      <text x={W / 2} y={22} className="axis-title" textAnchor="middle">منظر علوي (Top View) · الباع (Span) {fmt(b, 1)} m</text>
      <polygon points={poly} fill="rgba(91,140,245,.18)" stroke="#5b8cf5" strokeWidth={1.6} />
      <line x1={yPix(0)} y1={xPix(xr)} x2={yPix(0)} y2={xPix(xr + cr)} stroke="#f0a83f" strokeWidth={3} />
      <text x={yPix(0) + 8} y={xPix(xr + cr * 0.55)} className="point-label">c_r = {fmt(cr, 2)} m</text>
      <line x1={yPix(half)} y1={xPix(xt)} x2={yPix(half)} y2={xPix(xt + ct)} stroke="#6fd3c3" strokeWidth={3} />
      <text x={yPix(half) - 8} y={xPix(xt + ct) + 18} className="point-label" textAnchor="end">c_t = {fmt(ct, 2)} m</text>
      <text x={32} y={244} className="axis-text" textAnchor="start">AR = {fmt(out.wing.ar, 2)} · التضييق (Taper) λ = {fmt(config.taper_ratio, 2)} · الكنف (Sweep) {fmt(config.sweep_qc_deg, 1)}°</text>
    </g>
  );
}

function PanelMeshChart() {
  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const vlm = useSimulation((s) => s.vlm);
  const detail = useMemo(() => solveDetailed(config, flight, vlm.span, vlm.chord), [config, flight, vlm.span, vlm.chord]);
  const panels = detail.diagnostics.panels.filter((p) => p.surfaceId === 0);
  const half = config.span_m / 2;
  const xMax = Math.max(...panels.map((p) => p.tax), 1);
  const xMin = Math.min(...panels.map((p) => p.lax), 0);
  const gmax = Math.max(...panels.map((p) => Math.abs(p.circulation)), 1e-9);
  return (
    <g>
      <text x={W / 2} y={22} className="axis-title" textAnchor="middle">خريطة الألواح (Panel Map) · الدوران (Circulation) Γ على كل لوح</text>
      {panels.map((p, i) => {
        const t = Math.abs(p.circulation) / gmax;
        const light = 20 + t * 55;
        return (
          <polygon
            key={i}
            points={[
              `${sx(p.lax, xMin, xMax)},${sy(p.lay, -half, half)}`,
              `${sx(p.lbx, xMin, xMax)},${sy(p.lby, -half, half)}`,
              `${sx(p.tbx, xMin, xMax)},${sy(p.tby, -half, half)}`,
              `${sx(p.tax, xMin, xMax)},${sy(p.tay, -half, half)}`,
            ].join(' ')}
            fill={`hsl(${172 - t * 32} 60% ${light}%)`}
            stroke="#0a0f14"
            strokeWidth={0.6}
            opacity={0.92}
          />
        );
      })}
      <text x={32} y={246} className="axis-text" textAnchor="start">N = {detail.diagnostics.wingPanelCount} لوح (Panels) · {vlm.span} امتداد (Spanwise) × {vlm.chord} وتر (Chordwise)</text>
    </g>
  );
}
