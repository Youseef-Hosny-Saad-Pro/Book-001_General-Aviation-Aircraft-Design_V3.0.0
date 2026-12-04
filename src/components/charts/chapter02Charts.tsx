import { useMemo, useState } from 'react';
import type { CSSProperties, ComponentType, ReactElement } from 'react';
import { useSimulation } from '../../core/SimulationState.ts';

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

const fmtUsd = (v: number): string =>
  Number.isFinite(v) ? `$${Math.round(v).toLocaleString('en-US')}` : '—';

/* ============================================================================
   1. GamaWorldDeliveries (Figure 2-1: Worldwide GA Deliveries 1994–2018)
   ============================================================================ */
interface GamaWorldPoint {
  year: number;
  total: number;
  singlePiston: number;
  multiPiston: number;
  turboprop: number;
  bizJet: number;
  event?: string;
}

const GAMA_WORLD_DATA: GamaWorldPoint[] = [
  { year: 1994, total: 1132, singlePiston: 600, multiPiston: 62, turboprop: 248, bizJet: 222, event: 'بداية التعافي بعد توقيع قانون GARA 1994' },
  { year: 1996, total: 1410, singlePiston: 810, multiPiston: 75, turboprop: 295, bizJet: 230 },
  { year: 1998, total: 2485, singlePiston: 1550, multiPiston: 115, turboprop: 390, bizJet: 430 },
  { year: 2000, total: 3147, singlePiston: 1877, multiPiston: 128, turboprop: 390, bizJet: 752, event: 'ذروة مطلع الألفية (3,147 طائرة عالمياً)' },
  { year: 2002, total: 2670, singlePiston: 1590, multiPiston: 110, turboprop: 290, bizJet: 680, event: 'تداعيات أحداث 11 سبتمبر 2001 على السوق' },
  { year: 2004, total: 2960, singlePiston: 1980, multiPiston: 100, turboprop: 290, bizJet: 590 },
  { year: 2006, total: 4050, singlePiston: 2510, multiPiston: 215, turboprop: 440, bizJet: 885 },
  { year: 2007, total: 4277, singlePiston: 2417, multiPiston: 263, turboprop: 460, bizJet: 1137, event: 'الذروة العالمية الحديثة قبل الركود (4,277 طائرة)' },
  { year: 2008, total: 3970, singlePiston: 1945, multiPiston: 180, turboprop: 530, bizJet: 1315, event: 'اندلاع الأزمة المالية والركود العالمي 2008' },
  { year: 2010, total: 2020, singlePiston: 789, multiPiston: 96, turboprop: 368, bizJet: 767 },
  { year: 2012, total: 2164, singlePiston: 817, multiPiston: 91, turboprop: 584, bizJet: 672 },
  { year: 2014, total: 2454, singlePiston: 986, multiPiston: 143, turboprop: 603, bizJet: 722, event: 'انتعاش جزئي منتصف العقد (2,454 طائرة)' },
  { year: 2016, total: 2268, singlePiston: 890, multiPiston: 135, turboprop: 582, bizJet: 661 },
  { year: 2018, total: 2443, singlePiston: 954, multiPiston: 185, turboprop: 601, bizJet: 703, event: 'تقرير GAMA 2018: 2,443 طائرة (لم يعد السوق لمستوى 2007)' },
];

type WorldSeriesKey = 'total' | 'singlePiston' | 'bizJet' | 'turboprop' | 'multiPiston';

const WORLD_SERIES: Array<{ key: WorldSeriesKey; label: string; color: string; dash?: string }> = [
  { key: 'total', label: 'الإجمالي الكلي (Grand Total)', color: '#e9f0f5' },
  { key: 'singlePiston', label: 'مكبسية أحادية (Single Piston)', color: '#5b8cf5' },
  { key: 'bizJet', label: 'نفاثات أعمال (Business Jet)', color: '#3fc98b' },
  { key: 'turboprop', label: 'توربوبروب (Turboprop)', color: '#6fd3c3', dash: '4 3' },
  { key: 'multiPiston', label: 'مكبسية متعددة (Multi Piston)', color: '#f0a83f', dash: '2 3' },
];

