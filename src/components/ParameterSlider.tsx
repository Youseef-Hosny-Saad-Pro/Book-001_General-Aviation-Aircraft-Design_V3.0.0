import { useEffect, useState } from 'react';
import { useSimulation } from '../core/SimulationState.ts';
import type { ParamSpec } from '../systems/chapterTypes.ts';

export function ParameterSlider({ spec }: { spec: ParamSpec }) {
  const value = useSimulation((s) => {
    const candidate =
      spec.key in s.flight
        ? (s.flight as unknown as Record<string, number>)[spec.key as string]
        : (s.config as unknown as Record<string, number>)[spec.key as string];
    return Number(candidate ?? spec.min);
  });
  const setParam = useSimulation((s) => s.setParam);
  const [text, setText] = useState(String(round(value, spec.decimals ?? 2)));

  useEffect(() => {
    setText(String(round(value, spec.decimals ?? 2)));
  }, [value, spec.decimals]);

  const pct = Math.max(0, Math.min(100, ((value - spec.min) / (spec.max - spec.min)) * 100));
  const decimals = spec.decimals ?? 2;

  const commit = (raw: string) => {
    const n = Number(raw.replace(',', '.'));
    if (Number.isFinite(n)) {
      setParam(spec.key, Math.min(spec.max, Math.max(spec.min, n)));
    } else {
      setText(String(round(value, decimals)));
    }
  };

  const bump = (dir: -1 | 1) => {
    const next = Math.min(spec.max, Math.max(spec.min, value + dir * spec.step));
    setParam(spec.key, next);
  };

  return (
    <div className="param">
      <div className="param-top">
        <div className="param-name">
          <span className="param-symbol" dir="ltr">
            {spec.symbol}
          </span>
          <span>{spec.label}</span>
        </div>
        <div className="param-value">
          <button type="button" className="stepper" aria-label="إنقاص" onClick={() => bump(-1)}>
            −
          </button>
          <input
            className="num-input"
            dir="ltr"
            inputMode="decimal"
            value={text}
            aria-label={`${spec.label} بالقيمة`}
            onChange={(e) => setText(e.target.value)}
            onBlur={(e) => commit(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
          />
          <span className="param-unit" dir="ltr">{spec.unit}</span>
          <button type="button" className="stepper" aria-label="زيادة" onClick={() => bump(1)}>
            +
          </button>
        </div>
      </div>
      <input
        className="range"
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        onChange={(e) => setParam(spec.key, Number(e.target.value))}
        style={{ ['--pct' as string]: `${pct}%` }}
        aria-label={spec.label}
      />
      <div className="param-scale" dir="ltr">
        <span>{spec.min}</span>
        <span>{spec.max}</span>
      </div>
      {spec.hint && <p className="param-hint">{spec.hint}</p>}
    </div>
  );
}

function round(v: number, d: number): number {
  const f = 10 ** d;
  return Math.round(v * f) / f;
}
