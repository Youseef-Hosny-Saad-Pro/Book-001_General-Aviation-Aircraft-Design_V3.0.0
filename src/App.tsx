import { useEffect, useMemo, useRef, useState } from 'react';
import { AircraftViewer } from './components/AircraftViewer.tsx';
import { ChapterNavigation } from './components/ChapterNavigation.tsx';
import { ChapterBlock } from './components/ChapterView.tsx';
import { useSimulation, derivedValues } from './core/SimulationState.ts';
import { useChapterManager } from './systems/ChapterManager.ts';
import { CHAPTERS, chapterIndex, chapterMeta } from './systems/chapterManifest.ts';
import type { ChapterDefinition, LiveContext } from './systems/chapterTypes.ts';

function useReadingProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const height = el.offsetHeight - window.innerHeight * 0.55;
      const p = (window.scrollY - top + window.innerHeight * 0.2) / Math.max(height, 1);
      setProgress(Math.max(0, Math.min(1, p)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ref]);
  return progress;
}

function ChapterCover({
  def,
  onReset,
  onJump,
}: {
  def: ChapterDefinition;
  onReset: () => void;
  onJump: (id: string) => void;
}) {
  const meta = chapterMeta(def.id);
  const headings = def.blocks.filter((b) => b.type === 'heading') as Array<{
    type: 'heading';
    text: string;
    sub?: string;
  }>;
  const equations = def.blocks.filter((b) => b.type === 'equation').length;
  const labs = def.blocks.filter((b) => b.type === 'lab').length;

  return (
    <header className="chapter-cover">
      <div className="cover-top">
        <span className="cover-part">{meta.part}</span>
        <span className="cover-number" aria-hidden>{String(meta.number).padStart(2, '0')}</span>
      </div>
      <div className="cover-kicker">{def.kicker}</div>
      <h1>{def.title}</h1>
      <p className="cover-sub">{def.subtitle}</p>

      <div className="cover-meta">
        <span><b>{def.readingMinutes}</b> دقيقة قراءة</span>
        <span><b>{equations}</b> معادلة حيّة</span>
        <span><b>{labs}</b> مختبر تفاعلي</span>
      </div>

      <div className="objectives">
        <div className="obj-head">
          <span>أهداف الفصل</span>
          <button type="button" className="reset-link" onClick={onReset}>إعادة ضبط الفصل</button>
        </div>
        <ul>
          {def.objectives.map((o, i) => (
            <li key={i}><span className="obj-check" aria-hidden>✓</span>{o}</li>
          ))}
        </ul>
      </div>

      {headings.length > 1 && (
        <nav className="chapter-toc" aria-label="محتويات الفصل">
          <span className="toc-label">في هذا الفصل</span>
          <div className="toc-links">
            {headings.map((h, i) => (
              <button
                type="button"
                key={i}
                onClick={() => {
                  const el = document.getElementById(h.text.replace(/[^\u0621-\u064Aa-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40));
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                {h.text}
              </button>
            ))}
          </div>
        </nav>
      )}

      <div className="cover-hint">
        <span className="hint-pulse" />
        الطائرة على اليسار حيّة (Live). كل شريط تمرير في الفصل يحرّكها فعليًا، ويمكنك النقر مرتين عليها لفتحها في نافذة مستقلة.
      </div>

      <div className="cover-next-mobile">
        <button type="button" onClick={() => onJump('lab')}>اذهب إلى المختبر ↓</button>
      </div>
    </header>
  );
}

function ChapterSkeleton() {
  return (
    <div className="skeleton">
      <div className="sk sk-sm" />
      <div className="sk sk-xl" />
      <div className="sk sk-md" />
      <div className="sk sk-lg" />
      <div className="sk sk-lg" />
      <p>جارٍ تحميل محتوى الفصل…</p>
    </div>
  );
}

export function App() {
  const { definition, loading, error, navigate, resetLab } = useChapterManager();
  const chapterId = useSimulation((s) => s.chapterId);
  const articleRef = useRef<HTMLDivElement>(null);
  const progress = useReadingProgress(articleRef);
  const [toast, setToast] = useState<string | null>(null);
  const [stageExpanded, setStageExpanded] = useState(false);

  const config = useSimulation((s) => s.config);
  const flight = useSimulation((s) => s.flight);
  const output = useSimulation((s) => s.output);

  const ctx: LiveContext = useMemo(
    () => ({
      config,
      flight,
      output,
      derived: derivedValues(config, flight, output),
    }),
    [config, flight, output],
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const idx = chapterIndex(chapterId);
  const prev = idx > 0 ? CHAPTERS[idx - 1] : null;
  const next = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  const handleReset = () => {
    resetLab();
    setToast('تمت إعادة ضبط الفصل إلى سيناريو البداية.');
  };

  const jump = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="book-app">
      <ChapterNavigation currentId={chapterId} onNavigate={navigate} progress={progress} />

      <main className="book-main">
        <div className="article-col">
          {error ? (
            <div className="error-card">
              <h2>تعذّر فتح الفصل</h2>
              <p>{error}</p>
              <button type="button" onClick={() => navigate('chapter-01')}>العودة إلى الفصل الأول</button>
            </div>
          ) : loading && !definition ? (
            <ChapterSkeleton />
          ) : definition ? (
            <>
              <ChapterCover def={definition} onReset={handleReset} onJump={jump} />
              <article className="chapter-article" ref={articleRef}>
                {definition.blocks.map((block, i) => (
                  <ChapterBlock block={block} ctx={ctx} key={i} />
                ))}

                <div className="chapter-signoff">
                  <div className="signoff-mark">✈</div>
                  <p>
                    كل رقم على هذه الصفحة جاء من نفس الحلّال (Solver) الذي يحرّك الطائرة على اليسار.
                    لا بطاقة تحسب بطريقة، ولا مخطط يرسم بطريقة أخرى.
                  </p>
                </div>
              </article>

              <footer className="chapter-footer">
                <div className="next-grid">
                  {prev ? (
                    <button type="button" className="next-card prev" onClick={() => navigate(prev.id)}>
                      <span>الفصل السابق</span>
                      <b>{prev.number}. {prev.title}</b>
                    </button>
                  ) : <div />}
                  {next ? (
                    <button type="button" className="next-card" onClick={() => navigate(next.id)}>
                      <span>الفصل التالي</span>
                      <b>{next.number}. {next.title}</b>
                      <i>←</i>
                    </button>
                  ) : (
                    <div className="next-card done">
                      <span>نهاية الرحلة الحالية</span>
                      <b>الكتاب قابل للتوسّع: أضف فصلًا جديدًا دون لمس المحرك.</b>
                    </div>
                  )}
                </div>

                <div className="attribution">
                  <p>
                    المحرك الهندسي والطائرة والحظيرة مأخوذة من <b>PlaneMod Pro</b> للمهندس
                    Trishir Saxena بموجب رخصة MIT. أُعيدت هيكلتها كوحدات مشتركة، وأُضيفت
                    طبقة تعليمية عربية ومختبرات ومعادلات حيّة.
                  </p>
                  <span className="mono">Engine: React Three Fiber · VLM: TypeScript · Math: KaTeX</span>
                </div>
              </footer>
            </>
          ) : null}
        </div>

        <aside
          className={`stage-col${stageExpanded ? ' is-expanded' : ''}`}
          aria-label="الحظيرة ثلاثية الأبعاد (3D Hangar)"
          onClick={(e) => {
            if (stageExpanded && e.target === e.currentTarget) {
              setStageExpanded(false);
            }
          }}
        >
          <AircraftViewer
            expanded={stageExpanded}
            onToggleExpand={() => setStageExpanded((v) => !v)}
            onCloseExpand={() => setStageExpanded(false)}
          />
        </aside>
      </main>

      {loading && definition && <div className="load-bar" aria-hidden />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
