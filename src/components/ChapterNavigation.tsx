import { useEffect, useState } from 'react';
import { CHAPTERS, PARTS, chapterIndex, chapterMeta } from '../systems/chapterManifest.ts';

export function ChapterNavigation({
  currentId,
  onNavigate,
  progress,
}: {
  currentId: string;
  onNavigate: (id: string) => void;
  progress: number;
}) {
  const [open, setOpen] = useState(false);
  const meta = chapterMeta(currentId);
  const idx = chapterIndex(currentId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <div className="read-progress" aria-hidden>
        <span style={{ width: `${progress * 100}%` }} />
      </div>

      <header className="book-head">
        <div className="brand">
          <div className="brand-mark" aria-hidden>
            <svg viewBox="0 0 40 40" width="34" height="34">
              <path d="M4 22 L20 16 L36 22 L20 26 Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M20 6 L20 34 M12 12 L20 16 L28 12" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".7" />
              <circle cx="20" cy="22" r="2.2" fill="currentColor" />
            </svg>
          </div>
          <div className="brand-text">
            <b>هندسة الطيران · كتاب حي</b>
            <span>مختبر تصميم تفاعلي بالعربية</span>
          </div>
        </div>

        <div className="head-center">
          <span className="head-chapter">الفصل {meta.number}</span>
          <b>{meta.title}</b>
          <span className="head-part">{meta.part}</span>
        </div>

        <div className="head-actions">
          <button type="button" className="head-btn" onClick={() => onNavigate(CHAPTERS[Math.max(0, idx - 1)].id)} disabled={idx === 0} aria-label="الفصل السابق">
            →
          </button>
          <button type="button" className="head-btn" onClick={() => onNavigate(CHAPTERS[Math.min(CHAPTERS.length - 1, idx + 1)].id)} disabled={idx === CHAPTERS.length - 1} aria-label="الفصل التالي">
            ←
          </button>
          <button type="button" className="toc-btn" onClick={() => setOpen(true)}>
            <span className="toc-lines" aria-hidden><i /><i /><i /></span>
            فهرس الكتاب
          </button>
        </div>
      </header>

      {open && (
        <div className="toc-overlay" role="dialog" aria-modal="true" aria-label="فهرس الكتاب">
          <button type="button" className="toc-backdrop" onClick={() => setOpen(false)} aria-label="إغلاق الفهرس" />
          <aside className="toc-panel">
            <div className="toc-head">
              <div>
                <span className="toc-kicker">Interactive Aerospace Book</span>
                <h2>فهرس الكتاب</h2>
              </div>
              <button type="button" className="toc-close" onClick={() => setOpen(false)} aria-label="إغلاق">×</button>
            </div>

            <div className="toc-scroll">
              {PARTS.map((part) => {
                const items = CHAPTERS.filter((c) => c.part === part);
                if (!items.length) return null;
                return (
                  <section className="toc-part" key={part}>
                    <h3>{part}</h3>
                    {items.map((c) => (
                      <button
                        type="button"
                        key={c.id}
                        className={`toc-item ${c.id === currentId ? 'current' : ''}`}
                        onClick={() => {
                          onNavigate(c.id);
                          setOpen(false);
                        }}
                      >
                        <span className="toc-num">{String(c.number).padStart(2, '0')}</span>
                        <span className="toc-text">
                          <b>{c.title}</b>
                          <small>{c.kicker}</small>
                        </span>
                        <span className="toc-arrow">←</span>
                      </button>
                    ))}
                  </section>
                );
              })}
            </div>

            <div className="toc-foot">
              <p>المحرك الأصلي: <b>PlaneMod Pro</b> — Trishir Saxena (MIT). أُعيد بناؤه وتوسيعه ككتاب تعليمي.</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