export function GamaWorldDeliveries(): ReactElement {
  const [selectedYear, setSelectedYear] = useState<number>(2018);
  const [visible, setVisible] = useState<Record<WorldSeriesKey, boolean>>({
    total: true,
    singlePiston: true,
    bizJet: true,
    turboprop: true,
    multiPiston: true,
  });

  const activePoint = useMemo(
    () => GAMA_WORLD_DATA.find((d) => d.year === selectedYear) ?? GAMA_WORLD_DATA[GAMA_WORLD_DATA.length - 1],
    [selectedYear],
  );

  const sx = (yr: number) => 62 + ((yr - 1994) / (2018 - 1994)) * 552;
  const sy = (val: number) => 204 - (val / 5000) * 176;

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-1: مبيعات الطيران العام عالمياً 1994–2018 (GAMA) — انقر على أي سنة أو فئة لفحص الأرقام
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {WORLD_SERIES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setVisible((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
              style={{ ...btnStyle(visible[s.key]), padding: '4px 9px', minHeight: '30px', fontSize: '11px', borderColor: visible[s.key] ? s.color : 'var(--line-strong)' }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 245" role="img" aria-label="تسليمات طائرات الطيران العام عالمياً 1994-2018 (الشكل 2-1)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="237" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 1000, 2000, 3000, 4000, 5000].map((v) => {
          const y = sy(v);
          return (
            <g key={v}>
              <line x1="62" y1={y} x2="614" y2={y} stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
              <text x="54" y={y + 4} fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">
                {v.toLocaleString('en-US')}
              </text>
            </g>
          );
        })}

        {/* Historical shock vertical guides */}
        <line x1={sx(2001)} y1="22" x2={sx(2001)} y2="204" stroke="#ef6a6a" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x={sx(2001)} y="18" fill="#ef6a6a" fontSize="9" textAnchor="middle">11 سبتمبر 2001</text>

        <line x1={sx(2008)} y1="22" x2={sx(2008)} y2="204" stroke="#f0a83f" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x={sx(2008)} y="18" fill="#f0a83f" fontSize="9" textAnchor="middle">ركود 2008</text>

        {/* Active year marker */}
        <line x1={sx(activePoint.year)} y1="26" x2={sx(activePoint.year)} y2="204" stroke="rgba(111,211,195,0.45)" strokeWidth="1.5" />

        {WORLD_SERIES.map((s) => {
          if (!visible[s.key]) return null;
          const pts = GAMA_WORLD_DATA.map((d) => `${sx(d.year).toFixed(1)},${sy(d[s.key]).toFixed(1)}`).join(' ');
          return (
            <g key={s.key}>
              <polyline fill="none" stroke={s.color} strokeWidth={s.key === 'total' ? 2.6 : 1.8} strokeDasharray={s.dash} points={pts} />
              {GAMA_WORLD_DATA.map((d) => {
                const isSel = d.year === selectedYear;
                return (
                  <circle
                    key={`${s.key}-${d.year}`}
                    cx={sx(d.year)}
                    cy={sy(d[s.key])}
                    r={isSel ? 4.5 : 2.8}
                    fill={isSel ? '#ffffff' : s.color}
                    stroke={s.color}
                    strokeWidth="1.2"
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedYear(d.year)}
                  />
                );
              })}
            </g>
          );
        })}

        {GAMA_WORLD_DATA.filter((d) => d.year % 2 === 0 || d.year === 2007).map((d) => (
          <g key={`lbl-${d.year}`} onClick={() => setSelectedYear(d.year)} style={{ cursor: 'pointer' }}>
            <text
              x={sx(d.year)}
              y="222"
              fill={d.year === selectedYear ? '#6fd3c3' : '#7e93a3'}
              fontSize={d.year === selectedYear ? '10' : '8.8'}
              fontWeight={d.year === selectedYear ? '700' : '400'}
              fontFamily="IBM Plex Mono, monospace"
              textAnchor="middle"
            >
              {d.year === 2007 ? '07' : String(d.year)}
            </text>
          </g>
        ))}
      </svg>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong style={{ color: 'var(--accent, #6fd3c3)', fontSize: '14px' }}>
            بيانات سنة <span style={tabularStyle}>{activePoint.year}</span> — الإجمالي العالمي: <span style={tabularStyle}>{activePoint.total.toLocaleString('en-US')}</span> طائرة
          </strong>
          {activePoint.event && <span style={{ fontSize: '12px', color: 'var(--warn, #f0a83f)' }}>{activePoint.event}</span>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: '8px', marginTop: '8px', fontSize: '12px' }}>
          <span>مكبسية أحادية: <b style={{ ...tabularStyle, color: '#5b8cf5' }}>{activePoint.singlePiston}</b></span>
          <span>نفاثات أعمال: <b style={{ ...tabularStyle, color: '#3fc98b' }}>{activePoint.bizJet}</b></span>
          <span>توربوبروب: <b style={{ ...tabularStyle, color: '#6fd3c3' }}>{activePoint.turboprop}</b></span>
          <span>مكبسية متعددة: <b style={{ ...tabularStyle, color: '#f0a83f' }}>{activePoint.multiPiston}</b></span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. GamaUsHistory (Figure 2-2: US GA Manufacturing 1946–2018)
   ============================================================================ */
interface UsHistoryPoint {
  year: number;
  usUnits: number;
  worldUnits?: number;
  companies: number;
  milestoneId?: string;
}

const US_HISTORY_DATA: UsHistoryPoint[] = [
  { year: 1946, usUnits: 35000, companies: 15, milestoneId: 'ww2' },
  { year: 1951, usUnits: 2302, companies: 13, milestoneId: 'ww2' },
  { year: 1956, usUnits: 6738, companies: 10 },
  { year: 1963, usUnits: 7569, companies: 11, milestoneId: 'strict' },
  { year: 1966, usUnits: 15768, companies: 14 },
  { year: 1970, usUnits: 7292, companies: 11 },
  { year: 1978, usUnits: 17811, companies: 12 },
  { year: 1985, usUnits: 2029, companies: 9 },
  { year: 1990, usUnits: 1144, companies: 11 },
  { year: 1994, usUnits: 928, worldUnits: 1132, companies: 14, milestoneId: 'gara' },
  { year: 2000, usUnits: 2816, worldUnits: 3147, companies: 13 },
  { year: 2001, usUnits: 2634, worldUnits: 2997, companies: 12, milestoneId: 'sep11' },
  { year: 2007, usUnits: 3279, worldUnits: 4277, companies: 16 },
  { year: 2008, usUnits: 3079, worldUnits: 3970, companies: 16, milestoneId: 'rec2008' },
  { year: 2012, usUnits: 1510, worldUnits: 2164, companies: 12 },
  { year: 2015, usUnits: 1627, worldUnits: 2331, companies: 17 },
  { year: 2018, usUnits: 1605, worldUnits: 2443, companies: 18 },
];

const US_MILESTONES = [
  { id: 'ww2', year: 1948, label: 'فائض ما بعد الحرب (1946–1951)', note: 'هبط الإنتاج من 35,000 طائرة عام 1946 إلى 2,302 عام 1951 بسبب توقع خاطئ بتحول الطائرة إلى «سيارة ثانية».' },
  { id: 'strict', year: 1963, label: 'حكم المسؤولية الصارمة (1963)', note: 'قررت المحكمة العليا في كاليفورنيا مبدأ Strict Liability، فارتفعت الدعاوى وأقساط التأمين وأسقطت المبيعات من 17,811 (1978) إلى 928 (1994).' },
  { id: 'gara', year: 1994, label: 'قانون إنعاش الطيران GARA (1994)', note: 'وقّع الرئيس بيل كلينتون قانون GARA (Tort Reform) لتحديد سقف زمني للمسؤولية، مما أنعش الإنتاج تدريجياً من قاع 928 وحدة.' },
  { id: 'sep11', year: 2001, label: 'أحداث 11 سبتمبر (2001)', note: 'تسببت القيود الأمنية واضطراب السوق في انكماش حاد مفاجئ قبل انتعاش منتصف العقد.' },
  { id: 'rec2008', year: 2008, label: 'ركود 2008 الاقتصادي', note: 'هوى الطلب بعد ذروة 2007 ولم يعد حتى 2018 لمستويات ما قبل الركود رغم وجود 18 شركة مصنِّعة.' },
];

export function GamaUsHistory(): ReactElement {
  const [activeMsId, setActiveMsId] = useState<string>('strict');
  const activeMs = useMemo(
    () => US_MILESTONES.find((m) => m.id === activeMsId) ?? US_MILESTONES[0],
    [activeMsId],
  );

  const sx = (yr: number) => 66 + ((yr - 1945) / (2018 - 1945)) * 504;
  const syShip = (u: number) => 204 - (u / 40000) * 176;
  const syComp = (c: number) => 204 - (c / 20) * 176;

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-2: إنتاج طائرات GA في الولايات المتحدة (1946–2018) وعدد الشركات المبلّغة
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {US_MILESTONES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveMsId(m.id)}
              style={{ ...btnStyle(activeMsId === m.id), padding: '4px 8px', minHeight: '30px', fontSize: '11px' }}
            >
              {m.year === 1948 ? '1946–51' : m.year}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 640 245" role="img" aria-label="إنتاج طائرات الطيران العام الأمريكية 1946-2018 (الشكل 2-2)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="237" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 10000, 20000, 30000, 40000].map((v) => {
          const y = syShip(v);
          return (
            <g key={v}>
              <line x1="66" y1={y} x2="570" y2={y} stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
              <text x="58" y={y + 4} fill="#7e93a3" fontSize="9" fontFamily="IBM Plex Mono, monospace" textAnchor="end">
                {v === 0 ? '0' : `${v / 1000}k`}
              </text>
            </g>
          );
        })}

        {[0, 5, 10, 15, 20].map((c) => (
          <text key={c} x="580" y={syComp(c) + 4} fill="#f0a83f" fontSize="9" fontFamily="IBM Plex Mono, monospace" textAnchor="start">
            {c}
          </text>
        ))}

        {/* Highlight milestone */}
        <line x1={sx(activeMs.year)} y1="20" x2={sx(activeMs.year)} y2="204" stroke="#f0a83f" strokeWidth="1.6" strokeDasharray="4 3" />

        {/* Companies reporting (right axis) */}
        <polyline
          fill="none"
          stroke="#f0a83f"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          points={US_HISTORY_DATA.map((d) => `${sx(d.year).toFixed(1)},${syComp(d.companies).toFixed(1)}`).join(' ')}
        />

        {/* Worldwide shipments (1994+) */}
        <polyline
          fill="none"
          stroke="#6fd3c3"
          strokeWidth="2"
          strokeDasharray="5 3"
          points={US_HISTORY_DATA.filter((d) => d.worldUnits !== undefined)
            .map((d) => `${sx(d.year).toFixed(1)},${syShip(d.worldUnits ?? 0).toFixed(1)}`)
            .join(' ')}
        />

        {/* US Shipments */}
        <polyline
          fill="none"
          stroke="#5b8cf5"
          strokeWidth="2.4"
          points={US_HISTORY_DATA.map((d) => `${sx(d.year).toFixed(1)},${syShip(d.usUnits).toFixed(1)}`).join(' ')}
        />

        {[
          { y: 1946, u: 35000, txt: '1946: 35,000' },
          { y: 1966, u: 15768, txt: '1966: 15,768' },
          { y: 1978, u: 17811, txt: '1978: 17,811' },
          { y: 1994, u: 928, txt: '1994: 928' },
        ].map((lbl) => (
          <g key={lbl.y}>
            <circle cx={sx(lbl.y)} cy={syShip(lbl.u)} r="3.5" fill="#e9f0f5" />
            <text x={sx(lbl.y) + (lbl.y === 1946 ? 8 : 0)} y={syShip(lbl.u) - 7} fill="#cbd5e1" fontSize="8.8" fontFamily="IBM Plex Mono, monospace" textAnchor={lbl.y === 1946 ? 'start' : 'middle'}>
              {lbl.txt}
            </text>
          </g>
        ))}

        {[1945, 1955, 1965, 1975, 1985, 1995, 2005, 2015].map((yr) => (
          <text key={yr} x={sx(yr)} y="222" fill="#7e93a3" fontSize="9" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
            {yr}
          </text>
        ))}
        <text x="580" y="18" fill="#f0a83f" fontSize="8.5" textAnchor="start">الشركات</text>
        <text x="58" y="18" fill="#5b8cf5" fontSize="8.5" textAnchor="end">التسليمات</text>
      </svg>

      <div style={panelStyle}>
        <strong style={{ color: 'var(--warn, #f0a83f)', fontSize: '13.5px' }}>{activeMs.label}</strong>
        <p style={{ margin: '5px 0 0', fontSize: '12.5px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          {activeMs.note}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   3. CashFlowHistory (Figure 2-3: Idealized Cash Flow History)
   ============================================================================ */
export function CashFlowHistory(): ReactElement {
  const [peakBurnM, setPeakBurnM] = useState<number>(36);
  const [annualProfitM, setAnnualProfitM] = useState<number>(12);
  const [selectedMs, setSelectedMs] = useState<'pos' | 'deliv' | 'be'>('deliv');

  const curve = useMemo(() => {
    // 0 -> 2 yrs: Position sales begin (slope -0.4*peakBurn/2)
    // 2 -> 4 yrs: Deliveries begin (reaches -peakBurnM at t=4)
    // 4 -> 10 yrs: Positive net inflows at annualProfitM per year
    const tPos = 2.0;
    const cfPos = -0.38 * peakBurnM;
    const tDeliv = 4.0;
    const cfDeliv = -peakBurnM;
    const tBe = tDeliv + peakBurnM / annualProfitM;
    const tEnd = Math.max(10, Math.ceil(tBe + 1.5));
    const cfEnd = -peakBurnM + (tEnd - tDeliv) * annualProfitM;

    const pts: Array<[number, number]> = [
      [0, 0],
      [tPos, cfPos],
      [tDeliv, cfDeliv],
      [tEnd, cfEnd],
    ];
    return { tPos, cfPos, tDeliv, cfDeliv, tBe, tEnd, cfEnd, pts };
  }, [peakBurnM, annualProfitM]);

  const sx = (t: number) => 60 + (t / curve.tEnd) * 545;
  const yMin = -Math.max(peakBurnM * 1.15, 20);
  const yMax = Math.max(curve.cfEnd * 1.15, 25);
  const sy = (cf: number) => 200 - ((cf - yMin) / (yMax - yMin)) * 170;

  const msInfo: Record<'pos' | 'deliv' | 'be', { title: string; text: string }> = {
    pos: {
      title: 'بدء مبيعات حجوزات التصنيع (Position Sales Begin)',
      text: 'يدفع العملاء الأوائل دفعات حجز مقدمة تقلل قليلاً معدل نزيف السيولة أثناء التصميم الأولي، لكنها لا تعكس الاتجاه السالب بعد.',
    },
    deliv: {
      title: `بدء تسليم الطائرات (Deliveries Begin — ذروة العجز -$${peakBurnM}M)`,
      text: 'يمثل هذا القاع أقصى احتياج تمويلي للمشروع (Peak Capital Requirement) بعد إنفاق الهندسة والقوالب وبناء النماذج الأولية وقبل تدفق إيرادات التسليم المنتظم.',
    },
    be: {
      title: `نقطة التعادل التراكمي (Break-Even @ السنة ${curve.tBe.toFixed(1)})`,
      text: 'اللحظة التي يقطع فيها منحنى التدفق النقدي التراكمي محور الصفر، فيسترد المستثمرون رأس المال ويبدأ المشروع بتوليد ربح صافٍ موجب.',
    },
  };

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-3: التدفق النقدي التراكمي المثالي لمشروع طائرة جديدة (Jacobson &amp; Tsubaki)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>ذروة العجز ($M):</span>
            <input type="range" min={15} max={70} step={1} value={peakBurnM} onChange={(e) => setPeakBurnM(Number(e.target.value))} aria-label="ذروة العجز التمويلي" />
            <b style={{ ...tabularStyle, color: 'var(--drag, #ef6a6a)' }}>-${peakBurnM}M</b>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>صافي التدفق السنوي بعد التسليم ($M/yr):</span>
            <input type="range" min={5} max={25} step={1} value={annualProfitM} onChange={(e) => setAnnualProfitM(Number(e.target.value))} aria-label="صافي التدفق السنوي" />
            <b style={{ ...tabularStyle, color: 'var(--thrust, #3fc98b)' }}>+${annualProfitM}M</b>
          </label>
        </div>
      </div>

      <svg viewBox="0 0 640 235" role="img" aria-label="منحنى التدفق النقدي التراكمي لمشروع تطوير الطائرة (الشكل 2-3)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="227" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {/* Zero break-even line */}
        <line x1="60" y1={sy(0)} x2="605" y2={sy(0)} stroke="#ef6a6a" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="598" y={sy(0) - 6} fill="#ef6a6a" fontSize="9.5" textAnchor="end">خط التعادل (Break-Even = $0)</text>

        <line x1="60" y1="24" x2="60" y2="205" stroke="rgba(220,235,245,0.2)" strokeWidth="1.2" />
        <text x="52" y={sy(0) + 4} fill="#cbd5e1" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">0</text>
        <text x="52" y={sy(-peakBurnM) + 4} fill="#ef6a6a" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">-{peakBurnM}M</text>

        <polyline
          fill="none"
          stroke="#5b8cf5"
          strokeWidth="2.8"
          points={curve.pts.map(([t, cf]) => `${sx(t).toFixed(1)},${sy(cf).toFixed(1)}`).join(' ')}
        />

        {[
          { id: 'pos' as const, x: sx(curve.tPos), y: sy(curve.cfPos), lbl: 'بدء الحجوزات' },
          { id: 'deliv' as const, x: sx(curve.tDeliv), y: sy(curve.cfDeliv), lbl: 'بدء التسليمات' },
          { id: 'be' as const, x: sx(curve.tBe), y: sy(0), lbl: `التعادل (${curve.tBe.toFixed(1)} سنة)` },
        ].map((m) => {
          const active = selectedMs === m.id;
          return (
            <g key={m.id} onClick={() => setSelectedMs(m.id)} style={{ cursor: 'pointer' }}>
              <circle cx={m.x} cy={m.y} r={active ? 6.5 : 5} fill={m.id === 'be' ? '#3fc98b' : '#f0a83f'} stroke="#ffffff" strokeWidth={active ? 2 : 1} />
              <text x={m.x} y={m.id === 'be' ? m.y - 12 : m.y + 18} fill={active ? '#ffffff' : '#cbd5e1'} fontSize="9.5" fontWeight={active ? '700' : '400'} textAnchor="middle">
                {m.lbl}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={panelStyle}>
        <strong style={{ color: 'var(--accent, #6fd3c3)', fontSize: '13.5px' }}>{msInfo[selectedMs].title}</strong>
        <p style={{ margin: '5px 0 0', fontSize: '12.5px', lineHeight: 1.75, color: 'var(--muted, #a9bcc9)' }}>
          {msInfo[selectedMs].text}
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   4. EastlakeFlowchart (Figure 2-4: Eastlake Cost Model Flowchart)
   ============================================================================ */
interface FlowNodeInfo {
  id: string;
  label: string;
  formula: string;
  desc: string;
  valueStr: (s: {
    hEngr: number;
    hTool: number;
    hMfg: number;
    cEngr: number;
    cDev: number;
    cFt: number;
    cTool: number;
    cMfg: number;
    cQc: number;
    cMat: number;
    cFix: number;
    vscQdf: number;
    cVar: number;
    cTotal: number;
    cIns: number;
    msp: number;
    pTarget: number;
  }) => string;
}

const EASTLAKE_NODES: FlowNodeInfo[] = [
  { id: 'cer1', label: 'CER 1: ساعات الهندسة', formula: '0.0396 W^0.791 V_H^1.526 N^0.183 F_CERT1 F_CF1 F_COMP1 F_PRESS1', desc: 'تقدير إجمالي ساعات التصميم الهندسي وRDT&E.', valueStr: (s) => `${Math.round(s.hEngr).toLocaleString('en-US')} h` },
  { id: 'cer2', label: 'CER 2: ساعات العدد', formula: '1.0032 W^0.764 V_H^0.899 N^0.178 Q_m^0.066 F_TAPER2 …', desc: 'تصميم وبناء القوالب والمثبتات والجيجات (Jigs & Molds).', valueStr: (s) => `${Math.round(s.hTool).toLocaleString('en-US')} h` },
  { id: 'cer3', label: 'CER 3: ساعات التصنيع', formula: '9.6613 W^0.74 V_H^0.543 N^0.524 F_CERT3 F_CF3 F_COMP3', desc: 'ساعات العمالة المباشرة لتصنيع الأسطول المخطط N.', valueStr: (s) => `${Math.round(s.hMfg).toLocaleString('en-US')} h` },
  { id: 'cer4', label: 'CER 4: تكلفة الهندسة', formula: 'C_ENGR = H_ENGR · R_ENGR ($92) · CPI_2012', desc: 'تحويل ساعات الهندسة إلى دولارات شاملة النفقات العامة.', valueStr: (s) => fmtUsd(s.cEngr) },
  { id: 'cer5', label: 'CER 5: الدعم التطويري', formula: '0.06458 W^0.873 V_H^1.89 N_P^0.346 CPI_2012 …', desc: 'الإدارة واللوجستيات والموارد البشرية وصيانة المنشآت.', valueStr: (s) => fmtUsd(s.cDev) },
  { id: 'cer6', label: 'CER 6: اختبارات الطيران', formula: '0.009646 W^1.16 V_H^1.3718 N_P^1.281 CPI_2012 F_CERT6', desc: 'تكلفة برنامج اختبارات الطيران والاعتماد للنماذج الأولية.', valueStr: (s) => fmtUsd(s.cFt) },
  { id: 'cer7', label: 'CER 7: تكلفة القوالب', formula: 'C_TOOL = H_TOOL · R_TOOL ($61) · CPI_2012', desc: 'تصنيع وصيانة القوالب والعدد الإنتاجية.', valueStr: (s) => fmtUsd(s.cTool) },
  { id: 'cer8', label: 'CER 8: عمالة التصنيع', formula: 'C_MFG = H_MFG · R_MFG ($53) · CPI_2012', desc: 'أجور عمال وفنيي خطوط الإنتاج شاملة النفقات العامة.', valueStr: (s) => fmtUsd(s.cMfg) },
  { id: 'cer9', label: 'CER 9: ضبط الجودة', formula: 'C_QC = 0.13 · C_MFG · F_CERT9 · F_COMP9', desc: 'تكلفة الفحص والاختبار لإثبات مطابقة المنتج للرسومات.', valueStr: (s) => fmtUsd(s.cQc) },
  { id: 'cer10', label: 'CER 10: المواد الخام', formula: '24.896 W^0.689 V_H^0.624 N^0.792 CPI_2012 …', desc: 'صفائح الألمنيوم أو المركبات المسبقة التشريب والمواد الأولية.', valueStr: (s) => fmtUsd(s.cMat) },
  { id: 'vsc', label: 'المكونات الموردة VSC × QDF', formula: 'VSC = (-17500 gear + Avionics + Engine + Prop) · QDF', desc: 'مكونات تُشترى من الموردين وتُخفض بمعامل الخصم الكمي QDF.', valueStr: (s) => `${fmtUsd(s.vscQdf)} / unit` },
  { id: 'cer11', label: 'CER 11: تكلفة الاعتماد C_fix', formula: 'C_fix = C_ENGR + C_DEV + C_FT + C_TOOL', desc: 'إجمالي التكلفة الثابتة غير المرتبطة بعدد الوحدات المباعة.', valueStr: (s) => fmtUsd(s.cFix) },
  { id: 'cer12', label: 'CER 12: التكلفة المتغيرة C_var', formula: 'C_var = (C_MFG+C_QC+C_MAT)/N + VSC_QDF + C_INS', desc: 'التكلفة المتغيرة للوحدة الواحدة.', valueStr: (s) => `${fmtUsd(s.cVar)} / unit` },
  { id: 'msp', label: 'الحد الأدنى لسعر البيع MSP', formula: 'MSP = C_fix/N + C_var (شاملاً 15% تأمين مسؤولية)', desc: 'أقل سعر يغطي التكاليف دون خسارة؛ ثم يُضاف هامش الربح لتحديد سعر العميل.', valueStr: (s) => `${fmtUsd(s.msp)} (سعر البيع: ${fmtUsd(s.pTarget)})` },
];

export function EastlakeFlowchart(): ReactElement {
  const simConfig = useSimulation((st) => st.config);
  const simFlight = useSimulation((st) => st.flight);
  const simOutput = useSimulation((st) => st.output);

  const [sourceMode, setSourceMode] = useState<'ex23' | 'live'>('ex23');
  const [isComposite, setIsComposite] = useState<boolean>(true);
  const [applyQdf, setApplyQdf] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<string>('msp');

  const stats = useMemo(() => {
    const isLive = sourceMode === 'live';
    const wAirframe = isLive ? Math.max(0.65 * simOutput.weights.m_empty_kg * 2.20462262, 200) : 1100;
    const vhKtas = isLive ? Math.max(simFlight.airspeed_ms * 1.94384449, 40) : 185;
    const fComp = isLive ? (simConfig.material === 'cfrp' ? 1.0 : simConfig.material === 'fiberglass' ? 0.5 : 0.0) : isComposite ? 1.0 : 0.0;
    const fTaper2 = isLive && simConfig.taper_ratio >= 0.98 ? 0.95 : 1.0;

    const N = 1000;
    const Qm = 17;
    const Np = 4;
    const cpi12 = 1.1;

    const hEngr = 0.0396 * Math.pow(wAirframe, 0.791) * Math.pow(vhKtas, 1.526) * Math.pow(N, 0.183) * (1 + fComp);
    const hTool = 1.0032 * Math.pow(wAirframe, 0.764) * Math.pow(vhKtas, 0.899) * Math.pow(N, 0.178) * Math.pow(Qm, 0.066) * (1 + fComp) * fTaper2;
    const hMfg = 9.6613 * Math.pow(wAirframe, 0.74) * Math.pow(vhKtas, 0.543) * Math.pow(N, 0.524) * (1 + 0.25 * fComp);

    const cEngr = hEngr * 92 * cpi12;
    const cDev = 0.06458 * Math.pow(wAirframe, 0.873) * Math.pow(vhKtas, 1.89) * Math.pow(Np, 0.346) * cpi12 * (1 + 0.5 * fComp);
    const cFt = 0.009646 * Math.pow(wAirframe, 1.16) * Math.pow(vhKtas, 1.3718) * Math.pow(Np, 1.281) * cpi12 * 5;
    const cTool = hTool * 61 * cpi12;
    const cMfg = hMfg * 53 * cpi12;
    const cQc = 0.13 * cMfg * (1 + 0.5 * fComp);
    const cMat = 24.896 * Math.pow(wAirframe, 0.689) * Math.pow(vhKtas, 0.624) * Math.pow(N, 0.792) * cpi12;

    const cFix = cEngr + cDev + cFt + cTool;
    const qdf = applyQdf ? Math.pow(0.95, 1.4427 * Math.log(N)) : 1.0;

    const vscRaw = isLive
      ? (simConfig.retractable_gear ? 0 : -17500) + 22000 + 66900 + 8200
      : -17500 + 35000 + 102526 + 14000;
    const vscQdf = vscRaw * qdf;
    const pTarget = isLive ? Math.round(((cFix + cMfg + cQc + cMat) / N + vscQdf) * 1.45) : 350000;
    const cIns = 0.15 * pTarget;
    const cVar = (cMfg + cQc + cMat) / N + vscQdf + cIns;
    const msp = cFix / N + cVar;
    const cTotal = msp - cIns;

    return { hEngr, hTool, hMfg, cEngr, cDev, cFt, cTool, cMfg, cQc, cMat, cFix, vscQdf, cVar, cTotal, cIns, msp, pTarget };
  }, [sourceMode, isComposite, applyQdf, simConfig, simFlight, simOutput]);

  const activeNode = useMemo(
    () => EASTLAKE_NODES.find((n) => n.id === selectedId) ?? EASTLAKE_NODES[EASTLAKE_NODES.length - 1],
    [selectedId],
  );

  const flowCols: Array<{ title: string; ids: string[]; color: string }> = [
    { title: '١. ساعات العمل (Workhours)', ids: ['cer1', 'cer2', 'cer3'], color: '#5b8cf5' },
    { title: '٢. التكاليف والموردون (CER 4–10 + VSC)', ids: ['cer4', 'cer5', 'cer6', 'cer7', 'cer8', 'cer9', 'cer10', 'vsc'], color: '#6fd3c3' },
    { title: '٣. التجميع والتسعير (C_fix, C_var & MSP)', ids: ['cer11', 'cer12', 'msp'], color: '#f0a83f' },
  ];

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-4: المخطط الانسيابي التفاعلي لنموذج إيستليك (Eastlake Cost Model Flowchart)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button type="button" onClick={() => setSourceMode('ex23')} style={btnStyle(sourceMode === 'ex23')}>مثال الكتاب 2-3 (SR22/TTx)</button>
          <button type="button" onClick={() => setSourceMode('live')} style={btnStyle(sourceMode === 'live')}>طائرة المختبر الحية</button>
          {sourceMode === 'ex23' && (
            <button type="button" onClick={() => setIsComposite((v) => !v)} style={btnStyle(isComposite)}>
              {isComposite ? 'مركّب 100% (f_comp=1)' : 'ألومنيوم (f_comp=0)'}
            </button>
          )}
          <button type="button" onClick={() => setApplyQdf((v) => !v)} style={btnStyle(applyQdf)}>
            {applyQdf ? 'مع خصم QDF (0.5998)' : 'بدون خصم QDF (1.0)'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' }}>
        {flowCols.map((col) => (
          <div key={col.title} style={{ background: '#0a0f14', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ fontSize: '11.5px', fontWeight: 700, color: col.color, marginBottom: '2px' }}>{col.title}</div>
            {col.ids.map((id) => {
              const node = EASTLAKE_NODES.find((n) => n.id === id);
              if (!node) return null;
              const isSel = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  style={{
                    textAlign: 'right',
                    background: isSel ? 'rgba(111,211,195,0.16)' : '#121a22',
                    border: `1px solid ${isSel ? col.color : 'rgba(220,235,245,0.12)'}`,
                    borderRadius: '8px',
                    padding: '7px 10px',
                    color: '#e9f0f5',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{ fontSize: '11.5px', fontWeight: isSel ? 700 : 500 }}>{node.label}</span>
                  <span style={{ ...tabularStyle, fontSize: '11px', color: col.color, whiteSpace: 'nowrap' }}>{node.valueStr(stats)}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong style={{ color: 'var(--accent, #6fd3c3)', fontSize: '14px' }}>{activeNode.label}</strong>
          <span style={{ ...tabularStyle, fontSize: '13px', fontWeight: 700, color: 'var(--warn, #f0a83f)' }}>{activeNode.valueStr(stats)}</span>
        </div>
        <p style={{ margin: '6px 0 4px', fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>{activeNode.desc}</p>
        <div dir="ltr" style={{ ...tabularStyle, fontSize: '11.5px', color: '#cbd5e1', background: '#0a0f14', padding: '6px 10px', borderRadius: '6px', border: '1px solid var(--line)' }}>
          {activeNode.formula}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. QdfCurve (Figure 2-5: Quantity Discount Factor)
   ============================================================================ */
export function QdfCurve(): ReactElement {
  const [nUnits, setNUnits] = useState<number>(1000);
  const [fExp, setFExp] = useState<number>(0.95);

  const fOptions = [
    { val: 0.95, label: '95% (الموصى به)', color: '#6fd3c3' },
    { val: 0.90, label: '90%', color: '#5b8cf5' },
    { val: 0.85, label: '85%', color: '#f0a83f' },
    { val: 0.80, label: '80%', color: '#ef6a6a' },
  ];

  const qdfValue = useMemo(() => Math.pow(fExp, 1.4427 * Math.log(Math.max(1, nUnits))), [fExp, nUnits]);
  const rawVscEx23 = -17500 + 35000 + 102526 + 14000; // $134,026
  const discountedVsc = rawVscEx23 * qdfValue;

  const sx = (n: number) => 56 + (n / 2000) * 556;
  const sy = (q: number) => 204 - q * 176;

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-5: منحنى معامل الخصم الكمي (QDF) حسب فعالية الخبرة (80%–95%)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {fOptions.map((o) => (
            <button key={o.val} type="button" onClick={() => setFExp(o.val)} style={{ ...btnStyle(fExp === o.val), padding: '4px 9px', minHeight: '30px', fontSize: '11px' }}>
              F_EXP = {o.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '10px', fontSize: '12px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span>حجم الإنتاج (N = {nUnits} طائرة):</span>
          <input type="range" min={10} max={2000} step={10} value={nUnits} onChange={(e) => setNUnits(Number(e.target.value))} aria-label="عدد الوحدات لحساب QDF" />
          <span style={{ ...tabularStyle, color: 'var(--accent)', fontWeight: 700 }}>QDF = {qdfValue.toFixed(4)}</span>
        </label>
      </div>

      <svg viewBox="0 0 640 235" role="img" aria-label="منحنى معامل الخصم الكمي QDF (الشكل 2-5)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="227" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((q) => (
          <g key={q}>
            <line x1="56" y1={sy(q)} x2="612" y2={sy(q)} stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
            <text x="48" y={sy(q) + 4} fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">{q.toFixed(1)}</text>
          </g>
        ))}
        {[0, 500, 1000, 1500, 2000].map((n) => (
          <g key={n}>
            <line x1={sx(n)} y1="26" x2={sx(n)} y2="204" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
            <text x={sx(n)} y="220" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{n}</text>
          </g>
        ))}

        {fOptions.map((o) => {
          const pts: string[] = [];
          for (let n = 10; n <= 2000; n += 40) {
            const q = Math.pow(o.val, 1.4427 * Math.log(n));
            pts.push(`${sx(n).toFixed(1)},${sy(q).toFixed(1)}`);
          }
          const active = fExp === o.val;
          return (
            <polyline
              key={o.val}
              fill="none"
              stroke={o.color}
              strokeWidth={active ? 2.8 : 1.5}
              opacity={active ? 1 : 0.5}
              points={pts.join(' ')}
            />
          );
        })}

        <line x1={sx(nUnits)} y1="26" x2={sx(nUnits)} y2="204" stroke="rgba(255,255,255,0.28)" strokeDasharray="3 3" />
        <circle cx={sx(nUnits)} cy={sy(qdfValue)} r="6" fill="#ffffff" stroke="#6fd3c3" strokeWidth="2.2" />
      </svg>

      <div style={{ ...panelStyle, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', fontSize: '12.5px' }}>
        <span>VSC الخام (مثال 2-3): <b style={tabularStyle}>{fmtUsd(rawVscEx23)}</b></span>
        <span>VSC بعد QDF: <b style={{ ...tabularStyle, color: 'var(--accent)' }}>{fmtUsd(discountedVsc)}</b></span>
        <span>الوفورات للوحدة: <b style={{ ...tabularStyle, color: 'var(--thrust)' }}>{fmtUsd(rawVscEx23 - discountedVsc)} ({((1 - qdfValue) * 100).toFixed(1)}%)</b></span>
      </div>
    </div>
  );
}

/* ============================================================================
   6. UnitPriceVsVolume (Figure 2-6: Minimum Selling Price vs. Units Produced)
   ============================================================================ */
function evalEx23AtN(n: number, isComp: boolean, useQdf: boolean) {
  const W = 1100;
  const V = 185;
  const Qm = Math.max(1, n / 60);
  const fComp = isComp ? 1 : 0;
  const cpi12 = 1.1;

  const hEngr = 0.0396 * Math.pow(W, 0.791) * Math.pow(V, 1.526) * Math.pow(n, 0.183) * (1 + fComp);
  const hTool = 1.0032 * Math.pow(W, 0.764) * Math.pow(V, 0.899) * Math.pow(n, 0.178) * Math.pow(Qm, 0.066) * (1 + fComp);
  const hMfg = 9.6613 * Math.pow(W, 0.74) * Math.pow(V, 0.543) * Math.pow(n, 0.524) * (1 + 0.25 * fComp);

  const cEngr = hEngr * 92 * cpi12;
  const cDev = 0.06458 * Math.pow(W, 0.873) * Math.pow(V, 1.89) * Math.pow(4, 0.346) * cpi12 * (1 + 0.5 * fComp);
  const cFt = 0.009646 * Math.pow(W, 1.16) * Math.pow(V, 1.3718) * Math.pow(4, 1.281) * cpi12 * 5;
  const cTool = hTool * 61 * cpi12;
  const cMfg = hMfg * 53 * cpi12;
  const cQc = 0.13 * cMfg * (1 + 0.5 * fComp);
  const cMat = 24.896 * Math.pow(W, 0.689) * Math.pow(V, 0.624) * Math.pow(n, 0.792) * cpi12;

  const cFix = cEngr + cDev + cFt + cTool;
  const qdf = useQdf ? Math.pow(0.95, 1.4427 * Math.log(Math.max(1, n))) : 1.0;
  const vsc = (-17500 + 35000 + 102526 + 14000) * qdf;
  const cIns = 52500; // 15% of $350,000 in Example 2-3
  const cVar = (cMfg + cQc + cMat) / n + vsc + cIns;
  const msp = cFix / n + cVar;
  return { cFix, cVar, msp };
}

export function UnitPriceVsVolume(): ReactElement {
  const [nInspect, setNInspect] = useState<number>(400);
  const [isComp, setIsComp] = useState<boolean>(true);
  const [useQdf, setUseQdf] = useState<boolean>(true);

  const pts = useMemo(() => {
    const arr: Array<{ n: number; mspM: number; fixUnit: number; varUnit: number }> = [];
    for (let n = 40; n <= 1000; n += 20) {
      const r = evalEx23AtN(n, isComp, useQdf);
      arr.push({ n, mspM: r.msp / 1e6, fixUnit: r.cFix / n, varUnit: r.cVar });
    }
    return arr;
  }, [isComp, useQdf]);

  const current = useMemo(() => evalEx23AtN(nInspect, isComp, useQdf), [nInspect, isComp, useQdf]);

  const sx = (n: number) => 58 + (n / 1000) * 554;
  const sy = (m: number) => 204 - (Math.min(1.5, m) / 1.5) * 176;

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-6: انخفاض الحد الأدنى لسعر البيع تقاربياً مع ارتفاع حجم الإنتاج (Example 2-3b)
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setIsComp((v) => !v)} style={btnStyle(isComp)}>
            {isComp ? 'مركّب (f_comp=1)' : 'ألومنيوم (f_comp=0)'}
          </button>
          <button type="button" onClick={() => setUseQdf((v) => !v)} style={btnStyle(useQdf)}>
            {useQdf ? 'مع QDF 95%' : 'بدون QDF'}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '10px', fontSize: '12px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span>حجم الإنتاج المخطط (N = {nInspect} طائرة):</span>
          <input type="range" min={50} max={1000} step={10} value={nInspect} onChange={(e) => setNInspect(Number(e.target.value))} aria-label="حجم الإنتاج لمنحنى السعر" />
          <span style={{ ...tabularStyle, color: 'var(--warn)', fontWeight: 700 }}>{fmtUsd(current.msp)}</span>
        </label>
      </div>

      <svg viewBox="0 0 640 235" role="img" aria-label="الحد الأدنى لسعر البيع مقابل عدد الوحدات المنتجة (الشكل 2-6)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="227" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 0.5, 1.0, 1.5].map((m) => (
          <g key={m}>
            <line x1="58" y1={sy(m)} x2="612" y2={sy(m)} stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
            <text x="50" y={sy(m) + 4} fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">${m.toFixed(1)}M</text>
          </g>
        ))}
        {[0, 200, 400, 600, 800, 1000].map((n) => (
          <g key={n}>
            <line x1={sx(n)} y1="26" x2={sx(n)} y2="204" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
            <text x={sx(n)} y="220" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{n}</text>
          </g>
        ))}

        {/* Reference aluminum comparison curve */}
        <polyline
          fill="none"
          stroke="rgba(111,211,195,0.35)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          points={pts.map((p) => {
            const alt = evalEx23AtN(p.n, !isComp, useQdf).msp / 1e6;
            return `${sx(p.n).toFixed(1)},${sy(alt).toFixed(1)}`;
          }).join(' ')}
        />

        <polyline
          fill="none"
          stroke="#5b8cf5"
          strokeWidth="2.8"
          points={pts.map((p) => `${sx(p.n).toFixed(1)},${sy(p.mspM).toFixed(1)}`).join(' ')}
        />

        <line x1={sx(nInspect)} y1="26" x2={sx(nInspect)} y2="204" stroke="rgba(240,168,63,0.4)" strokeDasharray="3 3" />
        <circle cx={sx(nInspect)} cy={sy(current.msp / 1e6)} r="6" fill="#f0a83f" stroke="#ffffff" strokeWidth="2" />
      </svg>

      <div style={{ ...panelStyle, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', fontSize: '12.5px' }}>
        <span>حصة التكلفة الثابتة (C_fix/N): <b style={{ ...tabularStyle, color: 'var(--weight)' }}>{fmtUsd(current.cFix / nInspect)}</b></span>
        <span>التكلفة المتغيرة (C_var): <b style={{ ...tabularStyle, color: 'var(--drag)' }}>{fmtUsd(current.cVar)}</b></span>
        <span>الحد الأدنى لسعر البيع (MSP): <b style={{ ...tabularStyle, color: 'var(--accent)' }}>{fmtUsd(current.msp)}</b></span>
      </div>
    </div>
  );
}

/* ============================================================================
   7. BreakEvenChart (Figure 2-7 & Exercise 4 Two-Tier Pricing)
   ============================================================================ */
export function BreakEvenChart(): ReactElement {
  const [tierMode, setTierMode] = useState<'ex24' | 'ex4'>('ex24');
  const [customPriceK, setCustomPriceK] = useState<number>(350);

  const sim = useMemo(() => {
    if (tierMode === 'ex24') {
      const cFixM = 36.444233;
      const cVarM = 0.196672;
      const pM = customPriceK / 1000;
      const nBe = pM > cVarM ? cFixM / (pM - cVarM) : Infinity;
      const maxN = 1100;
      return {
        maxN,
        maxYM: 400,
        cFixM,
        costPts: [[0, cFixM], [maxN, cFixM + cVarM * maxN]] as Array<[number, number]>,
        revPts: [[0, 0], [maxN, pM * maxN]] as Array<[number, number]>,
        nBe,
        beYM: pM * nBe,
        summary: `نقطة التعادل عند سعر ${fmtUsd(customPriceK * 1000)}: ${Number.isFinite(nBe) ? Math.round(nBe) : '∞'} طائرة (مقارنة الكتاب: 238 @ $350k، 353 @ $300k، 1000 @ $233,117).`,
      };
    }
    // Exercise 4: FC = 50M, U = 0.285M, P1 = 0.350M for N1 = 300, then P2 = 0.450M
    const cFixM = 50;
    const uM = 0.285;
    const p1 = 0.35;
    const p2 = 0.45;
    const n1 = 300;
    const nBe = (cFixM + n1 * (p2 - p1)) / (p2 - uM); // 484.85 -> 485
    const nBeFlat = cFixM / (p1 - uM); // 769.23 -> 770
    const maxN = 900;
    return {
      maxN,
      maxYM: 360,
      cFixM,
      costPts: [[0, cFixM], [maxN, cFixM + uM * maxN]] as Array<[number, number]>,
      revPts: [[0, 0], [n1, n1 * p1], [maxN, n1 * p1 + (maxN - n1) * p2]] as Array<[number, number]>,
      nBe,
      beYM: n1 * p1 + (nBe - n1) * p2,
      summary: `التمرين (4) — تسعير متدرج: P1=$350k لأول 300 طائرة ثم P2=$450k ← نقطة التعادل = ${Math.ceil(nBe)} وحدة (مقابل ${Math.ceil(nBeFlat)} وحدة لو استمر السعر عند P1!).`,
    };
  }, [tierMode, customPriceK]);

  const sx = (n: number) => 58 + (n / sim.maxN) * 554;
  const sy = (m: number) => 204 - (m / sim.maxYM) * 176;

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          الشكل 2-7: تحليل نقطة التعادل للتكلفة الكلية والإيراد (Break-Even Analysis — Example 2-4 &amp; Ex. 4)
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => setTierMode('ex24')} style={btnStyle(tierMode === 'ex24')}>مثال 2-4 (الشكل 2-7)</button>
          <button type="button" onClick={() => setTierMode('ex4')} style={btnStyle(tierMode === 'ex4')}>التمرين 4 (سعر متدرج P1→P2)</button>
        </div>
      </div>

      {tierMode === 'ex24' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px', fontSize: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>سعر البيع المختار ($k):</span>
            <input type="range" min={220} max={460} step={1} value={customPriceK} onChange={(e) => setCustomPriceK(Number(e.target.value))} aria-label="سعر البيع لحساب نقطة التعادل" />
            <b style={{ ...tabularStyle, color: 'var(--accent)' }}>{fmtUsd(customPriceK * 1000)}</b>
          </label>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { p: 233.117, lbl: '$233k (1000u)' },
              { p: 300, lbl: '$300k (353u)' },
              { p: 350, lbl: '$350k (238u)' },
            ].map((pr) => (
              <button key={pr.lbl} type="button" onClick={() => setCustomPriceK(Math.round(pr.p))} style={{ ...btnStyle(Math.abs(customPriceK - pr.p) < 2), padding: '4px 8px', minHeight: '30px', fontSize: '11px' }}>
                {pr.lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      <svg viewBox="0 0 640 235" role="img" aria-label="مخطط نقطة التعادل للتكاليف والإيرادات (الشكل 2-7)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="227" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {[0, 100, 200, 300, 400].filter((v) => v <= sim.maxYM).map((v) => (
          <g key={v}>
            <line x1="58" y1={sy(v)} x2="612" y2={sy(v)} stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
            <text x="50" y={sy(v) + 4} fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">${v}M</text>
          </g>
        ))}

        {/* Fixed cost horizontal dashed */}
        <line x1="58" y1={sy(sim.cFixM)} x2="612" y2={sy(sim.cFixM)} stroke="#f0a83f" strokeWidth="1.5" strokeDasharray="5 3" />
        <text x="68" y={sy(sim.cFixM) - 6} fill="#f0a83f" fontSize="9">التكلفة الثابتة C_fix = ${sim.cFixM.toFixed(1)}M</text>

        {/* Total cost */}
        <polyline fill="none" stroke="#ef6a6a" strokeWidth="2.4" points={sim.costPts.map(([n, y]) => `${sx(n).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')} />

        {/* Revenue */}
        <polyline fill="none" stroke="#3fc98b" strokeWidth="2.6" points={sim.revPts.map(([n, y]) => `${sx(n).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')} />

        {/* Break-even intersection */}
        {Number.isFinite(sim.nBe) && sim.nBe <= sim.maxN && (
          <g>
            <line x1={sx(sim.nBe)} y1={sy(sim.beYM)} x2={sx(sim.nBe)} y2="204" stroke="#6fd3c3" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx={sx(sim.nBe)} cy={sy(sim.beYM)} r="6.5" fill="#6fd3c3" stroke="#ffffff" strokeWidth="2" />
            <text x={sx(sim.nBe)} y={sy(sim.beYM) - 12} fill="#6fd3c3" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">
              N_BE = {Math.ceil(sim.nBe)} units
            </text>
          </g>
        )}

        {[0, 200, 400, 600, 800, 1000].filter((n) => n <= sim.maxN).map((n) => (
          <text key={n} x={sx(n)} y="220" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{n}</text>
        ))}
      </svg>

      <div style={panelStyle}>
        <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.75, color: 'var(--text)' }}>{sim.summary}</p>
      </div>
    </div>
  );
}

/* ============================================================================
   8. Table25AccuracyChart (§2.2.3 & Table 2-5: Predicted vs Actual for 27 Aircraft)
   ============================================================================ */
interface AccuracyRow {
  model: string;
  cat: 'single' | 'twin';
  units: number;
  pred: number;
  retail: number;
  ratio: number;
}

const TABLE25_DATA: AccuracyRow[] = [
  { model: 'Cessna C-172', cat: 'single', units: 633, pred: 320819, retail: 425000, ratio: 0.755 },
  { model: 'Cessna C-182', cat: 'single', units: 160, pred: 538610, retail: 480000, ratio: 1.122 },
  { model: 'Cessna T206H', cat: 'single', units: 202, pred: 603393, retail: 665000, ratio: 0.907 },
  { model: 'Cessna TTx', cat: 'single', units: 121, pred: 1018588, retail: 715000, ratio: 1.425 },
  { model: 'Aviat Husky A1C-180', cat: 'single', units: 181, pred: 313069, retail: 257278, ratio: 1.217 },
  { model: 'Aviat Husky A1C-200', cat: 'single', units: 181, pred: 332075, retail: 314064, ratio: 1.057 },
  { model: 'Beechcraft Bonanza G36', cat: 'single', units: 108, pred: 903681, retail: 815000, ratio: 1.109 },
  { model: 'Cirrus SR20', cat: 'single', units: 208, pred: 669860, retail: 439000, ratio: 1.526 },
  { model: 'Cirrus SR22', cat: 'single', units: 648, pred: 528012, retail: 609900, ratio: 0.866 },
  { model: 'Cirrus SR22T', cat: 'single', units: 805, pred: 551810, retail: 709900, ratio: 0.777 },
  { model: 'Diamond DA20-C1', cat: 'single', units: 69, pred: 657541, retail: 234800, ratio: 2.800 },
  { model: 'Diamond DA40 XLT', cat: 'single', units: 364, pred: 433516, retail: 389800, ratio: 1.112 },
  { model: 'Diamond DA40 Tundra', cat: 'single', units: 364, pred: 468554, retail: 455000, ratio: 1.030 },
  { model: 'Diamond DA40 NG', cat: 'single', units: 364, pred: 481681, retail: 429890, ratio: 1.120 },
  { model: 'Mahindra Airvan 8', cat: 'single', units: 56, pred: 968573, retail: 798256, ratio: 1.213 },
  { model: 'Mahindra Airvan 8 Turbo', cat: 'single', units: 56, pred: 998224, retail: 827133, ratio: 1.207 },
  { model: 'Piper Warrior', cat: 'single', units: 50, pred: 641177, retail: 340000, ratio: 1.886 },
  { model: 'Piper Archer LX', cat: 'single', units: 291, pred: 338101, retail: 372400, ratio: 0.908 },
  { model: 'Piper Archer DX', cat: 'single', units: 291, pred: 340952, retail: 412000, ratio: 0.828 },
  { model: 'Piper Arrow', cat: 'single', units: 36, pred: 1009712, retail: 467000, ratio: 2.162 },
  { model: 'Piper Matrix', cat: 'single', units: 13, pred: 4194726, retail: 916680, ratio: 4.576 },
  { model: 'Piper M350', cat: 'single', units: 126, pred: 1114711, retail: 1178000, ratio: 0.946 },
  { model: 'Tecnam P2010', cat: 'single', units: 80, pred: 572458, retail: 344160, ratio: 1.663 },
  { model: 'Tecnam P2010 IO-390', cat: 'single', units: 100, pred: 566270, retail: 399360, ratio: 1.418 },
  { model: 'Beechcraft Baron G58', cat: 'twin', units: 120, pred: 1671978, retail: 1400000, ratio: 1.194 },
  { model: 'Diamond DA42-VI', cat: 'twin', units: 214, pred: 969797, retail: 739800, ratio: 1.311 },
  { model: 'Diamond DA62', cat: 'twin', units: 101, pred: 1459803, retail: 1100000, ratio: 1.327 },
  { model: 'Piper PA-44-180', cat: 'twin', units: 103, pred: 1093653, retail: 699990, ratio: 1.562 },
  { model: 'Piper PA-34-220T', cat: 'twin', units: 24, pred: 3156045, retail: 999900, ratio: 3.156 },
  { model: 'Tecnam P2006T', cat: 'twin', units: 154, pred: 698467, retail: 443900, ratio: 1.573 },
];

export function Table25AccuracyChart(): ReactElement {
  const [filter, setFilter] = useState<'all' | 'single' | 'twin'>('all');
  const [selectedModel, setSelectedModel] = useState<string>('Cessna C-172');

  const rows = useMemo(
    () => (filter === 'all' ? TABLE25_DATA : TABLE25_DATA.filter((r) => r.cat === filter)),
    [filter],
  );
  const active = useMemo(
    () => TABLE25_DATA.find((r) => r.model === selectedModel) ?? TABLE25_DATA[0],
    [selectedModel],
  );

  const sx = (u: number) => 56 + (Math.min(820, u) / 820) * 554;
  const sy = (ratio: number) => 204 - (Math.min(4.8, ratio) / 4.8) * 176;

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          القسم 2.2.3 (الجدول 2-5): علاقة دقة التنبؤ (①/②) بعدد الوحدات المنتجة خلال 5 سنوات (30 طرازاً)
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button type="button" onClick={() => setFilter('all')} style={btnStyle(filter === 'all')}>الكل ({TABLE25_DATA.length})</button>
          <button type="button" onClick={() => setFilter('single')} style={btnStyle(filter === 'single')}>أحادية المحرك</button>
          <button type="button" onClick={() => setFilter('twin')} style={btnStyle(filter === 'twin')}>ثنائية المحرك</button>
        </div>
      </div>

      <svg viewBox="0 0 640 235" role="img" aria-label="دقة نموذج إيستليك مقابل حجم الإنتاج لـ 30 طائرة (الجدول 2-5)" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="227" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {/* 0.8 - 1.2 accuracy zone */}
        <rect x="56" y={sy(1.2)} width="554" height={sy(0.8) - sy(1.2)} fill="rgba(63,201,139,0.12)" />
        <line x1="56" y1={sy(1.0)} x2="610" y2={sy(1.0)} stroke="#3fc98b" strokeWidth="1.2" strokeDasharray="4 3" />
        <text x="606" y={sy(1.0) - 5} fill="#3fc98b" fontSize="8.8" textAnchor="end">نطاق الدقة المثالي (0.8–1.2×)</text>

        {[1, 2, 3, 4].map((r) => (
          <g key={r}>
            <line x1="56" y1={sy(r)} x2="610" y2={sy(r)} stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
            <text x="48" y={sy(r) + 4} fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="end">{r.toFixed(1)}×</text>
          </g>
        ))}

        {[0, 200, 400, 600, 800].map((u) => (
          <text key={u} x={sx(u)} y="220" fill="#7e93a3" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" textAnchor="middle">{u}</text>
        ))}

        {rows.map((r) => {
          const isSel = r.model === selectedModel;
          const color = r.cat === 'single' ? '#5b8cf5' : '#f0a83f';
          return (
            <circle
              key={r.model}
              cx={sx(r.units)}
              cy={sy(r.ratio)}
              r={isSel ? 7 : 4.5}
              fill={isSel ? '#6fd3c3' : color}
              stroke={isSel ? '#ffffff' : '#0a0f14'}
              strokeWidth={isSel ? 2 : 1}
              style={{ cursor: 'pointer' }}
              onClick={() => setSelectedModel(r.model)}
            >
              <title>{`${r.model}: ${r.units} units, ratio ${r.ratio.toFixed(3)}`}</title>
            </circle>
          );
        })}

        <text x={sx(13) + 10} y={sy(4.576) + 4} fill="#ef6a6a" fontSize="8.8">Piper Matrix (13 وحدة → 4.58×)</text>
      </svg>

      <div style={panelStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <strong style={{ color: 'var(--accent, #6fd3c3)', fontSize: '14px' }}>{active.model}</strong>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['Cessna C-172', 'Cirrus SR22', 'Diamond DA40 NG', 'Piper Matrix', 'Beechcraft Baron G58'].map((m) => (
              <button key={m} type="button" onClick={() => setSelectedModel(m)} style={{ ...btnStyle(selectedModel === m), padding: '3px 8px', minHeight: '28px', fontSize: '10.5px' }}>
                {m}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '8px', marginTop: '8px', fontSize: '12px' }}>
          <span>الإنتاج (5 سنوات): <b style={tabularStyle}>{active.units}</b> طائرة</span>
          <span>تنبؤ إيستليك ①: <b style={{ ...tabularStyle, color: '#5b8cf5' }}>{fmtUsd(active.pred)}</b></span>
          <span>السعر الفعلي 2018 ②: <b style={{ ...tabularStyle, color: '#3fc98b' }}>{fmtUsd(active.retail)}</b></span>
          <span>النسبة ①/②: <b style={{ ...tabularStyle, color: active.ratio > 1.5 ? '#ef6a6a' : '#f0a83f' }}>{active.ratio.toFixed(3)}×</b></span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   9. DocCostBreakdown (Section 2.3: Example 2-5 GA vs Business Aircraft DOC)
   ============================================================================ */
export function DocCostBreakdown(): ReactElement {
  const [mode, setMode] = useState<'ga' | 'biz'>('ga');
  const [hoursYr, setHoursYr] = useState<number>(300);
  const [fuelPrice, setFuelPrice] = useState<number>(5.0);

  const breakdown = useMemo(() => {
    if (mode === 'ga') {
      // Example 2-5: F_MF = 0.35, R_AP = 60, FF_C = 16 gal/h, Stor = 3000, Ins = 5750, Insp = 500, Over = 5*1*Q, Loan = 42599
      const cAp = 0.35 * 60 * hoursYr;
      const cStor = 3000;
      const cFuel = 16 * hoursYr * fuelPrice;
      const cIns = 5750;
      const cInsp = 500;
      const cOver = 5 * 1 * hoursYr;
      const cLoan = 42599;
      const items = [
        { label: 'أقساط القرض (Loan)', val: cLoan, color: '#e05a92' },
        { label: 'الوقود (Fuel)', val: cFuel, color: '#f0a83f' },
        { label: 'الصيانة A&P (Maint)', val: cAp, color: '#5b8cf5' },
        { label: 'التأمين السنوي (Insurance)', val: cIns, color: '#a78bfa' },
        { label: 'الحظيرة (Storage)', val: cStor, color: '#6fd3c3' },
        { label: 'العمرة + الفحص (Over+Insp)', val: cOver + cInsp, color: '#3fc98b' },
      ];
      const total = items.reduce((a, b) => a + b.val, 0);
      return { items, total, perHour: total / hoursYr };
    }
    // Business Small Jet benchmark (Table 2-6: Fixed $350,185/yr + Variable $2,343/hr adjusted by fuelPrice/4.73)
    const fuelHr = 1200 * (fuelPrice / 4.73);
    const items = [
      { label: 'الطاقم والمزايا (Crew & Benefits)', val: 202000, color: '#e05a92' },
      { label: 'الوقود السنوي (Jet-A Fuel)', val: fuelHr * hoursYr, color: '#f0a83f' },
      { label: 'الصيانة والقطع (Maint & Parts)', val: 640 * hoursYr, color: '#5b8cf5' },
      { label: 'صندوق العمرة وAPU (Overhaul)', val: 378 * hoursYr, color: '#3fc98b' },
      { label: 'التدريب والترقية والتأمين', val: 122485, color: '#a78bfa' },
      { label: 'الحظيرة والرسوم والرحلات', val: 25700 + 125 * hoursYr, color: '#6fd3c3' },
    ];
    const total = items.reduce((a, b) => a + b.val, 0);
    return { items, total, perHour: total / hoursYr };
  }, [mode, hoursYr, fuelPrice]);

  const maxItem = Math.max(...breakdown.items.map((i) => i.val), 1);

  return (
    <div style={cardShellStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div style={{ fontSize: '12.5px', color: 'var(--muted, #a9bcc9)' }}>
          القسم 2.3: تفصيل التكلفة التشغيلية المباشرة السنوية والساعية (GA Example 2-5 vs Business Jet Table 2-6)
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button type="button" onClick={() => setMode('ga')} style={btnStyle(mode === 'ga')}>طائرة خاصة GA (مثال 2-5)</button>
          <button type="button" onClick={() => setMode('biz')} style={btnStyle(mode === 'biz')}>نفاثة أعمال صغيرة (جدول 2-6)</button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '12px', fontSize: '12px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>ساعات الطيران السنوية (Q_FLGT):</span>
          <input type="range" min={100} max={1000} step={25} value={hoursYr} onChange={(e) => setHoursYr(Number(e.target.value))} aria-label="ساعات الطيران السنوية" />
          <b style={{ ...tabularStyle, color: 'var(--accent)' }}>{hoursYr} h/yr</b>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>سعر الوقود ($/gal):</span>
          <input type="range" min={3.0} max={9.0} step={0.25} value={fuelPrice} onChange={(e) => setFuelPrice(Number(e.target.value))} aria-label="سعر الوقود للجالون" />
          <b style={{ ...tabularStyle, color: 'var(--warn)' }}>${fuelPrice.toFixed(2)}/gal</b>
        </label>
      </div>

      <svg viewBox="0 0 640 215" role="img" aria-label="توزيع بنود التكلفة التشغيلية المباشرة السنوية" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="4" y="4" width="632" height="207" rx="10" fill="#0a0f14" stroke="rgba(220,235,245,0.08)" strokeWidth="1" />
        {breakdown.items.map((item, idx) => {
          const y = 20 + idx * 31;
          const barW = (item.val / maxItem) * 335;
          const pct = (item.val / breakdown.total) * 100;
          return (
            <g key={item.label}>
              <text x="190" y={y + 14} fill="#cbd5e1" fontSize="10.5" textAnchor="end">{item.label}</text>
              <rect x="200" y={y} width="335" height="20" rx="5" fill="rgba(255,255,255,0.04)" />
              <rect x="200" y={y} width={Math.max(4, barW)} height="20" rx="5" fill={item.color} opacity="0.86" />
              <text x="544" y={y + 14} fill="#e9f0f5" fontSize="10" fontFamily="IBM Plex Mono, monospace" textAnchor="start">
                {fmtUsd(item.val)} ({pct.toFixed(0)}%)
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ ...panelStyle, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', fontSize: '13px' }}>
        <span>إجمالي التكلفة السنوية (C_YEAR): <b style={{ ...tabularStyle, color: 'var(--warn)' }}>{fmtUsd(breakdown.total)}/yr</b></span>
        <span>التكلفة لكل ساعة طيران (C_HR): <b style={{ ...tabularStyle, color: 'var(--accent)' }}>{fmtUsd(breakdown.perHour)}/hr</b></span>
      </div>
    </div>
  );
}

export const chapter02Charts: Record<string, ComponentType<Record<string, unknown>>> = {
  'ch02-gama-world': GamaWorldDeliveries,
  'ch02-gama-us': GamaUsHistory,
  'ch02-cashflow': CashFlowHistory,
  'ch02-eastlake-flow': EastlakeFlowchart,
  'ch02-qdf': QdfCurve,
  'ch02-unit-price': UnitPriceVsVolume,
  'ch02-breakeven': BreakEvenChart,
  'ch02-accuracy': Table25AccuracyChart,
  'ch02-doc-breakdown': DocCostBreakdown,
};
