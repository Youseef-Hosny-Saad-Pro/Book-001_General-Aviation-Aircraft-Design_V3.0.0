import type { EquationBlock, LiveContext } from '../systems/chapterTypes.ts';
import { EquationRenderer } from './EquationRenderer.tsx';

/**
 * A display equation plus its symbol glossary and a live numerical readout.
 * The substitution string is rebuilt from the same solver output that drives
 * the aircraft, so the printed numbers can never drift from the scene.
 */
export function InteractiveEquation({
  block,
  ctx,
}: {
  block: EquationBlock;
  ctx: LiveContext;
}) {
  const live = block.live?.(ctx);
  return (
    <figure className="equation-card" id={block.id}>
      <div className="equation-head">
        <span className="equation-kicker">المعادلة</span>
        <h3>{block.title}</h3>
      </div>
      <div className="equation-body">
        <EquationRenderer tex={block.tex} />
      </div>

      <div className="equation-vars">
        {block.vars.map((v) => (
          <div className="eq-var" key={v.sym}>
            <span className="eq-var-sym" dir="ltr">
              <EquationRenderer tex={v.sym} display={false} />
            </span>
            <span className="eq-var-name">{v.name}</span>
            {v.unit && <span className="eq-var-unit" dir="ltr">{v.unit}</span>}
          </div>
        ))}
      </div>

      {live && (
        <div className="equation-live">
          <div className="live-head">
            <span className="live-dot" /> القراءة الحية من الحلّال
          </div>
          {live.substitution && (
            <div className="substitution">
              <EquationRenderer tex={live.substitution} />
            </div>
          )}
          <div className="live-rows">
            {live.rows.map((r) => (
              <div className={`live-row ${r.accent ? 'accent-' + r.accent : ''}`} key={r.label + r.value}>
                <span className="live-row-label">{r.label}</span>
                {r.sym && (
                  <span className="live-row-sym" dir="ltr">
                    <EquationRenderer tex={r.sym} display={false} />
                  </span>
                )}
                <span className="live-row-value" dir="ltr">
                  {r.value}
                </span>
                {r.unit && <span className="live-row-unit" dir="ltr">{r.unit}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
      {block.note && <figcaption className="equation-note">{block.note}</figcaption>}
    </figure>
  );
}
