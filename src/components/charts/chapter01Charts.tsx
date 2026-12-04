import { useMemo, useState } from 'react';
import type { CSSProperties, ComponentType, ReactElement } from 'react';

const cardShellStyle: CSSProperties = {
  background: 'var(--bg-soft, #0e151c)',
  border: '1px solid var(--line, rgba(220,235,245,0.09))',
  borderRadius: '12px',
  padding: '16px',
  color: 'var(--text, #e9f0f5)',
  fontFamily: 'var(--font-body, "Tajawal", sans-serif)',
  direction: 'rtl',
};

const panelStyle: CSSProperties = {
  background: 'var(--surface, #121a22)',
  border: '1px solid var(--line, rgba(220,235,245,0.09))',
  borderRadius: '10px',
  padding: '12px 14px',
  marginTop: '12px',
};

const btnStyle = (active: boolean): CSSProperties => ({
  background: active ? 'rgba(111, 211, 195, 0.16)' : 'var(--surface-2, #17212b)',
  color: active ? 'var(--accent, #6fd3c3)' : 'var(--text, #e9f0f5)',
  border: `1px solid ${active ? 'var(--accent, #6fd3c3)' : 'var(--line-strong, rgba(220,235,245,0.18))'}`,
  borderRadius: '8px',
  padding: '7px 12px',
  fontSize: '12px',
  fontWeight: active ? 700 : 500,
  cursor: 'pointer',
  minHeight: '36px',
  fontFamily: 'inherit',
  transition: 'border-color 0.15s ease, background-color 0.15s ease',
});

const tabularStyle: CSSProperties = {
  fontFamily: 'var(--font-mono, "IBM Plex Mono", monospace)',
  fontVariantNumeric: 'tabular-nums',
};

/* ============================================================================
   1. DesignProcessFlow (Fig 1-1)
   ============================================================================ */
interface FlowPhase {
  id: string;
  title: string;
  english: string;
  color: string;
  desc: string;
}

const FLOW_PHASES: FlowPhase[] = [
  {
    id: 'req',
    title: '١. المتطلبات',
    english: 'Requirements',
    color: '#5b8cf5',
    desc: 'تحديد المهمة (Mission) وطلب تقديم العروض (RFP) والقيود التشغيلية والتنظيمية الأولية.',
  },
  {
    id: 'con',
    title: '٢. التصميم المفاهيمي',
    english: 'Conceptual Design',
    color: '#6fd3c3',
    desc: 'التحجيم الأولي، مخطط القيود، الأوزان، اختيار التكوين في الخطوة 10، والسطح الخارجي الأولي.',
  },
  {
    id: 'pre',
    title: '٣. التصميم الأولي',
    english: 'Preliminary Design',
    color: '#3fc98b',
    desc: 'العمل الهندسي لطائرة إثبات المفهوم (POC): مسارات الأحمال، الأوزان التفصيلية، وفحص الاستقرار.',
  },
  {
    id: 'det',
    title: '٤. التصميم التفصيلي',
    english: 'Detail Design',
    color: '#f0a83f',
    desc: 'تصميم القطع المفردة، تكامل الأنظمة، نماذج Iron-bird، وإعداد رسومات الإنتاج.',
  },
  {
    id: 'fab',
    title: '٥. التصنيع',
    english: 'Fabrication',
    color: '#e05a92',
    desc: 'بناء القوالب والأدوات وتصنيع المكونات وتجميع طائرة POC ثم اختبارات القبول.',
  },
];

export function DesignProcessFlow(): ReactElement {
  const [showOverlap, setShowOverlap] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('con');

  const selected = useMemo(
    () => FLOW_PHASES.find((p) => p.id === selectedId) ?? FLOW_PHASES[0],
    [selectedId],
  );

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 1-1: المسار الأولي المبسط (Elementary Outline) مقابل التداخل الفعلي في الصناعة
        </div>
        <button
          type="button"
          onClick={() => setShowOverlap((v) => !v)}
          style={btnStyle(showOverlap)}
        >
          {showOverlap ? 'إخفاء التداخل (عرض خطي مبسط)' : 'إظهار التداخل الواقعي في الصناعة (Show Overlap)'}
        </button>
      </div>

      <svg viewBox="0 0 640 175" role="img" aria-label="مخطط مراحل عملية التصميم (الشكل 1-1)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="167" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {FLOW_PHASES.map((p, i) => {
          const x = showOverlap ? 24 + i * 96 : 18 + i * 124;
          const w = showOverlap ? 132 : 108;
          const y = showOverlap ? 22 + (i % 2) * 52 : 52;
          const h = 56;
          const isSel = p.id === selectedId;
          return (
            <g key={p.id} onClick={() => setSelectedId(p.id)} style={{ cursor: 'pointer' }}>
              {!showOverlap && i < FLOW_PHASES.length - 1 && (
                <line
                  x1={x + w}
                  y1={y + h / 2}
                  x2={x + 124}
                  y2={y + h / 2}
                  stroke="#6fd3c3"
                  strokeWidth="1.8"
                  strokeDasharray="3 2"
                />
              )}
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="8"
                fill={isSel ? 'rgba(111,211,195,0.16)' : 'rgba(23,33,43,0.92)'}
                stroke={isSel ? p.color : 'rgba(220,235,245,0.2)'}
                strokeWidth={isSel ? 2 : 1}
              />
              <text x={x + w / 2} y={y + 24} fill="#e9f0f5" fontSize="11" fontWeight="700" textAnchor="middle">
                {p.title}
              </text>
              <text x={x + w / 2} y={y + 42} fill={p.color} fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                {p.english}
              </text>
            </g>
          );
        })}
        <text x="320" y="156" fill="#a9bcc9" fontSize="10" textAnchor="middle">
          {showOverlap
            ? 'لا يوجد تاريخ فاصل صارم: يتداخل التصنيع والهيكل مع التصميم الأولي لتوظيف القوى العاملة بكفاءة.'
            : 'انقر على أي مرحلة لقراءة تفاصيلها أو فعّل خيار التداخل لمقارنة النظرية بالتطبيق الصناعي.'}
        </text>
      </svg>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <strong style={{ color: selected.color, fontSize: '14px' }}>
            {selected.title} ({selected.english})
          </strong>
          <span style={{ fontSize: '11px', color: 'var(--faint, #7e93a3)' }}>
            {showOverlap ? 'وضع التداخل الصناعي (Overlapped Mode)' : 'وضع التسلسل الخطي (Linear Mode)'}
          </span>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: '13px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          {selected.desc}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   2. TorenbeekProcess (Fig 1-2)
   ============================================================================ */
interface BarTask {
  id: string;
  label: string;
  start: number;
  end: number;
  color: string;
  detail: string;
}

const TORENBEEK_BARS: BarTask[] = [
  { id: 'req', label: 'المتطلبات وRFP', start: 0, end: 18, color: '#5b8cf5', detail: 'تحديد المهمة، سوق الطيران العام، وسقوف التكلفة والمدى.' },
  { id: 'con', label: 'التصميم المفاهيمي (Conceptual)', start: 8, end: 38, color: '#6fd3c3', detail: 'تقييم التكوينات وتحجيم الأسطح والأوزان حتى موافقة الانطلاق (Go-Ahead).' },
  { id: 'pre', label: 'التصميم الأولي (Preliminary)', start: 26, end: 64, color: '#3fc98b', detail: 'تحسين الخطوط الخارجية (OML) واختبار الاستقرار والأنظمة حتى تجميد التكوين.' },
  { id: 'det', label: 'التصميم التفصيلي (Detail)', start: 42, end: 84, color: '#f0a83f', detail: 'يبدأ بالتوازي مع التصميم الأولي لإصدار رسومات الإنتاج وتكامل الهيكل.' },
  { id: 'fab', label: 'التصنيع والأدوات (Fabrication)', start: 56, end: 94, color: '#e05a92', detail: 'بناء قوالب الإنتاج وتنسيق الموردين وتجميع الهيكل.' },
  { id: 'cert', label: 'الاختبار والاعتماد (Certification)', start: 72, end: 100, color: '#a78bfa', detail: 'اختبارات الطيران لإصدار شهادة النوع (TC) وبدء التسليم.' },
];

