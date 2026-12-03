import { useState } from 'react';
import { CAST } from '../content/cast.ts';
import type { Block, LiveContext, MetricSpec } from '../systems/chapterTypes.ts';
import { fmt, fmtInt } from '../systems/chapterTypes.ts';
import { AutoChart } from './Charts.tsx';
import { InteractiveEquation } from './InteractiveEquation.tsx';
import { ParameterSlider } from './ParameterSlider.tsx';

function Dialogue({ lines, scene }: { lines: Extract<Block, { type: 'dialogue' }>['lines']; scene?: string }) {
  return (
    <div className="dialogue">
      {scene && <div className="scene-label"><span /> {scene}</div>}
      {lines.map((l, i) => {
        const c = l.tone !== 'narrator' ? CAST[l.tone as keyof typeof CAST] : null;
        return (
          <div className={`line tone-${l.tone}`} key={i}>
            <div className="line-avatar" aria-hidden>{c ? c.initials : '…'}</div>
            <div className="line-body">
              <div className="line-who">
                <b>{l.who}</b>
                {l.role && <span>{l.role}</span>}
              </div>
              <p>{l.text}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Callout({ tone, title, html }: { tone: string; title: string; html: string }) {
  return (
    <aside className={`callout callout-${tone}`}>
      <div className="callout-title">{title}</div>
      <div className="callout-body" dangerouslySetInnerHTML={{ __html: html }} />
    </aside>
  );
}

function Results({ title, metrics, ctx }: { title?: string; metrics: MetricSpec[]; ctx: LiveContext }) {
  return (
    <section className="results">
      <div className="results-head">
        <span className="results-kicker">لوحة النتائج</span>
        <h3>{title ?? 'ما يقوله الحلّال الآن'}</h3>
      </div>
      <div className="metric-grid">
        {metrics.map((m) => {
          const raw = m.value(ctx);
          const value = typeof raw === 'number' ? fmt(raw, m.digits ?? 2) : raw;
          return (
            <div className={`metric ${m.accent ? 'metric-' + m.accent : ''}`} key={m.label}>
              <div className="metric-label">{m.label}</div>
              <div className="metric-value" dir="ltr">
                {value}
                {m.unit && <span>{m.unit}</span>}
              </div>
              {m.symbol && <div className="metric-sym" dir="ltr">{m.symbol}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Quiz({ question, options, answer, explain }: { question: string; options: string[]; answer: number; explain: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const correct = picked === answer;
  return (
    <section className="quiz">
      <div className="quiz-kicker">تحقّق من الفهم</div>
      <h3>{question}</h3>
      <div className="quiz-options">
        {options.map((o, i) => (
          <button
            type="button"
            key={i}
            className={`quiz-option ${picked === i ? (i === answer ? 'ok' : 'bad') : ''} ${picked !== null && i === answer ? 'ok' : ''}`}
            onClick={() => setPicked(i)}
            disabled={picked !== null}
          >
            <span className="quiz-letter">{['أ', 'ب', 'ج', 'د'][i] ?? i + 1}</span>
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className={`quiz-explain ${correct ? 'ok' : 'bad'}`}>
          <b>{correct ? 'إجابة صحيحة.' : 'ليست الإجابة الدقيقة.'}</b> {explain}
        </div>
      )}
    </section>
  );
}

export function ChapterBlock({ block, ctx }: { block: Block; ctx: LiveContext }) {
  switch (block.type) {
    case 'prose':
      return <div className="prose" dangerouslySetInnerHTML={{ __html: block.html }} />;
    case 'heading':
      return (
        <header className="section-head" id={slug(block.text)}>
          <h2>{block.text}</h2>
          {block.sub && <p>{block.sub}</p>}
        </header>
      );
    case 'dialogue':
      return <Dialogue lines={block.lines} scene={block.scene} />;
    case 'callout':
      return <Callout tone={block.tone} title={block.title} html={block.html} />;
    case 'equation':
      return <InteractiveEquation block={block.block} ctx={ctx} />;
    case 'lab':
      return (
        <section className="lab" id="lab">
          <div className="lab-head">
            <span className="lab-badge">مختبر تفاعلي</span>
            <h3>{block.title}</h3>
          </div>
          {block.intro && <p className="lab-intro">{block.intro}</p>}
          <div className="param-list">
            {block.params.map((p) => (
              <ParameterSlider key={p.key} spec={p} />
            ))}
          </div>
          {block.note && <p className="lab-note">{block.note}</p>}
        </section>
      );
    case 'results':
      return <Results title={block.title} metrics={block.metrics} ctx={ctx} />;
    case 'chart':
      return <AutoChart kind={block.chart} title={block.title} caption={block.caption} ctx={ctx} />;
    case 'table':
      return (
        <figure className="data-table">
          <table>
            <thead>
              <tr>{block.headers.map((h, i) => <th key={`${h}-${i}`}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j} dir={/[\u0600-\u06FF]/.test(c) ? 'rtl' : /[A-Za-z0-9=+−.]/.test(c) ? 'ltr' : 'rtl'}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    case 'steps':
      return (
        <section className="steps">
          {block.title && <h3>{block.title}</h3>}
          <ol>
            {block.items.map((s, i) => <li key={i}><span>{i + 1}</span><div dangerouslySetInnerHTML={{ __html: s }} /></li>)}
          </ol>
        </section>
      );
    case 'quiz':
      return <Quiz {...block} />;
    case 'summary':
      return (
        <section className="summary">
          <div className="summary-kicker">خلاصة الفصل</div>
          <h3>ما الذي يجب أن يخرج به المهندس من هنا؟</h3>
          <ul>{block.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </section>
      );
    default:
      return null;
  }
}

export function slug(text: string): string {
  return text.replace(/[^\u0621-\u064Aa-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
}

export { fmtInt };