const TORENBEEK_MILESTONES = [
  { id: 'go', pct: 34, label: 'موافقة الانطلاق (Go-Ahead)', note: 'تمنح الإدارة الضوء الأخضر والتمويل لبناء النموذج الأولي.' },
  { id: 'freeze', pct: 62, label: 'تجميد التكوين (Configuration Freeze)', note: 'إيقاف أي تعديل على خط القالب الخارجي (OML) لضمان استقرار عمل الهياكل.' },
  { id: 'tc', pct: 98, label: 'شهادة النوع (TC)', note: 'إثبات الصلاحية للطيران واعتماد التصميم للإنتاج التجاري.' },
];

export function TorenbeekProcess(): ReactElement {
  const [activeId, setActiveId] = useState<string>('freeze');

  const activeInfo = useMemo(() => {
    const m = TORENBEEK_MILESTONES.find((item) => item.id === activeId);
    if (m) return { title: m.label, text: m.note, color: '#f0a83f' };
    const b = TORENBEEK_BARS.find((item) => item.id === activeId) ?? TORENBEEK_BARS[0];
    return { title: b.label, text: b.detail, color: b.color };
  }, [activeId]);

  return (
    <div style={cardShellStyle}>
      <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)', marginBottom: '10px' }}>
        الشكل 1-2: منهجية تورنبيك (Torenbeek) — تداخل المراحل والمعالم الحرجة (انقر على الشريط أو المعلم)
      </div>

      <svg viewBox="0 0 640 245" role="img" aria-label="منهجية تورنبيك للتصميم (الشكل 1-2)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="237" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 25, 50, 75, 100].map((tick) => {
          const x = 185 + (tick / 100) * 425;
          return (
            <g key={tick}>
              <line x1={x} y1="26" x2={x} y2="194" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
              <text x={x} y="210" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                {tick}%
              </text>
            </g>
          );
        })}

        {TORENBEEK_BARS.map((bar, idx) => {
          const y = 32 + idx * 26;
          const x = 185 + (bar.start / 100) * 425;
          const w = ((bar.end - bar.start) / 100) * 425;
          const selected = activeId === bar.id;
          return (
            <g key={bar.id} onClick={() => setActiveId(bar.id)} style={{ cursor: 'pointer' }}>
              <text x="175" y={y + 13} fill={selected ? '#ffffff' : '#cbd5e1'} fontSize="10.5" fontWeight={selected ? '700' : '400'} textAnchor="end">
                {bar.label}
              </text>
              <rect x="185" y={y} width="425" height="18" rx="4" fill="rgba(255,255,255,0.03)" />
              <rect
                x={x}
                y={y}
                width={w}
                height="18"
                rx="4"
                fill={bar.color}
                opacity={selected ? 0.95 : 0.72}
                stroke={selected ? '#ffffff' : 'none'}
                strokeWidth={selected ? 1.5 : 0}
              />
            </g>
          );
        })}

        {TORENBEEK_MILESTONES.map((m) => {
          const x = 185 + (m.pct / 100) * 425;
          const selected = activeId === m.id;
          return (
            <g key={m.id} onClick={() => setActiveId(m.id)} style={{ cursor: 'pointer' }}>
              <line x1={x} y1="22" x2={x} y2="196" stroke={selected ? '#ffffff' : '#f0a83f'} strokeWidth={selected ? 2 : 1.4} strokeDasharray="4 3" />
              <polygon points={`${x},14 ${x - 6},24 ${x + 6},24`} fill={selected ? '#ffffff' : '#f0a83f'} />
              <text x={x} y="230" fill={selected ? '#ffffff' : '#f0a83f'} fontSize="9.5" fontWeight="700" textAnchor="middle">
                {m.id === 'go' ? 'Go-Ahead' : m.id === 'freeze' ? 'Config Freeze' : 'TC'}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={panelStyle}>
        <strong style={{ color: activeInfo.color, fontSize: '13.5px' }}>{activeInfo.title}</strong>
        <p style={{ margin: '5px 0 0', fontSize: '12.5px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          {activeInfo.text}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   3. GADesignProcess (Fig 1-3)
   ============================================================================ */
export function GADesignProcess(): ReactElement {
  const [omlVersions, setOmlVersions] = useState<number>(3);

  const stages = [
    { name: 'المتطلبات (Requirements)', s: 0, e: 16, c: '#5b8cf5' },
    { name: 'التصميم المفاهيمي (Conceptual)', s: 8, e: 34, c: '#6fd3c3' },
    { name: 'التكرار على OML وبناء POC', s: 24, e: 68, c: '#3fc98b' },
    { name: 'التصميم التفصيلي للهيكل والأنظمة', s: 36, e: 86, c: '#f0a83f' },
    { name: 'اختبار الطيران والتعديل (POC Test)', s: 58, e: 100, c: '#e05a92' },
  ];

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 1-3: مسار الطيران العام (GA) وإصدارات خط القالب الخارجي المتكررة (OML v1 … vN)
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
          <span>عدد إصدارات OML (N):</span>
          <input
            type="range"
            min={1}
            max={6}
            step={1}
            value={omlVersions}
            onChange={(e) => setOmlVersions(Number(e.target.value))}
            aria-label="عدد إصدارات خط القالب الخارجي"
          />
          <span style={{ ...tabularStyle, color: 'var(--accent, #6fd3c3)', fontWeight: 700 }}>N = {omlVersions}</span>
        </label>
      </div>

      <svg viewBox="0 0 640 220" role="img" aria-label="عملية تصميم طائرات الطيران العام مع دورات تكرار OML" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="212" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {stages.map((st, idx) => {
          const y = 30 + idx * 30;
          const x = 195 + (st.s / 100) * 415;
          const w = ((st.e - st.s) / 100) * 415;
          return (
            <g key={st.name}>
              <text x="185" y={y + 13} fill="#cbd5e1" fontSize="10.5" textAnchor="end">{st.name}</text>
              <rect x="195" y={y} width="415" height="18" rx="4" fill="rgba(255,255,255,0.03)" />
              <rect x={x} y={y} width={w} height="18" rx="4" fill={st.c} opacity="0.8" />
            </g>
          );
        })}

        {Array.from({ length: omlVersions }, (_, i) => {
          const frac = omlVersions === 1 ? 0.56 : 0.30 + (i / (omlVersions - 1)) * 0.36;
          const x = 195 + frac * 415;
          const isFinal = i === omlVersions - 1;
          return (
            <g key={`oml-${i}`}>
              <line x1={x} y1="22" x2={x} y2="180" stroke={isFinal ? '#6fd3c3' : '#f0a83f'} strokeWidth={isFinal ? 2 : 1.2} strokeDasharray={isFinal ? undefined : '3 3'} />
              <circle cx={x} cy="186" r="5" fill={isFinal ? '#6fd3c3' : '#f0a83f'} />
              <text x={x} y="203" fill={isFinal ? '#6fd3c3' : '#cbd5e1'} fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                {isFinal ? `OML v${i + 1} (Freeze)` : `OML v${i + 1}`}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={panelStyle}>
        <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          يتم ترقيم كل تحديث للشكل الخارجي من <b style={{ color: 'var(--text)' }}>OML v1</b> إلى{' '}
          <b style={{ color: 'var(--accent)' }}>OML v{omlVersions} (التجميد النهائي)</b> ليعمل فريق الهياكل والأنظمة الداخلية على أحدث نسخة دون توقف، حتى عند ظهور تغييرات طارئة كزيادة وزن المحرك وإعادة تشكيل غطاء المحرك (Cowling) لضبط مركز الثقل (CG).
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   4. GADevelopmentTimeline (Fig 1-4)
   ============================================================================ */
interface TimelinePhase {
  label: string;
  startM: number;
  endM: number;
  color: string;
}

const TIMELINE_PHASES: TimelinePhase[] = [
  { label: '١. المفهوم والمتطلبات (Concept & RFP)', startM: 0, endM: 9, color: '#5b8cf5' },
  { label: '٢. التصميم المفاهيمي (Conceptual)', startM: 6, endM: 18, color: '#6fd3c3' },
  { label: '٣. التصميم الأولي لـ POC', startM: 15, endM: 36, color: '#3fc98b' },
  { label: '٤. بناء وتجميع طائرة POC غير المطابقة', startM: 28, endM: 44, color: '#f0a83f' },
  { label: '٥. اختبارات POC وتوسيع الغلاف', startM: 42, endM: 60, color: '#e05a92' },
  { label: '٦. النماذج المطابقة والاعتماد (Conforming)', startM: 52, endM: 80, color: '#a78bfa' },
  { label: '٧. شهادة النوع TC وبدء التسليم', startM: 74, endM: 84, color: '#38bdf8' },
];

const TIMELINE_MILESTONES = [
  { id: 'go', month: 18, label: 'Go-Ahead (الشهر 18)', desc: 'موافقة الإدارة وتمويل تصنيع النموذج الأولي غير المطابق.' },
  { id: 'freeze', month: 36, label: 'OML Freeze (الشهر 36)', desc: 'تجميد السطح الخارجي النهائي لبدء أدوات الإنتاج.' },
  { id: 'maiden', month: 42, label: 'Maiden Flight (الشهر 42)', desc: 'الرحلة الأولى لطائرة إثبات المفهوم (POC) بشهادة تجريبية.' },
  { id: 'tc', month: 84, label: 'Type Certificate (الشهر 84)', desc: 'إصدار شهادة النوع (TC) بعد ~7 سنوات من الانطلاق.' },
];

export function GADevelopmentTimeline(): ReactElement {
  const [fleetMode, setFleetMode] = useState<'ga' | 'commuter'>('ga');
  const [selectedM, setSelectedM] = useState<string>('maiden');

  const ms = useMemo(
    () => TIMELINE_MILESTONES.find((m) => m.id === selectedM) ?? TIMELINE_MILESTONES[0],
    [selectedM],
  );

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 1-4: الجدول الزمني النموذجي لتطوير طائرة طيران عام (~84 شهراً / 7 سنوات)
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button type="button" onClick={() => setFleetMode('ga')} style={btnStyle(fleetMode === 'ga')}>
            LSA / GA خفيفة (نموذجان)
          </button>
          <button type="button" onClick={() => setFleetMode('commuter')} style={btnStyle(fleetMode === 'commuter')}>
            Commuter إقليمية (4–6 نماذج)
          </button>
        </div>
      </div>

      <svg viewBox="0 0 640 260" role="img" aria-label="الجدول الزمني لتطوير طائرة GA لمدة 84 شهراً" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="252" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 12, 24, 36, 48, 60, 72, 84].map((m) => {
          const x = 205 + (m / 84) * 410;
          return (
            <g key={m}>
              <line x1={x} y1="24" x2={x} y2="215" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
              <text x={x} y="230" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                {m}m
              </text>
            </g>
          );
        })}

        {TIMELINE_PHASES.map((ph, idx) => {
          const y = 30 + idx * 26;
          const x = 205 + (ph.startM / 84) * 410;
          const w = ((ph.endM - ph.startM) / 84) * 410;
          return (
            <g key={ph.label}>
              <text x="196" y={y + 13} fill="#cbd5e1" fontSize="10" textAnchor="end">{ph.label}</text>
              <rect x="205" y={y} width="410" height="17" rx="4" fill="rgba(255,255,255,0.03)" />
              <rect x={x} y={y} width={w} height="17" rx="4" fill={ph.color} opacity="0.82" />
            </g>
          );
        })}

        {TIMELINE_MILESTONES.map((m) => {
          const x = 205 + (m.month / 84) * 410;
          const isSel = selectedM === m.id;
          return (
            <g key={m.id} onClick={() => setSelectedM(m.id)} style={{ cursor: 'pointer' }}>
              <line x1={x} y1="20" x2={x} y2="215" stroke={isSel ? '#ffffff' : '#f0a83f'} strokeWidth={isSel ? 2 : 1.2} strokeDasharray="3 3" />
              <circle cx={x} cy="16" r="5" fill={isSel ? '#ffffff' : '#f0a83f'} />
            </g>
          );
        })}
      </svg>

      <div style={{ ...panelStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <strong style={{ color: 'var(--warn, #f0a83f)', fontSize: '13.5px' }}>{ms.label}</strong>
          <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>{ms.desc}</p>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--accent, #6fd3c3)' }}>
          {fleetMode === 'ga'
            ? 'الأسطول التجريبي: نموذجان غير مطابقين (Experimental) + نموذج مطابق للاعتماد'
            : 'الأسطول التجريبي: 4 إلى 6 نماذج مطابقة لاختبارات الكلال والأنظمة والاعتماد'}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. ConceptualAlgorithm (Fig 1-11 — 27-step explorer)
   ============================================================================ */
interface AlgorithmStep {
  step: number;
  title: string;
  english: string;
  phase: string;
  desc: string;
  loopNote?: string;
}

const ALGORITHM_STEPS: AlgorithmStep[] = [
  { step: 1, title: 'فهم المتطلبات والمهمة واللوائح', english: 'Requirements & Mission', phase: 'التهيئة والتحجيم (1–9)', desc: 'تحديد الدور، المدى، السرعة، الحمولة، وأسس الاعتماد التنظيمية.' },
  { step: 2, title: 'دراسة الطائرات المنافسة', english: 'Competitor Database', phase: 'التهيئة والتحجيم (1–9)', desc: 'تقييم التكوينات السائدة وتحديد منهجية الدفع (مروحة، توربيني، نفاث).' },
  { step: 3, title: 'تقدير التكاليف والجدوى', english: 'Cost & Break-even', phase: 'التهيئة والتحجيم (1–9)', desc: 'حساب تكاليف التطوير والتصنيع لإنتاج 5 سنوات ونقطة التعادل.' },
  { step: 4, title: 'إنشاء مخطط القيود', english: 'Constraint Diagram', phase: 'التهيئة والتحجيم (1–9)', desc: 'رسم قيود الإقلاع والتسلق والانهيار والسرعة القصوى على منحنى (W/S, T/W).' },
  { step: 5, title: 'اختيار نقطة التصميم', english: 'Select W/S & T/W', phase: 'التهيئة والتحجيم (1–9)', desc: 'انتقاء تحميل الجناح ونسبة الدفع أو القدرة إلى الوزن من منطقة التصميم الممكنة.' },
  { step: 6, title: 'تقدير الوزن الأولي', english: 'Initial Weight Ratios', phase: 'التهيئة والتحجيم (1–9)', desc: 'تقدير الوزن الإجمالي والفارغ باستخدام النسب التاريخية وتحليل المهمة.' },
  { step: 7, title: 'تحجيم مساحة الجناح والمحرك', english: 'Initial Wing Area & Power', phase: 'التهيئة والتحجيم (1–9)', desc: 'حساب S_ref والقدرة المطلوبة مع احترام قيود سرعة الانهيار (61 أو 45 KCAS).' },
  { step: 8, title: 'تحجيم أسطح الذيل', english: 'Tail Sizing (V_HT, V_VT)', phase: 'التهيئة والتحجيم (1–9)', desc: 'تقدير مساحات ومواقع الذيل الأفقي والرأسي باستخدام معاملات حجم الذيل.' },
  { step: 9, title: 'تخطيط هندسة الجناح والمقاطع', english: 'Wing Planform & Airfoils', phase: 'التهيئة والتحجيم (1–9)', desc: 'تحديد نسبة الاستطالة AR والاستدقاق TR والكنف والتحدب والالتواء واختيار المقطع.' },
  { step: 10, title: 'رسم التكوينات واختيار المرشح', english: 'Sketch Candidate Configs', phase: 'التكوين والأوزان (10–14)', desc: 'أول خطوة للرسم بعد توفر الأبعاد الأولية؛ مقارنة التكوينات واختيار المرشح.', loopNote: 'بوابة العودة من الخطوة 23 إذا فشل التقييم.' },
  { step: 11, title: 'توصيف المحرك والدفع', english: 'Engine Selection', phase: 'التكوين والأوزان (10–14)', desc: 'اختيار نوع المحرك، عدده، خصائصه، وموقعه على الهيكل.' },
  { step: 12, title: 'حساب الوزن الدقيق والوقود', english: 'Detailed Weight & Fuel', phase: 'التكوين والأوزان (10–14)', desc: 'حساب الوزن الفارغ والإجمالي ووزن الوقود بالطرق الإحصائية والمباشرة.' },
  { step: 13, title: 'مركز الثقل وعزوم القصور', english: 'CG & Moments of Inertia', phase: 'التكوين والأوزان (10–14)', desc: 'رسم سحابة التحميل (CG Loading Cloud) وحركة CG مع حرق الوقود.' },
  { step: 14, title: 'تحديد غلاف مركز الثقل', english: 'Candidate CG Envelope', phase: 'التكوين والأوزان (10–14)', desc: 'حصر الحدود الأمامية والخلفية المسموحة لمركز الثقل.' },
  { step: 15, title: 'تخطيط جسم الطائرة', english: 'Fuselage Space Claims', phase: 'الاستقرار والتحسين (15–23)', desc: 'تخصيص حجوم الركاب والأمتعة وقمرة القيادة والأنظمة ومعدات الهبوط.' },
  { step: 16, title: 'تحليل الاستقرار الساكن والديناميكي', english: 'S&C Analysis (VLM)', phase: 'الاستقرار والتحسين (15–23)', desc: 'حساب نقطة التعادل NP والهامش الساكن SM والأنماط الديناميكية.', loopNote: 'حلقة الاستقرار: إن لم يتقارب الأداء، عد للخطوة 17.' },
  { step: 17, title: 'تعديل هندسة الذيل والجناح', english: 'Modify Tail & Wing', phase: 'الاستقرار والتحسين (15–23)', desc: 'تكبير أو تحريك الذيل أو الجناح لتحقيق استقرار طولي واتجاهي مقبول.', loopNote: 'يرتبط تكرارياً بالخطوة 16.' },
  { step: 18, title: 'تقييم الأنظمة ومعدات الهبوط', english: 'Loads, Control & Gear', phase: 'الاستقرار والتحسين (15–23)', desc: 'فحص مسارات الأحمال، نظام التحكم، زاوية التحدب، وأجهزة الرفع العالي ومعدات الهبوط.' },
  { step: 19, title: 'تعديل خصائص الانهيار', english: 'Benign Stall Tuning', phase: 'الاستقرار والتحسين (15–23)', desc: 'ضبط Washout والمقاطع والشرائح لضمان انهيار يبدأ عند جذر الجناح.' },
  { step: 20, title: 'تحليل الكبح التفصيلي', english: 'Detailed Drag Build-up', phase: 'الاستقرار والتحسين (15–23)', desc: 'صقل السطوح وإضافة أغطية الاتصال (Fairings) لتقليل انفصال التدفق والكبح الطفيلي.' },
  { step: 21, title: 'تحليل الأداء الشامل والحساسية', english: 'Performance & Sensitivity', phase: 'الاستقرار والتحسين (15–23)', desc: 'حساب الإقلاع والتسلق والمدى والهبوط ومنحنى الحمولة مقابل المدى.' },
  { step: 22, title: 'التحسين والتنقيح الشامل', english: 'Optimize & Refine', phase: 'الاستقرار والتحسين (15–23)', desc: 'تحسين المعاملات المتعارضة لرفع الكفاءة وخفض الوزن والتكلفة.' },
  { step: 23, title: 'بوابة المراجعة التنظيمية', english: 'Regulatory & Mission Gate', phase: 'الاستقرار والتحسين (15–23)', desc: 'اختبار الأسئلة الثلاثة: هل تستوفي اللوائح، المتطلبات، والمهمة؟ وإلا العودة للخطوة 10.', loopNote: 'إذا كانت الإجابة لا ← العودة إلى الخطوة 10.' },
  { step: 24, title: 'تجميد خط القالب الخارجي', english: 'Freeze OML (Solid Model)', phase: 'التجميد والانتقال (24–27)', desc: 'اعتماد مجسم CAD مضبوط الوثائق ومنع التعديلات الهندسية الخارجية.' },
  { step: 25, title: 'إنشاء مخطط السرعة-الحمل', english: 'V-n Diagram', phase: 'التجميد والانتقال (24–27)', desc: 'رسم غلاف المناورة والعواصف الهيكلية عند الحدود التشغيلية.' },
  { step: 26, title: 'تحليل الأحمال التفصيلي', english: 'Detailed Load Analysis', phase: 'التجميد والانتقال (24–27)', desc: 'توزيع الأحمال على الأضلاع والعوارض والهيكل الداخلي.' },
  { step: 27, title: 'الانتقال للتصميم الأولي', english: 'Move to Preliminary Design', phase: 'التجميد والانتقال (24–27)', desc: 'ختام الخوارزمية المفاهيمية والبدء في هندسة طائرة POC.' },
];

export function ConceptualAlgorithm(): ReactElement {
  const [selectedStep, setSelectedStep] = useState<number>(10);
  const current = useMemo(
    () => ALGORITHM_STEPS.find((s) => s.step === selectedStep) ?? ALGORITHM_STEPS[0],
    [selectedStep],
  );

  return (
    <div style={cardShellStyle}>
      <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)', marginBottom: '10px' }}>
        الشكل 1-11: مستكشف خوارزمية التصميم المفاهيمي التفاعلي (27 خطوة لبارنويل المحدّثة)
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(46px, 1fr))', gap: '6px' }}>
        {ALGORITHM_STEPS.map((s) => {
          const isSel = s.step === selectedStep;
          const isLoop = Boolean(s.loopNote);
          return (
            <button
              key={s.step}
              type="button"
              onClick={() => setSelectedStep(s.step)}
              style={{
                ...btnStyle(isSel),
                padding: '6px 4px',
                textAlign: 'center',
                ...tabularStyle,
                borderColor: isSel ? 'var(--accent, #6fd3c3)' : isLoop ? 'rgba(240, 168, 63, 0.5)' : 'var(--line-strong)',
              }}
              title={s.title}
            >
              {s.step}
            </button>
          );
        })}
      </div>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '11.5px', color: 'var(--faint, #7e93a3)' }}>{current.phase}</span>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setSelectedStep((n) => Math.max(1, n - 1))}
              style={btnStyle(false)}
              disabled={selectedStep <= 1}
            >
              السابق
            </button>
            <button
              type="button"
              onClick={() => setSelectedStep((n) => Math.min(27, n + 1))}
              style={btnStyle(false)}
              disabled={selectedStep >= 27}
            >
              التالي
            </button>
          </div>
        </div>
        <h4 style={{ margin: '8px 0 4px', fontSize: '15px', color: 'var(--accent, #6fd3c3)' }}>
          الخطوة {current.step}: {current.title} ({current.english})
        </h4>
        <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          {current.desc}
        </p>
        {current.loopNote && (
          <p style={{ margin: '8px 0 0', fontSize: '12px', color: 'var(--warn, #f0a83f)', fontWeight: 600 }}>
            مسار التكرار: {current.loopNote}
          </p>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   6. GanttOverlap (Fig 1-19)
   ============================================================================ */
interface GanttTask {
  id: string;
  label: string;
  duration: number;
  color: string;
}

const GANTT_TASKS: GanttTask[] = [
  { id: 'W1', label: 'W1: المتطلبات والمنافسون', duration: 3, color: '#5b8cf5' },
  { id: 'W2', label: 'W2: تقدير التكلفة والأوزان', duration: 4, color: '#6fd3c3' },
  { id: 'W3', label: 'W3: مخطط القيود والتحجيم', duration: 4, color: '#3fc98b' },
  { id: 'W4', label: 'W4: تخطيط الجناح والذيل والجسم', duration: 5, color: '#f0a83f' },
  { id: 'W5', label: 'W5: تحليل الاستقرار S&C وVLM', duration: 5, color: '#e05a92' },
  { id: 'W6', label: 'W6: تحليل الكبح والأداء', duration: 4, color: '#a78bfa' },
  { id: 'W7', label: 'W7: المراجعة وتجميد OML', duration: 3, color: '#38bdf8' },
];

export function GanttOverlap(): ReactElement {
  const [overlapPct, setOverlapPct] = useState<number>(25);

  const computed = useMemo(() => {
    let cur = 0;
    const rows = GANTT_TASKS.map((t, idx) => {
      const start = idx === 0 ? 0 : Math.max(0, cur - (GANTT_TASKS[idx - 1].duration * overlapPct) / 100);
      const end = start + t.duration;
      cur = end;
      return { ...t, start, end };
    });
    const seqTotal = GANTT_TASKS.reduce((acc, t) => acc + t.duration, 0);
    const actualTotal = rows[rows.length - 1].end;
    const savedPct = ((seqTotal - actualTotal) / seqTotal) * 100;
    return { rows, seqTotal, actualTotal, savedPct };
  }, [overlapPct]);

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 1-19: مخطط جانت التفاعلي وأثر التداخل المتوازي (Fast-Tracking Overlap)
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12px' }}>
          <span>نسبة التداخل (Overlap):</span>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={overlapPct}
            onChange={(e) => setOverlapPct(Number(e.target.value))}
            aria-label="نسبة التداخل في مخطط جانت"
          />
          <span style={{ ...tabularStyle, color: 'var(--accent, #6fd3c3)', fontWeight: 700 }}>{overlapPct}%</span>
        </label>
      </div>

      <svg viewBox="0 0 640 245" role="img" aria-label="مخطط جانت للمهام السبع (الشكل 1-19)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="237" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 7, 14, 21, 28].map((w) => {
          const x = 195 + (w / computed.seqTotal) * 415;
          return (
            <g key={w}>
              <line x1={x} y1="22" x2={x} y2="212" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
              <text x={x} y="228" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                W{w}
              </text>
            </g>
          );
        })}

        {computed.rows.map((r, i) => {
          const y = 28 + i * 26;
          const x = 195 + (r.start / computed.seqTotal) * 415;
          const w = (r.duration / computed.seqTotal) * 415;
          return (
            <g key={r.id}>
              <text x="185" y={y + 13} fill="#cbd5e1" fontSize="10" textAnchor="end">{r.label}</text>
              <rect x="195" y={y} width="415" height="17" rx="4" fill="rgba(255,255,255,0.03)" />
              <rect x={x} y={y} width={w} height="17" rx="4" fill={r.color} opacity="0.86" />
              <text x={x + w + 5} y={y + 12} fill="#a9bcc9" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                {r.start.toFixed(1)}–{r.end.toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ ...panelStyle, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', fontSize: '12.5px' }}>
        <span>المدة المتسلسلة (0% تداخل): <b style={tabularStyle}>{computed.seqTotal} أسبوعاً</b></span>
        <span>المدة المضغوطة الحالية: <b style={{ ...tabularStyle, color: 'var(--accent)' }}>{computed.actualTotal.toFixed(1)} أسبوعاً</b></span>
        <span>الزمن الموفَّر: <b style={{ ...tabularStyle, color: 'var(--thrust)' }}>{computed.savedPct.toFixed(1)}%</b></span>
      </div>
    </div>
  );
}

/* ============================================================================
   7. PertChart (Fig 1-20)
   ============================================================================ */
interface PertNodeInput {
  id: string;
  label: string;
  preds: string[];
  to: number;
  tm: number;
  tp: number;
  x: number;
  y: number;
}

const INITIAL_PERT: PertNodeInput[] = [
  { id: 'A', label: 'A: المتطلبات', preds: [], to: 4, tm: 6, tp: 8, x: 75, y: 120 },
  { id: 'B', label: 'B: الجناح والذيل', preds: ['A'], to: 10, tm: 14, tp: 21, x: 225, y: 65 },
  { id: 'C', label: 'C: الأوزان وCG', preds: ['A'], to: 6, tm: 9, tp: 12, x: 225, y: 175 },
  { id: 'D', label: 'D: الكبح والأداء', preds: ['B'], to: 7, tm: 10, tp: 15, x: 395, y: 65 },
  { id: 'E', label: 'E: الاستقرار S&C', preds: ['B', 'C'], to: 8, tm: 11, tp: 16, x: 395, y: 175 },
  { id: 'F', label: 'F: تجميد OML', preds: ['D', 'E'], to: 4, tm: 5, tp: 8, x: 555, y: 120 },
];

export function PertChart(): ReactElement {
  const [nodes, setNodes] = useState<PertNodeInput[]>(INITIAL_PERT);
  const [selectedId, setSelectedId] = useState<string>('B');

  const solved = useMemo(() => {
    const map: Record<string, {
      node: PertNodeInput;
      te: number;
      sigma: number;
      es: number;
      ef: number;
      ls: number;
      lf: number;
      slack: number;
      critical: boolean;
    }> = {};

    for (const n of nodes) {
      const te = (n.to + 4 * n.tm + n.tp) / 6;
      const sigma = (n.tp - n.to) / 6;
      const es = n.preds.length === 0 ? 0 : Math.max(...n.preds.map((p) => map[p].ef));
      const ef = es + te;
      map[n.id] = { node: n, te, sigma, es, ef, ls: 0, lf: 0, slack: 0, critical: false };
    }

    const totalTime = Math.max(...nodes.map((n) => map[n.id].ef));

    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const succs = nodes.filter((cand) => cand.preds.includes(n.id));
      const lf = succs.length === 0 ? totalTime : Math.min(...succs.map((s) => map[s.id].ls));
      const ls = lf - map[n.id].te;
      const slack = Math.max(0, ls - map[n.id].es);
      map[n.id].lf = lf;
      map[n.id].ls = ls;
      map[n.id].slack = slack;
      map[n.id].critical = slack < 0.01;
    }

    return { map, totalTime };
  }, [nodes]);

  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const activeStats = solved.map[activeNode.id];

  const updateEstimate = (field: 'to' | 'tm' | 'tp', val: number) => {
    const clean = Math.max(1, Math.min(60, Number.isFinite(val) ? val : 1));
    setNodes((prev) =>
      prev.map((item) => {
        if (item.id !== selectedId) return item;
        const next = { ...item, [field]: clean };
        if (next.to > next.tm) next.tm = next.to;
        if (next.tm > next.tp) next.tp = next.tm;
        return next;
      }),
    );
  };

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 1-20: شبكة PERT وتحديد المسار الحرج (Critical Path) — انقر على أي عقدة لتعديل (t_o, t_m, t_p)
        </div>
        <button type="button" onClick={() => setNodes(INITIAL_PERT)} style={btnStyle(false)}>
          إعادة القيم المرجعية
        </button>
      </div>

      <svg viewBox="0 0 640 245" role="img" aria-label="شبكة PERT لحساب المسار الحرج (الشكل 1-20)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="237" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {nodes.flatMap((n) =>
          n.preds.map((pid) => {
            const p = solved.map[pid];
            const c = solved.map[n.id];
            const critEdge = p.critical && c.critical;
            return (
              <line
                key={`${pid}-${n.id}`}
                x1={p.node.x + 48}
                y1={p.node.y}
                x2={c.node.x - 48}
                y2={c.node.y}
                stroke={critEdge ? '#ef6a6a' : 'rgba(220,235,245,0.28)'}
                strokeWidth={critEdge ? 2.6 : 1.4}
                strokeDasharray={critEdge ? undefined : '4 3'}
              />
            );
          }),
        )}

        {nodes.map((n) => {
          const st = solved.map[n.id];
          const isSel = n.id === selectedId;
          return (
            <g key={n.id} onClick={() => setSelectedId(n.id)} style={{ cursor: 'pointer' }}>
              <rect
                x={n.x - 48}
                y={n.y - 34}
                width="96"
                height="68"
                rx="8"
                fill={isSel ? 'rgba(111,211,195,0.16)' : '#121a22'}
                stroke={st.critical ? '#ef6a6a' : isSel ? '#6fd3c3' : 'rgba(220,235,245,0.22)'}
                strokeWidth={isSel ? 2.2 : st.critical ? 1.8 : 1}
              />
              <text x={n.x} y={n.y - 16} fill="#ffffff" fontSize="10" fontWeight="700" textAnchor="middle">
                {n.label}
              </text>
              <text x={n.x} y={n.y + 1} fill="#6fd3c3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                te={st.te.toFixed(2)} | σ={st.sigma.toFixed(2)}
              </text>
              <text x={n.x} y={n.y + 16} fill="#a9bcc9" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                ES:{st.es.toFixed(1)} EF:{st.ef.toFixed(1)}
              </text>
              <text x={n.x} y={n.y + 28} fill={st.critical ? '#ef6a6a' : '#3fc98b'} fontSize="8.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
                {st.critical ? 'حرج (Slack=0)' : `Slack:${st.slack.toFixed(1)}`}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
          <strong style={{ color: activeStats.critical ? 'var(--danger, #ef6a6a)' : 'var(--accent, #6fd3c3)', fontSize: '13.5px' }}>
            العقدة المحددة: {activeNode.label} — {activeStats.critical ? 'ضمن المسار الحرج (Critical Path)' : `هامش مرونة Slack = ${activeStats.slack.toFixed(2)} يوماً`}
          </strong>
          <span style={{ ...tabularStyle, fontSize: '12px' }}>
            الزمن الكلي للمشروع: <b>{solved.totalTime.toFixed(2)} يوماً</b>
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '8px', fontSize: '12px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span>المتفائل (t_o)</span>
            <input
              type="number"
              min={1}
              max={60}
              step={1}
              value={activeNode.to}
              onChange={(e) => updateEstimate('to', Number(e.target.value))}
              style={{ ...tabularStyle, background: '#0a0f14', color: '#fff', border: '1px solid var(--line-strong)', borderRadius: '6px', padding: '5px 8px' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span>الأكثر ترجيحاً (t_m)</span>
            <input
              type="number"
              min={1}
              max={60}
              step={1}
              value={activeNode.tm}
              onChange={(e) => updateEstimate('tm', Number(e.target.value))}
              style={{ ...tabularStyle, background: '#0a0f14', color: '#fff', border: '1px solid var(--line-strong)', borderRadius: '6px', padding: '5px 8px' }}
            />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span>المتشائم (t_p)</span>
            <input
              type="number"
              min={1}
              max={60}
              step={1}
              value={activeNode.tp}
              onChange={(e) => updateEstimate('tp', Number(e.target.value))}
              style={{ ...tabularStyle, background: '#0a0f14', color: '#fff', border: '1px solid var(--line-strong)', borderRadius: '6px', padding: '5px 8px' }}
            />
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', ...tabularStyle, color: 'var(--muted)' }}>
            <span>ES={activeStats.es.toFixed(2)} · EF={activeStats.ef.toFixed(2)}</span>
            <span>LS={activeStats.ls.toFixed(2)} · LF={activeStats.lf.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   8. FishboneDiagram (Fig 1-21)
   ============================================================================ */
interface FishboneBranch {
  id: string;
  label: string;
  xTip: number;
  xRoot: number;
  yTip: number;
  status: string;
  color: string;
  causes: string[];
}

const FISHBONE_BRANCHES: FishboneBranch[] = [
  { id: 'aero', label: 'الديناميكا الهوائية (Aero)', xTip: 110, xRoot: 165, yTip: 34, status: 'مكتمل', color: '#6fd3c3', causes: ['تحليل المقاطع (Airfoils)', 'بناء نموذج الكبح (Drag Model)', 'تحقق نفق الرياح / VLM'] },
  { id: 'prop', label: 'الدفع والمحرك (Propulsion)', xTip: 255, xRoot: 310, yTip: 34, status: 'مكتمل', color: '#3fc98b', causes: ['منحنيات القدرة والدفع', 'اختيار المروحة وحجمها', 'تصميم غطاء المحرك (Cowling)'] },
  { id: 'struct', label: 'الهياكل والمواد (Structures)', xTip: 400, xRoot: 455, yTip: 34, status: 'قيد التنفيذ', color: '#f0a83f', causes: ['مخطط الأحمال V-n', 'تحليل العناصر المحدودة (FEA)', 'تحديد مسارات الأحمال'] },
  { id: 'weights', label: 'الأوزان وCG (Weights)', xTip: 110, xRoot: 165, yTip: 206, status: 'مكتمل', color: '#e05a92', causes: ['الوزن الفارغ والإجمالي', 'سحابة مركز الثقل (CG Cloud)', 'هامش نمو الوزن 5%–10%'] },
  { id: 'stab', label: 'الاستقرار والتحكم (S&C)', xTip: 255, xRoot: 310, yTip: 206, status: 'قيد التنفيذ', color: '#5b8cf5', causes: ['حساب نقطة التعادل (NP)', 'الهامش الساكن (SM)', 'تحجيم أسطح الذيل (V_HT, V_VT)'] },
  { id: 'cert', label: 'الأنظمة واللوائح (Cert)', xTip: 400, xRoot: 455, yTip: 206, status: 'معلق', color: '#a78bfa', causes: ['الامتثال لـ 14 CFR Part 23', 'نماذج Iron-Bird والأنظمة', 'خطة الاختبار الأرضي GVT'] },
];

export function FishboneDiagram(): ReactElement {
  const [hoveredId, setHoveredId] = useState<string>('aero');
  const active = useMemo(
    () => FISHBONE_BRANCHES.find((b) => b.id === hoveredId) ?? FISHBONE_BRANCHES[0],
    [hoveredId],
  );

  return (
    <div style={cardShellStyle}>
      <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)', marginBottom: '10px' }}>
        الشكل 1-21: مخطط عظمة السمكة لإيشيكاوا (Fishbone / Ishikawa Diagram) لتكامل تخصصات الطائرة
      </div>

      <svg viewBox="0 0 640 240" role="img" aria-label="مخطط عظمة السمكة لتتبع أسباب ومهام التصميم (الشكل 1-21)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="232" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        <line x1="36" y1="120" x2="500" y2="120" stroke="#e9f0f5" strokeWidth="2.4" />
        <rect x="500" y="92" width="124" height="56" rx="10" fill="rgba(111,211,195,0.16)" stroke="#6fd3c3" strokeWidth="1.8" />
        <text x="562" y="116" fill="#ffffff" fontSize="11" fontWeight="700" textAnchor="middle">الرحلة الأولى</text>
        <text x="562" y="134" fill="#6fd3c3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">TC &amp; Maiden Flight</text>

        {FISHBONE_BRANCHES.map((b) => {
          const isActive = b.id === hoveredId;
          const isTop = b.yTip < 120;
          return (
            <g
              key={b.id}
              onMouseEnter={() => setHoveredId(b.id)}
              onClick={() => setHoveredId(b.id)}
              style={{ cursor: 'pointer' }}
            >
              <line
                x1={b.xTip}
                y1={b.yTip}
                x2={b.xRoot}
                y2="120"
                stroke={b.color}
                strokeWidth={isActive ? 3 : 1.8}
                opacity={isActive ? 1 : 0.72}
              />
              <rect
                x={b.xTip - 58}
                y={isTop ? 10 : 208}
                width="116"
                height="24"
                rx="6"
                fill={isActive ? 'rgba(255,255,255,0.1)' : '#121a22'}
                stroke={b.color}
                strokeWidth={isActive ? 1.8 : 1}
              />
              <text x={b.xTip} y={isTop ? 25 : 223} fill="#e9f0f5" fontSize="9.5" fontWeight="700" textAnchor="middle">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong style={{ color: active.color, fontSize: '14px' }}>{active.label}</strong>
          <span style={{ fontSize: '12px', color: 'var(--text)' }}>الحالة: {active.status}</span>
        </div>
        <ul style={{ margin: '8px 0 0', paddingInlineStart: '20px', fontSize: '12.5px', lineHeight: 1.7, color: 'var(--muted, #a9bcc9)' }}>
          {active.causes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ============================================================================
   9. HouseOfQuality (Fig 1-23 & 1-24)
   ============================================================================ */
interface CustomerReq {
  id: string;
  label: string;
  weightRaw: number;
}

interface TechChallenge {
  id: string;
  label: string;
  dir: '↑' | '↓';
}

const HOQ_CUSTOMERS: CustomerReq[] = [
  { id: 'fast', label: 'سريع (FAST)', weightRaw: 3.0 },
  { id: 'eff', label: 'كفء (EFFICIENT)', weightRaw: 5.0 },
  { id: 'rel', label: 'موثوق (RELIABLE)', weightRaw: 4.5 },
  { id: 'spac', label: 'فسيح (SPACIOUS)', weightRaw: 4.0 },
  { id: 'inexp', label: 'غير مكلف (INEXPENSIVE)', weightRaw: 2.0 },
];

const HOQ_TECH: TechChallenge[] = [
  { id: 'size', label: 'حجم الطائرة (Size)', dir: '↓' },
  { id: 'drag', label: 'الكبح (Drag)', dir: '↓' },
  { id: 'lift', label: 'قدرة الرفع (Lift)', dir: '↑' },
  { id: 'weight', label: 'الوزن (Weight)', dir: '↓' },
  { id: 'cost', label: 'تكلفة الإنتاج (Cost)', dir: '↓' },
  { id: 'power', label: 'القدرة (Power)', dir: '↑' },
];

// Exact textbook matrix reproducing Cost = 23.3% (5.76) & Drag = 19.7% (4.86)
const DEFAULT_HOQ_MATRIX: number[][] = [
  [9, 9, 3, 9, 9, 9], // FAST (3.0)
  [1, 9, 9, 0, 9, 3], // EFFICIENT (5.0)
  [1, 0, 0, 0, 1, 3], // RELIABLE (4.5)
  [9, 3, 0, 0, 3, 1], // SPACIOUS (4.0)
  [3, 3, 3, 9, 9, 9], // INEXPENSIVE (2.0)
];

const ROOF_RELATIONS: Array<{ a: string; b: string; code: 'NN' | 'N' | 'P' | 'PP'; note: string }> = [
  { a: 'الحجم', b: 'الكبح', code: 'N', note: 'زيادة الحجم تزيد المساحة المبللة والكبح.' },
  { a: 'الحجم', b: 'الوزن', code: 'NN', note: 'تضخم الحجم يرفع الوزن الهيكلي بقوة.' },
  { a: 'الحجم', b: 'التكلفة', code: 'N', note: 'هيكل أكبر يتطلب مواد وساعات تصنيع أكثر.' },
  { a: 'الرفع', b: 'الكبح', code: 'N', note: 'زيادة الرفع ترفع الكبح المستحث C_Di.' },
  { a: 'الوزن', b: 'التكلفة', code: 'N', note: 'زيادة الوزن أو تخفيضه بالمواد المركبة يؤثران بالتكلفة.' },
  { a: 'القدرة', b: 'التكلفة', code: 'N', note: 'محرك بقدرة أعلى يرفع تكلفة الشراء والتصنيع.' },
];

const RATING_CYCLE: Record<number, number> = { 0: 1, 1: 3, 3: 9, 9: 0 };

export function HouseOfQuality(): ReactElement {
  const [matrix, setMatrix] = useState<number[][]>(() => DEFAULT_HOQ_MATRIX.map((row) => [...row]));

  const analysis = useMemo(() => {
    const totalWeightRaw = HOQ_CUSTOMERS.reduce((sum, c) => sum + c.weightRaw, 0);
    const colScores = HOQ_TECH.map((_, j) =>
      HOQ_CUSTOMERS.reduce((acc, c, i) => acc + (c.weightRaw / totalWeightRaw) * matrix[i][j], 0),
    );
    const grandTotal = colScores.reduce((acc, v) => acc + v, 0);
    const colPct = colScores.map((v) => (grandTotal > 0 ? (v / grandTotal) * 100 : 0));
    const maxScore = Math.max(...colScores, 0);
    return { totalWeightRaw, colScores, grandTotal, colPct, maxScore };
  }, [matrix]);

  const cycleCell = (i: number, j: number) => {
    setMatrix((prev) =>
      prev.map((row, rIdx) =>
        rIdx === i ? row.map((val, cIdx) => (cIdx === j ? RATING_CYCLE[val] ?? 0 : val)) : row,
      ),
    );
  };

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 1-23 / 1-24: بيت الجودة التفاعلي (House of Quality) — انقر على أي خلية لتدوير الوزن (0 → 1 → 3 → 9)
        </div>
        <button type="button" onClick={() => setMatrix(DEFAULT_HOQ_MATRIX.map((r) => [...r]))} style={btnStyle(false)}>
          إعادة القيم القياسية (23.3% / 19.7%)
        </button>
      </div>

      {/* Roof Correlations */}
      <div style={{ ...panelStyle, marginTop: 0, marginBottom: '10px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent, #6fd3c3)', marginBottom: '6px' }}>
          سقف بيت الجودة (Roof Correlation Matrix): العلاقات المتبادلة بين التحديات التقنية
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '11.5px', color: 'var(--muted, #a9bcc9)' }}>
          {ROOF_RELATIONS.map((rel) => (
            <span
              key={`${rel.a}-${rel.b}`}
              title={rel.note}
              style={{
                background: 'var(--surface-2, #17212b)',
                border: '1px solid var(--line)',
                borderRadius: '6px',
                padding: '4px 8px',
              }}
            >
              {rel.a} ↔ {rel.b}: <b style={{ color: rel.code.startsWith('N') ? 'var(--warn)' : 'var(--thrust)' }}>{rel.code}</b>
            </span>
          ))}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', minWidth: '560px' }}>
          <thead>
            <tr style={{ background: 'var(--surface-2, #17212b)' }}>
              <th style={{ padding: '8px', textAlign: 'right', border: '1px solid var(--line)' }}>متطلب العميل (الوزن %)</th>
              {HOQ_TECH.map((tech) => (
                <th key={tech.id} style={{ padding: '8px 6px', textAlign: 'center', border: '1px solid var(--line)' }}>
                  <div>{tech.label}</div>
                  <div style={{ color: tech.dir === '↑' ? 'var(--thrust)' : 'var(--warn)', fontSize: '13px' }}>
                    {tech.dir === '↑' ? '↑ تعظيم' : '↓ تقليل'}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HOQ_CUSTOMERS.map((cust, i) => {
              const pct = (cust.weightRaw / analysis.totalWeightRaw) * 100;
              return (
                <tr key={cust.id}>
                  <td style={{ padding: '7px 8px', border: '1px solid var(--line)', background: 'var(--surface)' }}>
                    <b>{cust.label}</b>{' '}
                    <span style={{ ...tabularStyle, color: 'var(--faint)', fontSize: '11px' }}>
                      ({cust.weightRaw.toFixed(1)} · {pct.toFixed(1)}%)
                    </span>
                  </td>
                  {HOQ_TECH.map((tech, j) => {
                    const val = matrix[i][j];
                    return (
                      <td key={tech.id} style={{ padding: '4px', border: '1px solid var(--line)', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => cycleCell(i, j)}
                          style={{
                            width: '100%',
                            minHeight: '34px',
                            borderRadius: '6px',
                            border: '1px solid var(--line-strong)',
                            background:
                              val === 9
                                ? 'rgba(111,211,195,0.22)'
                                : val === 3
                                  ? 'rgba(91,140,245,0.18)'
                                  : val === 1
                                    ? 'rgba(255,255,255,0.06)'
                                    : 'transparent',
                            color: val === 0 ? 'var(--faint)' : '#ffffff',
                            fontWeight: val === 9 ? 800 : 600,
                            cursor: 'pointer',
                            ...tabularStyle,
                          }}
                        >
                          {val === 0 ? '—' : val}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            <tr style={{ background: 'var(--surface-2, #17212b)', fontWeight: 700 }}>
              <td style={{ padding: '8px', border: '1px solid var(--line)' }}>
                الدرجة المستهدفة T_j <span style={{ ...tabularStyle, color: 'var(--faint)' }}>(Σ = {analysis.grandTotal.toFixed(2)})</span>
              </td>
              {analysis.colScores.map((sc, j) => (
                <td key={HOQ_TECH[j].id} style={{ padding: '8px 6px', textAlign: 'center', border: '1px solid var(--line)', ...tabularStyle }}>
                  {sc.toFixed(2)}
                </td>
              ))}
            </tr>
            <tr style={{ background: 'var(--surface, #121a22)', fontWeight: 800 }}>
              <td style={{ padding: '8px', border: '1px solid var(--line)', color: 'var(--accent)' }}>الأولوية النسبية (%)</td>
              {analysis.colPct.map((p, j) => {
                const isTop = analysis.colScores[j] === analysis.maxScore && analysis.maxScore > 0;
                return (
                  <td
                    key={HOQ_TECH[j].id}
                    style={{
                      padding: '8px 6px',
                      textAlign: 'center',
                      border: '1px solid var(--line)',
                      ...tabularStyle,
                      color: isTop ? 'var(--warn, #f0a83f)' : 'var(--text)',
                    }}
                  >
                    {p.toFixed(1)}%
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
   10. ThreeViewDrawing (§1.6)
   ============================================================================ */
interface BlueprintPart {
  id: 'wing' | 'tail' | 'fuselage' | 'dihedral' | 'oml';
  label: string;
  stepTag: string;
  desc: string;
  color: string;
}

const BLUEPRINT_PARTS: BlueprintPart[] = [
  { id: 'wing', label: 'الجناح (Wing Planform & Section)', stepTag: 'الخطوتان 7 و 9', desc: 'يُحجَّم الجناح S_ref في الخطوة 7 وتُحدَّد نسبتا الاستطالة AR والاستدقاق TR في الخطوة 9.', color: '#5b8cf5' },
  { id: 'tail', label: 'مجموعة الذيل (H-Tail & V-Tail)', stepTag: 'الخطوتان 8 و 17', desc: 'تُقدَّر مساحتا الذيل في الخطوة 8 عبر V_HT وV_VT، ثم تُعدَّلان في الخطوة 17 لضمان الاستقرار.', color: '#3fc98b' },
  { id: 'fuselage', label: 'جسم الطائرة (Fuselage)', stepTag: 'الخطوة 15', desc: 'تخطيط المساحات الداخلية (Space Claims) للركاب والمقصورة والأمتعة والمحرك.', color: '#f0a83f' },
  { id: 'dihedral', label: 'زاوية التحدب الإيجابي (Dihedral Angle)', stepTag: 'الخطوة 18', desc: 'تُقيَّم ضمن تعديلات التخطيط ومسارات الأحمال لتحقيق الاستقرار العرضي الجانبي.', color: '#e05a92' },
  { id: 'oml', label: 'خط القالب الخارجي المجمَّد (Frozen OML)', stepTag: 'الخطوة 24', desc: 'الحدود الهندسية الخارجية الكاملة التي تُجمَّد بوثيقة تحكم رسمية قبل الانتقال للتصميم الأولي.', color: '#6fd3c3' },
];

export function ThreeViewDrawing(): ReactElement {
  const [activeId, setActiveId] = useState<BlueprintPart['id']>('wing');
  const activePart = useMemo(
    () => BLUEPRINT_PARTS.find((p) => p.id === activeId) ?? BLUEPRINT_PARTS[0],
    [activeId],
  );

  const strokeFor = (id: BlueprintPart['id']) =>
    activeId === id ? activePart.color : activeId === 'oml' ? '#6fd3c3' : 'rgba(220,235,245,0.45)';

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          القسم 1.6: الرسم الهندسي ثلاثي المساقط (Three-View Drawing) — مرر أو انقر على أي جزء لربطه بخوارزمية التصميم
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {BLUEPRINT_PARTS.map((p) => (
            <button key={p.id} type="button" onClick={() => setActiveId(p.id)} style={btnStyle(activeId === p.id)}>
              {p.stepTag}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 275" role="img" aria-label="رسم هندسي ثلاثي المساقط لطائرة طيران عام" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="267" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        <line x1="320" y1="12" x2="320" y2="262" stroke="rgba(220,235,245,0.1)" strokeWidth="1" strokeDasharray="4 4" />
        <line x1="12" y1="142" x2="628" y2="142" stroke="rgba(220,235,245,0.1)" strokeWidth="1" strokeDasharray="4 4" />

        {/* Top View (Left Top) */}
        <text x="160" y="24" fill="#7e93a3" fontSize="10" textAnchor="middle">المسقط العلوي (Top View)</text>
        <g onMouseEnter={() => setActiveId('wing')} onClick={() => setActiveId('wing')} style={{ cursor: 'pointer' }}>
          <polygon points="130,68 42,76 42,92 130,96" fill="rgba(91,140,245,0.16)" stroke={strokeFor('wing')} strokeWidth={activeId === 'wing' ? 2.4 : 1.3} />
          <polygon points="190,68 278,76 278,92 190,96" fill="rgba(91,140,245,0.16)" stroke={strokeFor('wing')} strokeWidth={activeId === 'wing' ? 2.4 : 1.3} />
        </g>
        <g onMouseEnter={() => setActiveId('fuselage')} onClick={() => setActiveId('fuselage')} style={{ cursor: 'pointer' }}>
          <path d="M 160,34 C 172,42 174,70 170,118 L 160,132 L 150,118 C 146,70 148,42 160,34 Z" fill="rgba(240,168,63,0.14)" stroke={strokeFor('fuselage')} strokeWidth={activeId === 'fuselage' ? 2.4 : 1.3} />
        </g>
        <g onMouseEnter={() => setActiveId('tail')} onClick={() => setActiveId('tail')} style={{ cursor: 'pointer' }}>
          <polygon points="152,118 116,124 116,134 152,132" fill="rgba(63,201,139,0.18)" stroke={strokeFor('tail')} strokeWidth={activeId === 'tail' ? 2.4 : 1.3} />
          <polygon points="168,118 204,124 204,134 168,132" fill="rgba(63,201,139,0.18)" stroke={strokeFor('tail')} strokeWidth={activeId === 'tail' ? 2.4 : 1.3} />
        </g>

        {/* Front View (Right Top) */}
        <text x="480" y="24" fill="#7e93a3" fontSize="10" textAnchor="middle">المسقط الأمامي (Front View — Dihedral)</text>
        <g onMouseEnter={() => setActiveId('dihedral')} onClick={() => setActiveId('dihedral')} style={{ cursor: 'pointer' }}>
          <line x1="466" y1="88" x2="365" y2="78" stroke={strokeFor('dihedral')} strokeWidth={activeId === 'dihedral' ? 3 : 2} />
          <line x1="494" y1="88" x2="595" y2="78" stroke={strokeFor('dihedral')} strokeWidth={activeId === 'dihedral' ? 3 : 2} />
          <line x1="494" y1="88" x2="595" y2="88" stroke="rgba(220,235,245,0.25)" strokeWidth="1" strokeDasharray="3 3" />
        </g>
        <g onMouseEnter={() => setActiveId('fuselage')} onClick={() => setActiveId('fuselage')} style={{ cursor: 'pointer' }}>
          <ellipse cx="480" cy="86" rx="16" ry="20" fill="rgba(240,168,63,0.14)" stroke={strokeFor('fuselage')} strokeWidth={activeId === 'fuselage' ? 2.4 : 1.3} />
          <line x1="468" y1="104" x2="454" y2="128" stroke="rgba(220,235,245,0.45)" strokeWidth="1.5" />
          <line x1="492" y1="104" x2="506" y2="128" stroke="rgba(220,235,245,0.45)" strokeWidth="1.5" />
        </g>
        <g onMouseEnter={() => setActiveId('tail')} onClick={() => setActiveId('tail')} style={{ cursor: 'pointer' }}>
          <line x1="480" y1="66" x2="480" y2="42" stroke={strokeFor('tail')} strokeWidth={activeId === 'tail' ? 2.8 : 1.6} />
          <line x1="444" y1="74" x2="516" y2="74" stroke={strokeFor('tail')} strokeWidth={activeId === 'tail' ? 2.4 : 1.4} />
        </g>

        {/* Side View (Bottom Full Width) */}
        <text x="320" y="160" fill="#7e93a3" fontSize="10" textAnchor="middle">المسقط الجانبي (Side View — OML)</text>
        <g onMouseEnter={() => setActiveId('fuselage')} onClick={() => setActiveId('fuselage')} style={{ cursor: 'pointer' }}>
          <path d="M 155,212 C 180,194 230,180 285,180 C 325,180 355,198 475,204 L 480,218 L 280,228 C 215,228 175,224 155,212 Z" fill="rgba(240,168,63,0.14)" stroke={strokeFor('fuselage')} strokeWidth={activeId === 'fuselage' ? 2.4 : 1.3} />
          <circle cx="195" cy="245" r="7" fill="none" stroke="rgba(220,235,245,0.55)" strokeWidth="1.6" />
          <circle cx="290" cy="245" r="9" fill="none" stroke="rgba(220,235,245,0.55)" strokeWidth="1.6" />
          <line x1="195" y1="224" x2="195" y2="238" stroke="rgba(220,235,245,0.45)" strokeWidth="1.4" />
          <line x1="290" y1="228" x2="290" y2="236" stroke="rgba(220,235,245,0.45)" strokeWidth="1.4" />
        </g>
        <g onMouseEnter={() => setActiveId('wing')} onClick={() => setActiveId('wing')} style={{ cursor: 'pointer' }}>
          <rect x="260" y="212" width="58" height="9" rx="4" fill="rgba(91,140,245,0.22)" stroke={strokeFor('wing')} strokeWidth={activeId === 'wing' ? 2.2 : 1.3} />
        </g>
        <g onMouseEnter={() => setActiveId('tail')} onClick={() => setActiveId('tail')} style={{ cursor: 'pointer' }}>
          <polygon points="435,204 475,165 492,165 478,208" fill="rgba(63,201,139,0.2)" stroke={strokeFor('tail')} strokeWidth={activeId === 'tail' ? 2.4 : 1.3} />
        </g>
      </svg>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong style={{ color: activePart.color, fontSize: '14px' }}>{activePart.label}</strong>
          <span style={{ ...tabularStyle, fontSize: '12px', color: 'var(--accent)' }}>{activePart.stepTag}</span>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: '12.5px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          {activePart.desc}
        </p>
      </div>
    </div>
  );
}

export const chapter01Charts: Record<string, ComponentType<Record<string, unknown>>> = {
  'ch01-design-flow': DesignProcessFlow,
  'ch01-torenbeek': TorenbeekProcess,
  'ch01-ga-process': GADesignProcess,
  'ch01-timeline': GADevelopmentTimeline,
  'ch01-algorithm': ConceptualAlgorithm,
  'ch01-gantt': GanttOverlap,
  'ch01-pert': PertChart,
  'ch01-fishbone': FishboneDiagram,
  'ch01-hoq': HouseOfQuality,
  'ch01-three-view': ThreeViewDrawing,
};
